# The Fall & The Chase • chapters 1–6

Baseline b178d7f. Ran `node tests/browser/scene-sweep.mjs base 1 6`. The review covered 40 checkpoints at each of 1×, 2× and touch 1.5× using imagegen90. Evidence lives in `output/sweep/base/<chapter>/<zoom>x-<seconds>.png` with the stage and state time in each matching JSON. Zero image source rectangle overruns. These are replay checkpoints with a frozen animation loop, so dialogue still shows its first letter and the sweep alone cannot approve motion or production HUD behavior.

| Room and stable ID | Independent reading and priority | Evidence and recommendation |
|---|---|---|
| 1 • Familiar Hearth (11) | **P1** A man raises empty hands under the speech panel. The serving gesture and its cargo disappear at the decisive moment. The regulars and the crew otherwise read at compatible adult scale. | 2x-6 and 1.5x-6, also 2x-40 and 2x-exit. Lift the speech panel when the raised shield is near the speaker. Keep its horizontal pointer on the speaker. |
| 2 • Last Lamplighter (10) | **P2** Three yellow marks in otherwise opaque fog look like a collectible. The lit valve, tunnel and cone read well. | All scales at 18. These are inactive health marks after the darkness pass. Referred to shared feedback owner for illumination check. Preserve active locator. |
| 3 • Drowned Regulator (4) | Bell and air supply, submerged machinery and waterline read clearly. A ladder leads upward to an exit partly masked by the top bar at high zoom. | 2x-30 and 2x-48, then 2x-72 and 1.5x-exit. Preserve room layers. Referred framing to integration. |
| 4 • Momentum Works (2) | **P2** Rider and flywheel travel together but the rim clears the sloping steel track by a thin visible gap. The short ladder at 34 is still extending as designed. | 1.5x-30 and 2x-30. Re-register the rail against the actual rim and the broad rail strip. 1.5x-exit also puts the portal behind crew cards. |
| 5 • Inside the Clockwork (3) | **P2** The upper half is visibly held by a chain. After release a small fleck hangs below and to the right of the cut. | 2x-24 before, 1x-42 after. In clockwork69/machine.png the cut link ends on row 160, row 161 is transparent and the falling fragment starts at 162. Current split at 164 strands its first two rows. |
| 6 • Ember Freight (7) | The first cracked obstruction lies in front of the fan. The moving freight deck, supports, riders and second fan read coherently. The roof exit is hidden under portrait cards on phone. | 1x-1, 2x-30, 2x-60 and 1.5x-exit. Preserve room layers and retest shared HUD. |

## Retest

No new or replacement art. Native source verdict unchanged. Materials, pixel density and sprite proportions are preserved. The build owner supplied the candidate for `output/sweep/repaired`. Of 120 receipts, 119 match baseline camera bounds and zoom exactly. Chapter 2 touch arrival differs by 42 world units vertically and is excluded from matched comparisons. All 120 candidates resolved imagegen90 (Erik 173, Baleog and Olaf 168), with no source extent errors. Extra adjacent frames are in `output/sweep/early-contact`, same naming.

* **1 accepted at sampled states.** The panel clears the shield, selection pointer and cargo in 1×, 2× and touch at 6. Extra samples at 5.8, 6.2 and 6.5 show the delivery. The tail keeps its horizontal speaker alignment.
* **2 accepted at the valve.** At 18 the yellow marks disappear from the black region without losing the active marker or changing the lamp cone.
* **3 and 6 accepted for shared overlay changes.** The receding HUD allows sight of the gate and waiting party at the phone departure checkpoints. Likewise for 4. Faint labels remain over the world.
* **4 accepted for running contact.** At 30 the 64×64 flywheel’s broad rim ends at row 58, one pixel inside the nominal radius. The 16×16 rail strip starts broadly at row 5. Centre the strip two native pixels below the curve. The rider remains on the crown at 29.8, 30 and 30.2. No collision edits.
* **5 accepted for the chain.** Adjacent 24.16, 24.3, 24.7 and 25 frames show separation and landing. The 96×104 machine cell separates at local row 58 and the fragment lands at shelf y=650. The two stray rows now leave with it. At 42 the fixed piece ends cleanly.

Gardens reviewer separately accepted the 1/2x-6, 4/1.5x-30 and 5/1x-42 scenes. An additional grounding check at 4/2x-30.2 and 5/1x-1 exposed gaps between rail undersides and support posts. Both sets of posts now extend behind the rail centreline. Regression tests check the twelve joins, the two curved tracks, chain and serving clearance in `tests/unit/early-room-contacts.test.js`.

Final post retest used the source server in `output/sweep/early-posts` at all three scales, with 4 at 26, 30 and 30.2 seconds and 5 at 1 and 42 seconds. Runtime accepted for the sampled joins. In 4/2x-30.2 the paired uprights now meet the rail on the right. In 5/1x-1 the first post reaches the curving rail as it leaves the deck. No source rectangle overruns across 15 captures. The 105 pub, momentum, clockwork and contact tests passed. The final post pass awaits independent review and release build verification.
