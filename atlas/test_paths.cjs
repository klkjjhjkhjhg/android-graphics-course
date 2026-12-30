const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const u=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:360,height:790}})
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(u)
  const targets=await p.evaluate(()=>Object.values(pages).filter(a=>a.path).map(({id,path})=>[id,path]))
  assert.equal(targets.length,118)
  const visit=async hash=>{await p.evaluate(h=>location.hash=h,hash)}
  const shown=async selector=>p.waitForFunction(s=>{
    const rect=document.querySelector(s)?.getBoundingClientRect()
    return rect && rect.top<innerHeight && rect.bottom>0
  },selector)
  for(const [id,path] of targets){
   await visit('#read/'+id)
   await p.waitForSelector('[data-record="'+id+'"]')
   for(const [kind,target] of [['cause',path.before],['follow',path.after]]){
    const from='.lesson-'+kind
    const a=p.locator(from+' a')
    assert.equal(await a.getAttribute('href'),'#read/'+target+'/via-'+id+'-'+kind)
    await a.evaluate(el=>el.click())
    await p.waitForSelector('[data-record="'+target+'"]')
    await p.locator('.source-return').evaluate(el=>el.click())
    await p.waitForSelector('[data-record="'+id+'"]')
    await shown(from)
   }
  }
  for(const [i,tour,where] of await p.evaluate(()=>systems.map(([t,w],i)=>[i+1,t,w]))){
    await visit('#read/'+tour+'/4')
    const anchor=p.locator('.system-anchor a[href="#theory/'+i+'/'+where+'"]')
    await anchor.click()
    await p.waitForSelector('[data-record="u'+i+'"]')
    await p.click('.system-anchor a')
    await p.waitForURL(u=>u.hash==='#read/'+tour+'/4')
    await shown('.overview-graph')
  }
  assert.equal(await p.evaluate(()=>localStorage.length),0)
  assert.deepEqual(errors,[])
  console.log('118 prerequisites, 118 follow-ups, 236 returns and 8 framework paths OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
