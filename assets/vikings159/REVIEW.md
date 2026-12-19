# Revision 159

Source gate accepted after comparing the original 156 generated rear poses (14–17 and 52–55), the 158 edits and the new 80 × 80 cells at native size and enlarged. The standing target is 36 pixels high, two world units per pixel, with origin (40,48). Retain the original metal and cloth highlights. Restored the bent elbow from the source walk and drew a closed fist with thumb and cuff across all eight frames. No new prompt or image generation.

Runtime and aesthetic gates accepted for the reviewed sequences. The previous outward reach hid a layering error. The grips now return to x 33 and 46 with the helmet, shoulders and back over the hands. Early passes lost knee volume and narrowed the boot under Olaf’s tunic. Corrected both before acceptance. Reviewed the actual game walk in both directions, and climbing at 1×, 2× and portrait 1.5×. The shield and horns intentionally hide portions of the hand. The test checks intersections against the source helmet, plus leg width, hand details and rung alignment. All 1,404 mid-ladder samples matched with no drift on hold or reversal. Dismounts were not measured.

Rebuild with node tools/art/vikings/compile-motion159.mjs and reproduce the climb review with node tests/browser/ladder157.mjs 159final. The adjacent strips show real gameplay sprites.
