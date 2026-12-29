// Run from the checkout with Playwright and Chromium. No token or server needed.
const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const assert = require('node:assert/strict')
const modules = require('./modules.json')
const home = pathToFileURL(resolve(__dirname,'..')+'/').href
const errors=[]
const inspect=require('./inspect_figures.cjs')
;(async()=>{
 const b=await chromium.launch()
 try {
   const p=await b.newPage()
   p.setDefaultTimeout(4500)
   p.on('pageerror',e=>errors.push(e.message))
   const view=width=>p.setViewportSize({width,height:900})
   await p.goto(home+'index.html')
   await p.evaluate(()=>localStorage.clear())
   const widths=[320,360,600,820,1280]
   const checked=Object.fromEntries(widths.map(w=>[w,0]))
   const collect=async()=>{const r=await p.evaluate(inspect);errors.push(...r.warnings);return r.count}
   for(const m of modules){
     await p.goto(home+'courses/'+m.folder+'/index.html')
     await p.evaluate(()=>{
       for(const item of document.querySelectorAll('.chapter')){
         item.hidden=false
         const fig=item.querySelector('.diagram')
         const n=JSON.parse(fig.dataset.guide).length
         const next=fig.querySelector('[data-move="1"]')
         for(let i=0;i<n;i++){
           next.click()
           if(!fig.querySelector('.lit')||fig.querySelector('.walk').hidden)throw Error(item.id+' missing step '+i)
         }
         fig.querySelector('[data-focus]').click()
         if(fig.querySelector('.lit,.dim'))throw Error(item.id+' not reset')
       }
     })
     for(const width of widths){
       await view(width)
       checked[width]+=await collect()
     }
   }
   for(const width of widths)assert.equal(checked[width],173)
   console.log('chapters and all steps',checked)
   for(const width of widths){
     await view(width)
     for(let n=1;n<=8;n++){
       await p.goto(home+'index.html#theory/'+n+'/30')
       await p.waitForFunction(n=>document.querySelector('.spine a[aria-current=true]')?.hash==='#theory/'+n+'/30',n)
       assert.equal(await collect(),7)
       if(n===1){
         const fig=p.locator('.drawing').first()
         await fig.locator('[data-expand]').click()
         const dlg=fig.locator('dialog')
         await dlg.locator('[data-more]').click()
         await dlg.locator('[data-focus]').click()
         await dlg.locator('[data-move="1"]').click()
         await p.keyboard.press('Escape')
         await dlg.waitFor({state:'detached'})
         assert.match(await fig.locator('.walk').textContent(),/^2 \/ /)
       }
     }
     for(let i=0;i<4;i++){
       await p.goto(home+'index.html#map/8/'+i)
       await p.waitForSelector('.map-options a[href="#map/8/'+i+'"][aria-current=true]')
       assert.equal(await collect(),1)
       const rail=p.locator('.schematic:visible .rail')
       assert.equal(await rail.count(),i?1:0)
       if(i)assert.ok((await rail.textContent()).includes(['','WMS','CLIENT','release'][i]))
       const nodes=p.locator('.schematic:visible a')
       assert.equal(await nodes.count(),8)
       await nodes.nth(5).click()
       await p.waitForSelector('#location .chapter[href*="m09-"]')
     }
     await p.goto(home+'index.html#lesson/0/0')
     await p.waitForSelector('.map .schematic:visible')
     assert.equal(await collect(),1)
     await p.click('#switch')
     assert.equal(await p.locator('.network:visible a').count(),5)
     assert.ok(await p.locator('.plot').evaluate(el=>el.clientWidth>=el.scrollWidth))
     await p.click('#switch')
     assert.ok(await p.locator('.map').isVisible())
     const routes=await p.evaluate(()=>lessons.map((_,i)=>paths.findIndex(([,ids])=>ids.includes(i))))
     assert.equal(routes.length,23)
     for(const [i,r] of routes.entries()){
       assert.ok(r>=0)
       await p.goto(home+'index.html#lesson/'+i+'/'+r)
       await p.waitForFunction(i=>document.querySelector('section h1')?.textContent===lessons[i][0],i)
       if(i===0) continue
       if(i===3){
         assert.equal(await p.locator('.network:visible a').count(),4)
         assert.ok(await p.locator('.plot').evaluate(el=>el.clientWidth>=el.scrollWidth))
         continue
       }
       assert.equal(await collect(),1)
       const host=p.locator('.drawing')
       await host.evaluate(el=>{
         const fig=el.shadowRoot.querySelector('.diagram')
         const steps=JSON.parse(fig.dataset.guide)
         for(const [i,step] of steps.entries()){
           fig.querySelector('[data-move="1"]').click()
           if(!fig.querySelector('.lit')||!fig.querySelector('.walk').textContent.includes(step))
             throw Error('guide step missing '+location.hash+' '+i)
         }
       })
       if(i===9){
         await host.locator('[data-expand]').click()
         await host.locator('dialog [data-more]').click()
         await p.keyboard.press('Escape')
         await host.locator('dialog').waitFor({state:'detached'})
       }
     }
     assert.equal(await p.evaluate(()=>localStorage.length),0)
   }
   console.log('23 short guides, lecture figures, zoom, four map lenses and manual progress verified')
   if(errors.length){console.error(errors.join('\n'));throw Error(errors.length+' issues')}
 } finally { await b.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
