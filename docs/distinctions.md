# Checking two authored readings

The seal records the player's two constructions, the common opening, the proposed test and the computed predictions before revealing an outcome. A reading may be partial away from the opening and chosen test. A failed exploratory reading is allowed. Final submitted models are still required to be complete.

## What the comparison checks

The comparison uses only the two constructions and legal settings. It never calls the world's rule, compares to an author's solution or scores the player's language.

* Both readings must fit the opening and make definite opposing predictions on the same fresh exploratory setting. Each must be able to give both outcomes in exploration. An unknown output cannot provide either outcome.
* At least two distinct exploratory settings must support definite opposing predictions. A second difference confined to a reserved test cannot rescue a single exception.
* A boolean step that singles out one legal setting, either by inclusion or exclusion, is a point selector. A list of such selectors cannot be the entire basis for an outcome or for the difference between readings. This also catches individually toggled points buried inside a larger construction. Only steps connected to the output are examined. A cross-section that recurs at several settings is different from a single point.
* As before, changing only constants in otherwise identical graphs does not qualify. For differently written graphs the comparison also checks ordered measurements. Where a measurement cleanly separates all known 0 and 1 predictions, the comparison records its ordering and ties across the full domain, directed towards 1. Two cuts on the same ordering are a single idea with a different threshold. For example, moving the equality boundary from a strict to an inclusive test on the same sum is still a parameter change if the terms are reversed. Comparing two quantities also tests the ordering of their difference.
* Opposite orientations, an added boundary, a different dependency or an independently constructed relationship can qualify. The test checks consequences and does not require either reading to match a target expression.

These are finite, observable criteria for the experiment. They cannot identify intention, detect every disguised table or establish that a human thought creatively. A rare idea that relies entirely on isolated points will need a test showing how it recurs. The checks do not measure speed, effort, originality of wording or a person's capacity.

## Recorded work

New openings and seals carry `distinctionVersion: 2`. An earlier unversioned seal, including one awaiting its reveal, replays under its original rules. A new seal on that same page uses the current rules. A record cannot revert to earlier criteria after a current entry. Unknown versions do not earn a result. This is local record validation, not authentication of a hand-edited save.

Run `node --test test/distinction.test.mjs test/separation.test.mjs test/recording.test.mjs test/campaign.test.mjs` to exercise adversarial pairs, older recordings and the campaign.
