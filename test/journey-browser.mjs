// Real offline player, one unseeded profile, normal draws, no route overrides.
// Read only the identity of the current world and persisted counters so the
// harness can choose a script and verify advancement. No storage writes.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {record} from '../lab/record.mjs'
import {exercise} from './editor-exercise.mjs'
const app=new URL('../Model-a-Universe.html',import.meta.url).href
const browser=await chromium.launch({executablePath:process.env.MAU_BROWSER,args:['--no-sandbox','--disable-dev-shm-usage']})
const ctx=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'})
await ctx.setOffline(true)
const page=await ctx.newPage()
const errors=[]
page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
page.on('pageerror',e=>errors.push(e.stack))
page.setDefaultTimeout(15000)
const button=action=>page.locator('[data-do="'+action+'"]').filter({visible:true}).last()
const hit=action=>button(action).click()
const seen=new Set()
let lastDemand,restores=0
async function summary(){
  return page.evaluate(()=>new Promise((resolve,reject)=>{
    const read=indexedDB.open('model-a-universe')
    read.onerror=()=>reject(read.error)
    read.onsuccess=()=>{
      const db=read.result
      const req=db.transaction('profiles','readonly').objectStore('profiles').get('local')
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>{
        const {archiveSize,level,run,fixed,fixedResults,trial}=req.result
        db.close()
        resolve({archiveSize,level,run,fixed,fixedResults,id:trial?.worldId,result:trial?.verdict?.result})
      }
    }
  }))
}
async function play(fixed,n){
  if(fixed){
    await hit('fixed')
    await page.locator('#fixed').selectOption(String(fixed))
  }
  await hit('begin')
  for(let i=0;i<n;i++){
    await button('pin:0').waitFor()
    const before=await summary()
    const expected=fixed||Math.min(10,1+Math.floor(i/5))
    assert.equal(before.fixed,fixed)
    assert.equal(before.archiveSize,seen.size)
    assert.ok(!seen.has(before.id),'Repeated law '+before.id)
    const w=prepare(books.find(v=>v.id===before.id))
    assert.equal(w.level,expected)
    assert.notEqual(w.demand,lastDemand)
    lastDemand=w.demand
    const alt=seen.size%2===1
    const result=await exercise(page,w,record(w,alt),{alt,inPlay:true})
    assert.ok(result.feedback.includes('Discovery recorded'),w.id)
    const after=await summary()
    assert.equal(after.result,1)
    assert.equal(after.id,w.id)
    if(fixed){
      assert.deepEqual([after.level,after.run,after.fixedResults[fixed].right],[10,1,i+1])
    }else{
      assert.deepEqual([after.level,after.run],[Math.min(10,1+Math.floor((i+1)/5)),(i+1)%5])
    }
    seen.add(w.id)
    if(seen.size%10===0){
      await page.reload()
      await button('insight').waitFor()
      assert.deepEqual(await summary(),after)
      restores++
      console.log(new Date().toISOString(),seen.size,'distinct results, restored',w.id)
    }
    await hit('continue')
  }
  await page.locator('.emptyView').waitFor()
  const empty=await summary()
  assert.deepEqual([empty.level,empty.run,empty.fixed,empty.archiveSize,empty.id],[10,1,fixed,seen.size,undefined])
  await hit('confirm:end')
  await hit('yes:end')
  await button('begin').waitFor()
}
try{
  await page.goto(app)
  await hit('settings')
  await page.locator('[data-pref=raw]').check()
  await hit('close')
  await play(null,56) // 45 correct trials in groups of five, then all 11 at the ceiling.
  for(let level=1;level<10;level++)await play(level,6)
  await page.reload()
  await button('begin').waitFor()
  const end=await summary()
  assert.deepEqual([end.level,end.run,end.archiveSize,seen.size],[10,1,110,110])
  assert.deepEqual(errors,[])
  console.log('Offline campaign passed',JSON.stringify({distinct:seen.size,restores,adaptive:56,fixed:54,exhausted:10,engine:browser.version()}))
}catch(e){
  console.error(errors,(await page.locator('body').innerText()).slice(-640))
  throw e
}finally{await browser.close()}
