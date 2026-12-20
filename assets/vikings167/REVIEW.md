# Revision 167

Erik wears one long tapered beard with a gold tie. Baleog's nearer boot passes over the dark boot and the cuff tracks its path. The leg guide sets the lifted boot moving forward during the crossing. All figures use the existing 80 × 80 cells with origin (40,48), two world units per pixel, and floor boundary at 70.

## Reproduction

Run from the repository root with the checked-in raw sheets. ImageGen used the matching guide and prompt for each source. The swim source uses the same Erik guide.

```
node tools/art/vikings/guides166.mjs knot
node tools/art/vikings/baleog163.mjs stride167
node tools/art/vikings/gait167.mjs
node tools/art/vikings/extract165.mjs 167
node tools/art/vikings/proof165.mjs 167
node tests/browser/motion163.mjs 167b
node tests/browser/ladder157.mjs 167b
node tests/browser/swim165.mjs 167c
```

Use erik-raw for land actions and swim-raw for the last eight source cells. Only the first eight cells of baleog-raw are used. His remaining actions retain the 166 sources. Ladder and Olaf sources stay at 165. Registration logs coordinate corrections. Whole-frame phase selection now favors the intended eye layout.

## Critique

The first Erik run failed because the beard hid both hands. The revised guide articulates the nearer fist above the beard and gives each leg its own contact and passing positions. The next walk passed independent source, runtime and aesthetic review, including mirrored 1×, 2× and phone 1.5×. The forward swing remains pronounced when accelerating from idle. The far hand passes behind the torso. A separate swim take removes an extra trailing gold band.

The reviewers accepted Baleog's revised walk. The nearer boot travels back across the planted part of the stride, lifts and swings through to the next contact. The brighter cuff and the deep shadow on the far boot make the legs readable. The shadow change remains noticeable on leaving idle. The suite tracks the cuff, checks fist visibility and confirms every other Baleog cell stays byte-identical to 166. The GIF uses 110 ms per frame for inspection. Game timing remains distance-driven.
Both reviewers accepted the replacement swim frames at all three zooms. A hand briefly crosses the beard on the sixth key. The single tie remains visible throughout.
