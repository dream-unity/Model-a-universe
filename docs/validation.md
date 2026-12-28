# Original validation run

The deliverable is the [offline game](../Model-a-Universe.html) and its [source](../src). These measurements precede the authorised public preview. See the [follow-up results](follow-up.md) and [section audit](coverage.md) for the later changes. This report describes automated evidence. No participant study was performed.

## What the build contains

The catalogue has **110 playable investigations, eleven at each of the ten levels**. Every one passed the local authoring checks. The six worked examples, archived editions and rejected proposals are excluded from these counts. Each row below covers two constructions per world. The last column counts successful plans among all legal assessment routes. A valid route must preserve any required protection through every intermediate state.

| Level | Task tested | Sight | Sound | Both | Legal setups | Successful routes / legal routes |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | Find a condition that changes an event | 9 | 2 | 0 | 1,375 | 26 / 44 |
| 2 | Preserve a property, then break it | 9 | 2 | 0 | 1,375 | 24 / 44 |
| 3 | Design a controlled comparison | 9 | 2 | 0 | 1,375 | 25 / 44 |
| 4 | Combine evidence from both senses | 0 | 0 | 11 | 4,125 | 22 / 44 |
| 5 | Recover a hidden condition at a second site | 6 | 2 | 3 | 4,125 | 24 / 44 |
| 6 | Recover a unit across a transformation | 6 | 2 | 3 | 4,125 | 22 / 44 |
| 7 | Test a disturbance with a second instrument | 6 | 2 | 3 | 4,125 | 11 / 22 |
| 8 | Give one control two uses and preserve a second effect | 6 | 2 | 3 | 4,125 | 23 / 44 |
| 9 | Defeat a local account at its boundary | 6 | 2 | 3 | 4,125 | 25 / 44 |
| 10 | Construct a remote effect while preserving a second one | 6 | 2 | 3 | 4,125 | 85 / 224 |
| Total | 110 worlds | 63 | 18 | 29 | 33,000 | 287 / 598 |

The [assessment contract](fairness.md) specifies the exact horizon and the comparison needed at each level. The player starts with no author-provided vocabulary. The finite instrument offers three five-position axes and, from Level 4, a three-position preparation. The first settled effect has two states. Levels 8 and 10 also have a protected rim. Level 7 has a downstream tracer. This shared structure makes exhaustive checks possible and limits the range of physical interactions. A pass establishes agreement within the declared domain.

## Run the checks

Use Node.js 20 or later. Run the commands at the repository root with a local Chromium path. The browser tests use isolated temporary profiles. The development records contain solutions.

```sh
npm ci
export MAU_BROWSER=/path/to/chromium
npm run verify
npm run author -- --demo
npm run author -- --recode
node lab/quotient.mjs
npm run test:smoke
MAU_FILE=1 MAU_INTERRUPT=1 npm run test:browser
npm run test:journey
```

On Node.js 24.24.0 with Chromium 143.0.7499.0, the test suite passed 97 tests with zero failures and zero skips. The supplied checks and the authoring and offline build comparisons also passed. The [performance report](performance.md) gives the commands for the longer, timed tests and [measurements for each investigation](frames.csv). The [authoring guide](authoring.md) covers adding, screening and versioning a law.

## Results by requirement

### Supplied checks and the worked examples

The supplied JavaScript was preserved verbatim as [Model-a-Universe-Checks.mjs](../test/Model-a-Universe-Checks.mjs). The command `npm run check:brief` passes the [adapter](../test/adapter.mjs) as its argument. It exercises the game's actual progression function and the six separate [development simulations](fixtures.md). All seven checks passed.

| Check | Observed coverage |
| --- | --- |
| Progression | 2,970 state and result combinations, 918,170 histories and the boundary examples |
| Layer | 32 shard sites, 252 legal placements over 36 pearl pairs |
| Room | Zero, one and two passages, with translations along all three axes |
| Garden | 26,880 reachable states and 537,600 one-action extensions |
| Voice | Rotations, reflections and all 24 permutations |
| Weight | Target changes and 135 unit line sums |
| Futures | Four complete partitions and a witness against the equal-distance account |

The adapter alone cannot check navigation, creative reasoning, persistence or the campaign. [Independent tests](../test/fixtures.test.mjs) exercise the reserved examples and their rival explanations. They stay outside the player.

### Inquiry and solvability

- The [browser recording](browser-investigation.json) captured the two readings and their predictions while the outcome was still absent. The test reloaded the page, then revealed the observation and confirmed the verdict. The [replay check](../test/recording.test.mjs) compares the original commitment with the eventual submission, checks the timestamp order and grades the saved model again. The separate [authoring recording](investigation.json) uses logical ticks.
- Each of 110 worlds has two constructions and distinct separating tests. The compiler and simulator agree over every legal placement for each construction. The [campaign checks](../test/campaign.test.mjs) also exercise a false model with correct hand-entered predictions, a wrong forecast and failed interventions separately. An incomplete draft and an unresolved observational ambiguity do not change progress.
- For 407 independent inputs across the catalogue, dropping one input while holding the rest fixed fails on both an exploratory and a withheld comparison. The [scene checks](scene.md) measured 330 projection pairs, 5,000 placement checks and 110 listener outlines. The [sensory checks](sensory.md) test the signals at normal, half and quarter speed. In the 29 combined investigations each missing channel leaves an alternative explanation over 10,406 available recordings.
- For Level 7, 28,875 legal trajectories exercise an independent [post-measurement instrument](witness.md). The secondary instrument depends on the declared geometry of the chamber. The test cannot rule out an imagined instrument that falsifies every other observation too.
- At Level 10, 35 destinations succeed in only one of the two move orders. The tests evaluate both orders, including failures where the destination itself would be acceptable. See [upper-level investigations](high.md).

### Originality and supply

The [register](register.md) compares the 5,995 current pairs and 2,420 current-to-earlier pairs. The latter cover six finite projections of the worked examples and sixteen retired proposals. Direct comparison examines 288 input transformations and both event polarities. The [close comparisons](close-matches.md) also replay the listed experiments. The [classification audit](recode.md) covers 17,292 directed questions. All 48 transfers under its shared monotone recodings lead to earlier entries. A [separate test](quotient.md) permits different classifications on each axis. It found five two-way matches among all 8,646 pairs in the extended register. None connects two active entries. Four involve only historical entries. The fifth reproduces the reason the old donor draft was withdrawn. These comparisons have defined limits. A different algebraic transformation or a shared human strategy may still escape detection.

The isolated authoring demonstration holds u110 out from the other 109 worlds, admits it to an exhausted Level 10 queue, records one eligible result and rejects renamed, rescaled and padded copies. A separate test starts each level with ten candidates, recognises the first, exhausts the rest, supplies the eleventh and grades it. Promotion, demotion, switching modes and re-entry share one encounter history. Supply planning is an offline authoring operation. A depleted level waits for a reviewed update or allows labelled practice.

### Interaction and recovery

In a continuous run, the browser opened the standalone HTML file with networking disabled. The unmodified game drew each investigation into one synthetic fieldbook. After 45 correct results it reached Level 10. Eleven more exhausted that level with a one-correct streak. The same profile used fixed sessions to play the remaining six worlds at each of Levels 1 through 9. The test confirmed all 110 first results, recovered the original result after each of 11 reloads, exhausted each queue, kept the adaptive level and streak intact and detected no network requests. The [journey test](../test/journey-browser.mjs) reads world identity and counters to select a scripted solution. All input goes through the game's controls.

Browser checks covered actual taps, keyboard controls, high contrast, reduced motion, the sound trace, muted and unavailable audio, a model built by drawing regions, incorrect submission, repair and preservation of the first verdict. The accessibility run made 264 checks over 36 browser profiles. The [storage tests](continuity.md) separately exercise a submission interrupted between commits, competing tabs, a late result, obsolete drafts, a recreated profile and an older saved edition. Progress is local to this browser and origin. Clearing site data can remove it. There is no cross-device account or network resupply.

## Failures found and changes made

| Observation during development | Change and check |
| --- | --- |
| An immediate reload could lose a newly entered mark before IndexedDB started writing. | Journal the edit first. Confirm identity, revision, generation and writer before recovery. Repeat a fast reload and interrupt a final submission. |
| Adding a note to an original result could replace a newer practice draft. | Keep the result snapshot separate. Reopen live and archived practice after saving notes, a claim and a rehearsal. Retain the original verdict label. |
| A narrow sound panel could overflow its column. | Allow the instrument column to shrink. Repeat the small-screen and unavailable-audio checks. |
| Separate experiments could accidentally satisfy a requirement meant to test a connected comparison. | Require a shared control or the same repeated contrast. Replay the relevant measurements before accepting them. |
| A second display of the measured signal could not distinguish a disturbance from a display error. | Test a path through the retained geometry after the measuring instrument leaves. |
| The same insight solved two pairs of investigations after reclassifying the inputs. | Retire the inner cube and donor test. Replace them with the seam and two-root experiments. Preserve the earlier editions and use them as positive controls in the two-way comparison. |
| A wider comparison also matched the original opening to one projection of the worked layer. | Make the direction following an absence essential. Replay the full campaign. Verify that reflecting one axis now has a counterexample while a cyclic permutation preserves every outcome. |

## Human evidence and open questions

Human-tested investigations total **zero**. The editor demonstrations are scripted solutions. They show that construction is possible without code in the game. They cannot establish that an unfamiliar player can discover these models unaided, that the levels feel sufficiently distinct, or that difficulty rises at constant sensory effort. Several worlds share a rendering family, common laboratory controls and a finite vocabulary of outputs. Independent review of composition, sound, accessibility and repeated strategies remains necessary.

An unaided session should establish whether the opening mystery and first meaningful action can be found in a minute without imposing a time limit. After the trial, ask which experiment changed the player's model, what new distinction they created and what it let them cause. Compare unaided discovery, revisions and transfer at adjacent levels while recording sensory difficulty separately. No IQ or general cognitive improvement is inferred.

The recorded runs used Chromium on a shared Linux host. Physical phones, Android tablets, iOS Safari, Firefox, screen readers, real speaker timing, GPU memory and sustained 60 FPS across hardware remain unverified. The [timings](performance.md) separate measurements from targets. The [public preview](https://www.philosophyofintelligence.life/model-a-universe/) was subsequently authorised and verified.
