// One primary home per chapter. The positions are chapter numbers, not reading order.
const fieldMap=(()=>{
 const levels=['核心','原理','拓展','查阅']
 const areas={
 A:['Android 图形框架','谁把界面状态变成绘制工作？','RenderNode · HWUI · Skia','0501'],
 B:['现代渲染架构','如何组织绘制、计算与中间结果？','管线 · 着色器 · 离屏','0506'],
 C:['GPU 与硬件执行','数据在哪里计算，在哪里消耗带宽？','并行 · 缓存 · 分块','0617'],
 D:['图形 API 与驱动','谁绑定资源、提交命令并等待？','Vulkan · GLES · 驱动','0613'],
 E:['资源、内存与同步','谁持有图像，何时可以读写？','Buffer · 队列 · Fence','0810'],
 F:['合成、显示与色彩','哪些图层进入屏幕，怎样映射颜色？','SF · HWC · Display','0904'],
 G:['图形学复习','哪些数学与采样直觉需要补充？','坐标 · 采样 · 颜色','0701'],
 H:['美学特效图鉴','效果需要什么输入，能在哪里实现？','模糊 · 材质 · 形变','0509'],
 I:['性能直觉','数字代表什么，瓶颈还需什么证据？','预算 · 成本 · 测量','1403']}
 const table=[
 'A2 A3 A3 A1 A1 A3 F2 A2 A1 E1 I2 A0 A3',
 'A1 I1 A3 I2 A0 F1 A2 I1 I2 A2',
 'A2 A0 A2 A3 A1 A3 A2 B1 B0 E2 A2 H2',
 'A1 A0 B1 I0',
 'A0 A1 A2 A0 A0 B0 E1 C1 H0 B2 F1 I1 A2',
 'A0 B1 A1 B2 B2 D2 B1 B1 B1 D1 D2 D2 D0 C1 B1 I2 C0 B2 D0 D1 G2',
 'G1 F1 G2 F1 F0 F2 F1 F2 F2 F0',
 'E0 E1 E0 E0 E0 E1 E0 E1 E2 E0 E1',
 'F0 F1 F1 F0 F0 F2 F1 F1 I1 E0 F2',
 'F1 F2 F1 E0 F1 F2 F1 F3 F1 I1 F3',
 'A1 A2 A2 A0 A1 A2 A3 A2 A3 I2 A1',
 'A0 A1 A1 I1 A1 F1 I1 A3 I1 A2',
 'A2 A1 A1 A3 A2 H1 I0 A3 I1 A3',
 'I0 I1 I0 I1 I0 E1 E0 I0 I1 I3',
 'I2 I1 I1 I3 I3 I3 I1 I3',
 'D1 D0 C2 D1 D1',
 'F1 F0 F2']
 const entries=table.flatMap((row,m)=>row.split(' ').map((v,j)=>({
   area:v[0],level:+v[1],key:String(m+1).padStart(2,'0')+String(j+1).padStart(2,'0')
 })))
 const chapterId=k=>'m'+k.slice(0,2)+'-c'+k.slice(2)
 const byId=Object.fromEntries(entries.map(e=>[chapterId(e.key),e]))
 const meta=id=>{const e=byId[id];return e?e.area+' · P'+e.level+' '+levels[e.level]:''}
 const views={
  stack:['技术栈','按职责分层。图像资源贯穿多层，合成也可能再次调用 GPU。'],
  life:['图像生命周期','沿一张需重绘的窗口图像读。实际执行可重叠，缓冲释放后能够回到生产端。'],
  why:['技术原理','先找要解释的现象，再看它依赖的机制。每个问题都能回到具体章节。']}
 function diagram(view,chosen){
   const card=(a,head,detail)=>`<a class="field f${a}" href="#atlas/${view}/${a}" aria-current="${chosen===a}"><b>${a}　${head||areas[a][0]}</b><span>${detail||areas[a][2]}</span></a>`
   const arrow=s=>'<div class="axis-note">↓　'+s+'</div>'
   if(view==='stack')return `<div class="system-grid"><div><div class="upstream">内容来源　·　应用、游戏与视频</div>${arrow('以硬件加速的 View 为例')}${card('A')}${arrow('组织渲染工作')}<div class="field-pair">${card('B')}${card('D')}</div>${arrow('提交命令与显示内容')}<div class="field-pair">${card('C')}${card('F')}</div></div>${card('E','资源与同步','贯穿生产、交付和复用')}</div>
   <div class="aux-fields">${['G','H','I'].map(k=>card(k)).join('')}</div>`
   if(view==='life')return '<div class="life-grid">'+[
      ['A','生成绘制描述','状态 → 节点与绘制指令'],['B','准备渲染','选择目标与处理阶段'],['D','提交命令','资源绑定与队列提交'],['C','执行写入','设备完成像素工作'],['E','交付缓冲','引用可先到，读前等写完'],['F','合成与呈现','图层 → 显示帧']
   ].map(([k,h,t],i)=>card(k,(i+1)+' · '+h,t)).join('')+'</div><div class="axis-note">↶　旧缓冲归还后，重写前还要满足释放依赖。　<a href="#map/8/3">查看同步回路 →</a></div>'
   return '<div class="why-grid">'+Object.entries(areas).map(([k,[name,q]])=>card(k,q,name)).join('')+'</div>'
 }
 function board(view='stack',chosen=''){
   return `<div class="field-tabs">${Object.keys(views).map(v=>`<a href="#atlas/${v}${chosen?'/'+chosen:''}" aria-current="${view===v}">${views[v][0]}</a>`).join('')}<a href="#map">一帧四视角 ↗</a></div>
    <div class="field-plate"><div class="map-fig">${diagram(view,chosen)}</div><div class="field-tip">${views[view][1]} 点图中节点查看课程。</div></div>`
 }
 function display(root,v,a){
   const view=Object.hasOwn(views,v)?v:'stack',chosen=Object.hasOwn(areas,a)?a:''
   root.innerHTML='<div class="atlas-top"><h1>图形技术地图</h1><div class="atlas-entry"><a href="#sequence">全景十讲与关系图 →</a><a href="#">回到学习首页</a></div></div>'+board(view,chosen)+'<div id="field-index"></div>'
   if(!chosen)return
   const [title,question,,key]=areas[chosen]
   const list=entries.filter(e=>e.area===chosen).sort((a,b)=>a.level-b.level)
   const box=root.querySelector('#field-index')
   box.innerHTML=`<small>领域 ${chosen}　·　${reading.series(chosen).length} 节专题　·　${list.length} 章深读</small><h2>${title}</h2><p>${question}　<a href="${chapter(chapterId(key))}">查阅推荐深度章 →</a></p>
   <div class="actions">${reading.series('T').filter(k=>pages[k].area===chosen).map(k=>`<a href="${reading.url(k)}">${k}　${pages[k].title} →</a>`).join('')}</div>
   ${reading.areaIndex(chosen)}
   <div class="field-filter">${['全部',...levels].map((n,i)=>`<button data-rank="${i-1}" aria-pressed="${i===0}">${i?'P'+(i-1)+' ':''}${n}</button>`).join('')}</div><div class="ranked"></div>`
   function filter(rank){
     box.querySelectorAll('[data-rank]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rank===rank))
     box.querySelector('.ranked').innerHTML=list.filter(e=>rank<0||e.level===rank).map(e=>link(chapterId(e.key))).join('')||'<p>这个领域没有该级别章节。<a href="#atlas/'+view+'/'+chosen+'" class="all-ranks">查看全部级别</a></p>'
     const all=box.querySelector('.all-ranks')
     if(all)all.onclick=ev=>{ev.preventDefault();filter(-1)}
   }
   filter(-1)
   box.scrollIntoView()
   box.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>filter(+b.dataset.rank))
 }
 return {entries,areas,chapterId,meta,board,display}
})()
