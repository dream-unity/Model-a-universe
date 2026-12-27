// Hold one of the player's actual inputs at its opening value, using a fresh
// ordinary graph. Each reduction has to be refutable in exploration AND on
// the withheld control for that axis. The grader does not see this library.
import assert from 'node:assert/strict'
import {compile,inputs} from '../src/model.mjs'
import {domain,isReserved,distance,simulate} from '../src/physics.mjs'
import {build} from './notation.mjs'

export function omissions(w){
  const accessible=domain(w).filter(v=>!isReserved(w,v)).sort((a,b)=>distance(a,w.opening)-distance(b,w.opening))
  return inputs.slice(0,w.history?4:3).map((axis,i)=>{
    const fixed=w.opening[i]
    const expression=w.model.replace(/\b[xyzh]\b/g,k=>k===axis?String(fixed):k)
    const p=build(expression)
    const approximate=compile(p,{history:w.history})
    assert.ok(approximate.valid&&!approximate.sources.includes(axis),w.id+' reduction '+axis)
    const run=v=>approximate.run(v).result
    const refutes=v=>run(v)!==simulate(w,v).result
    assert.ok(!refutes(w.opening))
    const misses=accessible.filter(refutes)
    const check=w.withheld[i].find(refutes)
    assert.ok(misses.length&&check,w.id+' missing distinction on '+axis)
    const separate=v=>({v,forecast:run(v),observed:simulate(w,v).result})
    return {assumption:axis.toUpperCase()+' stays equivalent to its opening value '+fixed,
      expression,accessibleMisses:misses.length,accessible:separate(misses[0]),withheld:separate(check)}
  })
}
