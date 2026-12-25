# Flame and heat review

The shared renderer samples only the visible patch on the emitting layer, in
two-world-unit pixels. The base stays fixed. The clock follows simulation time
at the same cadence as the background animation. Keep separate calls for
exposed tongues and air behind metalwork when the flame is baked into an atlas.
Do not put a screen filter over the player, text, or controls.

## Evidence

Run `npm run build` and `node tests/browser/heat.mjs`. The latter captures
16 views at desktop 1× and 2× and phone 1.5× with the current hero sheets.
See `output/heat/<zoom>/<view>-{before,after,next}.png`. Before disables
only refraction. Next advances only heat by a third of a second. This isolates
the pass from rain, sparks, flames and other existing movement. Replay at the
same instant must produce identical pixels. The camera is positioned for each
check. The homecoming uses the complete chair input route and the game's
fixed cinematic framing. The burner, dragon and banquet views also have
approach and aftermath frames half a second either side, replayed from the
campaign input routes. Lock both camera coordinates and the actor tracking
reference during the isolated comparison so a moving hero stays put.
For motion in context also run
`node tests/browser/chair.mjs 1.5` and
`node tests/browser/sewer-fabrication.mjs 1.5 --phone`.

**Source verdict — accepted.** Existing native and shipped atlases remain
unchanged. Reviewed the chair machine, nightshift fittings, pub props and
masonry, sewer items, freight hardware, momentum furnace and hazards,
background FX, machine states and puzzle machines. Distinguish exposed wicks,
glowing interiors and firing frames from painted metal, electric bulbs,
light sources on the orb and inventory icons. Fire shots use a grid-drawn
tail aligned with velocity. Arrows, sparks and other shots keep their art.

**Runtime verdict — accepted after correction.** The first independent read
found one chain link bending with a candle. Air now moves behind the fitting
and the seven flame samples stop at measured wick heights. The metal furnace
and burner are also drawn over their air. Tested safety shutdown, ice,
offscreen culling, repeatability, and movement with no runtime pixel readback.

## Whole-scene verdicts

The independent reads used gameplay before code. Ember Freight and Inside
the Clockwork supplied the campaign comparison. The archive rooms were
checked separately for local effects.

| Room | First read and disposition |
| --- | --- |
| The Familiar Hearth | Accepted. The hearth draws the eye toward the group and door. The wick marks the dark room without suggesting a new hazard. |
| The Last Lamplighter | Accepted. Light sits inside the fixture and falling lantern. The drop uses the same offset as the pickup, with its release clipped to the sphere. |
| The Momentum Works | Accepted. The leftward fireball and the lever remain legible beside the dragon. |
| Ember Freight | Accepted. The hot nozzle is distinct from its dark neighbor and stops firing visually when disabled. |
| One More Thing | Accepted. Light remains in the hanging lantern between the track ends. |
| The Fourth Chair | Accepted after the chain correction. The frost stays cold while the candles flicker. The banquet candle is intentionally occluded by the glass machine support. The homecoming keeps the seated figure and conversation dominant. |
| The Neon Stag | Accepted. Small disturbances at the registered bar lights stay secondary to the key, lever and exit. |
| The Haunted Loop | Accepted. The wicks shimmer without obscuring the moon, purple object or arches. |
| The Dragon Forge | Accepted. Heat at the vents and molten crucible leaves the dragon shot clear. |
| Clockwork Kitchen | Accepted. Four background fireboxes and the active oven remain distinct from the foreground mechanism. |
| Midnight Museum | Accepted. Local red and blue sconce shimmer leaves the gems and security camera readable. |
