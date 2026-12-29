# Campaign integrity and escalation

Baseline b178d7f on main. Keep unrelated archival changes, concept drafts, pixel fixer and character experiments unstaged.

| Work | Owner | Status and evidence |
| --- | --- | --- |
| Scene gauntlet | Integration | skills/scene-integrity and tests/browser/scene-sweep.mjs. Build once, sweep into output/sweep/base using 1×, 2× and mobile 1.5×. |
| Chapters 1–6 | Early review | [Audit](early-audit.md) |
| Chapters 7–10 | Integration | [Audit](middle-audit.md) |
| Chapter 11 | Gardens review | [Audit](gardens-audit.md) |
| Chapters 12–16 | Late review | [Audit](late-audit.md) |
| Fix pass | Room owners and integration | Completed after audit. Replayed 351 matching views, with separate repair reports linked above. |
| Three challenge rounds | Integration | [Freight](round1.md), [Lode](round2.md), [Overload](round3.md). Built game samples in output/sweep/final. |

Use the active campaign order. All room coordinates use world units, two per native pixel. Keep review evidence labelled with stable room ID, stage and zoom. Shared modules, generated debug routes, builds and release belong to integration.


## First repair pass

The parallel baseline covered 351 frames in 16 rooms. No requested crop exceeded its source bitmap. Visual reading still found internal cuts, incorrect depth and HUD occlusion. The room reports distinguish samples from full route checks. Independent review of the late rooms found continuous ladder and lens tracks through vector space, grounded service platforms and arch, a clear empty chamber and separated status readout. No replacement asset bytes. The deployment gate includes replay tests after all gameplay edits.

## Integrated check

All 1,178 tests passed with OPENBLAS_NUM_THREADS=1 and Node test concurrency 1 after parallel image tests exhausted memory. The route recorder replayed campaign solutions. The separate keyboard smoke test entered each of 16 rooms and moved the active hero at 1×, landscape touch emulation 1.5× and 2×. It now disposes each page before loading the next room. These are entrance checks, not full manual playthroughs.

There are 90 additional post-gameplay frames in the three changed chapters. An alternate Freight replay omitted the first passenger shot. The resulting 24, 26 and 29 second samples caught an overlap between the wreck and its replacement and then between the speech panel and returning worker. The new print edge partitions both sprites. The dialogue uses the existing right-side clearance option. See the separate chapter reports for recovery routes and scene verdicts.

On the review workstation, baseline and repair captures moved from output/sweep to E:/Vikings-review-b178d7f with their labels preserved. Repeat with the skill to regenerate local evidence.
