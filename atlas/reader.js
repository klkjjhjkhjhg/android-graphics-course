// The page is a complete linear reference without JavaScript. With JS it
// opens one lesson at a time, leaving the URL as the canonical bookmark.
(()=>{
 const all=[...document.querySelectorAll('.chapter')]
 const byId=new Map(all.map(c=>[c.id,c]))
 const nav=[...document.querySelectorAll('aside nav a')]
 const bar=document.querySelector('.progress')
 const menu=document.getElementById('menu')
 const store=(k,v)=>{try{localStorage.setItem('agc.'+k,v)}catch{}}
 const read=k=>{try{return localStorage.getItem('agc.'+k)}catch{return null}}
 const done=c=>read('complete.'+c.id)==='1'
 let chapter
 function progress(){
   const n=all.filter(done).length
   bar.hidden=false
   bar.querySelector('progress').value=n
   bar.querySelector('span').textContent=n+' / '+all.length+' 已学'
   nav.forEach((a,i)=>{
     a.classList.toggle('checked',done(all[i]))
     a.querySelector('b').textContent=done(all[i])?'✓':all[i].id.slice(-2)
   })
   const marker=chapter.querySelector('.mark')
   marker.hidden=false
   marker.textContent=done(chapter)?'✓ 已学 · 撤销':'标为已学'
   marker.setAttribute('aria-pressed',String(done(chapter)))
 }
 function showMenu(open){
   document.body.classList.toggle('open',open)
   menu.setAttribute('aria-expanded',String(open))
   menu.textContent=open?'收起':'目录'
 }
 function render(){
   const id=location.hash.slice(1)
   const resumed=byId.get(read('chapter'))
   chapter=byId.get(id)||(!id&&resumed)||all[0]
   showMenu(false)
   all.forEach((c,i)=>{
     c.hidden=chapter!==c
     if(chapter===c)nav[i].setAttribute('aria-current','page')
     else nav[i].removeAttribute('aria-current')
   })
   const study=new URLSearchParams(location.search).get('study')==='35'
   const at=routeIds.indexOf(chapter.id)
   if(study && at>=0){
     store('study',chapter.id)
     const following=routeIds[at+1]
     const turn=chapter.querySelector('.turn')
     if(!turn.dataset.study){
       const normal=turn.querySelector('.next')
       const moduleLink=document.createElement('a')
       moduleLink.href=normal.getAttribute('href').replace(/^#/, 'index.html#')
       moduleLink.textContent='改为模块顺读 →'
       chapter.querySelector('.related').append(moduleLink)
       const prev=at?'<a href="'+studyURL(routeIds[at-1],'../../')+'">← 上一站</a>':''
       const href=following?studyURL(following,'../../'):'../index.html#paths'
       const title=following?following.toUpperCase()+' · '+modules[+following.slice(1,3)-1][2][following]:'回到学习路径'
       turn.innerHTML=prev+'<a class="next" data-next href="'+href+'"><small>学完并继续精读 →</small></a>'
       const go=turn.querySelector('.next')
       go.append(title)
       go.onclick=()=>{store('complete.'+id,'1');progress()}
       chapter.querySelector('.eyebrow span').textContent='精读 '+(at+1)+' / 35 · '+id.toUpperCase()
       turn.dataset.study='1'
     }
   }else store('chapter',chapter.id)
   document.title=chapter.querySelector('h2').textContent+' · '+chapter.id.toUpperCase()
   progress()
   window.scrollTo(0,0)
   chapter.querySelector('h2').focus({preventScroll:true})
   const current=nav[all.indexOf(chapter)],pane=document.getElementById('side')
   if(current.offsetTop>pane.clientHeight-40)pane.scrollTop=current.offsetTop-pane.clientHeight*.5
 }
 for(const c of all){
   c.querySelector('.mark').onclick=()=>{store('complete.'+c.id,done(c)?'0':'1');progress()}
   const fig=c.querySelector('figure')
   const items=[...fig.querySelectorAll('[data-step]')]
   const button=fig.querySelector('[data-focus]')
   fig.querySelector('.focus-controls').hidden=false
   let selected=-1
   function focus(i){
     selected=i
     fig.classList.toggle('focusing',i>=0)
     items.forEach((el,n)=>el.classList.toggle('lit',n===i))
     button.textContent=i<0?'分步看':(i+1)+' / '+items.length+' · 全图'
     if(i>=0){
       const rect=items[i].getBoundingClientRect()
       if(rect.top<56||rect.bottom>innerHeight-40)items[i].scrollIntoView({block:'center'})
     }
   }
   items.forEach((item,i)=>{
     item.tabIndex=0
     item.setAttribute('role','button')
     item.onclick=()=>focus(selected===i?-1:i)
     item.onkeydown=ev=>{
       if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();item.click()}
     }
   })
   button.onclick=()=>focus(selected<0?0:-1)
   fig.querySelectorAll('[data-move]').forEach(b=>{
     b.onclick=()=>focus(selected<0?(+b.dataset.move>0?0:items.length-1):(selected+Number(b.dataset.move)+items.length)%items.length)
   })
 }
 menu.hidden=false
 menu.onclick=()=>showMenu(!document.body.classList.contains('open'))
 nav.forEach(a=>{
   if(location.search.includes('study=35'))a.href='index.html'+a.hash
   a.onclick=()=>showMenu(false)
 })
 const print=document.getElementById('print')
 print.hidden=false
 print.onclick=()=>window.print()
 let toClose=[]
 addEventListener('beforeprint',()=>{
   toClose=[...document.querySelectorAll('details:not([open])')]
   toClose.forEach(el=>el.open=true)
 })
 addEventListener('afterprint',()=>toClose.forEach(el=>el.open=false))
 addEventListener('hashchange',render)
addEventListener('pageshow',ev=>{if(ev.persisted)render()})
 addEventListener('storage',progress)
 addEventListener('keydown',ev=>{if(ev.key==='Escape')showMenu(false)})
 document.body.classList.add('reading')
 render()
})()
