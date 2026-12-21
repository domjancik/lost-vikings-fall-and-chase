# Baleog walking with the bow

Run `node tools/art/vikings/bow169.mjs` for the guide. The reference uses the approved 168 poses. ImageGen rendered the complete poses in raw.png using prompt.txt. Run `node tools/art/vikings/extract169.mjs` to reproduce the native sheet and the registration and pixel corrections. Eight distance-driven steps run across each row. Six release phases run down the sheet. The gallery cycles through all 48 combinations.

Independent art review accepted the source, native density and runtime appearance. The 36–37 pixel figures retain the glove, gaze and heel line. Independent motion review accepted the alternating boots, recoil, stop and reversal. The near boot becomes darker on returning to the stationary 168 pose. The foot stays planted.

Run `node tests/browser/motion163.mjs 169 1x2xmobile --bow-walk` to reproduce 96 simulation frames at 60 Hz with four releases. The strips use nearest scaling by actual camera zoom, including 1.5× on mobile. The GIF plays the 2× strip at 30 ms per frame for inspection. Receipts include the loaded sheet hash and projectile coordinates.

## Shot review

The glove is 44 world units above the sole. Horizontal shots remain there. Magnetic surfaces rotate this offset with the shooter. The Lode Engine uses the shared projectile pass once.

The route suite exposed nine levels that needed adjustment. Story chapters 2, 4 and 6, the high chime, Cycle of Depths and Storm Loom move targets with their artwork. Clockwork and Refraction accept hits on previously ignored parts of visible targets. Scrap Orbit moves the brake rope down for inverted shots. The floor shot must miss. Recheck with `npm test`.
