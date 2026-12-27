// Rejected internal drafts. None was ever a released or a playable item.
// Keep their behavioural tests for later candidate screening.
export const archive=[
  {id:'retired-B4',premise:'Each opposite pair of strides disappears. Parity was too useful for the indivisible-bundle law.',history:false,
    rule:(x,y,z)=>[(Math.abs(x)+Math.abs(y)+Math.abs(z))%2===1]},
  {id:'retired-B5',premise:'Two distinct magnitudes permit division. The shell of total length three overlaps it too often.',history:false,
    rule:(x,y,z)=>[new Set([Math.abs(x),Math.abs(y),Math.abs(z)]).size===2]},
  {id:'retired-B1',premise:'Exactly one empty direction releases the double. Too close to the missing-span test.',history:false,
    rule:(x,y,z)=>[[x,y,z].filter(t=>t===0).length===1]},
  {id:'retired-B2',premise:'Find any two visitors with mean h. Reuses the same test as the unique pair.',history:true,
    rule:(x,y,z,h)=>[[x+y,y+z,z+x].includes(2*h)]},
  {id:'retired-B3',premise:'Erase different-source pairs until one stride survives. On the chosen domain the rule collapses to parity.',history:true,
    rule:(x,y,z,h)=>{const a=[x,y,z,h].map(Math.abs),n=a.reduce((p,q)=>p+q);return [n%2===1&&2*Math.max(...a)<=n+1]}}
]
