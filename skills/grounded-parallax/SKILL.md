---
name: grounded-parallax
description: Author layered pixel-art environments with horizontal and vertical parallax, readable depth and grounded human-scale architecture. Use for scene backgrounds, midground, wall tiles and their camera transforms.
---

# Layered environments that stay physically coherent

User-approved reference: Ember Freight's climb above the depot reveals an expansive
sky and city. Compose upper routes to earn comparable changes of view, with
substantial connected architecture below and quieter distant depth above.

Before artwork, assign each plane its native size, fixed world footprint,
perspective depth, camera response on both axes, and physical attachment. Apply
[native-sprite-art](../native-sprite-art/SKILL.md) to source density and quality.
Viewport/zoom changes the view, not the furniture or native grid. Preserve aspect;
never force unrelated scenes into a universal square or hide rough art by zooming.

Far layers carry atmosphere and distant large structure; middle layers establish
inhabited service galleries and room identity; foreground contains collision,
devices and grounded material edges. The user prefers substantial connected
architecture and occasional quiet intermediate structure, not a few harsh object
cutouts over a blurred picture. Keep ordinary distant references smaller than
their equally placed foreground equivalents. Vikings are adult humans.

Move depth planes on x AND y, with the far plane moving slowest. A building and
its foundation share one transform. Floor-standing midground props either stay
fixed to their actual support or belong to a complete independently anchored
plane; translating their bottoms separately creates floating scenery. Hanging
fixtures attach visibly to a ceiling beam. Identify actual opaque mounting/base
pixels, not transparent cell edges or shadows. Derive every cable/pipe terminal
after final registration. Check both endpoints throughout movement.

Use opaque structure with real transparent gaps, not low-opacity duplicate scenes
that produce ghost buildings. Remove baked smoke, fire and moving machinery from
static planes; draw their authored animation separately. Smooth simulation may
remain continuous, but final camera, sprite and effect positions use the native
pixel grid. Nearest-neighbor enlargement preserves it. If reducing source scenes,
use their intended native density and avoid averaging across contrasting edges;
filtering cannot rescue a badly generated grid.

For fractional source ratios, check the original and exported edges at matched
scale before changing the camera. Test symmetric coverage, high-contrast colour
separation, keyed edges and gentle sky gradients. See the [One More Thing
diagnosis and rebuild procedure](../../docs/standards/NIGHTSHIFT-PLANES.md).

Ground surfaces use coherent top, side, corner and quiet infill tiles. Reserve
strong detail for edges and key features; infill repetition should recede. Avoid
garish identical motifs, detached platform posts and wall patches resembling
unannounced passages. Keep static scenery subordinate to active puzzle targets.

Decorative wall tiles establish connected room enclosures behind actors at
foreground world coordinates; they add no collision. Do not substitute arbitrary
brick patches in platform infill for room walls. Use intentional openings,
visible structural boundaries and coherent materials; preserve readable hazards,
targets and support contacts. Review the complete room rather than tile variety.

Review complete layers, then actual gameplay 1x/2x and mobile with x/y camera
travel, upper routes, left/right edges and every support. Reject gaps, distorted
scale, doubled transparent planes, edge halos and native-grid drift. Record
specific evidence under the repo's [visual gate](../../docs/standards/VISUAL-REVIEW-GATE.md).

## Plane sampling gate

For every camera size, check a high-contrast edge on the original, isolated
crop, prepared raster and moving scene. Include the outermost columns of each
atlas cell. Reject contaminated source edges. Sample only inside that cell,
including filter taps. Prepare at the actual overscanned plane dimensions
with prepareScenePixels from src/render/scene-resolution.js, cached per size,
or author at native size. Draw the result 1:1. Disabling smoothing alone cannot
remove a baked fringe or stop uneven decimation. Trace the preparation and
final blit separately, including offscreen canvases. Check both scroll axes
and stationary camera limits at 1×, 1.5× phone and 2×.

## Required scene separation

Write a depth plan before commissioning a scene. Specify each layer's native dimensions, alpha openings, camera response, overscan, registration and occlusion order. Generate an uninterrupted distant landscape and a separate transparent middle silhouette with complete foundations. Check the view through holes in the middle layer. Use different horizontal and vertical camera responses. Keep structural sockets and walkable surfaces in world space. Render terrain with the shared terrain system and attach separate local surface finishes and foreground trim. Keep operating parts independent. A composite concept can guide placement. Reject a runtime painting containing the landscape, platforms and foreground together.

Review each plane alone and together at the camera extremes, during a climb and reversal, and across realm boundaries. Include a full level preview. Keep the same native detail pitch and avoid stretching to hide gaps.

## Verify physical context in motion

Use the [whole-scene review](../../docs/standards/VISUAL-REVIEW-GATE.md#whole-scene-review). Trace a mechanism from its visible housing or operator through every joint to the load, including at the limits of travel. Confirm consistent depth and contact while the camera moves on both axes. Inspect the same operation at high and low water, before and after changes of gravity, and through moving occluders where relevant. Verify that the activity makes sense in that medium. A hand reaching through a window needs a credible room on the other side. Reject a token support attached to empty space or added solely to pass a bottom-coordinate check.

## Puzzle review

Use the [gameplay design veto](../../docs/standards/GAMEPLAY-GAUNTLET.md). Record a vertical section with distinct playable heights, the lower view, the reveal from above and the return path. Empty headroom, painted towers and one isolated upper switch do not establish vertical exploration.

## Reuse effect geometry

Read surface bounds, deck masks and dry pockets from the same basin as the simulation. Reuse the water overlay and refraction bands. Compare two rooms at matching zoom before changing an effect. Check the camera extremes, a moving surface and occlusion by a deck. Keep HUD indicators out of the effect pass.

For older mixed-density backgrounds use [campaign recovery](../../docs/standards/CAMPAIGN-PLANES.md). Compare the same frame with the original textures. Check soft masks, small openings, cables and distant highlights against the playable layer. Keep quieter planes where stronger edges confuse the controls.

For The Fall & The Chase, use [hybrid palette G](../../docs/standards/HYBRID-PALETTE.md) for native environment planes and materials. Retain untreated sources and register mixed regions. Review the built game at all three scales. Check the 96 shared colors and 32 local slots for loss of small accents, especially fruit, moss, rungs and highlights. Keep dithering on the native source grid.
