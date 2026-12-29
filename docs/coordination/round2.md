# Lode Engine · the two repairers

Chapter 9, stable room 9. Baseline b178d7f with the audited ladder cable and pivot corrections in `output/sweep/repaired/9`. Candidate uses the existing room, ladder, bridge, brake and shared repair orb. The room owner implemented and tested it. Integration independently viewed the two working orbs and the failed repair attempt and owns final build verification.

## Play and recovery

The pedal now gives the recovery ladder a second use. Park Baleog over the ladder, raise Olaf's shield and climb down until it is below the deck. Climb back up to carry Baleog above the gallery. Erik jumps to the upright rail in magnetic shoes and winds the wheel. Two glass workers descend through the open shaft. The high one grabs the iron brake jaw with a blue arc. The lower one threads the frayed cable back together from the bottom up. A shot from the shield breaks the magnetic hold. Lower the shield and move a few paces right for the second shot.

An early shield release puts the bow below the clamp. Climb down and up again. If the splice finishes, shooting the orbs still leaves the rope visibly intact. Cut it again from the gallery. The ratchet retains the wound load and Erik stays on the moving rail. A later reversal never summons a second pair.

## Gameplay veto

1. The ladder, overhead shield and two firing heights give a visible reason to move the archer. The cable already yielded to an arrow on arrival.
2. Winding starts the repair flight. The clamp touches the fixed jaw, the new rope grows between the two ends, and the bridge decelerates. Releasing the brake resumes the same rotation. Impact, magnetic grab and chain cues are emitted at their actual world positions.
3. Without the jump to the upright rail the player cannot wind the wheel. Without height the gallery shot misses the high repairer. Without the bow neither the distant upper grip nor the cable can be cleared from that position. The later inverted ballast push remains necessary.
4. Olaf holds the firing plane while Erik winds and rides. Baleog fires from that support, then Olaf releases him for the low shot. The ordinary failure route drops the support early and rebuilds it after the rope is complete.
5. The stator takes the party from floor 1260 to gallery 700. The ladder permits both a return from below and the firing perch at 620. The rail rotates under a rider. Banking the counterweight still opens the upper exit at 316.
6. The distinctive stunt is using a ladder as an elevator for an archer, then dropping the archer between two shots to save a turning bridge.

**Gameplay verdict** accepted on the tested input routes. Shared crew movement, arrow advancement, shield and ladder behavior stay in the engine. Shared orb geometry owns the swept 22-world-unit radius. Repaired shield contact at a coincident floor is covered at both simulation rates. No character-specific bypass of the two aiming heights was added.

## Visual and test evidence

* **Source and aesthetic verdict** unchanged native art accepted for reuse. `src/levels/chair/glass.js` draws a radius 11 native glass body in both roles. The original 64×64 cells 10 and 11 in `assets/lode123/kit-native.png` draw at 128×128 world units. Only the splice between y646 and y698 is revealed. No generated assets, new planes or resolution conversion. The established far and middle layers, fixed piers, gallery, bridge, brake, repairers and actors retain that depth order.
* **Runtime verdict** accepted on the source replay. `output/sweep/lodepair/9` shows approach at 42.7, both working at 43.15, upper departure at 43.6 and rotation at 46. `output/sweep/lodemiss/9` shows partial repair at 44.2, a complete cable at 44.7, raised archer at 45.8 and the recut approach at 46.8. At 1×, 2× and touch 1.5× the active arrow lane, upper electrical contact and lower fabrication strands are distinct. These are replayed input samples with imagegen90 and matching camera receipts. No source crop overruns in 33 captures.
* **Scene verdict** the repair attempt makes the pause in rotation legible. Prefer the new version for the shield handoff and interrupted wind. The first replay overlapped the heroes on landing. The final solution trace steps Baleog clear of Olaf before the low shot. Verification of this separation and final release captures belongs to integration. The first build sweep timed out before sampling, so the source captures above are separate from built-game verification.
* `node --test tests/unit/lode123.test.js` passed all 15 tests. The normal, missed-brake and missed-lift routes win with all three heroes at 3 HP at both 60 and 120 Hz. The final normal route takes 97.8 seconds at 120 Hz. Use 36.5 for the raised shield and 43.15 for the two workers. The 36.6 source frame already follows Erik.


The final built-game sweep passed all 33 samples at the three zooms. Independent scene review confirmed distinct electrical and fabrication contacts at 43.15 and a clear rotating bridge by 46. The rising shield now sweeps the landing between ladder ticks so Baleog boards at 60 Hz too.
