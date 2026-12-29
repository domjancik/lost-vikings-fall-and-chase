---
name: gauntlet-loop
description: Design and run repeatable review and repair loops for campaign features, especially when a problem recurs across rooms or passes existing tests. Use for new gauntlets and iterative signoff, alongside the relevant domain skill.
---

# Build a review loop

Start with the player's observable failure. Name the invariant that should hold in every room, the shared owner, and the closest working comparison. Read AGENTS.md and docs/ARCHITECTURE.md. For visuals run [scene integrity](../scene-integrity/SKILL.md) and the applicable sprite and world gates. Preserve the user's existing work.

## Make the failure repeatable

1. Save the baseline revision and record the controls, room ID, zoom, viewport, skin, elapsed simulation time, observed result and desired result. Record the difference between a scripted input route, a controlled setup and manual play.
2. Discover all consumers from imports and the active campaign order. List the meaningful combinations of role, action, state, camera and input. Include negative cases, a held state, a reversal and a retry. Sample just before, during and after changes. Add at least one case beyond the winning route.
3. Put probes in tests. Check what reaches the player. Count unique outputs against the intended keys. Offset sample times to avoid hitting the same part of each cycle. Compare simulation state with the final draw after camera and contact corrections. For rendering inspect actual draw arguments, resolved assets and composited frames. For interaction replay ordinary inputs through the simulation. Prove a check detects the original defect or a deliberately bad input. Make missing evidence fail visibly.
4. Build once per candidate. Freeze that build during capture. Use a new output label for each pass. Partition independent reviews by room or concern. Give a reviewer the captures and a neutral question before sharing the proposed fix. Separate art, motion, gameplay and whole-scene verdicts.

## Iterate

Write down findings before assigning repairs. One owner changes shared code. Fix the cause, replay the smallest failing probe, then repeat neighboring cases and compare matched evidence. Inspect the next likely failure uncovered by the fix. Keep the baseline if the candidate loses legibility, detail or control. A new failure starts another pass.

Stop when the original reproduction, adjacent cases, alternate route and full regression gates pass and independent visual findings are resolved. Record any untested combinations or remaining caveats. Record revision, commands, evidence paths and verdicts in docs/coordination. Only publish within existing authorization. Check the live bytes if deployed.

## Examples

- HUD coverage. Run `node tests/browser/scene-sweep.mjs hud-pass 13 13 1,1.5,2 hud` and repeat with `portrait` and `touch` and a new label. Inspect the wheel, tread and actors during the jump. Check both axes against the world camera before measuring overlap. A clear button can hide a failure if the firing target is already outside the viewport. Ensure the controls still work, remain in place and recover when clear. Run the default scene sweep across chapters 1–16 after shared changes.
- Guest animation. Run `node tests/browser/scene-sweep.mjs climb-pass 13 13 1,1.5,2 climb` and `node --test tests/unit/guest-motion.test.js`. Run `node tests/browser/scene-sweep.mjs gesture-pass 10 11 1,1.5,2 actions` for the Orchard and Gardens. Check rendered atlas cells, rung travel, reversal and idle. Review airborne, held tool and moving-support poses in their real scenes. Asset changes require the hashed evidence described by tools/release/art-check.mjs.
