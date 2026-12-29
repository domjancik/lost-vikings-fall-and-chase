# Chapters 12–16 at b178d7f

Ran `node tests/browser/scene-sweep.mjs base 12 16` against the built game. Reviewed 39 checkpoints at 1×, 2× and phone 1.5×. No source rectangle exceeded its bitmap in the 117 samples. Paths below are relative to `output/sweep/base/`. Dimensions and positions in the findings are world units unless labelled otherwise.

1. **High · 12 The Weight of Nothing (17)** — `12/1x-1.png`, `12/1.5x-12.png`. The star band erases the ladder at x1340 from y1382 to 1442. The lower ladder and lens rail also disappear behind the same field. The black interiors and broken bright edges are intentional. In observatory/render.js the pane pass runs after both kinds of hardware. Paint the ladder and rail after the field, keeping the moving lens and transforming crew above both. Verify the lens travelling past both ladders.
2. **High · 13 Pattern Overload (21)** — `13/2x-1.png`, `13/1x-12.png`. The small steel step at x424–508 y924 hangs below a bearing connected only to a pipe. The wider y800 landing and the brake shelf have no continuous support through that bay. In overload/render.js the x314 and x472 piers stop at y800. Seat the bearing and ledge on a continuous support down to y1100, keeping the ladder and brake visible. The large slate areas in `13/1x-32.png` and `13/1x-134.png` are deep terrain infill, not missing images. Preserve field edges and the pit's dark silhouette.
3. **Medium · 14 The Unfinished Kingdom (18)** — `14/1x-41.png`, `14/1x-exit.png`. The high decorative arch immediately left of the blue window tower has its right foot partly beyond the edge of the stone lintel. That lintel sits over the rear theatre box without a clear footing. In suncrane/render.js galleries(), move the arch inboard on the slab at x1710 y896 and tie the slab to the box below it. Keep this recess behind the crane and the moving cart. The bird remains visible through its bars in the sampled handoff.
4. **High · 15 One More Thing (19)** — `15/2x-54.png`, `15/1x-exit.png`, `15/2x-exit.png`. The bright conductor continues through the roof of the return chamber and terminates squarely in open air after the sides withdraw. nightshift/relief.js sends the segment at x2780 from y790 to y1210 while glassWell() retracts. Retract its visible end into the upper housing as the glass withdraws, matching the light pass. Preserve the spark route to y1204 during printing. Compare the corresponding chamber in chapter 16, where the conductor already ends at the roof.
5. **Medium · 16 The Fourth Chair (20)** — `16/2x-84.png` compared with `16/1x-84.png`. The left edge of REWIRING crosses the lower right border of the mug panel and the value lands over the flying maker. Move the narrow-view prompt below this panel without covering Baleog or the inset. Check the countdown while switching. The enlarged furniture by the hearth changes during the welcome sequence. The size mismatch is deliberate there. The reunion raft and four figures retain their silhouettes against the bright horizon.

These findings cover sampled gameplay and draw order. They do not certify motion between checkpoints, replacement art or release readiness. Repeat matched views and independent review after any changes.

## Matched repair review

Ran `node tests/browser/scene-sweep.mjs repaired 12 16`. All 117 base/repaired pairs have matching camera receipts, the expected stable ID, ready imagegen90 art and the requested zoom. Desktop resolution was 1120×576 at 1× and 2×. Phone resolution was 844×390 at 1.5×. See the adjacent .review.json receipts for camera bounds and resolved sheets (assets/vikings173/erik-native.png and assets/vikings168/{baleog,olaf}-native.png). No source rectangle exceeded the bitmap. The 132 tests across observatory, overload, suncrane, nightshift, night-relief, chair and chair-volley passed, including retraction, reverse stroke and light clipping.

Source gate unchanged for all five rooms. The fixes reuse existing sprites without changing artwork or resampling. Runtime and scene verdicts below cover the changed placements and effects in sampled frames. I implemented the repairs, so this table is the owner's review. Independent review remains separate.

| Chapter | Runtime | Scene | Evidence under output/sweep/repaired |
| --- | --- | --- | --- |
| 12 | Pass | Pass | 12/1x-1 and 12/1.5x-1 show the ladder continuing through the star strip and both ends of the rail meeting their stops. The lens stays in front. |
| 13 | Pass | Pass | 13/1x-1, 13/2x-12 and 13/1.5x-1 show the shop pier reaching the floor and the bearing attached to the hanging step. The deployed ladder stays visible. |
| 14 | Pass | Pass | 14/1x-exit and 14/1x-41 show both arch feet within the stone top and its rear supports behind the boxes. The cart and organ remain distinct. |
| 15 | Pass | Pass | 15/2x-54 retains the spark path through printing. At exit at all three scales the feed terminates inside the crown and the passage is clear. |
| 16 | Pass | Pass | 16/2x-84 places the entire countdown between the mug panel and the selection arrow. At 1× and on phone it remains clear of the maker. |

Supplemental fixed-camera close-ups in output/late-audit/detail/12/{2,1.5}x-1.png and 14/{2,1.5}x-41.png frame details outside the regular close camera. These use the same replay states with the camera repositioned for inspection.
