import {enterOpening} from './opening.mjs'
// Exercises only ordinary controls, starting from a blank profile. No writes to
// storage or game objects from the harness. Run MAU_BROWSER=... npm run test:browser
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {server} from '../tools/serve.mjs'
import {catalog} from '../src/catalog.mjs'
import {simulate,lane,isReserved} from '../src/physics.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {gradeWorld} from '../src/assess.mjs'
const service=server()
await new Promise(r=>service.listen(0,'127.0.0.1',r))
const file=!!process.env.MAU_FILE
const app=file?new URL('../Model-a-Universe.html',import.meta.url).href:'http://127.0.0.1:'+service.address().port+'/model-a-universe/'
const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage']})
const output=process.env.MAU_CAPTURE
if(output)await mkdir(output,{recursive:true})
const errors=[]
try{
for(const [device,width,height,phone] of [['desktop',1440,900,false],['touch',390,844,true]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:phone?2:1,reducedMotion:phone?'reduce':'no-preference'})
  if(file)await context.setOffline(true)
  const page=await context.newPage()
  if(file)page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
  page.setDefaultTimeout(12000)
  const find=action=>page.locator('[data-do="'+action+'"]').filter({visible:true}).last()
  const hit=async action=>phone?find(action).tap():find(action).click()
  const select=async(key,value)=>page.locator(key).selectOption(value)
  const at=async action=>find(action).waitFor()
  const capture=async name=>{
    if(output)await page.screenshot({path:output+'/'+device+'-'+name+'.png',fullPage:true})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow at '+name)
  }
  const setStep=async (i,op,a,b)=>{
    await hit('row')
    const pick=k=>'[data-step="@'+i+'"][data-key="'+k+'"]'
    await select(pick('op'),op)
    await select(pick('a'),a)
    if(b)await select(pick('b'),b)
  }
  // Read a synthetic profile through the same public persistence adapter.
  // This optional evidence capture never writes application state.
  const captureLog=!!process.env.MAU_RECORD&&!phone&&!file
  async function readBack(){
    return page.evaluate(async()=>{
      const [{openStore},{library},{grader}]=await Promise.all([
        import('./src/storage.mjs'),import('./src/editions.mjs'),import('./src/assess.mjs')])
      const store=await openStore({catalog:library,grade:grader(library)})
      try{return (await store.load()).trial}finally{store.close()}
    })
  }
  let frozen
  const w=catalog.find(w=>w.id==='u01')
  try{
    await page.goto(app);await at('begin');await page.evaluate(()=>document.fonts.ready)
    await capture('welcome');await hit('levels');await at('close');await hit('close')
    await hit('settings');await select('[data-pref="quality"]','max');await hit('close')
    await hit('begin');await at('pin:0');await hit('homeCam')
    await hit('camera');await hit('angle:1');await hit('section');await hit('camera')
    await hit('homeCam')
    await hit('pin:0');await hit('pin:1')
    await hit('glyph:1');await hit('question:0')
    await capture('opening')
    await hit('tab:1')
    await enterOpening(setStep,select)
    await hit('shuffle');await hit('restorePuzzle')
    const first='[data-row="@1"]'
    if(!await page.locator(first+'[open]').count())await page.locator(first+' summary').click()
    await page.locator(first+' [data-key="a"]').waitFor()
    assert.equal(await page.locator(first+' [data-key="a"]').inputValue(),'x')
    await hit('read:1')
    await setStep(1,'>','x','0')
    await hit('coord:2:1')
    assert.ok(!isReserved(w,[1,1,1,0]))
    assert.equal(await find('seal').isEnabled(),true,'Two legal readings were not accepted')
    await hit('seal')
    await at('reveal');await capture('sealed')
    if(captureLog){
      frozen=(await readBack()).draft.events.at(-1)
      assert.equal(frozen.kind,'seal')
      assert.ok(!('outcome' in frozen))
    }
    await page.reload()
    await at('reveal');await hit('reveal');await at('keep:A')
    await capture('experiment')
    await hit('keep:A');await at('preview')
    await hit('preview');await hit('twin');await hit('real');await hit('exitPair')
    await hit('tab:3')
    const plan=lane(w.goal).findIndex(v=>simulate(w,v).result===w.goal.target)
    await hit('plan:'+plan)
    const points=[...w.forecast,w.goal.from,lane(w.goal)[plan]]
    for(const [i,v] of points.entries())await hit('prediction:'+i+':result:'+simulate(w,v).result)
    if(!await find('submit').isEnabled())throw Error(await page.locator('#work').innerText())
    await hit('submit')
    if(process.env.MAU_INTERRUPT){
      // The next instruction after confirmation initiates a navigation. Both
      // the asynchronous primary transaction and the synchronous ticket may
      // exist, but they must converge to a single verdict on the next load.
      await at('yes:submit')
      await Promise.all([page.waitForEvent('load'),page.evaluate(()=>{
        document.querySelector('[data-do="yes:submit"]').click()
        location.reload()
      })])
    }else await hit('yes:submit')
    await at('insight');await capture('result')
    assert.match(await page.locator('#work').innerText(),/125 legal setups/)
    assert.equal(await page.locator('.run .lit').count(),1)
    if(captureLog){
      const trial=await readBack()
      const {answers,submittedAt}=trial.submission
      const {result,resolvedAt,covered}=trial.verdict
      const reveal=answers.events.find(e=>e.kind==='reveal')
      assert.deepEqual(frozen,answers.events[reveal.index])
      assert.ok(frozen.at<reveal.at&&reveal.at<submittedAt&&submittedAt<=resolvedAt)
      assert.equal(gradeWorld(w,answers).result,result)
      delete answers.lastEdit // browser-local writer token, irrelevant to the demonstration
      const log={type:'Synthetic UI investigation',engine:browser.version(),clock:'Unix milliseconds from the test browser',
        firstRead:'After sealing, before navigation and reveal',frozen,answers,submittedAt,result,resolvedAt,covered}
      await writeFile(process.env.MAU_RECORD,JSON.stringify(log,null,2)+'\n')
    }
    await hit('evidence');await at('listenBack:0')
    await hit('listenBack:0');await hit('exitPair')
    await hit('insight');await hit('addMove');await hit('proof')
    assert.match(await page.locator('#proofResult').innerText(),/One counterexample/)
    await hit('dropMove:0');await select('#transform','cycle');await hit('addMove');await hit('proof')
    assert.match(await page.locator('#proofResult').innerText(),/every one of the 125 legal setups/)
    await hit('imagine');await select('#mental','1');await hit('checkMind')
    await hit('redirect');await at('pin:0')
    assert.equal(await page.locator('#timeline').inputValue(),'61')
    await hit('sample')
    assert.equal(await find('replayChange').count(),0)
    await hit('coord:2:1')
    assert.equal(await page.locator('#timeline').inputValue(),'61')
    await hit('sample');await at('replayChange')
    assert.equal(await find('both').count(),phone?0:1)
    assert.equal(await find('twin').innerText(),'Changed')
    if(!phone){
      await page.locator('#secondSpace').waitFor()
      await page.waitForFunction(()=>document.querySelector('#timeline').value==='100')
      assert.notEqual(await page.locator('#reading').innerText(),await page.locator('#secondReading').innerText())
    }
    await hit('prev')
    const paused=await page.locator('#timeline').inputValue()
    await hit('twin')
    assert.equal(await page.locator('#timeline').inputValue(),paused)
    await capture('intervention')
    await hit('exitPair')
    await page.reload();await at('replayChange')
    assert.equal(await page.locator('.run .lit').count(),1)
    await hit('replayChange');await hit('twin')
    assert.equal(await page.locator('#channel').innerText().then(x=>x.toLowerCase()),'changed')
    await hit('menu');await hit('continue');await at('pin:0')
    await hit('menu');await hit('confirm:recognise');await hit('yes:recognise')
    await at('pin:0');await hit('menu');await hit('confirm:end');await hit('yes:end')
    await at('begin');await hit('fieldbook')
    assert.match(await page.locator('#sheet').innerText(),/Recognised/)
    await hit('review:0');await at('insight');await hit('replayChange')
    await hit('twin');await hit('real')
    await page.locator('#work details.fold summary').first().click()
    await hit('compareChange')
    assert.equal(await find('twin').innerText(),'My model')
    await hit('continue')
    await at('begin');await hit('fixed');await select('#fixed','10');await hit('begin');await at('pin:0')
    assert.match(await page.locator('.statusline').innerText(),/Fixed · Level 10/)
    await hit('glyph:2');console.log(device,'mark before fast reload:', await page.locator('#mark').inputValue());await page.reload();await at('pin:0')
    assert.match(await page.locator('.statusline').innerText(),/Fixed · Level 10/)
    assert.equal(await page.locator('#mark').inputValue(),'◌')
    await hit('menu');await hit('confirm:end');await hit('yes:end');await at('begin')
    await hit('adaptive');await hit('begin');await at('pin:0')
    assert.equal(await page.locator('.run .lit').count(),1)
    console.log(device,'passed: full discovery, replay, sealed reload, protection, recognition, fieldbook and session restoration')
    assert.deepEqual(errors,[])
  }catch(err){
    console.error('Browser errors:',errors)
    console.error((await page.locator('body').innerText()).slice(-1200))
    if(output)await page.screenshot({path:output+'/failure.png',fullPage:true})
    throw err
  }finally{await context.close()}
}
}finally{
  await browser.close()
  service.close()
}
