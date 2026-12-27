# Field notes for Levels 9 and 10

These notes contain answers for authors and reviewers. The player build excludes them. See `worlds/high.mjs` for the independent laws, two editor constructions per law and the first challengers in `highRivals`. The opening Level 10 pilot lives in `worlds/pilots.mjs`.

Begin each observation from reset. Use (x,y,z,h), with the prior pulse h set before the three spatial readings. The first bit records the event. In Level 10 the second bit records a sealed rim. Both challengers in each row explain the opening event. They make different predictions elsewhere. The examples below use exploration positions, outside the reserved assessment.

## Level 9 · Where an approximation fails

The first challenger predicts the same outcome for both members of each pair. Both the challenger and the complete construction fit the control. Record that control before testing the second position. Change exactly one spatial mark by one step, leaving the pulse and both other marks fixed. Seal both forecasts before revealing the outcome. Each result in the fourth column disproves the second challenger, which predicts the opposite bit.

| ID | Control | Test | Second challenger and its counterexample |
| --- | --- | --- | --- |
| u89 | (−1,−2,2,0) → 1 | (−2,−2,2,0) → 0 | Each instant has some eligible borrower. (−2,0,1,1) → 0 |
| u90 | (−1,0,−1,1) → 0 | (−2,0,−1,1) → 1 | The last two generations in either direction suffice. (−1,−1,−1,0) → 0 |
| u91 | (−1,1,0,1) → 0 | (−2,1,0,1) → 1 | An odd displacement along any axis suffices. (−2,−1,0,1) → 0 |
| u92 | (−1,0,1,0) → 1 | (−2,0,1,0) → 0 | Any two links force a fracture, even with a third link. (0,0,0,0) → 0 |
| u93 | (0,−1,1,0) → 1 | (0,−2,1,0) → 0 | Any distinct integer roots work. (−2,0,0,−1) → 0 |
| u94 | (1,−1,0,1) → 1 | (2,−1,0,1) → 0 | The vessel always starts empty. (−1,0,0,0) → 1 |
| u95 | (−1,−1,0,0) → 1 | (−2,−1,0,0) → 0 | A tie requires exactly two voices at each of two sites. (−2,0,0,0) → 1 |
| u96 | (−2,−1,−1,0) → 1 | (−2,−2,−1,0) → 0 | Lasting difference requires a pair that swap forever. (−1,0,−1,0) → 1 |
| u97 | (−1,1,2,0) → 1 | (−2,1,2,0) → 0 | At least one indispensable contributor suffices. (−1,1,1,0) → 0 |
| u98 | (−1,−2,−1,−1) → 0 | (−2,−2,−1,−1) → 1 | Removing signs preserves proportionality. (−2,−2,−1,1) → 0 |
| u99 | (−2,1,2,1) → 1 | (−1,1,2,1) → 0 | Only loss from merging y with z can matter. (−2,−1,1,0) → 1 |

One further observation with all three spatial marks strictly inside the limits is needed. It may be the opening, provided it is separate from the tested pair. In u99 the decisive step goes inwards. Rejecting that direction would remove a useful way to discover the law. Free tests away from the boundary remain available. Extra observations cannot turn an earlier unpaired forecast into a controlled comparison.

### Derivations and limits

**u89 · Borrowing a moment.** The first challenger asks whether each borrower can reach some instant. In the test two borrowers have the same sole option. Conversely a single borrower might reach all three instants. Resolve the competition by assigning the three distinct instants in every possible order. Alternatively sort the claims and match in order. If two assignments cross, exchanging them leaves both within the one-step tolerance, so every successful assignment can be uncrossed. Two claims at the same extreme can never share its only instant.

**u90 · Two ancestries.** Equal ends ignore how the interior multiplies inherited traces. Reading h,x,y,z by the recurrence `n ← 1 + vn` from zero leaves `1 + z(1 + y + xy)`. Reversing the chain leaves `1 + h(1 + x + xy)`. The shorter approximation compares only `z(1 + y)` with `h(1 + x)`. Their difference can be cancelled by the missing generation. The second construction checks whether `(z − h)(1 + xy) = hx − zy`. With equal nonzero ends, unequal middle values cannot agree.

**u91 · A journey without an heir.** From departure (h,−h,0) the displacement changes from (−2,2,0) to (−3,2,0). Both lack the single stride required by the challenger. An intervening site exists exactly when the three components share a divisor greater than one. Here the only possible prime divisors are 2 and 3. The zero vector also fails both divisibility tests. An equivalent positive test looks for a unit component or both magnitudes 2 and 3. A three-step journey along one axis still has heirs.

**u92 · Incompatible names.** The challenger sees two distant claims and declares a fracture. The fracture instead needs a witness linked to both outsiders while they deny each other. On the three positions x,y,z−h, count exactly two of the three possible links. Alternatively sort the positions. An integer middle witness exists between incompatible neighbours only when the extremes differ by exactly two and all three positions differ. Increasing the outsiders’ separation to three makes a fracture impossible.

**u93 · Lost voices.** Real roots of the surviving sum and product explain the control. The test would need ±√2, and the further counterexample would need −3 and 0. Set `s = |x + h|` and `p = yz`. Reflect both voices if necessary to take their sum nonnegative. The larger voice can only be 1 or 2. A larger voice of 1 needs `s ≤ 1` and `p = s − 1`. A larger voice of 2 needs `p = 2(s − 2)`. Another model seeks a positive integer gap k with `k² = s² − 4p` and `s + k ≤ 4`. The square condition forces matching parity. Repeated roots cannot return.

**u94 · A beginning chosen by the path.** The net change fits the vessel in both cases. Yet in the test the path reaches 3 above its origin before falling back. Form all partial sums beginning with zero. A common starting fill exists exactly when their range is at most two. Starting at the negative of the lowest partial sum then works. A different test checks every contiguous segment of two or more steps, since every single step already fits. No later reversal can undo a segment exceeding capacity.

**u95 · Homes that coexist.** A fractional average alone cannot force two equally cheap homes. At the control the mean is −½. The test moves it to −¾. Write T for the total of all four readings. After removing a common cost and dividing by two, a home at k costs `k(2k − T)`. Equal adjacent costs are possible exactly when `T = 4k + 2`. Compare neighbouring prices or detect the remainder of two modulo four. The strictly increasing succession of price differences rules out a three-way tie.

**u96 · Which memories last.** Write `f(t) = sign(z sign(xt + y) + h)` on −1,0,1. In the test a left start reaches stillness, then right. The other starts reach right immediately. The first challenger still counts the transient distinction. Each orbit enters a cycle within two applications. As f is monotone in one direction or the other, its square is nondecreasing, and only periods one and two are possible. Count the fixed points of that square, or compare its values at the two extremes. A three-cycle is impossible. The second counterexample keeps three fixed motions without a swap.

**u97 · An owner by removal.** A unique leader survives the change. The loss of a unit lowers the successful total from two to one, making both positive contributors indispensable. Either test every deletion independently or compare each contribution with the surplus `x + y + z − h`. Sole ownership requires positive surplus above the median and no greater than the maximum. A tie at the maximum forbids sole ownership even when the team succeeds.

**u98 · One cancelling direction.** Equal loudness misses a common direction at a different scale. Seek a nonzero vector perpendicular to both (x,y) and (z,h). Turning a nonzero row by a quarter-turn gives a bounded candidate, and it cancels the other row exactly when `xh = yz`. Alternatively compare the squared dot product with the product of squared lengths. Both constructions exclude two silent rows. Reversing one component can destroy cancellation while preserving both lengths.

**u99 · A forgotten surplus.** Clip h+x to obtain a, then compare the two groupings of a,y,z with clipping after each join. In both table cases y+z loses one unit. Only in the control does a later inward contribution expose the loss. Equivalently look for an excess in a+y opposed by z or an excess in y+z opposed by a. If both pairs overflow they must overflow the same edge, and neither remaining contribution can expose the difference. Uniformly directed contributions can never separate the two groupings.

## Level 10 · Protected changes at a distance

These are exploratory controls. The authoring guide describes the separate assessment. The star is the only adjustable coordinate in each sweep. Read from −2 through +2. Pick a sealed start, then choose a move to reverse the event while keeping the seal. Every row also includes a movement that reaches a desired event while breaking the seal. For the pulse control, set the star to the specified value, reset, then change h alone. That control reverses the event in every row.

| ID | Sweep | −2 | −1 | 0 | +1 | +2 | Pulse control |
| --- | --- | --- | --- | --- | --- | --- | --- |
| u100 | (∗,−2,0,1) | 10 | 10 | 00 | 11 | 01 | ∗ = 0, h = 0 → 11 |
| u101 | (∗,−1,−1,−1) | 10 | 10 | 10 | 01 | 11 | ∗ = 0, h = 0 → 00 |
| u102 | (1,∗,0,0) | 00 | 00 | 11 | 01 | 01 | ∗ = −1, h = −1 → 10 |
| u103 | (0,0,∗,−1) | 00 | 10 | 11 | 01 | 01 | ∗ = 0, h = 0 → 01 |
| u104 | (∗,−2,1,1) | 10 | 10 | 11 | 01 | 01 | ∗ = 0, h = 0 → 01 |
| u105 | (∗,1,2,−1) | 00 | 00 | 01 | 11 | 11 | ∗ = 0, h = 0 → 11 |
| u106 | (∗,−1,0,1) | 10 | 11 | 01 | 01 | 01 | ∗ = 0, h = −1 → 11 |
| u107 | (1,∗,0,1) | 01 | 11 | 00 | 00 | 00 | ∗ = −1, h = −1 → 01 |
| u108 | (∗,−1,1,1) | 01 | 00 | 10 | 11 | 10 | ∗ = 0, h = 0 → 01 |
| u109 | (∗,−2,0,1) | 01 | 01 | 11 | 00 | 10 | ∗ = 0, h = 0 → 01 |
| u110 | (0,0,∗,−1) | 01 | 00 | 01 | 11 | 01 | ∗ = 0, h = 0 → 11 |

### Two ways to challenge each event

The first test uses the sweep above. Both test columns give the actual event bit alone. Each stated challenger predicts the opposite event in its test.

| ID | First challenger | First test | Further challenger and test |
| --- | --- | --- | --- |
| u100 | The larger claim alone covers the gap. | ∗ = 0 → 0 | Use the signed separation before removing directions. (0,0,−1,−1) → 0 |
| u101 | Excess total squared agreement makes a report impossible. | ∗ = 1 → 0 | Even a single equality with the strength is impossible. (−2,0,0,0) → 0 |
| u102 | Sampling all three whole beats suffices. | ∗ = −1 → 0 | Sampling both ends suffices. (1,0,−1,0) → 0 |
| u103 | Exchange on alternate edges first, then on the remaining edges. | ∗ = 2 → 0 | Any strictly intermediate neighbour forces a reversal. (0,−1,0,0) → 1 |
| u104 | The rotating voice only needs to beat the still one. | ∗ = 1 → 0 | Beating the reversing voice suffices. (−1,0,0,−1) → 0 |
| u105 | Compare the first rise alone. | ∗ = 1 → 1 | Any nonnegative second change suffices. (−2,0,0,0) → 1 |
| u106 | Only the pair containing x matters. | ∗ = −2 → 1 | Only victory by the first arrangement counts. (0,−1,0,−1) → 1 |
| u107 | Any complete reading calls a listener. | ∗ = 0 → 0 | A word spanning the centre with legal single ends suffices. (−1,−1,1,1) → 1 |
| u108 | Any route omitting one axis survives. | ∗ = −2 → 0 | A straight route or any three-step journey survives. (0,0,0,−1) → 0 |
| u109 | The time-weighted total alone gives the instant. | ∗ = −2 → 0 | Only late echoes count. (0,1,−1,1) → 1 |
| u110 | Ignore the sign of a returning claim. | ∗ = −1 → 0 | An even number of exchanges touching the first seat suffices. (0,−1,−1,0) → 0 |

### Derivations and limits

**u100 · Disowned reach.** Set `a = x − h`, `b = y + h`. First match the two unsigned claims. Only their difference can cover the absolute depth, strictly. The smaller of the magnitudes of a+b and a−b measures that same excess. The rim survives exactly when ab is nonpositive, equivalently when the size of their sum does not exceed the larger size. Equal magnitudes always exhaust the supply.

**u101 · An impossible report.** Three vectors share squared strength r = 2+h and report pairwise dot products x,y,z. Each magnitude must be bounded by r. The determinant of their Gram matrix must be nonnegative, giving `r³ + 2xyz ≥ r(x² + y² + z²)`. For a second test project the last two vectors off the first. Their remaining squared strengths, scaled by r, are `r² − x²` and `r² − y²`. Both must be nonnegative and their product must cover `(rz − xy)²`. The rim asks for nonnegative residual agreement, recoverable by differencing the squares of x+y and x−y. If two vectors coincide, their claims about the third cannot differ.

**u102 · A lost instant.** For `q(t) = xt² + yt + z`, sample both ends, then test a possible interior minimum. In the first counterexample `t² − t` dips below zero between two zero beats. A second construction uses the central slope `d = 2xh + y`. With positive curvature the lowest value, multiplied by 4x, is `4x q(h) − d² + max(0, |d| − 2x)²`. Otherwise the lower endpoint suffices. The endpoint difference is 2d, giving the rim independently. A negative interior dip beneath two nonnegative endpoints requires positive curvature.

**u103 · A simultaneous debt.** Read every transfer from the same four values. A neighbour strictly between a pair closes its gap by two, one tied with an end closes it by one, and an outsider closes it by zero. Compare the total pressure with the original gap, or compute both updated values. Equality at either end of the comparison never counts as a strict reversal. Apply the same reasoning across the other diagonal to protect the rim.

**u104 · Competing moments.** Sum each signed sound in three ways. Their squared reaches are `(h+x+y+z)²`, `(h−x+y−z)²` and `(h−y)² + (x−z)²`. A tie for first position prevents a win. Expanding the larger of the first two squares gives a different test. The turning voice wins exactly when `−2(hy + xz) > |(h+y)(x+z)|`. The rim requires the product inside the absolute value to be negative. A simultaneous sign reversal of all sounds cannot alter either observation.

**u105 · A moving volume.** Let a,b,c be x,y,z after adding the pulse to each. The signed volume one beat later minus the volume one beat earlier is `2(ab + bc + ca + 1)`. Since these are integers a positive rise requires a nonnegative sum of pair products. Taking the later change less the earlier one gives `2(a + b + c)` for the rim. Reversing all four readings preserves the event and reverses the sign of this second difference. At a zero sum the rim survives both arrangements.

**u106 · Inheritance by pairs.** Sort the claims as a ≤ b ≤ c ≤ d. Taking each pair’s lesser claim and then the larger inheritance gives c when the two top claims meet, b otherwise. Compare the arrangements directly or look for strict separation of their pairs. If b equals c no disagreement is possible. Protect the third pairing by checking whether both x and h equal or exceed the lesser of y and z.

**u107 · A listener made by a sentence.** There are five possible ways to split four marks into words of length one or two. A word is legal when its sum is nonnegative. Count complete readings or reason from the centre. A middle break is possible exactly when both h+x and y+z are nonnegative. Such a break tears the rim. With no break possible, the only potential reading has lengths 1,2,1. With a break possible, uniqueness requires each outside pair to resist subdivision and the 1,2,1 reading to fail. A sentence of four nonnegative marks has five readings and cannot call a listener.

**u108 · Participants on every shortest route.** The three absolute gaps from h give step counts a,b,c. Distinct orderings number `(a+b+c)!/(a! b! c!)`. To test divisibility by two or three, count the multiples of successive powers of that prime in each factorial. A carry when adding the counts contributes a factor. For parity no binary column may contain two ones. With gaps at most three this leaves only a straight or empty journey and permutations of (2,1,0). For the rim no ternary column may carry. Equivalently the total must stay below nine and its number of complete threes cannot exceed the number of individual threes. Three positive gaps can never leave an odd survivor.

**u109 · Echoes outside their phrase.** Denote the total, the first time moment and the second time moment by m,p,q. A unique echo needs nonzero m. Its instant p/m lies outside the phrase precisely when `p(3m − p) < 0`, or when `|2p − 3m| > 3|m|`. The rim separately asks whether `mt² = q` has a real solution. This holds at q = 0 or when m and q have matching nonzero signs. A zero total can therefore preserve the rim while forbidding a unique echo.

**u110 · A return with a sign.** Track each claim separately. For n exchanges the coefficient of staying is `c = 1 − |n|`. The coefficient of moving is s = n for odd n and zero otherwise. The ordered pair (a,b) becomes `(ca − sb, sa + cb)`. Alternatively trace routes by parity. If h vanishes, the first claim can return positively only through even y and z with matching signs of retention. Otherwise it reaches the second seat. Even x leaves it there to return through odd z. Odd x sends it to the third seat where it needs odd y and even z. Multiply signs only along the realised route. Track the second claim similarly and reject a negative return to its own seat. Two exchanges on one pair restore positions while reversing signs.

## Checks against simpler or previously tried mechanics

- **u104 against u106.** Add one to every reading, moving (−2,−1,0,−1) to (−1,0,1,0). Every ranking is preserved. After interchanging x and y for u106 the inheritance event stays absent. In u104 the rotating reach stays fixed while the still reach collapses, so the event appears.
- **u102 against u88.** Substitute (−z,−x,y,h) in u88 and reverse its event. Both (1,0,0,0) and (1,1,0,0) then predict success. The second quadratic dips below zero at −½ despite matching signs at its integer beats. Order comparisons cannot detect that loss.
- **u90 against u98.** Interchanging x and y makes the common-cancellation test succeed at both (−1,0,0,−1) and (0,0,0,−1). Only the first chain of descendants agrees with its reverse. A new generation contributes its own unit even when inherited directions cancel.

The rejected drafts in `worlds/archive-high.mjs` are retained for comparison only. H1 repeated a turning pattern close to the neighbouring-product test. H2 reduced to two pairings of opposing signs and nearly repeated the paired-name test. H3 reused the turning-family calculation twice. Their replacements require a competition among three moments and the uniqueness of a whole sentence.

## Verification scope

Run `node --test test/boundary.test.mjs` for the controlled comparisons and `npm run author -- --inspect u107` to inspect one complete record. Both editor constructions for all 22 worlds matched the independent simulators across 375 legal setups apiece, giving 16,500 comparisons. Each first challenger was contradicted at ten or more exploration positions. Each second challenger had at least six counterexamples.

These checks establish finite behaviour and recorded solvability. They do not establish human discovery time, perceived originality or accessibility by ear. If the reservation procedure changes, recheck all examples against the new assessment sets.
