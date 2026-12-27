# Authoring an investigation

This file is for development. It contains answers. The player and the local server exclude the entire workshop, test and documentation trees.

## Start with an assumption

Describe what a person would reasonably expect, then design an intervention where that expectation and the new principle have incompatible observable consequences. Give at least two other accounts of the first event. Work out why each fails and where it could have succeeded. A good rival should get the opening right for an intelligible reason. An arbitrary wrong bit makes a poor rival.

Specify what counts as one entity, what may be absent, the role of space, what remains from the preceding event and how the current episode ends. Give the simplest explanation one can presently find. Identify two consequences in different settings and an impossibility. Try the quickest shortcut you can find before making the scene. Discard any proposal for which an old trick, a new palette, an unused state or an extra arithmetic step does the work.

The current engine is exact on a small spatial domain. Every point has three independent coordinates. Later levels include a preparation event. A world must support free intervention, a controlled experiment for each axis, withholding independent cases, two accessible derivations and an achievable goal. If a new principle needs a different state graph, extend the simulator, no-code editor, art, replay and equivalence procedure before admitting it. Increasing a numeric identifier cannot create a law.

## Inspect a complete example

```sh
node tools/author.mjs --inspect u01
node tools/author.mjs --inspect u100
node tools/author.mjs --demo
```

An inspection returns a machine-readable record of the precise law, the plain-language account, its alternatives, projection comparisons, accessible experiments, two editor graphs expressed in prefix notation, opening, assessment, admissible interventions, a failure, art direction and closest comparison. It includes the first complete recorded investigation and the verdict. The two constructions can be recreated with `buildSolution(w, false)` and `buildSolution(w, true)` in `lab/record.mjs`. The [recording](investigation.json) uses logical ticks. Browser sessions use saved timestamps.

In the opening of u01, (1, 1, 0) shows a division. An empty third span explains it. So does an empty span releasing a forward neighbour in the order X → Y → Z → X. Hold the depth at zero and reverse X alone. Only the second construction predicts the loss of the split. Now move the gap to Y and turn Z forward. A split with every span nonzero is impossible. A player can draw the three active regions on different planes, or conditionally pass the signed readings and test their maximum. Any equivalent construction can pass.

The demonstration isolates u110, validates it against the other 109 candidates and the historical register, first exhausts the other ten Level 10 entries and then admits u110 to that scratch queue. The profile earns one fixed result. Three independent attacks rename the law, rescale and reorient its inputs across senses, or append dead state. A successful demonstration rejects all three. The command writes no player data and does not deploy anything.

## Candidate format

Write a **trusted local JavaScript module** with a default export. The candidate command imports and executes that file. Do not import code from an unfamiliar source. This example deliberately repeats the first world and is a rejection test.

```js
export default {
  id:'u9900', version:1, level:1, demand:'absence',
  kind:0, sense:'sight', history:false, shield:false,
  premise:'An empty span releases the next direction around a cycle. A forward release divides the body.',
  temptation:'Only the last span matters.',
  experiment:'Keep depth empty while reversing the first direction. Move the gap round the cycle.',
  rule:(x,y,z)=>[x===0&&y>0||y===0&&z>0||z===0&&x>0],
  model:'(or (and (zero x) (> y 0)) (or (and (zero y) (> z 0)) (and (zero z) (> x 0))))',
  alternative:'(> (max (if (zero x) y) (max (if (zero y) z) (if (zero z) x))) 0)',
  rival:'(zero z)'
}
```

```sh
node tools/author.mjs --candidate /absolute/path/to/candidate.mjs
```

| Field | Meaning |
| --- | --- |
| id, version | A permanent, previously unused `u` identifier with two or more digits and a positive integer version |
| level, demand | The immediate reasoning requirement and a short category of creative work. Two consecutive fresh draws cannot share a demand |
| premise, temptation, experiment | The mechanism, familiar assumption and at least two ways to challenge it |
| kind | A geometry and interaction profile. Supply a distinctive new composition for any additional world |
| sense | `sight`, `sound` or `combined`. All Level 4 investigations use both streams |
| history, shield | A prior event from Level 4 onward. An independently protected rim at Levels 8 and 10 |
| rule | A deterministic, self-contained function of `x,y,z,h` returning an array of the effect bit and, when required, the rim bit |
| model, alternative, rival | Prefix expressions for two accepted constructions and one credible falsifiable reading |
| seal, alternativeSeal | Independent rim expressions for each protected construction |

Only development files use prefix notation. The atoms are `x y z h` and `-2 -1 0 1 2 3`. Operations are the keys of `operators` in [the model compiler](../src/model.mjs). Their arities and exact functions are authoritative. The parser builds rows through the same `addRow` action as the user. It shares repeated expressions. No parser or worked model goes into play. Use a function expression or arrow and ordinary `Math` functions so the rule survives export. The existing books also use the four explicit aliases in [the exporter](../lab/export.mjs). Keep user-visible titles, file names and accessible descriptions neutral.

The numbered slots in [the design helper](../worlds/design.mjs) describe the initial catalogue only. For a new entry, use an explicit independent ID, a new profile and a full record. Register it in [the world index](../lab/books.mjs) and include its rival in the index lookup. Keep the floor of eleven investigations per level in the workshop checks. This floor tests content capacity and never enters the progression calculation. Add the candidate to the review inventory only after the following gates.

## Comparison and rejection

1. Run `node tools/author.mjs --pairs` for every direct comparison. The primary effect must stand alone. A decorative detail or a guard cannot rescue identical behaviour. Earlier worlds without history are lifted across every preparation. The screen attempts six axis permutations, eight reflections and six preparation relabellings, considering both event polarities. A separate incidence signature can quarantine suspicious relabellings. Review the [closest comparisons](close-matches.md).
2. Run `node lab/quotient.mjs` for independent axis classifications. Run `node tools/author.mjs --recode` and `node lab/recode.mjs --pairs`. Look for one-way as well as mutual transfers. Work back from each source to a concrete difference on a public setup. See [the classification review](recode.md). A lossless translation or an old decisive trick warrants rejection. A restricted slice may erase a distinction the original needs. Explain that distinction or keep the proposal out.
3. Review against all six [reserved examples](fixtures.md) and every retained draft. Their full state spaces can differ. The projections in [the comparison adapter](../lab/reserved.mjs) provide executable challenges over a common grid, not a general proof for arbitrary mechanisms.
4. Test both solutions through the browser controls. Verify the same projection can conceal a genuine depth difference, and that each independent coordinate has a different withheld witness. For combined modes remove each signal in turn. For measurement test a downstream physical consequence after the instrument has gone. Test a false model with correct hand-entered forecasts, a wrong forecast and an unsafe route separately.
5. Review silhouette, composition, motion, silence, direction and how an intervention feels. Test unaided people at the intended level. Review creative demands across actual sequences, including recognition, skips, switches and demotion. Where originality or recoverability remains uncertain, keep the candidate quarantined. Automated eligibility is only for local testing.

## Updating and preserving work

```sh
npm run author -- --write
npm run build
npm run verify
MAU_BROWSER=/path/to/chromium npm run test:smoke
MAU_BROWSER=/path/to/chromium npm run test:editor
```

The author command regenerates the playable catalogue, the version ledger, the comparison register and the example investigation. It executes the exported rules separately and compares each input against the source. Review the diff before committing. The ordinary check mode writes nothing. The build embeds all local assets and the font licence into the standalone file.

The ledger in `lab/versions.json` protects the exact finite behaviour, sensory mode, opening, forecast and intervention. Never change a recorded edition in place. Put its earlier runtime object in [replay editions](../src/editions.mjs) with `retired:true`, keep its comparison law in the historical register, then assign a higher version. A player who saw that permanent ID will never draw the replacement as fresh. A genuinely additional law needs a new permanent ID. Keep old fieldbooks and earlier working builds available. Never remove a rejected premise from the comparison history just because it performed poorly.

Before supply gets low, run `queueReport` with the review lead time. It reports a reserve based on observed play intervals, the active level and possible neighbouring levels. This offline build carries every approved local entry. New content requires another reviewed build. Running out of distinct entries cannot cause a repeat or a new level. See [continuity](continuity.md) for the transaction and recovery rules.
