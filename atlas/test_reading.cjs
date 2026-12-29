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
    await p.waitForFunction(([k,d])=>document.querySelector('[data-record="'+k+'"]')&&document.querySelector('.pathline')?.textContent.includes(d+' 分钟'),[k,d])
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
     assert.equal(await p.locator('.drawing').count(),d/5)
   }
  }
  assert.equal(await p.evaluate(()=>localStorage.length),0)
  await read('T02',15,'/2')
  await p.locator('[data-part-pin="2"]').click()
  assert.deepEqual(await p.evaluate(()=>[journal.state('T02'),journal.pointer('course')]),[0,'T02/15/2'])
  await p.locator('.annotate').first().click()
  await p.locator('.clips textarea').fill('图层与内容的关系')
  await p.click('.keep')
  await p.goto(dir+'index.html')
  await p.locator('.read-start .secondary').first().click()
  await p.waitForURL(url=>url.hash==='#read/T02/30/2')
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
  console.log('10 overview lectures, both lengths, 5 widths, bookmarks, notes and resume OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
