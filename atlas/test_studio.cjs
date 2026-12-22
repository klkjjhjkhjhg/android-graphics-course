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
 for(let j=0;j<3;j++)for(let d of [15,30]){
 await p.goto(home+'#session/'+j+'/'+d)
 await p.waitForSelector('#play')
 await p.click('#play');await p.click('#play');await p.click('#step');await p.click('#prev');await p.click('#all')
 await check()
 for(let i=0;i<(d===15?3:5);i++){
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
