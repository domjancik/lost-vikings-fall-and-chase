# WebGPU lighting experiment

On the experiment branch, open `/?relief=orbit&gpu=bench` over HTTPS. At a lit location tap **Test GPU**. The game holds the current camera and compares two renderers in alternating order. A warm-up pair precedes nine measured pairs of five draws each. One synchronous native readback per batch counts toward the time. The button reports median milliseconds per draw. It selects WebGPU for that session only if it was faster and those samples matched exactly. Tap to dismiss and test another view. Compare the same position, slider values and zoom. This is a stationary draw comparison, excluding simulation and screen refresh. Test moving gameplay separately.

- `gpu=1` forces the experimental path in eligible rooms. Omitting the option uses the production renderer.
- Chrome with an NVIDIA Lovelace adapter was tested. Phone dimensions on a laptop do not measure Android or iOS GPU performance. For a physical-device result, record device, browser, zoom, scene, both timings and the match verdict. Check after sustained play for thermal throttling.
- This is a hybrid. Each frame uses the previous visible crop list as a prediction. A single instanced WebGPU pass shades those crops with **current** sources and slider values. Four storage buffers hold draw jobs, local lights, normals and packed palette ramps. Canvas draws the original sprites and composites the native highlights in order. The GPU canvas is staged into a 2D atlas once per batch. Copying each crop directly across contexts was significantly slower.
- New, displaced, mirrored, rotated or composited crops, extra cameras and over-budget draws use the existing code. A device loss or missing adapter leaves the game playable. Normal storage is capped at 16 MiB plus staging canvases and job buffers. The extra allocation applies only to the opt-in experiment.
- WGSL single precision and browser compositing can differ from JavaScript and Canvas. Unrestricted comparisons differed in 16 of 165 native route frames. Keep the tavern, sewer, Lode Engine, One More Thing and Fourth Chair on Canvas. Do not promote them on a favorable timing alone. The guarded run matched all 165 samples, including the 90 from the six eligible rooms. This is sampled evidence, not a guarantee across arbitrary hardware or future frames.

## Local measurements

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
node tests/browser/relief-perf.mjs --gpu --phone freight warden orbit
node tests/browser/relief-perf.mjs --gpu freight warden orbit
$env:RELIEF_SAMPLES='canvas'
node tests/browser/relief-routes.mjs
$env:RELIEF_SAMPLES='gpu'
$env:WEBGPU='1'
node tests/browser/relief-routes.mjs
Remove-Item Env:WEBGPU, Env:RELIEF_SAMPLES
```

Compare decoded native PNGs in both capture directories, excluding the extra HUD screenshots with `-route-` in the name.
