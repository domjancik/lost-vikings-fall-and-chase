# Fourth motion review · 18 December 2026

**Runtime gate accepted.** The source game rendered the imagegen90 skin in
Inside the Clockwork. All three loaded PNG hashes matched the files here
at each zoom. Each 80 × 80 cell is drawn at two world units per pixel with
origin (40,48) and planted sole at exclusive row 70. The deck is at y=800.
All eight running phases were staged in both directions with both shield
positions. The camera, actor skin, gait index, grounded state and shadow
plane were checked per sample. There were no browser exceptions.

**Aesthetic gate accepted for the reviewed poses.** Compared with the
earlier walk row, near and far boots stay distinguishable through the
passing poses and exchange the lead at opposite contacts. The ankle shading
ties the trouser legs into the leather boots. Helmet glints, beard volume,
armour and the shield's wooden face remain readable at gameplay size.
Baleog retains his blade while moving. Olaf keeps both palms at the raised
rim through landing and hurt. The raised and front strides read consistently
when mirrored. No stray hand fragments were visible with actors spaced apart.

## Evidence

Local captures under `output/gait-review/pass4/` use the production renderer
with controlled pose inputs. These are visual checks, not a timed traversal.
The climb strip checks limb order and equipment poses only. It does not
measure hand placement against ladder rungs.

| Evidence | Browser viewport | Rendered view |
| --- | --- | --- |
| `1x-left-up.png` | 1440 × 900 | 1264 × 790 at 1× |
| `2x-right-front.png` | 1440 × 900 | 632 × 395 at 2× |
| `mobile-right-front.png` | 430 × 780 | 291 × 527 at 1.5× |

The comparison starts at `output/gait-review/baseline/1x-right-front-strip.png`.
Final sequences include `1x-right-front-strip.png`, `2x-left-up-strip.png`
and `2x-land-hurt-climb.png`. The local `1x.json`, `2x.json` and
`mobile.json` record each frame and the SHA-256 values for
`assets/vikings156/erik-native.png`, `baleog-native.png` and `olaf-native.png`.
