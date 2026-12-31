const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const modules=require('./modules.json')
const home=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'..')).href+'/'
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:360,height:800}})
  p.setDefaultTimeout(4500)
  const errors=[],paths=[]
  p.on('pageerror',e=>errors.push(e.message))
  for(const m of modules){
    await p.goto(home+'courses/'+m.folder+'/index.html')
    assert.deepEqual(await p.locator('header a:last-of-type,footer a:last-of-type').evaluateAll(links=>links.map(a=>a.hash)),['#sequence','#sequence'])
    paths.push(...await p.evaluate(()=>[...document.querySelectorAll('.chapter')].map(c=>({
      origin:location.href.split('#')[0]+'#'+c.id,
      topic:c.querySelector('.read-cue a').href,
      next:c.querySelector('.follow-chain a').href
    }))))
  }
  assert.equal(new Set(paths.map(r=>r.origin)).size,173)
  await p.goto(home+'courses/index.html')
  for(const {origin,topic,next} of paths){
    assert.ok(paths.some(link=>link.origin===next)&&origin!==next)
    const hash=new URL(topic).hash
    await p.evaluate(h=>location.hash=h,hash)
    await p.waitForFunction(origin=>document.querySelector('.source-return')?.href===origin,origin)
    assert.equal(await p.locator('.subject-read [data-record],h1 ~ [data-record]').first().getAttribute('data-record'),hash.split('/')[1])
  }
  assert.equal(await p.evaluate(()=>localStorage.length),0)
  assert.deepEqual(errors,[])
  console.log('173 topic links, chapter returns and follow-up destinations OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
