# Repository working rules

Read [the architecture guide](docs/ARCHITECTURE.md) for current source locations.
Use `config/release-manifest.json` for build/release inputs and
`config/source-map.json` to resolve legacy file references. Historical scripts
under `archive/` are development records, not current mutation entrypoints.
Run package commands from the repository root; keep runtime additions inside
`src/`, tests inside `tests/`, and update the manifest for shipped modules/assets.

For any generated or replacement game sprite, read and apply
[native-sprite-art](skills/native-sprite-art/SKILL.md).

Standing rule from the user: **sprites must be generated at a resolution and
native detail density matching their intended display size.** A high-resolution
painted character subsequently downsampled is not acceptable pixel-art source.

The critique cycle must explicitly check raw native-density art, processed
native art and real in-game 1x/2x evidence before publication. Apply
[the visual review gate](docs/standards/VISUAL-REVIEW-GATE.md). Record both visual
gate verdicts; automated dimensions/alpha tests alone do not establish quality.

Use version control. Preserve original sources and prompts. Do not overwrite
unrelated uncommitted work. Keep the existing review requirements for puzzle
causality, smoothly animated progression, consistent visual mechanics, grounded
objects/supports/enemies, and adult-human scale for the Vikings.

For environment layers and camera-relative scenery, apply
[grounded-parallax](skills/grounded-parallax/SKILL.md).
For level concepts, story/worldbuilding and cooperative puzzle work, apply
[cooperative-world-design](skills/cooperative-world-design/SKILL.md).
The existing native-sprite-art skill also defines the preferred pixel-art quality.

## Repeatable reviews

When a defect recurs across rooms or the user asks for a gauntlet, use
[gauntlet-loop](skills/gauntlet-loop/SKILL.md) to design and run it.
Use [scene-integrity](skills/scene-integrity/SKILL.md) for clipping and depth.
Validate the final rendered output as well as simulation state.

## Art handoff

Before commissioning a level, list every prop, terrain joint, actor and plane
with actual native draw sizes by state. Assign an owner for raw art, runtime
integration and independent review. Approve one playable vertical slice before
expanding the set. Follow the [per-asset check](docs/standards/VISUAL-REVIEW-GATE.md#per-asset-check).
A concept, a passing puzzle test or a single approved prop cannot sign off its neighbours.
Repeat runtime review for render-only changes even when image bytes stay fixed.

## Campaign rendering contract

Every playable slice uses the shared engine and the same native pixel art and depth conventions as Ember Freight and Inside the Clockwork. Before generating art, specify separate far, middle, fixed architecture, collision terrain, mechanism, actor and foreground passes. Never ship a composite level painting as a substitute, including in prototypes promoted to campaign levels. Check independent parallax on both axes and grounded contacts in real play. Apply these requirements to both sides of transformation fields and to work delegated to other agents.

## Whole-scene approval

For changes to existing rooms, follow the [whole-scene review](docs/standards/VISUAL-REVIEW-GATE.md#whole-scene-review). Before rollout, require matched gameplay evidence and an independent, unprompted reading of each affected room. Record a separate scene verdict. Keep the unchanged room when a proposed detail is confusing or weakens the scene. Technical and asset approvals alone cannot clear this gate.

## Puzzle review

Run the [gameplay design veto](docs/standards/GAMEPLAY-GAUNTLET.md) before production art, again on the playable slice, and before rollout. Reject a room that fails any question even if it can be cleared.

## Environmental motion

Stylized visuals and arcade controls still require natural, believable environmental animation. Show the source of force. Plant feet, load joints before takeoff, preserve rigid volumes and absorb impacts through moving parts. A thrown object inherits its velocity at release and follows gravity until contact. Never ease sideways toward a destination in midair without a visible force.
## Campaign reference selection

For The Fall & The Chase, start with src/levels/freight and src/levels/clockwork and the [campaign comparison](docs/standards/VISUAL-REVIEW-GATE.md#campaign-comparison). Use the active campaign order in src/campaigns/machines/cycle-order.js. Exclude archive, Arcade, Return Address and Machine Rooms examples from art direction and agent reference packets. Trace shared engine dependencies as needed. New chapters under review cannot establish the standard for the next room.

## Shared campaign mechanics

Use the [mechanic owners](docs/ARCHITECTURE.md#shared-campaign-mechanics) before writing room logic. Extend the shared implementation when another room needs the same rule. Every exception needs a visible physical reason, an end condition and a regression test. Run the cross-room portion of the gameplay gauntlet for shared changes.
