import test from 'node:test'
import assert from 'node:assert/strict'
import {pilots} from '../worlds/pilots.mjs'
import {prepare} from '../lab/setup.mjs'
import {record,buildSolution} from '../lab/record.mjs'
import {compile} from '../src/model.mjs'
import {gradeWorld} from '../src/assess.mjs'
import {simulate,domain,same} from '../src/physics.mjs'
import {contrast,pin,fresh,observe,seal,reveal} from '../src/inquiry.mjs'
for(const w of pilots.map(prepare)){
  test(w.id+' • two editor builds, recorded intervention and depth pair',()=>{
    for(const alt of [false,true]){
      const d=record(w,alt)
      const verdict=gradeWorld(w,d)
      assert.equal(verdict.result,1,JSON.stringify(verdict))
      assert.equal(verdict.covered,domain(w).length)
      assert.ok(d.events[1].at<d.events[2].at)
      assert.notEqual(...d.events[1].predictions)
      for(const [j,[v,p]] of w.withheld.entries()){
        assert.notEqual(simulate(w,v).result,simulate(w,p).result)
        assert.ok(v.every((n,i)=>i===j||p[i]===n))
      }
      const rival=structuredClone(d)
      rival.model=rival.readings[1]
      if(w.shield)rival.model={...d.model,out:d.model.rows[0].id}
      if(!w.shield)assert.equal(gradeWorld(w,rival).result,-1)
      const falseForecast=structuredClone(d)
      falseForecast.predictions[0].result^=1
      assert.equal(gradeWorld(w,falseForecast).result,-1)
    }
  })
}
test('no answer from simulator internals, exposed IDs, invalid slots or loops',()=>{
  for(const a of ['id','worldId','constructor','@1','__proto__','h']){
    const p={rows:[{name:'mark',op:'take',id:'@1',a,b:''}],out:'@1'}
    assert.equal(compile(p,{history:false}).run([0,1,0,1]).result,null)
  }
})
