# Observing discovery across the ten levels

**Status — no human sessions yet.** The [local facilitator tool](../tools/playtest.mjs) runs the real editor and grader. It puts one world on each temporary local address so the facilitator can control what the volunteer encounters. Each address has its own fieldbook. No answers, participant names, timings or recordings are sent to the facilitator. A person must observe and take notes with the volunteer’s agreement.

## Set up a session

Use Node.js 20 or newer in a checkout. The facilitator runs one of these commands and keeps the terminal open.

| Command | Purpose |
| --- | --- |
| `node tools/playtest.mjs 0` | First encounter with the normal opening world |
| `node tools/playtest.mjs 5 AB` | Level 5 and then Level 6 |
| `node tools/playtest.mjs 5 BA` | The same two investigations in reverse order |
| `node test/playtest-check.mjs` | Verify all nine pairs in both orders, compare the 19 assigned worlds to the campaign and check that development answers are excluded |

Use one fresh private browser window per volunteer, with local storage available. Keep the device, display, zoom, input method, accessibility settings and audio setup the same for both investigations. Set a comfortable volume before play. Open only the first printed address. Select **Fixed** and the level printed beside it, then let the volunteer begin. The other levels have empty queues on this address. A reload resumes the current trial while the server and window are open. Use the second address for the other trial. Close all private windows between volunteers and stop the tool with Ctrl+C. Never clear an existing player's fieldbook for a study.

Only use the public build or the normal local server for an uninterrupted adaptive journey. The assignment tool deliberately restricts the catalogue and separates the trials. It cannot measure adaptive progression or fieldbook transfer between those trials.

## What to observe

1. Start with a volunteer who has never seen these investigations or read the solutions. Explain that the game is being tested and they can stop at any point. Ask them to investigate what happens and try to make a prediction. Give no hint about a law or an operation.
2. Start timing when the event becomes available. At one minute, quietly record whether they noticed a mystery, changed the view, tried a meaningful action and noticed its consequence. Leave the session open without a time limit. Note whether a pause or missed cue came from the device.
3. Record the first new distinction in the volunteer's own terms, each reading's prediction before the reveal, the experiment they chose, and their decision afterwards. Mark help, recognition, incomplete attempts and withdrawals separately. Retain a failed theory as evidence of inquiry. A pass alone cannot demonstrate independent discovery.
4. After each trial ask *Which experiment changed your model? How did you come up with the new distinction? What could you make happen with it?* Ask them to demonstrate a prediction or intervention. After both trials ask *Which question helped you twice? Where would the first explanation have misled you?*
5. Ask about seeing, hearing and operating the instrument separately from reasoning. Use the same scale each time, from 1 for effortless to 5 for unable to recover the cue. Check whether they can identify the raw cue at rest. Record trace use and listening by ear separately. Check mono on a fresh sound-led case with a different volunteer or unseen material.

## Comparisons to run

Choose a row with the number in the first column. Alternate AB and BA across new volunteers within each row. The ordinary interface still identifies the level. The test is unblinded. Each pair uses the same visual family, with a different creative demand. Cue counts come from the opening audio schedule. A zero count says nothing about the difficulty of the visual evidence.

| Pair | Levels | Worlds A and B | Channels A and B | Opening clicks A and B |
| --- | --- | --- | --- | --- |
| 1 | 1 and 2 | u03 and u14 | sight, sight | 0 and 0 |
| 2 | 2 and 3 | u15 and u30 | sight, sight | 0 and 0 |
| 3 | 3 and 4 | u23 and u44 | sight, combined | 0 and 3 |
| 4 | 4 and 5 | u37 and u53 | combined, combined | 3 and 3 |
| 5 | 5 and 6 | u48 and u62 | sight, sight | 0 and 0 |
| 6 | 6 and 7 | u63 and u74 | sight, sight with tracer | 0 and 3 |
| 7 | 7 and 8 | u75 and u83 | combined, combined | 6 and 5 |
| 8 | 8 and 9 | u79 and u96 | sight, sight | 0 and 0 |
| 9 | 9 and 10 | u90 and u103 | sight, sight | 0 and 0 |

Use paired observations with comparable self-reported effort and successful cue identification when assessing reasoning. Show exclusions and unmatched sessions as separate counts. Pair 3 always changes channel requirements. Pairs 6 and 7 change the downstream tracer. Pairs 7 to 9 also change the protected outcome. Report these differences explicitly. If a display or audio failure explains a miss, record the failure and repeat with fresh material.

For each level and order report the total attempted, unaided discoveries, assistance, missed cues, revisions, deliberate successful interventions and abandoned trials. Describe the extra relationship the player had to discover. Longer completion times alone cannot establish deeper reasoning. These nine comparisons are an initial sample. Independent review of each remaining world and new pairings is still needed.
