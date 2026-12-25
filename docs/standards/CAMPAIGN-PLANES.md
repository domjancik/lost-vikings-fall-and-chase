# Campaign background recovery

Baseline 63707a2. Follow the [One More Thing recovery](NIGHTSHIFT-PLANES.md) for retained plates. The renderer, foreground, layer offsets, puzzle timing, controls and camera are unchanged. All reductions are offline. There is no screen-space sharpening pass.

## Preparation and reproduction

Start with the original plate and the existing destination size. Inspect both. The original sampler missed fractionally covered samples in several later rooms. Three earlier rooms had softer edges already in the source or a different reduction. Compare their new treatment against the original as well. Reject extra texture which competes with controls.

Run node on tools/art/scene/early-planes.mjs for the three standalone images. The room packers under tools/art are orchard.mjs, nursery-grid.mjs, echo.mjs, observatory.mjs, suncrane.mjs and chair.mjs. Those commands rebuild other sheets too. Review the diff and keep unrelated output out of the release.

- Use recoverPlane for individual landscapes only. The rounded option tolerates at most one output row of aspect rounding. Split atlases at their original panel bounds before recovery. A second pass on a prepared plate loses detail.
- Resolve soft source masks at 128 before integrating coverage. The initial trial treated faint matte residue as solid, closing parts of the arcades. Inspect actual windows and openings. Inspect wires separately. Suncrane restores the original dark cables and brighter sling strands within the two crane crops.
- Preserve the Nursery hall behind the drive. Its original gold arcs competed with interactive hardware when sharpened. Only the four world panels are recovered. Their retained source and prompt are assets/nursery/source/world.png and world.txt.
- The other early panoramas already have clear timber, ironwork, brick and light edges at their authored pitch. Leave those, the sewer architecture and the previously recovered Nightshift plates unchanged.

Run npm run build, then node tests/browser/plane-review.mjs 63707a2. Optional trailing room IDs restrict the comparison. The test draws both sets in the same running room with simulation stopped after movement. It refreshes the Warden grade cache for this comparison only. Compare the two PNGs at each zoom. Verify native texture draws, skin and framing in the JSON files. The render loop can advance cosmetic effects or the HUD clock between captures.

Also check the rooms in motion using the existing orchard-campaign, nursery, echo, observatory, suncrane and chair browser scripts. The high field and final horizon require the high and sleep milestones. Keep their actual draw traces and camera captures. Recheck art hashes including prompt line endings with npm run release:check. Historical captures remain available at the baseline commit.

## Scene review

Source and native output accepted after the soft-mask, crane and hall corrections. Runtime scale accepted at 1× and 2× desktop and 1.5× landscape phone emulation. Compared to the quiet arches behind the wheel in Inside the Clockwork and the clear machine silhouettes in Ember Freight. Independent readers judged scenery from stills. Route checks are separate evidence.

| Room | Scene verdict and first reading |
| --- | --- |
| The Drowned Regulator | Pass. Rivets and stone gain definition behind the bell, stream and vertical rail. |
| The Fourfold Warden | Pass. Subtle blue cross-bracing stays behind the limb. The right HUD still masks some of the threat. |
| The Cycle of Depths | Pass. Pipes resolve behind the lever and ladder. The bright falls still draw attention. |
| The Clockwork Orchard | Pass. Foliage is busier through the wheel but the rim and scoops dominate. |
| The Pattern Nursery | First pass rejected. Revised pass accepted with the quieter center and clear field routes. |
| The Drowned Kingdom | Pass. Kelp and carved arches stay behind the water drive and gate. |
| The Hanging Gardens | Pass. Mosaic and vines stay behind warm columns and basket. The wheel obscures the climber during the grip in both builds. |
| The Iron Cathedral | Pass. Stained-glass leading does not obscure the cord and hanging weight. |
| The Weight of Nothing | Pass. Cloud rims stay distinct from the cyan control and black fields. |
| The Unfinished Kingdom | Pass. Violet scaffolding recedes behind the climb. Both distant loads keep their slings. |
| The Fourth Chair | Pass. Snow and bridge edges resolve behind the figures. The view remains centered on the sun and the group. |
