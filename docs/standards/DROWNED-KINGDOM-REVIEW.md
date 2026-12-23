# The Drowned Kingdom review

Baseline `28f6ee7`. This pass replaces the tow-and-drain corridor in chapter 13. It also aligns controls in chapters 11–15. The Gardens and Cathedral retain their existing footprints.

## Paper review

[Three studies](../../assets/concepts/echo/drowned-studies.png) and [prompt](../../assets/concepts/echo/drowned-studies.txt). The inverted bell would isolate the passenger from the pilot. The ship would require convincing changes of contact along a tipping deck. The canal lock makes water height visible to every player. The paper reviewer held the first drawing because it implied a captive lift, omitted the blocked outlet and gave no clear way home. The playable version uses a free ferry, clay at the outlet and a high return crossing.

## Gameplay questions

1. The ferry follows the water. Hauling against the gate raises it to the spillway. Digging there lets the second supply take over.
2. The two rings lead to the overhead pulley. The camera follows the cable down to the gate. The cracked clay sits in the east outlet. The rising skyline reveals the return landing.
3. Low water leaves 360 world units to the outlet. A Lemming jump gains about 62. The current sends an unassisted traveller back. The high landing is another 390 units above the spillway. A missed dig keeps the tile.
4. Hold tension while switching to the pilot and moving the loaded ferry. Release tension early to lower both boat and passenger, then reopen. On high water, return for the operator. The first approach stops at the quay until the directional control is released.
5. The 2180 × 1480 room includes the quay, handholds, upper winch, spillway and return across a once inaccessible gap. The deck rises from 1140 through 780 to 390. The reveal borrows the skyline idea from Ember Freight. The boat carries the player across connected elevations as the wheel does in Inside the Clockwork.
6. The memorable reversal is sailing back over the same ruins to collect the person who made the crossing possible.

## Evidence and limits

- Run `node --test tests/unit/echo.test.js tests/unit/traveller-continuity.test.js` for input traces, a missed boarding, low tide, reboarding, releasing a load, retrying and weak shots.
- After `npm run build`, run `node tests/browser/echo.mjs 14`, then repeat with `--phone` and `--close`. Review entry, boarding, hook, sluice, crank, spillway, drain, return, open and won in `output/echo/14-{1,1.5,2}`. The phone run uses Chromium touch emulation. These are scripted clears. The independent review used stills.
- **Asset verdict**. Existing native images reused at the existing pixel density. The brainstorm is unshipped. No new atlas. **Scene verdict**. The blind reviewer identified the two lifts and return but initially rejected the detached spillway, offscreen winch result and overlapping landing. Revised frames passed after the outlet, camera, landing and skyline changes. The phone picker still covers some exit decoration.
- **Other rooms**. The independent reader held Gardens and Cathedral until the Prince held the ring visibly, the wheel connected to the door, and the cold furnace and seam visibly heated. Revised frames passed. The miner overlaps the furnace during the swing. Neither room has had a complete spatial redesign. Keep both on the redesign list.
- **Lamplighter**. Run `node tests/browser/sewer-fabrication.mjs 1`, repeat at `2` and `1.5 --phone`. The camera frames the workshop during fabrication while movement is available. The departure fade is checked on each simulation tick.
- **Character motion**. `node tests/browser/echo-motion.mjs` exports the input-driven pose sheet. The reader identified direction, leap, spin and firing stance. The stills alone cannot certify cadence. The Nursery playthrough caught a host-only sword pose when Erik used the Samurai slash. Only the transformed actor now receives that pose.

## Water optics review against 19f2797

Native source verdict — pass for reuse. No new image bytes. Shared Regulator caustics and refraction run on the native grid with a different basin and moving deck exclusion. The Kingdom's sky, arches and passenger deck remain in their existing layers. The air pocket and jet passes remain specific to the Regulator.

Whole-scene verdict — pass after correction. Independent reviewer lockscene compared boarding captures at 1×, emulated touch 1.5× and 2×. The surface, deck, rider and submerged hull remained distinct, but the original rectangular outlet read as a solid block. The reviewer accepted the continuous arcing discharge on the second pass at all scales. Stills establish legibility only. Reproduce with the chapter 14 browser routes above and tests/unit/water-optics.test.js for source and destination containment across tides and deck positions.

## Paddle ferry revision against c25e382

The role named submarine pilot never had a distinct diving interaction. The physical deck now exists before anyone boards it. The existing Nursery Sonic roll drives the deck through a brass roller, and Brake releases it for walking. The spring return recovers a ferry lost to the current. Link still sustains the water level and the Digger still opens the upper spillway. The second trip brings Link back across the flooded district. No change to the chamber footprint or jobs.

Native verdict — reuse approved. The same 44 × 44 traveller frames, registration and rolling pose serve the Nursery and the Kingdom. The fixed deck measures 80 × 11 native pixels. Its 35 × 38 drive comes from the existing brass pulley. The submerged drive sits in the water pass, under the excluded dry tread. No new sprite or change to the parallax planes.

Gameplay checks — run tests/unit/traveller-continuity.test.js and tests/unit/echo.test.js. They cover cross-host inputs, a stationary ferry without roll, braking in mid-channel, reverse, rider offset, recovery after a fall, low tide, release of tension and the complete round trip. The ordinary control script in tests/browser/echo.mjs captures matched boarding, four moving samples, both landings and the exit at three zoom levels.
Scene verdict — accepted by independent reviewer ferryread after correction. Initial motion showed the pulley housing orbiting its axle. The retest kept the mount, rim and boss fixed and turned only the spokes. Reviewed at 1×, phone 1.5× and 2×, including matched boarding and four moving samples. Refraction remains visible across the submerged wheel.

## Reopened after player review

Hold as an art and mechanism reference. In src/levels/echo/kingdom.js a rolling runner on the 160-unit deck is pulled toward center + 30 and drive is gated to within 18 units of that spot. Test the visible tread across its full extent. Show how input reaches the ferry through fixed supports and moving parts. Review cable tangencies, contact, depth and materials beside Ember Freight and Inside the Clockwork. Prior route evidence remains valid for solvability only.

## Rework review

The paper design keeps the operator high above a rising lock, the driver on its surface and the excavator at the far spillway. Both retaining faces extend down to the basin. A sliding landing shoe carries the return drum. The cable feeds the deck from the drum tangent. The tread drives a paddle through a sliding clutch. The upper ring holds the sluice until released. No separate haul binding.

Source and processed-native gates accepted after replacing the fine first kit with the guided atlas. The lock uses three 48 × 48 courses, three 48 × 24 caps, 48 × 48 paddle and bearing, and 80 × 24 tread. Dash uses 32 × 32 cells. Run node tools/art/echo/pack.mjs to reproduce all four sheets from assets/echo/source/final.png. The earlier art and prompts are iteration records only.

Independent scene reviewer readrooms identified the passenger, powered ferry, sluice, excavation and return. The first pass lacked the reel and a dressed ceiling. Both were corrected. The final scene was accepted against the former room, Inside the Clockwork and Ember Freight at 1×, 2× and phone 1.5×. Motionreview accepted the revised stride and grounded spin through reversal from sampled frames.

Gameplay accepted. Test both tread edges, center, the near miss, inactive rider, early release, recovery and the return crossing in traveller-continuity.test.js and echo.test.js. Browser route 14 cleared all three scales. The driver can turn back and the operator can lower the surface before breach. The change of height reveals the next landing and carries the crew to the reunion.

### Shared-control regression

Pattern Nursery cleared on desktop and phone layout with 36 native draws per route. The independent reviewer accepted the refreshed press, perch and cart frames. Both hook targets use Primary and the cart line is visible under tension. The phone route combines keyboard movement and tapped actions.
