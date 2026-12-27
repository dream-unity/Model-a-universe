import test from 'node:test'
import assert from 'node:assert/strict'
import {related} from '../src/comparisons.mjs'
import {usedEvidence} from '../src/evidence-view.mjs'
import {observations,evidence,replayEvidence} from '../src/inquiry.mjs'
import {books} from '../lab/books.mjs'
import {prepare} from '../lab/setup.mjs'
import {record} from '../lab/record.mjs'
import {isReserved,same,distance} from '../src/physics.mjs'
const obs=(v,result,guard=null)=>({v,outcome:{result,guard}})
const a=obs([0,0,0,0],1,1)
const b=obs([0,0,0,1],0,1)
const c=obs([1,1,1,0],1,0)

test('unrelated recordings cannot substitute for a linked experiment',()=>{
  const isolated=[a,b,c,obs([1,-2,2,-1],0,1)]
  for(const level of [2,3,4,5,6,8,10])assert.ok(!evidence({level,shield:[8,10].includes(level)},isolated),'Level '+level)
  assert.ok(related({level:4},[a,b,obs([0,1,0,0],0)]))
  assert.ok(related({level:5},[a,b,c,obs([1,1,1,1],0)]))
  assert.ok(related({level:6},[a,b,obs([0,1,0,1],1)]))
  assert.ok(related({level:8,shield:true},[a,b,c,obs([1,1,1,1],1,1)]))
})
test('every displayed supporting comparison replays on observed positions with no law access',()=>{
  for(const w of books.map(prepare))for(const alt of [true,false]){
    const d=record(w,alt)
    const blind={...w,rule(){throw Error('Looking at the hidden law')}}
    const ids=usedEvidence(blind,d)
    assert.ok(ids.length>=2,w.id)
    assert.ok(ids.every(i=>d.events[i].outcome&&!isReserved(w,d.events[i].v)))
    const selected=observations(d).filter(e=>ids.some(i=>same(d.events[i].v,e.v)))
    assert.ok(evidence(w,selected),w.id)
    if(w.level===3){
      const reveal=d.events.find(e=>e.kind==='reveal')
      assert.equal(distance(reveal.v,reveal.control),1)
      reveal.control=w.hidden[0]
      assert.equal(replayEvidence(w,d),false)
    }
  }
})
