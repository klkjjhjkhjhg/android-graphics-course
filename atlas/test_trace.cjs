// Exercise the same public sample from the course, the topic and the notebook.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const home=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage()
  p.setDefaultTimeout(7000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  async function atTrace(id){
   await p.waitForSelector('[data-record="'+id+'"]')
   await p.waitForFunction(()=>{
    const img=document.querySelector('.trace-window img')
    if(!img?.complete||!img.naturalWidth)return false
    const rect=document.querySelector('.trace-window h3').getBoundingClientRect()
    return rect.top>=-1&&rect.bottom<innerHeight
   })
  }
  await p.goto(home)
  const box=p.locator('.trace-window')
  for(const width of [320,360,600,820,1280]){
   await p.setViewportSize({width,height:800})
   for(const id of ['T09','I10']){
    await p.goto(home+'#read/'+id+'/trace')
    await atTrace(id)
    assert.equal(await p.locator('.outline .model-link').getAttribute('href'),'#read/'+id+'/trace')
    const rows=await box.locator('tbody tr').evaluateAll(rows=>rows.map(tr=>tr.textContent.replace(/\s/g,'')))
    assert.deepEqual(rows,['状态栏212512准时212540准时','通知面板212512迟到212562准时'])
    const text=await box.innerText()
    for(const term of ['on_time_finish','present_type','Buffer Stuffing','10.518','7.160','3.199','0.661','9.698'])assert.ok(text.includes(term),term)
    assert.ok(await box.evaluate(el=>{
     const img=el.querySelector('img'),r=img.getBoundingClientRect()
     const table=el.querySelector('table')
     return document.documentElement.scrollWidth<=innerWidth+1&&table.scrollWidth<=el.clientWidth+1
      &&img.currentSrc.endsWith(innerWidth<=600?'threads-compact.svg':'threads.svg')
      &&r.width>=230&&Math.abs(r.height/r.width-469/(innerWidth<=600?320:640))<.01
    }),'narrow or clipped trace '+id+' at '+width)
    assert.deepEqual(await box.locator('a').evaluateAll(as=>as.map(a=>a.hash)),['#lab-threads','#lab-case','#m15-c07'])
   }
  }
  await p.goto(home+'#read/D09/detail')
  await p.waitForSelector('[data-record="D09"]')
  assert.match(await p.locator('.extension').innerText(),/COMPUTE_SHADER \/ SHADER_WRITE/)
  for(const term of ['212562','on_time_finish','9.698']){
    await p.goto(home+'#library')
    await p.fill('input[type=search]',term)
    await p.click('#results [href="#read/T09/trace"]')
    await atTrace('T09')
  }
  assert.equal(await p.evaluate(()=>localStorage.length),0)
  for(const [selector,body] of [['.trace-window','公开轨迹批注'],['.path-comparison','对比条件']]){
   await p.click(selector+' .annotate')
   await p.locator('.clips textarea').first().fill(body)
   await p.click('.keep')
  }
  for(const [term,anchor] of [['公开轨迹批注','trace'],['对比条件','fig-T09-AB'],['T09-TRACE','trace']]){
   await p.goto(home+'#records')
   await p.fill('.filterbar input',term)
   await p.click('.bookrow a')
   await p.waitForURL(u=>u.hash==='#read/T09/'+anchor)
   if(anchor==='trace')await atTrace('T09')
   else await p.waitForFunction(()=>document.querySelector('.path-comparison')?.getBoundingClientRect().top<innerHeight)
  }
  assert.equal(await p.evaluate(()=>journal.state('T09')),0)
  assert.equal(await p.evaluate(()=>journal.pointer('course')),undefined)
  assert.deepEqual(errors,[])
  console.log('FrameTimeline evidence in two lessons, 5 widths, direct links, search and two annotation returns OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
