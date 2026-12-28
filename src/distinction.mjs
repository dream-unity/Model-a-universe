// Compare only the player's two constructions. The simulator, hidden answers,
// reference models and mark names are deliberately unavailable here.
import {domain,isReserved} from './physics.mjs'
import {inputs} from './model.mjs'

const bit=n=>n===0||n===1
const tests=new Set(['>','>=','<','<=','=','!='])
const change='Change the relationship you are testing. Moving a threshold or a constant alone gives the same idea two settings.'
const exception='Test a relationship that can recur. A single exception or a list of individually switched positions cannot show how your idea generalises.'

// A threshold divides one ordered measurement in two. Keep the order and
// ties, oriented toward the 1 side. Swapping operands, changing units or
// moving a term across a comparison cannot manufacture a different scale.
function cut(scale,results){
  const high=[-Infinity,-Infinity],low=[Infinity,Infinity]
  for(let i=0;i<scale.length;i++){
    if(scale[i]===null)return
    const r=results[i]
    if(!bit(r))continue
    high[r]=Math.max(high[r],scale[i])
    low[r]=Math.min(low[r],scale[i])
    if(high[1]>=low[0]&&high[0]>=low[1])return
  }
  const values=new Set(scale)
  // A binary column is already a decision. It cannot be cut twice.
  if(values.size<3)return
  const orientation=high[0]<low[1]?1:-1
  const ranks=new Map([...values].sort((a,b)=>orientation*(a-b)).map((x,i)=>[x,i]))
  return scale.map(x=>ranks.get(x)).join(',')
}

function inspect(points,program,machine){
  const results=[],columns=new Map()
  for(const id of machine.active)columns.set(id,[])
  for(const v of points){
    const {result,trace}=machine.run(v,true)
    results.push(result)
    for(const [id,values] of columns)values.push(trace[id])
  }
  const isolated=new Set(),cuts=new Set()
  function measure(values){
    const key=cut(values,results)
    if(key)cuts.add(key)
  }
  for(const values of columns.values()){
    if(!values.every(bit)){
      measure(values)
      continue
    }
    // A one-cell predicate can be buried in a chain of ORs, XORs, complements
    // or conditional gates. An unused row can never supply such a predicate.
    const ones=values.reduce((a,x)=>a+x,0)
    if(ones===1)isolated.add(values.indexOf(1))
    if(ones===points.length-1)isolated.add(values.indexOf(0))
  }
  for(const input of machine.sources){
    const j=inputs.indexOf(input)
    const values=points.map(v=>v[j])
    columns.set(input,values)
    measure(values)
  }
  // x > y has no explicit x-y row. Include the implicit scale too.
  for(const row of program.rows){
    if(!machine.active.has(row.id)||!tests.has(row.op))continue
    const a=columns.get(row.a),b=columns.get(row.b)
    if(a&&b)measure(a.map((n,i)=>n===null||b[i]===null?null:n-b[i]))
  }
  return {results,cuts,isolated}
}

export function distinctionProblem(w,readings,machines){
  if(machines[0].structure===machines[1].structure)return change
  const points=domain(w)
  const [a,b]=machines.map((m,i)=>inspect(points,readings[i],m))
  const available=points.map((v,i)=>i).filter(i=>!isReserved(w,points[i]))
  for(const {results,isolated} of [a,b]){
    for(const outcome of [0,1]){
      const sites=available.filter(i=>results[i]===outcome)
      if(!sites.length)return 'Each reading must be able to predict both outcomes on exploratory positions. An unknown result cannot stand in for a prediction.'
      if(sites.every(i=>isolated.has(i)))return exception
    }
  }
  const differences=available.filter(i=>bit(a.results[i])&&bit(b.results[i])&&a.results[i]!==b.results[i])
  if(differences.length<2||differences.every(i=>a.isolated.has(i)||b.isolated.has(i)))return exception
  for(const key of a.cuts)if(b.cuts.has(key))return change
  return ''
}
