# Return pass

Root owns sources and integration. Independent art and motion agents check the built game. First approve the Nursery before extending to the earlier story scenes.

Native sizes at two world units per pixel. Distant hall 1100×550 with independent scroll. Four middle windows 420×278. Fixed terrain and optics retain the chamber coordinates. Native foreground slot inventory by state lives in src/levels/nursery/pitches.js. Portal reveal uses clipping. Keep the cart's proportions and place the cup and weight by bottom contact. Carrier cells use the existing native 27×25. Check all scales and the delivery route.

Guest action cells 44×44. Aim, cast, retrieve and release for the hook. Push off, reach, tuck and land for the Prince. Absorb, recoil and recover for the cannon. Target 32–36 pixels tall and maintain planted boot anchors on the ground. Spin uses the existing curled key.

Fixed story props in existing world layers, registered in native pixels. Cup 16×16 with two copper staples, chair 28×38, lamp sparks 2×2, return trough 56×22, pail 14×14, stamp 12×12, staple 6×4, window 2×3, handhold 10×4, bell 29×42 from the mill, core 20×20, service arm 24×6, table 54×24. Scope includes the first twelve playable chapters.

## Reproduction and decisions

- Run `node tools/art/action-guides.mjs` to inspect the pose plan. Use the saved generated sources and prompts under `assets/concepts/echo`. Run `node tools/art/echo.mjs` and `node tools/art/nursery-grid.mjs`, then `npm run build`.
- Run `node tests/browser/nursery.mjs --art`, repeat with `--phone`, then run `node tools/art/audit-nursery.mjs`. Exercise the full route without `--art`. Check optics separately with `--fields` and `--glass`. The arrival audit fell from 29 mismatches to zero. The large ring uses a dedicated master crop after a blurred first pass.
- Repeat the nine Echo runs in ECHO-GAUNTLET.md. Run `node tests/browser/echo-motion.mjs` for reversals and action timing. The independent motion reviewer accepted the corrected tuck, landing, shot and recovery. Art review accepted the glove contact after phase-specific cable placement. All nine runs reached the group exit.
- Run `node tests/browser/return.mjs` with and without `--phone`. This captures live tavern play and staged engine views for the earlier story details. Staged views do not establish full puzzle clears. Check the mobile opener with Erik selected as well as Olaf. Run `npm test` and `npm run release:check`.
- Source and runtime art gates accepted. Each small prop uses a 56×40 transparent native registration cell, bottom aligned. The revised bucket has an attached handle and an enamel waterline. The die retains its X. The return trough has a mounted sleeve, the visitor bell has a bracket, and the table appears between spokes. The bells in Orbit deliberately have lower contrast than hazards.

## Story scope

The earlier beats are optional. Existing controls, inventories and victory conditions remain. The tavern uses the existing serving motion and an arcing cup transfer. The Orb assembles the inspection lamp, oil can and lens before the jet. Its working light goes with it. Water service resumes as the water drops. The freight lights follow the rooftop exhaust release, when the skyline is in view. The visitor, snore and answer use tones, noise and captions. Orbit uses a timed distant gear strike. The replacement core appears in a small inset in the machine wall. The Nursery tracks the cup alongside the existing spindle through four fields. The handoff follows Olaf's approach without blocking a fast exit.

The later rescue, fourth portrait and hillside ending remain story plans.

## Sewer fabrication revision

Source gate accepted. The existing 20×22 glass shell, 16×16 brass joint cells and 32×32 inventory cells stay on their original grid. No new lamp art is used. Each item is revealed with a moving clip and a small refractive band.

Runtime gate accepted after moving the work away from the oil reservoir. Run `node tests/browser/sewer-fabrication.mjs 1`, repeat with `2` and `1.5 --phone`. Check the unfolding arms against masonry, three separate assembly events and the settled items. The full simulation route waits for control to return before collecting all three items and using the lens. It clears at 60 and 120 Hz.
