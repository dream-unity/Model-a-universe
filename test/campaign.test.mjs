import test from 'node:test'
import assert from 'node:assert/strict'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {review} from '../lab/review.mjs'
import {register} from '../lab/history.mjs'
import {screen} from '../lab/similarity.mjs'
import {demonstration} from '../lab/admission.mjs'
import {record} from '../lab/record.mjs'
import {build} from '../lab/notation.mjs'
import {randomFor} from '../lab/select.mjs'
import {catalog} from '../src/catalog.mjs'
import {gradeWorld,grader} from '../src/assess.mjs'
import {domain,simulate,isReserved,achieves,routeOptions,questions,same} from '../src/physics.mjs'
import {lastLock,observe,contrast,seal,replayEvidence} from '../src/inquiry.mjs'
import {compile,addRow} from '../src/model.mjs'
import {advance,resolveSubmission,newProfile,queueReport} from '../src/progress.mjs'
const worlds=books.map(prepare)
const fresh=structuredClone
const grade=grader(catalog)
const records=new Map()
const get=w=>fresh(records.get(w.id)??records.set(w.id,record(w)).get(w.id))
test('the exact material shipped matches every independently constructed world',()=>{
  assert.equal(worlds.length,110)
  assert.equal(catalog.length,worlds.length)
  let pairs=0,points=0,choices=0
  for(const [i,w] of worlds.entries()){
    const report=review(w)
    assert.deepEqual(report.constructions.map(c=>c.decision),['A','A'])
    assert.notDeepEqual(report.constructions[0].test,report.constructions[1].test,w.id)
    const live=catalog[i]
    assert.equal(live.id,w.id)
    assert.ok(!('model' in live)&&!('premise' in live)&&!('rival' in live))
    for(const field of ['level','version','sense','shield','opening','forecast','hidden','goal'])assert.deepEqual(live[field],w[field])
    const d=get(w)
    for(const v of domain(w)){
      assert.deepEqual(simulate(live,v),simulate(w,v),w.id)
      points++
    }
    pairs+=w.withheld.length
    for(const {via,to:v} of routeOptions(w.goal)){
      d.plan=v
      d.via=via
      d.predictions=questions(w,d).map(p=>simulate(live,p))
      const outcome=gradeWorld(live,d)
      const valid=achieves(live,w.goal,v,undefined,via)
      assert.equal(outcome.result,valid?1:-1,w.id)
      if(!valid){
        assert.equal(outcome.mismatch.via,'intervention')
        assert.deepEqual(outcome.checks,{model:true,intervention:false,forecast:true,inquiry:true})
      }
      choices++
    }
  }
  assert.equal(points,33000)
  assert.equal(pairs,407)
  console.log({points,independentAxisPairs:pairs,choices})
})
test('correct manual forecasts do not excuse a false theory or a breach of the protected rim',()=>{
  let traps=0
  for(const w of worlds){
    const d=get(w)
    d.model=build(w.rival,w.seal)
    const wrong=gradeWorld(w,d)
    assert.equal(wrong.result,-1,w.id)
    assert.equal(wrong.mismatch.via,'model')
    assert.equal(wrong.checks.forecast,true)
    assert.ok(!isReserved(w,wrong.mismatch.v))
    const mistake=d.events.find(e=>e.outcome&&compile(d.model,w).run(e.v).result!==e.outcome.result)
    assert.deepEqual(wrong.mismatch.v,mistake.v)
    if(w.shield){
      const attempt=get(w)
      const route=routeOptions(w.goal).find(({to:v})=>simulate(w,v).result===w.goal.target&&!simulate(w,v).guard)
      attempt.plan=route.to
      attempt.via=route.via
      attempt.predictions=questions(w,attempt).map(v=>simulate(w,v))
      assert.equal(gradeWorld(w,attempt).mismatch.via,'intervention')
      traps++
    }
  }
  assert.equal(traps,22)
})
test('each wrong forecast fails in isolation, incomplete submissions remain editable',()=>{
  for(const w of worlds){
    for(const [i] of get(w).predictions.entries()){
      const d=get(w)
      d.predictions[i].result^=1
      const failure=gradeWorld(w,d)
      assert.equal(failure.result,-1)
      assert.equal(failure.mismatch.via,'forecast')
      assert.equal(failure.mismatch.index,i)
      assert.equal(failure.checks.model,true)
      d.predictions[i].result=null
      assert.equal(gradeWorld(w,d).result,0)
    }
    const missing=get(w)
    missing.model.out=''
    assert.equal(gradeWorld(w,missing).result,0)
    if(w.shield){
      const d=get(w)
      d.predictions[0].guard^=1
      assert.equal(gradeWorld(w,d).result,-1)
    }
  }
})
test('sealed creative evidence must replay with intact observations and strictly later revelation',()=>{
  for(const w of worlds){
    const baseline=get(w),i=baseline.events.findIndex(e=>e.kind==='seal')
    const mutate=fn=>{
      const d=fresh(baseline)
      fn(d,d.events[i],d.events[i+1])
      assert.equal(replayEvidence(w,d),false,w.id)
      assert.equal(gradeWorld(w,d).result,0,w.id)
    }
    mutate((d,p,r)=>r.at=p.at)
    mutate((d,p,r)=>r.outcome.result^=1)
    mutate((d,p)=>p.predictions.reverse())
    mutate((d,p)=>p.readings[1]=fresh(p.readings[0]))
    mutate((d,p)=>p.pins[1]=p.pins[0])
    mutate(d=>d.decision=null)
    const d=get(w)
    d.v=lastLock(d).v
    assert.match(contrast(w,d).reason,/already known/)
    assert.throws(()=>seal(w,d))
    for(const v of w.hidden){d.v=v;assert.throws(()=>observe(w,d))}
  }
})
test('another valid graph and an independent order pass without vocabulary matching',()=>{
  const w=worlds[0],d=get(w)
  const p=build('(> (+ (* (zero x) (> y 0)) (+ (* (zero y) (> z 0)) (* (zero z) (> x 0)))) 0)')
  for(const r of p.rows)r.name='◉'
  p.rows.reverse()
  addRow(p,'Unused','abs','x')
  d.model=p
  assert.equal(gradeWorld(w,d).result,1)
  const lock=lastLock(d)
  const baseline={...d,events:d.events.slice(0,1),v:[1,1,1,0]}
  for(const readings of [
    [p,fresh(lock.readings[0])],
    [build('(>= x 1)'),build('(>= x 0)')],
    [build('(= 0 0)'),build('(zero z)')],
    [build('(zero z)'),build('(= z 0)')]
  ])assert.ok(contrast(w,{...baseline,readings}).reason)
})
test('register scans every current, reserved and retired entry and rejects all three disguises',()=>{
  const scan=screen(worlds,register)
  assert.equal(scan.total,5995)
  assert.equal(scan.earlier,worlds.length*register.length)
  assert.deepEqual(scan.uncertain,[])
  assert.ok(Object.values(scan.nearest).every(n=>n.difference.actual!==n.difference.imported))
  const demo=demonstration()
  assert.equal(demo.refused.length,3)
})
test('ten consecutive first encounters per level, neutral recognition, empty queues and replenishment',()=>{
  for(let level=1;level<=10;level++){
    const all=catalog.filter(w=>w.level===level)
    const base=all.slice(0,-1)
    const random=randomFor(level)
    let s={...newProfile('local-'+level),level:5,run:4}
    let now=1000
    const step=(action,pool=base)=>s=advance(s,action,{catalog:pool,now:now+=1000,random})
    step({type:'start',fixed:level})
    const ids=[]
    for(let i=0;i<10;i++){
      ids.push(s.trial.worldId)
      assert.equal(s.trial.level,level)
      assert.notEqual(s.trial.demand,s.history.at(-1)?.demand)
      step({type:i===0?'recognise':'skip'})
    }
    assert.equal(s.trial,null)
    assert.equal(new Set(ids).size,10)
    assert.equal(s.history[0].recognised,true)
    assert.ok(queueReport(s,base,2000)[level-1].replenish)
    assert.deepEqual([s.level,s.run,s.fixed],[5,4,level])
    step({type:'next'},all)
    assert.equal(s.trial.worldId,all.at(-1).id)
    const d=get(worlds.find(w=>w.id===s.trial.worldId))
    step({type:'submit',answers:d,draft:d},all)
    s=resolveSubmission(s,{catalog,grade,now:now+=1000})
    assert.equal(s.trial.verdict.result,1)
    assert.equal(s.fixedResults[level].right,1)
    assert.deepEqual([s.level,s.run,s.fixed],[5,4,level])
  }
})
test('promotion, demotion, a fixed visit and adaptive re-entry share the same encounters',()=>{
  const random=randomFor(42)
  let s=newProfile('returning'),now=1000
  const go=(type,more={})=>s=advance(s,{type,...more},{catalog,random,now:now+=1000})
  go('start')
  for(const win of [true,false]){
    for(let i=0;i<5;i++){
      const d=get(worlds.find(w=>w.id===s.trial.worldId))
      if(!win)d.predictions[0].result^=1
      go('submit',{answers:d,draft:d})
      s=resolveSubmission(s,{catalog,grade,now:now+=1000})
      go('next')
    }
    assert.equal(s.level,win?2:1)
    assert.equal(s.run,0)
  }
  go('end');go('start',{fixed:2});go('skip');go('end');go('start')
  assert.equal(s.trial.level,1)
  const list=[...s.history,s.trial]
  assert.equal(new Set(list.map(t=>t.lawId)).size,list.length)
  assert.ok(list.every((t,i)=>!i||t.demand!==list[i-1].demand))
})
