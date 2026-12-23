# The Last Lamplighter opening motion review

Baseline 5b9b138. Run node tests/browser/sewer-fabrication.mjs with 1, 2 and 1.5 --phone, each with and without --previous. Compare prior and B under output/fabrication, including motion strips and full frames.

- Native art gate accepted unchanged. Existing 20 × 22 glass body, leg segments, internal arms and inventory sprites retain their original source crops. The 40 × 44 world-unit shell stays rigid.
- Runtime gate accepted. Desktop 1× and 2× and landscape mobile 1.5× show the six legs opening before the first hop and loading before the vault. Each supply exits below the glass, falls on its own arc and comes to rest at pickup coordinates. No change to layout, puzzle dependencies or controls. Movement is available during fabrication.
- Whole scene accepted by independent reviewer blindread. First reading was a brass spider springing to the ceiling and dropping a lantern within reach. Preferred B for clearer weight and trajectory. The small lens remains low contrast against the tank footing on mobile in both versions.
- At 60 and 120 Hz the simulation verifies planted contacts, constant lateral speed during free flight, gravity, impact events and handoff after the bounce. Event timing was checked, speaker playback was not.

## Opaque exit comparison against 5804814

Native assets accepted unchanged. Runtime accepted at desktop 1× and 2× and phone 1.5×. Use --exit-baseline for the former alpha fade. Only the light diminishes in the revised run. Independent reviewer exitreview accepted the scene. The figure walks into shadow instead of dissolving, the pickup lineup remains readable, and the aftermath matches. The phone HUD partly covers the earlier ceiling run and 2× crops it. No camera or audio changes.
