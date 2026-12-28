// Readable author material for the laboratory only. Every rule below also runs
// on its own. Each accompanying construction uses ordinary fieldbook rows.
import {entry} from './design.mjs'
const {abs:A,max:M,min:m,sign:S}=Math
const combine=(op,a)=>a.reduce((l,r)=>'('+op+' '+l+' '+r+')')
const sum=(...a)=>combine('+',a)
const any=(...a)=>combine('or',a)
const all=(...a)=>combine('and',a)
const axes=['x','y','z']
const voices=['x','y','z','h']
const pairings=[['x','y'],['y','z'],['z','x']]
const advanced=a=>'(- '+a+' (sign '+a+'))'
const present=(letters,t)=>combine('or',letters.map(a=>'(= '+a+' '+t+')'))
const matchCount=v=>combine('+',voices.filter(t=>t!==v).map(t=>'(= '+t+' '+v+')'))
const total='(+ x (+ y z))'
const before='(+ (* 2 (+ (* 2 h) x)) y)'
const cross=(a,b)=>'(xor (< '+a+' h) (< '+b+' h))'
const width='(abs z)'
const intervene=(v,old)=>'(or (> '+v+' '+width+') (and (>= '+v+' (neg '+width+')) '+old+'))'
const route=a=>'(+ (gap h '+a+') (gap '+a+' z))'
const direct=a=>'(<= (* (- '+a+' h) (- '+a+' z)) 0)'
const hi=combine('max',voices), lo=combine('min',voices)
// Distances on the five-site ring. A leg longer than two in the line
// description takes the shorter route through the join between 2 and −2.
const drift=(a,b)=>'(- (- '+b+' '+a+') (if (> (gap '+a+' '+b+') 2) (* (+ 2 3) (sign (- '+b+' '+a+')))))'
const crosses=(a,b,c)=>any('(> (- '+a+' '+b+') 2)','(> (- '+b+' '+c+') 2)')

export const perception=[
  entry(3,1,'balance',
    'A tear can belong to two faces at once. Each pair of spans tears out its signed rectangular area. Tears of opposite sign mend one another across faces. The rim is continuous only if no area is left unpaid.',
    'Tears on separate faces cannot cancel. Each rectangular area must vanish on its own.',
    'Use two equal long spans and flip the sign of a short third. Then leave one long span in place and erase the other two together.',
    (x,y,z)=>[x*y+y*z+z*x===0],
    '(zero (+ (* x y) (* z (+ x y))))',
    '(= (sq '+total+') (+ (sq x) (+ (sq y) (sq z))))'),

  entry(3,2,'scale',
    'A vacancy inherits the mismatch of two square shadows. Each step of depth, in either direction, can replace one lost square of shadow. Enough replacement makes an occupant, even if both shadows are empty.',
    'The price of an occupant is just the difference in side lengths.',
    'Preserve a one-step gap while moving both sides away from zero. Then reverse one side while leaving depth alone.',
    (x,y,z)=>[A(x*x-y*y)<=A(z)],
    '(<= (gap (sq x) (sq y)) (abs z))',
    '(<= (* (gap x y) (abs (+ x y))) (abs z))'),

  entry(3,3,'boundary',
    'One body has a signed address given by the first span. Each of the other two spans requests a move from that address. Three bodies appear only when both requests are possible separately and the joint destination falls outside the five addresses.',
    'An impossible joint destination is enough, even if one separate move is already forbidden.',
    'Let two small moves carry a resident past the same wall. Increase just one until it would cross alone. Try the opposite wall from a different address.',
    (x,y,z)=>[A(x+y)<=2&&A(x+z)<=2&&A(x+y+z)>2],
    all('(<= (abs (+ x y)) 2)','(<= (abs (+ x z)) 2)','(> (abs '+total+') 2)'),
    any(all('(> '+total+' 2)','(<= (+ x (max y z)) 2)'),
      all('(< '+total+' -2)','(>= (+ x (min y z)) -2)'))),

  entry(3,4,'direction',
    'The last mark is immediately before the first. Read x, y and depth as three addresses on this five-place ring. Travel by the shorter path to each next address. Only a surplus of forward over backward steps can lift the spire. Stepping from 2 to −2 counts as forward.',
    'The spire rises whenever the final address exceeds the initial address.',
    'Keep the two endpoints fixed. Move the middle address one step to send the last leg across the join. Reverse both legs together. Then choose an arrival at the initial address.',
    (x,y,z)=>{
      const travel=(a,b)=>{
        let left=a,right=a
        for(let step=1;step<=2;step++){
          left=left===-2?2:left-1
          right=right===2?-2:right+1
          if(left===b)return -step
          if(right===b)return step
        }
        return 0
      }
      return [travel(x,y)+travel(y,z)>0]
    },
    '(> (+ '+drift('x','y')+' '+drift('y','z')+') 0)',
    '(> (+ '+crosses('x','y','z')+' (> z x)) '+crosses('z','y','x')+')'),

  entry(3,5,'substitution',
    'A second voice needs exactly one past. Two earlier voices may have spoken in succession, adding their signed counts, or the first voice may have stayed and added one signed copy of itself per unit of the second count. If both accounts give the last voice, the twin is lost.',
    'Any past that can explain the last voice gives it a twin.',
    'Keep the first voice at one and let the other contribute once. Change the first voice so that one extra note and one extra copy no longer agree. Then produce two different twins from one pair of parents.',
    (x,y,z)=>[(x+y===z)!==(x+x*y===z)],
    '(xor (= z (+ x y)) (= z (* x (+ 1 y))))',
    '(and (nz (* y (- x 1))) (zero (* (- (- z x) y) (- (- z x) (* x y)))))'),

  entry(3,6,'neighbourhood',
    'A seam is a strip of unoccupied space with a single step of width. The third reading marks the seam. The nearer of the two lips sets its width. Contact with either lip consumes the strip, even when the other lip is still a step away.',
    'One lip a step away is sufficient to hold a seam.',
    'Leave one lip a step from the seam and put the second directly on it. Then place the lips together a step from the empty mark.',
    (x,y,z)=>[m(A(x-z),A(y-z))===1],
    '(= (min (gap x z) (gap y z)) 1)',
    all('(!= x z)','(!= y z)','(or (<= (sq (- x z)) 1) (<= (sq (- y z)) 1))')),

  entry(3,7,'correspondence',
    'A passage lends two strides. At each stride it offers the first and second signed spans again, even if the traveller already spent one. The passage widens when two choices can land exactly at the depth mark.',
    'Every whole depth between taking the smaller offer twice and taking the larger twice is reachable.',
    'Keep a short advance and a long retreat available. Ask first for two advances, then one of each, then an address strictly between those arrivals.',
    (x,y,z)=>[[x,y].some(a=>[x,y].some(b=>a+b===z))],
    any('(= z (* 2 x))','(= z (+ x y))','(= z (* 2 y))'),
    '(or (= z (+ x y)) (= (gap z (+ x y)) (gap x y)))'),

  entry(3,8,'order',
    'Each unit of the first span exchanges the roles of sender and receiver. A still first span leaves the second reading in charge. A wave needs the current sender strictly above the receiver. Reversing a step still exchanges the roles.',
    'The third reading must exceed the second to send a wave, whatever the first span does.',
    'Freeze the two unequal readings. Use one exchange, two and a backwards exchange. Equalise the readings and repeat.',
    (x,y,z)=>{let a=y,b=z;for(let i=0;i<A(x);i++)[a,b]=[b,a];return [a>b]},
    '(or (and (even x) (> y z)) (and (not (even x)) (< y z)))',
    '(> (* (- y z) (- (* 2 (even x)) 1)) 0)'),

  entry(3,9,'transformation',
    'A pair destroyed by collision leaves one rung behind. Each first-span unit can collide with one oppositely directed second-span unit. The platform rises only when depth names the exact number of rungs, including none.',
    'The number of rungs equals the size of the shorter span, even if both donors move the same way.',
    'Keep the surviving displacement fixed while creating a cancelling pair. Reverse just one donor and move the claim to zero.',
    (x,y,z)=>{let pairs=0;while(x*y<0){x-=S(x);y-=S(y);pairs++}return [pairs===z]},
    '(= z (if (< (* x y) 0) (min (abs x) (abs y))))',
    '(= (* 2 z) (- (+ (abs x) (abs y)) (abs (+ x y))))'),

  entry(3,10,'language',
    'A bud can open only on a truthful last note. The last note claims how many of the three signed counts are positive. The note itself joins the chorus before the claim is checked.',
    'The last note always counts itself once, then adds one for each positive earlier count.',
    'Keep both earlier counts below zero and try silence, then a single positive claim. Let one earlier count turn positive and repeat.',
    (x,y,z)=>[z===[x,y,z].filter(a=>a>0).length],
    '(= z (+ (+ (> x 0) (> y 0)) (> z 0)))',
    '(or (and (<= (max x y) 0) (or (zero z) (= z 1))) (and (= z 2) (xor (> x 0) (> y 0))))'),

  entry(3,11,'partition',
    'Threads at identical signed addresses share one knot already. Every occupied address moves one step toward zero, with zero held still. A knot unwinds only if two previously distinct addresses now coincide.',
    'Any coincidence after the movement unwinds a knot.',
    'Put two threads at the same outer address and silence the third. Slide one thread inward while the original coincidence disappears. Move all three onto one central mark.',
    (x,y,z)=>{const before=[...new Set([x,y,z])];return [new Set(before.map(n=>n-S(n))).size<before.length]},
    any(...pairings.map(([a,b])=>all('(!= '+a+' '+b+')','(= '+advanced(a)+' '+advanced(b)+')'))),
    '(>= '+sum(...['-1','0','1'].map(n=>present(axes,n)))+' 2)'),

  entry(4,1,'history',
    'An unresolved pulse keeps doubling its debt each time a new spatial reading arrives. Add that reading only after the doubling. The coil unwinds if the last reading leaves no debt in either direction.',
    'Twice the first spatial reading must cancel the second. Neither the initial pulse nor the depth changes that balance.',
    'Move a unit of compensation one place later. Double the late payment and try again. With the same three readings, change which way the first pulse leans.',
    (x,y,z,h)=>{let ledger=h;for(const amount of [x,y,z])ledger=2*ledger+amount;return [ledger===0]},
    '(zero (+ (* 2 '+before+') z))',
    '(and (even z) (zero (+ (+ (* (+ 2 2) h) (* 2 x)) (+ y (sign z)))))'),

  entry(4,2,'interference',
    'A bud begins in daylight. Every negative reading changes day to night or night to day. A still reading erases the light permanently. Before any reading takes effect, the pulse cancels every exact copy of itself. The bud opens if the light ends in day.',
    'Ignore the pulse. A positive product of the three spatial readings keeps the bud in daylight, and any silence erases it.',
    'Use a still reading between two retreats. Compare silence with a positive pulse. Then fill the silence and let a negative pulse cancel just one of two unequal retreats.',
    (x,y,z,h)=>{let day=true;for(const a of [x,y,z])if(a!==h){if(!a)return [false];if(a<0)day=!day}return [day]},
    '(> '+combine('*',axes.map(a=>'(+ (= '+a+' h) (if (!= '+a+' h) '+a+'))'))+' 0)',
    all('(or (zero h) (nz (* x (* y z))))','(even '+sum(...axes.map(a=>all('(< '+a+' 0)','(!= '+a+' h)')))+')')),

  entry(4,3,'correspondence',
    'The three readings leave traces of different ages. Depth speaks directly. The middle trace passes through one signed echo of the pulse and the oldest through two, multiplying by the pulse at each passage. The lift appears only when the traces cancel.',
    'Reversing the pulse reverses both older traces.',
    'Compare both pulse directions with a silent middle trace. Let the middle speak. Silence the pulse itself and change the oldest trace.',
    (x,y,z,h)=>[x*h*h+y*h+z===0],
    '(zero (+ (* (+ (* x h) y) h) z))',
    '(or (and (zero h) (zero z)) (and (nz h) (= (+ x z) (neg (* h y)))))'),

  entry(4,4,'boundary',
    'The pulse draws a shore across all three successive marks. A mark exactly at the shore belongs to the high bank. Both crossings are required to release a ripple. The traveller must cross to the other bank and back.',
    'A single crossing during the journey is enough.',
    'Set both ends at the pulse and put the middle a step below it. Move one end down to the middle. Keep the same three marks and move only the shore.',
    (x,y,z,h)=>{const banks=[x,y,z].map(a=>a<h);return [banks[0]!==banks[1]&&banks[1]!==banks[2]]},
    all(cross('x','y'),cross('y','z')),
    '(or (and (< y h) (>= (min x z) h)) (and (>= y h) (< (max x z) h)))'),

  entry(4,5,'threshold',
    'A gate remembers the pulse as wide only when it was positive. First one reading and then the next can force it wide above the size of depth or narrow below the opposite limit. Between the limits, including both edges, it keeps its previous state.',
    'The last reading must exceed the size of depth on its own to leave the gate open.',
    'Hold the last reading inside the quiet band and move the first just across an edge. Let the second force it back. Widen the band until the pulse decides again.',
    (x,y,z,h)=>{let open=h>0;for(const value of [x,y]){if(A(value)>A(z))open=value>0}return [open]},
    intervene('y',intervene('x','(> h 0)')),
    '(> (+ (* 3 (if (> (abs y) (abs z)) (sign y))) (+ (* 2 (if (> (abs x) (abs z)) (sign x))) (> h 0))) 0)'),

  entry(4,6,'neighbourhood',
    'A pulse takes its own address out of existence. Two visitors can join at the depth mark only when both can reach it along a line of surviving integer addresses. A missing arrival point also prevents a meeting.',
    'Only a pulse striking a visitor or the meeting point can prevent contact.',
    'Keep all three positions clear of the pulse. Put the missing address between a visitor and the meeting. Restore contact by moving the gap outside the whole route.',
    (x,y,z,h)=>{for(const from of [x,y])if(m(from,z)<=h&&h<=M(from,z))return [false];return [true]},
    '(or (> (min x (min y z)) h) (< (max x (max y z)) h))',
    '(and (> (* (- x h) (- z h)) 0) (> (* (- y h) (- z h)) 0))'),

  entry(4,7,'partition',
    'Names are consumed in equal pairs. The pulse contributes its own signed name alongside the three marks. A twin appears exactly when every name can be consumed. Four occurrences of one name can pay twice.',
    'One equal pair anywhere in the four names is sufficient.',
    'Start with two different paired names. Change only the pulse to make a lone name. Fuse both pairs into four identical copies.',
    (x,y,z,h)=>{const left=new Set();for(const a of [x,y,z,h]){if(left.has(a))left.delete(a);else left.add(a)}return [!left.size]},
    any(...axes.map((v,i)=>all('(= '+v+' h)','(= '+axes[(i+1)%3]+' '+axes[(i+2)%3]+')'))),
    all(...axes.map(a=>'(not (even '+matchCount(a)+'))'))),

  entry(4,8,'language',
    'A pulse changes what a pair of marks may say together. A negative pulse preserves the smaller name, a positive pulse the larger, and a neutral pulse combines both by addition. An upward spire requires depth to repeat exactly what the pair says.',
    'The two names always add together. The pulse cannot change what depth must repeat.',
    'Hold the two marks at unequal positive values and try each pulse. Collapse both marks to one and ask whether the neutral pulse now agrees with either of the others.',
    (x,y,z,h)=>[z===(h<0?m(x,y):h>0?M(x,y):x+y)],
    any(all('(< h 0)','(= z (min x y))'),all('(> h 0)','(= z (max x y))'),all('(zero h)','(= z (+ x y))')),
    '(= (* 2 z) (+ (* (- 2 (abs h)) (+ x y)) (* h (gap x y))))'),

  entry(4,9,'order',
    'A division may inherit only a strictly growing sequence of gaps. Read the pulse, then the three positions. A turn back can enlarge a gap even as the signed mark shrinks.',
    'Only the first and final gaps matter. A final gap larger than the first should suffice.',
    'Begin with a repeated mark, reverse a short step with a longer one and keep the gaps growing. Shift just the pulse until the first two gaps tie.',
    (x,y,z,h)=>{const gaps=[A(x-h),A(y-x),A(z-y)];return [gaps[0]<gaps[1]&&gaps[1]<gaps[2]]},
    '(and (< (gap x h) (gap y x)) (< (gap y x) (gap z y)))',
    '(> (min (- (sq (- y x)) (sq (- x h))) (- (sq (- z y)) (sq (- y x)))) 0)'),

  entry(4,10,'absence',
    'The pulse can occupy a missing street address. A house fills when the pulse and the three marks together cover four consecutive whole addresses without duplication. The pulse may supply an end or a gap inside the street.',
    'Four different addresses always fill the house.',
    'Put both outer addresses in the street and let the pulse fill an inner gap. Move one outer address to the remaining hole. Then change only the pulse.',
    (x,y,z,h)=>{const sorted=[x,y,z,h].sort((a,b)=>a-b);return [sorted.every((a,i)=>a===sorted[0]+i)]},
    all('(= (- '+hi+' '+lo+') 3)', ...pairings.map(([a,b])=>'(!= '+a+' '+b+')'), ...axes.map(a=>'(!= '+a+' h)')),
    all(...['-1','0','1'].map(n=>present(voices,n)),any(...axes.map(a=>'(= (abs '+a+') 2)')))),

  entry(4,11,'invariance',
    'Two routes form one unbroken rim only if neither leaves a longer history. Both start at the pulse and end at depth. One must visit the first mark, the other the second. The cost is every unit walked, even when walked again.',
    'Both intermediate stops must lie between departure and arrival.',
    'Send both journeys beyond opposite endpoints by equal amounts. Move just one endpoint by changing the pulse. Put both stops inside the direct journey at different places.',
    (x,y,z,h)=>[A(h-x)+A(x-z)===A(h-y)+A(y-z)],
    '(= '+route('x')+' '+route('y')+')',
    any('(= x y)','(= (+ x y) (+ h z))',all(direct('x'),direct('y'))))
]

// Laboratory challengers. Each primary challenger fits the opening without
// reading a future observation. A different, independently testable approach
// for each investigation is included in the author review notes.
export const perceptionRivals=Object.freeze({
  u23:'(zero (+ (abs (* x y)) (+ (abs (* x z)) (abs (* y z)))))',
  u24:'(<= (gap (abs x) (abs y)) (abs z))',
  u25:'(> (abs '+total+') 2)',
  u26:'(> z x)',
  u27:'(or (= z (+ x y)) (= z (* x (+ 1 y))))',
  u28:'(or (= (gap x z) 1) (= (gap y z) 1))',
  u29:all('(<= (* 2 (min x y)) z)','(>= (* 2 (max x y)) z)'),
  u30:'(< y z)',
  u31:'(= z (min (abs x) (abs y)))',
  u32:'(= z (+ 1 (+ (> x 0) (> y 0))))',
  u33:any(...pairings.map(([a,b])=>'(= '+advanced(a)+' '+advanced(b)+')')),
  u34:'(zero (+ (* 2 x) y))',
  u35:'(> (* x (* y z)) 0)',
  u36:'(zero (+ (* h (+ x y)) z))',
  u37:any(cross('x','y'),cross('y','z')),
  u38:'(> y (abs z))',
  u39:all(...axes.map(a=>'(!= '+a+' h)')),
  u40:any(...pairings.map(([a,b])=>'(= '+a+' '+b+')'),present(axes,'h')),
  u41:'(= z (+ x y))',
  u42:'(< (gap x h) (gap z y))',
  u43:all(...pairings.map(([a,b])=>'(!= '+a+' '+b+')'),...axes.map(a=>'(!= '+a+' h)')),
  u44:all(direct('x'),direct('y'))
})
