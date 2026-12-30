# Transformed movement and handoffs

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
