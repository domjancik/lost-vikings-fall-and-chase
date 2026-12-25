# Fourth Chair shot review

The two roaming makers close over the retaining pin and part again. A maker catches the arrow at the glass, draws it to its core and sends the charge back out through the left port. The shell and brass fittings stay intact throughout. The gallery has a clear line below the brake. Read the opening from the pair moving apart, with hints off.

Use the existing 41 × 29 native hovering maker, copper socket and common bolt art. Draw the bodies at 82 × 58 world units. Use one motion model for the flight, collision and directional inset. Review the baseline at 35f3289. No new planes or resampled art.

1. Capture both extremes and crossing, a bad release, charge, return, parry, successful shot, repair, cut, timeout and rescue. The inset should preserve the trajectory and show both blockers and pin.
2. Sweep release times over the full cycle at both ends of the gallery. Require a continuous forgiving window and a real blocked interval. Check that a player shooting as the orbs part clears both. Require multiple chances during one power cut.
3. Force a bad shot. Prove a return can hit, be dodged or parried and leaves the shield and brake rules intact. No unavoidable damage after release. Check held fire, no brake, interrupted repair, repeated cut and no stale hazards.
4. Replay the whole room at 30/60/120 Hz and in browser at 1×, 2× and 1.5× emulated touch. Independent reviewers read the playfield without instructions and check motion separately. Reject a readable still if the timing fails in motion.

## Results

- The first pass exposed a tiny pink return bolt and a compass stud touching the bullseye. The revised inset shows the whole approach and projectile. The return has a hot trail and a flash on parry.
- The blind reader identified the brake, countershot, sword response and opening. The independent motion review found an immediate repeat cut snapped the claw across the chamber. The new approach preserves the last contact and tests displacement on every tick. Repeated hits hold a charging maker in the lane without postponing its bolt.
- Source and runtime pass. The 41 × 29 crop in `assets/chair/orbs.png` stays at native density. The glass rim stays visible over the shared arrow and bolt. Check the eight lit rim pixels in the browser replay at contact, capture, peak charge and reversal. Only the projectile changes form. Disconnecting Knut suppresses a pending shot and parks the whole maker.
- The 336 simulated releases sampled 84 instants at each of four positions. Each gave 1.4 seconds clear per 2.8 seconds at 30 samples per second. The best release shifts earlier with distance. Eight seconds of power interruption permits two full cycles plus margin. Repeated firing into a closed lane deals damage. Moving off the gallery or swinging toward the bolt prevents it.
- The six gameplay checks retain the earlier physical dependencies, with timed archery now required during the cut. The two orbs physically intercept the arrow, visibly part, and return a charged bolt. The brake, overhead crossing and reunion remain unchanged. See FOURTH-CHAIR.md for the failure and recovery routes.
- Run node --test tests/unit/chair*.test.js, then npm run build and node tests/browser/chair.mjs with 1, 1.5 and 2 separately. These are deterministic control replays and emulated touch, not human reaction-time or physical device measurements.

## Shot reversal review

Compare `output/before-return/Z/remake.png` at d79ec1c with `output/chair/Z/charged.png`. Follow `blocked`, `catch`, `charged`, `reversing`, `returned`, `reply` and `parry`. Capture receipts use imagegen90 with vikings173 Erik and vikings168 Baleog and Olaf. The views at 1×, 1.5× touch and 2× measure 1404 × 790, 1140 × 527 and 702 × 395 respectively.

The arrow enters at the measured contact point, reaches the core after 0.24 seconds and leaves as one live bolt at 0.68 seconds. All three browser replays passed the rim, parry, rescue, homecoming and restart checks. A two-value per-channel allowance covers dithering from the additive light. The unit replay also checks the launch position and speed.

Independent scene verdict — accepted. The reviewer saw one continuous glass body and could follow the pale arrow, red core, returning trail and parry at all scales. The directional inset kept the interception visible where the touch picker crossed the main view.
