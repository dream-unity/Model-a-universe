// Historical comparisons only. These candidates never enter the play queue.
const {sign:S}=Math
export const retiredPerception=[
  {id:'retired-P2',history:false,
    premise:'The first mark states the direction from depth to the second mark. Rejected because giving the first mark a sign based on parity exactly reproduces the role exchange in u30.',
    rule:(x,y,z)=>[S(x)===S(y-z)]},
  {id:'retired-P1',history:true,
    premise:'The pulse spends every spatial reading exactly equal to its own signed value. Even two matching readings are both spent. The bud opens if the remaining signed sum is positive.',
    rule:(x,y,z,h)=>[[x,y,z].filter(n=>n!==h).reduce((a,b)=>a+b,0)>0]}
]
