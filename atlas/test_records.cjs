// Two isolated devices. All GitHub traffic is intercepted; no live credentials.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const home=pathToFileURL(resolve(__dirname,'../index.html')).href
;(async()=>{
 const browser=await chromium.launch()
 try{
 let data={schema:1,records:{}},revision=1,privateRepo=true
 const errors=[]
 async function device(width){
   const page=await browser.newPage({viewport:{width,height:800}})
   page.setDefaultTimeout(4000)
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('https://api.github.com/**',async r=>{
     const req=r.request()
     const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,PUT,OPTIONS','Access-Control-Allow-Headers':'authorization,content-type'}
     const send=json=>r.fulfill({json,headers})
     if(req.method()==='OPTIONS')return send({})
     if(req.url().endsWith('android-graphics-notes'))return send({full_name:'klkjjhjkhjhg/android-graphics-notes',private:privateRepo,visibility:privateRepo?'private':'public'})
     if(req.method()==='GET')return send({encoding:'base64',sha:String(revision),content:Buffer.from(JSON.stringify(data)).toString('base64')})
     const payload=req.postDataJSON()
     assert.equal(payload.sha,String(revision))
     data=JSON.parse(Buffer.from(payload.content,'base64').toString())
     revision++
     return send({})
   })
   return page
 }
 async function sync(p,match=/同步成功/){
   await p.goto(home+'#records')
   await p.locator('#privateSync summary').click()
   await p.fill('input[type=password]','github_pat_mock')
   await p.click('#privateSync button')
   await p.locator('#privateSync').filter({hasText:match}).waitFor()
   assert.equal(await p.evaluate(()=>JSON.stringify(localStorage).includes('github_pat_mock')),false)
 }
 const a=await device(360),b=await device(1280)
 for(const page of [a,b]){
   for(const hash of ['#lesson/0/0','#map','#session/0/15','#theory/3/15','#records']){
     await page.goto(home+hash)
     await page.waitForTimeout(80)
     assert.equal(await page.evaluate(()=>localStorage.length),0)
   }
 }
 await a.goto(home+'#read/T06/30')
 await a.locator('[data-part-pin="2"]').click()
 await a.locator('[data-notes]').click()
 await a.locator('dialog label textarea').first().fill('交换链与图像')
 await a.click('.keep')
 await sync(a)
 assert.equal(data.records['resume@course'].value,'T06/30/2')
 assert.equal(data.records['T06@note'].value[0],'交换链与图像')
 assert.equal(data.records['T06@status'],undefined)
 await a.goto(home+'#read/T06/30/4')
 await a.locator('[data-part-pin="4"]').click()
 await a.locator('.overview-graph .annotate').click()
 await a.locator('.clips textarea').fill('读写和采样范围')
 await a.click('.keep')
 await sync(a)
 assert.equal(data.records['resume@course'].value,'T06/30/4')
 await sync(b)
 await b.fill('.filterbar input','读写和采样范围')
 await b.locator('.bookrow a').click()
 await b.waitForURL(u=>u.hash==='#read/T06/30/fig-T06')
 await b.waitForSelector('.overview-graph')
 assert.equal(await b.evaluate(()=>journal.state('T06')),0)
 await a.goto(home+'#theory/3/15')
 await a.locator('.concept p').first().selectText()
 await a.click('.quoteButton')
 await a.fill('.clips textarea','文字批注')
 await a.locator('dialog label textarea').first().fill('untouched <img src=x onerror=alert()>')
 await a.click('.keep')
 await a.locator('.annotate').first().click()
 await a.locator('.clips textarea').first().fill('图示批注')
 await a.click('.keep')
 assert.equal(await a.evaluate(()=>journal.state('c3.1')),0)
 await a.selectOption('[data-record="c3.1"] select','2')
 await sync(a)
 assert.equal(data.records['c3.1@note'].value.annotations.length,2)
 await b.goto(home+'#theory/4/30')
 await b.selectOption('[data-record="u4"] select','4')
 b.on('dialog',d=>d.accept())
 await sync(b)
 assert.equal(await b.evaluate(()=>journal.state('c3.1')),2)
 assert.equal(data.records['u4@status'].value,4)
 await b.fill('.filterbar input','图示批注')
 assert.equal(await b.locator('.bookrow').count(),1)
 await b.click('.bookrow button')
 assert.equal(await b.locator('dialog label textarea').first().inputValue(),'untouched <img src=x onerror=alert()>')
 await b.click('.cancel')
 for(const [p,v] of [[a,'1'],[b,'3']]){
   await p.goto(home+'#theory/3/15')
   await p.selectOption('[data-record="c3.1"] select',v)
 }
 await sync(b)
 a.on('dialog',d=>d.dismiss())
 const previous=revision
 await sync(a,/已取消同步/)
 assert.equal(previous,revision)
 assert.equal(await a.evaluate(()=>journal.state('c3.1')),1)
 privateRepo=false
 await a.reload()
 await sync(a,/已停止/)
 assert.equal(previous,revision)
 assert.deepEqual(errors,[])
 console.log('Passive browsing, annotations, isolated devices, sync, cancellation and privacy guard OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
