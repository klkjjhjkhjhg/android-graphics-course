// Each map row follows a handoff. Module numbers point to existing references.
const handoffs=[
 ['输入系统','根据手势状态选择窗口，投递输入','InputDispatcher → 窗口的 InputChannel','触摸样本、事件时间与回执','输入回执不能证明画面已更新',[13,1]],
 ['SystemUI · 主线程','更新 View，记录变化的绘制内容','进程内 Looper 调度，JNI 仍可在原线程','View 状态、RenderNode 属性和显示列表','帧回调与遍历可以合并多次更新',[3,12,2]],
 ['RenderThread · HWUI','同步渲染树，准备资源并回放','经任务队列交接给渲染线程','节点树与目标缓冲，像素尚待产生','允许 UI 返回时，GPU 工作可能尚未结束',[4,5]],
 ['Skia 与 GPU','Skia 组织绘制，GPU 执行设备命令','渲染后端通过图形 API 提交给驱动','命令、纹理与目标图像，附颜色解释','提交返回后仍须核实设备完成信号',[6,16,7]],
 ['窗口与 BLAST','把缓冲更新关联到图层','窗口策略经 WMS，BLAST 通过事务交给 SF','共享分配的引用、图层属性和写入依赖','可先入队再写完，真正读取前满足依赖',[8,11]],
 ['SurfaceFlinger','选择各层内容，协调逐屏合成','接收图层事务，与 Composer 协商','图层快照、可见区域与可选客户端目标','分开检查内容可用、目标时刻和实际呈现',[9,14]],
 ['Composer 与显示','按验证结果组合内容并驱动输出','Composer HAL 对接具体设备实现','显示配置、各层缓冲与客户端目标','逐层释放与逐屏呈现各有用途，扫描另查',[10,17,15]]
]
const cases=[
 {name:'SystemUI',m:3,title:'下拉时，谁还在等上一帧？',lanes:['输入','UI','RT','GPU'],
 events:[[0,0,2,'触摸送达','事件到达窗口，尚未更新画面。'],[1,2,5,'遍历记录','主线程记录新内容，随后请求同步。'],[2,0,8,'前帧工作','渲染线程正在处理上一帧。'],[1,5,9,'等待同步','UI 在 5 ms 发出请求，等待到第 9 ms。'],[2,8,9,'同步','本轮树同步完成，示例允许 UI 提前返回。'],[2,9,11,'提交','准备并提交绘制。'],[3,11,16,'写入目标','设备继续执行，UI 已能处理其他消息。']],
 rows:[
 ['UI 在 5–9 ms 内没有运行，能说主线程计算用了 4 ms 吗？',['可以，切片宽度就是 CPU 时间','先分开运行与等待，再找 RT 在做什么'],1,'同步区间跨过上一帧工作和本轮同步。墙上经过 4 ms，并不等于消耗 4 ms CPU。'],
 ['如果只把前帧 RT 工作从 8 ms 缩短到 5 ms，同步仍需 1 ms，UI 最早何时返回？',['第 5 ms','第 6 ms','第 9 ms'],1,'取请求时刻和 RT 可用时刻的较大值，再加同步时间。max(5,5)+1=6。对比原来提前 3 ms。'],
 ['向 SystemUI 团队解释为什么 UI 已返回，画面还没出现。',null,0,'应包括 UI 解除等待、RT 后续提交、GPU 写入和下游呈现。示意中 9 ms 只标记同步结束。查同一内容的呈现记录才能回答何时可见。'],
 ['新记录显示 UI 在 5–9 ms 一直处于 Runnable，应该优先查什么？',['CPU 竞争和实际调度','缓冲释放信号','直接降低模糊半径'],0,'Runnable 表示已经可运行。先查运行队列与核上任务，不能沿用上一例的同步阻塞解释。'],
 ['怎样设计一次能推翻“前帧拖慢 UI”的对照？',null,0,'固定手势和刷新模式，减少前帧 RT 工作，比较 RT 可用时刻、UI 等待和呈现。如果 RT 提前空闲而 UI 仍然同样晚，回查其他依赖。']
 ]},
 {name:'Vulkan',m:16,title:'第三轮该用哪把信号量？',lanes:['帧槽','图像','命令资源','呈现等待'],rounds:true,
 events:[0,1,0,1].flatMap((slot,j)=>{
 const image=[2,0,1,2][j]
 return [[0,j,j+1,'槽 '+slot,'按两个帧槽轮转。复用前要确认该槽上次提交已经结束。'],[1,j,j+1,'图 '+image,'图像索引由获取结果给出，不随帧槽取模。'],[2,j,j+1,'C'+slot,'示例命令资源跟随帧槽，提交 fence 保护这组资源。'],[3,j,j+1,'S'+image,'本例按交换链图像选呈现等待信号量。'+(j===3?'重获图像 2 并满足获取同步，才能据此复用 S2。':'仅等提交 fence 不足以确认先前呈现等待已消费。')]]
 }),
 rows:[
 ['两个帧槽和三张交换链图像分别轮转，第三轮取得图像 1，应选择哪对对象？',['C0 与 S2','C1 与 S1','C0 与 S1'],2,'第三轮回到槽 0，却取得图像 1。命令资源按槽选，呈现等待信号量按图像选。'],
 ['槽 0 的提交 fence 已满足，可以直接用它证明呈现已消费 S2 吗？',['可以，提交结束就够了','不可以，呈现队列的等待需另查'],1,'提交 fence 描述相应提交的完成。呈现等待属于另一项操作，不能据此证明二进制信号量已可再次被发信号。'],
 ['不看图，说明第四轮重用 S2 的依据。',null,0,'第四轮重获图像 2，并在再次发信号前满足获取同步。核对的是图像身份与依赖，第四轮属于槽 1 也能用 S2。'],
 ['交换链重建后，新链也返回索引 2。能直接据此销毁旧链的 S2 吗？',['可以，图像编号一样','不能，需要旧链上的完成依据'],1,'两个索引属于不同交换链。保留旧资源并检查它们自己的提交与呈现生命周期。'],
 ['遇到偶发的信号量复用错误，给渲染团队列一份最小记录。',null,0,'按交换链代次记录提交序号、槽、图像索引、命令资源、提交 fence、获取同步与呈现等待对象。检查同一个信号量再次使用前有哪些保证。']
 ]},
 {name:'SurfaceFlinger',m:9,title:'状态栏准时，面板为何迟到？',lanes:['状态栏','通知面板','显示记录'],sample:true,
 events:[[0,0,1,'212512','先按层保留 SystemUI 记录。状态栏 #1704 对应显示 212540。'],[1,0,1,'212475','反查同一显示记录，面板 #1710 采用了另一份内容。'],[2,0,1,'准时','显示 212540 准时，不能据此判断面板 212512 也已呈现。'],[1,1,2,'212512 晚','同一个 surface token 在面板行关联到显示 212562，并带 Buffer Stuffing 标签。'],[2,1,2,'准时','显示 212562 自身也准时。空格表示未展示的记录。']],
 rows:[
 ['同一进程的两层共用 surface token 212512，能否只保留一行？',['保留最早一行即可','分别保留图层、行 ID 和显示标识'],1,'不同层的更新可能进入不同显示帧。丢掉任何一行都会抹去一次独立的内容交接。'],
 ['显示 212540 实际采用了哪份面板内容？',['212475','212512','没有面板'],0,'纵向读第一列，状态栏 212512 搭配面板 212475。横向读面板，目标更新进入了 212562。'],
 ['给合成团队留一句话，说明为什么不能直接归因到 SF。',null,0,'面板 212512 晚到，但两条显示记录均准时。请一起核查此前内容的入队、可读和消费节奏。积压标签没有定位具体 GPU 或 SF 根因。'],
 ['样本 B 的面板 #1284 为 289233 → 289269，显示 Late Present 和 App Deadline Missed。先查什么？',['沿用样本 A 的积压解释','要求 SF 直接修改调度','核对应用线程、RT 等待和 GPU 完成'],2,'这里是另一份 trace。标签指出应用侧超期，尚不能区分线程运行、等待或设备工作，缺少轨道就补采。'],
 ['针对面板迟到，提出两种可区分的假设和一项补采请求。',null,0,'若提前多帧逐渐积压，查生产与消费速率。若此前稳定且本轮突然晚交，查本轮生产耗时。请补连续几帧同一层的入队、写完及选层信息。']
 ]}
]
let clockHandle
const practiceHref=(j,len)=>'#session/'+j+'/'+len
const stateKey=(j,len)=>'practice.'+j+'.'+len
function stateOf(j,len){
 try{return JSON.parse(read(stateKey(j,len)))||{i:0,k:-1,a:{},notes:{}}}catch{return {i:0,k:-1,a:{},notes:{}}}
}
function studio(page,n,t){
 clearInterval(clockHandle)
 const current=read('practice')||'0/15'
 const [last,len]=current.split('/').map(Number)
 const j=cases[last]?last:0
 const id=resumeStudy()
 const chapterId=journal.pointer('chapter')
 app.innerHTML=`<header><nav><a class="brand" href="#"><i></i>Android 图形架构</a><a href="#records">我的记录</a><a href="#atlas">地图</a><a href="#sequence">学习路径</a><a href="#library">章节检索</a></nav></header><main class="studio"></main><footer><a href="#lesson/${read('last')||'0/0'}">继续图解导读</a><a href="${base}labs/index.html">Perfetto 实验室</a><a href="${base}courses/catalog.html#glossary">术语表</a>记录保存在本机，可手动同步</footer>`
 const root=app.querySelector('main')
 if(page==='records')journal.center(root)
 else if(page==='theory')theoryReader(root,units[+n-1]?+n:1,+t===30?30:15)
 else if(page==='session')practice(root,cases[+n]?+n:j,+t===30?30:15)
 else if(page==='read')reading.lesson(root,n,+t===30?30:15)
 else if(page==='sequence')reading.syllabus(root)
 else if(page==='atlas')fieldMap.display(root,n,t)
 else if(page==='map')atlasMap(root,+n||1,+t||0)
 else {

 const start=(idx,d)=>{
 const s=stateOf(idx,d)
 const verb=s.done?'回顾':s.a[0]!=null||s.k>=0||s.i?'继续':'开始'
 return `<a class="action" href="${practiceHref(idx,d)}">${verb} ${d} 分钟${verb==='继续'?' · 第 '+(s.i+1)+' 步':''} →</a>`
 }
 root.innerHTML=`<div class="atlas-top"><h1>Android 图形架构与渲染技术</h1><a href="${resumeTheory()}">进入 Android 八讲 →</a></div>${reading.entry()}${fieldMap.board()}
 ${theoryHome()}
 <h2>学后复核 · 三个现场</h2>${cases.map((c,i)=>`<div class="case"><div><small>0${i+1}　${c.name}</small><h3>${c.title}</h3></div><div class="actions">${start(i,15)}${start(i,30)}</div></div>`).join('')}
 <div class="actions"><a href="${studyURL(id,base)}">${journal.pointer('study')?'继续':'开始'}精读 · ${id.toUpperCase()} →</a>${label(chapterId||'')?`<a href="${chapter(chapterId)}">模块续读 · ${chapterId.toUpperCase()}</a>`:''}<a href="#paths">短导读与精读</a></div>`
 }
 document.title=root.querySelector('h1').textContent+' · Android 图形架构'
}
function atlasMap(root,m,lens){
 const idx=Math.max(0,handoffs.findIndex(x=>x[5].includes(m)))
 const selected=handoffs[idx]
 const cur=selected[5].includes(m)?m:selected[5][0]
 const labels=['职责','通信','数据','同步']
 const focus=labels[lens]?lens:0
 const [,title,entries]=modules[cur-1]
 const exercise=[3,16,9].indexOf(cur)
 root.innerHTML=`<small>架构地图　/　输入、渲染与显示</small><h1>一次下拉的图形链路</h1>
 <div class="map-options">${labels.map((v,i)=>`<a aria-current="${focus===i}" href="#map/${cur}/${i}">${v}</a>`).join('')}${returnTheory()}</div>
 ${frameAtlas.board({mode:'map',idx,lens:focus})}
 <div id="location" class="map-detail"><div><small>${selected[0]}　/　${labels[focus]}</small><h2>${selected[focus+1]}</h2>
 ${labels.map((v,i)=>i===focus?'':`<p><b>${v}</b>　${selected[i+1]}</p>`).join('')}
 <div class="map-return"><a href="#session/${exercise>=0?exercise:idx<3?0:idx<5?1:2}/15">练一次会诊 →</a>
 ${read('practice')?'<a href="#session/'+read('practice').replace(/[^0-9/]/g,'')+'">返回上次会诊</a>':''}
 ${journal.pointer('study')?'<a href="'+studyURL(resumeStudy(),base)+'">继续精读 →</a>':''}
 <a href="#top" data-top>↑ 回到图中</a></div></div>
 <div><div class="actions">${selected[5].map(k=>`<a href="#map/${k}/${focus}" aria-current="${cur===k}">M${num(k)}</a>`).join('')}</div>
 <h3>${title}</h3><div class="map-module">${unitForModule(cur)}</div>
 ${Object.keys(entries).map(link).join('')}</div></div>`
 root.querySelector('[data-top]').onclick=e=>{e.preventDefault();root.querySelector('.map-options').scrollIntoView({block:'start'})}
 root.querySelectorAll('.machine').forEach(a=>a.onclick=event=>{
   if(a.getAttribute('href')!==location.hash)return
   event.preventDefault()
   root.querySelector('#location').scrollIntoView({block:'start'})
 })
}
function practice(root,j,len){
 const c=cases[j],s=stateOf(j,len),total=len===15?3:5
 const persist=()=>{save('practice',j+'/'+len);save(stateKey(j,len),JSON.stringify(s))}
 let browsing=true
 const paint=()=>{
 clearInterval(clockHandle)
 if(!browsing)persist()
 const [q,opts,correct,feedback]=c.rows[s.i],answered=s.a[s.i]!=null
 root.innerHTML=`<small>${c.name}　/　${len} 分钟　·　第 ${s.i+1} / ${total} 步　·　建议 ${[3,7,5,8,7][s.i]} 分钟</small><h1>${c.title}</h1>
 <div class="actions"><a href="#map/${c.m}">定位到架构地图</a> <a href="${practiceHref(j,len===15?30:15)}">切换到独立的 ${len===15?30:15} 分钟任务</a></div>
 ${s.i<2?'<div class="player"></div>':''}
 <h2>${q}</h2>
 ${opts?opts.map((v,i)=>`<button class="option" aria-pressed="${s.a[s.i]===i}">${v}</button>`).join(''):`<textarea rows="3" aria-label="我的交接" placeholder="先口述或写下判断，再对照答案。"></textarea><button class="option">查看参考回答</button>`}
 ${answered?`<div class="feedback">${opts?s.a[s.i]===correct?'判断正确。':'再看证据。':''}${feedback}</div>`:''}
 <div class="actions">${s.i?'<button id="back">← 上一步</button>':''}${answered&&!s.done?`<button class="action" id="forward">${s.i+1===total?'完成本轮':'下一步 →'}</button>`:''}
 ${s.done?`<b>本轮已完成 ✓</b><button id="again">重新练习</button>${len===15&&!read(stateKey(j,30))?'<button id="extend">加练 15 分钟 →</button>':''}<a href="${practiceHref((j+1)%3,len)}">下一现场 →</a>`:''}</div>
 ${c.sample?`<a href="${base}labs/index.html#lab-frames">核对公开样本与查询 ↗</a>`:''}
 <p>${returnTheory()}　<a href="#">返回学习台</a>　<small>笔记仅保存在本浏览器</small></p>`
 if(s.i<2)animate(root.querySelector('.player'),c,s,persist)
 const note=root.querySelector('textarea')
 if(note){note.value=s.notes[s.i]||'';note.oninput=()=>{s.notes[s.i]=note.value;persist()}}
 root.querySelectorAll('.option').forEach((b,i)=>b.onclick=()=>{s.a[s.i]=i;paint();root.querySelector('.feedback').scrollIntoView({block:'nearest'})})
 const bind=(id,fn)=>{const b=root.querySelector('#'+id);if(b)b.onclick=()=>{fn();paint();scrollTo(0,0)}}
 bind('back',()=>{s.i--;s.done=false})
 bind('forward',()=>{if(s.i+1<total)s.i++;else s.done=true})
 const extend=root.querySelector('#extend')
 if(extend)extend.onclick=()=>{save(stateKey(j,30),JSON.stringify({...s,i:3,done:false}));location.hash=practiceHref(j,30)}
 bind('again',()=>{s.k=-1;s.i=0;s.done=false;s.a={}})
 }
 paint();browsing=false
}
function animate(box,c,s,persist){
 let browsing=true
 const ticks=c.sample?['212540','212562']:c.rounds?['第 1 轮','第 2 轮','第 3 轮','第 4 轮']:['0','4','8','12','16 ms']
 const end=c.sample?2:c.rounds?4:16
 const last=c.events.length-1
 box.innerHTML=`<small>${c.sample?'公开样本 A · 两条显示记录，列间距不表示时间':c.rounds?'示意 · 按轮次展开，非耗时':'示意 · 按依赖讲解，横轴为时间'}</small>
 <div class="axis ${end===16?'duration':''}">${ticks.map((x,i)=>'<span '+(end===16?'style="left:'+25*i+'%"':'')+'>'+x+'</span>').join('')}</div>
 ${c.lanes.map((v,l)=>`<div class="lane"><b>${v}</b><div>${c.events.map(([lane,a,b,title],i)=>lane!==l?'':`<button data-index="${i}" aria-label="步骤 ${i+1}" style="left:${100*a/end}%;width:${100*(b-a)/end}%"></button>`).join('')}</div></div>`).join('')}
 <div class="mini-key"></div><p aria-live="polite"></p><div class="actions"><button id="play">播放</button><button id="prev">上一步</button><button id="step">单步 →</button><button id="all">全图</button></div>`
 const play=box.querySelector('#play')
 const stop=()=>{clearInterval(clockHandle);play.textContent=s.k===last?'重播':'播放'}
 const show=k=>{
 s.k=k;if(!browsing)persist()
 box.querySelectorAll('[data-index]').forEach(btn=>{
 const i=Number(btn.dataset.index),e=c.events[i]
 btn.className=i>k?'future':i===k?'now':end===16&&i===3?'past wait':end===16&&i===6?'past device':'past'
 const detailed=end===16&&btn.getBoundingClientRect().width>e[3].length*15+30
 btn.textContent=i>k?'':end===16?(i+1)+(detailed?' '+e[3]:''):e[3]
 btn.setAttribute('aria-label','步骤 '+(i+1)+(i>k?'':(' · '+c.lanes[e[0]]+' · '+e[3])))
 })
 box.querySelector('.mini-key').innerHTML=end===16?c.events.slice(0,k+1).map((e,i)=>'<span>'+(i+1)+'　'+e[3]+'</span>').join(''):''
 const event=c.events[k]
 box.querySelector('p').textContent=event?`${k+1}/${last+1} · ${c.lanes[event[0]]}　${event[3]} ${end===16?'('+event[1]+'–'+event[2]+' ms)':''}　${event[4]}`:'先预测下方问题，再点播放。也可点图中的任一段，逐步查看证据。'
 if(k===last)stop()
 }
 play.onclick=()=>{
 if(play.textContent==='暂停'){stop();return}
 play.textContent='暂停'
 show(s.k===last?0:s.k+1)
 if(s.k<last)clockHandle=setInterval(()=>show(s.k+1),3000)
 }
 box.querySelector('#prev').onclick=()=>{stop();show(Math.max(-1,s.k-1));stop()}
 box.querySelector('#step').onclick=()=>{stop();show(Math.min(last,s.k+1))}
 box.querySelector('#all').onclick=()=>{stop();show(last)}
 box.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{show(+b.dataset.index);stop()})
 show(s.k)
 browsing=false
}
