# Drawing and checking the observatory

The title and the experimental instrument share a transparent Canvas 2D renderer in `src/scene.mjs`. The surfaces in `src/materials.mjs` are sampled in three dimensions. All artwork is generated locally from geometry, gradients and seeded point distributions. The application controls the event clock. Rendering reads a placement and a supplied observation, with no access to rules, editor answers or the assessment plan.

## Inspect a particular world

Run `npm run author -- --inspect u23` from the project root, replacing the ID as needed. Its `art` record covers composition, scale, silhouette, light, palette, material, movement, sound, silence, touch, accessibility, quality and the first event. It also distinguishes the visible encounter from the projection used to inspect hidden geometry. This author command includes spoilers.

The register in `lab/portraits.mjs` measures the three spans of each sampled resting surface in lattice steps. It omits halos, axes and the protective rim. It reads the actual material colours and dimensions. For listening worlds it also reads the instrument profile. The renderer has eleven families of physical change and ten surface profiles. The profiles vary the cut of a shell, the number and pitch of vanes, winding, support structure, symmetry, thickness, fluting or wave geometry. A stationary listening instrument has a separate engraved collar. Those shared families provide a common vocabulary for observations. They do not establish originality of the underlying physics.

| Resting states | Main visual evidence |
| --- | --- |
| Whole / Three parts | A common centre gives way to three independently positioned shells. |
| Folded / In bloom | The upright sails spread outward around the same foot. |
| Separate / Joined | Two complementary lips meet along a shared boundary. |
| Hollow / Filled | The outer frame remains as a volume occupies its centre. |
| Level / Raised | The supports extend and a gap appears above the platform. |
| Single / Twin | A second plume opens opposite the first. |
| Fragments / Unbroken | Neighbouring arches extend across their gaps. |
| Still / Rippled | A ruled plane acquires alternating heights. |
| Downward / Upward | A tapered spire pivots through depth. |
| Wrapped / Unwound | Two wound lengths of fabric straighten sideways. |
| Narrow / Wide | The lips and wall of a throat expand together. |

A sweep between resting states uses a quadratic path for each 3D vertex. The path passes through three sampled configurations. Projection follows deformation. The renderer sorts parts by mean depth, cuts wire paths at the local focal plane and shades the rear threads behind a translucent centre. This is a layered rendering of permeable surfaces. It approximates visibility where two sheets intersect. The inspection section fades the material and exposes the selected lattice plane. A gap at the top of the independent rim and a continuous outline distinguish the protection states without relying on hue.

## Coordinates, input and time

The orthographic basis is right, up and toward the viewer at zero yaw and pitch, with canvas rows increasing downwards. The selected plane fixes the coordinate most aligned with the camera normal. The determinant of the other two projected axes has magnitude at least 1/√3. Inverting that two-axis projection and rounding recovers a lattice site. The tap test uses the canvas bounding rectangle in CSS pixels, so a change in backing resolution cannot move an input site. The signed coordinate controls can also change the held coordinate.

The drawing API is `createScene(canvas, options)`. Use `set(patch)` to merge observations or passive camera settings. `plane()` returns the held axis as 0, 1 or 2. `pick(clientX, clientY)` returns a new spatial triple or null. `draw(milliseconds)` samples the title clock, and `destroy()` releases observers, animation callbacks and cached surfaces.

The animated title has its own clock. The experimental material takes progress from `src/stage.mjs`. The main motion is centred on the event cue at 62% of the recording. The rim then responds and settles at 84%. Reduced motion holds the initial pose and switches the main state and rim separately at their cues. Identical settled frames are cached. The high-resolution backing is rebuilt when the drawing context is restored.

Sight-led play displays the surface response. In a combined encounter the spatial frame stays visible and the preparation and response travel in the signal. In a listening encounter the dial exposes only a fixed case and camera bearing. A pointer shows azimuth and the thicker half of the equator distinguishes views above and below the horizon. No probe, prior state, time, outcome or rim enters the dial drawing. Signed groups, raw alternatives, volume and replay are handled outside the renderer.

## Reproduce the checks

Install the project's development dependencies. Point `MAU_BROWSER` at a local Chromium executable. The second invocation includes the optional timing report.

```sh
MAU_BROWSER=/path/to/chromium node test/scene-browser.mjs
MAU_BROWSER=/path/to/chromium MAU_SCENE_BENCH=1 node test/scene-browser.mjs
```

The test starts a local server and substitutes a bare canvas for the application shell. It checks mesh values at all three detail settings and generates the author portraits. For each world and axis, it takes one legal, unrestricted training pair with equal other inputs and opposite real outcomes. Only spatial triples cross into the test page. A principal-axis view must produce identical RGBA pixels, then an oblique camera must reveal a difference before a result appears. Sound-only geometry is inspected in this test view. The actual listener must conceal every change to the experimental inputs and results.

At 352 × 318 CSS pixels and device scale 1, Chromium 143.0.7499.0 passed 330 projection pairs, 5,000 inverse camera placements and 110 listener cases. All 110 listener edge profiles differed when thresholded on horizontal scan lines. The checks also cover replay after scrubbing, separate rim timing, the high-contrast section at maximum detail, a simulated context restoration and explicit title frames. The colour-independent comparison composites over dark petrol, counts brightness changes of at least 8 on an 8-bit scale and counts pixels crossing a brightness threshold of 72. Both counts must meet minimums of 40 and 10 respectively.

| Comparison | Smallest count changing brightness | Smallest count crossing threshold |
| --- | ---: | ---: |
| Oblique view of the spatial pair | 2,804 | 599 |
| Body outcome | 3,516 | 1,287 |
| Open or sealed rim | 1,787 | 487 |
| Body outcome in high-contrast section | 2,541 | 1,226 |
| Listening dial above or below the horizon | 512 | 128 |

These comparisons detect identical or near-identical images. They cannot certify human recognition, perceptual uniformity, comfort or accessibility on a physical device.

## Adaptive quality and renderer timing

Automatic quality begins with ordinary thread density. A moving title initially limits the shorter raster side to 1,200 pixels, then tests 1,620, 2,160 and native density when frame cadence permits. Play starts at the display density. Sustained pressure reduces atmospheric detail, wire density, tint and raised threads before imposing smaller raster limits. Periods of stable timing allow a finer tier to be tested. Maximum quality forces fine geometry and native density within a nominal budget of 16,777,216 pixels and an 8,192-pixel side. Sites, transforms, event timing and outcome labels are independent of these choices.

This sample is from headless Chromium 143.0.7499.0 on a shared Linux host. Viewports and pixel ratios are emulated. The benchmark measures intervals between animation-frame callbacks, including automatic quality changes. Play repeatedly traverses the 120-step event with the probe at (2,−1,0), a positive event and a closing rim. The first play material splits, and the second unfolds. The title runs independently. Final pixels give the backing size at the end of the sample. The settled column uses the second half of the intervals. The last column averages the slowest 1% of intervals, rounding the count up. P99 uses the nearest rank.

| Case | CSS viewport × pixel ratio | Final pixels | Intervals | FPS | Settled FPS | Median ms | P99 ms | Slowest 1% ms |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Split, auto | 760 × 680 @ 1 | 760 × 680 | 240 | 58.8 | 59.0 | 16.7 | 16.8 | 44.5 |
| Split, auto | 390 × 390 @ 2 | 780 × 780 | 240 | 57.8 | 60.0 | 16.7 | 33.4 | 61.2 |
| Bloom, auto | 960 × 810 @ 2 | 1707 × 1440 | 240 | 52.7 | 55.8 | 16.7 | 50.1 | 83.4 |
| Title, auto | 960 × 860 @ 1 | 927 × 830 | 240 | 56.3 | 59.0 | 16.7 | 49.9 | 66.6 |
| Title, auto | 390 × 350 @ 3 | 763 × 685 | 240 | 52.9 | 59.5 | 16.7 | 50.0 | 100.0 |
| Title, auto | 1560 × 1360 @ 2 | 786 × 685 | 150 | 44.1 | 53.6 | 16.7 | 133.2 | 183.2 |
| Bloom, max | 960 × 810 @ 2 | 1920 × 1620 | 120 | 36.0 | 33.6 | 16.7 | 83.4 | 108.4 |
| Split, max | 390 × 390 @ 3 | 1170 × 1170 | 120 | 43.6 | 40.9 | 16.7 | 66.7 | 116.7 |
| Bloom, max | 1920 × 1080 @ 2 | 3840 × 2160 | 120 | 23.4 | 19.9 | 50.0 | 149.9 | 174.9 |

Native 4K was exercised at maximum quality. This host did not sustain 60 FPS there. Some automatic cases also missed 60 FPS, especially the large animated title. The sample concerns the isolated renderer and only the two specified play materials. Browser scheduling and contention vary. Full application latency, audio alignment, memory, touch, network conditions and results on physical devices require separate measurements.
