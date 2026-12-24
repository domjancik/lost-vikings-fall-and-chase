# One More Thing background preparation

## Diagnosis

The old export is in commit `65799f6`. The original horizon and village have pixel-shaped details but also soft colour ramps across the outlines. A 1536 × 1024 file cannot be an integer enlargement of the requested 960 × 640 grid. There is no reliable single source pixel pitch to undo.

The old reduction used `ceil(left)` through `ceil(right) - 1`. For example, the target footprint [3.2, 4.8) gave sample 4 all the weight and omitted sample 3, despite equal coverage. The 8:5 mapping repeats every five output columns and rows. Similarity weighting after this selection could not recover the missing samples. The resulting mixture of narrow and wide strokes was visible on the snow, ridge tiles and windows before the game loaded the files.

The browser trace records the source and destination at the engine raster. One prepared texel covers two world units per axis. The texture draws are 1:1 with smoothing off and snapped parallax. An arbitrary browser size can still give adjacent texels different numbers of physical screen pixels.

## Plane contract

| Plane | Source | Prepared pixels | World units | Placement |
| --- | --- | --- | --- | --- |
| Sky | Entire horizon, 1536 × 1024 | 960 × 640 | 1920 × 1280 | Far panorama, clamped to coverage |
| Twilight | Same recovered sky, cool value ramp | 960 × 640 | 1920 × 1280 | Same registration under the field mask |
| Middle | Village, top 1536 × 432 | 960 × 270 | 1920 × 540 | Independent mirrored roofs extending behind the floor |

The Fourth Chair also uses the roofs and the cool field. Keep the houses and steeples on one plane. The gameplay layers, foreground architecture, camera, field geometry and draw order remain separate.

## Rebuilding

1. For new art, request the intended pixel density and an exact native or integer-enlarged plate. Inspect the raw eaves and diagonals at 1:1. If the source lacks readable structure, regenerate. A canvas dimension alone cannot establish pixel density.
2. Run `node tools/art/nightshift.mjs` from the root. Start from the retained originals every time. The village crop removes template hardware. Remove the magenta matte and spill before sampling to protect dark steeple caps. The other workshop assets retain their existing preparation.
3. For these noninteger sources, [recoverPlane](../../tools/art/scene/recover-plane.mjs) integrates exact source coverage, excludes transparent samples and makes the final alpha binary. When a mean is over 24 channel values from every contributing colour, select a real sample. Recover detail using the local light or dark side, bounded by the source footprint. Cluster edges toward nearby similar colours and reduce that adjustment on low-curvature ramps. Derive twilight after this single reduction.
4. Run `node --test tests/unit/nightshift-planes.test.js` and `npm run build`. Run `node tests/browser/nightshift.mjs Z` for Z = 1, 1.5 and 2. Inspect the field at preview, snow and aurora at roof, and skyline at finish. Check the shared planes in The Fourth Chair at printing and diversion. Compare identical camera crops with the previous build, including bright windows, dark roof trim and the sky between peaks.
5. Record separate source, runtime and aesthetic judgments before refreshing the three receipts in `config/art-reviews/assets/nightshift/`. Use fresh gameplay captures, camera metadata and the traced draw dimensions. Run `npm run release:check`. Do not change legacy hashes or the global sampler for this local recovery.
