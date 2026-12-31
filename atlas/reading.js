// Entry points for the technical overview. Only explicit choices bookmark a page.
const reading=(()=>{
 const keys=Object.keys(pages)
 const series=prefix=>keys.filter(k=>k.startsWith(prefix))
 const tours=series('T')
 // Bookmark schema v1 keeps the old /30/ element. Public links have no duration.
 const url=(id,p=0)=>'#read/'+id+(p?'/'+p:'')
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 // Resolve existing references against the actual syllabus, including older notes.
 function reopen(id,note,clip=note.annotations?.[0]){
   const item=pages[id]
   const ref=clip?.ref
   const main=item.parts?[id,id+'-AB',...item.parts.map(r=>fieldMap.chapterId(r[2]).toUpperCase())]:[id]
   const detail=item.parts?item.parts.map(r=>fieldMap.chapterId(r[4]).toUpperCase()):[fieldMap.chapterId(item.refs[0]).toUpperCase()]
   if(ref===id+'-TRACE'&&['T09','I10'].includes(id))return url(id,'trace')
   if(ref===id+'-EXP'&&experiments.has(id))return url(id,'fig-'+ref)
   const fig=main.includes(ref)||detail.includes(ref)?'fig-'+ref:0
   return url(id,fig)
 }
 function readingTarget(root){
   const dest=lessonAnchor()
   if(dest==='trace')return root.querySelector('.trace-window')
   if(dest==='model'||dest==='fig-'+root.querySelector('[data-record]')?.dataset.record+'-EXP')return root.querySelector('.mechanism')
   if(dest==='compare'||dest==='fig-'+root.querySelector('[data-record]')?.dataset.record+'-AB')return root.querySelector('.path-comparison')
   if(dest==='cause'||dest==='follow')return root.querySelector('.lesson-'+dest)
   if(dest==='review'){
     const question=root.querySelector('.review details')
     question.open=true
     return question
   }
   if(dest==='detail')return root.querySelector('.extension p')
   if(dest==='bridge')return root.querySelector('.extension h3 + p')
   if(dest==='code')return root.querySelector('.capture')
   if(/^more-[1-3]$/.test(dest))return root.querySelectorAll('.extension p')[+dest.at(-1)-1]
   if(!dest?.startsWith('fig-'))return null
   const source=[...root.querySelectorAll('[data-fig]')].find(b=>'fig-'+b.dataset.fig===dest)
   return source?.closest('.fig-actions')?.previousElementSibling
 }
 function current(){
   const [key,,part]=String(journal.pointer('course')||'T01/15/0').split('/')
   return [keys.includes(key)?key:'T01',Number(part)||0]
 }
 function entry(){
   const [key,part]=current()
   const item=pages[key]
   const position=part===4?item.diagram?.title:item.parts?.[part-1]?.[0]
   const verb=journal.pointer('course')?'继续':'开始'
   return `<div class="read-start"><div><small>${domainTitle(key[0])}　·　已理解或掌握 ${journal.tally(series(key[0]))}</small>
    <h2>${key}　${esc(item.title)}</h2>${position?'<span>已标记 · '+esc(position)+'</span>':''}</div>
    <div class="actions"><a class="action" href="${url(key,part)}">${verb}阅读 →</a>
    ${location.hash==='#sequence'?'<a href="#atlas">查知识地图</a>':'<a href="#sequence">查看学习顺序</a>'}</div></div>`
 }
 const subjects=Object.keys(readingGroups)
 const loaded={}
 const domainTitle=a=>a==='T'?'全景十讲':fieldMap.areas[a][0]
 const directory=a=>'#atlas/stack/'+a
 const groupOf=k=>readingGroups[k[0]]?.find(([,list])=>list.includes(k))
 const stepLinks=(list,here='')=>list.map(k=>`<a href="${url(k)}" aria-current="${here===k}"><span>${k}</span>${esc(pages[k].title)}${journal.badge(k)}</a>`).join('')
 function areaIndex(a){
   if(!readingGroups[a])return ''
   return `<div class="subject-list"><h3>专题组读　<small>已理解或掌握 ${journal.tally(series(a))}</small></h3>
   <p>顺着组内问题比较机制和实现。每一节都能单独记录，图下可回查依据。</p>
   ${readingGroups[a].map(([name,list],i)=>`<section class="topic-group"><div><b>${i+1}　${esc(name)}</b><span><a href="${url(list[0])}">从组首读起 →</a></span></div>
   <div class="topic-links">${stepLinks(list)}</div></section>`).join('')}</div><h3>相关深度章节</h3>`
 }
 function directoryList(){
   return `<div class="domains">${subjects.map(a=>`<a href="${directory(a)}"><b>${a}　${domainTitle(a)}</b><span>${readingGroups[a].length} 组　·　已理解或掌握 ${journal.tally(series(a))}</span></a>`).join('')}</div>`
 }
 function search(q){
   if(!q)return ''
   const hits=[]
   const match=t=>typeof t==='string'&&t.toLowerCase().includes(q)
   for(const id of keys){
     const item=pages[id],parts=item.parts||[]
     const title=match(item.title)||match(id)
     const intro=parts.findIndex(p=>match(p[0])||match(p[1]))
     const extra=parts.findIndex(p=>match(p[3]))
     let anchor='',hint=''
     if(title||match(item.lead)||match(domainTitle(id[0]))){/* full lesson */}
     else if(item.comparison&&[item.comparison.question,...item.comparison.paths.flat(),item.comparison.guide,item.comparison.evidence].some(match)){anchor='compare';hint='两条路径'}
     else if(intro>=0)anchor=intro+1
     else if(item.diagram&&[item.diagram.title,item.diagram.intro,item.diagram.why,...item.diagram.nodes.flatMap(n=>[n.name,n.signal,n.detail])].some(match)){
       anchor=4
       hint='讲末关系图'
     }
     else if(['T09','I10'].includes(id)&&[...frameEvidence.rows.flatMap(r=>r.slice(0,3)),...frameEvidence.run,frameEvidence.duration,frameEvidence.union,frameEvidence.overlap,'15911','Perfetto 公开样本','面板迟到','on_time_finish','present_type','Buffer Stuffing'].some(match)){anchor='trace';hint='公开轨迹'}
     else if(match(item.path?.cause))anchor='cause'
     else if(match(item.path?.question))anchor='follow'
     else if(match(item.figure)||match(item.caption))anchor='fig-'+id
     else if([item.deep,item.code,item.bridge].some(match)||extra>=0){
       anchor=extra>=0?'more-'+(extra+1):match(item.deep)?'detail':match(item.code)?'code':'bridge'
       hint=match(item.code)?'实现示例':'机制与对照'
     }else if(match(item.question)||match(item.answer)){
       anchor='review'
       hint='学后复核'
     }else continue
     hits.push({id,title,anchor,hint})
   }
   hits.sort((a,b)=>Number(b.title)-Number(a.title))
   const links=hits.map(({id,anchor,hint})=>`<a href="${url(id,anchor)}"><span>${id}</span><div>${esc(pages[id].title)}${hint?'<small>'+hint+'</small>':''}</div>${journal.badge(id)}</a>`)
   return hits.length?`<article><h2>全景与专题 · ${hits.length} 项</h2><div class="topic-links">${links.join('')}</div></article>`:''
 }
 function fetchArt(a){
   if(loaded[a])return loaded[a]
   loaded[a]=new Promise((resolve,reject)=>{
     const file=document.createElement('script')
     file.src=base+'atlas/fields/'+a+'.js?v='+fieldVersions[a]
     file.onload=()=>extraArt[a+'01']?resolve():reject()
     file.onerror=reject
     document.head.append(file)
   })
   return loaded[a]
 }
 // Reference links include the point of departure, never a private record.
 function returnLink(){
   const origin=/^chapter-(m\d{2}-c\d{2})$/.exec(lessonAnchor()||'')?.[1]
   if(origin&&label(origin))return `<a class="source-return" href="${chapter(origin)}">← 回到 ${origin.toUpperCase()}　${esc(label(origin))}</a>`
   const match=/^via-([A-IT]\d{2})-(cause|follow|[1-3])$/.exec(lessonAnchor()||'')
   if(!match||!pages[match[1]])return ''
   const [,src,anchor]=match
   return `<a class="source-return" href="${url(src,anchor)}">← 回到刚才的问题　${src} · ${esc(pages[src].title)}</a>`
 }
 function connection(id,kind){
   const {before,after,cause,question}=pages[id].path
   const first=kind==='cause',ref=first?before:after
   return `<div class="lesson-${kind}"><small>${first?'前置机制':'延伸问题'}</small>
     <p>${esc(first?cause:question)}</p>
     <a href="${url(ref,'via-'+id+'-'+kind)}">${first?'回看':'追到'} ${ref}　${esc(pages[ref].title)} ↗</a></div>`
 }
 function subject(root,id){
   const item=pages[id],a=id[0]
   const seq=series(a),i=seq.indexOf(id),next=seq[i+1],prev=seq[i-1]
   const [name,peers]=groupOf(id)
   const last=id===peers.at(-1)
   const destination=next?url(next):directory(a)
   const tour=item.connection||({A:'T04',E:'T07',G:'T05'})[a]||tours.find(k=>pages[k].area===a)
   const [src,href]=item.source
   const evidence=item.refs.map(k=>fieldMap.chapterId(k)).map(k=>`<a href="${chapter(k)}">${k.toUpperCase()}　${esc(label(k))} ↗</a>`).join('')
   root.innerHTML=`<div class="pathline"><a href="#sequence">学习路径</a> / <a href="${directory(a)}">${domainTitle(a)}</a>　·　${id}</div>
   <h1>${esc(item.title)}</h1>${returnLink()}${journal.picker(id)}
   <div class="reading subject-read"><div class="outline"><b>${esc(name)}</b>
   <div class="topic-links">${stepLinks(peers,id)}</div>

   ${landmarks(id)}<a href="${directory(a)}">本领域全部专题</a>${tour?`<a href="${url(tour,item.connection?4:0)}">回到全景 · ${tour}</a>`:''}</div>
   <div class="prose">
   <div class="concept"><small>组内第 ${peers.indexOf(id)+1} / ${peers.length} 节　·　${esc(name)}</small>
   ${connection(id,'cause')}<p>${esc(item.lead)}</p>${experiments.slot(id)}${illustration(id,id)}
   <div class="extension"><h2>实现与约束</h2><p>${esc(item.deep)}</p>
   ${item.code?`<pre class="capture"><code>${esc(item.code)}</code></pre>`:''}
   <h3>回到 Android 现场</h3>${item.bridge?`<p>${esc(item.bridge)}</p>`:''}${illustration(id,item.refs[0])}</div>
   <div class="evidence"><a target="_blank" rel="noopener" href="${esc(href)}">资料　${esc(src)} ↗</a>
   <details><summary>相关深度章节 · ${item.refs.length}</summary>${evidence}</details></div></div>
   ${traceWindow(id)}${connection(id,'follow')}${related(id)}
   <div class="review"><small>学后复核 · 可选</small><details><summary>${esc(item.question)}</summary><p>${esc(item.answer)}</p></details></div>
   <div class="recap"><b>${next?(last?'下一组　':'下一节　')+esc(pages[next].title):'本领域组读结束 · 回到地图选读原章'}</b>
   <div class="actions"><a class="action finish-read" href="${destination}">标为已理解并继续 →</a>
   <a href="${destination}">${next?'只浏览下一节':'返回本领域'}</a>${prev?`<a href="${url(prev)}">← 上一节</a>`:''}</div></div>
   </div></div>`
   experiments.mount(root)
   const landmark=root.querySelector('.model-link')
   if(landmark)landmark.onclick=()=>{if(landmark.hash===location.hash)readingTarget(root)?.scrollIntoView()}
   root.querySelectorAll('.drawing').forEach(mount)
   estimate.connect(root,id)
   const target=readingTarget(root)
   if(target)requestAnimationFrame(()=>{if(target.isConnected)target.scrollIntoView({block:target.offsetHeight>innerHeight?'start':'center'})})
   journal.connect(root,()=>['course',id+'/30/0'])
   finish(root,id,next||id)
 }
 function mount(host){
   const k=host.dataset.art
   mountFigure(host,concepts[k]?.[2]||extraArt[k])
 }
 function finish(root,id,target){
   root.querySelector('.finish-read').onclick=ev=>{
     const value=journal.state(id)===4?4:2
     if(!journal.mark(id,value,['course',target+'/30/0']))ev.preventDefault()
   }
 }
 function outline(){
   return `<div class="tour-index">${tours.map(k=>{
     const {title,parts,comparison,diagram}=pages[k]
     return `<div class="tour-row">
       <a class="tour-name" href="${url(k)}"><small>${k}</small><b>${esc(title)}</b>${journal.badge(k)}</a>
       <p>${parts.map(part=>esc(part[0])).join(' · ')}</p>
       <a class="compare-link" href="${url(k,'compare')}"><span>实现对照</span>${esc(comparison.question)}</a>
       <a class="diagram-link" href="${url(k,4)}"><span>关系图</span>${esc(diagram.title)}</a>
       <a class="tour-preview" href="${url(k,'compare')}" aria-label="${k}　看对照图　${esc(comparison.question)}" tabindex="-1">${comparison.art[1]}</a>
     </div>`
   }).join('')}</div>`
 }
 function compare(id,prev){
   const {question,paths,guide,art,evidence}=pages[id].comparison
   return `<figure class="path-comparison">
     <div class="compare-meta"><small>${id}　·　两种情形　/　原理示意</small>${prev?`<a href="${url(prev,4)}">回看 ${prev} 的结论 ↗</a>`:''}</div>
     <h2>${esc(question)}</h2>
     ${paths.map(([name,...nodes],i)=>`<div class="compare-route"><strong>${i?'②':'①'}　${esc(name)}</strong>${art[i]}${nodes.map(n=>'<span>'+esc(n)+'</span>').join('')}</div>`).join('')}
     <figcaption><span class="compare-guide">${esc(guide)}</span>${esc(evidence)}</figcaption>
     ${journal.annotate(id,id+'-AB')}
   </figure>`
 }
 function diagram(id){
   const {title,intro,nodes,form,why}=pages[id].diagram
   const node=({ref,name,signal,detail,svg})=>`<a class="diagram-node" href="${url(ref)}" title="${esc(pages[ref].title)}">
    ${svg}<div><b><span>${ref}</span>${esc(name)} ↗</b><em>${esc(signal)}</em></div><span>${esc(detail)}</span></a>`
   const extra={T05:'G03',T10:'G05'}[id]
   return `<div class="concept overview-graph">
    <figure class="synthesis">
     <div class="synthesis-label"><small>${id}　关系图 · ${{flow:'顺着箭头读',join:'两路输入',compare:'并排比较'}[form]}</small><span>点图进入专题 ↗</span></div>
     <h2>${esc(title)}</h2><p>${esc(intro)}</p>
     <div class="node-grid ${form}" style="--steps:${nodes.length}">${nodes.map(node).join('')}</div>
     <figcaption>${esc(why)}</figcaption>
    </figure>
    <div class="fig-actions">${journal.annotate(id,id)}
      ${extra?`<a href="${url(extra)}">复习　${extra} · ${esc(pages[extra].title)} ↗</a>`:''}
      <button class="section-pin" data-part-pin="4">记到关系图</button><span role="status"></span>
    </div></div>`
 }
 function related(id){
   const tour=pages[id].connection
   if(!tour)return ''
   const {title,form,nodes}=pages[tour].diagram
   const links=nodes.map(({ref,name})=>ref===id?`<b aria-current="true">${ref}　${esc(name)}</b>`:`<a href="${url(ref)}">${ref}　${esc(name)}</a>`)
   return `<div class="backlinks"><a href="${url(tour,4)}">${tour} 关系图　${esc(title)} ↗</a><div>${links.join(form==='flow'?' <span>→</span> ':' <span>·</span> ')}</div></div>`
 }
 function syllabus(root){
   root.innerHTML=`<div class="atlas-top"><h1>全景十讲</h1><a href="#paths">短导读与精读 →</a></div><p>先跟随一张叠在视频上方的卡片，看清从绘制到显示的每次交接。沿同一个问题对照不同实现和限制。点讲名顺读正文，点实现对照看两条路径。讲末关系图串起实例和可选专题。</p>${entry()}<div class="actions"><b>原理演示</b><a href="#read/T02/model">缓冲何时可重写</a><a href="#read/T05/model">采样如何跨块</a><a href="#read/T10/model">透明、柔化与折射</a><a href="#read/T09/trace">从公开轨迹核对迟到</a></div>${outline()}<h2>按领域组读 · 33 组，118 节</h2><p>每组用一条线串起几个问题。每个知识点均可单独标记。</p>${directoryList()}<h2>继续深入</h2>
   <div class="actions"><a href="#atlas">按领域查阅</a><a href="${resumeTheory()}">Android 框架八讲</a><a href="#paths">短导读与精读</a></div>`
 }
 function illustration(id,k){
   if(id===k)return `<div class="drawing" data-art="${id}"></div><div class="fig-actions">${journal.annotate(id,id)}</div>`
   const ref=fieldMap.chapterId(k)
   return `<div class="drawing" data-art="${k}"></div><div class="fig-actions">${journal.annotate(id,ref.toUpperCase())}<a href="${chapter(ref)}" target="_blank" rel="noopener">查看原章及依据 ↗</a></div>`
 }
 function landmarks(id){
   if(experiments.has(id))return `<a class="model-link" href="${url(id,'model')}">看原理演示 ↗</a>`
   if(id==='I10'||id==='T09')return `<a class="model-link" href="${url(id,'trace')}">看公开线程轨迹 ↗</a>`
   return ''
 }
 function traceWindow(id){
   if(!['T09','I10'].includes(id))return ''
   const rows=frameEvidence.rows.map(([layer,token,display,late])=>`<tr><th scope="row">${esc(layer)}</th>
    <td>${token}<small>${late?'迟到':'准时'}</small></td><td>${display}<small>准时</small></td></tr>`).join('')
   const {run,overlap,union,duration}=frameEvidence
   return `<figure class="trace-window"><small>Perfetto · 公开样本 A</small>
    <h3>通知面板迟到，显示帧却准时，矛盾吗？</h3>
    <p>把卡片和视频换成 SystemUI 的状态栏和通知面板，仍然跟踪两个图层。这次两条记录的起点仅相差 40 ns，应用帧编号也相同。先按图层分开，横读每一行，看这次更新随哪张显示帧呈现。</p>
    <table aria-label="两层更新各自的呈现结果"><thead><tr><th scope="col">图层</th><th scope="col">应用帧<br>surface token</th><th scope="col">显示帧<br>display token</th></tr></thead><tbody>${rows}</tbody></table>
    <p>表中比较的是呈现时刻（present_type）。通知面板的更新晚于原定目标，而承载它的显示帧 212562 赶上了自己的目标。只按 212512 关联，就容易把状态栏的“准时”误记在面板上。</p>
    <p><b>应用工作也超时了吗？</b> 两行的 on_time_finish 都是 1，应用均按时完成。通知面板记录带有 Buffer Stuffing 标签。想象前一张图还在排队等显示，后一张即使按时画完，也要等它前面的图先走。</p>
    <h4>只展开面板这一行的 ${duration} ms</h4>
    <picture><source media="(max-width:600px)" width="320" height="469" srcset="${base}labs/threads-compact.svg"><img src="${base}labs/threads.svg" width="640" height="469" alt="面板记录的三条线程轨迹。两条同名渲染线程中，只有 15911 在这段窗口内运行。"></picture>
    <p>竖着对齐主线程和 15911 的蓝色运行段。分别运行 ${run[0]} ms 和 ${run[1]} ms。两者同时运行的 ${overlap} ms 被算了两遍。减去这段重叠，至少一条线程在运行的时间约为 <b>${union} ms</b>。</p>
    <div class="scope-note"><b>证据到这里为止</b>　这些运行片段还可能服务于别的帧。要判断是否积压，继续追前序在途缓冲。要归因到滤镜，需要相应的设备工作、读写依赖和受控对照。</div>
    <div class="actions"><a target="_blank" rel="noopener" href="${base}labs/index.html#lab-threads">核对原始区间与 SQL ↗</a><a target="_blank" rel="noopener" href="${base}labs/index.html#lab-case">换一份轨迹验证判断 ↗</a><a href="${chapter('m15-c07')}" target="_blank" rel="noopener">反查两次显示的输入 ↗</a>${journal.annotate(id,id+'-TRACE')}</div></figure>`
 }
 function frameworkBridge(id){
   return systems.map(([tour,where,why],i)=>tour!==id?'':`<div class="system-anchor"><small>把卡片换成下拉面板</small>
   <p>${why}</p><a href="${theoryHref(i+1,where)}">Android 第 ${i+1} 讲 · ${units[i][4][where-1][0]} ↗</a></div>`).join('')
 }
 function lesson(root,key){
   const id=keys.includes(key)?key:'T01'
   const item=pages[id]
   if(!item.parts){
     if(extraArt[id])return subject(root,id)
     root.innerHTML='<h1>'+esc(item.title)+'</h1><p role="status">载入本领域图示…</p>'
     fetchArt(id[0]).then(()=>{
       if(root.isConnected)subject(root,id)
     },()=>{
       delete loaded[id[0]]
       if(!root.isConnected)return
       root.querySelector('p').innerHTML='图示未能载入。<button>重试</button>'
       root.querySelector('button').onclick=()=>lesson(root,id)
     })
     return
   }
   const part=Number(lessonAnchor())||0
   const seq=series(id[0]),index=seq.indexOf(id),next=seq[index+1]
   const {area,title,lead,parts,question,answer}=item
   const sectionList=parts.map(([h],i)=>`<a href="${url(id,i+1)}">${i+1}　${esc(h)}</a>`).join('')
   const content=parts.map(([h,text,k,more,detail],i)=>`<div class="concept"><small>${id}.${i+1}　/　${parts.length}</small>
     <h2>${esc(h)}</h2><p>${esc(text)}</p>${experiments.slot(id,i+1)}${illustration(id,k)}
     <div class="extension"><small>对照机制</small><p>${esc(more)}</p>${illustration(id,detail)}</div>
     ${id==='T10'&&i===0?'<a class="refraction" href="#read/H02/via-T10-1">对照折射图 · 轮廓固定时，背景取样点怎样偏移？ ↗</a>':''}
     <button class="section-pin" data-part-pin="${i+1}">记到本节</button><span role="status"></span></div>`).join('')
   root.innerHTML=`<div class="pathline"><a href="#sequence">全景十讲</a> / ${id}　<a href="#atlas/stack/${area}">${fieldMap.areas[area][0]} ↗</a></div>
    <h1>${esc(title)}</h1>${returnLink()}${journal.picker(id)}
    <div class="reading"><div class="outline"><b>本讲脉络</b><a href="${url(id,'compare')}">两种情形</a>${sectionList}${landmarks(id)}<a href="${url(id,4)}">本讲关系图 ↗</a>
<a href="#sequence">所有讲次</a></div>
    <div class="prose"><p>${esc(lead)}</p>${compare(id,seq[index-1])}${content}${traceWindow(id)}${diagram(id)}${frameworkBridge(id)}
    ${readingGroups[area]?`<div class="related-field">沿本讲继续　<a href="${directory(area)}">${domainTitle(area)} · ${readingGroups[area].length} 组图解 →</a></div>`:''}
    <div class="review"><small>学后复核 · 可选</small><details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details></div>
    <div class="recap"><p>${esc(item.comparison.after)}</p><b>${next?'下一讲　'+esc(pages[next].title):'完成全景，回到技术地图选一个领域'}</b>
    <div class="actions"><a class="action finish-read" href="${next?url(next):'#atlas'}">标为已理解并继续 →</a>
    <a href="${next?url(next):'#sequence'}">${next?'只浏览下一讲':'回到目录'}</a></div></div></div></div>`
   experiments.mount(root)
   const landmark=root.querySelector('.model-link')
   if(landmark)landmark.onclick=()=>{if(landmark.hash===location.hash)readingTarget(root)?.scrollIntoView()}
   root.querySelectorAll('.drawing').forEach(mount)
   const sections=[...root.querySelectorAll('.concept')]
   const anchor=pos=>['course',id+'/30/'+pos]
   const at=()=>sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.35).length
   journal.connect(root,()=>anchor(at()))
   root.querySelectorAll('[data-part-pin]').forEach(btn=>btn.onclick=()=>{
     if(journal.pin(...anchor(+btn.dataset.partPin)))btn.nextElementSibling.textContent='已设为续学位置'
   })
   finish(root,id,next||id)
   const [comparison,...links]=root.querySelectorAll('.outline a[href^="#read/"]:not(.model-link)')
   comparison.onclick=()=>{if(comparison.hash===location.hash)root.querySelector('.path-comparison').scrollIntoView()}
   function update(){
     const i=at()
     comparison.setAttribute('aria-current',String(i===0))
     links.forEach((a,j)=>a.setAttribute('aria-current',String(i===j+1)))
   }
   links.forEach((a,i)=>a.onclick=()=>{if(a.hash===location.hash)sections[i]?.scrollIntoView()})
   const frame=requestAnimationFrame(()=>{
     const target=readingTarget(root)
     if(target)target.scrollIntoView({block:target.offsetHeight>innerHeight?'start':'center'})
     else if(sections[part-1])sections[part-1].scrollIntoView()
     else scrollTo(0,0)
     update()
     addEventListener('scroll',update,{passive:true})
   })
   stopReading=()=>{cancelAnimationFrame(frame);removeEventListener('scroll',update)}
 }
 return {reopen,entry,syllabus,lesson,url,series,outline,areaIndex,directoryList,search}
})()
