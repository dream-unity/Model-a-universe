# Sensory evidence and missing streams

This is an author and reviewer note. It contains experimental results. Keep it outside the player build.

Run `node --test test/sensory.test.mjs` from the repository root. Use `MAU_CONTRASTS=1 node --test test/sensory.test.mjs` to print the two separating experiments for every combined world. Each diagnostic gives the world ID, the two setups that vary the preparation, then the two that vary space. Coordinates are ordered X, Y, Z, H. Each setup starts from reset.

## What the instrument provides

| Investigation | Visible evidence | Audible evidence when enabled |
| --- | --- | --- |
| Sight | X, Y, Z, any preparation H, the settled event and any rim state | Additional delayed marks in Level 7 |
| Sound | No placement or outcome in the scene | X, Y, Z, H when present, event, any rim state and any delayed marks |
| Combined | X, Y, Z | H, event, any rim state and any delayed marks |

The optional trace supplies signed measurements and counts. For an input the first contact marks zero distance, and each additional contact adds one step. Close, rough contacts indicate the negative direction. Widely spaced, smooth contacts indicate the positive direction. Stereo direction is redundant. For the event and rim a single contact encodes zero and two contacts encode one. The rim is open at zero and sealed at one.

### Clock and mono checks

The event takes 3,200 ms at normal speed. The following times are fractions of the same replay clock. At half or quarter speed the entire sequence stretches by a factor of two or four.

| Cue | First onset | Condition |
| --- | ---: | --- |
| X, Y, Z | 0.020, 0.156, 0.292 | Sound |
| H | 0.428 | Sound with a preparation |
| H | 0.220 | Combined |
| Event | 0.620 | Sound or combined, known result |
| Rim | 0.840 | Sound or combined, known rim |
| Post-tool marks | 0.910 | Level 7, known result |

The independent decoder receives only the instrument format, playback speed and onset times rounded to whole milliseconds. It sees no channel identifiers, pitch, stereo direction, waveform, coordinates or reference outcome. A short gap is 48 ms at normal speed. A long one is 124.8 ms. The decision boundary is 86.4 ms. The decoder checks each group against its expected start and cadence, allowing 1 ms for rounded intervals. The test independently checks channel routing for isolated playback.

For each placement the test reconstructs the complete input and outcome from the available evidence at all three speeds. A sound-led case must be recoverable using onset times alone. A combined case supplies its position through the visible stream. For a setup with the result concealed, the schedule must equal the pre-event portion of the complete recording and contain no event, rim or post-tool cue. Repeating a setup on a copy must reproduce its raw projection and exact schedule.

In the 110-world catalog the check covers 33,000 legal setups, including withheld placements. Of these, 16,875 are sight-led, 5,250 sound-led and 10,875 combined. There are 3,750 setups with audible rim evidence. All 4,125 Level 7 setups have their first post-tool contact at 0.910 on channel 6. Both one and three contacts must occur in exploration for every Level 7 world. The delayed count currently encodes the same settled bit as the primary outcome. This timing check alone cannot distinguish a change in a persistent physical state from two readouts of the same bit.

## Removing either stream

The two rival experiments use only accessible placements to distinguish the accounts. They compare the projected evidence before any optional trace, editor readout or control labels. Both rivals agree with the opening.

**Remove sound.** One rival treats H as permanently fixed at its opening value. The visual projection of every accessible trial is identical under the rival and the actual rule. Hold X, Y and Z fixed and compare two available preparations that change the event. Restoring sound reveals both the preparation and the different event.

**Remove sight.** If a row has no visible spatial labels, its recordings may belong to a different ordering of the sites. The test selects an entire five-site line away from the opening and every reserved position. A rival shifts the registration of that row one site cyclically, applying the same permutation at every H. All other sites retain their labels. This bijection preserves the full collection of sound schedules, including multiplicities, preparation, event, rim, delayed marks, pan and texture. The test compares every schedule under that reassignment. It then finds two accessible sites with the same audible setup and different results. Restoring sight determines which site owns which response.

The current 29 combined worlds yield 10,446 accessible recordings per rival. For example, in u72, (2,0,−1,0) produces one event click and (2,0,−1,−1) produces two. Their positions are identical. At (−2,−2,−1,1) and (−1,−2,−1,1) the audible preparation is identical, but the event changes from one click to two. A visible position is needed to assign those recordings to their sites.

## Scope

The adapter test runs the real buffer creation and scheduling code against a controlled mono clock. It checks nonzero finite samples, unavailable and muted starts, interruption, resumption, cancellation, seeking and the cursor at every scheduled onset of a guarded recording. It does not measure device latency, hearing thresholds or accessibility on physical hardware. The missing-stream comparison assumes no spatial labels in the sound recording. Browser controls, captions and assistive representations need their own interaction checks.
