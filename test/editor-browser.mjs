// Full editor integration. Restrict the queue to one real world so a new
// profile can address it deterministically. In-page actions use DOM inputs,
// selectors and buttons only. No application state or database injection.
import {chromium} from 'playwright-core'
import {server} from '../tools/serve.mjs'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {record} from '../lab/record.mjs'
import {emit} from '../lab/export.mjs'
import {exercise} from './editor-exercise.mjs'
import {writeFile} from 'node:fs/promises'
const service=server()
await new Promise(r=>service.listen(0,'127.0.0.1',r))
const app='http://127.0.0.1:'+service.address().port+'/model-a-universe/'
const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage']})
const allowed=(process.env.MAU_LEVELS||'1,2,3,4,5,6,7,8,9,10').split(',').map(Number)
const selection=process.argv.slice(2)
const source=books.filter(w=>allowed.includes(w.level)&&(!selection.length||selection.includes(w.id)))
const logs=[]
const motion=!!process.env.MAU_MOTION
let total=0
try{
for(const w of source.map(prepare))for(const alt of [false,true]){
  const d=record(w,alt)
  const size=alt?{width:375,height:812}:{width:1366,height:768}
  const context=await browser.newContext({viewport:size,hasTouch:alt,isMobile:alt,deviceScaleFactor:motion&&alt?2:1,reducedMotion:motion?'no-preference':'reduce'})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/src/catalog.mjs',r=>r.fulfill({contentType:'text/javascript',body:emit([w])}))
  try{
    await page.goto(app)
    await page.waitForSelector('[data-do=begin]')
    const result=await exercise(page,w,d,{alt,motion})
    if(errors.length)throw Error(errors.join('\n'))
    logs.push({id:w.id,version:w.version,alt,rows:d.model.rows.length,events:d.events.length,...result})
    if(motion&&process.env.MAU_REPORT)await writeFile(process.env.MAU_REPORT,JSON.stringify(logs,null,2)+'\n')
    if(++total%10===0||selection.length)console.log(new Date().toISOString(),total,'passed through',w.id)
  }catch(e){
    console.error(w.id,alt?'alternative':'first',errors)
    console.error((await page.locator('body').innerText()).slice(-720))
    if(process.env.MAU_CAPTURE)await page.screenshot({path:process.env.MAU_CAPTURE+'/editor-error.png',fullPage:true})
    throw e
  }finally{await context.close()}
}
if(!total)throw Error('Empty selection')
console.log('Verified',total,'constructions in',source.length,'worlds')
if(process.env.MAU_REPORT)await writeFile(process.env.MAU_REPORT,JSON.stringify(logs,null,2)+'\n')
}finally{await browser.close();service.close()}
