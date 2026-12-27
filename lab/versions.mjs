// Stability contract for recorded editions. Fingerprint the legal behaviour
// and the fixed investigation, not formatting, variable names or source text.
import {createHash} from 'node:crypto'
import {domain,simulate} from '../src/physics.mjs'
export function versions(current,retained,prior={}){
  const next={}
  const drawn=new Set()
  for(const world of [...current,...retained]){
    const id=world.id+'@'+world.version
    if(Object.hasOwn(next,id))throw Error('Ambiguous saved edition '+id)
    if(!world.retired){
      if(drawn.has(world.id))throw Error('Two fresh versions of '+world.id)
      drawn.add(world.id)
    }
    const {level,kind,sense,history,shield,demand,opening,goal,forecast,hidden}=world
    const observations=domain(world).map(v=>simulate(world,v))
    const description=JSON.stringify({id,level,kind,sense,history,shield,demand,opening,goal,forecast,hidden,observations})
    next[id]=createHash('sha256').update(description).digest('hex')
  }
  for(const [id,value] of Object.entries(prior)){
    if(!Object.hasOwn(next,id))throw Error('Missing previous edition '+id+' — retain a replay copy')
    if(next[id]!==value)throw Error('Changed edition '+id+' — assign a new version and retain the previous one')
  }
  return Object.fromEntries(Object.entries(next).sort(([a],[b])=>a<b?-1:a>b?1:0))
}
