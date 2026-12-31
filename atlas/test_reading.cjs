// Run with Playwright installed. Every test uses a new local, offline profile.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const dir=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'..')).href+'/'
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage()
  const warnings=[]
  p.on('pageerror',e=>warnings.push(e.message))
  p.setDefaultTimeout(5000)
  const read=async(k,d,piece='')=>{
    await p.goto(dir+'index.html#read/'+k+'/'+d+piece)
    await p.waitForFunction(([k,d])=>document.querySelector('[data-record="'+k+'"]')&&document.querySelector('.extension')&&!document.querySelector('.depth'),[k,d])
    const problems=await p.evaluate(()=>{
     const issues=[]
     if(document.documentElement.scrollWidth>innerWidth+1)issues.push('document overflow')
     for(const el of document.querySelectorAll('.drawing')){
       const shadow=el.shadowRoot
       const canvas=shadow?.querySelector('.canvas')
       if(!canvas||canvas.scrollWidth>canvas.clientWidth+1)issues.push('missing figure or overflow '+el.dataset.art)
       if(!shadow?.querySelector('[data-part]'))issues.push('no figure steps')
     }
     if(!document.querySelector('.review details'))issues.push('review missing')
     return issues
    })
    assert.deepEqual(problems,[],k+'/'+d+' '+JSON.stringify(problems))
  }
  await p.goto(dir+'index.html')
  const ids=await p.evaluate(()=>reading.series('T'))
  assert.equal(ids.length,10)
  for(const width of [320,360,600,820,1280]){
   await p.setViewportSize({width,height:840})
   for(const k of ids)for(const d of [15,30]){
     await read(k,d)
     assert.equal(await p.locator('.drawing').count(),6)
     assert.equal(await p.locator('.compare-route span').count(),6)
     assert.equal(await p.locator('.case-art[role=img]').count(),2)
     assert.ok(await p.locator('.path-comparison').evaluate(figure=>{
       const illustrations=[...figure.querySelectorAll('.case-art')]
       const guide=figure.querySelector('.compare-guide')
       if(!guide.innerText||getComputedStyle(guide.parentNode).display!=='block')return false
       return illustrations.every((svg,i)=>{
         const r=svg.getBoundingClientRect()
         if(!svg.getAttribute('aria-label')||r.width<120||r.height<60)return false
         if(i===1&&r.left<illustrations[0].getBoundingClientRect().right)return false
         return [...svg.querySelectorAll('text')].every(el=>{
           const t=el.getBoundingClientRect()
           return t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1
         })
       })
     }),k+' comparison at '+width)
     assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.compare-route>*')].every(e=>e.scrollWidth<=e.clientWidth+1)))
     assert.equal(await p.locator('.compare-meta a').count(),k==='T01'?0:1)
   }
  }
  assert.equal(await p.evaluate(()=>localStorage.length),0)
  // Every end diagram is readable without a click. Its links keep the canonical path.
  for(const width of [320,360,600,820,1280]){
   await p.setViewportSize({width,height:840})
   await p.goto(dir+'index.html#sequence')
   await p.waitForSelector('.tour-row')
   assert.equal(await p.locator('.diagram-link').count(),10)
   assert.equal(await p.locator('.compare-link').count(),10)
   assert.deepEqual(await p.locator('.compare-link').evaluateAll(as=>as.map(a=>a.hash)),ids.map(id=>'#read/'+id+'/compare'))
   assert.equal(await p.locator('.tour-preview:visible').count(),width>680?10:0)
   await p.locator('.compare-link').first().click()
   await p.waitForFunction(()=>document.querySelector('.path-comparison')?.getBoundingClientRect().top<innerHeight/2)
   assert.equal(await p.locator('.case-art [filter]').count(),1)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   for(const k of ids){
     const d=width===320?15:30
     await read(k,d,'/4')
     await p.waitForFunction(()=>document.querySelector('.overview-graph')?.getBoundingClientRect().top<innerHeight/2)
     const links=await p.evaluate(()=>{
       const figure=document.querySelector('.synthesis')
       if(figure.scrollWidth>figure.clientWidth+1)throw Error('summary overflow')
       return [...figure.querySelectorAll('a')].map(a=>{
         const svg=a.querySelector('svg'),rect=svg.getBoundingClientRect()
         // CSS connectors intentionally extend into the gap between nodes.
         const boundary=a.getBoundingClientRect()
         if(!svg.childElementCount||rect.width<94)throw Error('unreadable diagram '+a.hash)
         for(const el of a.children){
           const r=el.getBoundingClientRect()
           if(r.left<boundary.left-1||r.right>boundary.right+1||el.scrollWidth>el.clientWidth+1)throw Error('clipped content '+a.hash)
         }
         for(const t of svg.querySelectorAll('text')){
           const r=t.getBoundingClientRect()
           if(r.left<rect.left-1||r.right>rect.right+1||r.top<rect.top-1||r.bottom>rect.bottom+1)throw Error('clipped label '+a.hash)
         }
         return a.hash
       })
     })
     assert.ok(links.length>=3)
     for(const href of links)assert.match(href,new RegExp('^#read/[A-I][0-9]{2}$'))
   }
  }
  await p.goto(dir+'index.html#library')
  await p.fill('input[type=search]','沿甲、乙两个进程')
  await p.click('#results [href="#read/T07/compare"]')
  await p.waitForFunction(()=>document.querySelector('.compare-guide')?.innerText.includes('沿甲、乙两个进程'))
  const bridges=await p.evaluate(()=>Object.values(pages).filter(e=>e.connection).map(e=>[e.connection,e.id]))
  assert.equal(bridges.length,33)
  for(const [lecture,id] of bridges){
    await p.goto(dir+'index.html#read/'+lecture+'/30/4')
    await p.locator('.diagram-node[href="#read/'+id+'"]').click()
    await p.waitForSelector('[data-record="'+id+'"]')
    await p.locator('.backlinks>a').click()
    await p.waitForURL(u=>u.hash==='#read/'+lecture+'/4')
    await p.waitForSelector('[data-record="'+lecture+'"]')
  }
  await p.goto(dir+'index.html#records')
  for(const [index,selector] of [[0,'.tour-records'],[1,'.topic-records'],[4,'.chapter-records']]){
    await p.locator('[data-record-group="'+index+'"]').click()
    await p.waitForSelector(selector+'[open]')
  }
  assert.equal(await p.evaluate(()=>localStorage.length),0)
  await read('T10',15,'/compare')
  await p.click('.path-comparison .annotate')
  await p.fill('.clips textarea','折射依赖')
  await p.click('.keep')
  await p.goto(dir+'index.html#records')
  await p.fill('.filterbar input','折射依赖')
  await p.click('.bookrow a')
  await p.waitForURL(u=>u.hash==='#read/T10/fig-T10-AB')
  await p.waitForFunction(()=>document.querySelector('.path-comparison')?.getBoundingClientRect().top<innerHeight/2)
  await read('T06',30,'/4')
  await p.locator('[data-part-pin="4"]').click()
  await p.click('.overview-graph .annotate')
  await p.locator('.clips textarea').fill('窗口回溯示例')
  await p.click('.keep')
  await p.goto(dir+'index.html')
  await p.locator('.read-start .action').first().click()
  await p.waitForURL(u=>u.hash==='#read/T06/4')
  await p.goto(dir+'index.html#records')
  await p.locator('.filterbar input').fill('窗口回溯示例')
  await p.locator('.bookrow a').click()
  await p.waitForURL(u=>u.hash==='#read/T06/fig-T06')
  await p.waitForFunction(()=>document.querySelector('.synthesis')?.getBoundingClientRect().top<innerHeight/2)
  assert.deepEqual(await p.evaluate(()=>[journal.state('T06'),journal.pointer('course')]),[0,'T06/30/4'])
  await read('T02',15,'/2')
  await p.locator('[data-part-pin="2"]').click()
  assert.deepEqual(await p.evaluate(()=>[journal.state('T02'),journal.pointer('course')]),[0,'T02/30/2'])
  await p.locator('.annotate').first().click()
  await p.locator('.clips textarea').fill('图层与内容的关系')
  await p.click('.keep')
  await p.goto(dir+'index.html')
  await p.locator('.read-start .action').first().click()
  await p.waitForURL(url=>url.hash==='#read/T02/2')
  assert.equal(await p.locator('[data-record] select').inputValue(),'0')
  await p.click('.finish-read')
  await p.waitForSelector('[data-record="T03"]')
  assert.deepEqual(await p.evaluate(()=>[journal.state('T02'),journal.state('T03'),journal.pointer('course')]),[2,0,'T03/30/0'])
  await p.goto(dir+'courses/index.html#records')
  await p.locator('.filterbar input').fill('图层与内容的关系')
  assert.equal(await p.locator('.bookrow').count(),1)
  await p.locator('.bookrow a').click()
  await p.waitForSelector('[data-record="T02"]')
  assert.deepEqual(warnings,[])
  console.log('10 overview lectures, both historical URLs, 5 widths, 20 comparison illustrations, 10 summary diagrams, 33 round trips, notes and manual resume OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
