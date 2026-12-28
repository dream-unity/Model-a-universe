import {test} from 'node:test'
import assert from 'node:assert/strict'
import {define,onRecordings,relations} from '../src/definition.mjs'
import {blank,compile} from '../src/model.mjs'
import {domain} from '../src/physics.mjs'

test('a player can replace a recorded setting with a moving relationship, reverse it, and combine marks',()=>{
  const world={history:false,rule(){throw Error('A definition cannot consult the world')}}
  const source=blank(),record={v:[1,1,0,0],outcome:{result:1}}
  const spec={name:'thread',axis:'x',reference:'fixed',op:'=',event:1}
  const fixed=define(world,source,record,spec)
  const moving=define(world,source,record,{...spec,reference:'y'})
  const combined=define(world,fixed,record,{...spec,reference:'y',event:0,join:'and'})
  const [a,b,c]=[fixed,moving,combined].map(p=>compile(p,world).run)
  for(const v of domain(world)){
    assert.equal(a(v).result,Number(v[0]===1))
    assert.equal(b(v).result,Number(v[0]===v[1]))
    assert.equal(c(v).result,Number(v[0]===1&&v[0]!==v[1]))
  }
  assert.deepEqual(source,blank())
  assert.equal(fixed.rows.length,1)
  assert.deepEqual(onRecordings(world,moving,[record,{kind:'seal'},{v:[2,1,0,0],outcome:{result:1}}]).map(r=>r.match),[true,false])
  assert.throws(()=>define(world,source,record,{...spec,axis:'h'}))
})
test('all guided relations compile to editable steps, including the earlier pulse',()=>{
  const w={history:true,shield:true},record={v:[1,0,2,-1],outcome:{result:0}}
  const accept=[(a,b)=>a===b,(a,b)=>a!==b,(a,b)=>a<b,(a,b)=>a>b,(a,b)=>a<=b,(a,b)=>a>=b,(a,b)=>Math.abs(a)===Math.abs(b),(a,b)=>a===-b]
  for(const [i,[op]] of relations.entries())for(const event of [0,1]){
    const {run}=compile(define(w,blank(),record,{name:'rim',axis:'h',reference:'x',op,event}),w)
    for(const v of domain(w))assert.equal(run(v).result,accept[i](v[3],v[0])?event:1-event)
  }
})
