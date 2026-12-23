# Hanging Gardens • review against 0f06616

[Three studies](../../assets/concepts/echo/gardens-studies.png). A straight pulley repeats the previous ascent. The flower cascade needs a new visual vocabulary for watering, opening, wilting and safe contact. A rotating garden combines the windmill's sweeping trajectory with the paired planters' readable opposing motion.

## Paper and native handoff

Paper reviewer gardenpaper held the first sketch for dead center, bypass and rewind risks. Resolve with angles from −115° to −245° in screen coordinates. Both endpoints stay 25° from dead center. A weighted planted counterpoise descends while the passenger rises. The Prince hangs on the release. A return spring winds as they turn. Drop the handle to return both decks. The high landing sinks into a ground recess with the rider, raising the door. The other two leave the mechanism on foot and follow.

The Lemming cannot jump 110 units to climb the terraces. The two jumpers could trade places only if both could hang from a handhold. An umbrella slows descent and cannot gain altitude. No jumper can cross from the raised passenger deck to the far garden. The landing takes any load. The handhold and weight must stay occupied through the ascent. Recover on the continuous lower path. Prove these on the playable build before approval.

No production art generation. Codex owns native reuse and integration. Independent reviewer receives gameplay without this brief. Native pixels per state, with two world units per pixel throughout.

- Far sunset 836 × 470. Middle flowering arcades 836 × 159. Independent two-axis camera drift.
- Fixed vault ends 112 × 470 clipped into ground. Terrain top, sides and infill via shared terrain. Garden facing at native resolution cropped to each contact.
- Rotor 384 × 384, hub and spokes together. Brass ring, drums, umbrella and planter baskets 48 × 48. Hinged garden beds 92 × 30. Exit gate 126 × 178. Fixed supports, suspension and winding line behind riders.
- Existing travellers at 44 × 44 or original Orchard atlas bounds. Normal Viking sheets outside both borders. Foreground petals and border refraction. No flattened stage.

## Playable and release review

1. Pass. A loaded wheel rotates against a return spring while its brake is held clear. The rider lands on the door counterweight.
2. Pass after revision. The blind reader correctly identified all three roles and the door lift. The first verdict held the scene for a cropped fruit stair, chunks of masonry on the baskets and a high doorway. Replaced the crops with stone and woven bases and aligned the exit. The same reader passed the revised frames.
3. Pass. The brake alone and ballast alone do nothing. The Lemming cannot jump up to the terraces. The jump envelope includes edge tolerance and coyote time at 1,001 wheel positions. None reaches the receiver without gliding.
4. Pass. Ordinary input coverage includes release partway, keeping both passengers planted during rewind, a deliberate short flight, recovery of the Floater, reboarding and a successful second flight. The door stays up once the landing bed settles.
5. Pass. Six rising steps, 712 units of vertical deck travel, opposite views of the sunset and a shared lower path back through the field. The turn reveals the next landing as the skyline opens.
6. Pass. The trick is to be the falling load that sends a friend into the wind, then to turn their landing into the door lift.

**Native source and processing verdict** — pass for reuse. Original Orchard wheel, stone facing and Echo atlas inspected. No new raster processing. The unshipped concept is separate. The wheel uses its original native 384-square region with quantized rotation. The three suspended gardens use the 48-square woven basket crop three times under a 92 × 20 stone lip and brass rails.

**Runtime and whole-scene verdict** — pass after corrections. Independent stills review by blindgarden. Keyboard clears at 1× and 2× and Chromium emulated touch at 1.5×. The phone buttons partly cover the far basket on approach, leaving the landing surface visible. No physical device test. Reproduce with node tests/browser/echo.mjs 15, then repeat with --close and --phone. Captures under output/echo/15-{1,2,1.5} include entry, dock, ballast, brake, turn, lift, float, landing, open and won. Use node --test tests/unit/echo.test.js for the failure routes.

## Reopened after player review

Hold as an art and mechanism reference. In src/levels/echo/render.js the same middle arcade doubles as fixed trim, the drum rotates its whole crop, and the spring, basket frames and lines use the same stroked cable. Trace the brake to the axle, including stationary supports, and prove every terrace and suspension joint in side view. The latch in gardens.js checks upward movement and a horizontal window with only an upper bound on screen Y. Require visible hand contact and off-center trials. Prior route evidence remains valid for solvability only.

## Rework review

The weighted planter now turns the opposite passenger on rigid trusses. Both hang from distinct bearings. The brake at the axle needs a hand at the ring. The projecting stone lip puts that ring within reach after a pull-up. The separate receiver pays out rope through two sheaves to raise the exit.

Source and processed-native gates accepted on the guided atlas. Native cells include the 92 × 24 planter, three 56 × 18 ledges, 36 × 36 wheel, 26 × 26 ring, 48 × 54 capital, 64 × 16 truss and 44 × 44 Prince. The same source pitch applies to every pose. Earlier attempts remain as guides only.

Independent scene reviewer readrooms identified the suspended passenger, counterweight, brake, wheel and glide. First review flagged the grip silhouette. The revised grip with local contrast and contextual controls passed at 1×, 2× and phone 1.5× alongside matched Inside the Clockwork and Ember Freight frames. Motionreview accepted sampled stride, palm transfer and knee support. The 2× viewport cropped the end of the pull, so the wider 1× and phone captures were checked separately.

Gameplay accepted. Browser route 15 cleared all three scales. Echo tests include approach from both sides, careful stepping, hanging through a character switch, dropping and returning, a missed ring, early release, reversal, missed glide, recovery and reunion. The role of the brake and the load are separable. The view over the city opens as the loaded wheel carries the passenger above the piers.
