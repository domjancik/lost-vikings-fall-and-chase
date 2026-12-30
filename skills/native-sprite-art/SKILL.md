---
name: native-sprite-art
description: Generate and review pixel-art game sprites at the native pixel density of their intended runtime size. Use for characters, equipment, animated props, terrain tiles and replacement sprite sheets in this repository.
---

# Match the sprite to its display resolution

Before generating, record the intended world/display dimensions, game pixel
size, native cell dimensions, opaque subject height and animation anchors.
For this engine one native pixel occupies 2 world units. A 72-world-unit person
therefore needs 36 deliberate native pixels of height, not a detailed painted
figure reduced from hundreds of pixels.

Generate the subject at that **native detail density**. A larger output file
may show a nearest-neighbor enlargement of those pixels; it must not introduce
extra hair strands, shading, mail textures or subpixel outlines. State native
dimensions, a limited palette and solid readable pixel clusters in the prompt.
Generated output dimensions do not prove native density; inspect the artwork.

Never rely on pixel-grid detection, quantization or downsampling to rescue
artwork designed at a fundamentally higher resolution. Reject and regenerate
that source. Do not force unrelated assets into a universal 256×256 square, change
world scale to disguise bad art, or repeatedly process a processed sprite.

Use the retained original source once. Normalize the sheet's scale consistently;
register pivots/soles by translation, never stretch each frame to its alpha box.
Keep original art, exact prompts and native/runtime dimensions in the repository.

## Artistic fidelity is a separate blocking gate

Native-grid compliance is necessary, but does not establish artistic quality.
Compare the preferred earlier source, shipped baseline and proposed replacement
at the SAME apparent gameplay size, in isolation and inside the full scene.
Preserve modeled volume, directional light, beveled construction, raised hardware,
deep recesses, hue-shifted material ramps and deliberate clustered wear. Reject a
flatter, toy-like or less polished replacement even when its grid/alpha/anchors
pass. Do not invent 16/24-color limits or 2–3-plane restrictions; a coherent pixel
grid permits rich shading and one-native-pixel highlights. Remove subpixel noise
without erasing the design's relief. If either richness or density fails,
regenerate at the intended density; do not use one gate to excuse the other.

New asset reviews use `reviewVersion: 2` with separate accepted sourceGate,
runtimeGate and aestheticGate verdicts. Record what improved and what richness
was retained, with actual comparison evidence. Publication validation blocks a
missing/rejected aesthetic verdict for this schema; historical receipts stay intact.

All general environment/gameplay screenshots explicitly use `skin=imagegen90`:
resolve all three current sheets from src/heroes/hero-art.js and check them against
tests/browser/review-skin.mjs. Record selected skin and resolved asset paths
in capture receipts; verify ready assets before taking pictures. Current aliases
the complete corrected set, never a mixed legacy set. Historical/comparison-skin
captures are allowed only as labeled comparison evidence, never as the sole scene
fit approval. Do not rewrite old evidence to claim it used the new set.

## Mandatory review gate

Before replacing or publishing an asset, provide the critique reviewer:

1. Raw source alongside its intended native-size view. Confirm the source
   genuinely has matching detail density before any grid-processing step.
2. Source-to-runtime comparison at the same apparent size, plus an enlarged
   nearest-neighbor view. Reject lost features, isolated noise pixels, broken
   outlines, changed silhouettes, inconsistent pixel sizes and damaged alpha.
3. Actual production gameplay at 1x and 2x, including mobile where relevant;
   not just an isolated sheet or large art preview. Readability at gameplay
   size takes precedence over the attractive enlarged image.
4. All key poses, mirror direction, contacts, extreme equipment bounds and
   stable dimensions. Grounded soles and supports must meet physical surfaces.

The review record must explicitly accept the **native-density/source gate**
and the **processed/in-game gate** separately. Passing image dimensions,
alpha tests or gameplay completion cannot substitute for either visual gate.
If either fails, correct the art and repeat the affected evidence before
publishing. User approval is not required for this internal correction loop.

Record the target dimensions, source paths, evidence paths and each gate's
verdict in the relevant review log. Have the critique subagent apply
[the repository visual review gate](../../docs/standards/VISUAL-REVIEW-GATE.md); leave a
failed or missing gate pending until corrected evidence is reviewed.

## Guided animation anatomy

Put the shipped idle beside every exported walk key at native size and
6× nearest neighbour. Compare the hem, limb lengths, eyes, nose and hair.
Trace shoulder → elbow → wrist → knuckles in both directions, especially
the far arm against similar scenery. Reject a backwards bend, a hand
merged into a bar, or clothing that changes cut to expose the legs.
Check alternating support by foot colour and contact. Verify the preview
samples every key at the actor's actual stride length.

For articulated sprites, prefer native procedural pose/occlusion guides plus
imagegen material rendering. Guides must include limb identities, near/far depth,
foot contacts, shoulder/elbow/hand chains and stable equipment anchors. A guide
is not proof the generated render preserved the motion. Reject duplicate hands,
near legs that never exchange front/back, opaque connected alpha fringe, belt
splice seams and frozen torso/shoulder holds. Do not repair them by pasting fixed
body rows onto separately generated gait legs. Idle should allow subtle whole
torso/head breathing with planted feet; look poses need head/neck orientation.
Shield face must occlude its gripping palm, with unchanged physical dimensions.

## The pixel-art quality the user prefers

Ember Freight is an additional explicit user-approved benchmark: dimensional robot
sprites, palpable heat and readable danger, beautiful layered city backgrounds,
and the reveal of sky above the buildings. Preserve this quality in new levels.
Machinery must maintain the same material richness and native density as its
surroundings; rough cropped pipes or wobbling housings fail the scene even when
the larger backdrop succeeds.

Use Inside the Clockwork as the material/volume benchmark for this game:
dimensional worn iron, restrained bronze, coherent light, exposed working parts,
and characters with weight and personality. Deliberate clusters should describe
planes, bevels and silhouette, rather than mottled noise or painted blur. Richness
comes from purposeful structure, not tiny isolated highlights on every surface.
Reject both flat cartoon simplification and high-resolution painterly texture.

Define native canvas, occupied subject size, palette roles, light direction and
anchor before generation. At actual gameplay size, check recognizable materials,
clean outline ownership, contrast hierarchy and readable negative space. Source
alpha is genuinely transparent around objects; keep opaque materials opaque.
Keep art scale consistent with adult humans and neighboring sprites.

For animation, motion guides establish anatomy and causal geometry; imagegen
supplies final character/material art. Frame registration cannot repair invented
limbs, missed poses or mismatched density. Use complete authored state/frame sets
for machines, with steady equipment size and continuous mechanical transfer.

For layer placement, apply [grounded-parallax](../grounded-parallax/SKILL.md).
For new rooms, apply [cooperative-world-design](../cooperative-world-design/SKILL.md).

## Complete character poses

Use procedural drawing only for motion guides. Render every replacement pose as a complete character with ImageGen, including visible hands, boots, face, equipment and clothing. Plan contact rows, handedness, near and far limbs, weight transfer, body volume and lighting in the guide. Refine the guide if the intended movement is ambiguous.

Keep the prompt, exact guide, raw result, cell map and reproducible extraction steps. Use one native grid per sheet and whole-pose translation for registration. Corrections are limited to individual defective pixels. Record coordinates and reasons. Reject pasted heads, sliced torsos, redrawn or stamped limbs, and palette flattening. Regenerate a failed pose with its neighbors. Retain the previous release until both independent signoffs in docs/standards/VISUAL-REVIEW-GATE.md pass.

## Registration and material checks before scaling production

1. Measure the effective raster after nested canvas transforms. Budget separate
   cells for each final prop size. Draw variants for large and small gears,
   corner joints and posts. Never squeeze a square tile into a machine's bounds.
2. Compare a single raw pose, a reach and a stride with the actual target grid.
   Reject any output whose resolved pixel clusters exceed the budget. A prompt
   specifying cell counts is no guarantee. Keep richer material references
   (Clockwork parts and Freight inspector) visible. Preserve occlusion, a lit
   bevel, midtone and reflected light. Avoid reducing the palette to fix density.
3. Register the entire sequence to one guide, pitch, origin and baseline.
   Forbid per-pose alpha-box fitting. Leave room for extended tools and recoil.
   Compare head height, shoulder span, pelvis, soles, grip and torso masks
   excluding equipment. Investigate a one-pixel shift of a fixed landmark or
   unexplained volume change. Inspect both directions, pauses and loop seams.
4. Stop at one playable example. Submit raw, processed and actual draw evidence
   to the [per-asset check](../../docs/standards/VISUAL-REVIEW-GATE.md#per-asset-check).
   Record rejected variants alongside the accepted source and prompt.

## Environment continuity

Use Ember Freight and Inside the Clockwork as campaign comparators for material detail, contrast and pixel pitch. A different setting or transformation may change the palette and motifs while retaining this rendering system. Follow grounded-parallax before commissioning. Separate camera planes, supporting architecture, terrain finishes and moving components at source. A full composition is a reference only. Inspect raw and prepared layers independently and in motion through openings before approval.

## Validate the scene at play size

Apply the [whole-scene review](../../docs/standards/VISUAL-REVIEW-GATE.md#whole-scene-review) even to previously accepted art. Compare matched gameplay before and after the change. Have an independent reviewer identify the silhouette in context before showing them its name or enlarged crop. If a reject stamp looks like a loose ball, the art fails in that location. Check competing highlights, apparent pickups and hazards, local perspective, material and lighting. Preserve established detail and visual hierarchy. Record the scene verdict separately from the source and pixel checks.

## Puzzle review

Before making level assets check the [gameplay design veto](../../docs/standards/GAMEPLAY-GAUNTLET.md). Show the same actor and action next to its previous appearance. A new target must advertise its physical response through recognizable material, moving contacts and a readable silhouette. Reject arbitrary colour keys.

## Match shared actions

Check the same action in two rooms against the [shared mechanic owners](../../docs/ARCHITECTURE.md#shared-campaign-mechanics). Derive projectile origins and contact from the simulation pose, including a rotated sole. Capture separated actors before, during and after a boundary crossing. Reject action-specific art that requires a second movement timer or leaves a previous form visible after release.

## Axles and rotating assemblies

Separate fixed frame, axle and moving race at native density. Keep axle-crossing straps and supports in front and reconstruct any covered spoke before rotation. Never rotate an entire hoist or duplicate a turning crop over baked-in spokes. Check the rotating hardware veto in docs/standards/VISUAL-REVIEW-GATE.md, including pixel differences at irregular angles, reverse travel and installed views. Record a moving-region result alongside the stationary-region result.

### Character lighting
Use portraits for identity, materials and costume. Author world characters with neutral shading. Exclude colored edge lights, glow and directional studio rims from the source prompt. Compare the unlit sprites beside the playable crew before baking relief. Verify that recurring NPCs share the Viking normal detail, strength and interior controls in every scene. Capture the same pose with lighting disabled and enabled. Colored highlights must follow a real light source.
