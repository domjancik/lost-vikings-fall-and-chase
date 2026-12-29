# Pattern Overload · the return winch

Design review for stable room 21, starting from the repaired freight crossing. The approach, second aim, counterweight, ascent and return path stay intact. The crossing changes from waiting on a shielded car to breaking a reverse drive while riding it.

1. A powered drum grips the rail and winds the car west. A red tie holds its clutch shut. Cut the tie and strike the spring ejector before the makers finish a new tie.
2. Show the makers printing the drum, tie and tread in sequence, with the exposed red cord and brass tread already taught below. A slack line releases the spring. A replacement physically reaching the socket takes up the load again.
3. Front shield catches the continuing eastbound launcher's shots. A real arrow crosses the tie. A hard landing hits the released spring. No identity checks.
4. Olaf sustains cover while Baleog cuts and Erik jumps. Test early release, a late jump, wrong-way fire and a missed cut.
5. This is the high return over the furnace pit, after taking the return counterweight and unrolling the ladder. A failed crossing rewinds to the boarding deck. The final crossing reaches the cam, tread and reunion ladder.
6. The memorable stunt is jumping on the mechanism while three makers rebuild it underneath the crew.

No new artwork. Reuse chair/glass.js maker at radius 10 (20×20 native glass plus articulated arms), the room's 48×48 native kit cells at 96×96 world size for drum, tie, fittings and spring, and the common print front. Sky and middle planes remain unchanged. The new assembly belongs between terrain and actors. Keep the rail contacts, team silhouettes, front shield, bolt lane and lever visible. Late review owns implementation and integration checks. Campaign integration owns independent visual and gameplay review.

## Playable slice

The three makers travel alongside the car. They assemble the rail drum and deck linkage in the first 1.2 seconds and finish the rope at 2.4 seconds. The tied clutch brakes the car and drives it west at up to 86 units/s. The incoming launcher keeps firing during the initial reversal. A swept arrow crossing a visible strand breaks the drive. The sliding shoe exposes a sprung tread 148 units from the back of the car. Impact uses the same falling-speed threshold as the final tread. A 3-second repair stroke allows 2.6 seconds of unobstructed contact between opening and closing. Missing the landing restores the pull. The makers strip the assembly before the west stop. Success discards it for both directions of travel, including a station 3 retry.

Run `node --test tests/unit/overload.test.js` from the project root. All 19 tests passed. The full `runOverload` route cleared at 60, 120 and 240 Hz with three health per hero, eight blocked bolts and no deaths. At 120 Hz the catch was at 122.633 s, cut at 123.458, impact at 125.017, quay at 130.2, cam at 138.875 and reunion at 169.025. The reset route passed at all three rates as well.

The high shield fails to cover the bolt lane. A forward shield alone keeps the riders alive but sends them west. Early and forward shots miss, an armed tread resists a jump, and walking or landing beside the spring cannot eject the drive. The test cuts a replacement tie and also lets a missed attempt return all riders to the boarding deck. Sending the car again, cutting left and jumping from the tread reaches station 3. The return trip stays clear. Catch, cut and impact emit chain, hallRope and impact cues once per event.

First capture exposed a pipe elbow shorter than the shared connection limit. Lengthening that leg to 34 world units restored rendering. At 2× one maker sat behind the crew panel and the tread had conflicting flat lights. The revised placement lowers that maker, seats each lamp in the existing copper boss and reserves green for the released lock and completed impact.

The integration test uses createSoundEvents to check each of the three cues is emitted once at its actual world position and does not repeat on held frames. First-pass desktop evidence in output/sweep/round3/13 shows printing at 121, the taut red rope at 123, release at 124.6 and restart at 125.4. These images predate the lamp and maker placement correction. The initial mobile load timed out. The first recapture attempt stalled with less than 40 MB available and was stopped. Source gate unchanged for existing sprites. Runtime and scene approval await the repaired capture and independent review.


Final built-game review supersedes the first capture above. All 33 samples passed, including mobile. The independent viewer identified the red restraint, two green lamps at release and third at impact. At 2× the selector overlaps part of the winding wheel and the hints toggle covers the bottom of the spring during the jump. The landing and state changes stay visible. The motion tests check actual ejection and return rather than inferring success from the impact frame. Runtime and scene verdicts pass.
