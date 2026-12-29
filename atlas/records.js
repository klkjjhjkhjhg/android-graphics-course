// Only explicit user actions call commit. Browsing and reading are side-effect free.
const journal=(()=>{
 const key='agc.journal.v1'
 const states=['未学习','学习中','已理解','需要复习','已掌握']
 const fields=['自由笔记','我的理解','与工作的关联','尚未解决的问题','深入研究与资料']
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const get=k=>{try{return localStorage.getItem('agc.'+k)}catch{return null}}
 const load=()=>JSON.parse(localStorage.getItem(key)||'{"records":{},"base":{}}')
 const legacy=id=>get(id.startsWith('u')?'theory.done.'+id.slice(1):'complete.'+id)==='1'?2:0
 const chapterIds=modules.flatMap(m=>Object.keys(m[2]))
 const unitIds=Array.from({length:8},(_,i)=>'u'+(i+1))
 const sub=n=>[1,2,3].map(i=>'c'+n+'.'+i)
 const pageIds=typeof pages==='undefined'?[]:Object.keys(pages)
 const ids=[...pageIds,...unitIds,...unitIds.flatMap(x=>sub(x.slice(1))),...chapterIds]
 let db
 try{db=load()}catch{db={records:{},base:{}}}
 function reloadJournal(){try{db=load();refresh()}catch{}}
 addEventListener('storage',e=>{if(e.key===key)reloadJournal()})
 addEventListener('pageshow',e=>{if(e.persisted)reloadJournal()})
 const entry=(id,type)=>db.records[id+'@'+type]
 const state=id=>entry(id,'status')?.value??legacy(id)
 const done=id=>[2,4].includes(state(id))
 const pointer=k=>entry('resume',k)?.value
 function commit(changes){
   try{
     const latest=load()
     for(const k in changes){
       if(JSON.stringify(db.records[k])!==JSON.stringify(latest.records[k]))throw Error('changed')
       latest.records[k]={value:changes[k],time:Date.now()}
     }
     localStorage.setItem(key,JSON.stringify(latest))
     db=latest
     return true
   }catch(e){
     alert(e.message==='changed'?'另一标签页已修改该记录。请先复制草稿，刷新后再保存。':'本机保存失败，请检查浏览器存储空间和权限。')
     return false
   }
 }
 function mark(id,v,bookmark){
   const changes={[id+'@status']:v}
   if(bookmark&&v!==0)changes['resume@'+bookmark[0]]=bookmark[1]
   if(!commit(changes))return false
   refresh()
   return true
 }
 const badge=id=>`<span class="level l${state(id)}">${states[state(id)]}</span>`
 const note=id=>entry(id,'note')?.value||{}
 const hasNote=id=>fields.some((_,i)=>note(id)[i]?.trim())||!!note(id).annotations?.length
 const picker=id=>`<div class="recordbar" data-record="${id}"><label>我的进度 <select aria-label="学习状态">${states.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label><button data-notes>笔记</button><button data-pin>记到这里</button><span role="status"></span></div>`
 const annotate=(id,fig)=>`<button class="annotate" data-on="${id}" data-fig="${fig}">＋ 图 ${fig} 批注</button>`
 function refresh(){
   document.querySelectorAll('[data-record]').forEach(el=>{
     const id=el.dataset.record
     el.querySelector('select').value=state(id)
     el.querySelector('[data-notes]').textContent=hasNote(id)?'查看笔记 · 已记':'＋ 写笔记'
   })
   document.querySelectorAll('[data-on]').forEach(b=>{
     const count=note(b.dataset.on).annotations?.filter(a=>a.ref===b.dataset.fig).length
     b.textContent='图 '+b.dataset.fig+' · '+(count?count+' 条批注':'＋ 批注')
   })
 }
 function edit(id,anchor){
   const original=note(id)
   const [route,article,depth]=location.hash.slice(1).split('/')
   const minutes=pageIds.includes(id)&&route==='read'&&article===id?(depth==='30'?30:15):original.minutes
   const annotations=(original.annotations||[]).map(x=>({...x}))
   if(anchor)annotations.unshift({...anchor,minutes,body:''})
   const d=document.createElement('dialog')
   d.className='notebook'
   d.innerHTML=`<h2>学习笔记 · ${escape(id.toUpperCase())}</h2><p>仅写笔记不会改变学习进度。保存到本机后可在「我的记录」手动同步。</p>
   <div class="clips"></div>${fields.map((name,i)=>`<label>${name}<textarea rows="${i?2:4}" maxlength="20000"></textarea></label>`).join('')}
   <div class="bookbuttons"><button class="keep">保存笔记</button><button class="cancel">取消</button></div>`
   const subject=pageIds.includes(id)?pages[id].title:id.startsWith('m')?modules[+id.slice(1,3)-1][2][id]:id.startsWith('u')?units[+id.slice(1)-1][1]:units[+id[1]-1][4][+id[3]-1][0]
   d.querySelector('h2').textContent=subject+' · 笔记'
   d.querySelectorAll('textarea').forEach((el,i)=>el.value=original[i]||'')
   const clips=d.querySelector('.clips')
   annotations.forEach(a=>{
     const row=document.createElement('div')
     row.innerHTML='<blockquote></blockquote><textarea aria-label="批注" rows="2" maxlength="10000" placeholder="写下对这里的理解或问题"></textarea><button>移除此条批注</button>'
     row.querySelector('blockquote').textContent=a.ref?'图 '+a.ref:a.quote
     if(pageIds.includes(id)&&a.ref){
       const jump=document.createElement('a')
       jump.href=reading.reopen(id,original,a)
       jump.textContent=' 查看原图 ↗'
       jump.target='_blank'
       jump.rel='noopener'
       row.querySelector('blockquote').append(jump)
     }
     const area=row.querySelector('textarea')
     area.value=a.body
     area.oninput=()=>a.body=area.value
     row.querySelector('button').onclick=()=>{annotations.splice(annotations.indexOf(a),1);row.remove()}
     clips.append(row)
   })
   d.querySelector('.keep').onclick=()=>{
     if(JSON.stringify(note(id))!==JSON.stringify(original)){alert('记录已在其他标签页更新。请先复制草稿，再重新打开笔记。');return}
     const value={annotations:annotations.filter(a=>a.body.trim())}
     if([15,30].includes(minutes))value.minutes=minutes
     d.querySelectorAll('label textarea').forEach((el,i)=>value[i]=el.value)
     if(commit({[id+'@note']:value})){refresh();d.close();if(location.hash==='#records')render()}
   }
   d.querySelector('.cancel').onclick=()=>d.close()
   d.onclose=()=>d.remove()
   document.body.append(d)
   d.showModal()
   d.querySelector('textarea').focus()
 }
 function connect(root,where,changed=()=>{}){
   root.querySelectorAll('[data-record]').forEach(el=>{
     const id=el.dataset.record
     const report=msg=>el.querySelector('[role=status]').textContent=msg
     el.querySelector('select').onchange=e=>{
       const v=+e.target.value
       if(mark(id,v,where(id))){report('已保存 · '+states[v]);changed()}else refresh()
     }
     el.querySelector('[data-pin]').onclick=()=>{
       const [name,v]=where(id)
       if(commit({['resume@'+name]:v}))report('已设续学位置')
     }
     el.querySelector('[data-notes]').onclick=()=>edit(id)
   })
   root.querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>edit(b.dataset.on,{ref:b.dataset.fig}))
   refresh()
 }
 let floating
 document.addEventListener('selectionchange',()=>{
   floating?.remove()
   const sel=getSelection()
   if(!sel.rangeCount||sel.isCollapsed||!sel.toString().trim()||document.querySelector('dialog[open]'))return
   const box=sel.getRangeAt(0)
   const node=box.commonAncestorContainer
   const source=(node.nodeType===1?node:node.parentElement)?.closest('.concept,section.chapter,.prose')
   const id=(source?.matches('.prose')?source.closest('main'):source)?.querySelector('[data-record]')?.dataset.record||source?.closest('.reading')?.closest('main')?.querySelector('[data-record]')?.dataset.record
   if(!id)return
   const quote=sel.toString().slice(0,2000)
   floating=document.createElement('button')
   floating.className='quoteButton'
   floating.textContent='＋ 批注选中文字'
   floating.onmousedown=e=>e.preventDefault()
   floating.onclick=()=>{floating.remove();edit(id,{quote})}
   document.body.append(floating)
 })
 addEventListener('hashchange',()=>floating?.remove())
 const tally=list=>list.filter(done).length+' / '+list.length
 function overview(inCenter=false){
   const groups=[['全景十讲',pageIds.filter(k=>k.startsWith('T'))],['领域专题',pageIds.filter(k=>!k.startsWith('T'))],['Android 八讲',unitIds],['八讲概念',unitIds.flatMap(x=>sub(x.slice(1)))],['深度章节',chapterIds]]
   return `<div class="counts">${groups.map(([name,list],index)=>`<a href="#records" data-record-group="${index}">${name}<b>${tally(list)}</b></a>`).join('')}</div>
   <div class="statsline">统计已理解和已掌握 · 各项独立标记，浏览不计进度　<a href="#records" data-record-group="5">${inCenter?'查看笔记与同步':'我的记录与同步'} →</a></div>`
 }
 function center(root){
   const list=ids.map(id=>{
     if(pageIds.includes(id))return {id,title:pages[id].title,url:reading.reopen(id,note(id))}
     const [m,i]=id.slice(1).split('.').map(Number)
     const title=id.startsWith('m')?label(id):i?units[m-1][4][i-1][0]:units[m-1][1]
     const url=id.startsWith('m')?chapter(id):theoryHref(m,readingTime(),i||0)
     return {id,title,url}
   })
   root.innerHTML=`<h1>我的学习地图</h1>${overview(true)}
    <p>主动选择状态会保存续学位置。只想留书签可点「记到这里」。复习完全由你安排。</p>
    <div class="legendLevels">${states.map((v,i)=>`<span class="level l${i}">${v}</span>`).join('')}</div>
    <details class="tour-records"><summary>全景十讲　${tally(reading.series("T"))}</summary>${reading.outline()}</details>
    <details class="topic-records"><summary>领域专题与进度</summary>${reading.directoryList()}</details>
    <p>下方 Android 八讲每讲的 1、2、3 分别对应三个核心概念，点击可回到正文。</p><div class="tilemap">${units.map(([name],i)=>`<div><a href="${theoryHref(i+1,readingTime())}">${i+1} · ${name} ${badge('u'+(i+1))}</a><div>${sub(i+1).map((id,j)=>`<a title="${units[i][4][j][0]}" href="${theoryHref(i+1,readingTime(),j+1)}" class="level l${state(id)}">${j+1}</a>`).join('')}</div>概念 ${tally(sub(i+1))}</div>`).join('')}</div>
    <details class="chapter-records"><summary>展开深度地图 · 17 个模块，173 章</summary>${modules.map(([folder,name,chapters],i)=>`<p>M${i+1}　${escape(name)}　${tally(Object.keys(chapters))}</p><div class="legendLevels">${Object.keys(chapters).map(id=>`<a href="${chapter(id)}" class="level l${state(id)}" title="${escape(chapters[id])} · ${states[state(id)]}">${id.slice(-2)}</a>`).join('')}</div>`).join('')}</details>
   <div id="privateSync"></div>
    <h2>课程记录 · ${ids.filter(hasNote).length} 份笔记</h2>
    <div class="filterbar"><select aria-label="筛选记录"><option value="">全部记录</option><option value="notes">有笔记</option><option value="issues">有遗留问题</option>${states.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select><input type="search" aria-label="查找笔记" placeholder="查找课程、笔记、批注"></div><div id="bookList"></div>`
   const query=root.querySelector('input[type=search]'),filter=root.querySelector('select')
   function display(){
     const val=filter.value
     const result=list.filter(({id,title})=>(!val||(val==='notes'?hasNote(id):val==='issues'?note(id)[3]?.trim():state(id)===+val))&&
       (id+title+JSON.stringify(note(id))).toLowerCase().includes(query.value.trim().toLowerCase()))
     root.querySelector('#bookList').innerHTML=result.map(({id,title,url})=>{
       const time=Math.max(entry(id,'note')?.time||0,entry(id,'status')?.time||0)
       return `<div class="bookrow"><a href="${url}">${id.toUpperCase()}　${escape(title)}</a>${badge(id)}<button data-open="${id}">${hasNote(id)?'查看笔记':'写笔记'}</button>${time?`<small>${new Date(time).toLocaleDateString()}</small>`:''}</div>`
     }).join('')||'<p>没有匹配记录</p>'
     root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>edit(b.dataset.open))
   }
   query.oninput=filter.onchange=display
   display()
   privateSync(root.querySelector('#privateSync'))
   const panels=['.tour-records','.topic-records','.tilemap','.tilemap','.chapter-records','#privateSync']
   for(const a of root.querySelectorAll('[data-record-group]'))a.onclick=ev=>{
     ev.preventDefault()
     const panel=root.querySelector(panels[+a.dataset.recordGroup])
     if(panel.matches('details'))panel.open=true
     panel.scrollIntoView({block:'start'})
     panel.querySelector('summary,a')?.focus({preventScroll:true})
   }
 }
 function privateSync(el){
   const repo='klkjjhjkhjhg/android-graphics-notes'
   const pending=JSON.stringify(db.records)!==JSON.stringify(db.base)
   const last=db.synced?(pending?'本机有修改 · 上次同步 ':'上次同步 ')+new Date(db.synced).toLocaleString():'尚未同步'
   el.innerHTML=`<details><summary>私有仓库同步 · ${last}</summary>
   <p>仅限仓库所有者。先在 GitHub <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">创建细粒度令牌</a>，只选择 <a href="https://github.com/${repo}" target="_blank" rel="noopener noreferrer">android-graphics-notes</a>，Contents 设为读写。请勿将令牌写入笔记。</p>
   <p>手动合并学习状态、书签和学习笔记。会诊草稿仅保存在本机。令牌仅本次使用。本机数据未加密，请在可信设备使用。清空笔记不会删除 Git 历史。</p>
   <input type="password" autocomplete="off" aria-label="一次性使用的细粒度令牌" placeholder="github_pat_…"><button>与私有仓库同步</button><p role="status"></p></details>`
   const b=el.querySelector('button'),msg=el.querySelector('[role=status]'),input=el.querySelector('input')
   function choose(k,a,b){
     const show=r=>r?JSON.stringify(r.value,null,2):'未设置'
     if(confirm(k+' 在两端有不同改动。确定保留本机，取消后可选择远端或停止。\n本机 '+show(a)+'\n远端 '+show(b)))return true
     if(confirm('用远端版本替换此项？取消可中止本次同步。'))return false
     throw Error('已取消同步。')
   }
   b.onclick=async()=>{
     const token=input.value.trim()
     input.value=''
     b.disabled=true
     msg.textContent='正在核对私有仓库与版本…'
     try{
       const before=load()
       const records={...before.records}
       ids.forEach(id=>{if(!records[id+'@status']&&legacy(id))records[id+'@status']={value:2,time:0}})
       const merged=await remoteBook.sync(token,{...before,records},ids,choose)
       if(JSON.stringify(load())!==JSON.stringify(before))throw Error('本机同时有新修改，已保留，请重新同步。')
       const next={records:merged,base:merged,synced:Date.now()}
       localStorage.setItem(key,JSON.stringify(next))
       db=next
       if(el.isConnected){render();document.querySelector('#privateSync summary').textContent='同步成功 · '+new Date().toLocaleString()}
     }catch(e){msg.textContent=e instanceof TypeError||e instanceof SyntaxError?'网络或数据异常，未替换本机记录。':e.message}
     finally{b.disabled=false}
   }
 }
 return {state,done,mark,pin:(k,v)=>commit({['resume@'+k]:v}),connect,overview,center,picker,badge,annotate,pointer,sub,tally,refresh}
})()
