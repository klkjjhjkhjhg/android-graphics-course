// Run against the static checkout, including lazy subject diagrams.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const inspect=require('./inspect_figures.cjs')
const home=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'..')).href+'/'
;(async()=>{
 const b=await chromium.launch()
 try{
   const p=await b.newPage()
   p.setDefaultTimeout(5000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const change=async hash=>p.evaluate(h=>location.hash=h,hash)
   await p.goto(home+'index.html#sequence')
   const list=await p.evaluate(()=>Object.values(readingGroups).flat().flatMap(g=>g[1]))
   assert.equal(new Set(list).size,list.length)
   assert.equal(await p.evaluate(()=>Object.keys(extraArt).filter(k=>/^[A-I]/.test(k)).length),0)
   const step=async(k,d)=>{
     await change('#read/'+k+'/'+d)
     await p.waitForFunction(([k,d])=>document.querySelector('[data-record="'+k+'"]')&&document.querySelector('.pathline')?.textContent.includes(d+' 分钟'),[k,d])
   }
   for(const width of [320,360,600,820,1280]){
     await p.setViewportSize({width,height:840})
     for(const k of list){
       await step(k,30)
       const r=await p.evaluate(inspect)
       assert.equal(r.count,2)
       errors.push(...r.warnings.map(s=>k+' '+s))
       if(width===360)await p.evaluate(k=>{
         const main=document.querySelector('.drawing').shadowRoot.querySelector('figure')
         if(main.dataset.id!==k)throw Error(k+' wrong drawing')
         const steps=JSON.parse(main.dataset.guide)
         for(const s of steps){
           main.querySelector('[data-move="1"]').click()
           if(!main.querySelector('.lit')||!main.querySelector('.walk').textContent.includes(s))throw Error(k+' broken step')
         }
         if(!document.querySelector('.evidence a[href^="https://"]')||!document.querySelector('.review details'))throw Error(k+' missing reference or review')
       },k)
       if(width===320||width===1280){
         await step(k,15)
         assert.equal(await p.locator('.drawing').count(),1)
         assert.equal(await p.locator('pre.capture').count(),0)
         assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),k+' overflow')
       }
     }
   }
   await change('#library')
   await p.locator('input[type=search]').fill('vkCmdBeginRendering')
   await p.locator('#results [href^="#read/B08/"]').first().click()
   await p.waitForSelector('[data-record="B08"]')
   assert.equal(await p.evaluate(()=>localStorage.length),0)
   await step('D09',30)
   await p.locator('[data-pin]').click()
   assert.deepEqual(await p.evaluate(()=>[journal.pointer('course'),journal.state('D09')]),['D09/30/0',0])
   await p.locator('.annotate').first().click()
   await p.locator('.clips textarea').fill('写后读的依赖')
   await p.locator('.keep').click()
   await p.goto(home+'courses/index.html')
   await p.locator('.read-start .secondary').click()
   await p.waitForSelector('[data-record="D09"]')
   assert.equal(await p.locator('.drawing').count(),2)
   await p.locator('.finish-read').click()
   await p.waitForSelector('[data-record="D10"]')
   assert.deepEqual(await p.evaluate(()=>[journal.pointer('course'),journal.state('D09'),journal.state('D10')]),['D10/30/0',2,0])
   await change('#records')
   await p.locator('input[type=search]').fill('写后读的依赖')
   assert.equal(await p.locator('.bookrow').count(),1)
   if(errors.length)throw Error(errors.length+' issues\n'+errors.slice(0,25).join('\n'))
   console.log(list.length+' topics, narrow and wide views, 5 widths, search, diagrams, notes, manual resume OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
