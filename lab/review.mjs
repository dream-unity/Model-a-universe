import {experiments} from './experiments.mjs'
import {omissions} from './omissions.mjs'
// This module runs in the offline workshop only. It builds both editor
// constructions from blank graphs and treats the frozen event log as untrusted.
import assert from 'node:assert/strict'
import {build} from './notation.mjs'
import {record,buildSolution} from './record.mjs'
import {contrast,observations,lastLock} from '../src/inquiry.mjs'
import {gradeWorld} from '../src/assess.mjs'
import {compile} from '../src/model.mjs'
import {domain,key,same,distance,simulate,trace,routeOptions,achieves,isReserved} from '../src/physics.mjs'

const measured=(w,v)=>({v,...simulate(w,v)})
function contrastCase(w,run,other,exclude=[]){
  const options=domain(w).filter(v=>!isReserved(w,v)&&!exclude.some(p=>same(p,v)))
  const v=options.sort((a,b)=>distance(w.opening,a)-distance(w.opening,b))
    .find(v=>run(v).result!==other(v).result)
  assert.ok(v,w.id+' lacks a public way to distinguish a rival')
  return {v,observed:run(v).result,rival:other(v).result}
}
function simpleRival(w,other){
  const v=w.opening
  for(const i of [0,1,2]){
    for(const op of ['=','<=','>=']){
      const expression='('+op+' '+'xyz'[i]+' '+v[i]+')'
      const rival=compile(build(expression),w).run
      if(domain(w).some(p=>!isReserved(w,p)&&rival(p).result!==other(p).result)){
        return {expression,...contrastCase(w,p=>simulate(w,p),rival)}
      }
    }
  }
  throw Error('No simple alternative in '+w.id)
}
export function review(w){
  for(const k of ['premise','temptation','experiment','model','alternative','rival','demand','sense'])assert.ok(w[k],w.id+' lacks '+k)
  assert.match(w.id,/^u[0-9]{2,}$/)
  assert.ok(w.level>=1&&w.level<=10&&Number.isInteger(w.level))
  assert.ok(Number.isSafeInteger(w.version)&&w.version>0)
  assert.ok(Number.isSafeInteger(w.kind)&&w.kind>=0)
  assert.ok(['sight','combined','sound'].includes(w.sense))
  assert.equal(w.history,w.level>=4)
  assert.equal(w.shield,[8,10].includes(w.level))
  if(w.sense==='combined')assert.ok(w.history)
  if(w.level===4)assert.equal(w.sense,'combined')
  assert.equal(simulate(w,w.opening).result,1)
  assert.ok(!isReserved(w,w.opening))
  assert.ok(w.training.length===(w.history?4:3))
  assert.equal(new Set(w.hidden.map(key)).size,w.hidden.length)
  const points=domain(w)
  for(const [group,hidden] of [[w.training,false],[w.withheld,true]]){
    for(const [i,[a,b]] of group.entries()){
      assert.equal(distance(a,b),1)
      assert.notEqual(a[i],b[i])
      assert.notEqual(simulate(w,a).result,simulate(w,b).result)
      assert.ok([a,b].every(v=>isReserved(w,v)===hidden))
    }
  }
  const routes=routeOptions(w.goal)
  const cases=routes.flatMap(r=>r.via?[r.via,r.to]:[r.to])
  assert.ok([...w.forecast,w.goal.from,...cases].every(v=>isReserved(w,v)))
  assert.equal(distance(...w.forecast),1)
  const successes=routes.filter(r=>achieves(w,w.goal,r.to,undefined,r.via))
  const miss=routes.find(r=>!achieves(w,w.goal,r.to,undefined,r.via)&&
    (!w.shield||simulate(w,r.to).result===w.goal.target&&!simulate(w,r.to).guard))
  assert.ok(miss&&successes.length,w.id+' needs a real choice')
  const constructions=[false,true].map(alt=>{
    const d=record(w,alt)
    const judged=gradeWorld(w,d)
    assert.equal(judged.result,1,w.id+' failed construction '+Number(alt)+' '+(judged.message??''))
    assert.equal(judged.covered,points.length)
    const {run,signature}=compile(buildSolution(w,alt),w)
    for(const v of points)assert.deepEqual(run(v),simulate(w,v),w.id+' at '+key(v))
    const lock=lastLock(d)
    const index=d.events.indexOf(lock)
    assert.deepEqual(contrast(w,{...lock,events:d.events.slice(0,index)}).predictions,lock.predictions)
    assert.ok(lock.at<d.events[index+1].at)
    return {signature,expression:alt?w.alternative:w.model,rim:alt?w.alternativeSeal:w.seal,
      nodes:d.model.rows.length,investigation:observations(d).map(e=>e.v),test:lock.v,
      forecasts:lock.predictions,decision:d.decision.action,via:d.via,plan:d.plan}
  })
  assert.notEqual(constructions[0].signature,constructions[1].signature,w.id+' needs a second construction')
  const run=v=>simulate(w,v)
  const rival=compile(build(w.rival),w).run
  assert.equal(rival(w.opening).result,1)
  const alternatives=[
    {expression:w.rival,...contrastCase(w,run,rival)},simpleRival(w,rival)]
  const fresh=points.filter(v=>!isReserved(w,v))
  const second=fresh.find(v=>run(v).result===1&&distance(w.opening,v)>=2)
  assert.ok(second)
  const forbidden=fresh.find(v=>run(v).result===0)
  const omittedInputs=omissions(w)
  const depth=w.training[2].map(v=>({...measured(w,v),sensors:trace(w,v)}))
  return {
    id:w.id,version:w.version,level:w.level,creativeDemand:w.demand,inputs:w.history?'XYZH':'XYZ',channels:w.sense,
    premise:w.premise,prior:w.temptation,approaches:w.experiment,
    cases:points.length,learningCases:fresh.length,opening:measured(w,w.opening),
    consequences:[measured(w,w.opening),measured(w,second)],
    impossibility:{v:forbidden,forbiddenResult:1,actual:run(forbidden).result},
    alternatives,omittedInputs,experiments:experiments(w,omittedInputs),training:w.training,depth,
    constructions:constructions.map(({signature,...fields})=>fields),
    forecast:w.forecast.map(v=>measured(w,v)),hiddenPairs:w.withheld,
    requirement:w.goal,protection:w.shield?'Rim sealed at each settled state, including any intermediate point':'None',
    successes,failure:{...measured(w,miss.to),via:miss.via,required:w.goal.target},tolerance:0
  }
}
