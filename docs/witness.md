# Level 7 · What remains after a measurement?

This note contains solutions for reviewers. Keep it outside the player build.

The ordinary event and the delayed one or three marks can both be explained by a faulty instrument. The player can now remove that instrument and send a tracer through the settled material. The relevant question is whether a change in the original reading also changes the destination of an independently launched object.

## Try a controlled comparison

1. Record a site with H at zero. From a fresh start, use one measuring tool at exactly the same X, Y and Z.
2. Choose **Send a tracer** in Observe or Model. Pick a recording, choose a launch path and send the tracer. Repeat on the other recording with the same path.
3. Compare the destinations. If nothing changes, vary the launch path, the site or the measuring tool. Keep the same path within each pair.
4. Test whether a path above or beside the material still distinguishes the recordings. Try launching from an arrival side and trace the journey backwards.

The open circle in the local plan is the entry point. A small dot marks a deflection and a diamond marks arrival. For listening, the destination is given by one, two, three or four contacts for left, far, right or near. **Hear setup** replays the earlier measurement groups without the outcome. **Show paths** exposes the equivalent plan. In combined play the recording selector keeps the visible position, while in sound-led play the selector uses only recording numbers until the trace is requested.

## Physical model

Each legal setup starts from reset. The two branches of the simulation share a deterministic world law. One branch supplies the original instrument reading. The other locks a finite deflector into a chamber centred at the site. The measuring tool then leaves. The chamber retains just the plane normal and its bounds. There is no instrument reading, history selector, player prediction or world identifier in the flight calculation.

The chamber occupies the local cube from −3 to 3 in each direction. A deflector on the plane x + z = 0 or x − z = 0 extends to |y| ≤ 1 and |z| ≤ 1. Its edges belong to the surface. A unit-speed point tracer travels to the first intersection with either this surface or the outer wall. At a surface with normal n, an incident velocity v becomes v − 2n(v·n)/(n·n). This conserves speed. The tracer leaves that plane and stops at the first outer wall. The observer records the path and arrival side.

Four paths enter through the face centres, directed inwards. The low, offset path starts at (−3,−1,1) and tests the included edge. Two controls enter at (−3,2,0) and (−3,0,2). They miss the finite surface in height or depth and reach the opposite wall. A top view cannot distinguish the high control from the central approach before launching.

The intervention is passive with respect to the locked geometry. Another tracer starts from the same post-measurement state. An old recording can reconstruct that state using the exact world edition and setup. Replaying the same path creates no extra evidence. Multiple launches add no new memory to the scored law. Seven paths exhaust the possible individual post-measurement actions, and any sequence is a concatenation of these independent flights.

## What this rules out

Allow the competing account to change every ordinary instrument output, including the delayed marks, while leaving the chamber in its untouched state. It predicts identical trajectories for identical launches from matched copies. A changed arrival contradicts it. Bypassing the deflector removes the distinction even at a decisive site. This conclusion assumes the independent tracer and its arrival detectors work as specified. An account allowed to falsify every possible detector is outside this test.

The table counts unreserved measured setups with a matching unreserved H = 0 control. The two change counts split the decisive pairs by measuring tool. In each example launch from the left, first with H = 0 and then with H = −1.

| World | Matched pairs | Changes at −1 | Changes at +1 | Example site | Arrival |
| --- | ---: | ---: | ---: | --- | --- |
| u67 | 238 | 40 | 39 | (−1,0,0) | near → far |
| u68 | 236 | 84 | 84 | (−2,−2,0) | near → far |
| u69 | 236 | 25 | 34 | (−2,−2,−2) | far → near |
| u70 | 236 | 47 | 53 | (−2,−1,0) | near → far |
| u71 | 236 | 55 | 61 | (−2,−2,1) | far → near |
| u72 | 239 | 53 | 52 | (−2,0,2) | near → far |
| u73 | 234 | 25 | 23 | (−2,−2,−1) | near → far |
| u74 | 236 | 21 | 19 | (−2,−2,2) | near → far |
| u75 | 234 | 36 | 32 | (−2,−1,2) | far → near |
| u76 | 232 | 9 | 8 | (−2,−2,−2) | far → near |
| u77 | 236 | 44 | 44 | (−2,−2,1) | far → near |

## Replay and verification

The fieldbook keeps the source event index, placement, launch path, launch time, contact points and destination. Only previously revealed, unreserved observations may be selected. Rechecking reconstructs each trajectory and requires at least one matched site and path with two different arrivals, one with a tool and one without. Missing or altered records leave the submission unjudged. The inquiry verifier separately checks the original readings.

Run `node --test test/witness.test.mjs` for 28,875 trajectories across 11 worlds, 375 setups and seven launches. There are 888 decisive measurements among 2,593 accessible matched pairs. Both editor constructions for each world are graded with and without the physical record, and the verifier is challenged with altered readings and contact points.

Set `MAU_BROWSER` to a Chromium executable for the additional browser test. It exercises sight, combined and sound-led trials, mobile touch, alternate paths, replay without duplication, trace access and restoration after reload. It uses the ordinary investigation controls with a fixed draw in a fresh browser context.
