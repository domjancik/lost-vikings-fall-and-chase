# One-handed climb and quiet breathing

Olaf faces the ladder. His left hand carries the shield, leaving his right hand at native x=47 to climb. The rung phase comes from the snapped height. The 26 looping contacts and five top-edge poses occupy slots 32–62 of the 80×80 sheet. Each native pixel spans two world units. The ordinary climb retains its 168 artwork.

Run `node tools/art/vikings/guide170.mjs` to rebuild the motion guide. The 5× guide uses the previous climb for scale. ImageGen produced the complete poses in raw.png from guide.png and prompt.txt. Run `node tools/art/vikings/extract170.mjs` for the game atlas and sample offsets. Each raised pose is sampled from one full cell. No shoulder braces or runtime shield overlays.

Run `node tools/art/vikings/rest170.mjs` to cache the original complete 168 idle drawings at rest and at one native pixel of inhale. The nearest-neighbor display transform places rounding at boot height. It preserves the original eyes, beard, helmet and weapons. An earlier test lifted the shield by one pixel. The overhead stance now holds the original platform pose across all four timing phases.

## Review

Independent art and motion reviewers accepted source, aesthetics and runtime for the final hashes. The right hand approaches the rim at the highest reach. The left stays against the rim throughout. The boot and hand traces hold on stop and reverse at matching heights. Review covered 1×, 2× and mobile 1.5×, including mirrored rest frames. The original review verified the raised deck via pixel equality.

Run `node tests/browser/ladder157.mjs 170`, `node tests/browser/motion163.mjs 170 1x2xmobile --rest` and `npm test`. The gallery shows all 26 cyclic climbing frames, with the five edge contacts covered by unit tests.
