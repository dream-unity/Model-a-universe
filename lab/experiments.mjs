// Offline evidence for a fixed list of competing readings of the primary event.
// A probe is a single public setup after reset. Never consult the withheld cases
// to choose a probe or count two expressions with identical public behaviour.
import assert from 'node:assert/strict'
import {compile,inputs} from '../src/model.mjs'
import {domain,isReserved,distance,key,same,space,beats,shifted,simulate,trace} from '../src/physics.mjs'
import {build} from './notation.mjs'

// Each bit represents a pair of readings that a probe separates. Equal masks
// are interchangeable. A shortest path from zero to all bits set is a smallest
// simultaneous experiment. At most six readings, hence at most 15 bits.
function smallestPanel(rows,n){
  const full=(1<<(n*(n-1)/2))-1
  const probes=new Map()
  for(const row of rows){
    let mask=0
    for(let i=1;i<n;i++)for(let j=0;j<i;j++){
      mask=(mask<<1)|Number(row.forecasts[i]!==row.forecasts[j])
    }
    if(mask&&!probes.has(mask))probes.set(mask,row)
  }
  const queue=[{seen:0,path:[]}],visited=new Set([0])
  for(const {seen,path} of queue){
    for(const [mask,row] of probes){
      const next=seen|mask
      if(visited.has(next))continue
      const proposal=[...path,row]
      if(next===full)return proposal
      queue.push({seen:next,path:proposal})
      visited.add(next)
    }
  }
  throw Error('Public placements cannot separate these readings')
}

// Keep the control and test apart from the other experiment. Prefer opposite
// predictions about which reading changes. Compare one input at a time.
function controls(rows,id){
  const at=new Map(rows.map(row=>[key(row.v),row]))
  const pairs={model:[],rival:[]}
  const describe=({v,forecasts})=>({v,model:forecasts[0],rival:forecasts[1]})
  for(const row of rows){
    const [a,b]=row.forecasts
    if(a!==b)continue
    for(let i=0;i<4;i++)for(const value of i===3?beats:space){
      const end=at.get(key(shifted(row.v,i,value)))
      if(!end||end.forecasts[0]===end.forecasts[1])continue
      const changes=a===end.forecasts[0]?'rival':'model'
      pairs[changes].push({axis:inputs[i],changes,control:describe(row),test:describe(end)})
    }
  }
  // Each control agrees and each test disagrees, so the only possible overlap
  // is control with control or test with test.
  function disjoint(first,second){
    for(const a of first)for(const b of second){
      if(a.axis!==b.axis&&!same(a.control.v,b.control.v)&&!same(a.test.v,b.test.v))return [a,b]
    }
  }
  const chosen=disjoint(pairs.model,pairs.rival)??disjoint(pairs.model,pairs.model)??disjoint(pairs.rival,pairs.rival)
  assert.ok(chosen,id+' needs two disjoint public contrasts on different inputs')
  return chosen
}

// A separate proof over the full domain. Find the fewest fixed inputs that
// force the event to be absent despite a contrary public prediction. Releasing
// any one constraint must admit at least one positive setting.
function impossibility(w,rows,hypotheses){
  const candidates=rows.filter(r=>!r.forecasts[0]&&r.forecasts.includes(1))
  const positive=domain(w).filter(v=>simulate(w,v).result===1)
  const accessible=rows.filter(row=>row.forecasts[0]).map(row=>row.v)
  const axes=inputs.slice(0,w.history?4:3)
  const subsets=Array.from({length:2**axes.length-1},(_,n)=>
    axes.map((_,i)=>i).filter(i=>(n+1)&(1<<i))).sort((a,b)=>a.length-b.length)
  for(const fixed of subsets){
    const project=v=>fixed.map(i=>v[i]).join(',')
    const possible=new Set(positive.map(project))
    const example=candidates.find(row=>!possible.has(project(row.v)))
    if(!example)continue
    const {v,forecasts}=example
    const matches=(p,except)=>fixed.every(i=>i===except||p[i]===v[i])
    const release=fixed.map(i=>{
      const witness=accessible.find(p=>matches(p,i))??positive.find(p=>matches(p,i))
      assert.ok(witness,w.id+' unnecessary constraint')
      return {axis:inputs[i],witness,public:!isReserved(w,witness)}
    })
    return {
      fixed:Object.fromEntries(fixed.map(i=>[inputs[i],v[i]])),forbidden:1,
      setups:domain(w).filter(p=>matches(p)).length,
      publicSetups:rows.filter(row=>matches(row.v)).length,
      example:{v,predictedBy:hypotheses[forecasts.indexOf(1)].name,observed:0},release
    }
  }
  throw Error(w.id+' has no public false positive')
}

export function experiments(w,omitted){
  const entries=[
    {name:'model',expression:w.model},
    {name:'rival',expression:w.rival},
    ...omitted.map(({assumption,expression})=>({name:assumption,expression}))
  ]
  assert.ok(entries.length<=6)
  const points=domain(w).filter(v=>!isReserved(w,v))
    .sort((a,b)=>distance(a,w.opening)-distance(b,w.opening))
  assert.ok(same(points[0],w.opening),w.id+' needs a public opening')
  const groups=new Map()
  for(const entry of entries){
    const graph=compile(build(entry.expression),{history:w.history})
    assert.ok(graph.valid,w.id+' invalid '+entry.name)
    const values=points.map(v=>graph.run(v).result)
    assert.ok(values.every(x=>x===0||x===1),w.id+' incomplete '+entry.name)
    const signature=values.join('')
    const match=groups.get(signature)
    if(match)match.aliases.push(entry)
    else groups.set(signature,{...entry,values,aliases:[]})
  }
  const hypotheses=[...groups.values()]
  assert.ok(hypotheses.length>=3&&hypotheses[1].name==='rival',w.id+' needs incompatible readings')
  assert.ok(!hypotheses[0].aliases.length,w.id+' has a publicly indistinguishable shortcut')
  const rows=points.map((v,i)=>({v,forecasts:hypotheses.map(h=>h.values[i])}))
  assert.ok(rows[0].forecasts.every(bit=>bit===1),w.id+' readings disagree at opening')
  const panel=smallestPanel(rows,hypotheses.length)
  const contrasts=controls(rows,w.id)
  // Only now read the actual event. A changed simulator must invalidate the
  // evidence even if an old model still happens to get the opening right.
  for(const row of rows)assert.equal(simulate(w,row.v).result,row.forecasts[0],w.id+' model at '+key(row.v))
  const observed=panel.map(row=>simulate(w,row.v).result)
  const readings=hypotheses.map(({name,expression,aliases},i)=>{
    const wouldFavour=panel.map(row=>row.forecasts[i])
    const miss=wouldFavour.findIndex((bit,j)=>observed[j]!==bit)
    const refutation=miss===-1?null:{v:panel[miss].v,predicted:wouldFavour[miss],observed:observed[miss]}
    return {name,expression,aliases,wouldFavour,refutation}
  })
  return {
    common:{v:w.opening,forecasts:rows[0].forecasts,observed:simulate(w,w.opening).result},
    panel:panel.map(({v},i)=>({v,observed:observed[i],sensors:trace(w,v)})),
    readings,contrasts,impossibility:impossibility(w,rows,hypotheses)
  }
}
