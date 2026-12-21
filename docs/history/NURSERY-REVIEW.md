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
