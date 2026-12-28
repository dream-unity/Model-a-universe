# Follow-up verification · 28 December 2026

The [public game](https://www.philosophyofintelligence.life/model-a-universe/) was checked in Chrome. The address without the final slash resolved to the same game. A Level 1 session resumed with its original recording after reload. The new definition tool appeared under Compare. Verification returned to Observe without making a scored submission.

The [player source](https://github.com/dream-unity/Model-a-universe/commit/a0be0182182fa19960a7c3396b5864946ac78a48) and [published file](https://github.com/dream-unity/Model-a-universe/commit/40cb5efdecbb96b35eae60fafade9dde5636e993) use the same standalone HTML. Only the game link changed in the [site update](https://github.com/dream-unity/Philosophy-of-intelligence/commit/aee73d7707f959c4805e9044d3a1367445b9cf3f). The earlier working release remains in history. The authoring server, tests and reference instruments are excluded.

## New evidence

- The developer review now distinguishes 624 behaviourally distinct proposed readings across 110 investigations, grouping three aliases within their worlds. Each world has two disjoint, controlled refutations. The [minimum experiment sets](experiments.md) distinguish these selected rivals in two to four placements. The verifier does not reveal those placements to players.
- Updated the descriptions of 63 worlds to agree with their executable laws, alternatives and interventions. Regeneration left the production catalogue, edition manifest and example recording byte-identical to their pre-correction versions.
- [Creative comparison tests](../test/distinction.test.mjs) catch shifted boundaries on the same measurement and collections of individually switched points. Existing unversioned seals replay under their original contract. New [guided definitions](../test/definition.test.mjs) become editable rows. A player can undo the whole edit.
- Both successful constructions for every world support [changing the first event](../test/redirect.test.mjs) with the past held fixed, for 220 checks. The saved recording contains the opening, changed placement, successful model, mark and question. The world and its edition are verified again on replay.
- The offline [transfer session](../test/transfer-browser.mjs) earned two verdicts in the editor, checked matched raster output, compared narrow and wide layouts, restored a proof after reload and replayed a failed import. [Adjacent pair checks](../test/transfer.test.mjs) include the final-to-first comparison. A new public counterexample may be generated only for two archived, successful submissions. No assessment point is suggested.
- The desktop and touch [intervention test](../test/browser.mjs) restored a recording through reload and archived review. Touch and keyboard [guided editing](../test/paths-browser.mjs) covered a reversible comparison, a drawn model, a corrected error and the original verdict. These follow-up runs cover different staged releases. The earlier [full-campaign journeys](validation.md) and [660 event windows](performance.md) predate these changes.
- The original parallel test run timed out at the first settings click in one Chromium witness test. The unchanged test passed separately at its original timeout. The final command schedules test files serially to avoid competing headless sessions.
- `MAU_BROWSER=/tmp/chromium npm run verify` passed 132 Node tests with zero skipped, the seven supplied groups with the game adapter, the authoring checks for all 110 worlds and an exact rebuild of the 282,871-byte standalone file. The [original validation](validation.md) describes the previous 97-test run.
- The [final editor sample](../test/editor-browser.mjs) completed two alternative constructions for each of 11 worlds spanning the ten levels. All 22 investigations passed using ordinary controls, one desktop and one mobile-sized browser context per world, with motion reduced. Each context had a single-world queue. Run `npm run test:editor -- u01 u16 u23 u34 u45 u56 u71 u78 u89 u100 u109` with the same browser setting. The [fixture exercise](../test/workshop-browser.mjs) also passed all six developer instruments at both 360 and 1366 pixels.
- The [playtest tool](playtesting.md) isolates 19 worlds for the opening and nine adjacent-level comparisons. The checker confirmed both orders, separate origins and agreement on all 5,625 assignments of the inputs. A Chromium check opened and reloaded Level 8 followed by Level 7 in the same browser profile on separate local origins. These are checks of the tool. No participant results are included.

## What the performance measurements show

These are single runs of the local module build in headless Chromium 143.0.7499.0 on a shared Linux host. [Raw measurements](measurements.json) include every profile and frame summary. The [earlier run on this host](before.json) preceded the change to park the title and reuse matching rendered frames. The host experienced variable load, so differences do not establish a speedup. First content, menu readiness, input times and clock offset are in milliseconds. The input interval ends at the next browser frame callback. Clock offset compares the first visible label against Web Audio scheduling. Physical output latency, total graphics memory and real network delays are outside this measurement.

| Profile | First content | Menu ready | Input median | Input p99 | Max sampled JS MiB | Clock offset |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| desktop | 492 | 1566 | 50.8 | 1100.2 | 5.4 | 14.8 |
| desktop-max | 216 | 878.6 | 60.3 | 964.2 | 5.6 | 75.8 |
| phone | 348 | 1645.8 | 61.8 | 396.7 | 5.7 | 26.5 |
| phone-max | 244 | 1011.1 | 41.6 | 220.7 | 5.2 | 6.1 |
| uhd | 460 | 1435.6 | 85.2 | 850.4 | 5.8 | 38.1 |
| uhd-max | 848 | 1628.8 | 150.6 | 3022.6 | 4.6 | 14.8 |
| slow-phone | 696 | 3364.2 | 59.2 | 307.1 | 5.2 | 17.7 |

Desktop and UHD use 1920 × 1080 CSS pixels at densities 1 and 2. Phone uses 390 × 844 at density 3. Slow phone uses density 2, 150 ms emulated network latency and a 1.5 Mbit/s download limit. The maximum profiles force full detail subject to the canvas size cap. The experiment covers one world, then a second world for the audio clock check. On a desktop with paired views the recorded result width is for one view.

| Profile | Opening raster | Opening FPS | Decisive FPS | Result FPS | Slowest 1% mean, ms for opening / decisive / result |
| --- | --- | ---: | ---: | ---: | --- |
| desktop | 1263 × 809 | 30.7 | 39.3 | 26.3 | 217.7 / 77.8 / 340.6 |
| desktop-max | 1263 × 809 | 28.1 | 24.7 | 28.9 | 173.1 / 221.5 / 137.3 |
| phone | 1053 × 861 | 32.5 | 39.4 | 23.1 | 192.3 / 117.8 / 257.3 |
| phone-max | 1053 × 861 | 29.5 | 24.2 | 25.3 | 158.6 / 227.7 / 181 |
| uhd | 2526 × 1618 | 14.8 | 21.6 | 14.8 | 458.1 / 378.9 / 262.6 |
| uhd-max | 2526 × 1618 | 0.9 | 54.2 | 17.5 | 1439.1 / 116.5 / 650.7 |
| slow-phone | 702 × 574 | 33.9 | 47.7 | 47.1 | 173.8 / 122.1 / 90.9 |

The table below restricts the interval to the moving portion of each event, with the time control above 30% and below 96%. Each cell gives sampled frame callbacks per second. A dash means no sample. Browser work before the sampling window can cause an early event to be missed.

| Profile | Moving opening | Moving experiment | Moving result |
| --- | ---: | ---: | ---: |
| desktop | 19.6 | 29.6 | 24.3 |
| desktop-max | 15.1 | 12.6 | 15.5 |
| phone | 18.2 | 33.1 | 14.6 |
| phone-max | 18 | 10.7 | 12.5 |
| uhd | 3.8 | 6.8 | 9.9 |
| uhd-max | 0.9 | — | 2 |
| slow-phone | 22.4 | 43.1 | 42.7 |

**Sustained 60 FPS was not demonstrated.** A window includes still intervals. A callback is not necessarily a new drawing. Maximum UHD had an especially poor opening and no callback sampled in the moving part of its decisive window. Its full-window rate cannot represent successful motion. The event clock, pause, step, replay and static trace allow inspection independent of a smooth frame sequence. Slow rendering can still impair discovery.

After repeated slow draws the decorative menu can settle on a high-resolution still. The title was redrawn at most once in each measured interval here. Its callback rate is excluded from the results above. The live simulation never uses that title fallback. When two independent models produce identical event, seal and placement, the rendering can be shared. Any disagreement or changed placement gets its own rendering. The development timings are neither physical device measurements nor a guarantee of latency on the public network.

## Human review

No human participant data was collected. Important open checks include spatial hearing in mono, first-minute discovery, similarity of tactics between worlds and increasing reasoning effort at comparable sensory difficulty. A participant should first try a fresh world without coaching. Ask which experiment changed their model, how they arrived at the new distinction and what that distinction let them do. Record assistance, sensory difficulty and observed solution strategy separately. Do not convert scripted successes into evidence of learning or general intelligence.
