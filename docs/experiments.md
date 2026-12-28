# Distinguishing rival readings

**Author material with answers.** Run `node tools/author.mjs --inspect u01` and read the `experiments` field. Substitute another ID to inspect any candidate. The same checks run in the workshop review. They never select a player's tests or affect a verdict.

## Read a record

1. Start with `common`. Each editor expression fits this public opening. The hypotheses cover the proposed law, the authored rival and reductions that hold one input at its initial value. Expressions that agree on **every public setup** share a row and list their aliases.
2. Collect the primary event at each setup in `panel`, resetting between observations. The panel is chosen from forecasts before comparison with observed results. Each entry includes the actual sensory trace.
3. Compare the resulting sequence with each reading's `wouldFavour`. Only one reading in this list predicts that sequence. The first conflict that rules out each alternative appears in `refutation`. When the observations fit none of the sequences, reopen the hypothesis list.
4. Inspect `contrasts` for two independent ways to challenge the authored rival. Each starts where both readings agree. Move just the named input to the test position. The two comparisons use different inputs and share no setups. Where possible one changes only the rival's forecast and one changes only the model's forecast.
5. Inspect `impossibility`. A public example exposes a reading that predicts an event the law forbids. Hold only the listed inputs fixed. The workshop checks every completion of the remaining inputs, including reserved settings, and counts the public subset separately. Removing each constraint admits the event again. Each `release` witness says whether the player can reach it in free exploration.

## Example from u01

All five readings predict a split at (1, 1, 0). The history input is inactive. Each column below is a new placement after reset.

| Reading | (−2, 1, 0) | (1, 1, −2) | (1, 0, 1) |
| --- | --- | --- | --- |
| Directed ring | 0 | 0 | 1 |
| Empty depth suffices and is required | 1 | 0 | 0 |
| X stays at 1 | 1 | 0 | 1 |
| Y stays at 1 | 0 | 0 | 0 |
| Z stays at 0 | 0 | 1 | 1 |

The observed sequence is 0, 0, 1. The first placement alone rules out empty depth as sufficient. The third rules it out as necessary. With X fixed at −2 and Y at 1 the split cannot occur at any of the five depths. A gap in Z can release only X, which points backward. Neither X nor Y is empty.

## Scope and verification

A panel must distinguish all pairs of competing readings, even pairs that both contradict the simulator. Each placement covers the pairs on which its forecasts differ. The workshop searches by increasing number of placements until the union covers every pair. It can retain one placement per identical split and visit each union once because future coverage depends only on that union. Ties favour fewer inputs changed from the opening.

Run `node --test test/experiments.test.mjs` for a separate check against the shipped catalogue. This test tries smaller panels by enumerating distinct response rows and comparing forecast strings. It replays the contrasts and checks the exclusions against the full legal domain.

Minimality applies to a fixed panel of public, binary primary outcomes for these particular competing readings. Other models can fit those data. The rim, full model equivalence, protected plans and locked player predictions have their own checks. The experiment record provides technical evidence for review. It cannot establish that people find a rival compelling, discover the mechanism unaided or experience it as unfamiliar.
