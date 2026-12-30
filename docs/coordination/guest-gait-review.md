# Transformed movement and handoffs

## Replacement for 529c1e1

Reject the previous walks. The guide bent the trailing arm backwards
and replaced the worker's long tunic with a short shirt and trousers.
Sampling also lost pupils. The earlier frame-count check missed all three.

Use tools/art/echo/gait-guide.mjs and assets/echo/source/gait.txt for the
new full poses. Run tools/art/echo/stride.mjs on the preserved gait.png.
The export restores eyes and separates the Prince's curled fingers from
his wrists on poses 4 and 8. The worker now travels 48 world units per
cycle. Compare the step strip at five simulation ticks per sample.

Review the raw sheet, native pixels at 6×, both directions in the motion
strips and all eight in-game cells at each zoom. Check the purple shadow
on the Prince's far leg and the worker's brighter hair against idle.
The earlier production notes below are historical.

## Prince and worker silhouette correction after 18ba410

The first pass missed a repeated leading leg and a two-beat silhouette
despite distinct atlas indices. Require physical evidence of the near leg
loading, passing behind and returning above the floor. The unit probe
identifies white cloth or bright peach skin in the lower sprite, checks
travel through the midline, and checks the lifted foot against stance.

Both regular strides use eight complete 44×44 cells at 88×88 world units.
The runner is 34–35 native pixels tall, the worker 29. Use the bottom
edge for ground contact. Keep the Prince's deliberate careful step separate.
Run tools/art/echo/stride-guide.mjs for the motion reference. The first
render lost outline detail in processing. The accepted second source uses
that render as a pose reference with prince.png and orchard/native-poses.png.
Run tools/art/echo/stride.mjs to pack it. No limb replacements or resizing
of individual cells.

Run `node tests/browser/scene-sweep.mjs strideFinal 10 11 1,2,1.5 stride`.
Compare all 48 right-facing samples with strideOriginal from the baseline.
The worker samples are matched by phase rather than tick. Review left
travel and settling in both engine motion reels. Independent art, motion,
runtime and scene reviews accepted the second set. Shadows in the Prince's
run are slightly deeper than idle, and the worker's hair is simplified.

Baseline 0cdbe5d. No art assets changed. The native sheets are preserved.
The existing poses limit the Samurai's rear-foot motion. Some foot slide
remains. Changes to pose order, registration and cadence reduce it.

## Repeatable checks

From a verified build run the following in order. Keep the build fixed
while capturing. The sheets are controlled setups using the engine renderer.
The sweep uses stage replays with explicit probe positions for climbs.

```
node --test tests/unit/guest-motion.test.js
node tests/browser/orchard-motion.mjs
node tests/browser/echo-motion.mjs
node tests/browser/scene-sweep.mjs actionFinal 10 11 1,2,1.5 actions
node tests/browser/scene-sweep.mjs guestReach 13 13 1,2,1.5 climb
node tests/browser/scene-sweep.mjs guestEdges 13 13 1,2,1.5 edges
node tests/browser/gardens.mjs 2
node tests/browser/spark.mjs 1.5 guest
node tests/browser/observatory.mjs 1.5
node tests/browser/observatory-input.mjs
node tests/browser/scene-sweep.mjs guestFinal 1 16
```

## Findings and verdicts

- Compare output/sweep/gaitBefore and guestReach. Counting all eight
  columns missed repeated right-hand reaches. Independent review accepted
  the alternating worker pulls across 48 ascent views. Side rails support
  intermediate keys. Drawn fingers are not individually constrained.
- Compare actionBefore and actionFinal and the reels in output/orchard and
  output/echo. Independent runtime and scene checks accepted the first
  step, cadence and landing changes. The old Prince walk probe spent most
  of its time falling. Its replacement asserts floor contact and includes
  careful steps. Link, Sonic and Mega Man use the side-room motion probes.
- The main sweep covered 375 frames before the final bottom clamp. The
  affected ladders were probed again afterward. Independent review of 36
  endpoint captures passed after bounding the drawn sole by the moving
  ladder bottom. The Orchard probe holds, reverses and steps off. Simulation
  tests check ladder height keys in both directions at 60 and 120 Hz.
- The spark probe checks 24 distinct frames. The vector route checks
  separation, reunion and exit. Measure star distribution on the field
  pass before machinery occludes it and retain the composite for review.
  These nonwalking forms have no humanoid foot cycle.
- Run the keyboard route separately. Slow rendering caused late releases,
  overshooting a ladder and timing out during a walk. Use keydown and
  rendered simulation time for the turns. Check the approach before Up.
  The keyboard replay reached the exit with all three at full health.
- Desktop 1× and 2×, emulated landscape touch 1.5×. No physical phone pass.
