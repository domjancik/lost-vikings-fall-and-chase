# The Fourth Chair
## Current rescue

### Resistance review against 7974bb0

The route in tests/routes/chair.js waits out one repair, retries the cut, lands on the jack, parries the aimed bolt and shoots through the moving guards. It clears at 30, 60 and 120 Hz. Removing each operator separately prevents rescue. Stalling on the wire, leaving the tread and returning early to the glass all have tested recovery paths. No new input or shared movement exception is needed. The gallery, upper circuit, reunion and ascent retain their earlier geometry.

Existing fittings only. Native asset reuse passed. Runtime review initially failed on disconnected spring caps and a duplicate landing inset. The corrected captures at 1×, 1.5× touch and 2× passed the rescue and native draw checks. Independent review confirmed spring contact and corrected framing. A distant workshop orb can remain partly visible above the 2× inset. It stays behind the brass border. No physical handset test.

1. Erik loads the suspended brake. The winch pays out until the feet seat on two floor jacks. The covers open as the jacks take the weight.
2. The spring tread, striped stops and red bullseye explain the sequence. The gallery keeps the remote target visible beyond the initial reveal. The left inset preserves the firing lane.
3. Fire as the two sentries part. The first clean hit provokes the maker. See [the timed shot review](CHAIR-VOLLEY.md). For a lasting release, Erik holds the brake, Olaf interrupts the repair feed and Baleog shoots. Dropping any operator blocks rescue.
4. After the first repair, a spring jack lifts the tread. A hard landing depresses it for eight powered seconds or holds it down during a twelve-second cut. Leaving the tread still lifts the chamber. The armoured shutters cycle with the sentry drive. A sentry tracking Baleog on the exposed gallery charges before firing. The sword parries both aimed and retaliatory bolts.
5. The ladder, jumping gap, overhead circuit, chamber return and rising quay retain their routes. The jacks rise as the chair clears them and retract under the released seat.
6. The insulator gives Olaf 1.85 seconds on the east conductor to arc across. A closure sends the spark down the same rail to the elbow. The player can retry immediately. Cut power, jump on the jack, then shoot between sentries. A powered slam followed by a shot and a mid-weld cut also works.

Independent review identified the brake, jacks and repair loop from the first capture sequence. The initial 2× inset obscured the arrow. Revised left placement passed the scene recheck. Native fittings retain their source density. Runtime checks passed at 1× and 2× desktop and 1.5× emulated touch. The route holds aim for four seconds before firing. No physical phone playtest.

### Cut and repair

A cut de-energizes the 150-unit span immediately. The detached bar falls onto the quay and rebounds once. Repeated impacts leave one piece of cold scrap in the background. The right claw spends 0.65 seconds reaching the empty socket before printing a new span. Only the completed conductor powers the claws. No second hinged arm returns through the new conductor.

The existing native copper strip and contacts are unchanged. Runtime and whole-scene review passed at all three zooms. The independent reader identified the falling piece, unpowered terminal, repair direction and shooting window. Compare fork, falling, divert, bypass, joining and reset captures. Tests cover separation, gravity, bounce, re-cut and the complete rescue.

## Energy route

See [the energy gauntlet](CHAIR-ENERGY.md). The first broken pin starts the press. Only the transformed worker with the Bomber stamp can blast into the intake. The glass is an output. Connect its socket and ride the live line down to rebuild.

The earlier shield catch failed the causal reading in play and is retired. The following notes document previous passes.

## Historical design and art handoff
Choose the false tavern and the dawn of the third study. The bell factory repeats the workshop. A friend endlessly retouches the welcome. His seat is pulled into the glass when he tries to restart the machine. The shield carries the load, a runner jumps to a high brake, an arrow trips the exposed release. The player must catch him. Keep the moving force legible, permit retries and finish with four people together above a world that carries on working.
Use the shared crew, collisions, ladders, shield, projectile and inset system. Compare the load path with Inside the Clockwork and the sky reveal with Ember Freight. No rotating assemblies.
Two world units per native pixel. Far 960 × 640 Nordic dawn, layered storm to clear, independent XY parallax. Middle skyline 960 × 270. Fixed timber hall, galleries, ladders and rim from campaign kit. Hardware 512 × 384 in 128 square cells. Glass shell, crown, cup table, hoist, timber arch, press, chair, stone. Actors 32 × 40 cells, 31 to 36 high, soles on bottom, handoff to sleeping pose. Flying glass makers 48 cells. Focus on grounded furniture, elbow and cable contacts, adult scale. Implementation owns source and integration. Independent scene and motion reviewers own acceptance.

## Playable slice and release checks

Baseline 8b20791. Campaign position 19, stable ID 20. Implementation owns render and simulation. Reviewers blind and crane_motion independently read the capture sequence before seeing the input route. Both recognised the weight on the spring, overhead catch, exposed pin, rescue and ascent. This is evidence of legibility from sequential captures, not a cold human playtest.

1. Pass. The winch pulls the seat away. Load the brake to lower the chair and take the weight off the cable to uncover the retaining pin.
2. Pass. Weighted tread and spring, moving glass, shield contact, retracting cover, bullseye and arrow trajectory teach the chain. The brake and exposed pin get directional cutaways.
3. Pass. Removing any operator after knocking prevents release. A missed catch rewinds the suspended load. Both shield edges and near misses tested.
4. Pass. Erik must stay on the brake and Olaf under the seat through arrow flight. Release either before impact and the mechanism closes. Retry locally, lower the shield and offer a hand.
5. Pass. Ladder gallery, jumping gap, elevated brake, overhead winches and return to quay. Shared contact physics and anchored load paths follow Inside the Clockwork. The skyline opens beyond the rain after the final ascent, following Ember Freight.
6. Pass. Catch a chair on a shield and shoot the pin without hurting the passenger. The last lift waits for all four. The distant arch continues growing while he sleeps.

Rejected first small maker and furniture reductions. Retained only large claw devices from maker.png at 48 native cells. Recommissioned the small figures, furniture and distant devices together on the 32 grid. Preserve purple ink during keying. Original machine housing stays still. Untouched sheets, prompts and three-way concept comparison live in assets/concepts/chair. Rebuild with node tools/art/chair.mjs.

Motion initially rejected. Fixes include planted spring base, compressing coils, visible cable route, shield-controlled lowering, walk clear of the rescuer, and refreshed per-tick positions for every passenger. crane_motion passed the revised motion and found no bypass. Reproduce with tests/unit/chair.test.js and tests/browser/chair.mjs at 1, 1.5 and 2 after build. Keyboard and synthetic landscape touch use deterministic input batches followed by a real-time ending. No physical device run.

Source, processed, runtime and whole-scene gates pass by blind on the revised artwork and captures. Purple keying regression now checks every occupied row. The directional inset follows the chair upward and clears at the handoff. The unveiling uses three depth planes and a separate moving worker extending the broken viaduct while the maker sleeps. The player sees the final tableau before the replay prompt. Tested 970 Node checks, 30/60/120 Hz rescue routes, 1× and 2× desktop, 1.5× emulated phone, and chapter 20 inset checks at all three sizes. Both keyboard and touch returned to the opening tavern.

## Counterplay pass against 71b8a4e

The first shot proved the crew could catch a chair but gave the maker no agency. Both reviewers independently identified the claws replacing the pin, the chamber and torn wire to the right, the power switch and the timed switch back to the archer.

- Resistance comes from physical changes. The new cradle supports take over for the shield. A replacement pin holds the shell shut. A new conductor restores the feed in eight seconds.
- Existing spark steering, arc velocity, retry, portrait, contacts and reconstruction come from One More Thing. The chamber can take Olaf back into the live wire after the first break. No new key or inventory power.
- Removing each operator still prevents release. Releasing the brake while a shot travels loses the opening. Both cutting power during a weld and shooting while power is diverted can win. Waiting out the bypass, repeating unpowered shots, leaving the chamber early and missing a crossing are recoverable.
- A second elevation and return arc lead back to the body, then to the seated maker. Keep the dawn reveal intact. The memorable beat is being helped by the very supports built to undo the rescue.
- The first motion review rejected a snapping claw and disappearing supports. Retract the tool from its current weld and lower the pistons with the cradle. Move the maker’s order into view at tight zoom and wait for a companion before the cup line. A moving light now follows the reconstruction edge instead of leaving a hard crop.

Motion and gameplay recheck passed by crane_motion. Source sheets unchanged. Runtime and scene recheck passed by blind at all three zooms, including the cup exchange and both reconstruction chambers. The replay samples additional frames every ten ticks during repair and release. Both chapter routes passed at all three zooms and all 974 Node tests passed. Browser input was deterministic with emulated touch. No physical phone or continuous human playtest.
