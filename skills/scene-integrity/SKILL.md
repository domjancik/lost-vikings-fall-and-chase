---
name: scene-integrity
description: Audit Fall and Chase sprite clipping, broken contacts, depth, motion, and rendering artifacts before fixing, and compare after changes.
---

# Scene integrity gauntlet

Use the active order in src/campaigns/machines/cycle-order.js. A chapter number is a position in that list. The stable ID belongs in a replay. Use docs/ARCHITECTURE.md and the native-sprite-art, grounded-parallax and cooperative-world-design skills. Apply docs/standards/VISUAL-REVIEW-GATE.md and GAMEPLAY-GAUNTLET.md. Compare against Ember Freight and Inside the Clockwork. Keep older campaigns out of art direction.

## Freeze and capture

1. Record the revision, worktree exceptions, manifest and camera. Run npm run build and npm run release:check once. Freeze dist for all readers. Never let a worker rebuild during a sweep.
2. Partition the inclusive chapter range between independent readers. Run e.g. `node tests/browser/scene-sweep.mjs before 1 6`, with disjoint chapters in parallel. Default zoom list is 1,2,1.5. The last is landscape touch emulation. The fourth argument can isolate a zoom. Use a new label after each change.
3. Inspect output/sweep/LABEL/CHAPTER. The JSON contains active hero, replay time, stage and suspicious source rectangles. Each PNG has a camera and skin receipt. Check the source extent of every warning. An empty list says nothing about internal sprite boundaries, occlusion or support. Reject loading frames, drifted replays, incorrect skins or missing planes. Never bless a whole chapter from its spawn.
4. Use the room-specific browser route to sample both extremes, movement between them, pauses and reversals. For a suspect at second T, capture before and after in the same view. Inspect the raw atlas alpha extent, processed cell, composited frame and adjacent frame. Distinguish intentional masks (water, door recess, transformation field) from a lost moving part. Verify a joint is attached on both sides throughout travel. Test viewport edges and portrait when HUD or camera positioning matters.

## Independent review before edits

Ask the reader for their unprompted interpretation with hints off. Record chapter, checkpoint, camera, scale, defect, source owner, expected physical contact, confidence and risk. Include negative findings and missing evidence. Review in this order.

- Can an actor, pickup, danger, switch, shot or exit vanish behind the wrong layer? Compare the rendered contact to the collision at the same simulation tick. Check ladders against landings, support posts against moving decks, status bars against dialogue.
- Trace silhouettes for cropped edges, neighboring cells, seams, doubled hardware, cut ropes, moving shadows, partial footings, exposed backdrop edges and wrong ordering. Look along the native grid at 2×. Check the whole room at 1× and the playable area at 1.5×.
- Follow motion from source through pivot and link to load. Check under passing occluders and during state changes. Keep the base fixed. Complete a route with normal input and try a failed action and recovery.

## Repair and release

Freeze a findings list before assigning disjoint fixes. Shared renderer changes belong to the integrator. Prefer correct crop, depth, mount and state geometry over cover-up rectangles. Never move collision to hide a rendering defect. Add regression coverage for the actual failure. Run the same captures after repair and compare matching camera receipts. Resolve offsets before relying on a pixel diff. Get an independent scene verdict and separate native art and runtime verdicts. Mark any unobserved states. Run the cross-room commands in the gameplay gauntlet before shipping. Store reports in docs/coordination and keep temporary captures under output.
