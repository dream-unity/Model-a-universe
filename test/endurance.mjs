// Two real tabs share a fresh, loopback-only browser context. Use a controllable
// cadence to exercise long-lived sessions, stale views and interrupted reloads.
// MAU_BROWSER=/path/to/chromium node test/endurance.mjs 90 > results.json
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {server} from '../tools/serve.mjs'
import {record} from '../lab/record.mjs'
import {prepare} from '../lab/setup.mjs'
import {pilots} from '../worlds/pilots.mjs'
import {near} from '../worlds/near.mjs'
import {setTimeout as wait} from 'node:timers/promises'
const start=performance.now(),minutes=Number(process.argv[2]||.15)
if(!(minutes>0&&Number.isFinite(minutes)))throw Error('Pass a duration in minutes.')
const service=server()
await new Promise(r=>service.listen(0,'127.0.0.1',r))
const root='http://127.0.0.1:'+service.address().port+'/'
const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage']})
const context=await browser.newContext()
const worlds=[...pilots,...near].filter(w=>w.level===1).map(prepare)
const answers=Object.fromEntries(worlds.map(w=>[w.id,record(w)]))
const [one,two]=await Promise.all([context.newPage(),context.newPage()])
const go=async(page,profile)=>{
  await page.route(root+'run',r=>r.fulfill({contentType:'text/html',body:'<title>Local browser durability check</title>'}))
  await page.goto(root+'run')
  return page.evaluate(async profile=>{
    const [{openStore},{catalog},{grader}]=await Promise.all(['/src/storage.mjs','/src/catalog.mjs','/src/assess.mjs'].map(u=>import(u)))
    window.store=await openStore({catalog:catalog.filter(w=>w.level===1),grade:grader(catalog),profile})
    window.snapshot=await store.load()
    return {level:snapshot.level,history:snapshot.history.length,session:snapshot.session}
  },profile)
}
const log={engine:browser.version(),started:new Date().toISOString(),profiles:0,submissions:0,stale:0,restores:0,accepted:0,late:0}
try{
  do {
    const profile='endurance-'+log.profiles++
    await Promise.all([go(one,profile),go(two,profile)])
    await one.evaluate(async()=>window.snapshot=await store.dispatch(snapshot,{type:'start',fixed:1}))
    for(let j=0;j<11;j++){
      const id=await one.evaluate(async()=>{window.snapshot=await store.load();return snapshot.trial.worldId})
      const second=await two.evaluate(async()=>{window.snapshot=await store.load();return snapshot.trial.worldId})
      assert.equal(second,id)
      const action={type:'submit',answers:answers[id],draft:answers[id]}
      const submit=page=>page.evaluate(async action=>{
        try{
          const v=await store.dispatch(snapshot,action)
          return v.trial.verdict?.result
        }catch(e){return e.code||e.message}
      },action)
      if(j%2===0){
        const replies=await Promise.all([submit(one),submit(two)])
        assert.deepEqual(replies.sort(),[1,'STALE'])
        log.stale++
      }else{
        assert.equal(await submit(one),1)
      }
      log.submissions++
      const next=await one.evaluate(async()=>{
        const live=await store.load()
        const next=await store.dispatch(live,{type:'next'})
        return {right:next.fixedResults[1].right,level:next.level,streak:next.run,history:next.history.length}
      })
      assert.deepEqual(next,{right:j+1,level:1,streak:0,history:j+1})
      log.accepted++
      if(j%2!==0){
        const until=Math.min(12000,minutes*60000-(performance.now()-start))
        if(until>0)await wait(until)
        assert.equal(await submit(two),'STALE')
        log.late++
      }
      if(j%4===0){
        const r=await go(two,profile)
        assert.equal(r.history,j+1)
        log.restores++
      }
      if(performance.now()-start>=minutes*60000)break
    }
    if(log.profiles%5===0)console.error('Checked',log.accepted,'verdict races over',log.profiles,'browser profiles at',new Date().toISOString())
  }while(performance.now()-start<minutes*60000)
  log.elapsedSeconds=Math.round((performance.now()-start)/1000)
  log.finished=new Date().toISOString()
  console.log(JSON.stringify(log,null,2))
}finally{
  await browser.close()
  service.close()
}
