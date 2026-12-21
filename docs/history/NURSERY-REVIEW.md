# Pattern Nursery independent visual review

## Replacement review · local implementation

Review version 2. The following verdicts cover the new forms, carriers and parent orb. No deployment was reviewed.

**Source gate — accepted.** Compared raw `assets/nursery/source/forms2.png` and `makers.png` (1254×1254 each) at full detail and at sprite size with `assets/nursery/forms.png` (128×128, 32×32 cells), `carriers.png` (54×25, 27×25 cells) and `parent.png` (96×96). The acorn now uses a stepped cap and broad scarf. The carrier leaves clear gaps between its three feet. Large facets and articulated pincers survive at the orb's native size. The earlier cracks and scattered pinpoints are gone.

**Runtime gate — accepted for the captured local scenes.** In `output/nursery/`, desktop `stairs-1.png`, `stairs-1.5.png` and `stairs-2.png` show distinct 1280×720 views. Their `.png.camera.json` records give 1× 1404×790, 1.5× 937×527 and 2× 702×395 respectively. The mirrored mason and carrier's central foot meet the deck, including during the outward stride. The stair joins its landing. The same contacts remain readable on `phone-stairs-1.5.png` at 844×390, camera 1140×527. Also checked `phone-start-1.5.png`, `phone-left-1.5.png`, `kiln-1.5.png`, `hook-1.5.png` and `sword-1.5.png`. The left-facing acorn, diver and masked figure retain clear outlines without visible key-color fringes. The review receipts identify imagegen90 with Erik from vikings173 and Baleog and Olaf from vikings168. All 16 form cells end on row 31 and both carrier cells on row 24. The grapple and sword use the full cell width. Their extended poses were inspected on the sheet only. These stills do not establish full animation timing or every interaction state.

**Aesthetic gate — accepted for these replacements.** Against the earlier factory view at 1×, the gold boots now separate from the blue carrier even over window mullions. Compared with the previous orb, the revised brass bevels, inset joints and blue reflection keep the mechanism dimensional while making the claw easier to follow. The forms have simpler shading than the human sprites, but the helmet, visor and fox mask now distinguish them immediately on the four contrasting backgrounds.

## Earlier iteration · superseded for these replacements

The paths below describe the first iteration. The processed images and captures at those paths have since been refreshed.

**Source gate — rejected.** Compared raw details and nearest-neighbor target views of `assets/nursery/source/forms.png` and `kit.png` (both 1254×1254) with `assets/nursery/forms.png` (128×128, 32×32 cells), `kit.png` (192×192, 48×48 cells) and `parent.png` (96×96). The acorn's fine cracks and cap scales and the orb's claw joints and studs are drawn finer than their intended grids. They break into isolated specks at sprite size. Regenerate with larger connected clusters at the intended density. Preserve the blue scarf and strong glass reflections. The separate scenery sources `hall.png` (1774×887) and `world.png` (1536×1024) distinguish the vaulted gallery from the four landscapes.

**Runtime gate — pending.** Inspected `output/nursery/stairs-1.png`, `stairs-1.5.png` and `stairs-2.png` at 1280×720 with imagegen90. The three HUD scales and visible fields differ. The mason stands on the deck and the stair meets the landing. No obvious magenta fringe. The carrier's legs and brass body merge at 1×. The accompanying review JSON confirms hero readiness but omits camera zoom and world view dimensions. Verify these at capture and show mirrored action and contact frames before signoff.

**Aesthetic gate — pending.** The larger orb retains convincing glass depth and brass relief against the dark gallery. The miniature carrier loses that separation against the factory windows. Recheck its legs, cup and body at the same gameplay size after regeneration.

## Glass parent replacement · review version 2

This supersedes only the sapphire parent verdict above.

**Source gate — accepted.** Compared `assets/nursery/source/glass.png` (1254×1254) at full and native size with `assets/nursery/parent.png` (96×96). The stepped ivory rim, curved glint and bronze clasp retain distinct clusters. The transparent center is clean.

**Runtime gate — accepted.** Checked `output/nursery/glass-{1,1.5,2}.png` at 1280×720 and `phone-glass-1.5.png` at 844×390 with imagegen90. Camera receipts show 1404×790, 937×527, 702×395 and 1140×527 respectively. The foot meets the truss and the arms remain legible through the glass. The 2× HUD overlaps the crown. Both lower zooms and the phone show the complete rim.

**Aesthetic gate — accepted.** Compared with `assets/alehall135/globe-native-review.png` (288×288, four poses), the upper-left reflection, dark interior and low studded foot give the same impression of depth. Replacing the saturated blue facets makes the crossing light paths and central mechanism easier to distinguish.

After review the orb, base and connections moved down 28 world units. The updated 2× look-up capture clears the HUD. The browser regression also verifies magnification of a moving stripe on both sides of the lens and unchanged pixels outside it.

## Reopened after the draw audit at 9a40dd0

**Source gate failed for the shared kit and transformation set. Runtime gate
failed for the level.** The glass review does not cover adjacent machinery.
The previous approval is insufficient for using this level as an art reference.

The shortfall is traceable to asset decisions. Freight used dedicated machine
and cart budgets and excluded rejected cells. Here tools/art/prepare-nursery.py
fits isolated alpha bounds into standard cells. The renderer resizes again.
The replacement forms2 prompt asked for extremely low resolution NES art and
eight colours per character. That changed the material treatment along with
the density. A shared 32-pixel box leaves less body room when tools extend.
Diver widths are 22, 20, 19 and 32 with 382, 360, 354 and 431 opaque pixels.
Equipment contributes to those counts. Compare torso masks before inferring
the amount of body shrinkage.

The arrival camera audit found 29 distinct draw mismatches across scales,
including repeated uses. These are effective native samples at 1×.

| Use | Input | Draw | Consequence |
|---|---|---|---|
| Press | 48×48 | 51×63 | Vertical stretch |
| Cart | 48×48 | 57×34 | Flatter silhouette |
| Gear | 48×48 | 102×102, 38×38, 22×22, 19×19 | Mixed densities |
| Joint | 48×48 | 20×20 or 19×19 | Unequal sample intervals even though square |
| Field | 760×504 | 420×278 | Direct reduction bypasses scene preparation |
| Hall | 1774×887 | 910×455 | Same bypass |

Smoothing was off. The Grapplink fringe needs an isolated source comparison
before blaming adjacent atlas cells. Compare source, isolated crop and
contrast-aware prepared raster under motion. Reopen the kit with dedicated
sizes, fixed registration and a separate motion review for press and cart.
The trace diagnoses risk. It does not prove which frame causes every glitch.
