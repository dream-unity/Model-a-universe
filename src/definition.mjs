// Convert a mark on an observation to ordinary, editable steps. No access
// to the simulator, withheld cases, reference construction or submission.
import {addRow,inputs,compile} from './model.mjs'
export const relations=[
  ['=','is equal to'],['!=','differs from'],['<','is below'],['>','is above'],
  ['<=','is at most'],['>=','is at least'],['size','has the same magnitude as'],['opposite','is the negative of']
]
export function define(w,source,record,{axis,op,reference,event,name,join='replace'}){
  const available=inputs.slice(0,w.history?4:3)
  if(!record?.outcome||!available.includes(axis)||!relations.some(([id])=>id===op)||
    !(reference==='fixed'||available.includes(reference)&&reference!==axis)||
    ![0,1].includes(event)||!['replace','and','or','xor'].includes(join))throw Error('Finish the comparison first.')
  const p=structuredClone(source)
  const right=reference==='fixed'?String(record.v[available.indexOf(axis)]):reference
  const row=(op,a,b='')=>addRow(p,'',op,a,b)
  const test=op==='size'?row('=',row('abs',axis),row('abs',right)):
    op==='opposite'?row('=',axis,row('neg',right)):row(op,axis,right)
  const meaning=event?test:row('not',test)
  p.rows.at(-1).name=name.trim().slice(0,32)
  p.out=p.out&&join!=='replace'?row(join,p.out,meaning):meaning
  return p
}
export function onRecordings(w,p,events){
  const {run}=compile(p,w)
  return events.filter(e=>e.outcome).map(e=>{
    const prediction=run(e.v).result
    return {prediction,observed:e.outcome.result,match:prediction==null?null:prediction===e.outcome.result}
  })
}
