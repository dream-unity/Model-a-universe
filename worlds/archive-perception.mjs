// Historical comparisons only. These candidates never enter the play queue.
export const retiredPerception=[
  {id:'retired-P1',history:true,
    premise:'The pulse spends every spatial reading exactly equal to its own signed value. Even two matching readings are both spent. The bud opens if the remaining signed sum is positive.',
    rule:(x,y,z,h)=>[[x,y,z].filter(n=>n!==h).reduce((a,b)=>a+b,0)>0]}
]
