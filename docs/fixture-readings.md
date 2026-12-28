# Two readings of each worked example

These are development spoilers for sections 08 and 24. The six [laboratory machines](fixtures.md) remain outside the playable catalogue.

Run `node --test test/fixture-readings.test.mjs`. To inspect or edit an individual comparison, run this in a Node module from the repository root.

```js
import {readings,seal,reveal} from './lab/fixture-readings.mjs'
const drafts=readings('lattice')
console.log(drafts[1].plane12.rows)
const record=seal('lattice',drafts)
console.log(record.common,record.shared,record.forecasts)
console.log(reveal(record))
```

`readings` builds fresh, editable graphs using the same row operations and compiler as the game. Each must fit the opening and predict a different outcome for the probe. `seal` freezes a separate copy of the graphs, inputs and forecasts. Only `reveal` runs the reference instrument on the changed setup. The comparison checks each reading independently. Swapping the two layer graphs swaps the winner.

| Instrument | Common evidence | Changed setup | First forecast | Second forecast | Observed |
| --- | --- | --- | --- | --- | --- |
| layer | Pearl moves to depth 1 | Shard at (2, 1, 1) | Empty spot, depth 1 | Occupied sheet, depth 2 | 2 |
| threads | A room at (2, 0, 0) | Lift centre to (2, 0, 2) | Original overlap persists | Film has no passage | No room |
| garden | P and Q rustle | Move both away and move S into a cap | All click | S rustles | Only S rustles |
| choir | Silence moves to A | Reflect only C | A is still nearer | The turn now favours B | B |
| lattice | Either single seal gives 3/8 | Seal (0, 0, 0) and (1, 1, 1) | Add the increases, 5/12 | Filter whole arrangements, 3/5 | 3/5 |
| orchard | A0 and B0 belong together | Swap the two exits of A3 | Equal shortest distances | Four wide choices distinguish the chains | Separate |

## What the graphs establish

Each stage takes up to four integers. A quantity stage exposes its named arithmetic row through the editor trace before the final binary check. The host supplies action order, memory slots, iteration, graph traversal and output formatting. The readings receive raw input coordinates, actions and their own intermediate values. The simulator supplies observations only to the verifier.

- The layer uses the original pearl at (0, 0, 2) for the spot reading. The sheet reading transfers to all 32 shard positions and all seven unobstructed plans per distinct pearl pair.
- The upright loop uses coordinates in tenths. The passage reading checks whether the squared disc radius lies strictly between the two crossing distances squared. Use valid, nontangent placements in the original orientation.
- The garden graphs test both membrane inequalities in tenths and differ in whether an empty region keeps its bit.
- The choir graphs compare squared distances and the signed triple product of integer displacements. This comparison starts from geometry. The separate mono range tests address recovery of the four positions.
- The additive weight estimate uses the named seals’ common increase of 1/24. The second reading tests cell membership across twelve arrangements of the form z = ax + by + c modulo 3. The fixture independently constructs exact covers. The verifier compares integer ratios by cross multiplication.
- The orchard compares first arrival against every possible sequence using paired visits. Port swaps on the original chains preserve a clear sink reachable through the wrong exit. Ray redirection and new layouts remain covered by the separate geometry tests.

The host orchestrates several ordinary editor graphs for the more complex fixtures. These examples verify predictions in development. They do not demonstrate that a player can build the host loops as a single campaign graph, or that a person discovered either reading unaided.
