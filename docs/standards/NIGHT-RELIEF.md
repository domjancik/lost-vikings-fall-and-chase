# One More Thing · SpriteFusion lighting experiment

Open the built game with `?relief=1` or `?relief=0` for an initially unlit comparison.
Both routes open the workshop without writing the campaign checkpoint. Toggle
with **L** or the toolbar button. The amber underline indicates lighting is on.
Ordinary visits skip the data request. The effect runs only in One More Thing,
even when another room calls the same furniture and hero drawing functions.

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
sheet uses its transparent gutters. Keep transparent pixels, Viking interiors
and near-black outlines untouched. Sample normals along visible contours and
raised mechanical details. Store two warm and two cool indices into the actual
128-color G room palette, using 255 for no highlight. Each choice must increase
luminance. No shadows or ambient multiply. Existing spark effects and lamp glows
still composite independently.

Transform each light into local space before evaluating the facing direction,
including mirrored poses, rotated conductors, the moving lift and inset cameras.
Use the strongest incident light per pixel. The overlay shares the crop, mask,
rotation and native grid of the base sprite. The effect does not sample the
framebuffer. It falls back to the ordinary draw until data is ready.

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
