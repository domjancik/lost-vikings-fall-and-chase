# The Unfinished Kingdom • Sun Crane

## Before art

Choose the crane. The foundry repeats Freight's kiln and the organ hides the load inside pipes. The crane places a visible soul in a moving cage, and an empty matching socket in plain sight. A bird returning to a body rehearses the later rescue.

The left tower has a launch gallery and a higher running drum. A short gap and upward lip require a jump. The runner curls on the drum. Right winds up, left pays out. A pawl retains each height. A shield against the wheeled drive moves the trolley in either direction. Suspended walls give a low passage followed by a high one. A distant bow shot cuts the bird's tether when the receiver is underneath. A missed soul returns to the live terminal. At the far perch the soul restores the bird, which physically lifts the final gate. Use the recovered passage below and the east stair. Retain manual control and show the cage while operating at a distance. No down-through floors in the load puzzle.

Design check. A stationary spirit cannot reach the socket, the drum cannot move sideways, the cart cannot lift and the runner cannot reach the tether. The tower must be revisited to change height. Back out of a stop and rewind freely. The test must reject a bypass in either order.

## Asset handoff

Integration and native art preparation by the implementing agent. Source, aesthetic, gameplay and runtime checks by independent review. One native pixel spans two world units. Each isolated part keeps its native aspect and anchors at the opaque bottom centre unless revolving around its axle.

* Far sunlit kingdom sky 960 × 600 native. Independent middle skyline 960 × 260 native with roots in clouds. Upper climb reveals the sky. Fixed architecture and walkable surfaces remain world anchored.
* Hardware sheet at 512 × 384 native. Cage, lower wheel carriage, bird statue, projection and rolling drum in cells up to 128 × 128 native. Cable guides, truss section, tower support, pier arch, gate leaf, counterweight and smaller fixtures each occupy one cell. Preserve internal space between bars. Moving trolley, cable and cage remain separate from fixed truss. Artwork generated with a common pixel pitch. Register opaque bounds before final placement.
* Existing adult-scale actors, walking, ladder, bow, jump and shield poses, returning field traveller and portrait use the game's current sheets. Existing ladder at 24 × 13 native per rung. Shared collision terrain and cable passes. Native sparks, seam refraction, wheels and chain motion composite independently. No composite gameplay painting.

## Playable and release gauntlet

Baseline c3211f8 has no Kingdom room. The candidate is chapter 17, stable id 18. Source, prompt and built image hashes belong to the five receipts under config/art-reviews/assets/suncrane. Rebuild with `node tools/art/suncrane.mjs`, `npm run build`, `node --test tests/unit/suncrane.test.js` and `node tests/browser/suncrane.mjs Z` for Z of 1, 1.5 and 2. The browser route dispatches keyboard and touch pointer events, with pointer capture stubbed for synthetic contacts. It advances the normal control consumer at 120 Hz. The phone view uses 844 × 390 emulation. This is not a device performance test.

Final sizes supersede the initial allowances. The horizon and cool projection are 960 × 640, the middle skyline 960 × 300. Independent 512 × 384 hardware and 384 × 288 masonry sheets supply all cropped parts at their native pitch. The crop tables in render.js give each asset's exact size. Only the bars cover the creature. The two atmospheric planes move independently in both axes. The arch supports the load above a clear tunnel. The upper route has a solid rolling tread. A separate upper projection changes the carried bird into current. The lower route runs out through the raised gate without a second climb. Remaining curled keeps the winch engaged. Releasing the tread lets gravity pay out the rope.

### Independent first read

Blind, without the route or hints, chose to push the cage under the bird, shoot the red binding from the gallery and jump across the upper gap to wind the wheel. The reviewer questioned how the bird could pass a closed roof and what held the cart. The initial version failed. The cap now opens clear of the fall, a suspended weight pulls the cart back, and a forward shield can hold it. The visible red tassel, shield-height handles and decorated moving tread are interactive. Distant scaffolds and windows belong to the construction site. There are no lethal hazards in this recovery puzzle.

### Design veto answers

1. Pass. A rolling cart moves a suspended basket horizontally against a weight. The drum works against gravity. The basket must first clear a hanging wall below, then a standing wall above.
2. Pass after revision. A red knot lies on the gallery shot line. The target inset reveals it. The bird drops between twin cables. Landing inside the rim closes the lid. The high projection reveals the same blue light as the hollow breast.
3. Pass. Withhold each operator's inputs in turn. The cart stays west, the soul stays bound, or the load stays low. Each failure is measured before requiring the group at the exit. An empty cage at the socket cannot power it.
4. Pass. The shield holds the catch position across a switch to the archer. The loaded drum must stay engaged while the shield drives the captured bird past the high wall. Release early to roll back or settle on the sill. All three contribute to one conserved load. The holds overlap in pairs, without simultaneous input or a timed switch.
5. Pass. Ground at 1300, gallery at 840, jump landing at 760 and tread at 400. The height change reveals the crane and skyline. The two elevated operators return to the floor, joining the third under the gate. Compare output/crew-review at the same zoom, rooms 3 and 7. The vertical reveal uses Freight's distant city separation. The mechanical read follows Clockwork's visible couplings and grounded frames.
6. Pass. A little bird falls out of the scaffolding. Carry it through a patch of night and its first wingbeat in a new body pulls up the gate.

### Rejections and retests

The first cut exposed a sky seam, unsupported masonry, a closed cage, missing shield contact and a short route exception at the upper limit. The replacement separates horizon from skyline, provides a flat arch bearing and drives a continuous yoke. The second pass caught an empty miss view, cropped catch, unsupported talons, misregistered spire matte and sideways snap at the two extremes. Insets now track the moving subject and reserve space for touch controls. The falling bird retains its impact offset and settles towards centre. Tread edges and centre work in both directions. Tests cover adjacent misses, reversal, stopping, dropping the load and recovering, and 30, 60 and 120 Hz clears. Later reviews caught a gap under the open lift ropes and reversed cable markings. The upper capstans now reverse the lower return line. The two vertical runs travel in opposite directions at the wheel tangents.

Audio follows the tether break, contact stop, pickup, changing form, each length of travel, winding, delivery and the end of the gate stroke. In the final composition the phone picker can sit over part of the distant gate, so the shared directional view shows the passage as it clears. See start, miss, catch, spark, stop, high, cross, home and finish at all three zooms in the receipt directory. The test also records the intermediate moving views under output/suncrane.

### Final verdict

Independent source, aesthetic, runtime and scene review by blind accepted after the last rope and capstan retest. Independent motion review by crane_motion accepted using contact frames, simulation and the two directions of cable travel in code. No full-speed recording was reviewed. Design, playable slice and release checks accepted after the revisions above.

## Rotor correction after fb9bb7c

The original review missed the rotating yoke and the baked cart wheels underneath turning crops. Cable travel and contact alone failed to detect these errors. The revised native rotor mask keeps mounts, hubs, cart panels and the overlaid hoist strap stationary. The tread teeth turn with their wheel. No source sheet changed.

Replayed the keyboard and touch routes at all three zooms. The visual reviewer blind passed nine matched installed views against fb9bb7c. Motion reviewer crane_motion checked the renderer and eight poses in config/art-reviews/assets/suncrane/rotors.png. Fixed pixels changed zero times, both repeated angles recovered exactly, and at 0.46 radians the hoist, return pulley, tread and cart wheels changed 446, 722, 7779, 292 and 292 pixels respectively. The installed scene check rejects new off-axis rotations of unseparated atlas crops. Both reviews accepted. This tests pose registration and reversal, without measuring cadence on a physical device.
