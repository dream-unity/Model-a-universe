// A spatial drawing is compiled to plain editable marks, not to a table of
// answers. Each component generalises to the entire unmarked dimension.
import {space,beats,legal,same} from './physics.mjs'
import {addRow,compile,inputs} from './model.mjs'
export const extent=i=>i===3?beats:space
export const planes=w=>w.history?['xy','xz','yz','xh','yh','zh']:['xy','xz','yz']
export function indices(plane){
  return [...plane].map(k=>inputs.indexOf(k))
}
export function sheet(w,plane,v){
  if(!planes(w).includes(plane)||!legal(w,v))throw Error('Choose a legal cross section.')
  const [i,j]=indices(plane)
  return extent(j).slice().reverse().flatMap(y=>extent(i).map(x=>{
    const point=v.slice()
    point[i]=x
    point[j]=y
    return point
  }))
}
export function bounds(w,plane,start,end,extra=[]){
  if(!planes(w).includes(plane)||!legal(w,start)||!legal(w,end))throw Error('Mark both corners of your region.')
  const axes=indices(plane)
  const ranges=[]
  for(const i of [...new Set([...axes,...extra])]){
    if(!Number.isInteger(i)||i<0||i>(w.history?3:2))throw Error('This dimension is unavailable.')
    const low=Math.min(start[i],end[i]),high=Math.max(start[i],end[i])
    if(low>extent(i)[0]||high<extent(i).at(-1))ranges.push({axis:i,low,high})
  }
  return ranges
}
export const contains=(ranges,v)=>ranges.every(({low,high,axis})=>v[axis]>=low&&v[axis]<=high)
export function draw(w,source,{plane,start,end,extra=[],name='',joint='replace',outside=false}){
  const p=structuredClone(source)
  const ranges=bounds(w,plane,start,end,extra)
  if(!ranges.length)throw Error('Keep at least one edge inside the field, or limit another direction.')
  const marks=[],prior=p.out
  if(!['replace','and','or','xor'].includes(joint))throw Error('Choose how the marks should meet.')
  const make=(op,a,b='')=>addRow(p,'',op,a,b)
  for(const {axis,low,high} of ranges){
    const id=inputs[axis]
    if(low===high)marks.push(make('=',id,String(low)))
    else{
      if(low>extent(axis)[0])marks.push(make('>=',id,String(low)))
      if(high<extent(axis).at(-1))marks.push(make('<=',id,String(high)))
    }
  }
  let out=marks.reduce((a,b)=>make('and',a,b))
  if(outside)out=make('not',out)
  p.rows.find(t=>t.id===out).name=String(name).trim().slice(0,32)
  if(joint!=='replace'){
    if(!prior)throw Error('Choose an earlier output before combining regions.')
    out=make(joint,prior,out)
  }
  p.out=out
  return p
}
// Each cell shows the current construction and any visible evidence. It
// cannot ask the world for a new outcome or see an assessment key.
export function atlas(w,p,recordings,plane,point){
  const {run}=compile(p,w)
  return sheet(w,plane,point).map(v=>{
    const forecast=run(v).result
    const observed=recordings.find(e=>e.outcome&&same(e.v,v))?.outcome.result??null
    return {v,forecast,observed}
  })
}
