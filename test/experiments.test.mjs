import test from 'node:test'
import assert from 'node:assert/strict'
import {books} from '../lab/books.mjs'
import {experiments} from '../lab/experiments.mjs'
import {review} from '../lab/review.mjs'
import {prepare} from '../lab/setup.mjs'
import {build} from '../lab/notation.mjs'
import {catalog} from '../src/catalog.mjs'
import {compile,inputs} from '../src/model.mjs'
import {domain,simulate,trace,key,distance,isReserved} from '../src/physics.mjs'

// Independent minimality test. Enumerate smaller subsets of public responses,
// directly counting the number of different forecast strings they can make.
// Identical rows are interchangeable. No pair masks or graph search here.
function canSeparate(table,n,k){
  if(2**k<n)return false
  const rows=[...new Set(table.map(bits=>bits.join('')))]
  function choose(from,left,codes){
    if(!left)return new Set(codes).size===n
    for(let i=from;i<=rows.length-left;i++){
      if(choose(i+1,left-1,codes.map((c,j)=>c+rows[i][j])))return true
    }
    return false
  }
  return choose(0,k,Array(n).fill(''))
}
function reductions(w){
  return inputs.slice(0,w.history?4:3).map((axis,i)=>({
    assumption:axis,expression:w.model.replace(new RegExp('\\b'+axis+'\\b','g'),String(w.opening[i]))
  }))
}
const live=books.map(w=>({...w,...catalog.find(c=>c.id===w.id)}))

test('public experiments distinguish each competing reading with the fewest placements',()=>{
  let distinct=0,aliases=0,opposites=0,universal=0
  const lengths={}
  for(const w of live){
    const {common,readings,panel,contrasts,impossibility}=experiments(w,reductions(w))
    const points=domain(w).filter(v=>!isReserved(w,v))
    const run=expression=>compile(build(expression),{history:w.history}).run
    const predictions=readings.map(r=>run(r.expression))
    const table=points.map(v=>predictions.map(p=>p(v).result))
    assert.deepEqual(common.v,w.opening)
    assert.equal(common.observed,simulate(w,w.opening).result)
    assert.deepEqual(common.forecasts,predictions.map(p=>p(w.opening).result))
    assert.ok(common.forecasts.every(bit=>bit===common.observed))
    assert.equal(readings[1].expression,w.rival)
    assert.equal(new Set(panel.map(p=>key(p.v))).size,panel.length)
    for(const {v,observed,sensors} of panel){
      assert.ok(!isReserved(w,v)&&distance(v,w.opening)>0)
      assert.equal(observed,simulate(w,v).result)
      assert.deepEqual(sensors,trace(w,v))
    }
    for(const [i,r] of readings.entries()){
      const forecast=panel.map(p=>predictions[i](p.v).result)
      assert.deepEqual(forecast,r.wouldFavour)
      const miss=forecast.findIndex((bit,j)=>panel[j].observed!==bit)
      if(i===0){
        assert.equal(r.refutation,null)
        assert.equal(miss,-1)
      }else{
        assert.ok(miss>=0)
        assert.deepEqual(r.refutation,{v:panel[miss].v,predicted:forecast[miss],observed:panel[miss].observed})
      }
      for(const alias of r.aliases){
        const other=run(alias.expression)
        assert.ok(points.every((v,j)=>other(v).result===table[j][i]))
        aliases++
      }
    }
    assert.equal(new Set(readings.map(r=>r.wouldFavour.join(''))).size,readings.length)
    assert.ok(!canSeparate(table,readings.length,panel.length-1),w.id+' has a shorter panel')
    assert.equal(contrasts.length,2)
    assert.notEqual(contrasts[0].axis,contrasts[1].axis)
    assert.equal(new Set(contrasts.flatMap(p=>[key(p.control.v),key(p.test.v)])).size,4)
    for(const {axis,control,test,changes} of contrasts){
      const i=inputs.indexOf(axis)
      assert.equal(distance(control.v,test.v),1)
      assert.notEqual(control.v[i],test.v[i])
      assert.equal(control.model,control.rival)
      assert.notEqual(test.model,test.rival)
      assert.equal(changes,control.model===test.model?'rival':'model')
      for(const p of [control,test]){
        assert.ok(!isReserved(w,p.v))
        assert.equal(p.model,simulate(w,p.v).result)
        assert.equal(p.rival,predictions[1](p.v).result)
      }
    }
    const {fixed,example,forbidden,release,setups,publicSetups}=impossibility
    const axes=Object.keys(fixed)
    const fits=(v,except)=>axes.every(k=>k===except||v[inputs.indexOf(k)]===fixed[k])
    const affected=domain(w).filter(v=>fits(v))
    assert.equal(setups,affected.length)
    assert.equal(publicSetups,affected.filter(v=>!isReserved(w,v)).length)
    assert.equal(forbidden,1)
    assert.ok(affected.every(v=>simulate(w,v).result!==forbidden))
    assert.ok(fits(example.v)&&!isReserved(w,example.v))
    assert.equal(simulate(w,example.v).result,example.observed)
    assert.equal(predictions[readings.findIndex(r=>r.name===example.predictedBy)](example.v).result,forbidden)
    assert.deepEqual(release.map(r=>r.axis),axes)
    for(const r of release){
      assert.equal(r.public,!isReserved(w,r.witness))
      assert.ok(fits(r.witness,r.axis))
      assert.equal(simulate(w,r.witness).result,forbidden)
    }
    if(setups>1)universal++
    if(contrasts[0].changes!==contrasts[1].changes)opposites++
    distinct+=readings.length
    lengths[panel.length]=(lengths[panel.length]||0)+1
  }
  assert.equal(distinct+aliases,live.reduce((sum,w)=>sum+(w.history?6:5),0))
  console.log({worlds:live.length,distinct,aliases,opposites,lengths,universal})
})

test('the ordinary author review includes the same deterministic experiment record',()=>{
  const world=prepare(books[0])
  const report=review(world)
  assert.deepEqual(report.experiments,experiments(world,report.omittedInputs))
})

test('reject readings that merely restate the law, miss the opening or cannot predict a result',()=>{
  const w=live[0],cases=reductions(w)
  assert.throws(()=>experiments({...w,rival:w.alternative},cases),/incompatible/)
  assert.throws(()=>experiments({...w,rival:'(zero x)'},cases),/opening/)
  assert.throws(()=>experiments({...w,rival:'(rem x z)'},cases),/incomplete/)
  assert.throws(()=>experiments({...w,rule:()=>[1]},cases),/model at/)
})
