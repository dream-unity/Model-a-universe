import assert from 'node:assert/strict'
import test from 'node:test'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {record} from '../lab/record.mjs'
import {gradeWorld} from '../src/assess.mjs'
import {editions,library} from '../src/editions.mjs'
import {newProfile,advance} from '../src/progress.mjs'
import {questions,routeOptions,simulate,same,distance,key,isReserved,domain} from '../src/physics.mjs'
import {register} from '../lab/history.mjs'

test('the same final position can be reached safely or through a broken intermediate rim',()=>{
  let tested=0,safe=0,order=0
  for(const w of books.filter(w=>w.level===10).map(prepare)){
    const trial=record(w)
    const byTarget=new Map()
    const choices=routeOptions(w.goal)
    for(const {via,to} of choices){
      const d={...trial,via,plan:to}
      const c=questions(w,d)
      assert.equal(c.length,5)
      assert.equal(distance(w.goal.from,via),1)
      assert.equal(distance(via,to),1)
      assert.equal(distance(w.goal.from,to),2)
      assert.ok(c.every(v=>isReserved(w,v)))
      d.predictions=c.map(v=>simulate(w,v))
      const verdict=gradeWorld(w,d)
      const expected=d.predictions.slice(2).every(p=>p.guard===1)&&d.predictions[4].result===w.goal.target
      assert.equal(verdict.result,expected?1:-1)
      assert.ok(verdict.checks.model&&verdict.checks.forecast)
      if(!d.predictions[3].guard){
        assert.equal(verdict.mismatch.stage,'intermediate')
        assert.deepEqual(verdict.mismatch.v,via)
      }
      if(expected)safe++
      const k=key(to)
      if(!byTarget.has(k))byTarget.set(k,[])
      byTarget.get(k).push(expected)
      tested++
    }
    const dependent=[...byTarget.values()].filter(a=>a.length===2&&a[0]!==a[1])
    assert.ok(dependent.length>0,w.id)
    order+=dependent.length
    for(const v of [w.goal.from,trial.plan,null]){
      assert.equal(gradeWorld(w,{...trial,via:v}).result,0)
    }
  }
  console.log({tested,safe,orderDependentDestinations:order})
})

test('saved local editions stay available for replay and are never drawn afresh',()=>{
  for(const legacy of editions){
    const current=library.find(w=>w.id===legacy.id&&w.version>legacy.version)
    assert.ok(current)
    const oldRule=legacy.level===10?current:register.find(r=>domain(legacy).every(v=>simulate(legacy,v).result===simulate(r,v).result))
    assert.ok(oldRule,legacy.id)
    if(legacy.level===10)for(const v of domain(legacy))assert.deepEqual(simulate(legacy,v),simulate(current,v))
    const previous=advance(newProfile('existing'),{type:'start',fixed:legacy.level},{catalog:[{...legacy,retired:false}]})
    assert.ok(same(legacy.opening,library.find(w=>w.id===previous.trial.worldId&&w.version===previous.trial.version).opening))
    const next=advance(previous,{type:'skip'},{catalog:[legacy,current]})
    assert.equal(next.trial,null)
    const s=advance(newProfile(),{type:'start',fixed:legacy.level},{catalog:[legacy,current]})
    assert.equal(s.trial.version,current.version)
  }
})
