// Both legacy links and new, duration-free links resolve to the same section.
function lessonAnchor(){
 const [, ,segment,legacySection]=location.hash.split('/')
 return segment==='15'||segment==='30'?legacySection:segment
}
const theoryHref=(n,p=0)=>'#theory/'+n+(p?'/'+p:'')
const cursor=()=>String(journal.pointer('theory')||'1/15/0').split('/').map(Number)
const readingUnit=()=>cursor()[0]
const readingPart=n=>n===readingUnit()?cursor()[2]:0
const resumeTheory=()=>theoryHref(readingUnit(),readingPart(readingUnit()))
const theoryDone=n=>journal.done('u'+n)
const groups=['建立全景','生成内容','交付与显示','串起证据']
const groupOf=i=>[0,1,1,1,1,2,2,3][i]
function syllabus(){
 const n=readingUnit()
 return `<div class="syllabus">${groups.map((group,g)=>`<div><small>${group}</small>${units.map(([name,title,,,topics],i)=>groupOf(i)===g?`<a href="${theoryHref(i+1)}" aria-current="${i+1===n}"><b>${theoryDone(i+1)?'✓':num(i+1)}　${name}</b><span>${title} ${journal.badge("u"+(i+1))}<em>${topics.map(row=>row[0]).join(' · ')}</em></span></a>`:'').join('')}</div>`).join('')}</div>`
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
 <div class="actions"><a class="action" href="${resumeTheory()}">${verb}阅读 →</a></div>
 <small>跟随一次下拉，对照每一步的机制和证据。</small></div></div>
 ${journal.overview()}<div class="gateway"><h2>知识地图 · 一次下拉，八讲串起</h2>
 <a href="#map">查看进程、数据和同步关系 →</a>${syllabus()}</div>`
}
function returnTheory(){
 return `<a href="${resumeTheory()}">${journal.pointer('theory')?'继续':'开始'}理论第 ${num(readingUnit())} 讲 →</a>`
}
function unitForModule(m){
 return units.flatMap(([name,,,,topics],i)=>topics.some(t=>t.slice(3).some(k=>+k.slice(0,2)===m))?
 [`<a href="${theoryHref(i+1)}">第 ${num(i+1)} 讲 · ${name}</a>`]:[]).join('　')
}
function frameOverview(n){
 return frameAtlas.board({mode:'theory',n,lens:[0,1,2,3,0,2,0,3][n-1]})
}
let stopReading=()=>{}
// The same physical question viewed through a second Android scenario.
const systems=[
 ['T01',1,'从“画面由谁组成”回到“状态由谁传递”。把卡片换成面板，仍要分清命令、缓冲与图层。'],
 ['T02',1,'把卡片的位置变化向前追一步。手指移动先产生输入，目标窗口收到事件后才可能更新内容。'],
 ['T04',2,'面板的展开和卡片的平移都涉及节点变化。检查哪些指令可以保留，哪些必须重新记录。'],
 ['T03',2,'同样有新内容待画。界面线程何时可以继续，要看交给渲染线程的状态何时可用。'],
 ['T05',1,'把卡片的圆角换成面板背景，沿一次回放定位生成像素的工作。'],
 ['T07',2,'面板也有一张要交给合成端的缓冲。用同一轮写入、交付与读取来检查依赖。'],
 ['T08',2,'把独立视频换成状态栏，两者层序不同。沿验证结果区分设备和客户端各自拿到的输入。'],
 ['T09',3,'一次下拉经过多条线程。用图层帧和显示帧的关联，检验哪一段真的推迟了显示。']
]
function theoryReader(root,n){
 const [tour,where,why]=systems[n-1]
 const [name,title,intro,summary,topics]=units[n-1]
 const at=Number(lessonAnchor())||0
 const exam=[null,null,null,0,1,null,2,2][n-1]
 const next=n%units.length+1


 const topicLink=(k,i)=>`<a href="${theoryHref(n,i+1)}">${i+1}　${k[0]}</a>`
 function figure(key){
   const [id,answer,,deep,more]=concepts[key]
   return `<div class="drawing" data-key="${key}"></div>${journal.annotate("c"+n+"."+(topics.findIndex(x=>x.slice(3).includes(key))+1),id.toUpperCase())}<p>${deep}</p><p>${more}</p>
   <a class="citation" href="${chapter(id)}" target="_blank" rel="noopener">${id.toUpperCase()} · 查看本图出处和源码 ↗</a>${key==="1408"||key==="1405"?` <a class="citation" href="${base}labs/index.html#lab-${key==="1408"?"frames":"threads"}" target="_blank" rel="noopener">${key==="1408"?"复查这两条记录":"对照真实线程轨迹"} ↗</a>`:""}`
 }
 root.innerHTML=`<small>理论主线　/　${groups[groupOf(n-1)]}　·　第 ${num(n)} / 08 讲</small>
 <h1 class="lecture-name">${lectureHeading(n)}</h1>${journal.picker("u"+n)}
 <div class="spine">${units.map(([v],i)=>`<a aria-current="${i+1===n}" href="${theoryHref(i+1)}">${num(i+1)} ${v}</a>`).join('')}</div>
 ${frameOverview(n)}
 <div class="reading"><div class="outline"><small>本讲脉络</small>${topics.map(topicLink).join('')}
 <a href="#map/${topics[0][3].slice(0,2)}">在架构地图中定位</a><a href="#">全部八讲</a></div>
 <div class="prose">
 ${n>1?`<div class="recap"><small>承接第 ${num(n-1)} 讲</small><br>${units[n-2][3]}</div>`:''}
 <p>${intro}</p>
 ${topics.map(([heading,body,bridge,a,b],i)=>`<div class="concept"><small>${num(n)}.${i+1}　/　${name}</small><h2>${heading}</h2>${journal.picker("c"+n+"."+(i+1))}
 ${i+1===where?`<div class="system-anchor"><small>接回全景 ${tour}</small><p>${why}</p><a href="${reading.url(tour,4)}">回看 ${pages[tour].diagram.title} ↗</a></div>`:''}
 <p>${body}</p>${figure(a)}
 <div class="extension"><small>机制对照　·　${concepts[b][0].toUpperCase()}</small><p>${bridge}</p>${figure(b)}</div></div>`).join('')}
 <div class="recap"><small>把这一段放回全图</small><h2>${summary}</h2>
 ${n<8?'下一讲 · '+units[n][1]:'从输入到显示的主线已串起，可以回到地图按概念查阅。'}
 <div class="actions"><a class="action finish" href="${n<8?theoryHref(next):'#'}">${n<8?'标为已理解，继续下一讲 →':'标为已理解，返回知识地图'}</a>
 <a class="pause" href="#">标为已理解，今天到这里</a></div></div>
 <div class="review"><small>可选 · 学后复核</small><p>合上正文，用自己的话连起这三个概念。</p>
 ${topics.map(([, , ,key])=>{const [,,,,,question,answer]=concepts[key];return `<details><summary>${question}</summary><p>${answer}</p></details>`}).join('')}
 ${exam!=null?`<a href="${practiceHref(exam)}">进入 ${cases[exam].name} 会诊 · ${cases[exam].title} →</a>`:''}</div>
 </div></div>`
 root.querySelectorAll('.drawing').forEach(el=>mountFigure(el,concepts[el.dataset.key][2]))
 const sections=[...root.querySelectorAll('.concept')]
 const links=root.querySelectorAll('.outline a')
 let part=-1
 function remember(){
   if(!root.isConnected)return
   const i=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.35).length
   if(part===i)return
   part=i

   sections.forEach((_,k)=>links[k].setAttribute('aria-current',String(k+1===i)))
 }
 journal.connect(root,id=>['theory',n+'/30/'+(id.startsWith('c')?id.split('.')[1]:0)])
 root.querySelectorAll('.finish,.pause').forEach(a=>a.onclick=e=>{
   stopReading()
   const target=n<8?next:units.findIndex((_,i)=>i!==n-1&&!theoryDone(i+1))+1||1
   if(!journal.mark('u'+n,journal.state('u'+n)===4?4:2,['theory',target+'/30/0']))e.preventDefault()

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
