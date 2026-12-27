// A single spatial model for the home page, the lectures and the module map.
// Geometry is redrawn in portrait; connections retain their source and target.
const frameAtlas=(()=>{
 const art={
  touch:'<circle cx="10" cy="8" r="6"/><path d="M8 14V8a2 2 0 0 1 4 0v5l5 1q4 1 3 5l-1 3H9l-5-5q0-3 4-1Z"/>',
  ui:'<rect x="3" y="2" width="18" height="20" rx="3"/><path d="M4 7h16M7 11h10M7 15h6"/>',
  rt:'<path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
  gpu:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M8 2v3m8-3v3M8 19v3m8-3v3M2 8h3m-3 8h3m14-8h3m-3 8h3M9 9h6v6H9Z"/>',
  blast:'<path d="M2 6h20M2 18h20M4 9h5v6H4Zm8 0h5v6h-5Zm8 0h2v6h-2"/>',
  sf:'<rect x="2" y="3" width="14" height="13" rx="2"/><path d="M16 8h6v13H8v-5m0 0V8h8" stroke-dasharray="3 2"/>',
  hwc:'<rect x="2" y="3" width="20" height="15" rx="2"/><path d="M12 18v3m-5 0h10M5 8h14m-14 4h7"/>',
  buf:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 12h20M9 4v16m6-16v16"/>'
 }
 const roles=[
  ['touch','输入系统','确定触摸目标','InputDispatcher','坐标与事件时间','等消费回执'],
  ['ui','UI 线程','更新界面状态','Looper 派发','属性与显示列表','等待树同步'],
  ['rt','RenderThread','借 Skia 准备绘制','任务队列','绘制命令与目标','可提前放行 UI'],
  ['gpu','GPU','执行绘制命令','驱动与设备队列','写入目标像素','写完发信号'],
  ['blast','BLAST','关联窗口图层','本地消费后发事务','引用与写入依赖','传递读前依赖'],
  ['sf','SurfaceFlinger','选择各层内容','接收图层事务','可见层的快照','检查合成条件'],
  ['hwc','HWC 与显示','按分工组合输出','Composer HAL','各层或合成目标','呈现与逐层释放'],
  ['buf','共享缓冲 B','存放这一层像素','按句柄共享','像素留在原分配','读前等写完']
 ]
 const arrows=[
  ['事件','同步','提交','入队','写入','事务','协商'],
  ['通道','任务','API','本地队列','写入','Binder','HAL'],
  ['触摸','节点','指令','缓冲引用','像素','引用','B 或 T'],
  ['投递','交接','提交','可先入队','异步写入','依赖','验证']
 ]
 const lensNotes=[
   '从输入读到渲染线程，再分两路。GPU 把像素写入 B，BLAST 把 B 的引用交给合成端。虚线框标出 SystemUI 进程，绿色标出设备写入和共享像素。',
   '建窗时，窗口客户端通过 Binder 联系 system_server 中的 WMS。触摸与回执走 InputChannel，UI 和 RT 在同一进程。每次下拉无需重新建窗，图层更新可由 BLAST 经 Binder 交给 SF。',
   'GPU 把像素写到共享缓冲 B。BLAST 交给 SF 的是引用和依赖。下面按一层的合成类型举例，CLIENT 路径中的 T 是另一张目标图像。',
   '从 BLAST 到 SF 的交付与反向的归还可以指向不同图像。底部只跟踪同一块 B 的读写。归还引用时，保护旧图的 release 依赖可能仍未满足。'
 ]
 const lessonsAt=[2,3,4,5,6,7,7,6]
 const partNotes=[
   lensNotes[0],
   '先找收到触摸的窗口，再找窗口中处理手势的 View。事件回执只确认输入处理进度。',
   '看 UI 线程交出的两类信息。卡片位置可以改变，文字绘制指令仍可复用。',
   '看同一进程中的两条线程。树同步结束后，UI 有机会与后续绘制并行。',
   '沿上方支路看渲染。RT 通过 Skia 组织绘制，设备执行写入。命令提交和设备完成之间有时间差。',
   '同时看 GPU 和 BLAST。缓冲 B 可以先交付引用，真正读取要等写入依赖满足。',
   '看合成端。SF 选择图层内容，按设备协商的分工准备客户端目标或交给硬件处理。',
   '回到全图。沿屏幕上同一处变化，把事件时间、图层身份、显示帧和完成依赖接起来。'
 ]
 const headings=['职责 · 从触摸到整屏输出','通信 · 建窗、触摸与图层事务','数据 · 引用和像素分别走哪条路','同步 · 交付、可读与复用']
 // The extra row changes the topology for each question, while the eight
 // clickable landmarks remain fixed. Event order here does not denote time.
 function rail(lens,mobile,y){
   if(!lens)return ''
   const w=mobile?344:936
   const name=(x,dy,s,kind='')=>`<text x="${x}" y="${dy}" class="${kind}">${s}</text>`
   const line=(x1,x2,y,color='work',both=false)=>
     `<g class="connection ${color}"><path d="M${x1} ${y}H${x2}"/><path class="tip" d="M${x2} ${y}l-7-4v8Z"/>${both?'<path class="tip" d="M'+x1+' '+y+'l7-4v8Z"/>':''}</g>`
   const box=(x,width,cy,head,sub='',theme='')=>
     `<g class="rail-box ${theme}"><rect x="${x-width/2}" y="${cy-(sub?24:17)}" width="${width}" height="${sub?48:34}" rx="3"/>${name(x,cy+(sub?-2:5),head,'key')}${sub?name(x,cy+17,sub):''}</g>`
   const row=(items,y,col,texts,theme='work')=>{
     const [l,r]=[col[0],w-col[0]]
     const x1=l+col[1]/2,x2=w/2-col[2]/2
     return box(l,col[1],y,items[0],'',theme)+box(w/2,col[2],y,items[1],'',theme)+box(r,col[1],y,items[2],'',theme)+
       line(x1,x2,y,theme)+line(w-x2,w-x1,y,theme)+
       name((x1+x2)/2,y-9,texts[0],'verb')+name(w-(x1+x2)/2,y-9,texts[1],'verb')
   }
   let result=''
   if(lens===1){
     const left=mobile?45:138,mid=w/2
     const bw=mobile?80:205,mw=mobile?102:226
     const a=left+bw/2,b=mid-mw/2
     result=name(mid,19,'窗口建立时  ·  窗口策略与图层控制','rail-heading')+
       box(left,bw,58,'SystemUI','窗口客户端')+box(mid,mw,58,'WMS','system_server')+box(w-left,bw,58,'SF','图层管理')+
       line(a,b,58,'work',true)+line(w-b,w-a,58)+
       name((a+b)/2,48,mobile?'IPC':'Binder','verb')+name(w-(a+b)/2,48,mobile?'事务':'图层事务','verb')
   }else if(lens===2){
     const left=mobile?46:124,bw=mobile?82:190
     const mid=w/2,mw=mobile?114:238
     const x1=left+bw/2,x2=mid-mw/2
     result=name(mid,23,'谁实际读取 B？按本轮合成分工看','rail-heading')+
       box(left,bw,60,'DEVICE','','memory')+line(x1,x2,60,'memory')+
       box(mid,mw,60,'设备读 B','','memory')+line(w-x2,w-x1,60,'memory')+
       box(w-left,bw,60,'组合输出','','memory')+
       box(left,bw,115,'CLIENT')+line(x1,x2,115)+
       box(mid,mw,115,'SF 读 B','合成目标 T')+line(w-x2,w-x1,115)+box(w-left,bw,115,'设备读 T')
   }else{
     result=name(w/2,23,'同一块缓冲 B  ·  两次访问许可','rail-heading')+
       row(['写 B','读 B','再写 B'],66,mobile?[42,74,64]:[122,180,182],['acquire','release'],'wait')+
       name(w/2,110,'present 单独描述本屏本次提交的呈现','rail-note')
   }
   return '<g class="rail" transform="translate(0 '+y+')">'+result+'</g>'
 }

 function svg({lens=0,idx=-1,n=0,d=15,mode='map',portrait}){
  const study=mode==='theory',nav=mode==='map'
  const w=portrait?344:936,h=portrait?490:345
  const top=lens===1?95:0,bottom=lens===2?150:lens===3?125:0
  const width=portrait?132:160,height=portrait?78:86
  const points=portrait?
    [[10,42],[202,42],[202,158],[10,158],[202,274],[202,392],[10,392],[10,274]]:
    [[18,58],[265,58],[512,58],[759,58],[512,226],[265,226],[18,226],[759,226]]
  const prefix=mode+(portrait?'p':'w')
  const label=(x,y,v,other='')=>'<text x="'+x+'" y="'+y+'" '+other+'>'+v+'</text>'
  const group=(x,y,v)=>label(x,y,v,'class="scope"')
  const system=portrait?'M198 10H335Q342 10 342 18V361Q342 371 333 371H201Q192 371 192 361V20Q192 10 198 10Z':
   'M257 15H680Q693 15 693 28V319Q693 332 680 332H504Q491 332 491 319V180Q491 166 477 166H257Q244 166 244 153V28Q244 15 257 15Z'
  const sectors=portrait?group(268,31,'SystemUI 进程')+group(76,31,'输入侧')+group(76,383,'显示侧'):
    group(345,43,'SystemUI 进程')+group(98,43,'输入侧')+group(839,43,'设备执行')+group(98,211,'显示侧')+group(345,211,'独立进程')
  function node([key,title,...lines],i){
   const [x,y]=points[i],cx=width/2
   const on=study?lessonsAt[i]===n:nav&&idx===(i===7?4:i)
   const data=i===7||i===3
   const mi=handoffs[i===7?4:i][5][0]
   const href=study?theoryHref(lessonsAt[i],d):nav?'#map/'+mi+'/'+lens:url([18,8,9,11,13,14,15,13][i],[1,1,1,2,2,2,2,2][i])
   const desc=lines[lens]
   const more=study?'查看第 '+lessonsAt[i]+' 讲':nav?'定位模块':'查看导读'
   return '<a class="machine'+(on?' chosen':'')+(data?' pixel':'')+'" href="'+href+'" aria-label="'+title+'，'+desc+'。'+more+'"'+(on?' aria-current="true"':'')+'><g transform="translate('+x+' '+y+')">'+
     '<rect class="base" width="'+width+'" height="'+height+'" rx="10"/>'+
     '<g class="device" transform="translate('+(cx-11)+' 8) scale(.87)">'+art[key]+'</g>'+
     (on?'<circle cx="'+(width-11)+'" cy="11" r="3.8" class="led"/>':'')+
     label(cx,portrait?47:51,title,'class="name"')+label(cx,portrait?66:73,desc,'class="task"')+
     '</g></a>'
  }
  function edge(a,b,k){
    const [x1,y1]=points[a],[x2,y2]=points[b]
    const dx=Math.sign(x2-x1),dy=Math.sign(y2-y1)
    const startX=x1+width*(1+dx)/2,startY=y1+height*(1+dy)/2
    const endX=x2+width*(1-dx)/2,endY=y2+height*(1-dy)/2
    const tx=(startX+endX)/2,ty=(startY+endY)/2
    // Separate the notification and its return path. They describe different
    // events and may even refer to different buffers.
    if((lens===1&&k===0)||(lens===3&&k===5)){
      const caption=lens===1?['事件','回执']:['交新图','还旧图']
      const pair=(fromX,fromY,toX,toY,cls,txt,xx,yy)=>{
        const rot=fromY===toY?(toX>fromX?0:180):toY>fromY?90:-90
        return '<g class="connection '+cls+'"><path d="M'+fromX+' '+fromY+'L'+toX+' '+toY+'"/><path class="tip" transform="translate('+toX+' '+toY+') rotate('+rot+')" d="M-8 -4L0 0L-8 4Z"/>'+label(xx,yy,txt)+'</g>'
      }
      return dy?
        pair(startX-53,startY,endX-53,endY,'work',caption[0],tx-27,ty+4)+
        pair(endX+53,endY,startX+53,startY,'wait',caption[1],tx+27,ty+4):
        pair(startX,startY-13,endX,endY-13,'work',caption[0],tx,ty-20)+
        pair(endX,endY+13,startX,startY+13,'wait',caption[1],tx,ty+30)
    }
    const paint=k===7?'pointer memory':k===4||k===2?'memory':lens===3&&(k===5||k===3)?'wait':'work'
    const text=k===7?'引用':arrows[lens][k]
    const line='<path d="M'+startX+' '+startY+' L'+endX+' '+endY+'"/><path class="tip" transform="translate('+endX+' '+endY+') rotate('+(dy?90:dx===1?0:180)+')" d="M-8 -4L0 0L-8 4Z"/>'
    const back=k===6&&lens!==2?'<path class="tip" transform="translate('+startX+' '+startY+')" d="M-8 -4L0 0L-8 4Z"/>':''
    const caption=dy?label(tx+7,ty+5,text,'text-anchor="start"'):label(tx,ty-8,text)
    return '<g class="connection '+paint+'">'+line+back+caption+'</g>'
  }
  return '<svg class="schematic '+(portrait?'vertical':'horizontal')+'" viewBox="0 0 '+w+' '+(h+top+bottom)+'" role="group" aria-labelledby="'+prefix+'-t '+prefix+'-d">'+
    '<title id="'+prefix+'-t">'+headings[lens]+'</title><desc id="'+prefix+'-d">输入到 UI，UI 到 RenderThread。渲染线程一边提交 GPU 写入缓冲，一边交给应用侧队列，BLAST 将事务送达 SurfaceFlinger，后者与 HWC 协商输出。'+lensNotes[lens]+'</desc>'+
    (top?rail(lens,portrait,0):'')+'<g transform="translate(0 '+top+')">'+
    '<path d="'+system+'" class="system"/>'+sectors+
    [[0,1],[1,2],[2,3],[2,4],[3,7],[4,5],[5,6],[4,7]].map(([a,b],k)=>edge(a,b,k)).join('')+
    roles.map(node).join('')+'</g>'+(bottom?rail(lens,portrait,h):'')+'</svg>'
 }
 function board(options){
   const {n,mode,lens=0}=options,study=mode==='theory'
   const desc=study?partNotes[n-1]:lensNotes[lens]
   const title=study?(n===1?'整帧全景':n===8?'串起整帧':'本讲位置 · '+units[n-1][0]):headings[lens]
   const jump=study?'<a href="#map/'+units[n-1][4][0][3].slice(0,2)+'/'+lens+'">展开架构地图 ↗</a>':mode==='map'?'点节点查模块':'点节点读导读'
   return '<div class="blueprint"><div class="blue-head"><b>'+title+'</b><span>'+jump+'</span></div>'+svg({...options,portrait:false})+svg({...options,portrait:true})+
    '<div class="blue-caption"><b>读图</b>'+desc+'</div></div>'
 }
 return {board}
})()
