import {test} from 'node:test'
import assert from 'node:assert/strict'
import {comparison} from '../src/transfer.mjs'
import {build} from '../lab/notation.mjs'
import {catalog} from '../src/catalog.mjs'
import {books} from '../lab/books.mjs'
import {buildSolution} from '../lab/record.mjs'
import {isReserved,simulate} from '../src/physics.mjs'

function archived(id,model,events=[]){
  return {id,worldId:id,version:1,reviewOnly:true,submission:{answers:{model,events}},verdict:{result:1}}
}
test('prioritise recordings, then ask two successful models for the nearest fresh public disagreement',()=>{
  const first=archived('first',build('(> x 0)'))
  const second=archived('second',build('(> y 0)'),[{v:[1,1,1,0],outcome:{result:1}}])
  const queried=[]
  const w={id:'second',version:1,opening:[1,1,1,0],hidden:[[1,-2,1,0]],rule(...v){
    assert.ok(!isReserved(w,v));queried.push(v);return [v[1]>0]
  }}
  for(const change of [{reviewOnly:false},{verdict:{result:-1}},{submission:null}]){
    assert.equal(comparison(first,{...second,...change},[w]).v,undefined)
  }
  assert.equal(queried.length,0)
  const result=comparison(first,second,[w])
  assert.deepEqual(queried,[result.v])
  assert.equal(result.recorded,false)
  assert.equal(result.v.filter((x,i)=>x!==w.opening[i]).length,1)
  const event={v:[2,0,1,0],outcome:{result:0,guard:null}}
  second.submission.answers.events.push(event)
  assert.deepEqual(comparison(first,second,[w]),{...event,recorded:true})
  assert.equal(queried.length,1)
})
test('an imported earlier pulse cannot be assumed present when the instrument has no past',()=>{
  const first=archived('first',build('(= x h)'))
  const second=archived('second',build('(> y 0)'))
  assert.match(comparison(first,second,[{id:'second',version:1,history:false}]).reason,/missing input/)
})
test('after a pass, each adjacent pair in catalogue order can exhibit a public counterexample',()=>{
  const entries=catalog.map((w,i)=>({
    ...archived(w.id,buildSolution(books[i]),[{v:w.opening,outcome:simulate(w,w.opening)}]),version:w.version
  }))
  for(const [i,entry] of entries.entries()){
    const j=(i+1)%entries.length,b=entries[j]
    const forward=comparison(entry,b,catalog)
    const result=forward.v?forward:comparison(b,entry,catalog)
    const w=forward.v?catalog[j]:catalog[i]
    assert.ok(result.v,w.id)
    assert.ok(!isReserved(w,result.v))
    assert.deepEqual(result.outcome,simulate(w,result.v))
  }
})
