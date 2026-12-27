import assert from 'node:assert/strict'
import {prepare} from './setup.mjs'
import {screen} from './similarity.mjs'
import {review} from './review.mjs'
import {register} from './history.mjs'
import {books} from './books.mjs'

export function evaluate(candidate,previous=books) {
  const stripped=screen([candidate],[...previous,...register])
  const closest=stripped.nearest[candidate.id]
  if(stripped.uncertain.length)return {result:'rejected',matches:stripped.uncertain}
  const inspected=review(prepare(candidate))
  // A behavioural screen can flag, but cannot provide independent design review.
  return {result:'eligible for local testing',closest,inspected}
}
export function demonstration(){
  const previous=books.slice(0,-1)
  const candidate=books.at(-1)
  const admitted=evaluate(candidate,previous)
  assert.equal(admitted.result,'eligible for local testing')
  const disguise=(id,fields)=>({...candidate,id,...fields})
  const attacks=[
    disguise('u9901',{premise:'A different name',demand:'language',kind:1}),
    disguise('u9902',{sense:'sound',kind:2,rule:(x,y,z,h)=>{
      // The new instrument reports thousandths, mirrors X, rotates the axes
      // and reverses the direction of the preliminary event.
      const readings=[-z*1000,x*1000,y*1000]
      return candidate.rule(...readings.map(v=>v/1000),-h)
    }}),
    disguise('u9903',{kind:3,rule:(x,y,z,h)=>{
      const [main,rim]=candidate.rule(x,y,z,h)
      const decorativeEcho=[x+y+z,h,.5*(x-y)]
      return [main,rim,decorativeEcho]
    }})
  ]
  const refused=attacks.map(attack=>{
    const test=evaluate(attack)
    assert.equal(test.result,'rejected')
    assert.ok(test.matches.some(p=>p.right===candidate.id&&p.misses===0))
    return test.matches
  })
  return {candidate:candidate.id,against:previous.length+register.length,admission:admitted.result,closest:admitted.closest,refused}
}
