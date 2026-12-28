// Author notes and ordinary editor constructions. The functions in each
// entry compute the physical law independently of the editor expressions.
import { entry } from './design.mjs'

// A unique invitation can also be found by marking each permitted address.
const invited = [
  '(and (zero h) (<= (abs z) (abs y)))',
  '(and (and (>= h 0) (nz x)) (<= (gap z 1) (abs y)))',
  '(and (and (>= h 0) (= (abs x) 2)) (<= (gap z 2) (abs y)))',
  '(and (and (<= h 0) (nz x)) (<= (gap z -1) (abs y)))',
  '(and (and (<= h 0) (= (abs x) 2)) (<= (gap z -2) (abs y)))'
]
const total = terms => terms.reduce((sum, t) => '(+ ' + sum + ' ' + t + ')')
const winner = (a, b, c) =>
  '(or (> '+a+' 0) (and (zero '+a+') (or (> '+b+' 0) (and (zero '+b+') (> '+c+' 0)))))'
const rank = (a, b, c) => '(+ (* 3 (+ (* 3 '+a+') '+b+')) '+c+')'

// These expanded expressions contain only the same operations available
// on the player's blank surface. Reused subexpressions share one named row.
const join = (op, terms) => terms.reduce((a, b) => '(' + op + ' ' + a + ' ' + b + ')')
const all = (...tests) => join('and', tests)
const any = (...tests) => join('or', tests)
const faces = ['x','y','z']
const inner = total(faces.map(v => '(sign '+v+')'))
const outward = total(faces.map(v => '(> '+v+' 0)'))
const inward = total(faces.map(v => '(< '+v+' 0)'))
const outerPlus = total([...faces.map(v => '(= '+v+' 2)'), '(> h 0)'])
const outerMinus = total([...faces.map(v => '(= '+v+' -2)'), '(< h 0)'])
const nearest = s => '(* (sign '+s+') (>= (abs '+s+') 2))'
const firstRead = '(+ x y)', secondRead = '(+ z h)', pooled = '(+ '+firstRead+' '+secondRead+')'
const step1 = '(+ h x)', step2 = '(+ '+step1+' y)', step3 = '(+ '+step2+' z)'
const comparisons = ['(abs (+ x z))', '(abs (- x z))', '(abs (+ y h))', '(abs (- y h))']
const collisions = comparisons.flatMap((a, i) => comparisons.slice(0, i).map(b => '(= '+a+' '+b+')'))
const newNames = comparisons.slice(1).map((a, i) => all(...comparisons.slice(0, i + 1).map(b => '(!= '+a+' '+b+')')))
const fill = (a, b) => '(+ (if (< '+a+' 3) '+a+') (abs '+b+'))'
const cup1 = '(+ (+ 1 h) (abs x))', cup2 = fill(cup1, 'y'), cup3 = fill(cup2, 'z')
const partial2 = '(+ '+cup1+' (abs y))', partial3 = '(+ '+partial2+' (abs z))'
const after = '(+ (abs y) (abs z))'
const left = '(+ (* x z) y)', right = '(+ (* y z) x)'
const centre = '(- (* (+ x y) (+ z 1)) (* 2 h))', spread = '(abs (* (- x y) (- z 1)))'
const straight = '(- (* x z) (* y h))', bend = '(+ (* x h) (* y z))'
const dayA = '(+ 1 (abs x))', dayB = '(+ 1 (abs y))', stop = '(+ 2 (gap z h))'
const longer = '(max '+dayA+' '+dayB+')', shorter = '(min '+dayA+' '+dayB+')'
const comes = (n, gap) => '(zero (rem '+n+' '+gap+'))'
// Before beat six, a meeting at both two and three implies a meeting at
// one. With that case excluded, two can recur at four while three cannot.
const meet = n => all(comes(n, dayA), comes(n, dayB))
const home = '(+ (+ (sq x) (sq y)) (sq z))', twin = '(+ (+ (sq x) (sq y)) (sq (- (* 2 h) z)))'
const average = '(+ (+ (sq x) (sq y)) (+ (sq (- z h)) (sq h)))', deviation = '(* (* 2 h) (- z h))'
const fuse = (s, t) => '(+ (max 0 (max '+s+' '+t+')) (min 0 (min '+s+' '+t+')))'
const excess = (s, t) => '(- (+ '+s+' '+t+') (min (max '+s+' '+t+') (max 0 (min '+s+' '+t+'))))'
const voice1 = fuse('h', 'x'), voice2 = fuse(voice1, 'y'), voice3 = fuse(voice2, 'z')
const remnant1 = excess('h', 'x'), remnant2 = excess(remnant1, 'y'), remnant3 = excess(remnant2, 'z')
const conflicts = s => total(['x','y','z','h'].flatMap((v,i,list) =>
  list.slice(i+1).filter(w => v === s || w === s).map(w => '(> '+v+' '+w+')')))

export const interactions = [
  entry(7, 1, 'boundary',
    'A future exists only while its traveller can still leave. From the first address the traveller must jump one more than the depth magnitude, stay within the marked sites and avoid the second address. A survey spends the right to depart in its own direction.',
    'Measuring merely hides one departure route. The future itself should remain intact.',
    'Place the visitor beside a wall and consume its only route. Independently block one of two routes with the second address and take away the other by measuring.',
    (x, y, z, h) => {
      for (const direction of [-1, 1]) {
        if (direction === h) continue
        const address = x + direction * (1 + Math.abs(z))
        if (Math.abs(address) <= 2 && address !== y) return [true]
      }
      return [false]
    },
    '(or (and (>= h 0) (and (>= (- x (+ 1 (abs z))) -2) (!= (- x (+ 1 (abs z))) y))) ' +
    '(and (<= h 0) (and (<= (+ x (+ 1 (abs z))) 2) (!= (+ x (+ 1 (abs z))) y))))',
    '(> (+ (and (> (+ x 2) (abs z)) (>= h 0)) (and (> (- 2 x) (abs z)) (<= h 0))) ' +
    '(and (= (gap x y) (+ 1 (abs z))) (!= (sign (- y x)) h)))'),

  entry(7, 2, 'partition',
    'Exactly two witnesses facing the same direction make a body. A third dissolves it. A survey adds its own witness in its direction even after the surveyor leaves. Still witnesses face neither way. The event needs a body on exactly one side.',
    'Any nonzero sum of the three signed reaches and the survey gives a body to the stronger side.',
    'Lengthen one witness without turning it. Add a fourth to a group of two against one, first to the minority and then to the majority.',
    (x, y, z, h) => {
      const faces = [x, y, z, h]
      const positive = faces.filter(t => t > 0).length
      const negative = faces.filter(t => t < 0).length
      return [(positive === 2) !== (negative === 2)]
    },
    '(xor (= (+ (+ (> x 0) (> y 0)) (+ (> z 0) (> h 0))) 2) (= (+ (+ (< x 0) (< y 0)) (+ (< z 0) (< h 0))) 2))',
    '(or (and (= (+ (+ (nz x) (nz y)) (+ (nz z) (nz h))) 2) (= (abs (+ (+ (sign x) (sign y)) (+ (sign z) (sign h)))) 2)) ' +
    '(and (= (+ (+ (nz x) (nz y)) (+ (nz z) (nz h))) 3) (= (abs (+ (+ (sign x) (sign y)) (+ (sign z) (sign h)))) 1)))'),

  entry(7, 3, 'order',
    'Begin with the signed depth count. A negative survey adds one ancestor before the first span multiplies that count. Add the second span. A positive survey adds one ancestor now. A future is released exactly when nothing remains.',
    'Both readings add one descendant at the end.',
    'Suppress reproduction and compare the two tools. Then give each ancestor a negative lineage and test whether the earlier instrument reverses its influence.',
    (x, y, z, h) => {
      let family = z
      if (h < 0) family++
      family *= x
      family += y
      if (h > 0) family++
      return [family === 0]
    },
    '(zero (+ (* x (+ z (< h 0))) (+ y (> h 0))))',
    '(or (and (> h 0) (= (+ (* x z) y) -1)) (and (<= h 0) (= (+ (* x z) y) (* x h))))'),

  entry(7, 4, 'scale',
    'Separate sites can share a present if the whole gap can be made of complete local days. A day begins with one beat and gains another for every depth step away from the survey. Measuring replaces the origin of time.',
    'Only a separation of exactly one day creates a shared present.',
    'Hide several complete days between sites. Then displace the survey without moving the sites and restore the old day by moving depth with it.',
    (x, y, z, h) => {
      const day = 1 + Math.abs(z - h)
      for (let reach = day; reach <= Math.abs(x - y); reach += day) {
        if (reach === Math.abs(x - y)) return [true]
      }
      return [false]
    },
    '(and (nz (gap x y)) (zero (rem (gap x y) (+ 1 (gap z h)))))',
    '(and (!= x y) (or (= z h) (or (= (gap x y) (+ 1 (gap z h))) (and (= (gap z h) 1) (= (gap x y) (+ 2 2))))))'),

  entry(7, 5, 'absence',
    'A voice needs exactly one seat on the five-site line. The first span sets the invitation radius around zero and the second around depth, both measured by length. Both invitations must reach the seat. A survey allows only seats strictly on its own side. Removing possibilities can create a voice.',
    'Any common seat suffices, and listening can only weaken a voice.',
    'Give two silent visitors a shared stretch of seats. Listen from the side with just one candidate. Then isolate a single central seat and try both sides.',
    (x, y, z, h) => {
      let count = 0
      for (let i = -2; i <= 2; i++) {
        if (h && Math.sign(i) !== h) continue
        if (Math.abs(i) <= Math.abs(x) && Math.abs(i - z) <= Math.abs(y)) count++
      }
      return [count === 1]
    },
    '(= (max (max (neg (abs x)) (- z (abs y))) (- (* 3 (> h 0)) 2)) (min (min (abs x) (+ z (abs y))) (- 2 (* 3 (< h 0)))))',
    '(= ' + total(invited) + ' 1)'),

  entry(7, 6, 'history',
    'A return keeps a place alive after the traveller has gone. A survey moves the departure by one signed step. The spans are then crossed in order. Landing at the origin after being away fixes a return forever, even if the journey continues.',
    'The final displacement determines whether anyone came home.',
    'Record a return with a final departure still to come. Replace it with a jump across zero. Reverse the initial survey while keeping the final displacement fixed by compensating later.',
    (x, y, z, h) => {
      let position = h, departed = h !== 0
      for (const step of [x, y, z]) {
        position += step
        if (departed && position === 0) return [true]
        if (position) departed = true
      }
      return [false]
    },
    '(or (and x (zero (+ h x))) (or (and y (zero (+ (+ h x) y))) (and z (zero (+ (+ (+ h x) y) z)))))',
    '(or (and (nz h) (= x (neg h))) (or (and (or h x) (= (+ x y) (neg h))) (and (or (or h x) y) (= (+ (+ x y) z) (neg h)))))'),

  entry(7, 7, 'transformation',
    'The signed area of two spans must exceed the square of depth to divide. A survey adds the signed survey value times the second span to the first, and subtracts that value times the first span from the second. Both transfers use the untouched pair.',
    'The second inheritance uses the first span after it has already changed.',
    'Give the two spans equal size and inspect the untouched witness after surveying. Mirror just one span. Compare a different-sized pair under both senses of exchange.',
    (x, y, z, h) => [(x + h * y) * (y - h * x) > z * z],
    '(> (* (+ x (* h y)) (- y (* h x))) (sq z))',
    '(or (and (zero h) (> (* x y) (sq z))) (> (* h (- (sq y) (sq x))) (sq z)))'),

  entry(7, 8, 'interference',
    'A returning claim can divide only if it comes back as its opposite. Each consecutive pair of spans in a closed circuit reverses the claim when its sum is negative. The survey leaves its signed mark on the closing pair alone.',
    'A single negative joint is enough, regardless of any others.',
    'Build a circuit with two reversals and compare it with three. Move one unit of debt onto the closing joint. Leave the total unchanged and try each survey.',
    (x, y, z, h) => {
      let claim = 1
      for (const joint of [x + y, y + z, z + x + h]) {
        if (joint < 0) claim = -claim
      }
      return [claim === -1]
    },
    '(xor (< (+ x y) 0) (xor (< (+ y z) 0) (< (+ (+ z x) h) 0)))',
    '(not (even (+ (+ (< x (neg y)) (< y (neg z))) (< z (- (neg x) h)))))'),

  entry(7, 9, 'persistence',
    'Only a direction that survives in both layers owns a body. Each span contributes one signed claim to every layer it reaches. Opposites cancel within a layer. A survey leaves one extra claim in the outer layer alone.',
    'A nonzero signed total after the survey is enough to keep a body alive.',
    'Exchange two short claims for one long claim without changing their sum. Leave a lone inner claim and survey in each direction. Finally reverse both layers together.',
    (x, y, z, h) => {
      const layers = [0, h]
      for (const span of [x, y, z]) {
        for (let i = 0; i < Math.abs(span); i++) layers[i] += Math.sign(span)
      }
      return [layers[0] * layers[1] > 0]
    },
    '(> (* '+inner+' (- (+ (+ x y) (+ z h)) '+inner+')) 0)',
    any(all('(> '+outward+' '+inward+')', '(> '+outerPlus+' '+outerMinus+')'),
        all('(< '+outward+' '+inward+')', '(< '+outerPlus+' '+outerMinus+')'))),

  entry(7, 10, 'substitution',
    'The three span lengths give three bundles of beats. A negative survey breaks the first bundle into individual beats and a positive survey breaks the second. The two listeners need equal, nonempty shares. Any unbroken bundle must go to one listener intact.',
    'Any positive even supply can always be shared.',
    'Try three equal bundles of size two. Compare a lone first bundle with a lone last bundle of the same size. Listen for the change after the measuring tool is gone.',
    (x, y, z, h) => {
      const packets = []
      for (const [size, tag] of [[Math.abs(x), -1], [Math.abs(y), 1], [Math.abs(z), 2]]) {
        if (tag === h) packets.push(...Array(size).fill(1))
        else if (size) packets.push(size)
      }
      if (!packets.length) return [false]
      for (let mask = 0; mask < 2 ** packets.length; mask++) {
        let balance = 0
        packets.forEach((p, i) => { balance += (mask & (1 << i)) ? p : -p })
        if (!balance) return [true]
      }
      return [false]
    },
    '(and (nz (+ (+ (abs x) (abs y)) (abs z))) (and (even (+ (+ (abs x) (abs y)) (abs z))) ' +
    '(or (= (* 2 (max (max (abs x) (abs y)) (abs z))) (+ (+ (abs x) (abs y)) (abs z))) (= (+ (if (< h 0) (abs x)) (if (> h 0) (abs y))) 2))))',
    '(or (and (or x (or y z)) (or (= (+ (abs x) (abs y)) (abs z)) (= (gap (abs x) (abs y)) (abs z)))) ' +
    '(and (even (+ x (+ y z))) (or (and (= h -1) (= (sq x) (+ 2 2))) (and (= h 1) (= (sq y) (+ 2 2))))))'),

  entry(7, 11, 'direction',
    'A future belongs to the first direction that speaks. Empty directions pass their right along a cycle. A positive first claim creates the future. The survey leaves the starting right with the previous or next direction.',
    'The most positive claim must outweigh the most negative. Add the highest and lowest signed readings and ask whether the sum is positive.',
    'Give the smallest positive claim the first opportunity. Silence it and pass the right through two absent claims. Change the survey without moving the loudest voice.',
    (x, y, z, h) => {
      const voices = [x, y, z]
      for (let i = 0; i < 3; i++) {
        const choice = voices[(i + h + 3) % 3]
        if (choice) return [choice > 0]
      }
      return [false]
    },
    '(or (and (zero h) '+winner('x','y','z')+') (or (and (< h 0) '+winner('z','x','y')+') (and (> h 0) '+winner('y','z','x')+')))',
    '(> (+ (if (zero h) '+rank('x','y','z')+') (+ (if (< h 0) '+rank('z','x','y')+') (if (> h 0) '+rank('y','z','x')+'))) 0)'),

  entry(8, 1, 'language',
    'The first two spans speak as a pair. Depth speaks with the earlier pulse. Each report names the nearest whole group of three. If hearing both reports together changes the count, the unspoken difference acquires a body. Opposing nonzero reports open the rim.',
    'Round each pair to its nearest whole group of three. Any nonzero sum of those two reports should make a body.',
    'Join two positive remnants that are inaudible alone. Move a complete group across one report and keep its remnant while changing whether the rim survives.',
    (x, y, z, h) => {
      const first = x + y, second = z + h
      const count = v => Math.round(v / 3)
      return [count(first + second) !== count(first) + count(second), count(first) * count(second) >= 0]
    },
    '(!= (* (sign '+pooled+') (+ (>= (abs '+pooled+') 2) (>= (abs '+pooled+') (+ 2 3)))) (+ '+nearest(firstRead)+' '+nearest(secondRead)+'))',
    '(and (nz (rem (+ x y) 3)) (zero (rem (- (+ x y) (+ z h)) 3)))',
    '(>= (* '+nearest(firstRead)+' '+nearest(secondRead)+') 0)',
    '(or (< (abs (+ x y)) 2) (or (< (abs (+ z h)) 2) (>= (* (+ x y) (+ z h)) 0)))'),

  entry(8, 2, 'history',
    'Only an advance beyond every place previously reached creates a new frontier. The pulse adjusts the first stride. Exactly two new frontiers make a passage, and the rim belongs to journeys whose landings never go below the origin.',
    'Exactly two positive strides should make a passage, counting the pulse as part of the first stride.',
    'Recover from a retreat without exceeding the previous record. Shift a retreat earlier until it crosses the origin and compare two journeys with the same number of records.',
    (x, y, z, h) => {
      let position = 0, frontier = 0, changes = 0, safe = true
      for (const step of [x + h, y, z]) {
        position += step
        if (position < 0) safe = false
        if (position > frontier) { changes++; frontier = position }
      }
      return [changes === 2, safe]
    },
    '(= 2 '+total(['(> '+step1+' 0)', '(> '+step2+' (max 0 '+step1+'))', '(> '+step3+' (max 0 (max '+step1+' '+step2+')))'])+')',
    '(= (+ (> (+ h x) 0) (+ (and (> y 0) (> y (neg (+ h x)))) (and (> z 0) (> z (max (neg y) (neg (+ (+ h x) y))))))) 2)',
    '(>= (min '+step1+' (min '+step2+' '+step3+')) 0)',
    '(>= (+ x h) (max 0 (max (neg y) (neg (+ y z)))))'),

  entry(8, 3, 'partition',
    'A parent offers two unsigned names by adding and subtracting its partner. The first parent meets depth and the second meets the pulse. Four births must leave three names for the body to divide. The rim survives only if each parent can still distinguish its own children.',
    'Any coincidence among the four children should divide the body, even if several names coincide.',
    'Make one parent lose a distinction. Restore it while arranging a coincidence across families. Next cause two simultaneous coincidences to test the limit.',
    (x, y, z, h) => {
      const children = (p, q) => [Math.abs(p + q), Math.abs(p - q)]
      const first = children(x, z), second = children(y, h)
      return [new Set([...first, ...second]).size === 3, first[0] !== first[1] && second[0] !== second[1]]
    },
    '(= '+total(collisions)+' 1)',
    '(= '+total(newNames)+' 2)',
    '(and (!= (abs (+ x z)) (abs (- x z))) (!= (abs (+ y h)) (abs (- y h))))',
    '(nz (* (* x z) (* y h)))'),

  entry(8, 4, 'threshold',
    'A vessel begins with one unit plus the signed pulse. Each span arrives as a whole gift of its size. At three or more the vessel releases a spark, empties and loses any excess. Exactly one spark divides the body. The rim survives only if nothing spilled during any gift.',
    'Unused gifts can be recovered. Adding all gifts to the initial fill should give a single spark for totals of three, four or five.',
    'Exchange a large early gift and a late small one, leaving the supply unchanged. Compare a release that lands on three with one that overfills and then empties.',
    (x, y, z, h) => {
      let stored = h + 1, releases = 0, intact = true
      for (const size of [x, y, z]) {
        stored += Math.abs(size)
        if (stored > 3) intact = false
        if (stored >= 3) { releases++; stored = 0 }
      }
      return [releases === 1, intact]
    },
    '(= 1 '+total([cup1,cup2,cup3].map(cup => '(>= '+cup+' 3)'))+')',
    '(and (>= '+partial3+' 3) (or (< '+cup1+' 3) (< '+after+' 3)))',
    '(<= (max '+cup1+' (max '+cup2+' '+cup3+')) 3)',
    any(all('(= '+cup1+' 3)', '(<= '+after+' 3)'),
        all('(< '+cup1+' 3)', any('(= '+partial2+' 3)', '(<= '+partial3+' 3)')))),

  entry(8, 5, 'correspondence',
    'Two histories hear the same spans in different roles. Depth multiplies one span and the other joins afterwards. Reverse those roles for the second hearing. A voice exists exactly when one reply exceeds the old pulse and the other does not. The rim needs the sum of both replies to reach at least twice the pulse.',
    'The louder reply need only exceed the old pulse for a voice to exist. Both replies could clear it together.',
    'Equalise the two replies without changing their sum. Hold their separation steady and move their centre below the pulse to break the rim without losing the voice.',
    (x, y, z, h) => {
      const first = x * z + y, second = y * z + x
      return [(first > h) !== (second > h), first + second >= 2 * h]
    },
    '(xor (> '+left+' h) (> '+right+' h))',
    all('(> '+centre+' (neg '+spread+'))', '(<= '+centre+' '+spread+')'),
    '(>= (+ '+left+' '+right+') (* 2 h))',
    '(>= (* (+ x y) (+ z 1)) (* 2 h))'),

  entry(8, 6, 'invariance',
    'The first two spans give one parent a straight and a turning claim. Depth and pulse give the other parent its two claims in that order. Multiply every claim of one parent by each claim of the other. Zero turns add to the straight family, one adds to the turning family and two subtract from the straight family. A larger straight magnitude divides the body. A negative turning total breaks the rim.',
    'The first parent should decide the division alone. Its straight claim must be larger in magnitude than its turning claim.',
    'Start with a parent whose straight claim dominates. Reverse only the last turn, then reverse both claims of one parent. Distinguish a change in the balance of families from a change in the direction of the rim.',
    (x, y, z, h) => {
      const first = [x, y], second = [z, h], family = [0, 0]
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const turns = i + j
        family[turns % 2] += first[i] * second[j] * (turns === 2 ? -1 : 1)
      }
      return [Math.abs(family[0]) > Math.abs(family[1]), family[1] >= 0]
    },
    '(> (abs '+straight+') (abs '+bend+'))',
    '(> (* (- (sq x) (sq y)) (- (sq z) (sq h))) (* (+ 2 2) (* (* x y) (* z h))))',
    '(>= '+bend+' 0)',
    '(>= (* (+ x y) (+ z h)) (+ (* x z) (* y h)))'),

  entry(8, 7, 'interference',
    'A shared instant is born when both clocks strike together. Each interval is one more than a span size. The last beat comes two steps beyond the gap between depth and the pulse. Exactly one shared instant may survive. The rim breaks if a lone clock speaks on the last beat.',
    'A shared strike at any time guarantees the passage.',
    'Place the deadline just before and just after a second meeting. Keep a single meeting in the past and move a solitary strike onto the closing beat.',
    (x, y, z, h) => {
      const p = 1 + Math.abs(x), q = 1 + Math.abs(y), last = 2 + Math.abs(z - h)
      let meetings = 0
      for (let beat = 1; beat <= last; beat++) if (beat % p === 0 && beat % q === 0) meetings++
      return [meetings === 1, (last % p === 0) === (last % q === 0)]
    },
    all(any('(= '+dayA+' '+dayB+')', '(= '+shorter+' 1)'),
        '(>= '+stop+' '+longer+')', '(< '+stop+' (* 2 '+longer+'))'),
    all('(not '+meet('1')+')', any(all(meet('2'), '(< '+stop+' (+ 2 2))'), all(meet('3'), '(>= '+stop+' 3)'))),
    '(= '+comes(stop,dayA)+' '+comes(stop,dayB)+')',
    any('(= '+dayA+' '+dayB+')',
        all('(= '+shorter+' 1)', comes(stop,longer)),
        all('(> '+shorter+' 1)', '(= '+stop+' (+ 2 3))'))),

  entry(8, 8, 'transformation',
    'A visitor and its reflection across the prepared depth each petition for the same spherical home of radius two. The surface belongs to the home. A division needs exactly one accepted petition. The rim holds exactly when the original visitor enters.',
    'Only the original visitor entering the home while its reflection stays outside can give a split.',
    'Exchange the visitor and its reflection. The split may persist while the rim changes. Keep both depths fixed and move sideways until one petition fails.',
    (x, y, z, h) => {
      const enters = depth => x * x + y * y + depth * depth <= 4
      return [enters(z) !== enters(2 * h - z), enters(z)]
    },
    '(xor (<= '+home+' (+ 2 2)) (<= '+twin+' (+ 2 2)))',
    all('(<= (- '+average+' (abs '+deviation+')) (+ 2 2))',
        '(> (+ '+average+' (abs '+deviation+')) (+ 2 2))'),
    '(<= '+home+' (+ 2 2))',
    '(<= (+ '+average+' '+deviation+') (+ 2 2))'),

  entry(8, 9, 'persistence',
    'Voices with the same direction overlap until only the stronger survives. Opponents cancel beat for beat. Carry the pulse through each span in turn. A positive survivor can divide, but the rim remembers even one complete annihilation of two living voices.',
    'All voices, including the pulse, add together. A positive final sum should let the body divide.',
    'Strengthen the weaker of two allies until it becomes the leader. Next bring two opponents to exact cancellation and let the last voice replace them. Recover the same outcome without the lost interval.',
    (x, y, z, h) => {
      let survivor = h, intact = true
      for (const voice of [x, y, z]) {
        if (voice && survivor === -voice) intact = false
        if (voice * survivor <= 0) survivor += voice
        else if (Math.abs(voice) > Math.abs(survivor)) survivor = voice
      }
      return [survivor > 0, intact]
    },
    '(> '+voice3+' 0)',
    '(> '+remnant3+' 0)',
    all('(or (zero h) (nz (+ h x)))', '(or (zero '+voice1+') (nz (+ '+voice1+' y)))', '(or (zero '+voice2+') (nz (+ '+voice2+' z)))'),
    '(not '+any(all('(nz x)', '(zero '+remnant1+')'), all('(nz y)', '(zero '+remnant2+')'), all('(nz z)', '(zero '+remnant3+')'))+')'),

  entry(8, 10, 'balance',
    'The first pool owns one call per unit of first-span length. The second owns the absolute gap between the second span and the pulse. Fuse one call from each pool until one pool empties. Each fusion creates a new voice. Add one inherited voice per unit of depth magnitude. At least two voices divide the body. The rim holds if each unmatched call can have its own new voice as protector.',
    'Count each call in either pool and each inherited voice directly. A total of at least two should divide the body.',
    'Create the same chorus once by fusion and once by inheritance. Then add a single call to the larger pool and listen for an unchanged chorus with a broken rim.',
    (x, y, z, h) => {
      let left = Math.abs(x), right = Math.abs(y - h), born = 0
      while (left && right) { left--; right--; born++ }
      return [born + Math.abs(z) >= 2, left + right <= born]
    },
    '(>= (+ (abs z) (min (abs x) (gap y h))) 2)',
    '(and (>= (abs x) (- 2 (abs z))) (>= (gap y h) (- 2 (abs z))))',
    '(<= (gap (abs x) (gap y h)) (min (abs x) (gap y h)))',
    '(and (<= (abs x) (* 2 (gap y h))) (<= (gap y h) (* 2 (abs x))))'),

  entry(8, 11, 'order',
    'The three spans and then the pulse stand in line. Every earlier voice that stands above a later one requests an exchange. A voice claimed by two exchanges cannot remain single. The rim shields the first voice only while it faces at most one request.',
    'Any two or more requested exchanges should force division, even when they share no voice.',
    'Compare two disjoint exchanges with two sharing a voice. Move the shared obligation away from the first voice while preserving a conflict elsewhere.',
    (x, y, z, h) => {
      const line = [x, y, z, h], claims = [0, 0, 0, 0]
      for (let i = 0; i < line.length; i++) for (let j = i + 1; j < line.length; j++) {
        if (line[i] > line[j]) { claims[i]++; claims[j]++ }
      }
      return [Math.max(...claims) >= 2, claims[0] <= 1]
    },
    '(>= '+join('max', ['x','y','z','h'].map(conflicts))+' 2)',
    '(or (> x z) (or (> x h) (> y h)))',
    '(<= '+conflicts('x')+' 1)',
    '(<= x (max (min y z) (min h (max y z))))')
]

// Plausible incomplete readings to challenge in the laboratory. All are
// ordinary primary-output constructions independent of the protected cases.
const untreatedJump = direction => '('+direction+' x (+ 1 (abs z)))'
const ignoringMeter = direction => all('(<= (abs '+untreatedJump(direction)+') 2)', '(!= '+untreatedJump(direction)+' y)')
const requests = ['x','y','z','h'].flatMap((v,i,list) => list.slice(i+1).map(w => '(> '+v+' '+w+')'))
export const interactionRivals = Object.freeze({
  u67: any(ignoringMeter('+'), ignoringMeter('-')),
  u68: '(nz (+ (+ x y) (+ z h)))',
  u69: '(zero (+ (+ (* x z) y) (abs h)))',
  u70: '(= (gap x y) (+ 1 (gap z h)))',
  u71: '(<= (max (max (neg (abs x)) (- z (abs y))) (- (* 3 (> h 0)) 2)) (min (min (abs x) (+ z (abs y))) (- 2 (* 3 (< h 0)))))',
  u72: '(zero (+ (+ x y) (+ z h)))',
  u73: '(> (* (+ x (* h y)) (- y (* h (+ x (* h y))))) (sq z))',
  u74: any('(< (+ x y) 0)', '(< (+ y z) 0)', '(< (+ (+ z x) h) 0)'),
  u75: '(nz (+ (+ x y) (+ z h)))',
  u76: all(any('x','y','z'), '(even (+ x (+ y z)))'),
  u77: '(> (+ (max x (max y z)) (min x (min y z))) 0)',
  u78: '(nz (+ '+nearest(firstRead)+' '+nearest(secondRead)+'))',
  u79: '(= 2 (+ (> (+ h x) 0) (+ (> y 0) (> z 0))))',
  u80: any(...collisions),
  u81: all('(>= '+partial3+' 3)', '(< '+partial3+' (* 2 3))'),
  u82: '(> (max '+left+' '+right+') h)',
  u83: '(> (abs x) (abs y))',
  u84: all(any('(= '+dayA+' '+dayB+')', '(= '+shorter+' 1)'), '(>= '+stop+' '+longer+')'),
  u85: all('(<= '+home+' (+ 2 2))', '(> '+twin+' (+ 2 2))'),
  u86: '(> (+ (+ h x) (+ y z)) 0)',
  u87: '(>= (+ (abs x) (+ (gap y h) (abs z))) 2)',
  u88: '(>= '+total(requests)+' 2)'
})
