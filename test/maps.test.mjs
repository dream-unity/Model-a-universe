import test from 'node:test'
import assert from 'node:assert/strict'
import {planes,sheet,draw,atlas,contains,bounds,indices} from '../src/maps.mjs'
import {domain,simulate} from '../src/physics.mjs'
import {compile,blank} from '../src/model.mjs'
import {gradeWorld} from '../src/assess.mjs'
import {record} from '../lab/record.mjs'
import {prepare} from '../lab/setup.mjs'
import {pilots} from '../worlds/pilots.mjs'

test('rectangular gestures on every plane compile into editable, generalising constraints',()=>{
  const w=prepare(pilots[2])
  const v=[0,1,-1,1]
  let count=0
  for(const plane of planes(w)){
    const points=sheet(w,plane,v)
    const extra=[0,1,2,3].filter(i=>!indices(plane).includes(i))
    for(const start of points)for(const end of points){
      const spec={plane,start,end,extra,outside:count++%2===1,name:'∆'}
      const p=draw(w,blank(),spec)
      const c=compile(p,w)
      assert.ok(c.valid===false) // The independent rim output is still blank.
      const ranges=bounds(w,plane,start,end,extra)
      for(const q of [start,end,[0,0,0,0],[-1,1,-2,0],[2,-2,2,1]]){
        assert.equal(c.run(q).result,Number(contains(ranges,q)!==spec.outside))
      }
      assert.equal(p.rows.at(-1).name,'∆')
    }
  }
  assert.equal(count,2550)
})
test('a three-sheet construction passes with a different drawing order and no solution lookup',()=>{
  const w=prepare(pilots[0])
  let p=blank()
  for(const [i,plane] of ['xy','yz','xz'].entries()){
    const [a,b]=indices(plane)
    const start=[0,0,0,0],end=start.slice()
    start[i===2?a:b]=-2;end[i===2?a:b]=2
    p=draw(w,p,{plane,start,end,name:'Veil '+i,joint:i?'or':'replace'})
  }
  const run=compile(p,w).run
  for(const v of domain(w))assert.deepEqual(run(v),simulate(w,v))
  const trial=record(w,true)
  trial.model=p
  assert.equal(gradeWorld(w,trial).result,1)
  const safe=atlas({...w,rule(){throw Error('The map cannot consult the law')}},p,trial.events.slice(0,1),'xy',w.opening)
  assert.equal(safe.length,25)
  assert.equal(safe.filter(q=>q.observed!==null).length,1)
  assert.throws(()=>draw(w,p,{plane:'xh',start:w.opening,end:w.opening}))
})
