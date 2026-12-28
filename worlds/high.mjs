import {entry} from './design.mjs'

// Expanded below into ordinary editor rows. These helpers generate expressions
// only. Every rule in the book can run separately from its two constructions.
const reduce = (op,list) => list.reduce((a,b) => '('+op+' '+a+' '+b+')')
const sum = (...list) => reduce('+',list)
const any = (...list) => reduce('or',list)
const all = (...list) => reduce('and',list)
const hi = (...list) => reduce('max',list)
const lo = (...list) => reduce('min',list)
const mag = v => '(abs '+v+')'
const spans = ['x','y','z']

// Each author construction supplies a second way to expose a hidden constraint.
const small = lo(...spans), large = hi(...spans)
const middle = '(- '+sum(...spans)+' (+ '+small+' '+large+'))'
const fits = (v,t) => '(<= (gap '+v+' '+t+') 1)'
const leases = ['xyz','xzy','yxz','yzx','zxy','zyx'].map(([a,b,c]) =>
  all(fits(a,'(- h 1)'),fits(b,'h'),fits(c,'(+ h 1)')))
const ray = ['(- x h)','(+ y h)','z']
const divisible = n => all(...ray.map(v => '(zero (rem '+v+' '+n+'))'))
const includes = n => any(...ray.map(v => '(= '+mag(v)+' '+n+')'))
const ages = ['x','y','(- z h)']
const margins = ['0','h','(+ h x)','(+ h (+ x y))','(+ h (+ x (+ y z)))']
const birthSum = '(abs (+ x h))', product = '(* y z)'
const discriminant = '(- (sq (+ x h)) (* (+ 2 2) '+product+'))'
const allowsGap = n => all('(= '+discriminant+' (sq '+n+'))','(<= (+ '+birthSum+' '+n+') (+ 2 2))')
// Subtract the cost at zero and divide every price by two without affecting ties.
const leastCost = n => '(* '+n+' (- (* 2 '+n+') (+ (+ x y) (+ z h))))'
const preference = ['-2','-1','0','1','2'].map(leastCost)
const relay = t => '(sign (+ (* z (sign (+ (* x '+t+') y))) h))'
const repeat = t => relay(relay(t))
const leg = v => '(min 2 (max -2 '+v+'))'
const first = leg('(+ h x)')
const spills = (pair,v) => all('(> '+mag(pair)+' 2)','(< (* '+pair+' '+v+') 0)')

// Separate views of linked arrivals and protected responses.
const strength = '(+ 2 h)'
const cost = sum('(sq x)','(sq y)','(sq z)')
const excessClaim = '(> '+hi(...spans.map(mag))+' '+strength+')'
const projected = v => '(- (sq '+strength+') (sq '+v+'))'
const residual = '(- (* '+strength+' z) (* x y))'
const fitAt = t => '(+ (* '+t+' (+ (* x '+t+') y)) z)'
const slope = '(+ (* 2 (* x h)) y)'
const endpoints = [fitAt('(- h 1)'),fitAt('(+ h 1)')]
const drift = (a,b,c) => sum(a,'(sign (- '+b+' '+a+'))','(sign (- '+c+' '+a+'))')
const crosses = (a,b,c,d) =>
  '(< (* (- '+a+' '+b+') (- '+drift(a,c,d)+' '+drift(b,c,d)+')) 0)'
const pressure = (n,a,b) => '(max 0 (- 1 (sign (* (- '+n+' '+a+') (- '+n+' '+b+')))))'
const overtakes = (a,b,c,d) =>
  all('(!= '+a+' '+b+')','(> '+sum(pressure(c,a,b),pressure(d,a,b))+' (gap '+a+' '+b+'))')
const rotating = '(+ (sq (- h y)) (sq (- x z)))'
const alternating = '(sq (- (+ h y) (+ x z)))'
const still = '(sq (+ (+ h y) (+ x z)))'
const echoProduct = '(* (+ h y) (+ x z))'
const sweep = t => '(* (+ x '+t+') (* (+ y '+t+') (+ z '+t+')))'
const forward = sweep('(+ h 1)'), backward = sweep('(- h 1)')
const bottleneck = (a,b,c) => hi(lo('x',a),lo(b,c))
const cut = (a,b,c) => any('(> (min x '+a+') (max '+b+' '+c+'))','(< (max x '+a+') (min '+b+' '+c+'))')
const word = (...letters) => '(>= '+sum(...letters)+' 0)'
const left = word('h','x'), right = word('y','z')
const bothPairs = all(left,right)
const straddle = all(word('h'),word('x','y'),word('z'))
const parsings = [
  all(word('h'),word('x'),word('y'),word('z')),
  all(left,word('y'),word('z')),
  straddle,
  all(word('h'),word('x'),right),
  bothPairs
]
const walks = spans.map(v => '(gap '+v+' h)')
const totalSteps = sum(...walks)
const count = test => sum(...walks.map(test))
const ones = count(v => '(not (even '+v+'))')
const twos = count(v => '(>= '+v+' 2)')
const threes = count(v => '(= '+v+' 3)')
const impulse = '(+ x (+ (* 2 y) (* 3 z)))'
const amount = '(+ (+ h x) (+ y z))'
const secondMoment = '(+ x (+ (* (sq 2) y) (* (sq 3) z)))'
const c = n => '(- 1 (abs '+n+'))'
const s = n => '(if (not (even '+n+')) '+n+')'
const mult = (...list) => reduce('*',list)
const claim = (a,b) => sum(mult(c('y'),a),mult(s('y'),s('x'),b))
const initialReturn = '(- '+mult(c('z'),claim(c('h'),'h'))+' '+mult(s('z'),c('x'),'h')+')'
const sentry = sum(mult(s('z'),claim('(neg h)',c('h'))),mult(c('z'),c('x'),c('h')))

export const high = [
  entry(9,1,'correspondence',
    'Each of three visible spans must borrow a different instant. The pulse owns three consecutive instants centred on itself. A span may age or grow younger by at most one step to claim an instant. A complete borrowing lets the body divide.',
    'If each span has at least one possible instant, all three can appear.',
    'Give two spans only the same possible instant. Release one by moving it a step. Then exchange the spans while shifting all instants and claims together.',
    (x,y,z,h) => {
      const can = (v,t) => Math.abs(v-t) <= 1
      for (const a of [-1,0,1]) for (const b of [-1,0,1]) {
        if (a !== b && can(x,h+a) && can(y,h+b) && can(z,h-a-b)) return [true]
      }
      return [false]
    },
    all(fits(small,'(- h 1)'),fits(middle,'h'),fits(large,'(+ h 1)')),
    any(...leases)),

  entry(9,2,'history',
    'A trace leaves one descendant of its own and makes a signed copy of every ancestor for each unit of its reach. Starting from nothing, read the pulse and then the three spans. A trace may divide only if reading the entire chain backwards leaves the same population.',
    'The starting pulse and the last span need only agree for the population to survive reversal. Unequal ends should always fail.',
    'Keep equal nonzero ends and exchange one interior ancestor. Then find agreement with unequal ends by letting a negative reach erase a generation.',
    (x,y,z,h) => {
      const sequence = [h,x,y,z]
      const grow = (n,v) => 1+n*v
      return [sequence.reduce(grow,0) === sequence.reduceRight(grow,0)]
    },
    '(= (* z (+ 1 (* y (+ 1 x)))) (* h (+ 1 (* x (+ 1 y)))))',
    '(= (* (- z h) (+ 1 (* x y))) (- (* h x) (* z y)))'),

  entry(9,3,'invariance',
    'A journey owns both endpoints only if no other lattice site lies strictly between them. The pulse sets the departure at (h, −h, 0). Any intervening site inherits the passage, so a stationary visitor and a journey with an heir both fail to divide.',
    'Every direct journey must change at least one coordinate by exactly one step.',
    'Stretch a passage through an intermediate site and displace only its endpoint sideways. Then compare a two-step stride with a three-step stride along a fresh diagonal.',
    (x,y,z,h) => {
      const route = [x-h,y+h,z]
      const extent = Math.max(...route.map(Math.abs))
      if (!extent) return [false]
      for (let step=1; step<extent; step++) {
        if (route.every(r => (r*step)%extent === 0)) return [false]
      }
      return [true]
    },
    '(not '+any(divisible(2),divisible(3))+')',
    any(includes(1),all(includes(2),includes(3)))),

  entry(9,4,'neighbourhood',
    'A name covers a reach and its immediate neighbours. The last reach first sheds the signed preparation. A single identity must agree about every pair. If a middle witness claims both outsiders as itself while they reject one another, the identity fractures.',
    'Any pair more than one step apart forces a fracture.',
    'Keep the outsiders two steps apart and move the middle witness onto one of them. Then let the preparation create a new middle witness without moving a span.',
    (x,y,z,h) => {
      const v = [x,y,z-h]
      const linked = (i,j) => Math.abs(v[i]-v[j]) <= 1
      return [v.some((_,i) => {
        const a=(i+1)%3, b=(i+2)%3
        return linked(a,i) && linked(i,b) && !linked(a,b)
      })]
    },
    '(= 2 '+sum(fits('x','y'),fits('x','(- z h)'),fits('y','(- z h)'))+')',
    all('(= (gap '+hi(...ages)+' '+lo(...ages)+') 2)','(!= x y)','(!= x (- z h))','(!= y (- z h))')),

  entry(9,5,'language',
    'Two distinct lost voices must once have occupied integer positions between −2 and 2. Their combined position survives as the first reading plus the pulse. Their product survives as the other two readings multiplied. The voices return only if both traces can belong to that same pair.',
    'Two distinct real-valued ancestors can always return.',
    'Keep the sum and make the product require two real ancestors at noninteger positions. Find another pair with a whole-number ancestor outside the audible range. Trade the two sources of the product.',
    (x,y,z,h) => {
      for (let a=-2; a<=2; a++) for (let b=a+1; b<=2; b++) {
        if (a+b === x+h && a*b === y*z) return [true]
      }
      return [false]
    },
    any(all('(<= '+birthSum+' 1)','(= '+product+' (- '+birthSum+' 1))'),
      '(= '+product+' (* 2 (- '+birthSum+' 2)))'),
    any(...['1','2','3','(+ 2 2)'].map(allowsGap))),

  entry(9,6,'persistence',
    'A path can bring its beginning into existence. The pulse and then the three signed steps must fit a vessel that holds zero to two units throughout. The vessel appears if at least one initial fill of zero, one or two supports the entire path.',
    'Only the net change needs to fit in the vessel.',
    'Reorder two opposite steps while preserving the net change. Next force the only viable beginning to be full, then empty, while the path visits the same range.',
    (x,y,z,h) => {
      for (let fill=0; fill<=2; fill++) {
        let stored=fill
        if ([h,x,y,z].every(n => {
          stored += n
          return stored >= 0 && stored <= 2
        })) return [true]
      }
      return [false]
    },
    '(<= (gap '+hi(...margins)+' '+lo(...margins)+') 2)',
    '(<= '+hi(...['(+ h x)','(+ x y)','(+ y z)','(+ h (+ x y))','(+ x (+ y z))','(+ h (+ x (+ y z)))'].map(mag))+' 2)'),

  entry(9,7,'balance',
    'Only equally good homes can coexist. Each integer home pays the sum of its four squared disagreements with the three spans and the pulse. A single cheapest home keeps the body whole. A tie between cheapest homes allows division.',
    'Every average that falls between two legal homes forces a tie.',
    'Move one interior reading without changing either extreme. Find equal costs at two neighbouring homes. Shift the entire disagreement to another neighbouring pair.',
    (x,y,z,h) => {
      const costs = [-2,-1,0,1,2].map(site =>
        [x,y,z,h].reduce((total,v) => total+(v-site)**2,0))
      return [costs.filter(n => n === Math.min(...costs)).length > 1]
    },
    '(= (rem (+ (+ x y) (+ z h)) (+ 2 2)) 2)',
    any(...preference.slice(1).map((cost,i) => '(= '+cost+' '+preference[i]+')'))),

  entry(9,8,'transformation',
    'A possible past starts as a left, still or right motion. The first span multiplies it, the second adds its own motion and only direction survives. The third span and the pulse repeat that operation. Run the two-stage relay forever. More than one recurrent motion lets the remote body divide.',
    'Different responses to left and right after one relay should guarantee two permanent motions.',
    'Find a relay that still distinguishes its inputs once but forgets them on the second pass. Then build a relay that swaps left and right forever with a still middle.',
    (x,y,z,h) => {
      const alive = new Set()
      for (const origin of [-1,0,1]) {
        let v = origin
        const trail = []
        while (!trail.includes(v)) {
          trail.push(v)
          v = Math.sign(z*Math.sign(x*v+y)+h)
        }
        for (const t of trail.slice(trail.indexOf(v))) alive.add(t)
      }
      return [alive.size > 1]
    },
    '(!= '+repeat('-1')+' '+repeat('1')+')',
    '(> '+sum(...['-1','0','1'].map(t => '(= '+repeat(t)+' '+t+')'))+' 1)'),

  entry(9,9,'absence',
    'A cause is a span whose removal would extinguish a successful event. Success needs a signed total strictly beyond the pulse. Exactly one such cause may claim the distant form. A team can exceed the pulse and still leave no owner.',
    'When the signed total exceeds the pulse, a uniquely highest span should always own the distant form.',
    'Increase two supporting spans until the leader is dispensable. Next make two spans indispensable together while keeping the same amount of surplus.',
    (x,y,z,h) => {
      const v = [x,y,z]
      const total = v.reduce((a,b) => a+b,0)
      const owners = v.filter(k => total-k <= h)
      return [total > h && owners.length === 1]
    },
    all('(> (+ x (+ y z)) h)','(= 1 '+sum('(<= (+ x y) h)','(<= (+ y z) h)','(<= (+ z x) h)')+')'),
    all('(> (- (+ x (+ y z)) h) 0)','(>= '+large+' (- (+ x (+ y z)) h))',
      '(< '+middle+' (- (+ x (+ y z)) h))')),

  entry(9,10,'scale',
    'Two voices leave a pair of signed readings each, first x and y, then z and the pulse. One lost direction must cancel both pairs simultaneously, with at least one audible mark before cancellation. Only then can a third voice emerge.',
    'Two voices of the same total loudness must have a common cancelling direction.',
    'Hold loudness and reverse only one component of a pair. Make one voice silent and then both. Compare a reversed pair at twice the scale.',
    (x,y,z,h) => {
      if (!(x || y || z || h)) return [false]
      for (let a=-2; a<=2; a++) for (let b=-2; b<=2; b++) {
        if ((a || b) && a*x+b*y === 0 && a*z+b*h === 0) return [true]
      }
      return [false]
    },
    all(any('x','y','z','h'),'(= (* x h) (* y z))'),
    all('(> (+ (+ (sq x) (sq y)) (+ (sq z) (sq h))) 0)',
      '(= (sq (+ (* x z) (* y h))) (* (+ (sq x) (sq y)) (+ (sq z) (sq h))))')),

  entry(9,11,'order',
    'An event may forget surplus beyond either edge of the two-step scale each time two traces fuse. First bind the pulse to the first span. The remaining three traces can then join in either grouping. A difference between the two final readings tears the form apart.',
    'After binding the pulse to the first span, any clipping on either possible next addition should guarantee division.',
    'Overrun an edge and keep travelling outwards. Reverse the last step to expose the missing surplus. Then create the loss in the other grouping.',
    (x,y,z,h) => {
      const join = (a,b) => Math.max(-2,Math.min(2,a+b))
      const first = join(h,x)
      return [join(join(first,y),z) !== join(first,join(y,z))]
    },
    '(!= '+leg('(+ '+leg('(+ '+first+' y)')+' z)')+' '+leg('(+ '+first+' '+leg('(+ y z)')+')')+')',
    any(spills('(+ '+first+' y)','z'),spills('(+ y z)',first))),

  entry(10,2,'interference',
    'Three directions share one squared strength, two plus the pulse. Each reading reports how much two directions agree, using their dot product. The first and second readings pair the first direction with each of the others. Depth joins those others. An impossible report acquires a body of its own. The rim holds when subtracting the shared first direction leaves nonnegative agreement between the others.',
    'The report is impossible exactly when the three squared claims total more than the squared strength.',
    'Reverse one sign while keeping every magnitude. Try a report in which two directions must coincide, then change only their claims about the third.',
    (x,y,z,h) => {
      const r = 2+h
      const openX = r*r-x*x, openY = r*r-y*y, mutual = r*z-x*y
      const possible = openX >= 0 && openY >= 0 && mutual*mutual <= openX*openY
      return [!possible,mutual>=0]
    },
    any(excessClaim,'(> (* '+strength+' '+cost+') (+ (* '+strength+' (sq '+strength+')) (* 2 (* x (* y z)))))'),
    any('(< '+projected('x')+' 0)','(< '+projected('y')+' 0)',
      '(> (sq '+residual+') (* '+projected('x')+' '+projected('y')+'))'),
    '(>= (* '+strength+' z) (* x y))',
    '(>= (* (sq 2) (* '+strength+' z)) (- (sq (+ x y)) (sq (- x y))))'),

  entry(10,3,'boundary',
    'At every instant t from one beat before the pulse to one beat after it, the first span contributes its value times t squared, the second its value times t, and depth a constant. An uninterrupted nonnegative sum permits division. The rim holds when the last value reaches or exceeds the first.',
    'Three nonnegative readings at the beginning, pulse and end guarantee a safe interval.',
    'Make both adjacent beats exactly zero and look for an intervening loss. Lift the constant floor. Then reflect time, keeping the same floor while swapping the two ends.',
    (x,y,z,h) => {
      const at = t => x*t*t+y*t+z
      const left=at(h-1), right=at(h+1)
      const vertex = x ? -y/(2*x) : h
      const local = Math.abs(vertex-h) <= 1 ? at(vertex) : at(h)
      return [Math.min(left,right,local) >= 0,right >= left]
    },
    all(...endpoints.map(t => '(>= '+t+' 0)'),
      any('(>= '+mag(slope)+' (* 2 x))','(>= (* (+ 2 2) (* x z)) (sq y))')),
    any(all('(<= x 0)','(>= (+ '+fitAt('h')+' x) '+mag(slope)+')'),
      all('(> x 0)','(>= (+ (* (+ 2 2) (* x '+fitAt('h')+')) (sq (max 0 (- '+mag(slope)+' (* 2 x))))) (sq '+slope+'))')),
    '(>= '+endpoints[1]+' '+endpoints[0]+')',
    '(>= '+slope+' 0)'),

  entry(10,4,'transformation',
    'The pulse and the three reaches form a cycle. Every unequal neighbouring pair passes one unit from the larger to the smaller at the same instant. Even a one-unit advantage must cross. The pulse and the second span must reverse their strict order to divide. The other two spans must avoid a strict reversal to keep the rim.',
    'The pulse exchanges with the first span while the last two spans exchange. Only then do the remaining two transfers happen.',
    'Change a neighbour from outside a pair to strictly inside it. Compare a tie with a narrow lead. Arrange enough transfer to reverse one pair without reversing its neighbours.',
    (x,y,z,h) => {
      const source = [h,x,y,z], next = [...source]
      for (let i=0; i<4; i++) {
        const j=(i+1)%4, amount=Math.sign(source[i]-source[j])
        next[i]-=amount
        next[j]+=amount
      }
      return [(h-y)*(next[0]-next[2])<0,(x-z)*(next[1]-next[3])>=0]
    },
    crosses('h','y','x','z'),
    overtakes('h','y','x','z'),
    '(not '+crosses('x','z','h','y')+')',
    '(not '+overtakes('x','z','h','y')+')'),

  entry(10,5,'order',
    'Four signed sounds compete to decide which moments can be one. The pulse speaks first. In one account every sound points the same way, in another each reverses direction, in a third each turns a quarter-circle. The turning account may divide the voice only if its combined reach beats both others. The rim needs the reversing account to beat the still one.',
    'Beating the still voice alone lets the rotating voice divide.',
    'Keep the sum fixed while exchanging the second and third beats. Then reverse just the two even-numbered beats and inspect which of the winning voice and its rim changes.',
    (x,y,z,h) => {
      const notes = [h,x,y,z]
      const power = pattern => {
        let horizontal=0, vertical=0
        for (let i=0; i<4; i++) {
          const [a,b] = pattern[i%pattern.length]
          horizontal += a*notes[i]
          vertical += b*notes[i]
        }
        return horizontal*horizontal+vertical*vertical
      }
      const merged=power([[1,0]])
      const reversed=power([[1,0],[-1,0]])
      const turning=power([[1,0],[0,1],[-1,0],[0,-1]])
      return [turning>Math.max(merged,reversed),reversed>merged]
    },
    '(> '+rotating+' (max '+alternating+' '+still+'))',
    '(> (* -2 (+ (* h y) (* x z))) (abs '+echoProduct+'))',
    '(> '+alternating+' '+still+')',
    '(< '+echoProduct+' 0)'),

  entry(10,6,'scale',
    'A place occupies a signed volume, the product of the three reaches after the same instant has been added to each. Division needs the volume after the pulse to exceed the volume before it. The seal needs the second change in volume to equal or exceed the first change.',
    'Any increase from one beat before the pulse to the pulse itself should guarantee division.',
    'Keep the pulse volume at zero while changing both adjacent volumes. Invert all reaches and the pulse together. Determine which of the two observations survives.',
    (x,y,z,h) => {
      const volume = t => (x+t)*(y+t)*(z+t)
      const v = volume(h)
      const earlier = v-volume(h-1), later = volume(h+1)-v
      return [earlier+later>0,later>=earlier]
    },
    '(> '+forward+' '+backward+')',
    '(>= (+ (* (+ x h) (+ y h)) (* (+ z h) (+ (+ x h) (+ y h)))) 0)',
    '(>= (+ '+forward+' '+backward+') (* 2 '+sweep('h')+'))',
    '(>= (+ (+ x y) (+ z (* 3 h))) 0)'),

  entry(10,7,'correspondence',
    'A pair inherits its lesser claim. A pair of pairs inherits the greater of those legacies. The body divides if pairing the first span with the second gives a different inheritance from pairing it with depth. The rim belongs to the third pairing, where the first span and pulse must inherit at least as much as the other pair.',
    'Only the pair containing the first span determines whether the two arrangements disagree.',
    'Leave all four claims in place as a collection and exchange their owners. Force a tie across the middle ranks. Break it while the third pairing retains its claim.',
    (x,y,z,h) => {
      const p = Math.max(Math.min(x,y),Math.min(z,h))
      const q = Math.max(Math.min(x,z),Math.min(y,h))
      return [p !== q,Math.min(x,h)>=Math.min(y,z)]
    },
    '(!= '+bottleneck('y','z','h')+' '+bottleneck('z','y','h')+')',
    any(cut('y','z','h'),cut('z','y','h')),
    '(>= (min x h) (min y z))',
    any(all('(>= x y)','(>= h y)'),all('(>= x z)','(>= h z)'))),

  entry(10,8,'language',
    'A distant listener exists only when a message has exactly one reading. Read the pulse and then all three spans, in order. A word uses one or two consecutive marks whose sum is nonnegative. Each complete division into words gives a different reading. A listener makes the body divide. Any complete reading with a break between the two middle marks tears the rim, even if the listener never appears.',
    'A single possible reading is enough to call the listener, even if other readings exist.',
    'Hold the total at zero. Move an opposite pair together, then strand its negative mark where neither neighbour can carry it. Replace the opposite pair with two zeroes and see whether more possible readings help.',
    (x,y,z,h) => {
      const marks = [h,x,y,z]
      let readings=0, broken=false
      function hear(start,cut) {
        if (start === marks.length) {
          readings++
          if (cut) broken=true
          return
        }
        let amount=0
        for (let i=start; i<Math.min(start+2,marks.length); i++) {
          amount += marks[i]
          if (amount>=0) hear(i+1,cut || i===1)
        }
      }
      hear(0,false)
      return [readings===1,!broken]
    },
    '(= 1 '+sum(...parsings)+')',
    any(all(straddle,'(not '+bothPairs+')'),
      all(bothPairs,'(< (min h x) 0)','(< (min y z) 0)','(not '+straddle+')')),
    '(not '+bothPairs+')',
    '(< (+ (+ h x) (+ y z)) (gap (+ h x) (+ y z)))'),

  entry(10,9,'direction',
    'The pulse fixes the beginning at the same signed coordinate on all three axes. Every shortest lattice path to the visitor is a separate participant, including the empty path. At the destination, paths cancel in pairs. A survivor divides the body. The rim independently groups the original paths in threes and needs a remainder to hold.',
    'All paths cancel as soon as the journey uses three directions. Any journey using fewer directions has a survivor.',
    'Change two parallel steps into two perpendicular steps without changing route length. Add a step in the shorter direction, then compare a journey with the same endpoint displacement after translating the departure.',
    (x,y,z,h) => {
      const counts = [x,y,z].map(v => Math.abs(v-h))
      const factorial = n => {
        let ways=1
        for (let i=2; i<=n; i++) ways*=i
        return ways
      }
      const orderings = factorial(counts.reduce((a,b) => a+b,0))
      const routes = orderings/counts.reduce((n,c) => n*factorial(c),1)
      return [routes%2 !== 0,routes%3 !== 0]
    },
    all('(<= '+ones+' 1)','(<= '+twos+' 1)'),
    any('(<= '+count(v => '(nz '+v+')')+' 1)',
      all('(= '+totalSteps+' 3)','(= '+hi(...walks)+' 2)')),
    all('(< '+count(v => '(rem '+v+' 3)')+' 3)','(< '+threes+' 3)'),
    any('(< '+totalSteps+' 3)',all('(>= '+threes+' 1)','(< '+totalSteps+' (+ 3 3))'),
      all('(>= '+threes+' 2)','(< '+totalSteps+' (sq 3))'))),

  entry(10,10,'history',
    'The pulse and three sounds contribute signed amounts at times zero through three. A single echo must reproduce both their total and their time-weighted total. A unique echo outside the entire phrase makes a new voice. The rim separately asks whether one real instant can reproduce the total weighted by squared times.',
    'The time-weighted sum itself is the instant of the returning echo.',
    'Reverse every contribution, then keep the same signed total and move a cancellation to the last beat. Compare a phrase whose total vanishes but whose weighted contribution remains.',
    (x,y,z,h) => {
      const amounts = [h,x,y,z]
      const total = amounts.reduce((a,b) => a+b,0)
      const moment = degree => amounts.reduce((sum,value,i) => sum+value*i**degree,0)
      const first = moment(1), second = moment(2)
      if (total === 0) return [false,second === 0]
      const instant = first/total
      return [instant < 0 || instant > 3,second/total >= 0]
    },
    all('(nz '+amount+')','(< (* '+impulse+' (- (* 3 '+amount+') '+impulse+')) 0)'),
    all('(nz '+amount+')','(> (abs (+ (* 3 (- z h)) (- y x))) (* 3 (abs '+amount+')))'),
    any('(zero '+secondMoment+')','(> (* '+amount+' '+secondMoment+') 0)'),
    any('(zero '+secondMoment+')','(= (sign '+amount+') (sign '+secondMoment+'))')),

  entry(10,11,'persistence',
    'Three seats carry two independent claims, initially positive at the first and second seat respectively. A forward exchange passes a claim to the second seat of a pair and reverses the one returning to the first. Reverse exchanges undo this. The pulse, then the three spans, exchange seats 12, 23, 31, 12 in order. A positive return of the first claim causes division. The second seat must avoid a negative return of its own claim to seal the rim.',
    'The first claim need only reach its original seat, even with its sign reversed. Exchanging twice should count as a return.',
    'Repeat one exchange twice without moving a third seat. Restore the first claim while sending the second away. Then return the second with its sign reversed.',
    (x,y,z,h) => {
      const seats = [1,2,0]
      const move = (a,b,t) => {
        const direction = Math.sign(t)
        for (let i=0; i<Math.abs(t); i++) {
          const first=seats[a], second=seats[b]
          seats[a]=-direction*second
          seats[b]=direction*first
        }
      }
      move(0,1,h)
      move(1,2,x)
      move(2,0,y)
      move(0,1,z)
      return [seats[0]===1,seats[1]!==-2]
    },
    '(> '+initialReturn+' 0)',
    any(all('(zero h)','(even y)','(= (abs y) (abs z))'),
      all('(not (even x))','(not (even y))','(> '+mult('h','x','y',c('z'))+' 0)'),
      all('(even x)','(not (even z))','(< '+mult('h','z',c('x'))+' 0)')),
    '(>= '+sentry+' 0)',
    any(all('(nz h)','(<= '+mult('h',c('y'),s('z'))+' 0)'),
      all('(zero h)','(even x)','(>= '+mult(c('x'),c('z'))+' 0)'),
      all('(zero h)','(not (even x))','(>= '+mult('x',s('y'),s('z'))+' 0)')))
]

// Incomplete accounts to challenge the models above. Each is a separate
// prediction a player can make from the same four readings, before seeing the
// test. No simulator calls or outcome lookups are available to the expressions.
const exchange = (u,v) => '(+ '+u+' (sign (- '+v+' '+u+')))'
const firstRoundH = exchange('h','x'), firstRoundX = exchange('x','h')
const firstRoundY = exchange('y','z'), firstRoundZ = exchange('z','y')
const secondRoundH = exchange(firstRoundH,firstRoundZ)
const secondRoundY = exchange(firstRoundY,firstRoundX)
export const highRivals = Object.freeze({
  u89: all(...spans.map(v => '(<= (gap '+v+' h) 2)')),
  u90: '(= z h)',
  u91: includes(1),
  u92: '(>= (gap '+hi(...ages)+' '+lo(...ages)+') 2)',
  u93: '(> '+discriminant+' 0)',
  u94: '(<= (abs (+ h (+ x (+ y z)))) 2)',
  u95: '(nz (rem (+ h (+ x (+ y z))) (+ 2 2)))',
  u96: '(!= '+relay('-1')+' '+relay('1')+')',
  u97: all('(> (+ x (+ y z)) h)','(> '+large+' '+middle+')'),
  u98: '(= (+ (sq x) (sq y)) (+ (sq z) (sq h)))',
  u99: any('(> (abs (+ '+first+' y)) 2)','(> (abs (+ y z)) 2)'),
  u100: '(> (max (gap x h) (abs (+ y h))) (abs z))',
  u101: '(> '+cost+' (sq '+strength+'))',
  u102: all(...[...endpoints,fitAt('h')].map(v => '(>= '+v+' 0)')),
  u103: '(< (* (- h y) (- '+secondRoundH+' '+secondRoundY+')) 0)',
  u104: '(> '+rotating+' '+still+')',
  u105: '(> '+sweep('h')+' '+backward+')',
  u106: '(!= (min x y) (min x z))',
  u107: any(bothPairs,straddle),
  u108: '(zero '+lo(...walks)+')',
  u109: any('(< '+impulse+' 0)','(> '+impulse+' 3)'),
  u110: '(nz '+initialReturn+')'
})
