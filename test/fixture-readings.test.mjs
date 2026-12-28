import test from 'node:test'
import assert from 'node:assert/strict'
import {compile,addRow} from '../src/model.mjs'
import {examples,readings,predict,equivalent,seal,reveal} from '../lab/fixture-readings.mjs'
import {layer,pearlDepth,room,buds,voice,lattice,weight,orchard,sameOrganism} from '../lab/fixtures.mjs'

const expected={
  layer:[1,[1,2]],
  threads:[true,[true,false]],
  garden:['rrcc',['cccc','cccr']],
  choir:['A',['A','B']],
  lattice:[[3,8],[[5,12],[3,5]]],
  orchard:[true,[true,false]]
}
for(const [id,[common,forecasts]] of Object.entries(expected)){
  test('editable '+id+' readings share evidence and commit before the changed observation',()=>{
    const graphs=readings(id)
    for(const stages of graphs)for(const g of Object.values(stages)){
      assert.ok(g.rows.length&&g.rows.length<=56)
      assert.ok(compile(g).valid)
    }
    const record=seal(id,graphs)
    assert.deepEqual(record.opening,examples[id][0])
    assert.deepEqual(record.probe,examples[id][1])
    assert.ok(equivalent(id,record.common,common))
    assert.ok(record.shared.every(v=>equivalent(id,v,common)))
    assert.ok(record.forecasts.every((v,i)=>equivalent(id,v,forecasts[i])))
    assert.ok(!equivalent(id,...record.forecasts))
    assert.ok(!('observed' in record))
    const first=Object.values(graphs[0])[0].rows[0]
    const frozen=Object.values(record.graphs[0])[0].rows[0]
    first.op='not'
    first.name='New interpretation'
    assert.notEqual(frozen.name,first.name)
    assert.throws(()=>{frozen.op='take'},TypeError)
    assert.throws(()=>{record.forecasts[0]=null},TypeError)
    assert.throws(()=>reveal(structuredClone(record)),/Seal predictions/)
    const result=reveal(record)
    assert.ok(equivalent(id,result.observed,forecasts[1]))
    assert.deepEqual(result.matches,[false,true])
    assert.deepEqual(predict(id,record.graphs,record.probe),record.forecasts)
  })
}

test('ordinary row edits can reverse the winner, erase the separation or invalidate common evidence',()=>{
  const pair=readings('layer')
  assert.deepEqual(reveal(seal('layer',pair.toReversed())).matches,[true,false])
  assert.throws(()=>seal('layer',[pair[0],pair[0]]),/separating/)
  const g=pair[0].held
  g.out=addRow(g,'Turn my prediction over','not',g.out)
  assert.throws(()=>seal('layer',pair),/fit the opening/)
  g.rows.at(-1).a=''
  assert.throws(()=>seal('layer',pair),/incomplete/)
})

test('§08 • sheet reading transfers to the four unseen cases and all seven legal choices per pair',()=>{
  const graphs=readings('layer')
  const forecast=v=>predict('layer',graphs,v)[1]
  assert.deepEqual([[1,2,1],[3,2,1],[1,3,1],[1,2,0]].map(forecast),[2,1,1,1])
  const high=[]
  for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(const z of [0,1]){
    const v=[x,y,z],depth=forecast(v)
    assert.equal(depth,pearlDepth(v))
    if(depth===2)high.push(v)
  }
  assert.equal(high.length,9)
  for(const a of high)for(const b of high)if(a!==b){
    const free=high.filter(([x,y])=>[a,b].every(([u,v])=>x!==u||y!==v))
    assert.equal(free.length,7)
    const pearls=[a,b].map(([x,y])=>[x,y,2])
    const keys=points=>points.map(v=>v.join(',')).sort()
    assert.deepEqual(keys(free),keys(layer.plans(pearls)))
  }
})

test('§19 • fixed upright loops distinguish two, one and no passages, including fractional lifts',()=>{
  const graphs=readings('threads')
  const probe=v=>predict('threads',graphs,v)[1]
  assert.deepEqual([0,2,4].map(x=>probe([x,0,0])),[false,true,false])
  for(const v of [[-2,0,0],[2,0,0.8],[1.3,0.2,0.9],[2,1.4,0.3],[2,0,1.1]])assert.equal(probe(v),room(v))
  assert.throws(()=>probe([2,0,0.01]),/tenth-unit/)
})

test('§20 • a different vacant region recovers its own earlier touch',()=>{
  const graphs=readings('garden')
  for(const edits of [[[2]],[[2],[2,6]],[[2],[2,6],[0,2]],[[3],[3,7],[1,3]]]){
    assert.equal(predict('garden',graphs,edits)[1],buds(edits))
  }
  assert.deepEqual(predict('garden',graphs,[[2],[2,6],[0,2]]),['cccc','rccc'])
})

test('§21 • handedness survives translation, rotation and swapping the selected voices with their labels',()=>{
  const graphs=readings('choir')
  for(const points of examples.choir){
    const rotated=points.map(([x,y,z])=>[2-y,x-1,z+1])
    const [s,a,b,c]=rotated
    const swapped=[s,b,a,c]
    const run=v=>predict('choir',graphs,v)[1]
    assert.equal(run(rotated),voice(...rotated))
    assert.equal(run(swapped),voice(...swapped))
    assert.notEqual(run(rotated),run(swapped))
  }
})

test('§22 • rational comparison distinguishes the two-seal result and the independent additive estimate',()=>{
  const [a,b]=examples.lattice[1],target=[2,2,2],graphs=readings('lattice')
  const eq=(x,y)=>equivalent('lattice',x,y)
  for(const seals of [[],[a],[b],[a,b],[b,a],[a,a],[a,b,b],[[0,0,2],b]]){
    const [local,whole]=predict('lattice',graphs,seals)
    const {count,total}=lattice.fraction(seals.reduce(lattice.act,lattice.reset()),target)
    assert.ok(eq(whole,[count,total]))
    assert.equal(whole[0]/whole[1],weight(seals,target))
    if(seals.length<2)assert.ok(eq(local,whole))
  }
  assert.ok(eq(predict('lattice',graphs,[[0,0,2],b])[1],[1,5]))
  const plans=lattice.plans(target)
  assert.equal(plans.length,4)
  for(const seals of plans)assert.ok(eq(predict('lattice',graphs,seals)[1],[3,5]))
  const lock=seal('lattice')
  assert.throws(()=>{lock.forecasts[0][1]=42},TypeError)
  assert.ok(eq(lock.forecasts[0],[5,12])&&eq(lock.forecasts[1],[3,5]))
  assert.ok(!eq([5,12],[3,5]))
  assert.throws(()=>eq([0,0],[0,1]))
})

test('§23 • later swaps can separate journeys after both chains have already reached frost',()=>{
  const graphs=readings('orchard')
  for(let i=0;i<5;i++){
    const a=['A'+i,'swap'],b=['B'+i,'swap']
    for(const edits of [[a],[b],[a,a],[a,b]]){
      const [distance,journeys]=predict('orchard',graphs,edits)
      assert.equal(distance,true)
      assert.equal(journeys,sameOrganism('A0','B0',edits))
    }
    const edited=orchard.act(orchard.reset(),a)
    assert.deepEqual(orchard.witness(edited,'A0','B0'),Array(i===4?5:4).fill('wide'))
  }
  assert.throws(()=>predict('orchard',graphs,[['A3','wide',[0,0,1]]]),/port swaps/)
})
