import test from 'node:test'
import assert from 'node:assert/strict'
import {high,highRivals} from '../worlds/high.mjs'
import {prepare} from '../lab/setup.mjs'
import {build} from '../lab/notation.mjs'
import {record} from '../lab/record.mjs'
import {gradeWorld,requirements} from '../src/assess.mjs'
import {compile} from '../src/model.mjs'
import {domain,same} from '../src/physics.mjs'
import {
  boundaryStep,contrast,decide,demands,evidence,fresh,lastLock,observations,
  observe,pin,replayEvidence,reveal,seal
} from '../src/inquiry.mjs'

const book=high.filter(w=>w.level===9).map(w=>prepare({...w,rival:highRivals[w.id]}))
const world=id=>book.find(w=>w.id===id)
const ray=world('u91')
const simple='(>= x -1)'
const start=[-1,1,0,1],edge=[-2,1,0,1],inside=[0,0,0,0]

function begin(w,second=w.rival){
  const d=fresh(w,1)
  pin(d,0,0)
  pin(d,0,1)
  d.mark='Δ'
  d.question='Does the same distinction still hold one step further?'
  d.readings=[build(w.model),build(second)]
  return d
}
function sample(w,d,v){
  d.v=v
  observe(w,d,d.events.at(-1).at+2)
}
function compare(w,d,v){
  d.v=v
  const tick=d.events.at(-1).at+2
  seal(w,d,tick)
  const shown=reveal(w,d,tick+1)
  decide(d,'revise',tick+2)
  return shown
}

test('Level 9 • exactly 900 directed single steps touch an outer spatial tick',()=>{
  const all=domain(ray)
  let count=0
  for(const a of all)for(const b of all){
    const axes=[0,1,2,3].filter(i=>a[i]!==b[i])
    const i=axes[0]
    const expected=axes.length===1&&i!==3&&a[i]*b[i]===2
    assert.equal(boundaryStep(a,b),expected)
    if(expected)count++
  }
  assert.equal(count,900)
})

test('Level 9 • every law has two independent recorded routes through a frozen counterexample',()=>{
  assert.equal(book.length,11)
  for(const w of book){
    const routes=[record(w),record(w,true)]
    assert.ok(!same(...routes.map(d=>lastLock(d).v)),w.id)
    for(const d of routes){
      const lock=lastLock(d)
      const result=d.events[d.decision.index]
      assert.ok(boundaryStep(result.boundary,result.v))
      assert.ok(lock.controls.length>0)
      const control=lock.controls.map(i=>d.events[i]).find(e=>same(e.v,result.boundary))
      assert.ok(control.at<lock.at&&lock.at<result.at)
      assert.notEqual(control.outcome.result,result.outcome.result)
      assert.notEqual(...lock.predictions)
      for(const reading of lock.readings){
        assert.equal(compile(reading,w).run(control.v).result,control.outcome.result)
      }
      assert.ok(replayEvidence(w,JSON.parse(JSON.stringify(d))))
      assert.equal(gradeWorld(w,d).result,1,w.id)
      d.model=d.readings[1]
      assert.equal(gradeWorld(w,d).result,-1,w.id)
    }
  }
})

test('Level 9 • outward or inward, the control is known before the test and the interior case is separate',()=>{
  for(const [w,a,b] of [[ray,start,edge],[world('u99'),[-2,1,2,1],[-1,1,2,1]]]){
    const d=begin(w)
    d.readings.reverse()
    sample(w,d,a)
    d.v=b
    const blind={...w,rule(){throw Error('A preview consulted the simulator')}}
    assert.deepEqual(contrast(blind,d).controls,[1])
    seal(blind,d,4)
    assert.throws(()=>sample(w,d,inside),/Reveal/)
    d.readings=[build('(zero x)'),build('(zero y)')]
    const result=reveal(w,d,5)
    decide(d,'B',6)
    assert.deepEqual(result.boundary,a)
    assert.equal(evidence(w,observations(d)),false)
    assert.equal(requirements(w,d),demands[9])
    sample(w,d,inside)
    assert.equal(evidence(w,observations(d)),true)
    assert.equal(replayEvidence(w,d),true)
  }
})

test('Level 9 • sampling an edge after an unrelated test cannot retroactively explain it',()=>{
  const d=begin(ray)
  assert.equal(compare(ray,d,edge).boundary,null)
  sample(ray,d,start)
  sample(ray,d,inside)
  assert.deepEqual(lastLock(d).controls,[])
  assert.equal(evidence(ray,observations(d)),false)
  assert.equal(replayEvidence(ray,d),false)
  assert.equal(requirements(ray,d),demands[9])
  // A free experiment stays in the notebook. A fresh controlled pair can qualify.
  sample(ray,d,[-1,1,2,1])
  compare(ray,d,[-2,1,2,1])
  assert.ok(replayEvidence(ray,d))
})

test('Level 9 • adjacent recordings must support both ideas, followed by an actual change',()=>{
  const disagreement=begin(ray,simple)
  sample(ray,disagreement,start)
  sample(ray,disagreement,inside)
  const result=compare(ray,disagreement,edge)
  assert.notEqual(disagreement.events[1].outcome.result,result.outcome.result)
  assert.deepEqual(lastLock(disagreement).controls,[])
  assert.equal(evidence(ray,observations(disagreement)),false)

  const stable=begin(ray,simple)
  sample(ray,stable,[-1,1,0,0])
  sample(ray,stable,inside)
  assert.equal(compare(ray,stable,[-2,1,0,0]).boundary,null)
  assert.deepEqual(lastLock(stable).controls,[1])
  assert.equal(evidence(ray,observations(stable)),false)
})

test('Level 9 • all eligible controls survive sealing and are recomputed on replay',()=>{
  const d=begin(ray,simple)
  const unchanged=[-1,-2,-1,0],changed=[-2,-2,-2,0]
  sample(ray,d,unchanged)
  sample(ray,d,changed)
  sample(ray,d,inside)
  const result=compare(ray,d,[-2,-2,-1,0])
  assert.deepEqual(lastLock(d).controls,[1,2])
  assert.deepEqual(result.boundary,changed)
  assert.ok(replayEvidence(ray,d))
  for(const alter of [
    log=>{lastLock(log).controls=[2]},
    log=>{lastLock(log).controls=[1,2,3]},
    log=>{log.events.at(-1).boundary=unchanged},
    log=>{delete log.events.at(-1).boundary},
    log=>{lastLock(log).readings[1]=build('(>= y -1)')}
  ]){
    const copy=structuredClone(d)
    alter(copy)
    assert.equal(replayEvidence(ray,copy),false)
  }
})
