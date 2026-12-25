# The Fall & The Chase sound inventory

This audit compares the simulation and its sound observers at `538f1d9`. “Covered” means a source event or a synthesized cue existed there. It says nothing about the quality of a recording or the balance of the final mix. The recommendations below are ordered by gameplay impact. They are not a list of shipped samples.

The [campaign order](../../src/campaigns/machines/cycle-order.js) selects 19 rooms in the [cycle simulation](../../src/campaigns/machines/cycle-campaign.js). IDs in the table are stable save IDs. Rooms 1 and 6 belong to another campaign.

## Current implementation

Use [fall-sfx.js](../../src/audio/fall-sfx.js) for the current cue-to-sample map, gain and playback rate. Several actions deliberately share a recording from `assets/audio/fall-sfx/foley.wav`. For instance, a successful crane clamp and a shield block both use the same metal contact. See [fall-music.js](../../src/audio/fall-music.js) for the music levels and warning priorities.

The [shared observer](../../src/audio/audio-events.js) now covers ladder travel, changes of form, low air, air pockets, timed steam and laser hazards, and gate stops. It also tracks winding, press and carriage motion, the orchard bell and the Cathedral receiver. The Echo idle bash and repeated furnace and gate triggers are addressed. In the 150-tick Cathedral stress case below the observer now emits one impact, one forge, one gate stop and one unlock.

Three room observers have more specific coverage than the baseline table below.

* [Pub](../../src/levels/pub/audio.js) distinguishes the throw, block and landing from serving drinks. The back-room cup machine can land another cup independently.
* [Freight](../../src/levels/freight/audio.js) warns on entry to aim and starts the shutter motor as the shutter leaves its stop. Power confirms completion.
* [Orbit](../../src/levels/orbit/audio.js) distinguishes a missed grab, clamp, release, dock and debris block. The old warning watched a phase the simulation never entered. The new warning requires active debris moving toward a living traveller within 110 world units, outside the 42-unit collision radius. It rearms after clearance at 150 units.

[Room audio tests](../../tests/unit/fall-room-audio.test.js) check those transitions together with the shared observer where both sources could sound.

## First fixes

* **P0** protects warnings, input feedback, successful contact and puzzle outcomes. Fix repeated or misleading events before assigning heavier samples.
* **P1** gives distinct sounds to frequently reused actions and materials. A shared take is fine where the physical source is the same.
* **P2** adds variety or atmosphere. Skip these when they compete with a warning, a remote consequence or a quiet story beat.

I primed a fresh `createSoundEvents()` observer per room and stepped `createState(id, 'cycle')` 150 times at 1/120 s with empty input. All three Echo rooms emitted **150 bash events each while idle**. The obsolete stairs comparison treated two missing values as unequal after rounding. In a separate stress case, setting Cathedral `heat = .001` and `cut = 1` after priming added **142 forge** and **97 explosion** events during the same interval. These are counts before throttling, not audible voice counts. Use the actual start of heating and the physical gate stops. A changing fraction is not a series of impacts.

Two other high-impact errors were visible in the source. The `arrow` and `shoot` keys lacked recipes and fell through to a UI click. Generic projectiles could also emit a lever click for an enemy bolt. Late form changes triggered both `reflect` and `portal`. Keep a single cue for each physical event.

## Shared actions

| Category | Baseline coverage | P0 or P1 work | P2 options |
| --- | --- | --- | --- |
| Locomotion | `step` on moving grounded heroes, magnetic steps in Orbit and Lode, `jump` on takeoff and `land` on a fast descent | P0 short boot, push-off and weighted landing. P1 rung contact from actual vertical travel while climbing. Keep an idle climber silent. | Wood, stone and iron alternates, shield passenger landing |
| Weapons | `sword` and `bash` at action start, `bow` on arrow spawn, `impact` on some collisions | P0 separate weapon movement from a confirmed hit. A miss gets only the swing or release. Use a distinct projectile report for hostile fire. | Dry stone fracture, wood embed and metal ricochet |
| Shield | `shieldRaise`, `shieldLower`, `shieldHit`, `reflect` from pose, projectile proximity or room events | P0 metal block at confirmed contact. P1 separate overhead movement, held front guard and a successful rebound. Avoid inferring a block from a nearby dead arrow alone. | Air resistance when gliding, load creak under weight |
| Health and inventory | `hurt`, `death`, `heal`, `pickup`, partial `wrong` from feedback text | P0 short damage and unmistakable failure, once even if HP loss and failure coincide. P1 distinguish collecting, consuming, handing over and rejected use. | Bag rustle, item-specific key or glass detail |
| Machinery | `chain`, `lever`, `lift`, `cart`, `impact`, `bell`, `unlock`, `pump`, `pour`, `forge`, `plunger` | P0 release, hard stop and real power change. P1 quiet motion tied to displacement and a second cue where a remote mechanism actually engages. | Weight, speed and distance variants |
| Field and travel | `portal` on form change, long position jumps and some departures. `lens`, `arrival`, water, wood and ambience also mark transitions | P1 short reversible change of form, distinct from full departure. Keep a new room snapshot silent. Separate the end of travel from the first controllable step. | Directional field texture, individual transformed moves |
| Interface | `click`, `switch`, `start`, partial `wrong` and world cues on win or loss | P1 quiet selection tick with identity by pitch. Confirm start, retry and actual selection once. Avoid a second confirm on reset. | Pause, resume and focus ticks where useful |
| Atmosphere | Generic `ambient` pulse except the pub, plus local pub and sewer sources | P1 preserve low-level localized sources and leave gaps. Keep movement, warnings and dialogue in front. | Distant, sparse workshop, draft, greenhouse and sky details |

## Room-by-room checklist

The owner is the folder under `src/levels/` unless indicated otherwise. Use its `campaign.js` for the action and `audio.js` where present for the event. Shared changes live in [audio-events.js](../../src/audio/audio-events.js). The [reveal rules](../../src/campaigns/machines/cycle-reveals.js) identify physical destinations for remote consequences.

| ID and room | Covered at baseline | Missing or weak feedback | Optional detail (P2) |
| --- | --- | --- | --- |
| 11 The Familiar Hearth · pub | Sledge push and park, door, pour, cups, target, rope, globe, floor strain and collapse, hearth | P1 split cup throw, block, ceramic landing and serving. Give the collapsing floor space before the sewer impact. | Loose cask hoops and mug variation |
| 10 The Last Lamplighter · sewer | Entry, landing, drips, outlet, ignition, valve, steam, hatch and gate motion, lurker warning and crawl, globe | P0 preserve the claw warning through the correct wall attenuation. P1 separate stopped hatch from completed travel. | Damp steps and nearby splashes |
| 4 The Drowned Regulator · water | Intake valve, compressor motion, winding, chain cut and drain start | P0 low air threshold and recovery. P1 surface entry, bell refuge, valve stop and intake shutoff. Read `underwater`, `air` and `inAirPocket` from [water.js](../../src/core/water.js). | Muffled submerged impacts and sparse bubbles |
| 2 The Momentum Works · momentum | Push, rolling wheel, guide and catch, return, recovery, tile onset, bumper, fire and power | P0 give `laserPhase(clock)` charge and live distinct cues at x2160 while `highReached && !safety`. P1 tile fall and lift dock. | Rolling pitch by speed |
| 3 Inside the Clockwork · clockwork | Chain cut, half drop and push, coupling, wheel motion, launch, return, dock, latch and pin | P0 warn before live steam at x2140 while docked and unlatched. P1 winding ratchet and stop at `catchWound`. Separate the reopening catch from a successful join. | Counterweight travel and spring strain |
| 7 The Ember Freight · freight | Vent, cell install, exhaust, ladder cuts, trolley, inspector aim, firing, damage and wreck | P0 separate inspector aim from the vent pump. P1 masonry break, cell drop, purge and shutter stops. | Cinders and rail joints |
| 5 The Fourfold Warden · warden | Dedicated charge, laser, foot drop, stomp, brace, shield intercept, plunger, shutdown and cargo lift | P0 retain the charge lead, distinguish blocked from unblocked impact and cancel an aborted warning. P1 give shutdown a mechanical tail. | Cooling metal |
| 8 Scrap Orbit · orbit | Shoe toggle, magnetic contact, switch order, reset, release, plate movement, rope, panel and crane | P0 restore the dormant debris alert. P1 distinguish failed pickup, release and clamp. | Tension on loaded crane |
| 9 The Lode Engine · lode | Magnetic boots, recovery, brake cable, bridge and lift motor, bank latch, blocks | P0 resolve `shoot` and the generic bolt fallback once. P1 distinguish bridge travel, banked ballast and cabin stops. | Steel runner scrape |
| 0 The Cycle of Depths · campaigns/machines | Restraint, brake, damper, selector, carrier movement and power | P1 fan spin-up, air when both controls are open, carrier dock and actual branch engagement after the queued selector. | Rail rumble under load |
| 13 The Clockwork Orchard · orchard | Dig stages, pump, bell acquisition and change, wind, cut and power | P0 stop gate spam including the partial catch. P1 separate bell hanging from ringing and signal wind expiry. | Scoop splash and wheel paddles |
| 12 The Pattern Nursery · nursery | Brick placement uses land, load uses pickup, haul uses chain, cart, cut and opening | P1 pedal and press endpoints, roll start, carriage descent and weight impact. Reserve land for feet. | Brick stack variations |
| 14 The Drowned Kingdom · echo/kingdom.js | Hook and coupling, drainage, power | P0 silence idle bash and continuous gate explosions. P1 paddle spin, ferry braking, sluice load, clay breach and current return. | Water lap against hull |
| 15 The Hanging Gardens · echo/gardens.js | Ring latch, basket lift, flower and power | P0 silence idle bash and gate spam. P1 ledge catch, rewind, umbrella deployment and landing stop. | Petal gusts |
| 16 The Iron Cathedral · echo/campaign.js | Charge, projectile request, heating, bash, power | P0 silence idle bash, repeated forge and gate events. Sound charge readiness once and distinguish a weak shot from ignition. P1 rope sever, receiver stop and stone fracture. | Hot rock settling |
| 17 The Weight of Nothing · observatory | Seat, release, break, shot request, assembly and strike | P0 resolve projectile cue and gate spam. P1 thrust tied to propulsion, rock fracture and a single plunger strike. | Soft attitude jets |
| 18 The Unfinished Kingdom · suncrane | Cart increments, winch, obstruction, tether cut, pickup, impact, power and gate cue | P0 remove gate spam. P1 distinguish cage strain from collision, catch and transfer at the dock. | Wingbeats at the cage |
| 19 One More Thing · nightshift | Lift, controls, rupture, circuit, reflection and plate events | P0 remove shutter spam. P1 signal fuse start, arc launch and reconnect separately from wall break and gate motion. | Current texture during travel |
| 20 The Fourth Chair · chair | Rise, hoist, orb contact, repair, release, bypass, lift and scripted homecoming | P0 distinguish incoming volley, deflection and successful break. Keep the coda clear of extra victory or portal cues. P1 give the chair settling and the offered hand separate quiet beats. | Cup detail at the toast |

## Mix and verification

* In [game.js](../../src/app/game.js), combine room and shared events once per simulation update. Keep location, attenuation, pitch and source ID through [event-options.js](../../src/audio/event-options.js). The sewer already accounts for walls. Do not overwrite its gain. Reset state on restart and respect mute, tab visibility and audio unlock.
* Reduce the music briefly for nearby threats. Prioritize the sewer lurker warning, inspector aim, debris, Momentum laser charge (0.6 s), Clockwork steam charge (0.8 s), and Warden track and lock (0.85 + 0.7 s) through fire. Also protect the unbraced Warden drop at 4.5–5.2 s in its 6.5 s cycle. Release smoothly when danger stops. Ordinary footsteps should never pump the whole mix.
* In the pub, use the visible [dialogue layout](../../src/levels/pub/dialogue.js) and the inspect, crack and fall sequence. Let the floor noise carry the cut. Keep the legacy lyre clear of an overlapping score.
* In [The Fourth Chair](../../src/levels/chair/render.js), leave space for welcome, rise, the 2.35 s after a break, the greeting at rest, walk and the dawn exchange at 6.7–12.5 s. Follow [script age](../../src/levels/chair/campaign.js) through holds at 18 and 23.96 s. Avoid restarting cues while the player waits. Protect the crossing at 24, distant song at 32.5, cups at 40.65 and home song at 41 through the end at 46. Keep one musical layer audible at a time.
* Recheck the idle probe, a held action, an interrupted action, one successful hit, an offscreen activation, a return stroke and a restart. Review the relevant unit tests under `tests/unit/` for audio events, transition audio, Orbit, sewer and Warden. Listen during real play with music on and off. An event log cannot establish mix quality.

## P2 implementation in The Fall & The Chase

The shared observer in src/audio/details.js tracks passenger contact, gliding, slots, materials, field direction and sparse ambience. It calls water-details.js, machine-details.js and late-details.js with per-run history. Existing event and material handlers retain step alternation, form actions and spark travel. Pause, resume and keyboard focus belong to the interface.

These accents reuse the Foley bank with changes in timing, pitch, gain, filtering and placement. They do not require a second download. The shield draft and intake have private crossfaded loops. A warning suppresses new accents for a second while observers keep tracking motion. Test by returning to a room, stopping mid-action and crossing a threshold in both directions.

Olaf can float without submerging his head. Listen for entry at first buoyant contact, a settling lap, wake with travel, wood against the pontoon and changes in pressure as he shelters the intake. In the sewer the splash follows the reflected stream. Submerged hits are filtered independently of air warnings.
