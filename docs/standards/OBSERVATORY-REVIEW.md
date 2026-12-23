# The Weight of Nothing

Fall & Chase 16, stable room 17. Original monochrome vector forms in local transformation fields. Outside, use Ember Freight for the view above the roofline and Inside the Clockwork for readable mechanical links. Design studies and prompts live in assets/concepts/observatory.

## Gameplay review

The paper review held the first layout pending a physical reason to carry the lens and prevent flying around the duct. The playable slice failed question 2 on the first blind read. The reviewer identified the trajectory, rock and shutter but saw disconnected supports, an empty sight, a floating lever and an ambiguous stacked exit. A second pass caught occlusion at high zoom, partial transformations and a switch whose shoulders counted. After rebuilding those pieces, the independent reviewer (blind) accepted all six questions.

1. Gravity bends the shot except inside the window carried by the saucer. Moving that window changes where the shot crosses the rock.
2. The sight and two local projections plot the integrated shot. The handle hangs into the duct, the drum winds it up and a line joins the plunger base to the gate.
3. Without the saucer the default trajectory misses. An empty pocket leaves the winch closed. A full body hits the 32-unit duct from either side. The closed roof stops the ship. The plunger responds to foot contact on its head.
4. The saucer has to support the window while the ship fires and the rock receives the shot. Releasing early returns the lens and spoils the shot. The keyboard replay deliberately misses and recovers.
5. Leave the floor at 1540, see the suspended duct at 948, climb through disconnected pockets to the barrel at 360, return to the moving lens and launch through the roof to the plunger at 156. All return via the service floor.
6. The same missing gravity that saves a falling shot lets a ship throw its pilot upward as an ordinary Viking.

## Art and scene verdicts

Raw and processed assets accepted. Runtime and whole scene accepted after the final portal footing correction. Independent review by blind, scenery by architecture, mechanics and art integration by the main agent, route and keyboard test by route. Keep both rejected station guides (detail and coarse). Run node tools/art/observatory.mjs from the repository root to reproduce the four PNGs. The native game raster is two world units per pixel.

| Pass | Native size and contact |
| --- | --- |
| Far and middle | 836×470 sky and 836×240 skyline pan independently along both axes |
| Fixed architecture and walking surface | 1440×880 cached arches and service floor. Deck 88×33 over continuous rim, masonry 67×52, ladder 24×13 |
| Hardware | 300×201 sheet. Projector 88×42, barrel 83×37, sheaves 58×57, shutter 90×18, plunger 82×35 with independently travelling head |
| Station | 340×220 sheet. Sight 195×82, winch 158×85, ring 40×27, gate 89×108 and portal 120×98 with one transparent bottom row |
| Field and actors | Local distorted edges and shared contour glitch. White outlines on black. Ship 18×22 plus thrust, rock 38×38 and fragment at 42%, saucer 60×16. Original Viking skin resumes on exit |
| Front detail | Rims and pressure hardware above structure, foreground projectile, impact debris and shared HUD |

## Reproduction

Build with npm run build. Run node --test tests/unit/observatory.test.js and node tests/browser/observatory-input.mjs for the engine and keyboard routes. Run node tests/browser/observatory.mjs separately with 1, 1.5 and 2 as arguments. This last test replays commands in the built game with a controlled clock. The phone case is emulated landscape with touch layout, not hardware input. Captures and draw receipts are in config/art-reviews/assets/observatory. Run npm run release:check after building.

## Flight control and border revision

Ship Action fires. Hold Alt (D) for thrust. Release to coast and turn against the velocity to slow down. Vertical arrows no longer control the engine. Saucer Action drops the projector. The field outline and guide rails were removed, leaving local refraction and intermittent glitch pixels. Independent whole-scene review accepted start, sight, lens and launch at all three zooms. The keyboard run cleared in 61.57 simulation seconds including a miss. Both simulation rates and all twelve room tests passed.

## Vector raster and recovery

Draw the transformed endpoints on the native raster with integer line steps. The browser test checks for binary channels under rotation and fractional camera offset and four isolated one-pixel saucer edges. The independent scene review accepted the bolt, sight, rock and saucer in the three viewports. A second pass cleared the HUD after rendering at the displayed portrait size.

The target deck cutoff applies only to barrel shots. Free shots travel from the nose and regain gravity outside a field. Baleog can descend and re-grab a ladder in rock form. Ship rotation persists across landing and re-entry, so the keyboard clear includes a deliberate half turn before the final launch. Sixteen room tests passed.

## Unframed field edges

The shared Orchard displacement now samples live strips across all four edges of the black field. Staggered scanlines break the silhouette and the highlights. An earlier equal-width pass read like a zipper and was discarded. Collision and crossing positions remain fixed. Independent scene review accepted start, bolt, lens and rock at three zooms. A locked-camera browser test checks that black coverage changes on all four sides between two frames and remains steady inside. Full command replays passed on all three views.

## Star scatter

Independent review accepted all six fields and the lens and bolt views at three zoom settings. The browser test checks for repeated offsets and compares native star positions before and after moving the lens. The dotted trajectory stays distinct.

## Visible contact surfaces

Gantry spans and end shoes use the same dimensions for rendering and collision. The shot and ship share the shutter opening. Independent review accepted sight, lens, start and launch across all three zooms. At 2× the whole rail cannot be seen at once. The distant right stop partly overlaps the HUD from the aiming position. Tests include reversal at both stops, overhead clearance after leaving a field, open sky beyond the gate and a partially retracted hatch.

## Split, recovery and mechanism feedback

The shot splits the rock along a shared edge. The ladder holds the left half while the other travels with the impact. A return through the field can coast into the matching half. No food or automatic recovery on falling. The small form can climb back from below. A regression repeats the full split and join twice. The standard weapon inputs work in Viking form. Live views show the retracting roof and exit without taking control. The repeated browser route checks the return, the other keyboard route leaves by the lower path. The loaded plunger uses the first full-width tread row for contact.

## Open shaft and seated projector

The winch retracts a solid shutter. Erik carries launch momentum through the opening, steers onto the east plunger and returns through the opening. The plunger sits on a continuous span. The overhead spans stop ascent and support descent. Tests at 60 and 120 Hz cover both directions, shoulder misses, contact through compression and a saucer stepping off the top ladder as the projector returns. Only the saucer resting between the rail shoes can carry the projector.

No new pixel assets. The independent review of 12 gameplay stills identified the route from the two directional insets and accepted tread contact. The 2× hatch inset obscured the winch, so desktop now places that view on the right. The refreshed 2× capture shows the winch and opening together. Touch keeps its picker clear. Complete replays passed at 1×, 1.5× touch and 2×. The keyboard route also cleared with full health.
