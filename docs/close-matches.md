# Can one investigation solve another?

This review contains solutions. It covers the closest direct transfers in the local catalogue, including comparisons that changed the designs. The complete pair list is available with `npm run author -- --pairs`. The separate recoding review deals with changes that discard categories of input.

## How to read the experiments

Ignore each scene, the channel carrying its evidence and the protective rim. Try to solve the **primary event** of each world with the other world’s model. Use (x,y,z,h) in the first law and the indicated rearrangement in the second. A world with three inputs ignores h. For a comparison between two such worlds, the tables omit h. The word **flip** reverses the second prediction. R maps the three ordered pulse settings (−1,0,1) to (0,1,−1). S maps them to (−1,1,0).

Each row gives three controlled experiments. The two digits after each position are the first event and the translated second event, in that order. They do not encode rim state.

1. Observe agreement in the first position. Change just one reading to reach the disagreement. The first event changes while the translated second event stays fixed. Reusing the second solution misses the first effect.
2. Change just one reading again. Now the first event holds while the translated second event changes. Reusing the first solution misses the second effect.

For example, the first row tests u02 and u86. Reading across from left to right, both are active. Reducing y by one extinguishes u02 alone. Reducing x by one now extinguishes u86 alone. Every listed position and its transformed counterpart were checked against the exploration sets where applicable.

The maximum absolute correlation φ and the minimum error count Δ are separate summaries. The given transformation minimises errors. Counts use 375 positions, repeating any pulse-independent law over all three pulse settings. A count of 24 for two static rules therefore means **eight distinct spatial disagreements**. A low error count can be misleading if the event is rare.

## Closest direct comparisons in the current catalogue

These are all pairs of active laws with maximum absolute φ of at least 0.59 in the reviewed edition. This cutoff selects cases for discussion. It gives no automatic verdict about originality.

| Pair | Input to second law | Max abs φ | Δ | First | Disagreement | Third |
| --- | --- | ---: | ---: | --- | --- | --- |
| u02 / u86 | (x,y,z,h) | 0.8085 | 35 | (−1,0,2,0) 11 | (−1,−1,2,0) 01 | (−2,−1,2,0) 00 |
| u11 / u42 | (z,x,y,h) | 0.6973 | 28 | (−2,0,0,0) 00 | (−2,0,−1,0) 10 | (−2,0,−1,−1) 11 |
| u104 / u106 | (y,x,z,h) | 0.6737 | 60 | (−1,0,1,−1) 11 | (−1,0,0,−1) 01 | (−1,0,0,0) 00 |
| u86 / u88 | flip (−z,−y,x,h) | 0.6695 | 60 | (0,0,0,1) 11 | (0,0,0,0) 01 | (−1,0,0,0) 00 |
| u88 / u102 | flip (−y,z,−x,h) | 0.6459 | 56 | (0,0,0,0) 00 | (0,0,0,−1) 10 | (0,0,1,−1) 11 |
| u48 / u104 | (−y,x,z,−h) | 0.6386 | 64 | (0,1,0,0) 00 | (1,1,0,0) 10 | (1,1,0,1) 11 |
| u52 / u86 | (−x,−z,y,h) | 0.6347 | 70 | (−1,0,−1,0) 11 | (−1,0,0,0) 01 | (0,0,0,0) 00 |
| u86 / u102 | (y,x,z,R(h)) | 0.6312 | 66 | (0,0,0,1) 11 | (0,0,0,0) 01 | (−1,0,0,0) 00 |
| u53 / u105 | flip (x,y,z,−h) | 0.5970 | 78 | (−1,0,1,0) 11 | (−2,0,1,0) 01 | (−2,0,0,0) 00 |
| u52 / u88 | flip (−y,x,−z,S(h)) | 0.5944 | 60 | (0,1,0,0) 11 | (0,0,0,0) 01 | (0,0,0,−1) 00 |
| u62 / u89 | flip (x,y,z,−h) | 0.5913 | 90 | (−2,0,0,−1) 11 | (−1,0,0,−1) 01 | (−1,0,0,0) 00 |

### What a transferred solution misses

**u02 / u86 · Accumulation and interference.** These differ on only five of the 125 positions with a neutral pulse. At (1,2,−2,0) the two positive contributions first merge to 2 in u86. Cancellation leaves zero. Exchange the last two arrivals to get (1,−2,2,0). The first cancellation now leaves −1 and the final arrival wins. The pooled future in u02 remains positive throughout. Conversely at (−1,−1,2,0) the pooled total vanishes but merging the two retreats leaves a positive survivor. The player must discover which operation joins simultaneous directions and whether order matters. The primary event alone establishes the difference.

**u11 / u42 · Membership and growth.** After rearranging the inputs, u42 tests whether the gap from h to z is smaller than the gap from z to x, itself smaller than the gap from x to y. Strict interval membership guarantees only the latter inequality. Hence changing the pulse can recover u42 while the point in u11 stays fixed. Conversely (0,2,−1,−1) is outside the interval, yet u42 receives (−1,0,2,−1) and sees gaps 0,1,2. In the closest translation 34 of 36 growing sequences satisfy membership, while 26 of 60 memberships lack growth.

**u104 / u106 · Resonance and rank.** Adding one to all four readings from (−2,−1,0,−1) to (−1,0,1,0) leaves every rank and pairing comparison unchanged. In u104 the rotating reach retains squared size 4 while the unturned reach falls from 16 to zero. In u106 only the ownership of the greater pair matters. Its ordering model cannot measure the collapse in strength. The table also exhibits a change in ownership with no new resonance.

**B11 / u13 and the historical comparison with B10 · Missing directions.** Both transferred laws can detect a missing direction. Filling the missing place still leaves them with different conditions. The lengths 2,1,1 fail the strict triangle test by equality. The lengths 1,2,1 leave the named request too large for its two donors. In each row the final move changes a nonzero length without restoring an absence. The triangle condition is permutation invariant. The named request depends on which axis carries it.

**u86 / u88 · Survival and disjoint exchanges.** A positive survivor depends on the current carrier after each merger. An inversion conflict instead depends on how many pairs claim a position in the original sequence. Removing the pulse in an otherwise empty setting erases the carrier. It leaves the translated sequence entirely free of conflicting requests. One further change can produce a conflict without recovering a positive carrier.

**u88 / u102 · Rank and the unsampled interval.** A changing order can introduce a second request while the translated polynomial stays identically zero. The reverse error also occurs with no change of order status. The u88 inputs (0,−1,0,0) and (0,−1,1,0) both avoid a conflict. The corresponding quadratics are t² and t²+t. Only the second drops below zero at −½. Three integer samples agree about nonnegativity and miss this difference.

**u48 / u104 · Successive exchanges and competing readings.** A single aligned pair supplies a positive neighbouring product in u48. In the middle test, u104 hears two opposite contributions with no pulse. The reversing account still beats the turning account. Changing the pulse affects all three accounts, allowing the turning one to win while the original neighbouring product sum stays positive.

**u52 / u86 · Two private tests and a shared carrier.** In u52 both shifted neighbours must be lower. Tying either of them ends the permission. In the translated u86, removing one of the first two arrivals can leave another positive carrier. The other must then be removed to end the survival. A rule about a simultaneous maximum misses the accumulated state.

**u86 / u102 · A carrier and a continuous floor.** Under the recoded pulse, a vanishing carrier can correspond to a zero polynomial on an entire interval. Then a negative linear term makes part of that interval unsafe. The signed merger remains unable to give a positive survivor. Keeping track of the interval endpoint is indispensable to the second construction.

**u53 / u105 · Both neighbours and a growing volume.** When the required neighbours are present, shifting all three readings by −h gives a pair +1,−1. Their product is −1 and their two products with the remaining term cancel. Volume cannot increase in this case. A different pair, −2,+1 with a zero third term, also prevents growth without supplying both neighbours. Exact membership cannot be inferred from the sum of pair products.

**u52 / u88 · A strict advantage and an exchange conflict.** In u52 a tie with either rival blocks the central handover. In the second law a tie requests no exchange. The pulse change in the last position creates multiple requests without restoring the handover. Knowledge of the two shifted rival heights omits which participant the requests share.

**u62 / u89 · Exile and competing claims.** With the reversed pulse, an exiled direction has no eligible instant, so a single exile precludes a complete matching. The converse fails when all three claims can be placed separately but none can take the last instant. The final pulse change restores a complete matching without creating an exile.

## Sparse events

These three further comparisons have at most 45 errors and absolute φ above 0.5. Counts of shared positive positions reveal why their raw error rates looked strong.

| Pair | Input to second law | Max abs φ | Δ | First | Disagreement | Third |
| --- | --- | ---: | ---: | --- | --- | --- |
| u25 / u42 | (−x,−y,z,h) | 0.5712 | 26 | (−1,2,2,0) 11 | (−1,1,2,0) 01 | (−1,1,1,0) 00 |
| u03 / u22 | (−x,y,z) | 0.5655 | 42 | (−1,0,−1) 11 | (1,0,−1) 01 | (1,0,0) 00 |
| u11 / u25 | (z,−x,y) | 0.5148 | 42 | (−1,1,−1) 00 | (−2,1,−1) 10 | (−2,2,−1) 11 |

- **u25 / u42** share 20 positive positions among 30 and 36 respectively. Reaching a forbidden joint destination requires legal private moves. An increase in successive gaps alone cannot test both of those permissions.
- **u03 / u22** share 36 of their 57 positive positions apiece in the expanded set. The translation folds the signed sum into its negative magnitude. A positive total of one must reach +1 in u03 and −1 in the translated u22. The first model distinguishes opposite sums. The second deliberately identifies them.
- **u11 / u25** share 24 positive positions among 60 and 30. The point can enter the open interval before the two moves together can escape. Increasing a still legal private move changes the joint result while the point stays inside.

The other current pairs with at most 45 errors had maximum absolute φ below 0.3. For instance u34 has only 17 positive positions. It shares at most four of them with any of its neighbours in this short list. Agreement on many absences supplies little evidence of a shared explanation.

## Rejections that changed the catalogue

B9 was the inner cube, B10 the two-donor test and B11 the original splitting body. B6 is the earlier positive-lender proposal. B7 is the earlier first-return proposal. P2 is the earlier direction-only ascent. H1 required successive reversals, H2 cancelled adjacent opposite signs and H3 repeated a signed turn. These are historical development comparisons. No retired draft enters the queue.

| Pair | Input to second law | Max abs φ | Δ | First | Disagreement | Third |
| --- | --- | ---: | ---: | --- | --- | --- |
| B11 / u13 | flip (x,y,z) | 0.6697 | 72 | (−2,−1,0) 11 | (−2,−1,1) 01 | (−1,−1,1) 00 |
| B11 / B10 | flip (x,y,z) | 0.6697 | 72 | (−1,−2,0) 11 | (−1,−2,1) 01 | (−1,−1,1) 00 |
| u02 / B6 | (x,y,z) | 0.7574 | 45 | (0,0,0) 00 | (0,0,1) 10 | (0,1,1) 11 |
| u11 / B7 | (x,−z,y) | 0.7467 | 24 | (−2,0,0) 00 | (−2,0,−1) 10 | (−2,1,−1) 11 |
| u42 / B7 | (z,−x,y,h) | 0.6927 | 20 | (0,−1,1,0) 11 | (0,−1,1,−1) 01 | (0,−1,0,−1) 00 |
| u30 / P2 | (y,x,z) | 0.1021 | 159 | (1,0,−1) 00 | (0,0,−1) 10 | (0,1,−1) 11 |
| u48 / P2 | (−y,−x,z,h) | 0.6902 | 55 | (−1,0,0,0) 00 | (−1,0,0,−1) 10 | (−1,−1,0,−1) 11 |
| u48 / H1 | (y,−x,z,−h) | 0.7739 | 42 | (0,−1,0,1) 00 | (0,−1,−1,1) 10 | (0,−1,−1,0) 11 |
| u83 / H3 | (x,y,z,h) | 0.1460 | 144 | (−1,−2,0,−1) 11 | (−1,−1,0,−1) 01 | (−1,−1,0,0) 00 |

- **B6.** Closing the gap with u02 took only one shared change of units. Let positive readings contribute +1 and all others −1. A positive total then gives exactly the two-lender criterion on all 125 placements. We retired that proposal even though the original signed inputs separated it from u02.
- **B7.** The interval shortcut covered all twelve successful first returns and admitted only eight extra spatial triples. The growing-gap test missed just twenty of the 375 expanded cases. Only six successful placements were available for ordinary exploration. Together those shortcuts left too little room to investigate a separate first-passage mechanism.
- **P2.** Direct comparison with u30 looked unremarkable. Giving P2 a first reading of +1 for an even x and −1 for an odd x recovered u30 exactly. The same P2 test also reduced to the sign of the product of x and y−z, with one extra case for joint silence. This is the neutral-pulse neighbouring-product test in u48 after swapping and negating the first two readings. A different selection of directions alone was insufficient.
- **H1 and H2.** H1 leaned on successive changes of direction. H2 retained two of the three paired-name arrangements in u40 under (x,−y,z,−h). At (−1,0,−1,0) the interleaved pairs can pay in u40 and fail in H2. Swapping the last two spatial readings to (−1,−1,0,0) makes both succeed. Only twelve expanded cases separated these laws. Excluding one pairing was too small a change.
- **H3.** Low correlation hid direct reuse of the straight and turning families from u83. The earlier construction performed the same multiplication twice and then made the same component and direction comparisons. Iterating that calculation did not justify a new law.

## Rechecking the replacements

| Pair | Input to second law | Max abs φ | Δ | First | Disagreement | Third |
| --- | --- | ---: | ---: | --- | --- | --- |
| u01 / B11 | (x,y,z) | 0.5756 | 93 | (1,−1,0) 11 | (−1,−1,0) 01 | (−1,−1,−1) 00 |
| u01 / u77 | (x,y,z,h) | 0.4166 | 120 | (−1,0,−1,0) 00 | (−1,0,1,0) 10 | (0,0,1,0) 11 |
| u07 / u05 | flip (x,y,z) | 0.5263 | 114 | (−1,−1,0) 11 | (0,−1,0) 01 | (0,0,0) 00 |
| u07 / B9 | (x,y,z) | 0.0303 | 165 | (−1,0,0) 11 | (0,0,0) 01 | (−2,0,0) 00 |
| u21 / P2 | (−x,y,z) | 0.4264 | 96 | (−1,0,0) 00 | (−1,0,1) 10 | (−1,0,−1) 11 |
| u21 / B10 | (x,y,z) | 0.1443 | 183 | (−1,−1,−2) 11 | (−1,−1,−1) 01 | (−1,−1,0) 00 |
| u21 / u18 | (x,y,z) | 0.0918 | 135 | (0,0,1) 00 | (−1,0,1) 10 | (2,0,1) 11 |
| u02 / u05 | (x,y,z) | 0.0303 | 180 | (−1,0,1) 00 | (0,0,1) 10 | (0,0,2) 11 |
| u05 / u28 | flip (x,y,z) | 0.5092 | 120 | (0,0,0) 11 | (−1,0,0) 01 | (−1,−1,0) 00 |
| u08 / u11 | (x,y,z) | 0.1716 | 147 | (0,−1,0) 00 | (−1,−1,0) 10 | (−1,1,0) 11 |
| u08 / u42 | (y,z,x,h) | 0.1504 | 143 | (−1,0,1,0) 11 | (−2,0,1,0) 01 | (−2,0,0,0) 00 |
| u08 / u20 | (x,y,z) | 0.3914 | 123 | (−1,2,0) 11 | (−2,2,0) 01 | (−2,1,0) 00 |
| u14 / u26 | (x,y,z) | 0.3059 | 120 | (0,0,−1) 00 | (0,1,−1) 10 | (0,1,−2) 11 |
| u14 / u51 | (x,y,z,h) | 0.0000 | 155 | (0,1,−1,0) 11 | (0,0,−1,0) 01 | (0,0,0,0) 00 |
| u26 / u30 | (y,−x,−z) | 0.2000 | 144 | (0,−1,0) 00 | (−1,−1,0) 10 | (−1,0,0) 11 |
| u26 / u48 | (−x,z,y,h) | 0.1247 | 158 | (0,0,0,0) 00 | (−1,0,0,0) 10 | (−1,0,0,1) 11 |

**u01.** The former split on any zero was equivalent to an inverted single-shard test from the worked layer under independent axis classifications. In the new world a gap needs a forward neighbour in a directed cycle. Keep the empty depth. Reversing X alone stops the split while every absence stays fixed. Another contrast holds the missing Y at zero and reverses Z instead. This separates the law from its closest current comparison, u77, at the same preparation.

**u07.** The earlier inner cube reduced to testing membership of a forbidden class on any axis, just as in B11. The new seam closes on the first stitch and a second undoes it. Moving a second end next to the middle at (0,−1,0) undoes the stitch even though the middle reading still has a different parity from the ends. Moving the middle alone to zero restores parity agreement without making a stitch. Both changes stay inside the old cube.

**u21.** The former donor test became u18 after relabelling the unsigned input classes. The new sound experiment carries a seed one step with a current and tests for arrival at either of two reflected roots. At (−1,0,1), reversing the root preserves arrival yet changes the sign relation in P2. From (0,0,1) a current establishes arrival. Increasing its strength or changing its direction while the seed starts at the centre keeps arrival possible. Only the strongest current outranks both other readings in u18. The [two-way tests](quotient.md) retain the old equivalences as positive controls.

**u05.** Halving a reach can cut through a mark or through the space between marks. The three cut types must agree. The two complete constructions compare even gaps or count unlike pairs. At (1,1,−1) a change of depth to −2 takes one cut to a mark. At (2,0,−2) all three reach marks despite unequal lengths. The first test preserves the two earlier sounds. The second defeats a demand for three equal lengths. Unlike u28, no nearest separation is required.

**u08.** Every moving donor needs exactly one absorbing unit, even for a long movement. One can count donors or separately check whether any motion needs absorption and whether exactly one donor moves. At (−1,0,−1) and (−1,0,−2) a single unit suffices. At (−1,−1,−2) the second donor breaks the balance. Even (0,0,0) works because there are no unmatched units. This mechanism admits 43 successful exploration positions. Its inputs can be independently reflected without changing that balance.

**u14 and u26.** The three addresses (0,1,−1) and (0,1,−2) have the same cyclic order. In u26 the last leg changes from two backward steps to two forward steps through the join, reversing the net direction. In u14 ties prevent a cycle. In u26 a stationary leg and one forward step suffice. A real relation remains between u14 and two other tools. On all 125 triples, u14 agrees with the conjunction of distinct names in u06 and a single descent in u51 at a neutral pulse. Neither old solution works alone. Reusing them requires combining the two observations and fixing the earlier pulse.

## Verification and limits

The [independent enumeration](../test/close.test.mjs) checks the 39 rows and the u40 comparison with H2. It repeats all 288 input translations in both directions. This gives 23,040 directed translations on 375 setups each, including the option to exchange the two events. These are 8,640,000 comparisons using repeated finite inputs. Each minimum error count and maximum absolute correlation must agree with the pair screen. The test also plays the three public controls printed in every row and checks for new pairs above the review threshold.

The screen covers axis permutations, sign changes, pulse reorderings and event reversal. Structural review also caught mechanisms obscured by a change of units or a repeated operation. No finite list of translations proves originality. These are model comparisons. They do not measure whether a player experiences two worlds as familiar. Recheck the controls after changes to the release or reservation rules.
