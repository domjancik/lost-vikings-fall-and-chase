# Campaign playtesting

In The Fall & The Chase, press F2 or tap DBG. Choose a level and a point under **Start from**. **Play Stage** hands you control immediately. **Preview Exit** independently plays the approach to the selected level's exit. Let automatic transitions run or press Enter when prompted. The finale plays the homecoming. Previewing skips the round save on both sides of the crossing. Loading a playable stage uses normal debug level selection and saves that level.

The 83 stage names in `src/app/debug-stages.js` refer to seconds in recorded solutions. The route table loads on demand. Replaying inputs from a fresh state restores allies, inventory, velocities and mechanisms at the same 120 Hz as gameplay. After physics or level changes, use Node 24+ to regenerate with `node tools/build/debug-routes.mjs`, review the timestamps, and run `node --test tests/unit/debug-stages.test.js`. Keep the raw command sequences out of the initial game bundle.

After `npm run build` use these browser checks.

- `node tests/browser/debug-stages.mjs` exercises touch selection, two Momentum Works checkpoints, automatic crossings and a manual portal. LIVE_STAGE_URL may specify a deployment with a trailing slash.
- `node tests/browser/campaign-stages.mjs` visits named stops and measures draws. Other campaigns get three camera samples per room. LEGACY_ONLY=1 isolates those.
- `node tests/browser/relief-routes.mjs` completes all 11 normal-mapped rooms. Set RELIEF_SAMPLES to a capture directory name and RELIEF_TIMING=1 for five positions per room, alternating lighting off and on. RELIEF_PREVIOUS=1 substitutes renderer files from 5275c90. Use RELIEF_SOFTWARE=1 separately for reproducible pixel comparisons.

## Review against 5275c90

Desktop Chrome, 844 × 390 touch viewport, Canvas. Across 55 lit views, median draw time fell from 5.53 to 3.88 ms and the 95th percentile from 19.85 to 14.42 ms. Median Scrap Orbit fell from 19.85 to 10.82 ms, Lode from 7.52 to 4.27 ms, Sewer from 17.05 to 14.42 ms. Some inexpensive rooms varied by a few tenths in either direction. Each measurement uses the median of five six-draw batches with readback. This measures drawing at fixed simulation poses and excludes input, simulation and display scheduling. Physical phone performance remains unmeasured.

Source and processed art unchanged. Runtime visual gate passed. Independent scene review passed for all 11 rooms including routes, hazard visibility and grounded contacts. Accelerated draws differed in 17 of 165 native captures, including tiny color rounding differences. Software Canvas matched all 165 at 1×, 1.5× and 2× after waiting for the Clockwork support art. The earlier dragon stop places the emitter under part of the mobile HUD. The following laser crossing offers a closer look.
