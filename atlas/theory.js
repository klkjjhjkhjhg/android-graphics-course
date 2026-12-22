// The two reading lengths share the same units and concept anchors.
const theoryHref=(n,d=15,p=0)=>'#theory/'+n+'/'+d+(p?'/'+p:'')
const cursor=()=>String(journal.pointer('theory')||'1/15/0').split('/').map(Number)
const readingTime=()=>cursor()[1]
const readingUnit=()=>cursor()[0]
const readingPart=n=>n===readingUnit()?cursor()[2]:0
const resumeTheory=(d=readingTime())=>theoryHref(readingUnit(),d,readingPart(readingUnit()))
const theoryDone=n=>journal.done('u'+n)
const groups=['建立全景','生成内容','交付与显示','串起证据']
const groupOf=i=>[0,1,1,1,1,2,2,3][i]
function syllabus(){
 const n=readingUnit()
 return `<div class="syllabus">${groups.map((group,g)=>`<div><small>${group}</small>${units.map(([name,title,,,topics],i)=>groupOf(i)===g?`<a href="${theoryHref(i+1,readingTime())}" aria-current="${i+1===n}"><b>${theoryDone(i+1)?'✓':num(i+1)}　${name}</b><span>${title} ${journal.badge("u"+(i+1))}<em>${topics.map(row=>row[0]).join(' · ')}</em></span></a>`:'').join('')}</div>`).join('')}</div>`
}
function theoryHome(){
 const n=readingUnit(), part=readingPart(n)
 const done=units.filter((_,i)=>theoryDone(i+1)).length
 const verb=done===units.length?'重读':journal.pointer('theory')?'继续':'开始'
 return `<div class="hero"><small>理论主线　/　第 ${num(n)} 讲　·　已理解或掌握 ${done} / 8</small>
 <h1>${units[n-1][1]}</h1><p>${part?'已标记到第 '+part+' 节 · '+units[n-1][4][part-1][0]:units[n-1][2]}</p>
 <div class="actions"><a class="action" href="${resumeTheory(15)}">${verb} 15 分钟 · 主线 →</a><a class="action" href="${resumeTheory(30)}">${verb} 30 分钟 · 深入 →</a></div>
 <small>同一讲、同一进度。深入版在每个概念后增加一张原理图和技术讲解。</small></div>
 ${journal.overview()}<div class="gateway"><h2>知识地图 · 一次下拉，八讲串起</h2>
 <a href="#map">查看进程、数据和同步关系 →</a>${syllabus()}</div>`
}
function returnTheory(){
 return `<a href="${resumeTheory()}">${journal.pointer('theory')?'继续':'开始'}理论第 ${num(readingUnit())} 讲 →</a>`
}
function unitForModule(m){
 return units.flatMap(([name,,,,topics],i)=>topics.some(t=>t.slice(3).some(k=>+k.slice(0,2)===m))?
 [`<a href="${theoryHref(i+1,readingTime())}">第 ${num(i+1)} 讲 · ${name}</a>`]:[]).join('　')
}
function frameOverview(n,d){
 const nodes=[
   ['输入系统','触摸事件','InputChannel'],
   ['UI 线程','状态与记录','RenderNode'],
   ['渲染线程','同步与回放','HWUI'],
   ['图形后端','绘制命令','Skia / GPU'],
   ['窗口缓冲','引用与依赖','BLAST'],
   ['合成与显示','组合图层','SF / HWC']
 ]
 return `<div class="frameoverview"><small>${n===1?'整帧全景':n===8?'回到整帧':'本讲位置 · '+units[n-1][0]}　/　沿职责读，阶段可重叠</small>
 <div>${nodes.map(([role,job,via],i)=>`<a href="${theoryHref(i+2,d)}" aria-current="${n===i+2}"><b>${role}</b><span>${job}</span><span>${via}</span></a>`).join('')}</div>
 <div class="legend">${['手指移动 → 输入通道 → 面板状态 → 渲染 → 合成 → 屏幕更新','设备样本 → 目标窗口 → View → 帧回调','界面变化 → 遍历 → 显示列表与属性','UI 交付状态 → RT 同步 → 继续绘制','绘制指令 → 后端提交 → GPU 写入','取得缓冲 → 交给图层 → 用完再复用','可见图层 → 合成分工 → 屏幕刷新','事件时间 → 应用帧 → 关联显示帧 → 呈现'][n-1]}</div></div>`
}
let stopReading=()=>{}
function theoryReader(root,n,d){
 const [name,title,intro,summary,topics]=units[n-1]
 const at=Number(location.hash.split('/')[3])||0
 const exam=[null,null,null,0,1,null,2,2][n-1]
 const next=n%units.length+1
 const duration=d===15?30:15


 const topicLink=(k,i)=>`<a href="${theoryHref(n,d,i+1)}">${i+1}　${k[0]}</a>`
 function figure(key){
   const [id,answer,,deep,more]=concepts[key]
   return `<div class="drawing" data-key="${key}"></div>${journal.annotate("c"+n+"."+(topics.findIndex(x=>x.slice(3).includes(key))+1),id.toUpperCase())}<p>${deep}</p><p>${more}</p>
   <a class="citation" href="${chapter(id)}" target="_blank" rel="noopener">${id.toUpperCase()} · 查看本图出处和源码 ↗</a>`
 }
 root.innerHTML=`<small>理论主线　/　${groups[groupOf(n-1)]}　·　第 ${num(n)} / 08 讲　·　约 ${d} 分钟</small>
 <h1>${title}</h1>${journal.picker("u"+n)}
 <div class="spine">${units.map(([v],i)=>`<a aria-current="${i+1===n}" href="${theoryHref(i+1,d)}">${num(i+1)} ${v}</a>`).join('')}</div>
 ${frameOverview(n,d)}
 <div class="reading"><div class="outline"><small>本讲脉络</small>${topics.map(topicLink).join('')}
 <a class="depth" href="${theoryHref(n,duration)}">切换到 ${duration} 分钟版 ⇄</a><a href="#map/${topics[0][3].slice(0,2)}">在架构地图中定位</a><a href="#">全部八讲</a></div>
 <div class="prose">
 ${n>1?`<div class="recap"><small>承接第 ${num(n-1)} 讲</small><br>${units[n-2][3]}</div>`:''}
 <p>${intro}</p>
 ${topics.map(([heading,body,bridge,a,b],i)=>`<div class="concept"><small>${num(n)}.${i+1}　/　${name}</small><h2>${heading}</h2>${journal.picker("c"+n+"."+(i+1))}
 <p>${body}</p>${figure(a)}
 ${d===30?`<div class="extension"><small>深入一层　·　${concepts[b][0].toUpperCase()}</small><p>${bridge}</p>${figure(b)}</div>`:''}</div>`).join('')}
 <div class="recap"><small>把这一段放回全图</small><h2>${summary}</h2>
 ${n<8?'下一讲 · '+units[n][1]:'从输入到显示的主线已串起，可以回到地图按概念查阅。'}
 <div class="actions"><a class="action finish" href="${n<8?theoryHref(next,d):'#'}">${n<8?'标为已理解，继续下一讲 →':'标为已理解，返回知识地图'}</a>
 <a class="pause" href="#">标为已理解，今天到这里</a></div></div>
 <div class="review"><small>可选 · 学后复核</small><p>合上正文，用自己的话连起这三个概念。</p>
 ${topics.map(([, , ,key])=>{const [,,,,,question,answer]=concepts[key];return `<details><summary>${question}</summary><p>${answer}</p></details>`}).join('')}
 ${exam!=null?`<a href="${practiceHref(exam,15)}">进入 ${cases[exam].name} 会诊 · ${cases[exam].title} →</a>`:''}</div>
 </div></div>`
 root.querySelectorAll('.drawing').forEach(el=>{
   const shadow=el.attachShadow({mode:'open'})
   shadow.innerHTML='<style>'+figureCSS+'</style>'+concepts[el.dataset.key][2]
 })
 const sections=[...root.querySelectorAll('.concept')]
 const links=root.querySelectorAll('.outline a')
 let part=-1
 function remember(){
   if(!root.isConnected)return
   const i=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.35).length
   if(part===i)return
   part=i

   root.querySelector('.depth').href=theoryHref(n,duration,i)
   sections.forEach((_,k)=>links[k].setAttribute('aria-current',String(k+1===i)))
 }
 journal.connect(root,id=>['theory',n+'/'+d+'/'+(id.startsWith('c')?id.split('.')[1]:0)])
 root.querySelectorAll('.finish,.pause').forEach(a=>a.onclick=e=>{
   stopReading()
   const target=n<8?next:units.findIndex((_,i)=>i!==n-1&&!theoryDone(i+1))+1||1
   if(!journal.mark('u'+n,journal.state('u'+n)===4?4:2,['theory',target+'/'+d+'/0']))e.preventDefault()

 })
 links.forEach(a=>a.onclick=()=>{
   if(a.hash===location.hash&&sections[at-1])sections[at-1].scrollIntoView()
 })
 const frame=requestAnimationFrame(()=>{
   if(sections[at-1])sections[at-1].scrollIntoView()
   else scrollTo(0,0)
   remember()
   addEventListener('scroll',remember,{passive:true})
 })
 stopReading=()=>{cancelAnimationFrame(frame);removeEventListener('scroll',remember)}
}
