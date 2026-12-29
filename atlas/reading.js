// Entry points for the technical overview. Only explicit choices bookmark a page.
const reading=(()=>{
 const keys=Object.keys(pages)
 const series=prefix=>keys.filter(k=>k.startsWith(prefix))
 const tours=series('T')
 const url=(id,d=15,p=0)=>'#read/'+id+'/'+d+(p?'/'+p:'')
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 function current(){
   const [key,d,part]=String(journal.pointer('course')||'T01/15/0').split('/')
   return [keys.includes(key)?key:'T01',d==='30'?30:15,Number(part)||0]
 }
 function entry(){
   const [key,,part]=current()
   const item=pages[key]
   const verb=journal.pointer('course')?'继续':'开始'
   return `<div class="read-start"><div><small>全景十讲　·　已理解或掌握 ${journal.tally(tours)}</small>
    <h2>${key}　${esc(item.title)}</h2>${part&&item.parts?.[part-1]?'<span>已标记 · '+esc(item.parts[part-1][0])+'</span>':''}</div>
    <div class="actions"><a class="action" href="${url(key,15,part)}">${verb} 15 分钟 →</a><a class="action secondary" href="${url(key,30,part)}">30 分钟深入 →</a>
    <a href="#sequence">查看学习顺序</a></div></div>`
 }
 function outline(){
   return `<div class="tour-index">${tours.map(k=>`<a href="${url(k,current()[1])}"><small>${k}</small><div><b>${esc(pages[k].title)}</b><span>${pages[k].parts.map(part=>esc(part[0])).join(' · ')}</span></div>${journal.badge(k)}</a>`).join('')}</div>`
 }
 function syllabus(root){
   root.innerHTML=`<h1>全景十讲</h1><p>先跟随一张叠在视频上方的卡片，看清从绘制到显示的每次交接。每讲主线读三张图，深入版再展开三张。时长是阅读建议。</p>${entry()}${outline()}<h2>继续深入</h2>
   <div class="actions"><a href="#atlas">按领域和优先级查阅</a><a href="${resumeTheory()}">Android 框架八讲</a><a href="#paths">专题导读与精读</a></div>`
 }
 function illustration(id,k){
   const ref=fieldMap.chapterId(k)
   return `<div class="drawing" data-art="${k}"></div><div class="fig-actions">${journal.annotate(id,ref.toUpperCase())}<a href="${chapter(ref)}" target="_blank" rel="noopener">查看原章及依据 ↗</a></div>`
 }
 function lesson(root,key,d){
   const id=keys.includes(key)?key:'T01'
   const item=pages[id]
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
    <div class="reading"><div class="outline"><b>本讲脉络</b>${sectionList}
     <a class="depth" href="${url(id,change)}">切换到 ${change} 分钟版 ⇄</a><a href="#sequence">所有讲次</a></div>
    <div class="prose"><p>${esc(lead)}</p>${content}
    <div class="review"><small>学后复核 · 可选</small><details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details></div>
    <div class="recap"><b>${next?'下一讲　'+esc(pages[next].title):'完成全景，回到技术地图选一个领域'}</b>
    <div class="actions"><a class="action finish-read" href="${next?url(next,d):'#atlas'}">标为已理解并继续 →</a>
    <a href="${next?url(next,d):'#sequence'}">${next?'只浏览下一讲':'回到目录'}</a></div></div></div></div>`
   root.querySelectorAll('.drawing').forEach(host=>{
     const k=host.dataset.art
     mountFigure(host,concepts[k]?.[2]||extraArt[k])
   })
   const sections=[...root.querySelectorAll('.concept')]
   const anchor=pos=>['course',id+'/'+d+'/'+pos]
   const at=()=>sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.35).length
   journal.connect(root,()=>anchor(at()))
   root.querySelectorAll('[data-part-pin]').forEach(btn=>btn.onclick=()=>{
     if(journal.pin(...anchor(+btn.dataset.partPin)))btn.nextElementSibling.textContent='已设为续学位置'
   })
   root.querySelector('.finish-read').onclick=ev=>{
     const value=journal.state(id)===4?4:2
     if(!journal.mark(id,value,next?['course',next+'/'+d+'/0']:anchor(0)))ev.preventDefault()
   }
   const links=[...root.querySelectorAll('.outline a:not(.depth)')]
   function update(){
     const i=at()
     root.querySelector('.depth').href=url(id,change,i)
     links.forEach((a,j)=>a.setAttribute('aria-current',String(i===j+1)))
   }
   links.forEach((a,i)=>a.onclick=()=>{if(a.hash===location.hash)sections[i]?.scrollIntoView()})
   const frame=requestAnimationFrame(()=>{
     if(sections[part-1])sections[part-1].scrollIntoView()
     else scrollTo(0,0)
     update()
     addEventListener('scroll',update,{passive:true})
   })
   stopReading=()=>{cancelAnimationFrame(frame);removeEventListener('scroll',update)}
 }
 return {entry,syllabus,lesson,url,series,outline}
})()
