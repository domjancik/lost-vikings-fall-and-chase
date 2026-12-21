# The Clockwork Orchard • playtest gauntlet

This is a self-contained one-room study. Open output/orchard/Clockwork-Orchard.html
after running node tools/dev/orchard-preview.mjs or use npm run dev:orchard.
The private preview server allows only the four modules/documents and five images.
No release manifest, saved progress or live campaign changes are needed.

## Repeat on every candidate

Run npm run review:orchard from the repository root with Chrome and Playwright
available. Use CHROME_PATH and PLAYWRIGHT_PACKAGE to override the local defaults.
The latter points at Playwright's package.json. The command tests the model, builds
the offline file, then uses normal inputs on desktop 1× offline, 2× and emulated
phone 1.5×. Inspect output/orchard, close and mobile. Each capture pauses the
simulation and records the camera and state before resuming. Run npm test and
the regular build and release check separately.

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

## Initial results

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

## Art provenance and registration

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
