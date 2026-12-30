// Local smoke test. Install Playwright and Chromium in the test environment.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage()
 const u=pathToFileURL(resolve(__dirname,'..')+'/').href
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(4500)
const check=async()=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw Error(p.url()+' overflow')}
const home=u+'index.html'
for(let width of [360,1280]){
 await p.setViewportSize({width,height:800})
 await p.goto(home)
 await p.evaluate(()=>localStorage.clear())
 await p.reload()
 await p.waitForSelector('.hero')
 await check()
 for(let n=1;n<=8;n++)for(let d of [15,30]){
   await p.goto(home+'#theory/'+n+'/'+d)
   await p.waitForFunction(([n,d])=>document.querySelector('.spine a[aria-current=true]')?.hash==='#theory/'+n&&document.querySelectorAll('.drawing').length===6,[n,d])
   await check()
   if(await p.evaluate(()=>[...document.querySelectorAll('.drawing')].some(x=>{
     const canvas=x.shadowRoot.querySelector('.canvas')
     return canvas.scrollWidth>canvas.clientWidth+1
   })))throw Error('figure overflow '+p.url())
   if(await p.locator('.review details').count()!==3)throw Error('review')
 }
 await p.goto(home+'#theory/3/15')
 await p.click('.outline a:nth-of-type(2)')
 await p.waitForFunction(()=>location.hash==='#theory/3/2')
 if(await p.evaluate(()=>localStorage.length))throw Error('browsing wrote progress')
 await p.locator('[data-record="c3.2"] [data-pin]').click()
 if(await p.evaluate(()=>journal.state('c3.2')!==0))throw Error('pin changed progress')
 await p.goto(home)
 await p.waitForSelector('.hero')
 await p.locator('.hero a').last().click()
 await p.waitForFunction(()=>location.hash==='#theory/3/2'&&document.querySelector('.concept:nth-of-type(2)')&&Math.abs(document.querySelectorAll('.concept')[1].getBoundingClientRect().top)<24)
 await p.click('.pause')
 await p.waitForSelector('.hero a[href="#theory/4"]')
 console.log(width,'16 theory paths, resume and handoff ok')
 for(let j=0;j<3;j++){
 const d=j===0?15:30
 await p.goto(home+'#session/'+j+'/'+d)
 await p.waitForSelector('#play')
 await p.click('#play');await p.click('#play');await p.click('#step');await p.click('#prev');await p.click('#all')
 await check()
 for(let i=0;i<5;i++){
 if(await p.locator('textarea').count()){
 await p.fill('textarea','note'+i);await p.reload()
 if(await p.inputValue('textarea')!=='note'+i)throw Error('note')
 }
 await p.locator('.option').first().click();await p.waitForSelector('.feedback');await check();await p.click('#forward')
 }
 await p.waitForSelector('#again')
 }
 console.log(width,'sessions ok')
 for(let m=1;m<=17;m++){
 await p.goto(home+'#map/'+m+'/'+(m%4))
 await p.waitForSelector('#location .chapter[href*="m'+String(m).padStart(2,'0')+'-"]')
 await check()
 }
 console.log(width,'map ok')
 await p.goto(home+'#paths')
 await p.locator('article .action').nth(4).click()
 await p.waitForFunction(()=>typeof routeIds!=='undefined')
 const ids=await p.evaluate(()=>routeIds)
 for(let id of ids){
 await p.waitForSelector('#'+id+':visible .turn[data-study]');await check()
 await p.click('#'+id+' [data-next]')
 }
 await p.waitForSelector('.wide')
 console.log(width,ids.length,'study ok')
 await p.goto(u+'courses/m01-system-basics/index.html#m01-c12')
 if(!(await p.locator('#m01-c12 [data-next]').getAttribute('href')).endsWith('#m01-c01'))throw Error('module route')
}
 if(errors.length)throw Error(errors.join('\n'))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
