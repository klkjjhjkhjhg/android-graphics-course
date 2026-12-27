// The lecture (shadow DOM), standard reader and module guide share one controller.
// No reading, navigation or zoom action writes to the learning journal.
function mountFigure(host,html){
 const shadow=host.attachShadow({mode:'open'})
 shadow.innerHTML='<style>'+figureCSS+'</style>'+html
 setupFigure(shadow.querySelector('figure'))
}
function setupFigure(fig, inViewer=false, initial=-1){
 const steps=JSON.parse(fig.dataset.guide)
 const toolbar=fig.querySelector('.focus-controls')
 const toggle=toolbar.querySelector('[data-focus]')
 const expand=toolbar.querySelector('[data-expand]')
 const status=fig.querySelector('.walk')
 const marks=[...fig.querySelectorAll('[data-part]')]
 let current=-1
 toolbar.hidden=false
 function focus(i){
   current=i
   fig.classList.toggle('focusing',i>=0)
   toggle.textContent=i<0?'分步看':'看全图'
   toggle.setAttribute('aria-pressed',String(i>=0))
   marks.forEach(el=>{
     const lit=i>=0&&el.dataset.part.split(' ').includes(String(i+1))
     el.classList.toggle('lit',lit)
     el.classList.toggle('dim',i>=0&&!lit)
   })
   status.hidden=i<0
   status.textContent=i<0?'':(i+1)+' / '+steps.length+'　'+steps[i]
   fig.querySelectorAll('[data-step]').forEach(el=>el.classList.toggle('selected',Number(el.dataset.step)===i+1))
 }
 const move=direction=>focus(current<0?(direction>0?0:steps.length-1):(current+direction+steps.length)%steps.length)
 marks.forEach(el=>el.onclick=e=>{
   const selection=window.getSelection()
   if(selection&&!selection.isCollapsed&&selection.toString())return
   const id=Number(el.dataset.part.split(' ')[0])-1
   focus(current===id?-1:id)
 })
 toggle.onclick=()=>focus(current<0?0:-1)
 toolbar.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>move(+b.dataset.move))
 fig.onkeydown=e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault()
     move(e.key==='ArrowLeft'?-1:1)
   }
   if(e.key==='Escape'&&!inViewer)focus(-1)
 }
 focus(initial)
 if(inViewer){
   expand.remove()
   return ()=>current
 }
 expand.onclick=()=>{
   const dlg=document.createElement('dialog')
   dlg.className='plate-viewer'
   dlg.setAttribute('aria-label','放大图示 · '+fig.getAttribute('aria-label'))
   const copy=fig.cloneNode(true)
   copy.querySelector('.transcript')?.removeAttribute('open')
   copy.querySelector('.canvas').style.setProperty('--scale','100%')
   dlg.innerHTML='<div class="zoom-tools"><button data-less aria-label="缩小">−</button><button data-fit>适应宽度</button><button data-more aria-label="放大一级">＋</button><button data-exit>关闭 ×</button></div>'
   dlg.append(copy)
   const container=fig.getRootNode()
   ;(container instanceof ShadowRoot?container:document.body).append(dlg)
   const result=setupFigure(copy,true,current)
   const fit=dlg.querySelector('[data-fit]')
   let zoom=100
   function resize(value){
      zoom=Math.max(100,Math.min(300,value))
      copy.querySelector('.canvas').style.setProperty('--scale',zoom+'%')
      fit.textContent=zoom===100?'适应宽度':zoom+'% · 还原'
      dlg.querySelector('[data-less]').disabled=zoom===100
      dlg.querySelector('[data-more]').disabled=zoom===300
   }
   dlg.querySelector('[data-less]').onclick=()=>resize(zoom-25)
   dlg.querySelector('[data-more]').onclick=()=>resize(zoom+25)
   fit.onclick=()=>resize(100)
   dlg.querySelector('[data-exit]').onclick=()=>dlg.close()
   dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
   dlg.onclose=()=>{focus(result());dlg.remove()}
   dlg.showModal()
   resize(100)
 }
}
