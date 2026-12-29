// A single-target model. Buffer occupancy and transfer frequency are independent.
const estimate=(()=>{
 const initial={width:1080,height:2400,fps:60,scale:100,bpp:4,images:3,reads:1,writes:1,taps:1}
 const presets={
   'I01':{fps:120},'I02':{},'I03':{},
   'I04':{width:400,height:300,taps:9,images:1},
   'I06':{scale:50,images:1}
 }
 const fields=[
   ['width','原始宽度 / px',1,32768],['height','原始高度 / px',1,32768],
   ['scale','两轴缩放',[['100','原尺寸'],['75','75%'],['50','一半'],['25','四分之一']]],
   ['bpp','像素格式',[['2','RGB565 · 2 B'],['4','RGBA8 · 4 B'],['8','RGBA16F · 8 B']]],
   ['images','独立保留张数',1,128],['fps','每秒更新次数',1,1000],
   ['reads','每次读几张整图',0,64],['writes','每次写几张整图',0,64],['taps','每位置逻辑采样次数',0,1024]
 ]
 const fmt=(n,digits=3)=>n.toLocaleString('zh-CN',{maximumFractionDigits:digits})
 function compute({width,height,scale,bpp,images,fps,reads,writes,taps}){
   const w=Math.ceil(width*scale/100),h=Math.ceil(height*scale/100),pixels=w*h
   const frame=pixels*bpp,transfer=frame*(reads+writes)
   return {w,h,pixels,frame,transfer,rate:transfer*fps,held:frame*images,interval:1000/fps,samples:pixels*taps}
 }
 function connect(root,id){
   if(!Object.hasOwn(presets,id))return
   const conf={...initial,...presets[id]}
   const form=document.createElement('details')
   form.className='estimate'
   form.innerHTML=`<summary>动手估算 · 改尺寸、格式与更新频率</summary>
    <p>只算一个阶段的同尺寸图像。各项可独立调整。宽高分别向上取整。先看右侧或下方结果，再试着只改一个量。</p>
    <div class="estimate-layout"><div class="assumptions">${fields.map(([key,name,lower,max])=>`<label>${name}
      ${Array.isArray(lower)?`<select name="${key}">${lower.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`:
      `<input type="number" name="${key}" inputmode="numeric" step="1" min="${lower}" max="${max}" required>`}</label>`).join('')}
      <button type="button" data-reset>恢复示例</button></div>
      <div class="estimate-result" role="status" aria-live="polite"></div></div>
    <p class="estimate-boundary">每张按宽 × 高 × 每像素字节计算。保留张数只影响占用，读写按相当于几张整图单独输入。采样次数按每位置一次调用估算，不参与带宽计算。单独更新一次的间隔不等于可用 GPU 时间。</p>
    <p class="estimate-boundary">1 MiB = 1 048 576 B，1 MB = 1 000 000 B。忽略对齐、额外样本、压缩、片上复用和合成端后续工作。结果是逻辑量，实机带宽、耗时和功耗还需测量。</p>`
   const controls=[...form.querySelectorAll('input,select')],out=form.querySelector('.estimate-result')
   function refresh(){
     const bad=controls.find(el=>!el.validity.valid)
     if(bad){
       out.textContent=fields.find(f=>f[0]===bad.name)[1]+'请填写 '+bad.min+' 到 '+bad.max+' 的整数。'
       return
     }
     const params=Object.fromEntries(controls.map(el=>[el.name,Number(el.value)]))
     const {w,h,pixels,frame,held,transfer,rate,interval,samples}=compute(params)
     const bytes=n=>fmt(n)+' B'
     const row=(name,key,value,exact,guide)=>`<div>${name}<strong data-metric="${key}" data-value="${exact}">${value}</strong><small>${guide}</small></div>`
     out.innerHTML=`<b>${w} × ${h}　·　${fmt(pixels)} 像素</b>`+
       row('单张存储','frame',fmt(frame/1048576,frame<1024?7:4)+' MiB',frame,bytes(frame))+
       row('总保留量','held',fmt(held/1048576,held<1024?7:4)+' MiB',held,'单张 × '+params.images+' 张')+
       row('每次更新的读写量','transfer',fmt(transfer/1e6,6)+' MB',transfer,params.reads+' 读 + '+params.writes+' 写')+
       row('逻辑读写速率','rate',fmt(rate/1e6,6)+' MB/s',rate,bytes(transfer)+' × '+params.fps+' 次/秒')+
       row('相邻更新的平均间隔','interval',fmt(interval)+' ms',interval,'假设更新均匀')+
       row('每次更新的逻辑采样次数','samples',fmt(samples)+' 次',samples,'像素数 × '+params.taps)
   }
   function restore(){controls.forEach(el=>el.value=conf[el.name]);refresh()}
   form.addEventListener('input',refresh)
   form.querySelector('[data-reset]').onclick=restore
   restore()
   root.querySelector('.concept .fig-actions').after(form)
 }
 return {compute,connect}
})()
