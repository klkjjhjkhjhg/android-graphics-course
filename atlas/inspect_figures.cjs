// Serialized by Playwright and executed inside the inspected page.
module.exports = function inspect(){
  const warnings=[]
  const visible=el=>el.getBoundingClientRect().width>0
  const inspectFigure=fig=>{
    const key=fig.dataset.id||'map'
    const issue=(...args)=>warnings.push([key,innerWidth,...args].join(' '))
    const area=fig.querySelector('.canvas')||fig
    if(area.scrollWidth>area.clientWidth+2)issue('overflow',area.scrollWidth,area.clientWidth)
    const svgs=[...fig.querySelectorAll('svg')].filter(visible)
    if(svgs.length!==1&&!fig.querySelector('table'))issue('unexpected svg count',svgs.length)
    for(const svg of svgs){
      const box=svg.getBoundingClientRect()
      const labels=[...svg.querySelectorAll('text')].map(el=>[el.textContent,el.getBoundingClientRect(),el])
      for(const [s,r,el] of labels){
        if(r.left<box.left-2||r.right>box.right+2||r.top<box.top-3||r.bottom>box.bottom+4)issue('outside',s)
        for(const [other,t] of labels){
          if(r===t)break
          const dx=Math.min(r.right,t.right)-Math.max(r.left,t.left)
          const dy=Math.min(r.bottom,t.bottom)-Math.max(r.top,t.top)
          if(dx>1.2&&dy>Math.min(r.height,t.height)*.25)issue('overlap',s,'/',other)
        }
        if(el.hasAttribute('textLength')){
          const w=el.getComputedTextLength()
          const a=el.getAttribute('textLength')
          el.removeAttribute('textLength')
          const normal=el.getComputedTextLength()
          el.setAttribute('textLength',a)
          if(w<.78*normal)issue('compressed',s,(w/normal).toFixed(2))
        }
      }
    }
  }
  const main=document.documentElement
  if(main.scrollWidth>innerWidth+1)warnings.push('document overflow '+location.href+' '+innerWidth)
  const items=[...document.querySelectorAll('figure.diagram,.blueprint')].filter(visible)
  document.querySelectorAll('.drawing').forEach(d=>items.push(d.shadowRoot.querySelector('.diagram')))
  items.forEach(inspectFigure)
  return {warnings,count:items.length}
}
