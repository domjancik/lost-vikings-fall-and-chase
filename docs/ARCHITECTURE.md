# Repository navigation

## Active code

| Folder | Responsibility |
| --- | --- |
| `src/app/` | Main game, controls, campaign selection, previews and hint preference |
| `src/core/` | Simulation, movement, collision, damage, inventory and interactions |
| `src/campaigns/arcade/` | Original arcade/inventory/vertical worlds |
| `src/campaigns/story/` | Story campaign, enemies, machinery, world layout and custody |
| `src/campaigns/machines/` | Machine Rooms dispatch and shared mechanisms |
| `src/levels/` | Norse pub, clockwork, sewer, water, Warden, Loom, freight, momentum, refraction, orbit, lode and Pattern Nursery; local mechanics/render/art together |
| `src/heroes/` | Viking animation, procedural and generated skin registration |
| `src/render/` | Scene composition, terrain, parallax, camera, text and pixel grid |
| `src/audio/` | Shared sound events, sample bank, campaign music and audio output |

Current level modules use meaningful names such as `src/levels/loom/render.js`,
rather than release numbers. Explicit `legacy-*` modules preserve older interfaces
still used by tests or supported comparisons. Skin revision names distinguish
selectable art sets and are intentionally retained.

## Validation and assets

`tests/unit/` contains the existing simulation, collision, art and input tests.
`tests/routes/` contains ordinary-input simulation playthrough fixtures.
`tests/build/` guards the manifest, dependency closure, path bounds and clean output.
`tests/browser/runners/` retains browser validation harnesses; the maintained
cross-campaign smoke entrypoint is `tests/browser/reorg-smoke.mjs`.

Art preparation and validators are grouped in `tools/art/` by subject. Commands
continue to run from the repository root. `assets/` retains source images, exact
prompts, runtime images, registrations and review evidence at their original paths.

## Build and release boundary

`config/release-manifest.json` explicitly lists source modules, document entrypoints
and runtime assets. `tools/build/` validates the complete import graph before
cleaning the bounded `dist/` directory, then emits the existing flat public module
URLs. No build copies every historical asset or relies on stale output.

`src/campaigns/machines/cycle-order.js` controls campaign membership, menu,
navigation and continuation order. The Fall & The Chase (`fall`) uses stable IDs
11,10,4,2,3,7,5,8,9,13,15,17,21,18,19,20. Machine Rooms (`cycle`) retains IDs 1 and 6.
Deleted Rooms (`deleted`) contains 0,12,14,16.
`src/app/campaign-progress.js` maps all three groups to the existing `cycle` simulation
family, gives each its own save key, and migrates valid legacy machine saves.
Clockwork Orchard (13) uses campaign.js and render.js in src/levels/orchard. Its earlier local prototype entrypoints are excluded from builds. The Nursery (12) shares its contour wipe with the orchard.
Level arrays remain indexed by stable ID; displayed counts use campaign order
length. Preview rendering must map the selected group to its simulation family.

Use the selected campaign for the [music](audio/music.md) and [sampled effects](audio/sfx-inventory.md).
Both share the existing master mute and compressor. `src/audio/fall-music.js`
owns chapter selection, loop offsets and the gain envelope. Update its act
map and `tests/unit/fall-music.test.js` when adding chapters. Route a warning
through the sound observer once and reuse that event to duck the music.
`src/audio/fall-sfx.js` maps cues to regions of a single decoded WAV.
Run `node tests/browser/fall-audio.mjs` after building to check playback,
pause, mute and campaign isolation on desktop and emulated touch.

`npm run dev` serves nested source paths; `npm run build` produces deployable flat
paths. `npm run release:check` checks emitted bytes against the same manifest.
Release commands consume the generated file list; old incremental freeze scripts
are history, not the current source of truth.

## History and unfinished work

`docs/standards/` holds the current visual, scale and art-direction policies.
`docs/history/` keeps revision specifications, reviews and receipts. Root prompt
texts moved into `docs/history/prompts/` without changing their contents.
`archive/` preserves old mutation scripts, browser probes and toolchains; their
old paths/patch assumptions are documentary and must not be executed blindly.

`config/source-map.json` maps every migrated old path to its new location. The
one-time migration tool preserves original bytes and HEAD versions under ignored
`output/reorg99/`. It stages transformed HEAD separately so pre-existing local
changes remain unstaged at their new paths. Local sprite experiments and the
pixel-fixer submodule remain outside the release manifest.

Level travel policy and native distortion geometry live in
`src/render/level-transition.js`; `transition-render.js` composes their effects.
The app keeps departure, interstitial wait and arrival separate. Arrival accepts
the outgoing method while initial/retry entries use the destination's own entry
construction. Input quarantine lasts until keyup, including across dialog close.

## Shared campaign mechanics

| Behaviour | Source of truth | Room responsibility |
|---|---|---|
| Ordinary movement, bash, sword, bow and shield | src/core/crew.js calls movement, bash and shield controls once per simulation tick | Pass input, or null while the selected body is captive or operating a console. Consume the returned strike once. |
| Arrows | crew.js computes the muzzle from the sole and advances velocity, drag, age and previous position | Sweep the previous and current points against targets. Never advance an arrow again. Enemy fire and thrown cups have their own forces. |
| Ladder travel | src/core/ladder-context.js plans attachment, bounds and speed. src/core/movement.js commits the pose and carries passengers. | Supply rung geometry and physical eligibility. Plan before integration and call finishClimb after it. |
| Transformations | crew.js changeForm resets transient action state on an actual crossing. src/levels/echo/travellers.js owns recurring roles. | Supply the field contour, role mapping, interaction targets and any unique flight forces. Preserve incoming velocity. |
| Water | src/core/water.js uses level.basin for the surface, pockets, deck and body response. src/levels/water/effects.js consumes the same geometry for optics. | Supply bounds and local forces. The Kingdom surface current returns fallen travellers to the bank before they can dive. The Regulator has submerged traversal, bells and an intake. |
| Remote motion | src/core/mechanism.js owns reveal timing. src/render/mechanism-inset.js redraws a live view only when needed. | Register the state change, duration and target in src/campaigns/machines/cycle-reveals.js. Continuous controls such as the crane retain their live operator camera. |

Test the behaviour through createState and step. The campaign order drives tests/unit/crew-contract.test.js. Keep room-specific solutions in route tests so those tests cannot silently redefine what a button does.
