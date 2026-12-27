const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const home=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4500)
  await p.goto(home)
  const check=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url())
  assert.deepEqual(await p.evaluate(()=>fieldMap.entries.map(e=>fieldMap.chapterId(e.key)).sort()),await p.evaluate(()=>modules.flatMap(m=>Object.keys(m[2])).sort()))
  for(const width of [320,360,600,820,1280]){
   await p.setViewportSize({width,height:860})
   for(const v of ['stack','life','why']){
    await p.goto(home+'#atlas/'+v)
    await p.waitForSelector('.field-tabs [aria-current=true][href="#atlas/'+v+'"]')
    await check()
    assert.equal(await p.locator('.field').count(),v==='life'?6:9)
   }
   let total=0
   for(const a of 'ABCDEFGHI'){
    await p.locator('.field.f'+a).click()
    await p.waitForSelector('.field.f'+a+'[aria-current=true]')
    total+=await p.locator('.ranked .chapter').count()
    await check()
    await p.locator('[data-rank="0"]').click()
    assert.equal(await p.locator('.ranked .chapter').count(),await p.evaluate(a=>fieldMap.entries.filter(e=>e.area===a&&e.level===0).length,a))
   }
   assert.equal(total,173)
  }
  assert.equal(await p.evaluate(()=>localStorage.length),0)
  console.log('3 maps, 9 areas, 173 ranked chapters and 5 widths OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
