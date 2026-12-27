// Full editor integration. Restrict the queue to one real world so a new
// profile can address it deterministically. In-page actions use DOM inputs,
// selectors and buttons only. No application state or database injection.
import {chromium} from 'playwright-core'
import {server} from '../tools/serve.mjs'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {record} from '../lab/record.mjs'
import {emit} from '../lab/export.mjs'
import {lane,firstSteps,nextSteps,same} from '../src/physics.mjs'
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
    const result=await page.evaluate(async({level,d,plan,alt,waypoint,motion})=>{
      const $=q=>document.querySelector(q)
      const action=k=>$('[data-do="'+k+'"]')
      const hit=k=>{
        const el=action(k)
        if(!el||el.disabled||!el.getClientRects().length)throw Error(k+' is unavailable. '+$('#work')?.innerText?.slice(-300))
        el.click()
      }
      const wait=async(test,name)=>{
        const until=Date.now()+15000
        while(!test()){
          if(Date.now()>until)throw Error('Timeout at '+name)
          await new Promise(r=>setTimeout(r,12))
        }
      }
      const ready=k=>wait(()=>action(k),k)
      const set=(q,value)=>{
        const field=$(q)
        if(!field||!field.getClientRects().length)throw Error(q+' is unavailable')
        field.value=value
        if(String(field.value)!==String(value))throw Error(q+' missing value '+value)
        field.dispatchEvent(new Event('change',{bubbles:true}))
      }
      const enter=p=>{
        for(const r of p.rows){
          hit('row')
          for(const attr of ['op','a','b']){
            if(r[attr])set('[data-step="'+r.id+'"][data-key="'+attr+'"]',r[attr])
          }
        }
        set('[data-output=out]',p.out)
      }
      function fit(where){
        const width=document.documentElement.scrollWidth
        if(width>innerWidth+1)throw Error('Overflow at '+where+' ('+width+'/'+innerWidth+')')
      }
      const timing={}
      async function sample(where){
        if(!motion)return
        const start=performance.now()
        let prior=start
        const dt=[]
        const complete=()=>+$('#timeline').value===100&&action('play')?.title==='Replay event'
        await new Promise((resolve,reject)=>{
          function frame(){
            const now=performance.now()
            dt.push(now-prior)
            prior=now
            if(complete())resolve()
            else if(now-start>12000)reject(Error('Clock stalled during '+where))
            else requestAnimationFrame(frame)
          }
          requestAnimationFrame(frame)
        })
        const ms=performance.now()-start
        const ordered=dt.slice().sort((a,b)=>a-b)
        const tail=ordered.slice(-Math.ceil(dt.length/100))
        const canvas=$('#space')
        timing[where]={px:[canvas.width,canvas.height],ms:Math.round(ms),frames:dt.length,
          fps:+(1000*dt.length/ms).toFixed(1),p99ms:+ordered[Math.ceil(dt.length*.99)-1].toFixed(1),
          slowestPercentMs:+(tail.reduce((a,b)=>a+b,0)/tail.length).toFixed(1)}
        if(ms<2500||!canvas.width||!canvas.height||dt.length<2)throw Error('Incomplete sample '+where)
      }
      function position(v){
        v.forEach((n,i)=>{
          const k='coord:'+i+':'+n
          if(!action(k)&&i===3&&level<4)return
          if(action(k)?.getAttribute('aria-pressed')!=='true')hit(k)
        })
      }
      hit('settings')
      $('[data-pref=raw]').click()
      if(motion)set('[data-pref=quality]','max')
      hit('close')
      hit('fixed')
      set('#fixed',level)
      hit('begin');await ready('pin:0')
      fit('opening');await sample('opening')
      hit('pin:0');hit('pin:1');hit(alt?'glyph:2':'glyph:1');hit(alt?'question:1':'question:0')
      for(const e of d.events.slice(1)){
        if(e.kind==='sample'){
          hit('tab:0');position(e.v)
          hit('sample')
          await wait(()=>action('sample')?.textContent.includes('Replay'),'new sample')
        }else if(e.kind==='seal'){
          hit('tab:1')
          enter(d.readings[0]);fit('first reading')
          hit('read:1');enter(d.readings[1])
          position(e.v);hit('seal');await ready('reveal')
        }else if(e.kind==='reveal'){
          hit('reveal');await ready('keep:A');await sample('comparison');hit('keep:A')
          if(d.model.guard)set('[data-output=guard]',d.model.guard)
          fit('model')
        }
      }
      if(level===7){
        hit('tab:0')
        hit('witness')
        for(const shot of d.witnesses){
          set('#tracer-event',String(shot.event))
          set('#tracer-path',shot.path)
          $('#tracer-launch').click()
          if(!$('#tracer-report').textContent.includes(shot.port))throw Error('Missing tracer destination')
        }
        hit('close')
      }
      hit('tab:3')
      if(waypoint!==null)hit('waypoint:'+waypoint)
      hit('plan:'+plan)
      for(const [i,p] of d.predictions.entries()){
        hit('prediction:'+i+':result:'+p.result)
        if(p.guard!==null)hit('prediction:'+i+':guard:'+p.guard)
      }
      fit('test')
      hit('submit');hit('yes:submit');await ready('insight')
      fit('feedback');await sample('result')
      hit('evidence')
      if(!$('#sheet').textContent.includes('Predictions saved before the event')||
        !$('#sheet').textContent.includes('Recordings that worked together'))throw Error('No inspectable evidence')
      hit('close')
      return {timing,label:$('.statusline').innerText,feedback:$('#work').innerText.split('\n').slice(0,3),width:innerWidth}
    },{level:w.level,d,alt,motion,waypoint:d.via?firstSteps(w.goal).findIndex(v=>same(v,d.via)):null,
      plan:(d.via?nextSteps(w.goal,d.via):lane(w.goal)).findIndex(v=>same(v,d.plan))})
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
