# Campaign geometry review

Baseline 322da22. Reviewed all 19 Fall chapters at the opening simulation state. Full-room diagnostics deliberately exceed normal camera bounds. Confirm suspected seams in the playable camera before changing art.

![Before on left and revised on right. Warden, Nursery, Cathedral](geometry-contacts.png)

| Chapter | Checked change |
| --- | --- |
| Drowned Regulator | One masonry course per bank, continuous intake pipe and full backdrop |
| Ember Freight | Shared trolley and gallery supports, skyline at upper limit |
| Fourfold Warden | Removed dangling uprights, dock supports under the raised cart, backdrop edge |
| Scrap Orbit | Receiver end stop, common gear support, exit fitting, upper sky |
| Lode Engine | One bearing column on the shared axis |
| Pattern Nursery | Cut truss and deck ends, joined both pinions to the glass housing and crosshead |
| Drowned Kingdom | East jamb and moving landing interfaces, distant skyline |
| Hanging Gardens | Distant panorama meets the viewport edge |
| Iron Cathedral | Fixed stays above both pulley housings |
| Weight of Nothing | Clean beam end and terminal caps over pipe ends |
| Unfinished Kingdom | Two straps bridge the gap under the truss, continuous sky |
| One More Thing | Continuous lamp feed, initialized press motion, panorama edges |

## Verdicts

- Source art retained. No new sprites or changes to native density. Processed native placement passes at the sampled joints.
- Runtime placement passes at 1× and 2× desktop and 1.5× emulated touch. Entry and camera-only joint inspections use the current Viking sheets. The Warden still lowers its carriage onto the rail.
- Whole scene passes for the sampled changes. Independent reviews of 4/5/7/8/9/12 and 14–19 compared entry movement with Inside the Clockwork and Ember Freight. The second pass addressed Orbit's doubled stop, the exposed pipe tips in 17 and reframed the 2× checks for 4/5/7. The black transformation regions in 17 still obscure part of the runner. No collision or control changes.
- Scope covers openings, short rightward input sequences and remote joints. Full mechanism cycles, complete playthroughs and physical phones were outside this visual pass.

## Repeat

Build with `npm run build`. Run `node tests/browser/geometry.mjs review` for the native maps and repeated draw logs. The detector counts identical large image rectangles at the same transform and full context opacity. It cannot judge overlapping different sprites or clipping on its own. Inspect exceptions in the JSON files.

Run `node tests/browser/geometry-views.mjs review 1` and repeat with 1.5 and 2. Append space-separated room IDs for a subset. Captures and skin metadata go under `output/geometry/review/`. Compare against a separate baseline directory. Use PLAYWRIGHT_PACKAGE and CHROME_PATH to override local paths.
