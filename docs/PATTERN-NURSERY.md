# The Pattern Nursery

The Fall & The Chase chapter 11 follows The Cycle of Depths. Stable machine
ID 12. Choose it in the campaign picker. All three Vikings can use each field.
Their normal controls return on leaving. The central orb feeds the four fields.
The bright threads connecting them do not transform anything.

## Playthrough

1. Walk left under the ladder. At the foot of the outlined stairs use Alt
   to block the carrier. When the bricks stack, press Action to build.
   Start at the low end and walk right up the new stairs.
2. Send a second Viking up. Climb the ladder and leave one teammate standing
   on the brass pedal to its right. Have the other walk left into the forest,
   press Action to roll under the lifted press and Use to collect the spindle.
   Roll back and Use at the empty carriage on the upper track.
3. Continue right into the jade field. Action hooks the overhead ring.
   From the perch press Alt to haul. Remain on the perch until the carriage
   engages the lift. It descends and rolls beneath the hanging weight.
4. Take the remaining Viking along the bottom floor to the red post.
   Press Action for the wall kick, then Alt approaching the rope at the
   top of the arc. A missed cut can be retried. Bring the three back
   beneath the orb. Descend the ladder and walk off the landing to the right.

Action is Space or F. Alt is D. Use is E. The touch buttons change with
the active form. The field shapes use the same row spans in simulation,
background clipping and sprite masks. The cups on the conveyor show the
change before the party crosses. The carriage stays on its rails.

Each field bends the scenery in a narrow band on both sides of the rim.
The renderer samples one native scene before drawing solid surfaces and the
HUD. Heroes and moving objects have their own isolated pixel strips. Their
offsets and colored fringes depend on position so a stopped crossing holds
and a reversal retraces the effect. Collision and actions use the original
field boundary.

## Reproduction and checks

- Built-in ImageGen originals and prompts live under `assets/nursery/source/`.
  The first form sheet is retained for comparison. The second supplies the
  playable forms. Run `python tools/art/prepare-nursery.py` with Pillow.
- `node --test tests/unit/nursery.test.js` runs the three-character route
  through the engine and checks the bounds of all four fields.
- `node tests/browser/nursery.mjs` plays through in Chromium with ordinary
  keyboard and picker inputs. Run `npm run build` before
  `node tests/browser/nursery.mjs --phone` for the touch control and stair
  check on the production build. Set PLAYWRIGHT_PACKAGE and CHROME_PATH
  to the local Playwright package.json and Chrome executable if needed.
  Run with `--fields` to test a crossing and check that distortion stays
  near the contour. Combine with `--phone` for the mobile build.
  Captures and camera metadata are written to output/nursery.
