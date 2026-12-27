# Local browser measurements

Two tests answer different questions. The full catalogue run measures every investigation at two sizes. The reference run compares the same session across display densities, quality settings and a throttled connection. These are headless Chromium 143.0.7499.0 observations on a shared Linux host. They do not certify a physical phone, human perception, a particular graphics card or a guaranteed frame rate.

## Entire local catalogue

[Per-world measurements](frames.csv) contain 660 event windows from 220 complete editor sessions. They comprise 126,195 frame callbacks over 35.5 minutes of measured playback. Every run started a new synthetic profile, used the displayed editor controls and ended in a successful verdict. The test selected one real world at a time by restricting the available queue. It never populated a model by writing application state.

| Layout | Moment | Worlds | Median FPS | Lowest session FPS | Median slowest 1% in ms |
| --- | --- | --- | --- | --- | --- |
| Desktop | opening | 110 | 60.0 | 43.8 | 37.0 |
| Desktop | comparison | 110 | 60.0 | 48.1 | 31.9 |
| Desktop | result | 110 | 59.8 | 40.5 | 37.3 |
| Mobile | opening | 110 | 60.0 | 47.1 | 36.5 |
| Mobile | comparison | 110 | 59.7 | 40.0 | 36.5 |
| Mobile | result | 110 | 60.2 | 40.2 | 30.8 |

Desktop used the first construction at 1366 × 768 with density 1. Mobile used the alternative at 375 × 812 with density 2 and a touch-capable viewport. Both used maximum graphics, full motion and the raw equivalent signal option. The harness activated the controls using DOM click and change events. Separate tests used browser taps and the keyboard. Each frame sample begins when the view is present and ends when the replay control returns to rest. The frame count includes the first callback, so a short trace can produce a value slightly above the display cadence. Static frames and sound-only scenes place less demand on rendering. The persistence run and some other checks shared the host during sampling. After the extra originality review, both constructions of u01, u07 and u21 were retested at version 2. The table includes only the measurements of the current versions. Other investigations ran before a change to the initial loading styles and practice restoration. Those changes were checked separately on the final build.

## Cold start and interaction

| Profile | CSS view | Density | First paint¹ | Menu ready | Input queue median | Next frame median | Next frame P99 | Peak sampled JS MiB | Clock offset |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| desktop | 1920×1080 | 1 | 88 | 516.1 | 1.8 | 18 | 161.7 | 5.5 | 17.7 |
| desktop-max | 1920×1080 | 1 | 48 | 166.7 | 1 | 14.2 | 191.6 | 5.9 | 14.8 |
| phone | 390×844 | 3 | 68 | 211 | 15.1 | 31 | 122.2 | 5.3 | 6.1 |
| phone-max | 390×844 | 3 | 52 | 158.8 | 14.9 | 31.4 | 168.6 | 6.1 | 17.7 |
| uhd | 1920×1080 | 2 | 180 | 675.3 | 1.5 | 14.6 | 156.5 | 5.4 | 6.1 |
| uhd-max | 1920×1080 | 2 | 120 | 531.4 | 1.2 | 17.2 | 340 | 7.2 | 6.1 |
| slow-phone | 390×844 | 2 | 288 | 2359 | 14.9 | 33.1 | 90.9 | 5.4 | 6.1 |

¹ All times are milliseconds. First paint here means the browser’s first contentful paint. Menu ready is the first appearance of the Begin button. This is a different milestone from the final font load. The cache was disabled in a fresh context for each run. The slow-phone profile imposed 150 ms latency, 1.5 Mbit/s down and 0.75 Mbit/s up through Chromium’s network emulation. The other profiles used the loopback server. Profiles ending in max select maximum detail before the frame samples. Others use adaptive quality.

Input queue is the interval from the pointer event timestamp to its handling. Next frame measures from the same event timestamp to the next animation callback, including work done by the page. The test sampled 39, 39, 39, 39, 39, 39, 39 pointer events in profile order. JS memory is the largest of four heap samples from Chromium. It excludes native and graphics memory, and depends on garbage collection.

Clock offset measures the first Level 4 event label on the audio clock against the first scheduled result click. A positive value means the label arrived after the scheduled click. This measures scheduling and browser presentation logic. It cannot measure speaker, headset or display latency. The deterministic checks also decode every audio signal at three playback speeds and validate the raw equivalent.

## Reference session frame intervals

| Profile | Moment | Canvas pixels | FPS | Moving FPS | Intervals | Median ms | P99 ms | Worst 1% mean ms | Max ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| desktop | title | 1047×830 → 864×685 | 28.9 | — | 91 | 30.7 | 238.4 | 238.4 | 238.4 |
| desktop | opening | 1263×809 | 44.6 | 36.3 | 145 | 18.7 | 61.5 | 135.1 | 208.7 |
| desktop | decisive | 1263×809 | 58.9 | 58.1 | 191 | 16.7 | 36.4 | 53.5 | 70.6 |
| desktop | result | 1263×863 | 57.3 | 59.5 | 180 | 16.6 | 58.9 | 72.8 | 86.7 |
| desktop-max | title | 1229×974 | 23.7 | — | 75 | 40.8 | 91.3 | 91.3 | 91.3 |
| desktop-max | opening | 1263×809 | 56.9 | 56 | 185 | 16.7 | 37 | 47.4 | 57.7 |
| desktop-max | decisive | 1263×809 | 57.9 | 56.3 | 188 | 16.6 | 51.1 | 83.1 | 115.1 |
| desktop-max | result | 1263×863 | 58.5 | 57.3 | 188 | 16.7 | 31.2 | 40.9 | 50.5 |
| phone | title | 790×685 | 57.7 | — | 186 | 16.7 | 47.6 | 52.4 | 57.2 |
| phone | opening | 1053×861 | 53.5 | 52 | 174 | 16.7 | 53 | 53.9 | 54.8 |
| phone | decisive | 1053×861 | 60 | 60 | 195 | 16.7 | 18.4 | 19.5 | 20.6 |
| phone | result | 1053×861 | 55.1 | 55.7 | 179 | 16.7 | 66.6 | 83.5 | 100.4 |
| phone-max | title | 1170×1014 | 21 | — | 68 | 42.1 | 107.4 | 107.4 | 107.4 |
| phone-max | opening | 1053×861 | 49.5 | 45.7 | 161 | 16.9 | 91.1 | 98.4 | 105.7 |
| phone-max | decisive | 1053×861 | 55.8 | 54.1 | 183 | 16.7 | 43.3 | 46.6 | 50 |
| phone-max | result | 1053×861 | 56 | 53.5 | 182 | 16.9 | 38.6 | 40 | 41.5 |
| uhd | title | 864×685 | 25.6 | — | 82 | 32.1 | 161.1 | 161.1 | 161.1 |
| uhd | opening | 2526×1618 → 1686×1080 | 51.4 | 47.6 | 167 | 16.7 | 70.2 | 74.7 | 79.1 |
| uhd | decisive | 1686×1080 | 59.6 | 59.1 | 194 | 16.6 | 28 | 40.9 | 53.7 |
| uhd | result | 2526×1726 → 1581×1080 | 54.6 | 51.6 | 175 | 16.7 | 57.4 | 74.9 | 92.4 |
| uhd-max | title | 2458×1948 | 11.9 | — | 38 | 79 | 139.5 | 139.5 | 139.5 |
| uhd-max | opening | 2526×1618 | 39.7 | 29.9 | 129 | 17.8 | 70.9 | 75.1 | 79.3 |
| uhd-max | decisive | 2526×1618 | 26.5 | 13.2 | 86 | 17 | 179.5 | 179.5 | 179.5 |
| uhd-max | result | 2526×1726 | 34.5 | 23.4 | 112 | 16.9 | 93.7 | 110.9 | 128.1 |
| slow-phone | title | 780×676 | 59.1 | — | 189 | 16.7 | 30.3 | 32.3 | 34.4 |
| slow-phone | opening | 702×574 | 59.1 | 59 | 192 | 16.7 | 38.6 | 42.6 | 46.5 |
| slow-phone | decisive | 702×574 | 59.4 | 59.5 | 193 | 16.7 | 31.5 | 33.1 | 34.7 |
| slow-phone | result | 702×574 | 58.8 | 57.9 | 191 | 16.6 | 39.8 | 45.6 | 51.5 |

The viewport includes the interface, so the experiment canvas takes only part of the display. The UHD profile is 1920 × 1080 CSS pixels at density 2. The [renderer report](scene.md) separately covers a 3840 × 2160 canvas. Arrowed sizes are actual adaptive changes. Opening, decisive comparison and result windows last approximately 3.25 seconds. Moving FPS uses the intervals whose event cursor is between 30% and 96%. The title has no event cursor. The slowest 1% is the arithmetic mean of the longest ceiling of one percent of the sampled intervals. These measurements include frame scheduling overhead. Sustained 60 FPS was not demonstrated on all configurations.

## Long-lived storage

Chromium 143.0.7499.0 exercised the storage and grading layers in two real tabs for 5400 seconds. Across 89 synthetic profiles, 978 of 978 intended submissions were committed once. There were 533 simultaneous stale attempts, 445 late attempts and 267 refresh checks. This run started with an earlier Level 1 catalogue and kept that edition fixed as the remaining development work proceeded. It tested persistence and progression independently of rendering. Separate fresh-profile tests exercised the subsequent generation safeguard, latest laws and UI reload path.

A second run used the current store with its generation check and the revised seam experiment. It preceded the replacement of the opening law. The uninterrupted offline campaign subsequently checked all 110 current editions in one fieldbook. Over 1080 seconds, 195 of 195 intended submissions committed exactly once across 18 new profiles. The store rejected 106 competing attempts and 89 delayed attempts. There were 53 reload checks. The two runs overlapped and their elapsed times cannot be added to measure the duration of the development session.

## Reproduction

Use a recent Chromium executable and export its path as MAU_BROWSER. Run these commands from the repository root after installing development dependencies. The measurements are for this execution and will vary on another machine.

```sh
MAU_MOTION=1 MAU_REPORT=editor.json node test/editor-browser.mjs
MAU_REPORT=profile.json node test/performance.mjs
node test/endurance.mjs 90 > endurance.json
node test/endurance.mjs 18 > guarded.json
node tools/report.mjs editor.json profile.json endurance.json guarded.json
```
