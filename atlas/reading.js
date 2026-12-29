// Entry points for the technical overview. Only explicit choices bookmark a page.
const reading=(()=>{
 const keys=Object.keys(pages)
 const series=prefix=>keys.filter(k=>k.startsWith(prefix))
 const tours=series('T')
 const url=(id,d=15,p=0)=>'#read/'+id+'/'+d+(p?'/'+p:'')
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 // Resolve existing references against the actual syllabus, including older notes.
 function reopen(id,note,clip=note.annotations?.[0]){
   const item=pages[id]
   const ref=clip?.ref
   const main=item.parts?[id,...item.parts.map(r=>fieldMap.chapterId(r[2]).toUpperCase())]:[id]
   const detail=item.parts?item.parts.map(r=>fieldMap.chapterId(r[4]).toUpperCase()):[fieldMap.chapterId(item.refs[0]).toUpperCase()]
   const minutes=clip?.minutes||note.minutes
   const depth=minutes===30||(!main.includes(ref)&&detail.includes(ref))?30:15
   const fig=main.includes(ref)||detail.includes(ref)?'fig-'+ref:0
   return url(id,depth,fig)
 }
 function readingTarget(root){
   const dest=location.hash.split('/')[3]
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
   const [key,d,part]=String(journal.pointer('course')||'T01/15/0').split('/')
   return [keys.includes(key)?key:'T01',d==='30'?30:15,Number(part)||0]
 }
 function entry(){
   const [key,,part]=current()
   const item=pages[key]
   const position=part===4?item.diagram?.title:item.parts?.[part-1]?.[0]
   const verb=journal.pointer('course')?'继续':'开始'
   return `<div class="read-start"><div><small>${domainTitle(key[0])}　·　已理解或掌握 ${journal.tally(series(key[0]))}</small>
    <h2>${key}　${esc(item.title)}</h2>${position?'<span>已标记 · '+esc(position)+'</span>':''}</div>
    <div class="actions"><a class="action" href="${url(key,15,part)}">${verb} 15 分钟 →</a><a class="action secondary" href="${url(key,30,part)}">30 分钟深入 →</a>
    ${location.hash==='#sequence'?'<a href="#atlas">查知识地图</a>':'<a href="#sequence">查看学习顺序</a>'}</div></div>`
 }
 const subjects=Object.keys(readingGroups)
 const loaded={}
 const domainTitle=a=>a==='T'?'全景十讲':fieldMap.areas[a][0]
 const directory=a=>'#atlas/stack/'+a
 const groupOf=k=>readingGroups[k[0]]?.find(([,list])=>list.includes(k))
 const stepLinks=(list,d,here='')=>list.map(k=>`<a href="${url(k,d)}" aria-current="${here===k}"><span>${k}</span>${esc(pages[k].title)}${journal.badge(k)}</a>`).join('')
 function areaIndex(a){
   if(!readingGroups[a])return ''
   return `<div class="subject-list"><h3>专题组读　<small>已理解或掌握 ${journal.tally(series(a))}</small></h3>
   <p>每组按编号顺序读。15 分钟看主图和原理，30 分钟多看一层技术细节与实例。可单独记录每一节。</p>
   ${readingGroups[a].map(([name,list],i)=>`<section class="topic-group"><div><b>${i+1}　${esc(name)}</b><span><a href="${url(list[0],15)}">15 分钟</a>　<a href="${url(list[0],30)}">30 分钟</a></span></div>
   <div class="topic-links">${stepLinks(list,current()[1])}</div></section>`).join('')}</div><h3>相关深度章节</h3>`
 }
 function directoryList(){
   return `<div class="domains">${subjects.map(a=>`<a href="${directory(a)}"><b>${a}　${domainTitle(a)}</b><span>${readingGroups[a].length} 组　·　已理解或掌握 ${journal.tally(series(a))}</span></a>`).join('')}</div>`
 }
 function search(q){
   if(!q)return ''
   const hits=[],normal=current()[1]
   const match=t=>typeof t==='string'&&t.toLowerCase().includes(q)
   for(const id of keys){
     const item=pages[id],parts=item.parts||[]
     const title=match(item.title)||match(id)
     const intro=parts.findIndex(p=>match(p[0])||match(p[1]))
     const extra=parts.findIndex(p=>match(p[3]))
     let d=normal,anchor='',hint=''
     if(title||match(item.lead)||match(domainTitle(id[0]))){/* full lesson */}
     else if(intro>=0)anchor=intro+1
     else if(item.diagram&&[item.diagram.title,item.diagram.intro,item.diagram.why,...item.diagram.nodes.flatMap(n=>[n.name,n.signal,n.detail])].some(match)){
       anchor=4
       hint='讲末关系图'
     }
     else if(match(item.figure)||match(item.caption))anchor='fig-'+id
     else if([item.deep,item.code,item.bridge].some(match)||extra>=0){
       d=30
       anchor=extra>=0?'more-'+(extra+1):match(item.deep)?'detail':match(item.code)?'code':'bridge'
       hint=match(item.code)?'30 分钟版 · 示例':'30 分钟版 · 深入一层'
     }else if(match(item.question)||match(item.answer)){
       anchor='review'
       hint='学后复核'
     }else continue
     hits.push({id,title,d,anchor,hint})
   }
   hits.sort((a,b)=>Number(b.title)-Number(a.title))
   const links=hits.map(({id,d,anchor,hint})=>`<a href="${url(id,d,anchor)}"><span>${id}</span><div>${esc(pages[id].title)}${hint?'<small>'+hint+'</small>':''}</div>${journal.badge(id)}</a>`)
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
 function subject(root,id,d){
   const item=pages[id],a=id[0],change=d===15?30:15
   const seq=series(a),i=seq.indexOf(id),next=seq[i+1],prev=seq[i-1]
   const [name,peers]=groupOf(id)
   const last=id===peers.at(-1)
   const destination=next?url(next,d):directory(a)
   const tour=item.connection||({A:'T04',E:'T07',G:'T05'})[a]||tours.find(k=>pages[k].area===a)
   const [src,href]=item.source
   const evidence=item.refs.map(k=>fieldMap.chapterId(k)).map(k=>`<a href="${chapter(k)}">${k.toUpperCase()}　${esc(label(k))} ↗</a>`).join('')
   root.innerHTML=`<div class="pathline"><a href="#sequence">学习路径</a> / <a href="${directory(a)}">${domainTitle(a)}</a>　·　${id}　/　每组 ${d} 分钟</div>
   <h1>${esc(item.title)}</h1>${journal.picker(id)}
   <div class="reading subject-read"><div class="outline"><b>${esc(name)}</b>
   <div class="topic-links">${stepLinks(peers,d,id)}</div>
   <a class="depth" href="${url(id,change)}">切换到 ${change} 分钟版 ⇄</a>
   <a href="${directory(a)}">本领域全部专题</a>${tour?`<a href="${url(tour,d,item.connection?4:0)}">回到全景 · ${tour}</a>`:''}</div>
   <div class="prose">
   <div class="concept"><small>组内第 ${peers.indexOf(id)+1} / ${peers.length} 节　·　${esc(name)}</small>
   <p>${esc(item.lead)}</p>${illustration(id,id)}
   ${d===30?`<div class="extension"><h2>深入一层</h2><p>${esc(item.deep)}</p>
   ${item.code?`<pre class="capture"><code>${esc(item.code)}</code></pre>`:''}
   <h3>回到 Android 现场</h3>${item.bridge?`<p>${esc(item.bridge)}</p>`:''}${illustration(id,item.refs[0])}</div>`:`<a class="go-deeper" href="${url(id,30)}">展开技术细节${item.code?'、示例':''}与 Android 对照图 →</a>`}
   <div class="evidence"><a target="_blank" rel="noopener" href="${esc(href)}">资料　${esc(src)} ↗</a>
   <details><summary>相关深度章节 · ${item.refs.length}</summary>${evidence}</details></div></div>
   ${related(id,d)}
   <div class="review"><small>学后复核 · 可选</small><details><summary>${esc(item.question)}</summary><p>${esc(item.answer)}</p></details></div>
   <div class="recap"><b>${next?(last?'下一组　':'下一节　')+esc(pages[next].title):'本领域组读结束 · 回到地图选读原章'}</b>
   <div class="actions"><a class="action finish-read" href="${destination}">标为已理解并继续 →</a>
   <a href="${destination}">${next?'只浏览下一节':'返回本领域'}</a>${prev?`<a href="${url(prev,d)}">← 上一节</a>`:''}</div></div>
   </div></div>`
   root.querySelectorAll('.drawing').forEach(mount)
   estimate.connect(root,id)
   const target=readingTarget(root)
   if(target)requestAnimationFrame(()=>{if(target.isConnected)target.scrollIntoView({block:'center'})})
   journal.connect(root,()=>['course',id+'/'+d+'/0'])
   finish(root,id,next||id,d)
 }
 function mount(host){
   const k=host.dataset.art
   mountFigure(host,concepts[k]?.[2]||extraArt[k])
 }
 function finish(root,id,target,d){
   root.querySelector('.finish-read').onclick=ev=>{
     const value=journal.state(id)===4?4:2
     if(!journal.mark(id,value,['course',target+'/'+d+'/0']))ev.preventDefault()
   }
 }
 function outline(){
   const d=current()[1]
   return `<div class="tour-index">${tours.map(k=>`<div class="tour-row"><a href="${url(k,d)}"><small>${k}</small><div><b>${esc(pages[k].title)}</b><span>${pages[k].parts.map(part=>esc(part[0])).join(' · ')}</span></div>${journal.badge(k)}</a>
   <a class="diagram-link" href="${url(k,d,4)}">关系图　${esc(pages[k].diagram.title)} ↗</a></div>`).join('')}</div>`
 }
 function diagram(id,d){
   const {title,intro,nodes,form,why}=pages[id].diagram
   const node=({ref,name,signal,detail,svg})=>`<a class="diagram-node" href="${url(ref,d)}" title="${esc(pages[ref].title)}">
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
      ${extra?`<a href="${url(extra,d)}">复习　${extra} · ${esc(pages[extra].title)} ↗</a>`:''}
      <button class="section-pin" data-part-pin="4">记到关系图</button><span role="status"></span>
    </div></div>`
 }
 function related(id,d){
   const tour=pages[id].connection
   if(!tour)return ''
   const {title,form,nodes}=pages[tour].diagram
   const links=nodes.map(({ref,name})=>ref===id?`<b aria-current="true">${ref}　${esc(name)}</b>`:`<a href="${url(ref,d)}">${ref}　${esc(name)}</a>`)
   return `<div class="backlinks"><a href="${url(tour,d,4)}">${tour} 关系图　${esc(title)} ↗</a><div>${links.join(form==='flow'?' <span>→</span> ':' <span>·</span> ')}</div></div>`
 }
 function syllabus(root){
   root.innerHTML=`<div class="atlas-top"><h1>全景十讲</h1><a href="#paths">短导读与精读 →</a></div><p>先跟随一张叠在视频上方的卡片，看清从绘制到显示的每次交接。15 分钟版读三张图，30 分钟版再展开三张。每讲用一张关系图串起实例和可选专题。复习时可从关系图直接进入。</p>${entry()}${outline()}<h2>按领域组读 · 33 组，118 节</h2><p>每组用一条线串起几个问题。15 分钟看主图，30 分钟加读实例。每个知识点均可单独标记。</p>${directoryList()}<h2>继续深入</h2>
   <div class="actions"><a href="#atlas">按领域和优先级查阅</a><a href="${resumeTheory()}">Android 框架八讲</a><a href="#paths">短导读与精读</a></div>`
 }
 function illustration(id,k){
   if(id===k)return `<div class="drawing" data-art="${id}"></div><div class="fig-actions">${journal.annotate(id,id)}</div>`
   const ref=fieldMap.chapterId(k)
   return `<div class="drawing" data-art="${k}"></div><div class="fig-actions">${journal.annotate(id,ref.toUpperCase())}<a href="${chapter(ref)}" target="_blank" rel="noopener">查看原章及依据 ↗</a></div>`
 }
 function lesson(root,key,d){
   const id=keys.includes(key)?key:'T01'
   const item=pages[id]
   if(!item.parts){
     if(extraArt[id])return subject(root,id,d)
     root.innerHTML='<h1>'+esc(item.title)+'</h1><p role="status">载入本领域图示…</p>'
     fetchArt(id[0]).then(()=>{
       if(root.isConnected)subject(root,id,d)
     },()=>{
       delete loaded[id[0]]
       if(!root.isConnected)return
       root.querySelector('p').innerHTML='图示未能载入。<button>重试</button>'
       root.querySelector('button').onclick=()=>lesson(root,id,d)
     })
     return
   }
   const part=Number(location.hash.split('/')[3])||0
   const seq=series(id[0]),index=seq.indexOf(id),next=seq[index+1]
   const change=d===15?30:15
   const {area,title,lead,parts,question,answer}=item
   const sectionList=parts.map(([h],i)=>`<a href="${url(id,d,i+1)}">${i+1}　${esc(h)}</a>`).join('')
   const content=parts.map(([h,text,k,more,detail],i)=>`<div class="concept"><small>${id}.${i+1}　/　${parts.length}</small>
     <h2>${esc(h)}</h2><p>${esc(text)}</p>${illustration(id,k)}
     ${d===30?`<div class="extension"><small>深入一层</small><p>${esc(more)}</p>${illustration(id,detail)}</div>`:''}
     <button class="section-pin" data-part-pin="${i+1}">记到本节</button><span role="status"></span></div>`).join('')
   root.innerHTML=`<div class="pathline"><a href="#sequence">全景十讲</a> / ${id}　·　${d} 分钟　<a href="#atlas/stack/${area}">${fieldMap.areas[area][0]} ↗</a></div>
    <h1>${esc(title)}</h1>${journal.picker(id)}
    <div class="reading"><div class="outline"><b>本讲脉络</b>${sectionList}<a href="${url(id,d,4)}">本讲关系图 ↗</a>
     <a class="depth" href="${url(id,change)}">切换到 ${change} 分钟版 ⇄</a><a href="#sequence">所有讲次</a></div>
    <div class="prose"><p>${esc(lead)}</p>${content}${diagram(id,d)}
    ${readingGroups[area]?`<div class="related-field">沿本讲继续　<a href="${directory(area)}">${domainTitle(area)} · ${readingGroups[area].length} 组图解 →</a></div>`:''}
    <div class="review"><small>学后复核 · 可选</small><details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details></div>
    <div class="recap"><b>${next?'下一讲　'+esc(pages[next].title):'完成全景，回到技术地图选一个领域'}</b>
    <div class="actions"><a class="action finish-read" href="${next?url(next,d):'#atlas'}">标为已理解并继续 →</a>
    <a href="${next?url(next,d):'#sequence'}">${next?'只浏览下一讲':'回到目录'}</a></div></div></div></div>`
   root.querySelectorAll('.drawing').forEach(mount)
   const sections=[...root.querySelectorAll('.concept')]
   const anchor=pos=>['course',id+'/'+d+'/'+pos]
   const at=()=>sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.35).length
   journal.connect(root,()=>anchor(at()))
   root.querySelectorAll('[data-part-pin]').forEach(btn=>btn.onclick=()=>{
     if(journal.pin(...anchor(+btn.dataset.partPin)))btn.nextElementSibling.textContent='已设为续学位置'
   })
   finish(root,id,next||id,d)
   const links=[...root.querySelectorAll('.outline a[href^="#read/"]:not(.depth)')]
   function update(){
     const i=at()
     root.querySelector('.depth').href=url(id,change,i)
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
