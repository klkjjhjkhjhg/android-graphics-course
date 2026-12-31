// Standalone teaching models. No progress writes, playback or device measurements.
const experiments=(()=>{
 const examples={T02:'fence',E08:'fence',T05:'tile',C05:'tile',C06:'tile',T10:'glass',H01:'glass',H02:'glass'}
 const parts={T02:3,T05:3,T10:1}
 const ink='#213f60',teal='#237466',amber='#96532e'
 const rect=(x,y,w,h,fill,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
 const line=(x,y,X,Y,color,width=1,dash='')=>`<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`
 const label=(x,y,value,color=ink,anchor='start',size=12)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${value}</text>`
 const svg=(height,name,body)=>`<svg role="img" aria-label="${name}" viewBox="0 0 320 ${height}">${body}</svg>`
 const sequence=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const control=(name,lo,hi,value,unit)=>`<label class="model-control">${name}<input type="range" min="${lo}" max="${hi}" step="1" value="${value}"><output>${value}${unit}</output></label>`
 const choices=names=>`<div class="model-options">${names.map((name,i)=>`<button type="button" aria-pressed="${i===0}" data-variant="${i}">${name}</button>`).join('')}</div>`
 const models={
   fence:{
     title:'归还槽位之后，B 还要等谁？',
     setup:'假设显示与录屏直接读取同一份 B。若录屏只读合成副本，就不把这次录屏计入 B 的等待。生产者在第 4 ms 再次取得 B，准备立即写。显示端读到第 6 ms。试着改变另一位读者结束的时间。',
     tools:control('录屏读完时刻',2,10,8,' ms'),
     unit:' ms',
     render(t){
       const end=Math.max(4,6,t),x=n=>74+n*19.5
       const bars=[
         ['已取回 B',4,12,'#dfe8f3'],['显示读 B',0,6,'#85b9ae'],
         ['录屏读 B',0,t,'#85b9ae'],['下轮写 B',end,12,'#587ca7']]
       const who=t>6?'录屏':t===6?'两个读者同时':'显示'
       const body=sequence(7,i=>line(x(i*2),28,x(i*2),155,'#d3dee6')+label(x(i*2),174,i*2,ink,'middle',11))+
         label(76,15,'时间  /  ms',ink)+
         bars.map(([name,a,b,c],i)=>label(6,47+i*31,name)+rect(x(a),33+i*31,x(b)-x(a),19,c)).join('')+
         rect(x(4),126,x(end)-x(4),19,'#f2dac8')+
         label((x(4)+x(end))/2,140,'等待',amber,'middle',11)+
         line(x(end),26,x(end),153,amber,1.4,'3 2')+
         label(6,201,'可写起点 = max(4, 6, '+t+') = '+end+' ms',amber)
       return [svg(214,'图中生产者重新取得 B 后还需等待读取完成',body),
         '最早从第 '+end+' ms 写入，取回后还要等 '+(end-4)+' ms。',
         who+'最后读完。'+(t<=6?'继续缩短录屏读取也无法提前重写。':'把录屏结束时间提前到第 6 ms 以前，限制就来自显示。')+'图中假设所有旧读者的完成依赖都已传回，新写者没有其他限制。等待可以排在 GPU 上，不等于 CPU 阻塞了这么久。']
     }
   },
   tile:{
     title:'中间结果一定要写回整张图吗？',
     setup:'固定一块 16 × 16 的示意区域。第一步生成颜色，第二步再处理。分块渲染让 GPU 有机会在局部处理一小片目标，减少往返外部内存。蓝框是当前块，圆点是正在计算的位置。只改变下一步需要读哪里。',
     tools:choices(['只读同一位置','读取相邻九点']),
     render(_,variant){
       const near=variant===1
       const g=12,ox=43,oy=43
       const grid=sequence(256,i=>{
         const col=i%16,row=Math.floor(i/16),selected=col===7&&row===4
         const sample=near&&Math.abs(col-7)<=1&&Math.abs(row-4)<=1
         const fill=selected?ink:sample?(col>=8?'#d18c56':'#6aa79a'):col<8&&row<8?'#d7e7f5':'#e9edf0'
         return rect(ox+col*g,oy+row*g,11,11,fill,0.6)
       })
       const body=label(12,21,'四块局部区域 · 每块 8 × 8',ink)+grid+
        '<rect x="41" y="41" width="98" height="98" fill="none" stroke="#3b6893" stroke-width="2"/>'+
        line(139,43,139,235,ink,1,'4 3')+line(43,139,235,139,ink,1,'4 3')+
        '<circle cx="132.5" cy="96.5" r="3.3" fill="white"/>'+
        line(near?151:139,96,244,96,near?amber:teal,1.6)+
        label(248,90,near?'越过块边界':'块内',near?amber:teal)+label(248,109,near?'3 个位置':'1 个位置',near?amber:teal)+
        label(43,258,near?'九点中有三点位于右侧块。':'当前点的信息足以继续计算。',ink)
       return [svg(270,'同一位置读取与跨分块邻域取样示意',body),
        near?'仅给出当前像素的局部读取不够。':'有机会让中间值留在片上。',
        near?'边界上的输出还需要右块的三点。可保存可采样的中间图，也可让计算工作组多加载一圈输入。工作组和硬件分块是两个概念。':'若这个中间值只供同位置的后续阶段读取，并且格式、容量与实现允许，驱动可能合并相关工作。最终输出仍需按用途保存。',
        '仅示意访问范围，8 × 8 并非设备参数。不能从跨界点数推算 DRAM 事务，也不能用 API 的 pass 数证明片上驻留。']
     }
   },
   glass:{
     title:'同一条白线，为什么有时变宽，有时弯折？',
     setup:'左边是独立的背景，右边叠加一张固定卡片。拖动白线模拟视频更新，比较卡片内外的边缘。文字和顶边的亮带始终最后绘制。',
     tools:choices(['透明叠色','柔化背景','偏移取色'])+control('白线横坐标',10,136,86,''),
     render(pos,variant){
       const filter=variant===1?' filter="url(#soften)"':''
       const bend=variant===2
       // Analytic background. Features independent of x remain unchanged
       // when the sample point is displaced horizontally as a function of y.
       const stroke=(x,c,w,shift)=>'<path d="M'+sequence(99,i=>{
         const y=i*2
         const delta=shift?14*Math.sin(Math.PI*(y-39)/116):0
         return (i?' L':'')+(x-delta).toFixed(1)+' '+y
       })+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
       const background=shift=>rect(0,0,146,196,'url(#sky)',0)+
         sequence(8,i=>rect(0,89+i*14,146,1,'#bcdde2',0))+
         sequence(6,i=>stroke(i*31-3,'#9cc8d8',1,shift))+
         stroke(pos,'white',4,shift)+stroke(pos+7,'#102e50',2,shift)
       const body=`<defs>
        <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#214469"/><stop offset=".48" stop-color="#457990"/><stop offset=".49" stop-color="#234f63"/><stop offset="1" stop-color="#418d86"/></linearGradient>
        <clipPath id="window"><rect width="146" height="196" rx="8"/></clipPath>
        <clipPath id="glass"><rect x="14" y="39" width="118" height="116" rx="18"/></clipPath>
        <filter id="soften" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="3.5"/></filter>
       </defs>`+
       label(8,18,'背景 V')+label(166,18,['透明叠色','滤波后叠色','偏移后叠色'][variant])+
       `<g transform="translate(8 30)" clip-path="url(#window)">${background(false)}</g>
       <g transform="translate(166 30)" clip-path="url(#window)">${background(false)}
       <g clip-path="url(#glass)"><g${filter}>${background(bend)}</g>${rect(14,39,118,116,'#ffffff33',18)}</g>
       <rect x="14" y="39" width="118" height="116" rx="18" stroke="#ffffff99" fill="none"/>
       <path d="M15 58 Q15 40 33 40 H101" stroke="white" fill="none" stroke-width="2.5"/>
       ${rect(25,118,56,24,'#16364c',7)}${label(53,134,'卡片 P','#fff','middle')}</g>`
       return [svg(234,'同一背景的原图和叠加卡片后的图像',body),
         ['白线仍然清晰，只改变覆盖处的颜色。','白线周围的颜色也参与计算，边缘变宽。','同一条线在卡片内向左弯，边缘仍然清晰。'][variant],
         ['普通混合使用当前点的前景与目标颜色。前景着色器不必直接取到视频纹理。','先在可读的背景上取邻域，再用圆角裁出结果。若先裁掉外圈再模糊，边缘会缺少输入。','每一行向右取稍远处的背景，中心行多取 14 个示意单位。于是原本在 x 的亮线落到 x − 14。偏移场可以复用，取到的颜色要随视频更新。'][variant]+(pos<29||pos>131?' 白线移出卡片的一段会被轮廓裁掉，请同时看里面的网格。':''),
         '示意使用合成图案。后两种做法假定处理端可读取背景，不代表特定设备允许读取其他窗口或受保护视频。']
     }
   }
 }
 function has(id){return Object.hasOwn(examples,id)}
 function slot(id,part){
   if(!has(id)||parts[id]!==part)return ''
   const model=models[examples[id]]
   return `<figure class="mechanism" data-model="${examples[id]}"><small>原理演示　·　示意数据</small>
    <h3>${model.title}</h3><p>${model.setup}</p><div class="model-tools">${model.tools}</div>
    <div class="model-result"></div><div class="fig-actions">${journal.annotate(id,id+'-EXP')}<button type="button" class="model-reset">恢复初始条件</button></div></figure>`
 }
 function mount(root){
   const el=root.querySelector('.mechanism')
   if(!el)return
   const model=models[el.dataset.model]
   const range=el.querySelector('input'),options=el.querySelectorAll('[data-variant]')
   let variant=0
   function refresh(){
     const val=Number(range?.value)
     if(range)el.querySelector('output').value=val+(model.unit||'')
     const [picture,claim,why,note]=model.render(val,variant)
     el.querySelector('.model-result').innerHTML=picture+
       `<div class="model-text" aria-live="polite"><b>${claim}</b><p>${why}</p>${note?'<small>'+note+'</small>':''}</div>`
     options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===variant)))
   }
   if(range)range.oninput=refresh
   options.forEach((b,i)=>b.onclick=()=>{variant=i;refresh()})
   el.querySelector('.model-reset').onclick=()=>{variant=0;if(range)range.value=range.defaultValue;refresh()}
   refresh()
 }
 return {has,slot,mount}
})()
