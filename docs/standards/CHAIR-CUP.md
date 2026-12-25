# The Fourth Chair — the crooked handle

Knut wants the time to finish one cup. The player still needs the brake, the timed shot, the spark bypass and the second opening. Interruptions slow his work. He drops the unfinished cup when his connection breaks. At home Astrid serves four, and Knut chooses to drink from a different, crooked cup.

## Visual checks

* **Source gate — pass.** The existing seated Knut in `assets/chair/crew.png` occupies a 26 × 22 native crop. His open hand is 7 × 6. The 15 × 19 barrel and 8 × 13 ear come from the workbench in that sheet. The straight stave course can extend by four or seven rows. The pewter version retains the original shading steps. The tavern cup in `assets/alehall135/cup-native.png` stays 8 × 8, with a 16 × 8 working canvas for the turned ear. The palm, cup base and counter are the anchors. No generated replacements. Compare those sources with the native crew and cup inspection in `output/knut-art.png`.
* **Runtime gate — pass.** Rejected an earlier grip that left air between the raised rim and Knut's beard. Moved the hand and cup together, cached the turned handle on the native grid and moved the contact sound to the return to the table. The same simulation drives the 58 × 40 close view and the glass chamber. A release tracking correction keeps Knut and the broken handle in shot. All crew texture draws passed the nearest-neighbour and native crop checks.
* **Composition.** The first independent read flagged Erik's head under the 2× detail and speech over the brake operator on touch. The detail now checks hero bounds. The short line fits between the inset and the brake. The ending holds one composition through the turn and drink, then cuts back to the village before Knut speaks.

## Replay evidence

Run `npm run build` and `node tests/browser/chair.mjs Z` for each zoom. Compare `output/before-cup/1.5/` (738037f) to `output/chair/Z/` at `printing`, `release`, `served` and `inspect`. Check `archer`, `arc`, `rest`, `pause`, `drink`, `lowerCup` and `tomorrow` with their adjacent review receipts. Local evidence uses imagegen90 with the vikings173 Erik and vikings168 Baleog and Olaf native sheets.

| Zoom | Screen | Fight view | Cup close-up |
|---|---|---|---|
| 1× | 1280 × 720 | 1404 × 790 | 312 × 176 |
| 1.5× touch | 844 × 390 | 1140 × 527 | 380 × 176 |
| 2× | 1280 × 720 | 702 × 395 | 312 × 176 |

The ending uses the same authored framing at either desktop zoom. The browser route checks the handle facing both ways, rim position, hold, set-down and restart. The unit replay checks work before the first hit, slower work under pressure, stand-down and both contact cues.

**Independent scene verdicts — both accepted after correction.** The reviewer confirmed that the revised rescue view keeps Erik, the timing target, the arc and the handoff readable at all three scales. At the tavern, the inspection, turn, drink and four cups on the table read without dialogue. The same reviewer accepted source, runtime and aesthetic quality. The separate real-time touch replay reached the ending and recorded hallCups followed by cupLand.
