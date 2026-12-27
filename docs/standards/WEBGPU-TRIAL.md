# WebGPU lighting experiment

Open `/?relief=orbit&gpu=bench` over HTTPS and tap **Test GPU** near a light. Keep playing. The tool draws the same pose with both backends about every 350 ms, in alternating order. It measures 25 pairs after warmup, with three draws and one native readback per batch. The button reports median and p95 batch-averaged milliseconds per draw. The extra draws can briefly affect play while measuring. This excludes simulation and display timing.

The session remembers the choice separately for each room. GPU requires identical pixels in every pair, at least 15 views with real GPU hits, 17 paired wins, a median improvement of at least 7% and 0.15 ms, and p95 within 5% of Canvas or better. Otherwise the room uses Canvas. Tap to dismiss and retest after changing zoom, sliders or device power mode.

- `gpu=1` forces the experimental path in eligible rooms. Omitting the gpu flag respects the saved mode in a lighting trial. Omit relief to leave the trial.
- Chrome with an NVIDIA Lovelace adapter was tested. Phone dimensions on a laptop do not measure Android or iOS GPU performance. For a physical-device result, record device, browser, zoom, scene, both timings and the match verdict. Check after sustained play for thermal throttling.
- This is a hybrid. Each frame uses the previous visible crop list as a prediction. A single instanced WebGPU pass shades those crops with **current** sources and slider values. Four storage buffers hold draw jobs, local lights, normals and packed palette ramps. Canvas draws the original sprites and composites the native highlights in order. The GPU canvas is staged into a 2D atlas once per batch. Copying each crop directly across contexts was significantly slower.
- New, displaced, mirrored, rotated or composited crops, extra cameras and over-budget draws use the existing code. A device loss or missing adapter leaves the game playable. Normal storage is capped at 16 MiB plus staging canvases and job buffers. Benchmark mode defers driver initialization until the first tap. Switching rooms or rejecting WebGPU releases the normal buffer, palette and atlas references. GPU startup does not block Canvas. The staging surfaces use power-of-two buckets and transfer only the bounding rectangle of the occupied shelves. Prepared hits skip the JavaScript light scan. Orbit and Freight pass their final masked pixels directly to the rotation sampler, which caches opaque index pairs and updates only their bounding rectangle.
- WGSL single precision and browser compositing can differ from JavaScript and Canvas. Unrestricted comparisons differed in 16 of 165 native route frames. Keep the tavern, sewer, Lode Engine, One More Thing and Fourth Chair on Canvas. Do not promote them on a favorable timing alone. The guarded run matched all 165 samples, including the 90 from the six eligible rooms. This is sampled evidence, not a guarantee across arbitrary hardware or future frames.

## Playing and measuring the engine branch

Open the sun beside the light toggle and select Auto, Canvas or WebGPU. The choice survives reloads on the same origin. Test GPU saves a per-room Auto decision for the tab. Manual choice takes precedence. Watch the half-second FPS readout. WebGPU requires actual draws during that sample. An unsupported room, unavailable hardware or no visible GPU work can show Canvas. The settings panel explains fallback.

Use `?relief=orbit&gpu=bench&resident=1` or replace orbit with freight to test the scene renderer. Select WebGPU to engage it. Look for **WebGPU scene**. This mode keeps its own Auto results. The two rooms batch native sprite quads and lighting in a 32 MiB atlas. They use snapshot sampling for eligible refraction strips, GPU rotation of lighting coordinates, and direct uploads for opaque native rotation buffers. A fixed atlas region retains named scenery phases across CPU cache eviction. Sprite silhouettes still use the original quantized rasters. Canvas handles unsupported composites, actor composition and UI. Other eligible rooms use hybrid lighting.

Use `&profile=1` for `window.frameProfile.report()` and `.reset()`. The latest 600 frames include animation intervals, simulation, draw, scene, terrain, distortion, shading, light setup, HUD, transition and heap size where available. Times are inclusive CPU milliseconds. Heap size samples cannot count allocations. Keep diagnostics disabled for measurements. Use `&diagnostics=1` to restore heavy QA attributes on deployed hosts.

- Run `node tests/browser/engine-perf.mjs --resident` with commit `38a6758` available. It compares 500 timed moving frames per mode per room and checks five native captures per route against the old build. No presentation wait is included.
- Run `node tests/browser/mobile-frames.mjs --dist --resident` alone for live frame pacing. Add `--gate` on fixed hardware to require p95 CPU within 16.67 ms, p95 intervals within 17 ms and p99 intervals within 34 ms. A missed target keeps the path experimental. Repeat after sustained play on a phone before promotion.
- On the built game run `tests/browser/relief-routes.mjs` with WEBGPU=resident and arguments `orbit freight` for the two pilot rooms. WEBGPU=1 exercises the guarded hybrid route across all 11 rooms. Use separate RELIEF_SAMPLES directories, matching browser and skin, and compare decoded native RGB against the baseline at 1×, 1.5× and 2×. Reject differences.

### Pilot review

The guarded lighting pass matched 165/165 reference frames. Both GPU scene pilots matched 30/30 frames at the same three zooms. Native art gate unchanged, runtime regression gate passed. Independent whole-scene review passed the matched five stops per pilot at 1.5×, including silhouette, contact and illumination. The existing portrait picker and cramped BAG label remain layout concerns. No art was regenerated. Controls review passed for both orientations. Physical device sustained performance remains open.

## Paired optimization pass

Local Chrome, NVIDIA Lovelace. Each cell lists median draw times in milliseconds in the order Canvas / GPU at `09ed8e2` / updated GPU. The timing harness interleaves all three plus lights-off. All 30 test frames matched. These are phone dimensions on desktop hardware.

| Room | 844 × 390 | 1404 × 790 |
| --- | --- | --- |
| Ember Freight | 2.025 / 1.850 / 1.992 | 2.275 / 2.108 / 2.258 |
| Fourfold Warden | 3.258 / 2.833 / 2.825 | 3.675 / 3.208 / 3.250 |
| Scrap Orbit | 6.083 / 5.158 / 5.150 | 6.392 / 5.500 / 5.333 |

The transfer uses about 45%, 44% and 50% of the full-width copy at the same packed heights respectively. Staging fewer pixels did not produce a uniform speedup over the earlier GPU path. In particular, Freight regressed versus the earlier GPU path. Keep the per-room margin and measure on real phones.

## Initial local measurements

Chrome on NVIDIA Lovelace. Each column gives median ms per scene draw with identical settings. Eleven timed batches of twelve draws per backend alternate order after warmup. A moving shot, Warden attack and moving plate exercise changing light positions. All five comparison frames in each row matched, including edge-only and maximum gains.

| Scene | 844 × 390 at 1.5× Canvas | WebGPU | 1404 × 790 at 1× Canvas | WebGPU |
| --- | ---: | ---: | ---: | ---: |
| Ember Freight | 2.475 | 2.467 | 2.408 | 2.458 |
| Fourfold Warden | 4.300 | 3.725 | 3.583 | 3.083 |
| Scrap Orbit | 6.642 | 5.225 | 6.567 | 5.583 |

The crossover depends on how much visible normal-map work fits in one upload. Freight was effectively flat. Keep the branch experimental until mobile hardware measurements justify the memory and transfer cost.

## Reproduction

Run from the root with local Chrome. The timing harness deliberately probes all requested rooms on localhost, even those excluded from gameplay. Inspect the match array and any mismatch images in output/night-relief. The route test checks that the selected renderer actually executed.

```powershell
npm run build
node tests/browser/relief-lifecycle.mjs
node tests/browser/relief-perf.mjs --gpu --previous --phone freight warden orbit
node tests/browser/relief-perf.mjs --gpu --previous freight warden orbit
$env:RELIEF_SAMPLES='canvas'
node tests/browser/relief-routes.mjs
$env:RELIEF_SAMPLES='gpu'
$env:WEBGPU='1'
node tests/browser/relief-routes.mjs
Remove-Item Env:WEBGPU, Env:RELIEF_SAMPLES
```

Compare decoded native PNGs in both capture directories, excluding the extra HUD screenshots with `-route-` in the name.
