// Rejected drafts and superseded local review editions. Never draw as fresh.
// Keep their behavioural tests for later candidate screening.
export const archive=[
  {id:'retired-B8',history:false,premise:'Exactly one reversed instruction. A binary sign cut translates this to counting one absent direction, retired-B1.',
    rule:(x,y,z)=>[[x,y,z].filter(n=>n<0).length===1]},
  {id:'retired-B7',premise:'A trail must return to its first boundary only on its final stride. Rejected because a transformed open interval covers all twelve positive cases and the rising-gap rule nearly predicts the same outcomes.',history:false,
    rule:(x,y,z)=>[x*(x+y)>0&&x*(x+y+z)<=0]},
  {id:'retired-B6',premise:'Two or more positive lenders lift the frame. Rejected because recoding positive readings as one and all others as minus one recovers the pooled future law. Counting lenders also repeated the single-reversal idea.',history:false,
    rule:(x,y,z)=>[[x,y,z].filter(v=>v>0).length>=2]},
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
