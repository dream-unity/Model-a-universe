# Six laboratory worlds

These are development fixtures for Edition 02. They are excluded from the campaign. Run both commands from the repository root with Node 20 or later.

```sh
node test/Model-a-Universe-Checks.mjs ./test/adapter.mjs
node --test test/fixtures.test.mjs
```

The first command uses the supplied checks verbatim. The adapter imports the same `applyResult` used by the game and six functions implemented in `lab/fixtures.mjs`. Running the supplied file without an adapter checks only its embedded reference implementation.

The second command exercises the lab machines beyond the supplied numerical observations. Call `reset(options)` to get a state, `act(state, action)` to branch without modifying the earlier state, and `observe(state)` for a copy of the evidence. `replay(machine, actions, options)` records the opening and every successor. Pass observations to an inference model. Internal states carry hidden information.

```js
import { replay, garden } from './lab/fixtures.mjs'
const records = replay(garden, [[0],[0,4],[1,5],[3,6]])
console.log(records.map(frame => frame.sound))
// ['cccc', 'rrcc', 'crcc', 'cccc', 'cccr']
```

## Interactive inspection

Use `npm run fixtures` and open [the local development instruments](http://127.0.0.1:4174/). The six reference simulations use a separate loopback server. They have no access to the public fieldbook and never earn a result. Switching instruments clears the working branch. The player server and standalone build exclude the workshop.

Each instrument has controls for the experiment in the brief. **Test two readings** opens a separate development comparison. Edit a step, select a different input or change the proposed setup, then seal both predictions. A common opening and a separating change are required. The two constructions are frozen before revealing the changed outcome. **Restore examples** resets the editable comparison. The [stage definitions and limits](fixture-readings.md) describe where the host supplies memory, sequencing or repeated evaluation. The exact reference observations come from the simulations.

Use `MAU_BROWSER=/path/to/chromium npm run test:fixtures` for the browser check. It covers the protected pearl plan, rotated room creation and prevention, empty garden memory, reflected voices, exact weights and the depth change, and grouping and repairing the chambers. Both browser sizes use scripted input. A trace showing the right result leaves the separate question of listening by ear open.

## Instruments and evidence

| Machine | Set-up and actions | Independent check |
| --- | --- | --- |
| `layer` | Supply high `pearls` and a `shard` as coordinate triples. Reposition with `['place', point]` before a single `['chime']`. Inspect scale and sheet outlines. | Check all 32 shard sites for each of 36 pearl pairs. Seven placements per pair keep both high with neither directly obstructed. |
| `threads` | Supply `centre` and an optional plane `normal`. Inspect the film with `['film']`. Open the empty seam, move and seal. Transfer a pearl with `['put',0]` and `['take',1]`. | Intersect the opposite disc and circle on 500 rotated or shifted set-ups. The two crossing counts can differ but their parity agrees. Contact and film grazes are excluded within a numerical margin of 10⁻¹⁰ at the specified scale. |
| `garden` | Touch `[bud]`, move `[bud, site]`, or listen without acting via `garden.listen(state, bud)`. Buds and sites are zero-based in brief order. | The machine updates synchronised site copies, even at vacant sites. A second implementation groups positions by two inequalities in integer tenths and checks 26,880 reachable states and 537,600 actions. |
| `choir` | Supply four `points` and the index `quiet`. Choose two sounding indices `[a,b]`. Inspect breaths and individual mono ranges to four listening points. | Recover positions from differences of squared ranges. Check that reversing selection preserves the destination, reflection changes it, and every sounding target can receive silence. Exclude layouts whose unsigned sixfold volume is at most 10⁻⁶ times the cubed diameter. |
| `lattice` | Seal one coordinate triple per action. `glimpse(state,i)` returns a complete arrangement. `fraction(state,cell)` gives an exact count and total. | Construct arrangements independently as z = ax + by + c modulo 3 with a and b nonzero. Check line sums and counts across all 1,267 reachable sets of remaining arrangements, including 33,804 allowed seal actions and 405 refusals. Each target has four unordered successful remote plans. |
| `orchard` | Aim `[id,'wide',ray]` or `[id,'narrow',ray]`, or exchange directions with `[id,'swap']`. Follow a route, touch a member, or obtain a shortest distinguishing word. | Compare partition refinement with paired journeys for every ordered pair of 12 chambers after each of 300 edits. Some edits induce the same graph. Check remote repair on a second layout, preserving access to frost at each step. |

The lattice search groups identical residual sets for testing the weight law. Different seal histories can have different visible marks yet induce the same future weights. Resealing the same cell is inert. In the orchard a ray must cross a sphere’s interior, and the first sphere obscures later ones. All fixtures reset before each independent numerical query.

## Interpretation

The [editable graphs and frozen predictions](fixture-readings.md) exercise the same model compiler as the game. The paired readings in the unit tests check the six separations specified in sections 08 and 24. They hold both predictions before sampling the changed set-up. The mono tests establish geometric recoverability from clean ranges. A listener trial would be required to establish usability by ear. These automated fixtures exercise the physical laws and raw sensory representations. They do not measure human discovery, establish campaign originality or stand in for scoring a fresh investigation in the player interface.
