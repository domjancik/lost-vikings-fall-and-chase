# Shared mechanics regression review

The Fall & The Chase has 16 chapters in cycle-order.js. The ordinary-control checks and the solution checks serve different purposes. A room can be solvable even if it silently disables a weapon that its solution never uses.

## Simulation evidence

The engine and build suite passed 918 tests, with no skips. Completion evidence lives in tests/unit and tests/routes.

| Chapters | Route evidence |
|---|---|
| Hearth, Lamplighter, Regulator | alehall135-route, sewer-route125, water-route |
| Momentum Works, Clockwork, Freight, Warden | momentum-route, clockwork-route, freight-route109, warden-route |
| Scrap Orbit, Lode Engine, Cycle of Depths | orbit-route113, lode-route123, cycle-route |
| Orchard and Nursery | orchard-campaign.test, nursery.test |
| Kingdom, Gardens and Cathedral | echo.test, arrival to exit for each |
| Weight of Nothing | observatory.test and browser/observatory.mjs |

Initial failures exposed the Warden reading an obsolete arrow velocity and missing underwater drag. A separate equality check caught functions embedded in level data. The corrected implementation uses serializable basin descriptors. Moving the dry bell now transfers the drag exclusion with it.

The Kingdom's ferry current keeps fallen bodies at the surface until they reach the bank. This is a recovery path in a surface crossing. In the Regulator the basin has depth, air pockets and a submerged route. Both consume the same optical masks. Magnetic attachment overrides the ladder while attached. A loose rock at the Observatory ladder can take the rungs again. A ship or saucer cannot.

## Visual evidence

No new sprite sources or changed processing. Raw and processed art gates carry forward unchanged. Runtime scene review accepted the separated actors, contacts and water in the Regulator, Nursery and Kingdom at 1× and 2×. The first captures caught a teammate overlap. The retest moves beyond the crossing before capture. The sewer input probe waits for the initial camera handoff because it clears held keys.

The Observatory route passed at both zooms through the hatch and gate reveals. The independent still review found the rock, projectile and plunger readable. A frame on the field boundary shows a partial Viking. The motion quality of that instant remains ungraded by the still review. No new transition artwork was introduced.

Recreate the views with tests/browser/crew-campaign.mjs and tests/browser/observatory.mjs after building. Captures and skin receipts stay in output/crew-review and output/observatory.

## Directional feedback across 16 chapters

No sprite changes. The shared renderer uses the live scene, including water optics and ladder grips. The sewer close-up deliberately shows the mechanism without the main lighting mask so an unlit shutter can be seen. The Kingdom sluice uses the inset in place of its automatic pan. Continuous crane and wheel control views remain.

The simulation suite passed 935 tests. The real Cycle, Regulator, Clockwork, Momentum and Warden routes verify event delivery. The Observatory replay caught a cached zero-age fade and now checks both the hatch and gate at three zooms. Controlled layout samples in tests/browser/campaign-insets.mjs cover every chapter. Independent review found 42 visible frames and six local results across 48 captures. The compass remained legible. The initial Regulator crop and 2× control clearance needed adjustment. A second pass followed the moving shutter edge and lifted the frame clear of the buttons in the Regulator, Clockwork and Observatory. The Lode Engine's initial actor overlaps a movement control independently of the inset.

For simultaneous consequences, show the first target outside the camera in authored order. Keep the camera on the active character. A view ends when the target becomes visible or the event expires. This is layout and motion evidence, not a claim that every possible activation has been manually played at every zoom.
