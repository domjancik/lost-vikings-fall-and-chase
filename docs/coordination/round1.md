# Ember Freight · pressure cell

The first repairer interferes with equipment already guarding the freight line. The draft naturally leaves Baleog high on Olaf's shield. Keep that height for an arrow through the glass worker. A shot from the gallery passes beneath it. The worker retreats upward on impact.

If it stays, destroying the inspector ejects the pressure cell. The worker flies to the wreck, prints from floor to head and uses the same cell to restart the inspector. Retrieve the cell before it finishes or shoot again. The first rebuild draws attention to the cell, the next suggests the high shot. The crew can recover without restarting. Fast retrieval is an intentional alternative to the team shot.

## Review

- Gameplay verdict passed for the high and low lanes, a missed high shot followed by a complete rebuild, a second kill with exactly one cell, and the complete route. The same swept arrow collision applies to the two repairers in Lode Engine.
- Source and processed artwork accepted for reuse. The glass worker is the existing articulated maker at radius 11 native pixels. The 48×64 inspector stays at its native scale on the existing floor. No replacement bitmaps. The printable edge divides wreck from standing frame at the foot pivot.
- Runtime and scene verdict passed for the high shot setup in output/sweep/final/6 at 11 seconds. At 1×, 2× and mobile 1.5× the worker and passenger share the firing lane. Independent reading confirmed the shield contact, and noted a brief overlap as the shield comes down. The repairer was moved in from beyond the 2× camera before approval.

## Gallery repair revision

The original first approach showed an isolated worker while its only target was across the gap. A wreck now sits at x966 on the 640 gallery before the crew arrives. Reaching the gallery starts a four-second repair. A high arrow interrupts it. Waiting lets the inspector wake, aim and shoot. One low shot can still clear the new threat. The worker then follows the original cell carrier. Only that carrier supplies the receiver, so the crew cannot duplicate cells.

Source and processed art accepted for reuse at unchanged native dimensions. Independent runtime and scene review passed for the new gunner, tether and firing lane. Landscape touch exposed a picker overlap on departure, so the moving worker now participates in HUD clearance.

Replay with `node tests/browser/scene-sweep.mjs gallery 6 6 1,2,1.5 repair`. This branches from the 11-second checkpoint with no player input to show the missed shot. The unit recovery test lowers the shield, defeats the awakened inspector, crosses the low firing lane and exercises a full pressure-cell rebuild. The normal completion route interrupts the first repair.
