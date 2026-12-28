# Headland crossings and Pattern Overload

The [route](../FALL-AND-CHASE-ROUTE.md) is the larger design. This pass keeps the floor collapse and the drain, goes straight into the next room on physical crossings, and reserves the first portal for the Lode Engine. Chapter 10 is the Orchard. A dedicated save for the parked Cycle of Depths resumes at the Orchard. Machine Rooms still has the old room by ID.

## Campaign handoffs

| Crossing | Evidence to follow in play |
| --- | --- |
| Hall to drain | The existing breach, globe and tumbling party. |
| Drain to bay | The current carries the party through the outfall into the flooded bay with no score card. |
| Regulator to Works | Cranking the drain fills the blue sight glass by the masonry stair. The casing and stair reappear at the head of the climb. |
| Works to Clockwork | A suspended upper rim moves on the line over the gear doors. The next machine needs a matching split rim. |
| Clockwork to Freight | The crew board the lift, rise behind its lintel and disembark in the depot. Leave the underside of the car clear. |
| Freight to Warden | A maker runs ahead after the roof shutter opens. The exposed lamp truss keeps the sky visible. |
| Warden to Orbit | The maker slips into the machinery while the large service passage needs the defeated guard. They descend to the sorting floor. The scrap is the next clue. |
| Orbit to Engine | Sorted material and the chained gear doorway lead to the generator. The blue jacket and pump return beside the stator. |
| Engine to Orchard | The live opening shows an apple rolling uphill. A gathering step separates actors standing on the same pixel. |

The cooling connection is visual. Reloading a later chapter directly remains supported. There is no persistent fluid simulation, new valve prerequisite, continuous exterior map or skyline rebuild. The two sides use separate cameras with a brief full-scene cover. The gate bar and lift sill move independently of the fixed lintel.

## Crossing checks

Run `node tests/browser/headland.mjs --sequence` after building. Repeat with `--mobile` for the intermediate zoom and `--motion` for the automatic handoff test. Set HEADLAND_SERIES to a unique directory label for each run. Check all three pairs of feet on the moving sill, boarding before lift-off, occlusion behind the fixed drum, landing before dispersal and the last step into player control. Keep the rail, stair, bridge and lift visually distinct. Any maker visible during the chase must have a route that lets it get away from the crew.

### Chase continuity review

Source and native gates retained for the existing works atlas. The new moving sill and foreground drum use unscaled crops. Runtime and independent scene review passed on all six physical crossings at 1× and 2× desktop and 1.5× phone size. Compare the prior and final sequence captures in local output/headland. The fixed drum now covers the riders as the sill rises. The crew bunches briefly on the narrow stair. The Lode landing now reserves space for the touch pad. Run `node tests/browser/headland.mjs --mobile --sequence --all-zooms orbit lode` to check the landing and verify the crew clears the pad at every zoom. The normal view returns as the active Viking approaches the stator.

The dialogue check covers the initial absence, two anonymous speeches and the knock. Keep the speaker and portrait tied to whoever knocks before showing the reply. Run `node tests/browser/dialogue-roll.mjs` and repeat with `--matrix` after rebuilding.

## Art decision

ImageGen prompts, the rejected first pass and the selected raw sheet are in [concepts](../../assets/concepts/headland/). Run `node tools/art/headland.mjs` for native extraction. Each cell has 80 × 80 logical pixels. Rebuild before baking relief with `node tools/art/night-relief.mjs momentum clockwork freight warden orbit lode` and build once more afterwards. Never run the build concurrently with the baker, which reads dist.

- Source gate **accepted** after the second sheet. Minor metal grain remains. The first treatment had excess texture at the target size.
- Native and aesthetic gates **accepted**. The top margin of the second row was contaminated by the first. The extraction now drops that stray row and removes the inner black matte on the open bridge. The unused extra winch and ball obscured ladders and were removed from play.
- Runtime gate **accepted**. The [receipt](../../config/art-reviews/assets/headland/works.png.json) records native crops, camera geometry and hashes. See [mobile stair](../reviews/headland/water-1.5-out.png), [split rim](../reviews/headland/momentum-race-2.png) and [sorting field](../reviews/headland/sorting-1.png).
- Whole scenes **accepted** after independent rechecks by relief_rooms_review. Move the rack clear of the ladder and both entry crowns, retain open sky under the truss, separate the two pump lines, and check the [three actors at Lode](../reviews/headland/lode-2-out.png). The reviewer assessed stills. Automation checks sequencing separately.

## Momentum Works timing lane

Run `node tests/browser/momentum-perf.mjs` with commit `191774f` available. The test alternates old and current renderers at 844 × 390, samples three zooms and checks that a distant beam and fireball never clear a full rail buffer. Use `--profile` to measure the original passes individually. The timings are draw costs with one readback per batch of twelve. They exclude simulation and display waits.

Keep the original raster origin for angled rail pieces. Cropping before they rotate altered edge pixels. Measure the occupied area once, test the light radius against that rectangle and crop the completed image when reusing its pixels. Only static scenery receives a cached brightness pass.

Source and native art remain unchanged. The runtime comparison matched 72 frames. Independent scene review passed at all three zooms. Sixty additional samples matched across Momentum, Clockwork, Freight and Warden, including normal route completion checks.

## Graybox decision

Open `?overload=1` for the experiment. It borrows the Nursery slot for a session and leaves the player's saved chapter alone. Normal play retains the Nursery. The third graybox uses the ordinary 1×, 1.5× and 2× camera throughout. The grid, color blocks, language and trajectory are diagnostic aids.

### Second graybox

The first cut put each form behind an identity test and repeated a single shot. It failed the cooperation and progression checks. The older 2250 and 2850 stills are historical evidence of that cut.

The revised route uses one geometric lookup for every actor. Green regions use the garden cast. Black regions use the observatory cast. Each actor's center crosses the same edges, including when the projection itself moves. A clear path runs underneath the lower strip. Existing jumps, grip, shield, arrow, ship thrust and saucer steering supply the actions.

1. [Feed](../reviews/headland/overload-750.png). The raised shield gives enough height to land on the brake. Occupying it lowers the ladder at the bow line. Severing the sling drops a sample round and starts the demonstration.
2. [Catch](../reviews/headland/overload-3600.png). A hard landing strikes the tread. The saucer moves the lens while the Prince holds the drain. The first load changes the receiver height and invalidates the old trajectory. Releasing the grip early loses the load.
3. [Launch](../reviews/headland/overload-5900.png). The dock releases the return ladder automatically and extends the well to the flight strip. Fly up the former shot path and leave it as the Prince.
4. [Stop](../reviews/headland/overload-6900.png). Hang on the high brake to wind the same lift. At the stop, the left end of the platform is outside the garden. Deploy the shield there. Jump as Dizzy, cross back into ordinary air and fire from the shield. [The final lift](../reviews/headland/phone-overload-7600.png) carries the stack. Releasing the brake before docking recalls the lift.

### Gameplay review

Independent first reading identified the counterweight, lens, hanging drain and top brake. The reviewer reproduced a critical shortcut by flying to the top directly and jumping down onto the first brake. The original ladder release was also invisible. The projection now stops above the flight strip until docking. The ladder unrolls from a visible reel. A guide marks the upper firing height and chevrons mark the new flight path.

- Diagram and prediction. The brake pays out a ladder, the sling drops onto the tread, and the preview changes through the field. Test discovery again without graybox labels before production.
- Dependency and cooperation. Omitting each actor, shot, thrust, catch or lift prevents completion in regression replays. The upper grip, transformation jump and restored bow provide a second simultaneous combination. A skilled shot in midair is legitimate.
- Exploration and recall. Return through the same apparatus at four elevations. The stunt is using the lens vertically after using it horizontally, then jumping out of a transformation to regain a weapon.
- Recovery. Check the solo early launch, walking onto the spring, spilling a catch, repeating an obsolete aim, releasing the upper brake, missing the ride and firing too low. No claim of exhaustive path coverage.

Independent verdict after the second pass **accepted for graybox testing**. The brake and lens labels were moved clear of the actor and phone controls. Browser replays use the control mapper on desktop and a touch viewport. They do not assess physical thumb reach. This remains a prototype. The return feed, energy source, projectile interactions, cargo and full layered artwork still need a production pass.

### Third graybox · the foundry

The second layout failed the scale and traversal review. Keep the old shots above as a record of that iteration. The current 5100 × 1900 layout wraps two traversals around the same hoist.

- Leaving the brake exposes the blocked return line. Follow it east, time the [kiln jumps](../reviews/headland/1x-overload-kilns.png), and descend into the [jammed pit](../reviews/headland/phone-overload-pit.png). A clean bow shot from the landing can bypass the last jet. The load starts the released return lift. Walking back across the grate now takes you over the recovery deck.
- Hold the catch, move the projection, tumble and aim again. Ride the same machinery upward and cut the tie [from the shield](../reviews/headland/phone-overload-upper.png). The inset shows a remote change and its direction.
- Position the shield before sending the [freight car](../reviews/headland/2x-overload-ride.png). Either terminal can recall it. The [cam crossing](../reviews/headland/phone-overload-cam.png) has a moving takeoff, separate steam timing and a landing tread that deploys the reunion ladder.
- Misses have climbable return paths. Death retries restore the released grate, west tram or east tram once earned. Restart clears all progress.

Independent first reading identified the return jam, catch, shared ride and cam. The phone review caught stale action labels and obscured grip and marker positions. The second reading passed diagnostic play. Moved the jam label and reunion pad away from the picker after that reading. Scene verdict applies to graybox testing only. No new sprite art or production approval. Recheck discovery without guide text before commissioning art.

The simulation replays at 60, 120 and 240 Hz. The browser harness runs the inputs through the game bindings and samples settled views. Use --zoom=1 or --zoom=2 for additional scales. It does not test finger input or camera interpolation on hardware.

## Cooling glass

The regulator and generator share the 11 × 20 pixel window in cell 5 of the works atlas. The brass frame stays in place during filling. A separate opaque layer replaces the baked liquid, including its bubbles. Keep the row mask aligned with the bevel if the art changes.

Native source and processed layer pass. The existing atlas is unchanged and the liquid draws at one native pixel per texel. Runtime pass at 1×, 2× and mobile 1.5×. The browser check found 205 moving pixels within the glass and zero outside over 36 phases at five fill levels. Both completion routes passed. Independent whole-scene review passed both rooms. The surface reads against the dark upper glass, with the pipe and footing seated. At the mobile regulator camera sample the HUD masks part of the exit, leaving the glass visible.

## Reproduction

Run `npm test`, `npm run build`, then `npm run release:check`. With Chrome and Playwright available, run these from the repository root.

```sh
node tests/browser/headland.mjs
node tests/browser/headland.mjs water lode --glass
node tests/browser/headland.mjs water lode --glass --mobile
node tests/browser/headland.mjs --mobile water momentum clockwork freight warden orbit
node tests/browser/headland.mjs --motion --mobile alehall sewer water momentum clockwork freight warden orbit
node tests/browser/relief-routes.mjs momentum warden orbit lode freight clockwork
node tests/browser/overload.mjs
node tests/browser/overload.mjs --mobile
```

The crossing harness replays ordinary inputs. Water uses the end state from its dedicated simulation route. Captures in output/headland are temporary. Copy approved evidence and refresh its receipt only after a new visual review.
