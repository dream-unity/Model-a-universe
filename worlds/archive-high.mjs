// Rejected development drafts, never released. H1 and H2 are from the
// earlier generated catalogue. H3 is from a subsequent author draft.
export const retiredHigh=[
  {id:'retired-H1',history:true,
    premise:'The path from pulse through the three readings must reverse direction at both interior points with no pauses. The rim holds if the midpoint of the two ends lies strictly between the interior points.',
    rule:(x,y,z,h) => {
      const up = Math.sign(x-h), across = Math.sign(y-x), out = Math.sign(z-y)
      const rest = (h+z)/2
      return [up !== 0 && across === -up && out === up,
        Math.min(x,y)<rest && rest<Math.max(x,y)]
    }},
  {id:'retired-H2',history:true,
    premise:'Read the pulse and three signs in order. Each new sign cancels the last surviving sign if they are opposites. A complete cancellation divides the voice. The rim depends on the first two signs avoiding immediate cancellation.',
    rule:(x,y,z,h) => {
      const trace = []
      for (const v of [h,x,y,z]) {
        if (trace.length && trace.at(-1) === -v) trace.pop()
        else trace.push(v)
      }
      return [trace.length === 0,h !== -x]
    }},
  {id:'retired-H3',history:true,
    premise:'An unoriented written line x,y turns a reply z,h through twice its inclination. A reply closer to horizontal than vertical acquires two new copies. Downward replies open the rim.',
    rule:(x,y,z,h) => {
      let a=z, b=h
      for (let i=0; i<2; i++) {
        const next=x*a-y*b
        b=y*a+x*b
        a=next
      }
      return [Math.abs(a)>Math.abs(b),b>=0]
    }}
]
