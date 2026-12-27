# Session and fieldbook guarantees

## What persists

A local profile has one active session in this browser on this origin. All tabs share IndexedDB. Different named profiles are independent. There is no cloud sync. Clearing site data or leaving a temporary browser profile can erase local progress. Opening the same game at another host or port creates a separate store.

The active level is `fixed ?? level`. A new profile starts at adaptive Level 1 with no streak. Only a complete, fair, first submission moves a streak. Either sign starts at one after a reversal, five consecutive results of that sign move one level, and the run clears even at the boundary. Fixed sessions store their own right and wrong counts by level and leave the adaptive state unchanged.

A trial records its permanent law identity immediately when drawn. Its version, session and level stay attached after a promotion or demotion. Ending, skipping or recognising an investigation archives it. The recognition flag remains in the fieldbook. Revealing solution help marks an unfinished trial as practice. Assistance after judgement leaves that judgement intact. Ordinary control guidance and accessibility aids require no ledger action.

## How the browser protects a verdict

1. An edit carries the profile, revision, session and investigation identity of the view that initiated it. A single IndexedDB transaction reads the authoritative record, checks this identity and writes the revision. Draft state supplied by a view cannot replace the stored streak or verdict.
2. Submit first saves the exact answers, working draft, trial, world, version, profile, mode, level, session, date and revision. Grading uses a separate copy. The only durable intermediate state is a sealed submission with feedback still pending.
3. The next transaction replays the synchronous grader. It commits judgement and advancement together before returning feedback. Every load and edit first resolves any pending seal. Losing the tab between these commits therefore cannot erase a completed seal or count it twice. An interruption before the first commit, a browser storage failure or removal of local data cannot be recovered by this mechanism.
4. An obsolete writer receives a `STALE` error containing the committed state. Reload that view instead of resubmitting its old edit. Cross-tab messages only announce revisions. No correctness decision depends on a message arriving.
5. The archive is written separately from the current trial. A revision check refreshes cached history if another tab has changed it. Practice can edit the working draft while the original answers and result remain sealed. Missing versions, malformed grades and grader exceptions have no score.

## Integration

Import `openStore` from `src/storage.mjs`. Pass the admitted catalog and a synchronous `grade(worldId, answers, trial)` callback returning an object with `result` equal to 1, −1 or 0. Zero leaves an editable draft. Copy saved drafts with `structuredClone` before editing.

```js
const book = await openStore({ catalog, grade })
let state = await book.load()
if (!state.session) {
  // Call this only after the player has chosen a mode.
  state = await book.dispatch(state, { type: 'start', fixed: null })
}
```

| Action | Meaning |
| --- | --- |
| `start` | Supply `fixed` as null or an integer from 1 to 10. |
| `save` | Replace only the current working `draft`. |
| `submit` | Seal `answers` and optionally the latest `draft`. |
| `assist` | Mark solution-revealing help before a verdict. |
| `next` | Archive a result or practice, or check again after exhaustion. |
| `skip`, `recognise` | Archive and request a fresh replacement immediately. |
| `end` | Archive remaining work and return to mode choice. |
| `review` | Update an archived practice draft by trial `id`. |

A live session with a null trial indicates a depleted queue. Keep review available and use `next` after replenishment. A null session is the mode chooser. A refresh never starts a session by itself.

## Supply

Only pass reviewed worlds to the game. The queue also excludes marked drafts, quarantined, reserved, rejected and retired entries. The permanent world ID and optional canonical law ID prevent repeats through reissues and aliases. Admission must independently reject hidden duplicates. Retain old versions in the resolver for active investigations. A changed version cannot silently judge a pending submission.

After the first Level 1 encounter, eligible draws vary the creative demand across all modes. Where one demand occupies more than half the pool it takes priority when allowed so that low-frequency alternatives can still separate later encounters. If every remaining law repeats the previous demand the queue pauses.

`queueReport(state, catalog, reviewMs)` gives remaining and currently eligible counts, near levels and a warning threshold. It uses the faster quartile of the last twelve occupation times and reserves two more draws beyond the estimated review interval. Missing timing data uses a two-draw minimum. This is a planning estimate. It cannot approve laws or guarantee unlimited play. Add independently reviewed entries under fresh identities to replenish the queue.

## Reproducing the checks

After installing development dependencies, run `node --test test/progress.test.mjs`. This uses isolated simulated IndexedDB databases, distinct synthetic inventory and predetermined outcomes to isolate the ledger. The supplied numerical checks exercise the same pure progression function.

For a separate real IndexedDB test set `MAU_BROWSER` to a Chromium executable and repeat the command. The probe opens two independent pages in one temporary browser context, races incompatible answers, closes a submitter after the first commit and verifies exactly one result on recovery. Its module requests are fulfilled locally. This checks browser storage and scheduling, separately from the game interface and human play.

## Reload before the first transaction

The interface takes one extra precaution before queueing an edit. It writes the newest complete draft or archived practice edit to this tab’s session storage. It writes a confirmed submission to a separate local storage entry so another page can recover it even after a tab closes. If local storage is blocked or full it tries session storage instead. Acknowledging an old command cannot erase a newer edit. If neither area is usable, IndexedDB remains available wherever the browser permits it, but closing or reloading before the transaction starts can lose an edit.

Recovery considers confirmed submissions first. It checks the profile, session, active trial, mode, start time, world and edition. A practice edit must also match the archived record. A recreated fieldbook has a different generation even when all its original numbers repeat. Existing IndexedDB profiles acquire a generation under the write lock without gaining a revision or changing a result. Old uncommitted journal entries without the current identity checks are ignored.

The original revision can accept the saved command. A later revision must be the exact result of preceding edits from that writer’s queue. If a reload restored several keystrokes in one write, the marker identifies that write’s actual revision. An intervening edit by another tab, even to a different investigation, invalidates the older request. The normal IndexedDB transaction rechecks the revision before writing. If an unloading page won the lock, recovery checks the latest record again before retrying. A failure leaves the ticket available for another load.

Run `node --test test/recovery.test.mjs` to exercise these handoffs. The tests use in-memory Web Storage substitutes and the IndexedDB adapter with `fake-indexeddb`. They cover interrupted edit queues, confirmed submissions, competing tabs, blocked storage and fieldbook identity. These checks address browser timing and accidental reuse. Anyone with control over the browser’s local data can still remove or alter it.
