# Gameplay design veto

Run at the paper design, playable slice and release stages. Record a verdict on each question. Any no or unknown blocks expansion. Keep the current baseline until a replacement passes. Give the independent reviewer the actual playfield first with hints disabled and without the solution script. Record their first explanation and unsuccessful attempts before giving the intended solution.

1. Does the puzzle work in a plain diagram? Explain the moving system in one sentence, including what resists motion and what the players change.
2. Can the player predict consequences without reading instructions? Point to the material, load, trajectory or observed demonstration. No invisible target zones or special button combinations for one room.
3. Does removing each hero break a physical dependency? Test the obvious bypasses. A character check in code or a group exit is insufficient.
4. Is there real cooperation? Show an interval when one hero sustains a condition, a second changes it and a third exploits it. Test releasing the support early, switching both ways, missing a ride and retrying.
5. Does exploration reveal new spatial relationships? Map distinct traversable elevations, a sightline across an obstacle, the trip back and the way each character reaches the reunion. Compare to Inside the Clockwork. Compare the environmental reveal to Ember Freight.
6. What will someone remember a week later? Describe the discovery or physical stunt without names, dialogue, art direction or lore. Reject three errands connected by a door.

## Continuity

One traveller definition owns input, jump impulse, locomotion and labels across rooms and hosts. Room code supplies visible surfaces, loads, inventory, and responses to contact. Run the same input trace in every appearance. Lemming jobs use the learned inventory button and slot cycling. Test wrong use without consuming an item, leaving a field, returning and switching actors during an action.

## Evidence

Record baseline and build, reviewer, real input route, failed attempts, recovery, the six answers, residual risks and decision. Use normal controls on keyboard and touch. Capture 1×, 2× and phone gameplay including entry, staging, moving handoff, return and exit. Keep the separate visual and motion gates.

## Operating range

At each review, draw the visible contact area over the actual input region. Try both edges, the center, both approach directions, a near miss and a change of operator. A visible tread must drive wherever feet engage it. Narrow grips need visible sockets and actual reach checks on both axes. Reject automatic centering that hides a dead zone, actor identity as a substitute for capability, and cables that move a load without a continuous physical path. Record failed attempts alongside the successful route.

## Returning forms

Test signature locomotion before designing a room around it. Apply the same input to each eligible target in every chapter. Indicate the selected target and reject arbitrary alternate bindings for the same interaction. Include stationary versus moving input and transfer between hosts in regression tests.

## Cross-room consistency veto

1. At design time, name the [shared owner](../ARCHITECTURE.md#shared-campaign-mechanics) of each repeated action, traversal mode, effect and feedback cue. Reject a copied update loop or a room-name switch for an existing power.
2. On the slice, repeat the same input in the new room and a previous room. Compare onset, cooldown, contact, release, direction reversal, switching heroes and re-entry. Verify that a passenger stays planted, a shot crosses each target once, and a form releases its old action without losing momentum.
3. For an exception record the visible force or equipment, where it starts and stops, and a test proving that the default returns. Puzzle convenience alone fails. Check water at the surface and inside dry gaps, including arrows, refraction and undistorted indicators. Trigger distant changes both on and off camera.
4. Before release run node --test --test-concurrency=3 tests/*.test.js tests/unit/*.test.js tests/build/*.test.js and verify a completion route for each affected chapter. Build and run node tests/browser/crew-campaign.mjs separately with 1, 1.5 and 2 as zoom arguments. Check the separated actors and actual transitions. A loading capture cannot certify a solution. Record failed attempts and retest after fixes.

## Off-screen mechanisms

List the physical consequences of each activation, including reverse strokes, remote calls and delayed starts. Use the common reveal clock and directional frame. Attach the cue to actual motion. If a switch queues a later change, show the mechanism when it moves. Aim at the changed part and follow a travelling target. When several things move together, order targets by what the player needs next.

Demonstrate the action with the target on screen and off screen. Existing visibility suppresses the frame. Bringing the target into view retires it. Walking away must not resurrect it. Test both world edges and the touch selector. Check a full action route separately from the controlled layout samples in tests/browser/campaign-insets.mjs. Include 1×, 1.5× touch and 2× captures.

## Transformation chapters

Test every actor in every field, at its edges and during a switch. Cross with the field moving as well as with the actor moving. The field must affect each occupant. Reject identity checks that exempt people from a visible boundary. For late chapters, identify distinct changes of problem and a return through earlier geometry that now has a new purpose. Try to reach the final mechanism first, then work backward. Replaying a walkthrough with one input omitted cannot replace this search.
