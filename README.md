# Model a Universe

[Play Model a Universe](https://www.philosophyofintelligence.life/model-a-universe/)

A single-player investigation game within **Emergent Mathematics**. Study an unfamiliar spatial event, give it a mark, construct two readings and run an experiment that distinguishes them. Then build a model capable of causing an event you have never seen.

## Play locally

Download [Model-a-Universe.html](Model-a-Universe.html) using GitHub’s **Download raw file** button and open the saved file in a recent browser with JavaScript and local storage enabled. The file includes the game, graphics, click sounds and fonts. It makes no network requests. For reliable storage across browser versions, use the local server below.

With Node.js 20 or newer in a checkout, run `npm start` and open [the local game](http://127.0.0.1:4173/model-a-universe/). This needs no package installation. Keep the same browser, profile and address when resuming. Browser storage belongs to its origin. A downloaded file and a local server can have separate fieldbooks.

1. Pick **Adaptive** or **Fixed**. Adaptive begins at level 1. Five consecutive correct or incorrect results move one level up or down, clearing the run even at a limit. Fixed lets you choose any level and keeps adaptive progress separate.
2. Orbit the event. Use the direction controls at the edge of the viewport to change one placement. Each experiment starts from reset, including the indicated preparation where present.
3. Pin two moments and name a difference. In **Compare**, choose **Define a mark from a recording** for a guided start. You can also draw regions or add steps for two readings. Give each one an event output. Try moving a control before running the experiment. Seal the predictions where they disagree.
4. **Model** lets you reuse a reading, combine ideas or build from scratch. Inspect each step and replay past experiments. **Test** asks for two forecasts and a separate intervention. Nothing is scored until you confirm a complete submission.
5. Inspect the first difference, try a revision, or explore an invariant after a pass. After a match, **Intervene** pauses the opening before the effect. Change the focus, run it and replay **Before & after** from the saved record. **Fieldbook** keeps recordings, notes and earned results in the current browser. A return through review is always practice.

When drawing is slow, the animated title can settle on a still. Experiments keep their own event clock. The settings include an equivalent visual trace for sound, reduced motion, contrast, volume and maximum quality. Camera actions are passive. Time and speed do not affect credit.

## Development

Use `npm ci` to install the pinned development tools. Only development, bundling and automated browser checks require dependencies.

| Command | Purpose |
| --- | --- |
| `npm run verify` | Node tests, supplied checks against the adapter, register checks and offline build parity |
| `npm run check:brief` | Only the supplied checker, with the game adapter |
| `npm run author -- --inspect u01` | Full development record for one law, including answers |
| `npm run author -- --recode` | Audit simpler classifications of earlier and current rules |
| `npm run author -- --demo` | Admit a new candidate in isolation, then reject three disguised copies |
| `npm run author -- --write` | Validate and regenerate the runtime, comparison index and recorded investigation |
| `npm run build` | Rebuild the local HTML file from the generated runtime |
| `npm run test:browser` | Desktop and touch interaction, sealed reload, fieldbook, practice and resumption |
| `npm run test:paths` | A drawn solution, keyboard input, high contrast, practice and a preserved wrong result |
| `npm run test:access` | Six screen sizes, lost and muted audio, controls and layout |
| `npm run fixtures` | Open the six reserved instruments at [the development server](http://127.0.0.1:4174/), on a separate port |
| `npm run test:fixtures` | Exercise the six development instruments at 1366 and 360 pixels |
| `npm run test:transfer` | Two archived investigations, proof recall, model transfer and paired rendering |
| `npm run test:performance` | Cold start, input, memory, frame timing and audio-clock measurements |
| `npm run test:editor` | Two ordinary editor constructions for every candidate, in isolated queues |
| `npm run test:journey` | All 110 results in one offline profile, with normal draws, reloads and a return through fixed sessions |
| `node lab/quotient.mjs` | Find equivalent worlds under independent changes to the input scales |
| `npm run test:scene` | Camera, projection, silhouettes and sensory separation |
| `npm run test:endurance -- 90` | Ninety minutes of real browser persistence and duplicate-submission checks |

Set `MAU_BROWSER` to the path of a Chromium executable for browser tests. Set `MAU_FILE=1` for the offline version of the desktop and touch test. Setting `MAU_CAPTURE` to a temporary folder saves screenshots. Set `MAU_INTERRUPT=1` to reload at final confirmation. Set `MAU_MOTION=1` and a `MAU_REPORT` path for the long real-time editor test. The game itself requires neither Playwright nor Chromium specifically.

## Scope and evidence

The public preview uses the self-contained build. The `web-release` branch contains that file as `index.html`. The main site pins the branch’s release commit at `model-a-universe`. Source, authoring material and solutions stay outside the published directory. When updating the game, verify the build, publish the identical file on that branch, then update only that link in the site repository. Restoring its previous commit restores the earlier build.

The catalogue has eleven finite investigations per level, shared across adaptive and fixed play. A world seen once stays in the current profile’s history across sessions. Recognition, skips and review do not replenish a queue. If a level runs out, the game preserves its state and offers review. There is no account service or cross-device synchronisation. Clearing local browser data can remove progress.

Current worlds have a finite preparation and settling horizon. Each model is checked exactly on 125 or 375 placements. A pass demonstrates agreement within that domain. The creative checks concern observable actions and counterexamples. They cannot certify a learner’s motives or any general intellectual gain. Human playtesting and independent artistic and originality review remain release gates.

**Development material contains solutions.** The local game server intentionally excludes these files.

- [Section-by-section coverage](docs/coverage.md), [follow-up measurements](docs/follow-up.md) and [human playtest protocol](docs/playtesting.md)
- [Original validation results and remaining checks](docs/validation.md), [browser timings](docs/performance.md) and [measurements per investigation](docs/frames.csv)
- [Authoring guide](docs/authoring.md) and [the exact assessment contract](docs/fairness.md)
- [Browser investigation](docs/browser-investigation.json) captured across a reload before the outcome
- [Originality register](docs/register.md) and [recorded investigation](docs/investigation.json)
- [Storage and continuity](docs/continuity.md), [sensory tests](docs/sensory.md) and [six reserved simulations](docs/fixtures.md)
- [Close comparisons](docs/close-matches.md), [classification tests](docs/recode.md), [two-way transfers](docs/quotient.md) and [scene measurements](docs/scene.md)
- [Separating experiments](docs/experiments.md) and [tests for genuinely different readings](docs/distinctions.md)
- [Tracer experiments](docs/witness.md) and [upper-level investigations](docs/high.md)
- [Perception investigations](docs/perception.md) and [interaction investigations](docs/interactions.md)

The Cormorant Garamond font subsets are distributed under the [SIL Open Font License](art/OFL.txt).
