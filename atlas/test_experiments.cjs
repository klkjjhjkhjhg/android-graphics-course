const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const u=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage()
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(u)
  for(const width of [320,360,600,820,1280]){
    await p.setViewportSize({width,height:800})
    for(const id of ['E08','T02','C05','C06','T05','H01','H02','T10']){
      await p.evaluate(id=>location.hash='#read/'+id+'/model',id)
      await p.waitForSelector('[data-record="'+id+'"]')
      const box=p.locator('.mechanism')
      await p.waitForFunction(()=>document.querySelector('.mechanism')?.getBoundingClientRect().top<innerHeight)
      const kind=await box.getAttribute('data-model')
      const result=()=>box.locator('.model-text b').innerText()
      const before=await result()
      if(kind==='fence'){
        assert.match(before,/8 ms/)
        await box.locator('input').press('Home')
        assert.match(await result(),/6 ms/)
        await box.locator('input').press('End')
        assert.match(await result(),/10 ms/)
      }else{
        await box.locator('[data-variant="1"]').click()
        assert.notEqual(await result(),before)
        if(kind==='glass'){
          assert.equal(await box.locator('svg [filter]').count(),1)
          await box.locator('[data-variant="2"]').click()
          await box.locator('input').press('Home')
          assert.equal(await box.locator('output').innerText(),'10')
        }else assert.match(await box.innerText(),/三点/)
      }
      assert.ok(await box.evaluate(e=>{
        const svg=e.querySelector('svg'),r=svg.getBoundingClientRect()
        return e.scrollWidth<=e.clientWidth+1&&e.querySelector('.model-text b').getBoundingClientRect().width>90
          &&[...svg.querySelectorAll('text')].every(node=>{
            const t=node.getBoundingClientRect()
            return t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1
          })
      }),id+' layout at '+width)
      await box.locator('.model-reset').click()
      assert.equal(await result(),before)
    }
  }
  assert.equal(await p.evaluate(()=>localStorage.length),0)
  await p.click('.mechanism .annotate')
  await p.fill('.clips textarea','原理图的测试笔记')
  await p.click('.keep')
  await p.goto(u+'#records')
  await p.fill('.filterbar input','原理图的测试笔记')
  await p.click('.bookrow a')
  await p.waitForURL(u=>u.hash==='#read/T10/fig-T10-EXP')
  await p.waitForFunction(()=>document.querySelector('.mechanism')?.getBoundingClientRect().top<innerHeight)
  assert.equal(await p.evaluate(()=>journal.state('T10')),0)
  assert.deepEqual(errors,[])
  console.log('3 models, 8 reading contexts, 5 widths, controls, reset, annotation return OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
