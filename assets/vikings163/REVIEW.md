# Character motion review 163

All three main atlases are authored at 80 × 80 native pixels per cell, with the same (40,48) root, exclusive standing sole at 70 and two world units per pixel. The standing figures occupy roughly 36–38 rows. Rebuild with node tools/art/vikings/erik163.mjs, node tools/art/vikings/baleog163.mjs and node tools/art/vikings/olaf163.mjs. These scripts use the retained art with no new image prompts.

## Source gate accepted

Compared original native 90 surfaces, shipped 159 Erik and Olaf, shipped 162 Baleog and the new sheets. A clean-context reviewer traced the old rigid slash to repeated lower-body pixels and the overhead seam to the previous torso overrides. The new portrait landmarks move together. The independent art reviewer flagged overlapping passing boots and Erik’s gaze. The corrected gait keeps the near leg brighter, extending forward at 0, moving beneath the hip at 2 and trailing at 4. The far leg takes the opposite half. The raised foot passes the planted leg at 6. Boots and garment values continue through the transition to idle.

Erik uses registered 90 wool, boot and face pixels, with retained 159 sleeves and action poses. Baleog uses the 162 portrait and pauldrons on a rebuilt rig for all non-climb poses. Olaf uses the 159 dome and hardware on one continuous body with rolled cuffs, shaded cloak, tunic and belt. His raised disc is aligned to the in-game passenger plane at native row 30. The ladder atlases and swimming sheet are unchanged.

## Runtime and aesthetic gates accepted

The independent reviewer checked controlled in-game poses from Inside the Clockwork, both facings, including idle into gait, front into overhead and the six attack keys. The browser test verifies the response hashes. Compare 1x-right-up-strip.png, 2x-states.png, mobile-left-up-strip.png and 2x-slash.png. Swing-slow is a fourfold slowdown from the actual canvas frames with a held idle at the loop seam. The attack still lasts 240 ms. The belt shifts from two pixels back to three forward. The head travels nine pixels from windup to full extension. The rear heel, stance, shoulder and follow-through change even with the sword and trail hidden.

Run node tests/browser/motion163.mjs with Playwright installed or PLAYWRIGHT_PATH pointing to it and optionally CHROME_PATH set to the browser executable. Separately, node tests/browser/ladder157.mjs 163 tested 1,404 mid-ladder travel, stop and reversal samples at 1×, 2× and portrait 1.5×. The ladder test does not measure dismounts. See mobile-olaf-up.png. The game uses the current or imagegen90 skin. Legacy skins remain available.
