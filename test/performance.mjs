import {enterOpening} from './opening.mjs'
// Reproducible instrumentation of a real session. Synthetic input and a
// headless display are explicitly different from a remote physical device.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {writeFile} from 'node:fs/promises'
import {server} from '../tools/serve.mjs'
import {catalog} from '../src/catalog.mjs'
import {lane,simulate,achieves} from '../src/physics.mjs'
const profiles=[
  ['desktop',1920,1080,1,false,'auto',false],
  ['desktop-max',1920,1080,1,false,'max',false],
  ['phone',390,844,3,true,'auto',false],
  ['phone-max',390,844,3,true,'max',false],
  ['uhd',1920,1080,2,false,'auto',false],
  ['uhd-max',1920,1080,2,false,'max',false],
  ['slow-phone',390,844,2,true,'auto',true]
]
const service=server()
await new Promise(r=>service.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+service.address().port+'/model-a-universe/'
const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage','--enable-precise-memory-info']})
const report={browser:browser.version(),started:new Date().toISOString(),profiles:[]}
const round=n=>Math.round(n*10)/10
function stats(values){
  const v=values.slice().sort((a,b)=>a-b),n=v.length
  if(!n)return null
  const mean=data=>data.reduce((sum,t)=>t+sum,0)/data.length
  const percentile=q=>round(v[Math.ceil(q*n)-1])
  return {n,mean:round(mean(v)),median:percentile(.5),p99:percentile(.99),
    worstPercentMean:round(mean(v.slice(-Math.ceil(n*.01)))),max:round(v.at(-1))}
}
function probe(){
  const meter=window.metrics={inputs:[],events:[],audio:[]}
  const mark=()=>performance.now()
  meter.titles=[]
  const draw=CanvasRenderingContext2D.prototype.drawImage
  CanvasRenderingContext2D.prototype.drawImage=function(...args){
    if(this.canvas.id==='hero')meter.titles.push(mark())
    return draw.apply(this,args)
  }
  // Input timestamp, start of event handling, next frame callback. This
  // excludes display scan-out and native device latency.
  document.addEventListener('pointerdown',e=>{
    const start=mark()
    requestAnimationFrame(()=>meter.inputs.push({queue:Math.max(0,start-e.timeStamp),frame:mark()-e.timeStamp}))
  },true)
  document.addEventListener('click',e=>{
    const action=e.target.closest('button[data-do]')?.dataset.do
    if(['begin','reveal','yes:submit'].includes(action))meter.events.push({action,start:mark()})
  },true)
  if(window.AudioBufferSourceNode){
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      meter.audio.push({scheduled:args[0],now:this.context.currentTime})
      window.soundContext=this.context
      return start.apply(this,args)
    }
  }
  // The timestamp of the first visible event label is compared to the
  // scheduler's audio time, never to the host wall clock.
  const observer=new MutationObserver(()=>{
    if(!meter.lobby&&document.querySelector('[data-do=begin]'))meter.lobby=mark()
    if(!meter.eventSeen&&document.querySelector('#reading')?.textContent==='Listen'){
      meter.eventSeen={clock:window.soundContext?.currentTime,beats:meter.audio.slice()}
    }
  })
  observer.observe(document,{childList:true,subtree:true})
}
async function measure(page,selector,until){
  const sample=await page.evaluate(async({selector,until})=>{
    const canvas=document.querySelector(selector)
    const count=window.metrics.events.length
    const frames=[]
    let end=performance.now()+until
    let prior=performance.now(),seen=0,initial=[canvas.width,canvas.height]
    return new Promise(resolve=>{
      const frame=()=>{
        const now=performance.now()
        const progress=Number(document.querySelector('#timeline')?.value||0)
        if(seen&&now>prior)frames.push({dt:now-prior,progress})
        seen=seen||now
        prior=now
        if(now<end)requestAnimationFrame(frame)
        else resolve({frames,initial,raster:[canvas.width,canvas.height],
          first:count?seen-window.metrics.events.at(-1).start:null,
          heap:performance.memory?.usedJSHeapSize??0})
      }
      requestAnimationFrame(frame)
    })
  },{selector,until})
  const all=sample.frames.map(t=>t.dt)
  const moving=sample.frames.filter(f=>f.progress>30&&f.progress<96).map(t=>t.dt)
  const fps=values=>values.length?round(1000*values.length/values.reduce((s,r)=>s+r,0)):null
  return {initial:sample.initial,raster:sample.raster,fps:fps(all),movingFps:fps(moving),frameMs:stats(all),
    triggerToFirstObservedFrameMs:sample.first==null?null:round(sample.first),heapMiB:round(sample.heap/1048576)}
}
try{
for(const [name,width,height,dpr,mobile,quality,slow] of profiles){
  if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:mobile,isMobile:mobile})
  const page=await context.newPage(),cdp=await context.newCDPSession(page)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(probe)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  if(slow)await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:187500,uploadThroughput:93750})
  const find=key=>page.locator('[data-do="'+key+'"]').filter({visible:true}).last()
  const wait=key=>find(key).waitFor()
  const hit=async key=>mobile?find(key).tap():find(key).click()
  const set=(selector,value)=>page.selectOption(selector,String(value))
  const step=async (i,op,a,b)=>{
    await hit('row')
    for(const [k,v] of Object.entries({op,a,b}))if(v){
      await set('[data-step="@'+i+'"][data-key="'+k+'"]',v)
    }
  }
  await page.goto(url);await wait('begin');await page.evaluate(()=>document.fonts.ready)
  const cold=await page.evaluate(()=>({
    firstContent:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,
    lobby:window.metrics.lobby,loaded:performance.getEntriesByType('navigation')[0].loadEventEnd,
    document:performance.getEntriesByType('navigation')[0].transferSize,
    resources:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0)
  }))
  for(const key in cold)if(cold[key]!=null)cold[key]=round(cold[key])
  await hit('settings');await set('[data-pref=quality]',quality);await hit('close')
  const before=await page.evaluate(()=>window.metrics.titles.length)
  const title=await measure(page,'#hero',3200)
  Object.assign(title,await page.evaluate(before=>{
    const times=window.metrics.titles
    return {paints:times.length-before,lastPaintAgeMs:Math.round(performance.now()-times.at(-1))}
  },before))
  await hit('begin');await wait('pin:0')
  const opening=await measure(page,'#space',3250)
  await hit('homeCam');await hit('pin:0');await hit('pin:1');await hit('glyph:0');await hit('question:1');await hit('tab:1')
  await enterOpening(step,set)
  await hit('read:1');await step(1,'>','x','0')
  await hit('coord:2:1');await hit('seal');await wait('reveal');await hit('reveal');await wait('keep:A')
  const decisive=await measure(page,'#space',3250)
  await hit('keep:A');await hit('tab:3')
  const w=catalog.find(w=>w.id==='u01')
  const plan=lane(w.goal).findIndex(v=>achieves(w,w.goal,v))
  await hit('plan:'+plan)
  for(const [i,v] of [...w.forecast,w.goal.from,lane(w.goal)[plan]].entries()){
    await hit('prediction:'+i+':result:'+simulate(w,v).result)
  }
  await hit('submit');await hit('yes:submit');await wait('insight')
  const result=await measure(page,'#space',3250)
  await hit('menu');await hit('confirm:end');await hit('yes:end');await wait('begin')
  await hit('fixed');await set('#fixed',4);await hit('begin');await wait('pin:0')
  await page.waitForFunction(()=>window.metrics.eventSeen,{},{timeout:10000})
  const {inputs,eventSeen}=await page.evaluate(()=>window.metrics)
  assert.ok(eventSeen.beats.length>=2)
  // Combined worlds have an H burst, then two opening clicks without a guard.
  const clockOffset=round(1000*(eventSeen.clock-eventSeen.beats.at(-2).scheduled))
  const sample={name,width,height,dpr,quality,slow,cold,title,opening,decisive,result,
    inputQueueMs:stats(inputs.map(t=>t.queue)),inputToFrameMs:stats(inputs.map(t=>t.frame)),clockOffset}
  assert.deepEqual(errors,[])
  console.log(JSON.stringify(sample))
  report.profiles.push(sample)
  await context.close()
}
if(process.env.MAU_REPORT)await writeFile(process.env.MAU_REPORT,JSON.stringify(report,null,2)+'\n')
}finally{await browser.close();service.close()}
