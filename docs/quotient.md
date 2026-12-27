# Can two laws solve each other after regrouping the ticks?

This developer check compares **primary events** at every placement. It allows an arbitrary function from the five ticks to the five ticks on each axis independently. A function can identify nonadjacent ticks, reorder them or omit some entirely. The three spatial axes can trade places. A single permutation of the three pulse labels and a single exchange of the two event labels are also allowed. Each change stays fixed across the entire experiment.

In the reviewed catalogue, **none of the 5,995 unordered pairs of 110 active worlds admits a transfer both ways** under these rules. The full register adds 22 entries for an extended 8,646 comparisons. Five pairs match. Four are entirely historical, involving pairs within the group of example-1, B11 and B9, and the pair B8 and B1. The fifth joins u18 to the retired B10. B10 was removed because of that match. This check runs offline and has no role in player assessment.

```sh
node lab/quotient.mjs
node --test test/quotient.test.mjs
```

The command prints the active and extended audits. The tests fail if a new active match appears, the earlier positive controls stop matching or an additional transfer into the historical register appears. They also compare the classification method with an independent enumeration over all 256 Boolean functions of three binary inputs.

## Which experiments were reused?

**B11, the original u01, and the worked layer.** The layer projection records whether the shard prevents motion. It is true when the first two grid readings are nonpositive and the last is positive. Feed it 1 on an empty X or Y and 0 elsewhere, then give it 0 on an empty Z and 1 otherwise. Reversing the result recovers the old split on any zero. In the other direction give B11 a 1 on each of the layer’s three permitted classes and a 0 elsewhere, then reverse its answer. This equivalence concerns the scalar projection. The full multi-pearl problem has further actions. We discarded the old split even on this narrower evidence.

The current u01 requires an empty span followed by a forward one around a directed cycle. An unchanged gap can now lead to different outcomes as the following direction turns. The former absence test is insufficient.

**B11 and retired-B9, the original u07.** In B11 any zero releases the event. In B9 every coordinate must avoid the outer faces. Each axis needs just two classes. Classifying a single reading by whether it belongs to the forbidden set solves both investigations.

* To predict B11, give B9 a 2 for each zero and a 0 for each other reading. Reverse its prediction.
* To predict B9, give B11 a 0 for each outer face (−2 or 2) and a 1 for every interior tick. Reverse its prediction.

The replacement u07 asks whether exactly one end is a unit away from the middle. Its five tick values have five distinct behaviours on each axis. Merging the two exterior faces already loses information about which neighbour they can reach.

**u18 and retired-B10, the original u21.** Write a, b and c for the magnitudes of x, y and z. The u18 event needs a greater than both b and c. B10 needs a positive b no greater than either a or c. Define r on magnitudes by r(0) = 0, r(1) = 2 and r(2) = 1.

| Prediction required | Source | Triple supplied to source | Event |
| --- | --- | --- | --- |
| u18 | B10 | (2 − b, r(a), 2 − c) | Keep |
| B10 | u18 | (r(b), 2 − a, 2 − c) | Keep |

At zero the distinguished reach fails either test. Otherwise, r(a) ≤ 2 − b means 3 − a ≤ 2 − b, precisely a > b on this integer grid. The same comparison works for c. Both laws therefore used one distinguished reach to test the other two after separate changes of scale. The replacement u21 moves a signed position by the direction of a current and checks for a landing on either of two reflected roots. It retains three classes on X, **five on Y** and three on Z. The old comparison used three per axis.

The tests verify each displayed transfer on all 125 legal triples. They also independently recover witness maps and replay those maps both ways across the full pulse extension.

## Why reducing the tables is exact

1. Fix a tick on one axis. Record every primary outcome in order as the other two readings and the pulse vary. Two ticks belong to the same class exactly when these complete slices agree. For a static world repeat the neutral-pulse result at all three pulse labels.
2. Keep one representative per class, separately on X, Y and Z. Replacing any tick by its representative cannot change the outcome. Applying this argument successively to the other coordinates also preserves every difference between distinct classes. The smaller table is the quotient.
3. Suppose the source solves the target. Two distinguishable target ticks must be sent to distinguishable source ticks, since all other inputs in the distinguishing experiment stay identical. Hence the number of target classes on each axis is at most the corresponding source count. The product of the three counts is unchanged by an axis permutation. If a reverse transfer exists, both products must be equal, forcing equality on each paired axis.
4. Representatives of the target classes must therefore reach every source class exactly once. Any other tick in the same target class must land in the same source class as its representative. A different choice would collide with a distinguishable target class. The reduced tables must agree up to axis order, bijections of the individual classes, pulse order and event exchange.
5. Conversely, any such agreement gives a transfer in each direction. Choose one tick in each destination class and use the inverse class bijections for the return trip. This requires no inverse on the original ticks. The class sizes may differ.

Each spatial cell stores its three pulse results in one three-bit digit. For each permitted pulse and event orientation the program compares the sorted digits in each reduced slice, allowing the slices and axes to reorder. A different summary rules out equality. The current active scan eliminates all pairs at this step. Equal summaries only make a pair a candidate.

For candidates, the program tries each compatible axis order and the class permutations on the two most constrained axes. Once those are chosen, every slice on the last axis has at most one exact match because duplicate slices were removed. It compares all cells in order. No similarity threshold or probabilistic fingerprint enters the decision.

The tests include two different order-four group tables whose slice counts agree but whose cells cannot be aligned. A separate direct enumeration checks all 32,640 pairs of the 256 Boolean functions of three bits against permutations and exchanges of binary labels. The two methods agree on all pairs across the 14 equivalence classes.

## Reading a witness

Import `quotient(worlds)` and `applyQuotient(mapping, point)` from `lab/quotient.mjs`. Pass `{relabelPulse:false}` as the second argument to keep the pulse fixed. The report gives the number of unordered `pairs`, the number of `candidates` surviving the summary check and the exact `matches`. Each match lists the raw tick groups, a `forward` mapping predicting the left law from the right and a `reverse` mapping predicting the right from the left.

For target axis i, `to[i]` is the source axis and `coordinates[i][tick + 2]` gives the reading to supply. `pulse[h + 1]` gives the pulse in the extended table. The helper uses the legal neutral pulse for a static source. Apply the source law to the returned placement and reverse its primary bit if `inverted` is true.

## Limits

The [shared-scale check](recode.md) looks for **one-way** transfers with shared monotone binary and ternary scales. For instance u12 on signs alone, with its answer reversed, predicts B11. The missing length information prevents the reverse. Such restrictions still merit review. Here, different scales on the axes and nonmonotone changes are allowed, but a match requires a solution in both directions.

This screen cannot rule out reuse through combinations of axes, pulse-dependent coordinates, discarded pulse labels, history-dependent strategies or other changes of representation. It ignores guard conditions, intervention goals, evidence channels and visual design. Mathematically different laws may still ask a player to make the same discovery. See the [controlled comparisons](close-matches.md) for the wider design review.
