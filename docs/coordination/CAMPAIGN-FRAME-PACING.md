# Campaign frame pacing

Reproduce after building with `node tools/build/build.mjs`. Run
`node tests/browser/campaign-performance.mjs default` and
`node tests/browser/gardens-presentation.mjs`. Set TEST_QUERY to
`&renderer=canvas` for the fallback. The latter test compares presentation at
the same pose, then redraws that pose for 480 animation frames per backend.
Run the tests separately from other GPU workloads for useful timing.

## What the tests measure

Desktop Chrome, mobile touch emulation, 844 × 390 CSS pixels. The campaign test
uses DPR 2 and 1.5× zoom. It feeds every recorded input to the normal 120 Hz
simulation through victory, sampling about 48 positions per chapter and 160 in
Gardens. It snaps to the correct camera target at each sample. A first attempt
froze the camera at entry and was discarded. Each timing averages three draws
including one forced pixel read. This stresses synchronization. It does not
measure live phone FPS, touch response or GPU completion time. The budget
controller is inactive during deterministic replay.

## Iterations

All sixteen routes completed on each pass. The table reports Gardens render
time in milliseconds using the Canvas output path to isolate the world painter.

| Cumulative change | Median | p95 |
| --- | ---: | ---: |
| Baseline | 6.83 | 189.90 |
| Skip remote supports and ivy | 7.63 | 242.97 |
| Bound terrain layout cache and skip hidden tiles | 6.07 | 162.37 |
| Defer field copy until a visible displaced row | 6.07 | 183.90 |
| Cull remote character work with a weapon and fringe margin | 5.83 | 185.00 |
| Trial of a readback-oriented world canvas | 7.43 | 10.07 |
| Explicit GPU-friendly canvas hint, castle and hub culling | 7.23 | 10.03 |
| Final repeat | 6.47 | 10.23 |

The key sensitivity was canvas backing and synchronization. Contact shadows
read small world patches and the field can sample hundreds of rows from a
second canvas. The browser controls actual residency. Both explicit context
settings measured well here. Keep willReadFrequently false to permit accelerated
drawing. Discarded foliage stamp and mask rewrites changed pixels without
fixing the stalls. Backend changes also affected native pixel hashes. Final
repeated hashes agreed across all sampled rooms.

| Room | Baseline p95 | Final repeat p95 |
| --- | ---: | ---: |
| Hearth | 5.0 | 11.9 |
| Lamplighter | 28.7 | 18.7 |
| Regulator | 11.7 | 15.7 |
| Momentum | 26.1 | 10.7 |
| Clockwork | 12.2 | 12.9 |
| Freight | 14.4 | 10.8 |
| Warden | 27.7 | 9.8 |
| Orbit | 14.9 | 14.5 |
| Lode | 12.6 | 12.3 |
| Orchard | 51.3 | 12.3 |
| Gardens | 189.9 | 10.2 |
| Weight | 65.2 | 10.9 |
| Overload | 111.2 | 12.9 |
| Kingdom | 33.2 | 11.1 |
| One More Thing | 54.2 | 12.3 |
| Fourth Chair | 133.0 | 20.5 |

## Presentation and fallback

WebGPU handles final integer pixel enlargement. Scene painting, lighting and
simulation retain their existing owners. Canvas stays available during setup,
on unavailable hardware, on device loss and via `?renderer=canvas`. Inspect
the game canvas data attributes renderer, fps and quality in live play.

Gardens browser captures at 1×, 1.5× and 2× matched byte for byte between
WebGPU and Canvas. The 1.5× redraw test measured 65 and 64 FPS respectively.
This small difference does not demonstrate a WebGPU speedup.

Two consecutive slow seconds below approximately 30 FPS drop heat shimmer
and field displacement while keeping the boundary marks and transformations.
Two more drop optional sprite lighting. Eight healthy seconds at 40 FPS or
better restore one tier. Pauses, hidden tabs and travel interrupt the windows.
No input, collision, simulation or saved lighting setting changes.
All 16 routes also completed on automatic WebGPU presentation. Independent
scene review passed across all three zoom pairs.
