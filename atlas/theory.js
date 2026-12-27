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
// Break headlines at conceptual boundaries on narrow screens.
function lectureHeading(n){
 const title=units[n-1][1],pause=['，','到','到','到','到','安全','到','读懂'][n-1]
 const cut=title.indexOf(pause)+(pause==='，'?1:0)
 if(cut<=0)return title
 return '<span>'+title.slice(0,cut)+'</span><span>'+title.slice(cut)+'</span>'
}
function theoryHome(){
 const n=readingUnit(), part=readingPart(n)
 const done=units.filter((_,i)=>theoryDone(i+1)).length
 const verb=done===units.length?'重读':journal.pointer('theory')?'继续':'开始'
 return `<div class="hero"><a class="cutaway" href="#map/9/0"><img src="${base}atlas/cutaway.svg" width="366" height="318" alt="通知面板剖视，状态栏、面板和壁纸依次叠加"><span>查看图层如何组成一帧 ↗</span></a><div class="cover-text"><small>理论主线　/　第 ${num(n)} 讲　·　已理解或掌握 ${done} / 8</small>
 <h1 class="lecture-name">${lectureHeading(n)}</h1><p>${part?'已标记到第 '+part+' 节 · '+units[n-1][4][part-1][0]:units[n-1][2]}</p>
 <div class="actions"><a class="action" href="${resumeTheory(15)}">${verb} 15 分钟 · 主线 →</a><a class="action" href="${resumeTheory(30)}">${verb} 30 分钟 · 深入 →</a></div>
 <small>同一讲、同一进度。深入版在每个概念后增加一张原理图和技术讲解。</small></div></div>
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
 return frameAtlas.board({mode:'theory',n,d,lens:[0,1,2,3,0,2,0,3][n-1]})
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
   <a class="citation" href="${chapter(id)}" target="_blank" rel="noopener">${id.toUpperCase()} · 查看本图出处和源码 ↗</a>${key==="1408"||key==="1405"?` <a class="citation" href="${base}labs/index.html#lab-${key==="1408"?"frames":"threads"}" target="_blank" rel="noopener">${key==="1408"?"复查这两条记录":"对照真实线程轨迹"} ↗</a>`:""}`
 }
 root.innerHTML=`<small>理论主线　/　${groups[groupOf(n-1)]}　·　第 ${num(n)} / 08 讲　·　约 ${d} 分钟</small>
 <h1 class="lecture-name">${lectureHeading(n)}</h1>${journal.picker("u"+n)}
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
   setupFigure(shadow.querySelector('figure'))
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
