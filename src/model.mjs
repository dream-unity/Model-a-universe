// A closed, total language over the observations, never over trial or test IDs.
// Both the editor and the headless verifier evaluate these same nodes.
const yes = x => Number(Boolean(x))
export const operators = Object.freeze({
  'take':['Use',1,a=>a], 'abs':['Size |a|',1,Math.abs], 'neg':['Opposite −a',1,a=>-a],
  'sign':['Direction',1,Math.sign], 'sq':['Square',1,a=>a*a],
  'not':['Not',1,a=>yes(!a)], 'zero':['Is zero',1,a=>yes(a===0)],
  'nz':['Is present',1,a=>yes(a!==0)], 'even':['Even',1,a=>yes(a%2===0)],
  '+':['Add',2,(a,b)=>a+b], '-':['Subtract',2,(a,b)=>a-b],
  '*':['Multiply',2,(a,b)=>a*b], 'rem':['Remainder',2,(a,b)=>b===0?null:Math.abs(a)%Math.abs(b)],
  'min':['Smaller',2,Math.min], 'max':['Larger',2,Math.max], 'gap':['Distance apart',2,(a,b)=>Math.abs(a-b)],
  '=':['Equal',2,(a,b)=>yes(a===b)], '!=':['Different',2,(a,b)=>yes(a!==b)],
  '>':['Greater',2,(a,b)=>yes(a>b)], '<':['Less',2,(a,b)=>yes(a<b)],
  '>=':['At least',2,(a,b)=>yes(a>=b)], '<=':['At most',2,(a,b)=>yes(a<=b)],
  'and':['Both',2,(a,b)=>yes(a&&b)], 'or':['Either or both',2,(a,b)=>yes(a||b)],
  'xor':['Exactly one',2,(a,b)=>yes(Boolean(a)!==Boolean(b))],
  'if':['Keep if true',2,(a,b)=>a?b:0]
})
export const signs={take:'↳',abs:'| |',neg:'−',sign:'sgn',sq:'²',not:'¬',zero:'= 0',nz:'≠ 0',even:'even','+':'+','-':'−','*':'×',rem:'mod',min:'min',max:'max',gap:'Δ','=':'=', '!=':'≠','>':'>','<':'<','>=':'≥','<=':'≤',and:'∧',or:'∨',xor:'⊻',if:'if'}
export const constants=['0','1','2','3','-1','-2']
export const inputs=['x','y','z','h']
export const blank=()=>({rows:[],out:'',guard:''})
const isValue=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e9
const okBit = n => n===0||n===1
const commutative=new Set(['+','*','min','max','gap','=','!=','and','or','xor'])
export const isId = id=> typeof id==='string' && /^@[0-9]{1,4}$/.test(id)
export const nextId=p=>'@'+(1+Math.max(0,...p.rows.map(r=>Number(r.id.slice(1)))))
export function addRow(p,name,op='',a='',b=''){
  if(p.rows.length>=56) throw RangeError('This model has reached 56 steps.')
  const id=nextId(p)
  p.rows.push({id,name:String(name).slice(0,32),op,a,b})
  return id
}
// References survive a reordering. A circular or unfilled branch stays unknown.
// No external callbacks, dynamic code, property paths or simulator access.
export function compile(p,{history=true,shield=false}={}){
  if(!p || !Array.isArray(p.rows) || p.rows.length>56) throw TypeError('Invalid construction')
  const nodes=new Map(), tips=new Map(), leaves=new Map()
  const available=history?inputs:inputs.slice(0,3)
  available.forEach((k,i)=>leaves.set(k,{key:k,read:v=>v[i],sources:[k]}))
  for(const key of constants) leaves.set(key,{key,read:()=>+key,sources:[]})
  for(const row of p.rows){
    if(!isId(row.id)||nodes.has(row.id)||typeof row.name!=='string'||row.name.length>32) throw TypeError('Invalid mark')
    nodes.set(row.id,row)
  }
  const path=new Set(), order=[]
  function visit(id){
    if(leaves.has(id))return leaves.get(id)
    if(tips.has(id))return tips.get(id)
    const row=nodes.get(id)
    if(!row||path.has(id)||!Object.hasOwn(operators,row.op)||typeof row.op!=='string')return null
    path.add(id)
    const [label,n,fn]=operators[row.op],args=(n===1?[row.a]:[row.a,row.b]).map(visit)
    path.delete(id)
    if(args.some(a=>!a)){tips.set(id,null);return null}
    const sources=[...new Set(args.flatMap(a=>a.sources))]
    const i=order.length
    const step={key:id, op:row.op,args,fn,sources,label,read:(_,temp)=>temp[i]}
    order.push(step)
    tips.set(id,step)
    return step
  }
  const end=visit(p.out),gate=shield?visit(p.guard):null
  const active=new Set(order.map(node=>node.key))
  for(const id of nodes.keys())visit(id)
  // Bounded DAG fingerprints avoid exponential expansion of repeated subexpressions.
  function signature(root,abstract=false){
    const names=new Map(),parts=[]
    function encode(t){
      if(!t)return '?'
      if(!t.op)return abstract&&constants.includes(t.key)?'#':t.key
      if(t.op==='take')return encode(t.args[0])
      if(names.has(t))return names.get(t)
      let children=t.args.map(encode)
      if(commutative.has(t.op))children.sort()
      const term=t.op+'('+children.join(',')+')'
      let id=parts.indexOf(term)
      if(id<0)id=parts.push(term)-1
      const key='$'+id
      names.set(t,key)
      return key
    }
    return [encode(root),...parts].join('|')
  }
  function run(v,inspect=false){
    if(!Array.isArray(v)||v.length>4||!v.every(isValue))throw TypeError('Invalid inputs')
    const temp=[],trace={}
    for(const t of order){
      const a=t.args[0].read(v,temp),b=t.args[1]?.read(v,temp)
      const result=isValue(a)&&(t.args.length===1||isValue(b))?t.fn(a,b):null
      temp.push(isValue(result)?result===0?0:result:null)
      if(inspect)trace[t.key]=temp.at(-1)
    }
    const bit=t=>{const n=t?.read(v,temp);return okBit(n)?n:null}
    if(inspect)for(const id of nodes.keys())if(!tips.get(id))trace[id]=null
    return {result:bit(end),guard:bit(gate),...(inspect?{trace}:{})}
  }
  return {run,active,structure:signature(end,true),signature:signature(end),sources:end?.sources||[],valid:!!end&&(!shield||!!gate),order:order.map(t=>t.key),named:[...active].some(id=>nodes.get(id).name.trim())}
}
export function combine(a,b) {
  const p=structuredClone(a),ids=new Map()
  for(const row of b.rows)ids.set(row.id,addRow(p,row.name,row.op,row.a,row.b))
  for(const row of p.rows.slice(a.rows.length)){
    row.a=ids.get(row.a)??row.a
    row.b=ids.get(row.b)??row.b
  }
  p.other=ids.get(b.out)??b.out
  return p
}
export function describe(p,id){
  const row=p.rows.find(item=>item.id===id)
  return row?.name.trim()|| (row?'Mark '+id.slice(1):id||'…')
}
