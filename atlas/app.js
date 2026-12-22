const app=document.querySelector('#app')
const paths=[
 ['通信与一帧全景',[0,1,2,3,4,5]],
 ['SystemUI 交互与掉帧',[18,17,8,9,10,19,20]],
 ['Vulkan 与显示性能',[11,21,13,14,15,12,22]],
 ['接口设计与跨进程协作',[6,7,16,13,15,20]]
]
const read=k=>{try{return localStorage.getItem('agc.'+k)}catch{return null}}
const save=(k,v)=>{try{localStorage.setItem('agc.'+k,v)}catch{}}
const num=n=>String(n).padStart(2,'0')
const finished=i=>read('done'+i)==='1'
const moduleName=i=>modules[i][1].split('：')[0]
const url=(i,r=0)=>'#lesson/'+i+'/'+r
const chapter=id=>base+'courses/'+modules[+id.slice(1,3)-1][0]+'/index.html#'+id
const label=id=>modules[+id.slice(1,3)-1]?.[2][id]
const landscape=`<div class="map" hidden>
<div class="pair"><a href="#lesson/18/1">输入系统<br><small>InputDispatcher</small></a><a href="#lesson/16/3">system_server<br><small>WMS 窗口策略</small></a></div>
<div class="pair"><span>↓ InputChannel</span><span>↕ Binder</span></div>
<div class="process">SystemUI 进程
<div class="pair"><a href="#lesson/8/1">UI 线程<br><small>View 树与记录</small></a><a href="#lesson/10/1">RenderThread<br><small>HWUI 与 Skia</small></a></div>
<span>UI → 渲染线程　·　进程内任务与同步</span></div>
<span>↓ BLAST · 图层事务、缓冲引用与 fence</span>
<a href="#lesson/14/2">SurfaceFlinger 进程　·　合成决策</a>
<span>↕ Composer HAL</span>
<a href="#lesson/15/2">硬件合成与显示设备</a>
</div>`
const link=id=>`<a class="chapter" href="${chapter(id)}"><small>${id.toUpperCase()}</small><span>${label(id).replaceAll('`','')}</span><b>${read('complete.'+id)==='1'?'✓':'↗'}</b></a>`
function diagram([title,type,people,edges]){
 const heads=people.split(','),rows=edges.split(';')
 if(title===lessons[0][0] || title===lessons[3][0]){
 const overview=title===lessons[0][0]
 const routes=overview?[
 ['输入系统','InputChannel · 触摸事件','SystemUI 主线程',2],
 ['工作线程','Handler / Looper · 投递任务','同进程目标线程',7],
 ['SystemUI','Binder / AIDL · 窗口请求','system_server',1],
 ['应用侧 BLAST','Binder 事务 · 缓冲引用','SurfaceFlinger',3],
 ['GPU 写入完成','acquire fence · 就绪信号','合成端读取',4]
 ]:[
 ['应用侧事务','图层状态与缓冲引用','SurfaceFlinger',16],
 ['生产者写入','共享图像存储 · 按句柄访问','消费端读取',13],
 ['写入完成','acquire fence','允许读取',15],
 ['消费结束','release fence','允许重写',15]
 ]
 return '<div class="network">'+routes.map(([from,via,to,id])=>
 '<a href="'+url(id,id<6?0:paths.findIndex(([,ids])=>ids.includes(id)))+'"><strong>'+from+'</strong><span>'+via+'</span><strong>'+to+'</strong></a>').join('')+'</div>'
 }
 if(type==='matrix')return '<table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.split(',').map(h=>'<td>'+h+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 if(type==='flow')return '<div class="flow">'+heads.map((h,j)=>'<strong>'+h+'</strong>'+(j<3?'<span>'+edges.split(',')[j]+'</span>':'')).join('')+'</div>'
 const x=j=>95+190*j
 return `<svg viewBox="0 0 ${heads.length*190} ${rows.length*51+60}" role="img" aria-label="${title}，时间从上到下">
 <defs><marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#1dc7aa"/></marker></defs>
 ${heads.map((h,j)=>`<path d="M${x(j)} 42v${rows.length*51}" stroke="#517183" stroke-dasharray="4 4"/><rect x="${x(j)-89}" width="178" height="39" rx="5" fill="#23475a"/><text x="${x(j)}" y="25">${h}</text>`).join('')}
 ${rows.map((row,j)=>{
 const a=x(+row[0]),b=x(+row[1]),y=83+j*51
 return `<path d="M${a} ${y}${a===b?'h57v14h-57':'H'+b}" fill="none" stroke="#1dc7aa" stroke-width="2" marker-end="url(#tip)"/><text x="${(a+b)/2}" y="${y-8}" stroke="#102d3d" stroke-width="5" paint-order="stroke">${j+1} · ${row.slice(2)}</text>`}).join('')}</svg>`
}
function render(){
 stopReading()
 clearInterval(clockHandle)
 const [page,n,t]=location.hash.slice(1).split('/')
 if(!page||['map','session','theory'].includes(page)){studio(page,n,t);return}
 if(page && !['lesson','library','paths'].includes(page)){location.replace(archived+location.hash);return}
 const [last,route]=(read('last')||'0/0').split('/').map(Number)
 const i=page==='lesson'&&lessons[n]?+n:last,r=page==='lesson'&&paths[t]?+t:route
 const [name,list]=paths[r],k=list.indexOf(i),L=lessons[i],deep=read('chapter')
 const completed=modules.flatMap(m=>Object.keys(m[2])).filter(id=>read('complete.'+id)==='1').length
 const resources=`<p>深读已完成 ${completed} / 173 章　<a href="${base}labs/index.html">Perfetto 实验室 ↗</a>　<a href="${base}courses/catalog.html#glossary">术语表 ↗</a></p>`
 const count=list.filter(finished).length
 const next=list[k+1]??list.find(j=>j!==i&&!finished(j))
 const destination=next==null?'#paths':url(next,r)
 if(page==='lesson')save('last',i+'/'+r)
 app.innerHTML=`<header><nav><a class="brand" href="#"><i></i> Android 图形架构</a>
 <a href="#map">地图</a><a href="#paths">学习路径</a><a href="#library">章节检索</a></nav></header>
 <main>${page==='library'?`<section class="wide"><small>REFERENCE / 173</small><h1>深度章节</h1>${resources}
 <input type="search" placeholder="搜索章节，如 Binder、模糊、M16" aria-label="搜索章节"><div id="results"></div></section>`:
 page==='paths'?`<section class="wide"><small>STUDY ROUTES</small><h1>选择学习路径</h1>${returnTheory()}<p>建议先按八讲建立全景，再选择下方导读和精读。</p>${resources}<p>先学全景，再按手头的问题选一条专题。每节约 3 分钟，源码选读。相同导读的进度共用。</p>
 ${paths.map(([title,ids],j)=>`<article><small>0${j+1} / 已学 ${ids.filter(finished).length} · 共 ${ids.length} 节</small><h2>${title}</h2><p>${ids.map(id=>id>=6?moduleName(id-6):['通信','Binder','触摸','缓冲','帧时间','归因'][id]).join(' → ')}</p><a class="action" href="${url(ids.find(id=>!finished(id))??ids[0],j)}">进入路径 →</a></article>`).join('')}</section>`:
 `<aside>${returnTheory()}<br><a href="#paths">切换路径 ⇄</a><h2>${k<0?'模块导读':name}</h2>
 ${k<0?'<a href="#library">查看全部模块 →</a>':`<progress max="${list.length}" value="${count}"></progress><small>已学 ${count} / ${list.length} 节</small>
 ${list.map((id,j)=>`<a class="step ${i===id?'active':''}" href="${url(id,r)}"><b>${finished(id)?'✓':num(j+1)}</b>${lessons[id][0]}</a>`).join('')}`}
 <p>深读 ${completed} / 173 章 · 本机保存</p><a href="${base}labs/index.html">Perfetto 实验室 ↗</a>
 ${label(deep||'')?`<a class="resume" href="${chapter(deep)}">续读 · ${deep.toUpperCase()} ↗<br>${label(deep)}</a>`:''}</aside>
 <section><small>${!page&&read('last')?'继续学习 / ':''}${i<6?'全景 '+num(i+1):'M'+num(i-5)+' · '+moduleName(i-6)}　/　约 3 分钟</small>
 <h1>${L[0]}</h1>
 <figure><figcaption>FIG. ${num(i+1)}　 ${i===0?'全景　·　点击图中节点深入':i===3?'通信与数据流　·　点选一行深入':{seq:'时序图　↓ 时间向下',flow:'流程图　·　按箭头阅读',matrix:'架构对照表　·　逐行阅读'}[L[1]]}${i===0?'<button id="switch">看进程架构 ⇄</button>':''}</figcaption><div class="plot">${diagram(L)}</div>${i===0?landscape:''}</figure>
 ${i===0?'<details class="extra"><summary>Intent、广播、ContentProvider 和 socket 在哪里？</summary><p>Intent 描述要做的事。启动组件、发广播时，框架常通过 Binder 请系统服务协调。ContentProvider 封装数据访问，跨进程时可通过 Binder 调用并返回文件描述符。它们属于上层接口。</p><p>在传输层，本地 socket 适合持续双向通信，InputChannel 就使用成对的本地套接字。共享内存适合让多方访问同一块数据，还要另外约定何时可读写。图中输入系统按职责单列，不代表它必然独占一个进程。</p></details>':''}
 <p>${L[4]}</p>
 <details><summary>自测　${L[5]}</summary><p>${L[6]}</p></details>
 <div class="controls"><button id="toggle">${finished(i)?'撤销完成':'标为已学'}</button>
 <a class="action" id="go" href="${k<0?'#library':destination}">${finished(i)?'':'学完并'}${k<0?'返回目录':next==null?'选择专题':'继续'} →</a></div>
 <h2>深入阅读 <small>选读 · 源码与实验</small></h2>
 ${L[7].split(' ').map(s=>link('m'+s.slice(0,2)+'-c'+s.slice(2))).join('')}
 ${i>=6?`<a class="guide" href="${chapter(Object.keys(modules[i-6][2])[0])}">从本模块推荐起点开始 →</a>`:''}
 </section>`}</main>
 <footer><a href="${base}legacy.html">旧版交互总览</a><a href="${base}courses/catalog.html">术语表</a><a href="https://source.android.com/docs/core/architecture/ipc/binder-overview">Binder 原理 ↗</a><a href="https://source.android.com/docs/core/graphics">图形架构 ↗</a><a href="https://perfetto.dev/docs/data-sources/frametimeline">FrameTimeline ↗</a></footer>`
 if(page==='paths'){

 app.querySelector('.wide').insertAdjacentHTML('beforeend','<h2>跨模块精读 · 35 章</h2><p>全景学完后，每次选一个问题。章末可直接跨模块继续精读。</p>'+stages.map(([name,keys],j)=>{
 const ids=keys.split(' ').map(s=>'m'+s.slice(0,2)+'-c'+s.slice(2))
 const pending=ids.filter(id=>read('complete.'+id)!=='1')
 return `<article><small>阶段 0${j+1} · 已学 ${ids.length-pending.length} / ${ids.length}</small><h2>${name}</h2><details><summary>查看章节</summary>${ids.map(id=>link(id).replace(chapter(id),studyURL(id,base))).join('')}</details><a class="action" href="${studyURL(pending[0]||ids[0],base)}">${pending.length?'继续学习':'复习'} →</a></article>`
 }).join(''))
 }
 if(page==='library'){
 const input=app.querySelector('input')
 function filter(){
 const q=input.value.trim().toLowerCase()
 app.querySelector('#results').innerHTML=modules.map(([,title,all],j)=>{
 const ids=Object.keys(all).filter(id=>(id+' '+title+' '+all[id]).toLowerCase().includes(q))
 return ids.length?`<article><a class="guide" href="${url(j+6,paths.findIndex(([,ids])=>ids.includes(j+6)))}">先看图解 →</a><h2>M${num(j+1)}　${title}</h2>${ids.map(link).join('')}</article>`:''
 }).join('')||'<p>没有匹配章节，请换个关键词。</p>'
 }
 input.oninput=filter;filter()
 }else if(page!=='paths'){
 if(i===0)app.querySelector('#switch').onclick=e=>{
 const map=app.querySelector('.map')
 map.hidden=!map.hidden
 app.querySelector('.plot').hidden=!map.hidden
 e.target.textContent=map.hidden?'看进程架构 ⇄':'看通信机制 ⇄'
 }
 app.querySelector('#toggle').onclick=()=>{save('done'+i,finished(i)?'0':'1');render()}
 app.querySelector('#go').onclick=()=>{save('done'+i,'1');if(k>=0&&next!=null)save('last',next+'/'+r)}
 }
 document.title=(app.querySelector('h1').textContent)+' · Android 图形架构'
}
window.onhashchange=event=>{
 render()
 if(location.hash.startsWith('#map/') && event.oldURL.includes('#map') && innerWidth<700)
   document.getElementById('location').scrollIntoView()
 else scrollTo(0,0)
}
window.onpageshow=event=>{if(event.persisted)render()}
render()
