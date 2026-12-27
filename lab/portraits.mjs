// Review material only. Derive extents, colours, component counts and
// distinguishing cuts from the actual scene instead of a second catalog.
import {makeMaterial,outcomes} from '../src/materials.mjs'
import {dialProfile} from '../src/scene.mjs'
import {duration,impact,sealAt} from '../src/signal.mjs'
import {simulate} from '../src/physics.mjs'

const inks={
  rose:'rose and apricot',leaf:'leaf green and pale lemon',dusk:'lavender and pale blue',
  sea:'turquoise and marine blue',sunrise:'salmon and citrus',jade:'jade and mint',
  ice:'lilac and glacier blue',gold:'copper and pale gold',aqua:'teal and nacre',
  opal:'burnt orange and amber'
}
const cuts=[
  'three gently twisting lobes','four pinched corners','a fivefold neck and belly',
  'four helical ribs','broad facets with shallow fluting','a rolling double spiral',
  'six narrow raised ribs','three steep winding bands','an off-centre shoulder',
  'seven rounded ridges'
]
const threads=[
  'evenly spaced threads','fluted bands cut by paired waves',
  'four scallops in each winding','diagonal fans','a dense equatorial belt',
  'S-shaped meridians','six fine crests along a thread','alternating broad and fine bands',
  'one deep curling fold','four close folds crossing groups of fine ridges'
]
const cases=[
  'a rounded braid','pointed scallops','asymmetric pinches','a split crest',
  'flat teeth with rounded corners','a broad backward curl','a serrated ripple',
  'swept crests','narrow and widely spaced peaks','a countertwisted hem'
]

// Bounding boxes of the sampled resting surfaces at ordinary detail.
// Exclude halos, reference axes and the independent screen-space rim.
function extent(parts,end) {
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
  for(const p of parts){
    for(let i=0;i<p.a.length;i++){
      const axis=i%3, x=p.a[i]+end*p.delta[i]
      lo[axis]=Math.min(lo[axis],x)
      hi[axis]=Math.max(hi[axis],x)
    }
  }
  return hi.map((x,i)=>(x-lo[i]).toFixed(2)).join(' × ')
}
function direction(family,form,count) {
  const cut=cuts[form]
  switch(family){
    case 0:return [
      'A single shell surrounds the origin. Three resting centres occupy a tilted triangle.',
      'A round mass with '+cut+' gives way to three smaller contours with space between.',
      'The first body contracts as two buds form and the three move apart.']
    case 1:return [
      count+' sails grow from a common low foot, each facing a different azimuth.',
      'A closed bud widens into a crown with '+count+' bent tips.',
      'The sails pivot outward while the foot rises toward the centre.']
    case 2:return [
      'Two bowls face one another on an oblique line through the origin.',
      'The bowls share a cut with '+cut+'. A gap closes between their opposing lips.',
      'Both halves travel inward until their matching boundary curves meet.']
    case 3:return [
      'A bent torus frames a clear opening and a possible interior shell.',
      'The frame has '+cut+'. A second contour can occupy its centre.',
      'The outer band holds its course while a volume grows inside it.']
    case 4:return [
      'A platform below the centre carries a shell above '+(count-2)+' telescoping filaments.',
      'A low seat and a body with '+cut+' gain open space between them.',
      'The supports extend under a rising shell. The lower platform stays fixed.']
    case 5:return [
      'A plume at the centre has room to spread sideways and in depth.',
      'A sinuous loop with '+cut+' acquires a second full-sized loop.',
      'The first plume moves to one side while a second opens on the other.']
    case 6:return [
      count+' broken arches encircle an empty axis, with lights at the join sites.',
      'A broken chain closes into one ring with '+cut+'.',
      'Each arch extends at both ends until its neighbours meet it.']
    case 7:return [
      'A square-cut ruled membrane rests across an inclined plane.',
      'A level sheet acquires '+(form%2?'concentric ripples.':'curved lateral ridges.'),
      'Surface height changes across the sheet while the underlying footprint stays fixed.']
    case 8:return [
      count+' tapering fins converge on one light at the tip of a spire.',
      'A point below the broad foot comes to stand above it.',
      'The spire turns through a transverse position, carrying the tip through depth.']
    case 9:return [
      'Two opposed lengths of fabric share a central spindle.',
      'A tall wrap opens into '+(1+form%4)+' lateral wave'+(form%4?'s.':'.'),
      'The windings straighten sideways and reveal two crossing hems.']
    case 10:return [
      'Two lips bound one narrow upright throat.',
      'The thin shaft becomes a wide hollow with '+cut+'.',
      'The wall and both lips dilate together, keeping their heights.']
  }
}

export function portrait(w){
  const {kind,sense,shield,history}=w
  const listener=sense==='sound', combined=sense==='combined'
  const sight=!listener&&!combined
  const family=kind%11, form=Math.floor(kind/11)%10
  const {parts,lights}=makeMaterial(kind,1)
  const [layout,shape,change]=direction(family,form,parts.length)
  const [first,second]=outcomes(kind)
  const event=w.opening&&simulate(w,w.opening)
  const dial=dialProfile(kind)
  const visible=combined?parts.filter(p=>p.a.some(Boolean)):parts
  const colour=Array.from(new Set(visible.map(p=>inks[p.colour]))).join(', ')
  const cores=lights.some(l=>l.radius>0||sight&&l.end>0)
  const loom=family===7?threads[0]:threads[form]
  const signal='One click means '+first.toLowerCase()+', two mean '+second.toLowerCase()+'.'
  const texture=(kind*7)%11
  const timbre=' Contact texture '+(texture+1)+' of 11 in order from dark and long to bright and short.'
  const dialShape=cases[dial.form]+' repeated '+dial.repeats+' times'
  const spans='The sampled body spans about '+extent(parts,0)+' lattice steps along X, Y and Z at rest.'
  const fullScale=spans+' After the change it spans about '+extent(parts,1)+'.'
  const rim=shield?' A separate rim has an open gap or a continuous edge.':''
  const timing='The transformation centres on '+Math.round(impact*100)+'% of the '+duration+' ms event.'
  const touch='Drag or use arrow keys to orbit. '
  const rest=[
    'One closed shell with '+cuts[form],parts.length+' upright sails in a bud',
    'Two separated bowls with '+cuts[form],'A bent ring with a clear centre',
    'A seated shell with '+cuts[form],'A curved loop with '+cuts[form],
    parts.length+' separated arches','A level inclined sheet',
    'A downward spire of '+parts.length+' fins','Two swathes wound around a spindle',
    'An upright throat with a narrow waist'
  ][family]+'.'
  return {
    firstEvent:event?
      (sight?'The opening settles into the '+(event.result?second:first).toLowerCase()+' state.':
        'The opening response has '+(event.result?'two contacts.':'one contact.'))
      +(shield?(sight?' The rim is '+(event.guard?'sealed.':'open.'):' The rim group has '+(event.guard?'two contacts.':'one contact.')):'')
      :'The opening is assigned during review.',
    composition:listener?'A fixed engraved case surrounds a bearing dial with a single moving pointer.'
      :'The probe occupies a cube with five sites along each axis. '+(combined?'The visible body stays at the origin.':layout+rim),
    scale:listener?'The case reaches up to 41.5% of the short viewport dimension from the centre.'
      :combined?spans:fullScale,
    silhouette:listener?'The outer case has '+dialShape+'.':combined?rest:shape,
    palette:listener?'A '+inks[dial.colour]+' collar surrounds pale green bearings on dark petrol.'
      :'Body threads use '+colour+'. The instrument has pale green axes and an ivory and amber marker.',
    light:listener?'A steady glow behind the listening mark and a pearl on the compass.'
      :'Dim rear threads behind a shaded centre. '+(cores?'Small luminous cores mark the material. ':'The surface catches the light along raised threads. ')
        +(sight?'A soft pulse precedes the change.':'Illumination stays steady throughout the signal.'),
    materials:listener?'A translucent engraved collar with '+dialShape+'. The inner compass is independent of the case.'
      :'Translucent layered wire surfaces with '+loom+'. The section view fades the surface.',
    motion:sight?change+' '+timing+(shield?' The rim settles at '+Math.round(sealAt*100)+'%.':'')
      :listener?'Only bearing marks respond to the viewer. The sound causes no visible motion.'
      :'The body remains in its first pose while the signal sounds. Orbiting changes the viewing direction.',
    projection:sight?'Inspect the live body in each principal view.':'Only the projection test shows both physical states. '+layout+' '+shape+' '+change+' '+fullScale,
    silence:sight?(w.level===7?'The witness can sound after the visual event. Otherwise the scene is silent.':'No ambient or outcome sound.')
      :'No background music or ambient sound. After the final contact the instrument is silent until another action.',
    sound:sight?(w.level===7?'The independent witness has one or three contacts.'+timbre:'The visible event carries the result.')
      :(combined?'One signed preparation precedes the event. ':'Hear X, Y, Z'+(history?' and H':'')+' in order before the event. ')
        +'Signed groups use one more contact than the magnitude. Negative groups are rough and close together. '+signal
        +(shield?' The last group gives one contact for an open rim or two for a sealed rim.':'')
        +(w.level===7?' A later witness has one or three contacts.':'')+timbre,
    evidence:sight?'Compare '+first.toLowerCase()+' with '+second.toLowerCase()+'. Inspect the outline at rest.'+rim
      :combined?'Combine the visible three-dimensional placement with the audible preparation and response.'
      :'Read signed positions and the final response by ear. The bearing dial carries no state or outcome.',
    touch:touch+(listener?'Step each axis and listen to its group. Tapping the dial cannot place a probe.'
      :'Tap the nearest site on the selected plane. The coordinate controls can move the held axis.')
      +(history?' A separate control changes '+(w.level===7?'the measurement.':'the earlier pulse.'):''),
    quality:listener?'Maximum quality uses 17 engraved tracks. Reduced detail uses eight. The bearing marks stay in place.'
      :'Maximum quality samples approximately 1.55 times the ordinary thread density in each direction. Reduced detail uses about 0.72 times the density, omits membrane tint and preserves the probe and axes.',
    verification:'See docs/scene.md for rendering measurements, their limits and instructions to rerun test/scene-browser.mjs.',
    accessibility:'Direct views, axis buttons, stepping and slower replay support inspection without dragging. '
      +(sight?'Reduced motion preserves the final pose. High contrast and labels supplement the silhouette.'
        :'An equivalent raw trace preserves the inputs and contact counts without requiring pitch or colour discrimination.')
  }
}
