# Review of shared input classifications

A five-tick instrument can conceal a much simpler old solution. A sum of three signed values becomes a majority vote if each positive reading contributes +1 and every other reading contributes −1. In this register `retired-B6` can therefore be solved by `u02` after a shared change of scale. The reverse transfer fails. Keeping a complete truth table helps detect the trick even if the authored editor graphs look different.

Run these commands from the project root. They read the local author register and do not alter the catalogue.

```sh
node lab/recode.mjs
node lab/recode.mjs --pairs
node lab/recode.mjs --profiles
node --test test/recode.test.mjs
```

The default summary shows every exact transfer, including historical targets, and separately lists transfers into active targets. `--pairs` includes both directions between every two different IDs. Empty matches mean that no setting in this search reproduced the target. `--profiles` gives the necessary cut positions on X, Y and Z and the number of feasible target partitions, including input signs, for two and three classes respectively. Its slice counts give the number of distinct complete behaviours seen when each axis is varied.

For authoring code, call `recodeSummary(books.map(prepare), register)` from `lab/recode.mjs`. The underlying `recode(current, history)` also returns the complete `pairs` and `profiles` arrays. The examples in `activeMatches` include public controls where available. Check `contrast.checkedReservations` before describing a control as public. An unprepared world has no protected-site list. A null control means this search found no single-axis pair meeting all of the control requirements.

## What is searched

For a target placement (x,y,z,h), reflect any subset of the spatial axes around zero. Apply one shared nondecreasing classification to the three signed readings. Use exactly two or exactly three distinct integer outputs from −2 through 2. Permute the three classified axes, reflect any subset of them again, and feed them into the source law at the original pulse. Try both the original and the opposite primary outcome. An exact transfer must work on every placement and every pulse, including reserved cases. A world without a pulse is extended with the same result at all three pulses.

| Classes | Cuts from four boundaries | Output levels from five ticks | Shared classifications | Settings including signs, permutations and outcome inversion |
| --- | ---: | ---: | ---: | ---: |
| Two | 4 | 10 | 40 | 30,720 |
| Three | 6 | 10 | 60 | 46,080 |

The 76,800 settings per direction count parameter choices. Symmetries can produce the same actual mapping more than once. No choice can independently change a cut or a distance scale on just one axis. The search preserves the pulse, and the guard cannot obscure a transfer of the primary event.

In each example, `before` gives input signs in target order. A cut marks the last tick of its bin. `values` lists the source levels in ascending order. `order` names the classified target axis read by each source axis, indexed from zero. `after` gives source-axis signs. `applyRecode(example, point)` constructs the source placement. Apply `inverted` to the source event to obtain the imported prediction.

## Why the reduction is exact

1. For each spatial triple, store all three outcomes in pulse order as one digit between 0 and 7. There are 125 such digits. A boundary is necessary if changing one tick across it changes even one digit with the other coordinates fixed.
2. Every candidate classification is specified by its cuts and its output levels. A missing necessary boundary is fatal. Under a reflection, a cut at tick c moves to tick −1−c. This rule applies separately to each signed input before checking the shared cuts.
3. When all necessary boundaries are present, the target is constant inside every product of three bins. A path between any two sites in the same product can move one tick along one axis at a time without crossing a necessary boundary. One representative per product therefore suffices.
4. Record those representative digits in a fixed order. For each source, sample the matching ordered grid of levels under every permutation and set of source-axis signs. Complement every digit if the first outcome is one. Equality of the resulting complete strings is necessary and sufficient for exact transfer up to a single global outcome inversion.
5. Count matching settings by multiplying the multiplicities on both sides of each matching string. Store one executable example per successful direction and class count. The test replays every reported example over all 375 placements. It also compares the compact count against exhaustive direct enumeration on an asymmetric synthetic pair.

## Results

The local review snapshot contains 110 active worlds and 22 historical entries, including six finite projections of worked examples. There are 8,646 unordered pairs and 17,292 directed questions. The compact comparison covers 1,328,025,600 parameter settings. All 48 exact transfers found under these shared monotone classifications lead to historical targets. No direction into a current world succeeds under this particular test. No match was found in both directions.

The table lists every matched target and every source whose solution transfers to it. “Both” means the transfer works with either class count. It says nothing about reversing the transfer. The full pair report includes one explicit mapping per successful class count, its multiplicity and the result of looking for a transfer in the other direction. Re-run the command when the register changes.

| Target | Sources using two classes only | Sources using three classes only | Sources using both |
| --- | --- | --- | --- |
| retired-B11 | — | u12, u13, retired-B10 | — |
| retired-B9 | — | u12, u19 | — |
| example-1 | u02, u03, u04, u09, u11, u14, u16, u17, u22, u23, u25, u42, u103, example-2, retired-B7, retired-H1, retired-P1 | — | u18, u20, u27, u32 |
| example-4 | u27, u30 | — | u08, u31, u32, example-1, retired-B8 |
| retired-B8 | u03, u23, u27, u50, u58, u76 | — | u13, retired-B1 |
| retired-B6 | u74, retired-P1 | — | u02, u16, u23 |
| retired-B1 | — | u50, u76 | — |

### Reproducing the earlier collisions

The following rows preserve witnesses from the original editions of B11, B9 and B10. Current historical projections have no assessment reservations. Each row lists two placements, then the source inputs after recoding. H is zero. Two digits give the observations in row order. The final column applies output inversion when required. A single triple in the recoded column means the two inputs merge into one. In the last row they remain distinct but lose the outcome difference.

| Target ← source | Public placements before | Source before | Target before | Source placements after | Source after | Imported |
| --- | --- | --- | --- | --- | --- | --- |
| retired-B11 ← u12 | (−2,0,−1), (−1,0,−1) | 10 | 11 | (−1,0,−1) | 00 | 11 |
| retired-B11 ← u13 | (−2,−1,1), (−1,−1,1) | 01 | 00 | (−1,−1,1) | 11 | 00 |
| retired-B11 ← retired-B10 | (−1,−2,1), (−1,−1,1) | 01 | 00 | (−1,−1,1) | 11 | 00 |
| retired-B9 ← u12 | (−2,−1,0), (−2,0,0) | 10 | 00 | (−2,−1,−1) | 00 | 00 |
| retired-B9 ← u19 | (−2,0,0), (−2,0,2) | 01 | 00 | (−2,0,0), (−2,0,1) | 00 | 00 |

**The retired-B11 transfers.** Map each reading to its sign in {−1,0,1} and invert the event. On that restricted input set, length three in u12, strict triangle inequalities in u13 and the nonzero middle reach fitting both donors in retired-B10 all require three nonzero readings. The decisive experiment in retired-B11 is to add or remove a missing direction. Solving the other three laws also requires recovering the lost amount, whether by trading distance, testing a strict tie or isolating the smaller donor.

**The retired-B9 transfers.** Split the five readings into {−2}, {−1,0,1} and {2}. Give those bins levels −2, −1, 2 for u12. The route costs exactly three only when all readings are interior. For u19 give them levels −2, 0, 1. Only an all-zero recoded triple can have equal and opposite extrema. The former inner-cube experiment determined whether a single face is occupied. The other two experiments require retaining the actual lengths or the balance of the two ends.

**Why reversal fails for these five mappings.** A slice fixes one tick of one axis and records every outcome as the other inputs vary. Both retired-B11 and retired-B9 have two distinguishable slices per axis. Each of u12, u13 and retired-B10 needs three per axis. The extrema in u19 need all five. Applying separate functions to individual coordinates can only merge existing slices. Permuting axes or reversing the output cannot increase the slice counts. The richer native distinctions are therefore essential even if the proposed reverse mapping could be non-monotone.

**What was rejected.** In retired-B8 a negative reading became zero and every other reading became one. The old rule retired-B1 then counted one absent reading. The decisive intervention remained counting exactly one marked axis. The retired-B6 majority likewise reduces to the signed sum after a binary division of the inputs. These examples motivate reviewing the invention itself even when a mathematical transfer goes only one way.

A separate [two-way comparison](quotient.md) drops the shared monotone constraint and allows each axis its own classification. The former versions of u01, u07 and u21 were retired as B11, B9 and B10 after that test and comparison with the worked layer. See the [controlled comparisons](close-matches.md).

### Supplementary check outside the monotone search

The half-step rule u05 reduces to the equal-spacing rule u15 after assigning +1 to even readings and −1 to odd readings. On a line containing only those two values, three terms can have equal signed gaps only if all three agree. This recoding alternates as the tick increases, so it is a separate test. The test suite checks it at all 125 legal triples.

| Public triple | Native u05 | Native u15 | Public input to u15 after recoding | Imported answer |
| --- | ---: | ---: | --- | ---: |
| (−2,0,2) | 1 | 1 | (1,1,1) | 1 |
| (2,0,2) | 1 | 0 | (1,1,1) | 1 |
| (−1,0,1) | 0 | 1 | (−1,1,−1) | 0 |

From the first row, reflecting a single endpoint preserves every parity and breaks the signed progression. Instead move both endpoints inward one step and the progression survives while the half-step classes disagree. In u05 independent even changes to the readings are harmless. In u15 the changes must preserve the middle as the exact signed midpoint. Its five slices per axis cannot be recovered from the two in u05. The shared binary special case leaves distinct decisive comparisons in native play.

A transfer is a prompt to review the law and the investigation. This report neither approves candidates nor declares them duplicates. When transfer works both ways, all distinctions affecting the primary event survive, even if equivalent individual settings merge. Admission still requires reviewing what the player must invent.

## Limits

This test covers a specific kind of exact reuse. It cannot establish originality. Different non-monotone recodings, independently chosen scales, stateful edits, transformed pulses, algebraic substitutions and the same decisive experiment can all fall outside its search. The six worked examples use finite comparison projections in `lab/reserved.mjs`. A projection can coincide with another law even when the full worked mechanism differs. A match warrants examination of the transfer, its direction and the complete mechanisms. A clean result still requires the wider comparison and human review.
