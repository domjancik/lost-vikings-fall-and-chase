# The Fall & The Chase · SpriteFusion lighting experiment

Open the built game with `?relief=1` or `?relief=0` for an initially unlit comparison.
Both open One More Thing. The other original trial links are `?relief=sewer`, `?relief=freight` and `?relief=clockwork`. See the seven additional rooms below. Trial visits preserve the campaign checkpoint. Toggle
with **L** or the toolbar button. The amber underline indicates lighting is on.
Open the sun button beside L to adjust the live effect. Drag the panel by
its header. Values persist locally. Reset restores the following defaults.

| Control | Default | Range | Purpose |
| --- | --- | --- | --- |
| Overall strength | 100% | 0–500% | Gain for all new directional lighting |
| Environment interior | 22% | 0–100% | Extend edge light onto machinery and scenery |
| Viking strength | 200% | 0–300% | Extra multiplier on the current Viking sheets |
| Viking interior | 15% | 0–100% | Extend edge light onto Viking bodies and equipment |

Both interior sliders use 1% steps and inherit the old shared interior value.
At zero, only the corresponding group's rim pixels receive highlights.

Changing a slider enables lighting. Setting Strength to zero restores the
original scene with its existing glows. Viking gain does not affect other
skins, guest forms or the spark itself.
Ordinary visits skip the data request. Each supported room loads its own palette and normal atlas
on entry. Unsupported rooms use the regular rendering path.

## Reproduce

Use [Sprite Fusion Sprite Normals](https://github.com/Hugo-Dz/spritefusion-sprite-normals)
by Hugo Duprez (MIT), Rust 1.85+ and the project Node dependencies. The CLI is
a local production tool. No Rust code runs in the browser.

```sh
git clone https://github.com/Hugo-Dz/spritefusion-sprite-normals.git output/sprite-normals
git -C output/sprite-normals checkout d14b06726cabab09c68a403ce2e684a52efbfe4c
cargo build --locked --release --manifest-path output/sprite-normals/Cargo.toml
npm run build
node tools/art/night-relief.mjs
npm run build
npm run release:check
node --test tests/unit/night-relief.test.js
node tests/browser/night-relief.mjs
node tests/browser/room-relief.mjs
node tests/browser/relief-routes.mjs
npm run dev -- --dist
```

Alternatively point SPRITE_NORMALS at the built executable. Rebuild after
changing the source sheet, G palette or SpriteFusion parameters. The initial
build supplies the G pixels. The second build includes the refreshed binary.
The generated normal maps in output/night-relief are local inspection files.
The checked-in compressed lookup table is sufficient for deployment.

## Rendering and review

Generate DirectX normals (positive Y downward) at native size. Isolate the
80×80 character cells, hardware cells and fittings. The irregular furniture
sheet uses its transparent gutters. Keep transparent pixels and near-black
outlines untouched. Classify the opaque pixels as contour, bevel or interior.
Store three normal components and an index into deduplicated highlight ramps.
Each ramp contains four warm and four cool indices into the actual
128-color G room palette, using 255 for no highlight. Each choice must increase
luminance. No shadows or ambient multiply. Existing spark effects and lamp glows
still composite independently.

Transform each light into local space before evaluating the facing direction,
including mirrored poses, rotated conductors, the moving lift and inset cameras.
Use the strongest incident light per pixel. The overlay shares the crop, mask,
rotation and native grid of the base sprite. The effect does not sample the
framebuffer. It falls back to the ordinary draw until data is ready.
The circuit artwork and pulse emitters share the same routing, cadence,
orientation and live states. The lift rail lights move with the deck. Miniature
windows, the fissure, field, fuse and reassembly beam light nearby sprites.
Cull lights against 16-pixel sprite tiles before evaluating the normals.

Review the press, fuse, motor, lift, contact gap, arc, pivot and chamber at
desktop 1× and 2× and touch 1.5×. Inspect the six-step motor sequence with and
without illumination. Compare with Ember Freight and Inside the Clockwork.

- Source gate passed. Twelve native sheets, matching map bounds and alpha,
  with every stored highlight checked against G and its original luminance.
- Runtime gate passed. Matched shots show localized differences. Check the
  amber pressure light on the press and the moving hot spark beside the shutter.
- Independent scene review by night_color_review accepted the opt-in treatment.
  Brass catches warm glints and the motor remains clear. Faint at 1× and at
  the chamber. Existing touch controls overlap the rider’s feet in the bridge
  shot and the return beam covers the head in both versions.

- Motion gate passed on six paired shutter samples at each scale. The warm edge follows the spark and the fixed columns remain stable. The existing inset also displays the spark. Samples are 19 simulation steps apart.
- Slider revision passed independent scene and motion review. The rider is
  easier to see on the lift. The shield bearer still reads against the press.
  Isolated Viking gain comparisons at spawn changed pixels on all three heroes
  at every scale. Tested strength zero, contour-only, reset and touch controls.

## Four-room trial

- Source gate passed for unchanged native sprites and baked palette ramps in all four rooms.
- Runtime gate passed for matched native frames at 1×, 2× and touch 1.5×.
  Ember Freight uses the projectile renderer’s interpolated position. The test checks the
  exposed deck and each hero, then verifies exact restoration after the shot disappears.
  Sewer flames use the lamp positions and cone. Painted sconces and background furnaces stay on their own planes. Only gameplay emitters may light foreground sprites. Keep camera and viewport inputs out of roomLights.
- Independent scene review passed the sampled views after revision. A moving pattern on
  Freight’s recessed girder was distracting. Only the tread now catches direct light.
  All four automated input replays reached the exit with lighting on at 1.5× in mobile Chrome emulation.
  The replay runs every simulation tick, renders every 24 ticks and captures three HUD views per room.
  Midpoint views retained readable controls. This test does not measure real-device frame rate.

## Campaign palette effects

The Unfinished Kingdom, One More Thing and The Fourth Chair use native ordered coverage for halos. Select colors from the shared G ramps. Leave warm fixture centers clear. The ladder recess shades the cached discard pile once. No runtime readback of the game canvas is needed for these effects.

Source gate passed with unchanged image assets. The palette tests check coverage, ground colors and the shadow opening. Runtime gate passed at 1×, touch 1.5× and 2× using `node tests/browser/palette-effects.mjs`. The One More Thing lighting sequence also passed. Independent scene review accepted the bird, then approved the workshop and finale after reducing the dots over the lamp, fireplace and chandelier. The gold box is slightly dimmer. The independent review covered stills.

## Composed actors and rotating parts

The sprite lighting pass needs a source atlas, native crop and world transform. A final canvas alone has no atlas identity. Use nativePartPainter for clipped actor pieces, and registerRotation for cached nearest-sampled rotations. A baked sheet still needs a draw call that supplies its source. Preserve the same crop path during on/off comparisons so angled limbs use identical coverage.

Source gate passed for unchanged sewer and freight sprites and regenerated G lookup maps. Runtime checks in `node tests/browser/composed-light.mjs` isolate the actor and moving parts on transparent backgrounds. Compare near, opposite and distant lighting. Reject changed alpha or a highlight that remains when the light leaves. Independent scene review accepted the native walking, turning and defeated samples. The turn still blends slightly with the brickwork. The matched 2× lamp views keep the original floor contact.

## Shared draw contract

Use `drawWorldSprite` for native world sprites. The atlas, hero and grounded helpers already use it. Keep scene, actor, inset and foreground passes inside `withLights` using their own camera transform. The HUD, distant scenery, optical copies and self-emissive flashes remain outside material shading. Terrain receives light along its contact edge.

Cache multipart art through `nativeComposite` with native crop coordinates, center and radians. The shared renderer lights the source before rotating and clipping, then samples the assembled frame at the camera scale. Register nearest-neighbour rotations with their original pivot and crop in degrees when caching. Never store a baked-in light direction. Add each new source to `tools/art/night-relief.mjs` and rebuild the affected room maps.

Run `node --test tests/unit/night-relief.test.js` to catch new direct canvas draws. After building, run the browser scripts `composed-light.mjs`, `room-relief.mjs` and `relief-routes.mjs` in tests/browser. The routes audit missing source registrations and atlas dimensions in all eleven rooms. Also probe each new assembly in isolation because the route may never bring a lamp close to it.

Source verdict — pass. Native drawings unchanged, four generated maps checked against G and opaque source pixels.
Runtime verdict — pass. Opposite lights change the spool, ramp, catch, chassis and articulated leg samples. Zero silhouette drift and exact restoration under a distant light. Matched 1×, 1.5× and 2× room captures passed.
Scene verdict — independent review passed Freight, Clockwork and Lamplighter. One More Thing passed after confining the dotted lamp glow to the wick. All four routes cleared with the current hero sheets.

Plane separation review — source art unchanged. Runtime passed at all three zooms with zero pixel changes in the inactive test views. The active gate and travelling shots still light the scene. Independent scene review passed both rooms at 1× and 2×.

## Additional trial rooms

| Link | What should catch your eye |
| --- | --- |
| `?relief=momentum` | The dragon mouth charges, fire travels over the deck and a live laser brightens the impact area. Closing the valve leaves airborne shots lit. |
| `?relief=warden` | The emitter warms during lock. Beam samples stop at the combat hit and wave highlights fade with the visible wave. |
| `?relief=chair` | The changing hearth turns cold during the frost beat. The patrol follows the orbs, the spark uses the One More Thing lighting path and the sentries stand down on release. |
| `?relief=alehall` | The hearth, back-room flame and falling creation globe each have their own light. |
| `?relief=orbit` | The coils, powered carriers and magnetic soles cast cool highlights. Gear scenery remains separate. |
| `?relief=lode` | The rail lights rotate around their bearings. The sentry warning and bolts cast warm light. |
| `?relief=observatory` | The projector moves with its housing. A projectile emits warm light only while material. The torn black fields retain their vector art. |

The Drowned Regulator stays outside the trial. The same four controls apply throughout. Only the selected room’s atlas is loaded. Rebuild a subset with e.g. `node tools/art/night-relief.mjs momentum chair` after the palette build, then rebuild the release.

Use `registerAssembly` for exact unscaled native source strips that will be rotated later. Use `registerSurface` for a graded copy with identical coordinates. Wrap camera-relative set dressing in `withoutLights` when it calls foreground helpers. Cache pose geometry independently from moving illumination. Fixed scenery caches can call `lightCachedTread` for just the exposed floor edge.

Source review passed on unchanged native sprites and seven new SpriteFusion maps. The palette test resolves reused metal against the original sheet's build palette. Runtime review passed in `node tests/browser/campaign-light.mjs` at 1×, 1.5× touch emulation and 2×. These matched captures stage specific mechanisms. The separate input replays in `node tests/browser/relief-routes.mjs` cover progression and atlas loading. Independent whole-scene review passed all seven rooms, including the intended opaque star fields in the observatory.

## Lighting performance and fidelity

Each native 16 × 16 tile stores separate edge, crease and interior groups. For each group the renderer bounds the brightest possible contribution using the largest lateral and front components of its normals, current slider gains and closest possible distance to a light. Only groups that cannot clear the first palette step are rejected. Surviving pixels retain the original cone, falloff, palette thresholds and winner selection. The light toggle remains independent from the gain slider. Zero overall gain skips gathering sources and restores the ordinary wick glow.

For a matched A/B run in PowerShell, start from the repository root with a clean local Chrome workload.

```powershell
New-Item -ItemType Directory -Force output/night-relief | Out-Null
git show 924652d:src/render/sprite-light.js | Set-Content -Encoding utf8 output/night-relief/before.js
$env:RELIEF_BASELINE='output/night-relief/before.js'
node tests/browser/relief-perf.mjs
Remove-Item Env:RELIEF_BASELINE
```

The benchmark alternates warmed batches and verifies native frame digests. Median milliseconds per scene draw on the development machine in local Chrome, at 1404 × 790 and 1×, include one native readback per 12 draws. These are renderer measurements, excluding game simulation, display timing and device-specific thermal limits.

| Scene | Lighting off | Before | Optimized |
| --- | ---: | ---: | ---: |
| Ember Freight | 2.092 | 3.742 | 3.575 |
| One More Thing | 3.208 | 12.642 | 9.583 |
| Tavern | 2.550 | 8.275 | 6.675 |
| Fourfold Warden | 1.867 | 6.092 | 5.567 |
| Scrap Orbit | 4.442 | 10.033 | 9.250 |
| The Last Lamplighter | 6.617 | 12.617 | 11.017 |

The optimization review matched all 30 benchmark frames, including moving light, edge-only and maximum slider cases. All 165 sampled route frames matched pixel for pixel at normal gain. The zero-gain comparison in night-relief.mjs also passed. No new art or room layouts were introduced.

To check full routes, run `npm run build`, set `$env:RELIEF_SAMPLES='before'` and run `node tests/browser/relief-routes.mjs`. Rebuild after the change and repeat with `after`. Compare decoded native PNG pixels under `output/night-relief/{before,after}` at five points in each of eleven routes and three zoom settings. Files containing `-route-` are additional full HUD screenshots. Clear the environment variable to restore the ordinary four-stop route run.
