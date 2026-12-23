# Power spark review

Before changing either circuit, compare against fd51409 with imagegen90. One effect owner in src/render serves the world, the portrait, remote insets and both chambers. The centre is the collision point. One native pixel equals two world units. Author the luminous nucleus, perimeter and streamers on a 48 × 48 native grid centred at 24,24. HUD uses the same core without scene optics. No rescaled paintings.

1. Review the native cycle alone on dark and bright grounds. Reject wandering cores, palette jumps, square trails or a random flicker. Freeze time twice and compare.
2. Replay in both rooms. Inspect cold rails, powered ends, the open gap, moving horizontal and vertical charge, steering in flight, a miss, rest, the swivel, the diverted circuit, intake and restoration. Current should heat the metal and glass along an attached conductor. Reject light jumping the gap or making dead branches read as live.
3. Compare distortion on and off. Confirm that actual scenery is displaced at native pitch. HUD, health and dialogue must stay outside the sampled scene. Bound sampled area and strip count independently of screen size. Cull offscreen sparks. Check a stationary spark, moving wake, instant retry and both directions. No frame accumulation or canvas readbacks during play.
4. Compare first attempt, corrected pass and final art to the baseline in the same pose. Run input routes with default final skin at desktop 1× and 2× and emulated phone 1.5×. Ask independent reviewers for source, motion, runtime and whole-scene verdicts. Preserve failures, fixes and evidence.

## Review record

![Five passes through the junction, open end and airborne arc](spark-passes.png)

Left to right, the original square centre, the washed-out first pass, the socket-like second, the open corona, then the final reduced bloom and smaller hot centre. Each column uses the same three simulation milestones.

![Two-second native cycle on dark and bright grounds](spark-cycle.png)

- Source and native art pass. The procedural spans in src/render/spark-optics.js directly produce 24 distinct 48 × 48 tiles. There is no separate painting or resampling step. The two-second cycle repeats exactly.
- Runtime and whole scene pass. Independent inspection found the centre readable against the sky and sockets, the wake directional and heat localized. A second reviewer passed motion and bounded render work. No hardware frame-time claim.
- Chapters 18 and 19 cleared at desktop 1× and 2× and emulated touch 1.5×. The striped flight probe displaced 3,264 pixels with 74 draws, none beyond 42 native pixels. The offscreen probe skipped the effect.

Run npm run build, then node tests/browser/spark.mjs 2 final. Repeat tests/browser/nightshift.mjs and tests/browser/chair.mjs with each zoom as the first argument. Run node --test tests/unit/spark.test.js for contact, reversal, rest and retry checks.
