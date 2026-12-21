# The three echoes

Use the Nursery's cup as the handoff. A crew enters and leaves each curved chamber as Vikings. Only the field changes the three silhouettes. Follow the chamber matrix in FALL-AND-CHASE-STORY. The water crew opens a high release, tows a gate and drains the channel. In the garden a high catch releases a basket, a rolling counterweight raises it and a gliding landing bridges the far bank. In the foundry capture a pulse, return it via the sword and tunnel through the hot seam.

## Art plan

Three 836×470 native landscapes cover 1672×940 world units. The far plane travels with 80% and 62% of camera X/Y. Transparent middle architecture moves with 34% and 16% and continues to buried footings. Vault side walls, anchored mechanisms, ladder, shared terrain and local trim stay in world coordinates. Draw water, particles and animated attachments separately. Register new 40×44 cells by soles at 26–36 native pixels, equipment around 48×48, with two world units per pixel. Keep skyline reveals clear above the climb. Compare the materials and motion to Ember Freight.

## Asset handoff and measured native sizes

Root owns guide, generation, extraction and integration. echo_art reviewed raw sources, prepared atlases and gameplay. echo_motion reviewed animation independently. Water was the first test route. All three chambers were built before independent approval, so the first-slice approval checkpoint was missed.

- Distance 836×470 per strip. Mid 836×146, 836×159 and 836×160. Facing 836×69. Vault margins 112×470. Gate 126×178. Shared terrain top 32×16, infill 32×32, edges 8×32 cropped at joints.
- All poses for Link, Prince, Mega Man and Sonic use 44×44 registered crops including actions. Other forms use Orchard's existing registrations. The underwater diver uses the brass pod.
- Pod, ring, grille, plug, gondola, pulley, umbrella, stone, furnace, emitter, seam and orb use 48×48 including motion. Job tiles use 48×48 in world and 12, 14 or 40 square in inventory. Cables and the waterline are drawn on the native grid.
- Rebuild with node tools/art/echo-guides.mjs then node tools/art/echo.mjs. The guide is input to the saved ImageGen prompt alongside Orchard native-poses. The generated travel.png is the production source. No player-supplied sheets ship.
- Run npm run build, then node tests/browser/echo.mjs 14 with no flag, --phone and --close separately. Repeat with 15 and 16. Run node tests/browser/echo-motion.mjs and node tests/browser/nursery.mjs. Final review accepted all four new atlases across the nine runs. The follow-up Nursery audit and action review are recorded in RETURN-GAUNTLET.md.

## Review

Check source, native extraction and imagegen90 screenshots at 1×, phone 1.5× and 2×. Require separate art and motion verdicts. Play from entry to group exit, show reversals, invalid jobs and retry. Verify each hero contributes and each change is legible without hints.
