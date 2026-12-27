// Each line of a world book contains a law, implemented independently of
// the two no-code constructions. Level and ordinal are not mathematical inputs.
export const moves=['absence','direction','correspondence','partition','threshold','balance','neighbourhood','order','interference','boundary','scale','transformation','persistence','language','history','substitution','invariance']
export const entry=(level,slot,demand,premise,temptation,experiment,rule,model,alternative,seal,alternativeSeal)=>{
  const n=(level-1)*11+slot
  const id='u'+String(n).padStart(2,'0')
  if(!moves.includes(demand))throw Error('Unknown creative demand '+demand)
  const kind=11*(level-1)+((slot-1)*[1,5,8,3,9,4,2,7,10,6][level-1]+(level-1)*3)%11
  const sense=level===4?'combined': slot%5===0?'sound':level>=5&&slot%3===0?'combined':'sight'
  const version=level===10||['u01','u05','u07','u08','u14','u21','u26'].includes(id)?2:1
  return {id,kind,level,version,demand,premise,temptation,experiment,rule,model,alternative,seal,alternativeSeal,
    history:level>=4, shield:level===8||level===10,sense}
}
