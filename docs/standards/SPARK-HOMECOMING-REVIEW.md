# Spark, field and homecoming review

Baseline 51a58af. The three shared owners are sparkInput and flyArc in nightshift/campaign, drawSpark in spark-optics, and tearContour in nursery/field-optics. The rectangular vector fields retain their axis-aligned sampler. The curved fields use the same native scanline displacement, palette and broken highlights. The two circuits supply their own electrode coordinates.

## Gameplay decisions

1. The existing missed catch and cut-power states still signal the next action. The remote view tracks the impact, then switches to the print location. The inactive makers are scenery.
2. Keep the same movement, jump and use controls. At the horizon the sky keeps moving. Use or a tap starts construction. A second input walks through. No timed input window.
3. No change to the hero dependencies. The Chair route still fails when each of the three operators is withheld.
4. The brake, marksman and live bypass still need coordination. Exercise a miss, early reset, rearm, failed release and second crossing in the route and unit suites.
5. Existing elevations and returns retained. The lift reveals the skyline and the eye follows the walk back across a shared floor line.
6. The grounded bird breaks on a missed catch. A maker reprints it at the tether. The final job is an ordinary door.

## Visual review

- Native source and processed art accepted for existing glass, workshop, crew and bird. No new sheets or resampling. The animated handle uses the existing mug. Particle and border effects draw on the native grid.
- Runtime accepted at 1×, 2× and emulated 1.5× phone. The first review exposed a blank repair inset and face occlusion. Reframed the maker beside the print front, raised both prompts and allowed extra lift clearance. The phone controls still partially cover the crack in One More Thing.
- Whole scenes accepted by separate reviewers against Clockwork and Freight. Reviewed entry, movement and joint samples in 12–16 and 19, missed and successful catch in 18, the two circuit crossings, and the final approach, lift, doorway and homecoming. The reviewers evaluated stills. Browser replays cover progression and the tap path. These checks do not measure physical phone frame pacing.

Build before capture. Run tests/browser/geometry-views.mjs fields Z 12 13 14 15 16 19, tests/browser/suncrane.mjs Z, tests/browser/spark.mjs Z and tests/browser/chair.mjs Z with Node. Substitute 1, 1.5 or 2 for Z. Evidence directories under output are geometry/fields, suncrane, spark/final and chair.

## Knut's workshop

- Source and native placement accepted. The throne retains its carved ends and loses 21 native rows from the back. The small chair, two chairs and drinking table come from the existing crew and machine sheets. The bench uses the alehall end caps and repeats the center plank. The hearth samples its own flame rows and leaves the grate still.
- Runtime check uses the shared route plus seven opening samples and four extended sky samples in tests/browser/chair.mjs. Inspect the workshop at 1×, 2× and phone. The lift deliberately locks its cinematic scale across desktop zoom settings.
- The first review identified mugs on what the dialogue called a bench. Replacing it with a bare tavern bench resolved that mismatch. The furniture is scenery throughout. No new verbs, collision or puzzle shortcuts.
- The light in the nearest house should remain on a finished wall. Its roof is restored before dusk settles. A more distant spire continues to change. The skyline clock runs while the return choice waits.
- Independent runtime and scene verdicts accepted for the revised hearth, armrests, bench, illuminated house and distant spire. All three browser routes reached the ending and restarted.

## Knut's discarded experiments

Reused the native chair machine, crew and alehall props sheets. The 424 × 282 backdrop is assembled once, resting at the workshop floor behind the ladder. The printed mugs and spring seat use whole parts and native pitch. Original flame pixels keep their luminance detail through violet, frost and green trials. The ice crystals grow from the grate and lintel.

Source and native placement accepted. Runtime and scene review accepted after removing a lit candle from an overturned table and recessing the pile behind the ladder. Check the opening from 1× and touch for the whole pile. At 2× the initial framing covers the hearth and first throne. The shared print front samples twelve native rows and writes to eight. The browser probe measures actual displacement and guards the bounds over 36 ticks. Run the chair browser test with the workshop argument after zoom for just the opening samples.

The effect is cosmetic. The same front marks the builder in both circuit rooms and the replacement bird in the Kingdom. Hero dependencies, contact surfaces, recovery timing and controls are unchanged.

## Glass and print contrast

Reused native art passes source review. The small print front now leaves gaps between highlights, with fewer sparks and less additive glare. The live glass lens in One More Thing and The Fourth Chair samples only the interior behind the hardware. Its lower edge follows the telescoping walls. The figure stays readable in front of the lens.

Independent runtime and whole-scene verdicts accepted at 1×, 2× and touch emulation against the previous workshop and chamber captures. A short horizontal break in the unfinished helmet at 2× stays local to the advancing print boundary. The browser stripe check verifies displacement inside the glass only, with decreasing area at three opening heights. The separate 36-frame creation test still bounds the distortion. No change to timing or input.

## Fourth Chair discard pile

Native source and composition accepted. The unchanged furniture and hardware now have 67 clear native pixels on the left and 56 on the right. Only the buried base meets the canvas edge. The browser check inspects the cached layer before the foreground covers it and verifies floor contact.

Runtime and independent whole-scene review accepted at 1×, 1.5× touch and 2×. Compared with the previous opening, the right flank now follows the carved wood down to the floor. The ladder, mug and glass chamber stay distinct in the opening and knock views. No change to collision, camera or object placement.

## Knut's release

Native art accepted unchanged. Workshop makers fold their arms and settle, guards hook onto the unpowered brake cable and tethered repair tools retract. Printing stops at the release timestamp, including partial work. The far skyline and homecoming retain independent animation.

Runtime and independent scene accepted at 1×, touch 1.5× and 2× against earlier release, reunion and walk captures. At 2× the raised chamber overlaps the cup rims but all four remain distinct. A second reviewer flagged the first tabletop landing as a possible puzzle cue. The revised overhead placement passed independent review and leaves the lone cup visible. The browser stand-down route compares all seven lens positions and animation times across a 17-second wait. Full routes passed through the return home at each zoom, along with 27 chapter tests.
