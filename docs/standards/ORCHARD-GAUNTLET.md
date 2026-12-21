# The Clockwork Orchard • playtest gauntlet

Choose The Fall & The Chase → 11. The Clockwork Orchard in the main game.
The campaign uses stable ID 13. The Nursery keeps ID 12 and now follows it.
The standalone HTML and tools/dev/orchard*.mjs are historical prototype material.

## Repeat on every candidate

Run npm run review:orchard from the repository root with Chrome and Playwright
available. Set CHROME_PATH and PLAYWRIGHT_PACKAGE (the latter points to package.json)
as needed. The suite uses the shared engine, builds dist, generates an engine
motion strip and plays the actual picker, arrival, exit and next chapter on
desktop 1× and 2× plus emulated mobile 1.5×. Inspect output/orchard/campaign-*
and the camera receipts. Verify all three heroes enter untransformed, walk
back through the left edge, and leave in original form. Review missed scoops,
late cuts, bell recovery and early cuts with the engine unit tests. Run npm
test and npm run release:check separately.

## Campaign art and control checks

Rebuild with node tools/art/orchard.mjs. Use only the manifest assets.
The valley and transparent aqueduct scroll independently on both axes.
The fixed masonry anchors the tank, shrine and arch. The shared terrain lip
supports the separate garden and vault facings. The mill, actors and field
optics remain independent. The stage study supplies only the bottom 71 rows
of garden trim. Never ship the composite. Compare entry, dig1 and restored
for differential motion, contact and coverage. All scenery uses prepareScenePixels. The outside hall stores two 112-pixel margins masked by orchardRows. Check entry, retreat and the cleared arch at every zoom. Regenerate the margins when changing the transformation contour. The 512² mill, 324×243 hero
and 320×213 prop atlases have registered native crops drawn at two world
units per sample. All three forms share the ladder. The Lemming climbs from the parts atlas.
Dizzy and the Samurai use the rear-facing climb atlas (176×88, 44×44 cells).
Its reference is assets/orchard/native-poses.png. The egg uses a separate
source pitch. Inspect rows 10–12 of the engine strip for ascent, hold and
reversal. Compare dizzy and samurai captures at all three scales. Check that
the top landing remains accessible and that digging remains Lemming-only. Compare the
wrist and boots on both sides of the Samurai's blade in the slash atlas.
Check the wheel support, scoop trajectory, bell seating before ringing, weight
clearance and the phone picker at the exit. Review the saved v3 evidence in
config/art-reviews/assets/orchard. Refresh approvals after any changed art.

## Critique sequence

1. **Source and fit.** An independent art reviewer compares idea.png, the actual
   unscaled atlas and character crops in motion. Check material ramps, masks,
   facial consistency, uniform body volume and kit density. Reject neighbouring
   frame bleed. Record which cells are used. No artist approves their own work.
2. **Silhouette and support.** Inspect both directions, the entrance transformation,
   ladder reversal, pick impact, water landing between and inside cups, wheel rim,
   shrine, cable cut and gate extremes at each zoom. Look for unsupported machinery,
   objects below ground, blocked interactions and UI covering contact points.
3. **Motion.** A separate reviewer watches in real time and steps the same route.
   Compare acceleration, pause, reversal, grip, footfall, load transfer and recovery
   with actual contact frames. Verify the entire jump prompt window. Miss once
   without input. Every moving part must visibly follow its cause.
4. **Discovery.** A fresh player starts with hints off. Ask them to predict what
   breaks the clay, what drives the scoops and what restrains the gate. Observe
   where they hesitate. If they can describe the puzzle but cannot operate it,
   widen the interaction window or correct contact art. If the rule itself is
   unclear, improve its demonstration before adding text.
5. **Pacing.** Introduce one low-risk action, one moving handoff and one combined
   payoff. Time each separately. Verify a premature slash, expired bell, missed
   jump and late crew switch. Recovery must preserve solved work. Record optional
   hint use and first-time completion separately from the scripted route.

After a failure, retain the captures and record the failed assertion, change and
retest. Repeat the affected direct observations and entire route. After four
failed rounds, keep the prototype private and list blockers. A local playtest
verdict does not grant shipping approval. Apply VISUAL-REVIEW-GATE.md including
the v3 receipts before campaign integration.

## Historical prototype results

- Round 1 failed. The upper scoop auto-collected the bell. A mid-stride pose
  persisted after walking on the ledge. Water missed the cups, the crossbar
  floated, the weight crossed the deck and a sword-tip pixel leaked across cells.
- Round 2 failed on a premature Jump cue. Preserve upward scoop velocity on
  launch. The prompt now covers a tested 126 simulation ticks at 120 Hz.
- Round 3 passed independent source, aesthetic, runtime and motion checks for
  local play. All three input routes completed. Added drain, raised climb cue,
  mobile side controls, mirrored captures and zoom-specific arrival captures.
  The offline and both server routes passed the repeat.
- Publication pending. A fresh-player discovery trial, complete mirrored loops
  at speed and per-asset release receipts remain outstanding. The automated
  route measures execution only. It cannot certify first-play enjoyment.

## Prototype art provenance and registration

assets/concepts/orchard contains the generated images and their prompts.
idea is the composition study. stage is the empty 1672×941 background.
cast was superseded when the player supplied the three character references.
heroes uses those uploads in Dizzy, Samurai, Lemming order plus idea. The
original uploads are not runtime assets. details uses heroes and idea. mill
uses idea. The opening poses come from assets/vikings173/rest.png (imagegen90).

Draw the working atlas directly at native size. Registration and irregular
action boundaries live in paint.js. No extracted pose is resized. Actual idle
heights are 116, 147 and 122 px. Keep the global world raster separate from
the shipped game's smaller raster. Use details rows 1, 3 (empty/full only),
4 and 5, plus hardware in row 6. Reject the intermediate buckets showing
water on the exterior. Observe the three crop boundaries at x764 and x962
in the fourth hero row and at the base of each pose.
