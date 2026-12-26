# Headland crossings and Pattern Overload

The [route](../FALL-AND-CHASE-ROUTE.md) is the larger design. This pass keeps the floor collapse and the drain, goes straight into the next room on physical crossings, and reserves the first portal for the Lode Engine. Chapter 10 is the Orchard. A dedicated save for the parked Cycle of Depths resumes at the Orchard. Machine Rooms still has the old room by ID.

## Campaign handoffs

| Crossing | Evidence to follow in play |
| --- | --- |
| Hall to drain | The existing breach, globe and tumbling party. |
| Drain to bay | The current carries the party through the outfall into the flooded bay with no score card. |
| Regulator to Works | Cranking the drain fills the blue sight glass by the masonry stair. The casing and stair reappear at the head of the climb. |
| Works to Clockwork | A suspended upper rim moves on the line over the gear doors. The next machine needs a matching split rim. |
| Clockwork to Freight | A maker clings under the travelling car. The crew ride through the drum doorway into the depot. |
| Freight to Warden | A maker runs ahead after the roof shutter opens. The exposed lamp truss keeps the sky visible. |
| Warden to Orbit | The maker slips into the machinery while the large service passage needs the defeated guard. More makers wait beyond the wall. |
| Orbit to Engine | Sorted material and the chained gear doorway lead to the generator. The blue jacket and pump return beside the stator. |
| Engine to Orchard | The live opening shows an apple rolling uphill. A gathering step separates actors standing on the same pixel. |

The cooling connection is visual. Reloading a later chapter directly remains supported. There is no persistent fluid simulation, new valve prerequisite, continuous exterior map or skyline rebuild. The two sides use separate cameras with a brief full-scene cover. The gate bar and lift sill move independently of the fixed lintel.

## Art decision

ImageGen prompts, the rejected first pass and the selected raw sheet are in [concepts](../../assets/concepts/headland/). Run `node tools/art/headland.mjs` for native extraction. Each cell has 80 × 80 logical pixels. Rebuild before baking relief with `node tools/art/night-relief.mjs momentum clockwork freight warden orbit lode` and build once more afterwards. Never run the build concurrently with the baker, which reads dist.

- Source gate **accepted** after the second sheet. Minor metal grain remains. The first treatment had excess texture at the target size.
- Native and aesthetic gates **accepted**. The top margin of the second row was contaminated by the first. The extraction now drops that stray row and removes the inner black matte on the open bridge. The unused extra winch and ball obscured ladders and were removed from play.
- Runtime gate **accepted**. The [receipt](../../config/art-reviews/assets/headland/works.png.json) records native crops, camera geometry and hashes. See [mobile stair](../reviews/headland/water-1.5-out.png), [split rim](../reviews/headland/momentum-race-2.png), [under the car](../reviews/headland/clockwork-race-2.png) and [sorting field](../reviews/headland/sorting-1.png).
- Whole scenes **accepted** after independent rechecks by relief_rooms_review. Move the rack clear of the ladder and both entry crowns, retain open sky under the truss, separate the two pump lines, and check the [three actors at Lode](../reviews/headland/lode-2-out.png). The reviewer assessed stills. Automation checks sequencing separately.

## Graybox decision

Open `?overload=1` for the experiment. It borrows the Nursery slot for a session and leaves the player's saved chapter alone. Normal play retains the Nursery. The overview shows the whole mechanism. 2× returns to a close camera. The grid, color blocks, language and trajectory are diagnostic aids.

Erik approaches the right handle as the Prince and jumps to hang. Olaf moves the lens using the saucer. Baleog tumbles on the sprung tread as Dizzy. The trajectory preview and the shot use the same gravity integrator. A hard landing fires the striker. A stroll cannot fire it. The first retained shot lowers the mouth, so the second needs a different aim. Early release spills the load. The top pawl holds even after the drain opens. Use the release at the left edge of the raised deck, drop the ladder and regroup on the dock.

**Pass for mechanical prototyping only.** The cyan flight section and miss marker were added after independent critique. The test route deliberately fires twice on the same line, drains the first load in the reset case, then changes aim. Omitting any one role from the recorded solution leaves the lift unlocked. This is a regression check, not an exhaustive proof. Before campaign replacement, test discovery without diagnostic labels, visible return feed and water drive, passenger cargo, transformed fields and full layered art.

## Reproduction

Run `npm test`, `npm run build`, then `npm run release:check`. With Chrome and Playwright available, run these from the repository root.

```sh
node tests/browser/headland.mjs
node tests/browser/headland.mjs --mobile water momentum clockwork freight warden orbit
node tests/browser/headland.mjs --motion --mobile alehall sewer water momentum clockwork freight warden orbit
node tests/browser/relief-routes.mjs momentum warden orbit lode freight clockwork
node tests/browser/overload.mjs
```

The crossing harness replays ordinary inputs. Water uses the end state from its dedicated simulation route. Captures in output/headland are temporary. Copy approved evidence and refresh its receipt only after a new visual review.
