import {entry} from './design.mjs'
export const pilots=[
  entry(1,1,'absence',
    'A missing span owns the right to divide. Any silent direction releases three pieces at once, however far along the other two spans the visitor stands.',
    'Only the empty distance in front can split the central body.',
    'Transfer the gap to a different axis. Independently grow both surviving spans without filling the gap.',
    (x,y,z)=>[x===0||y===0||z===0],
    '(zero (* x (* y z)))','(or (zero x) (or (zero y) (zero z)))'),
  entry(1,2,'balance',
    'Directions lend or borrow the next instant. A positive pooled future gives every petal permission to unfold, including a petal that donated its whole future.',
    'The largest advance always decides whether a new moment exists.',
    'Repay a positive debt using two smaller withdrawals. Reverse every direction while balancing the ledger at zero.',
    (x,y,z)=>[x+y+z>0],
    '(> (+ x (+ y z)) 0)','(< (- (neg x) z) y)'),
  entry(10,1,'substitution',
    'A trace issues claims on two places at once. The disowned amount beyond the matched reach may occupy a distant gap. A bond survives if the two claims do not compete for a direction.',
    'The longer reach alone covers a vacancy and the debt is always local.',
    'Raise two reaches together without changing their excess. Then swap who made the first claim and protect the outer bond.',
    (x,y,z,h)=>{const a=x-h,b=y+h;return [Math.abs(Math.abs(a)-Math.abs(b))>Math.abs(z),a*b<=0]},
    '(> (gap (abs (- x h)) (abs (+ y h))) (abs z))',
    '(> (min (abs (+ x y)) (gap (- x h) (+ y h))) (abs z))',
    '(<= (* (- x h) (+ y h)) 0)',
    '(<= (abs (+ x y)) (max (gap x h) (abs (+ y h))))')
]
