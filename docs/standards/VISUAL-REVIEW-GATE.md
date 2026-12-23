# Visible grounding and interaction contract

This is mandatory in the campaign critique cycle, alongside HUMAN-SCALE.md.

## Native sprite resolution

Apply [native-sprite-art](../../skills/native-sprite-art/SKILL.md) to every generated
or replacement sprite, including characters, equipment and animated props.
Before generation record its intended display/world size, native pixel size,
cell dimensions, subject height and animation anchors. Generate matching native
detail density; a large output may enlarge those pixels but must not add detail
that will be destroyed at the target size. Reject high-resolution painted art
that needs downsampling or grid detection to rescue it.

The critique subagent must record two separate verdicts in the review log:

- **Source gate:** inspect the original beside its intended native-size view.
  Accept only deliberate, readable pixel clusters at the target density.
- **Runtime gate:** compare original and processed art at the same apparent
  size, then inspect actual gameplay at 1x/2x and mobile where relevant. Check
  silhouettes, outlines, noise, alpha, mirrored poses, equipment bounds,
  stable frame registration and actual visible contacts.

Capture labels must match the authoritative rendered `camera.zoom` and view
dimensions. Wait for each zoom click to change the rendered value before clicking
again; assert the requested value before capture. Reject stale/duplicate apparent
scales and empty transition frames as visibility evidence. File names or a zoom
request alone do not establish actual1x/2x proof.

Record dimensions and source/capture paths with both verdicts. Missing evidence
or a failed verdict blocks publication of the affected assets. Correct the art
and repeat the affected review. Dimensions, alpha tests and level completion
cannot substitute for visual acceptance.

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

## Ground contact

For articulated feet, measure each near/far sprite independently from its actual
opaque material rows. Register the **exclusive** bottom (`last material row+1`),
not an interior sole stripe or the atlas cell edge. Verify that no material pixel
extends below the physical plane at1x/2x; shadows are separate. Moving a foot
requires reconnecting its ankle mounting pivot while preserving rigid links.
Record measured source rows and pixel/contact regression results alongside
actual grounded, raised, braced and shutdown captures. A previous visual approval
does not waive this measurement (Warden103 corrects a missed8/6-world-unit overrun).

For ceiling-mounted machinery, locate the actual opaque mounting flange rather
than the atlas cell's top edge. Remove neighboring-cell extraction spill before
measuring it. The flange must visibly join a ceiling or a service arch with a
traceable footing. Derive lens/pipe/shaft terminals after registration. A sprite
can have a correct bounding box while its main housing still floats.

For reused carrier art, read its registered walking rim, not the rear railing
or an assumed row from another carrier. Include an actual rider-at-dock capture
and an anchor regression test. Recovery captures must frame the moving or docked
object itself; a successful flag or an offscreen object does not establish contact.

Review visible opaque pixels, not canvas bounds or a single stray alpha pixel.
Locate each scene's broad structural foundation strip. Its visible underside
must meet or slightly enter the foreground support plane at both zooms. Check
left, middle and right portions while the camera moves; no exposed sky strip
may separate the foundation from its floor. Preserve pixel-grid dimensions.
Hanging structures must visibly join their ceiling beam instead.

Identify the first opaque terrain row at the physical surface, rather than
using a lower bright highlight as the floor. Compare actual screenshot pixels
with the snapped camera and native raster dimensions (including rounded raster
height). A dark structural top strip can be valid contact; an exposed background
row between planted sole and that strip is an actual gap. For generated gait
poses, never add guide head bob as a whole-image translation that lifts an
already authored planted foot. Register reviewed anatomical contacts and
recheck the modest head/core excursion and loop seam in gameplay.

For character-supported platforms, inspect visible rider soles against the
declared walking plane, including center-plane contact on Olaf's raised shield.
Check paint order: the supporting sprite must not hide the rider's soles and
make correct physics look like edge contact. Hands must still visibly grip
the support when its rendered position changes.

Every platform post needs an identified lower floor/deck at the same x interval.
Trace from deck underside to that footing in the screenshot. Reject fixed-length
posts that end in air. Check upper decks, split-height lower floors and side
edges; automatic geometry tests must enumerate every authored platform.

## Interaction state matrix

For each interactive object record: initial, moving/working, completed/held,
and reset state where reversible. Use actual production controls for screenshots.
Successful logic, a toast, an invisible flag or an output opening elsewhere is
not proof that the interacted object changed visibly.

Mechanical state art must use authored sprite frames matching the environment.
Reject placeholder canvas panels, shafts or socket overlays. Require fixed cell
dimensions and a registered broad base across all frames; reversing a mechanism
must traverse the same sequence backwards. Inspect the runtime atlas at its
actual display scale, not only the high-resolution generated source.

- Ratchets: raised handle → continuous grid-snapped stroke → lowered locked
  handle, inserted lock pin and persistent active indicator. Completed use state
  reflects the same secured flag as the door logic.
- Triangle socket: empty matching outline → wafer insertion motion → visible
  seated wafer and retained indicator, after the carried item is consumed.
- Lift controls: actual commanded up/down position changes the handle pose;
  both landing controls follow the same lift, and reset reverses the pose.
- Route/isolation/escape/reset controls: persistent completion follows the
  authoritative mechanism state. Working stations must visibly show progress.
- Archive/body cradles, treads, fragile targets and cut restraints: check their
  occupied/held/broken/released state and continuous transfer animation too.

Keep before/after captures at the same camera and zoom; also capture one
intermediate frame. Review the interacted object's own pixels. If the object
cannot be located or its change is ambiguous without a label, reject it.

## Character motion stability

### Guide anatomy before image generation

Review a procedural guide before using it as an image-generation reference.
Inspect its joint overlay, opaque silhouette and looping motion separately at
native size and nearest-neighbor enlargement. A plausible still pose, correct
cell size or fixed feet cannot approve an awkward guide cycle.

Record separate near/far shoulders and hips, elbow/wrist and knee/ankle chains,
nominal segment lengths and authored support contacts. Limb lengths must remain
consistent within native-grid rounding; do not choose a common knee row or move
elbows independently to approximate a swing. Check bend direction and readable
flexion throughout the cycle, including passing and rear reaches. Reject sharp
arbitrary zigzags, collapsing limb volume and abrupt joint-direction flips even
when a numerical length check passes. Pelvis, chest, shoulders and neck must
form a coherent adult body with connected limbs.

Show contact, compression, passing and swing; retain limb identities as their
depth order changes. Review torso/head response with planted feet, neck-led
look direction, ladder-facing alternating grips and equipment contact. Correct
the guide itself when these fail. Do not ask image generation to invent anatomy
over a faulty skeleton. Guide acceptance approves animation constraints only;
it does not waive raw rendered-art or actual-game review gates.

### Actual character motion

Inspect each hero moving away from the parked group: overlapping bodies cannot
establish a gait verdict. Capture planted contact, compression, passing and
swing at 1x/2x. Count meaningful phase families rather than near-duplicate cells.
For every generated gait key, compare the actual near/far hip-to-knee-to-boot
chains against that exact guide phase. Record which anatomical leg is forward,
which supports weight and which swings; correct colors on two plausible boots
do not prove their ownership. Check the opposite-contact keys explicitly before
expanding a pilot. A pilot accepted for shading or equipment dimensions has no
motion approval until these chains are checked.
Inspect palms at gameplay size throughout the loop, especially when a far hand
crosses a beard or cuff. One or two skin pixels overwhelmed by a dark cuff can
read as a missing hand even when the raw source technically contains flesh.
Check the native head/core root across the entire cycle; a five-pixel excursion
is a failed walk, even when every boot touches the floor. Idle head, silhouette
and feet must stay registered. A detected helmet landmark must exclude collars,
trousers and disconnected color noise; inspect the actual neutral head component.

Climbing faces the ladder, advances with actual vertical travel, freezes at the
last reached grip and reverses without resetting. Do not register from the lowest
moving boot. Inspect alternating left/right reaches, stopped poses and equipment
in both shield states. A raised shield must retain its physical rider plane.
Track each limb's cloth, armor, skin and trouser palette through every grip:
lifting/crossing a limb must not exchange its material with the other limb.
Keep near/far shading attached to anatomical identity, including rear views;
inspect adjacent frames and complete loops for color pops. Brown trousers need
brown highlights, rather than slate patches that imply a costume change.
Inspect floating rise, glide and braking separately; register supporting palms
to the unchanged shield underside rather than aligning dangling feet. Include
mobile evidence and passenger soles when a pose can carry another Viking.

## Acceptance

### Gameplay feedback and crew resources

Review traveling effects early, midway, near expiry and after removal. Refraction
and the visible crest must follow the same world position and life envelope;
keep sampling/displacement on the native grid while opacity dissipates. Verify
that quantized displacement does not round away the effect prematurely. Retain
viewport-limited copies and a mobile-sized performance check.

Attach sweat and similar body feedback to the actual rendered head/body landmark,
not an assumed collision-box top. Inspect early and sustained strain, stopped
simulation and release. Crew resource meters must show inactive heroes too and
follow authoritative strength/air/recovery values. Check depletion, replenishment,
integer-second boundaries and death/reset. Verify names, health and inventory
remain readable without overlaps or shrinking the gameplay canvas. Use actual
mouse-desktop and coarse/mobile browser contexts: changing viewport dimensions
alone does not change pointer media queries.

### Full movement envelopes and fluid transitions

Inspect the whole swept range of moving machinery, including its resting state
after water recedes or another support disappears. A float must berth on visible
structural support before it intersects a bell, wheel or actuator beneath it.
Use one authoritative physical deck height for riders, artwork and all ports.
Check docking approach, first contact and the final drained state. An actuator
is not a parking support unless its construction explicitly communicates that
role. Include actual support contact, rather than accepting a completed route.

For buoyancy, measure actual per-step character displacement through side entry,
submerged ladder release and surface settling. Reject direct surface-height
assignments that teleport a deep character. For ground contacts, distinguish
the visible structural tire/foot from a dark shadow or stray alpha at the bottom
of a cell. Preserve native scale; correct registration by translation.

Exercise attached hose/cable geometry across the full relative movement range,
including when endpoint heights cross. One invalid intermediate bend can stop
the render loop even when start and end screenshots look correct. Require a
normal-control browser completion with no page errors after final art integration.

Run focused pixel/support/state regressions, all normal-control simulation
routes, and the affected production browser routes. Independently inspect the
state matrix and contact screenshots before accepting. A route clearing and
static spawn survey cannot waive these gates. Record specific captures inspected,
checks performed and any unverified contexts; resolve blockers before publishing.

Diagnostic pauses and viewport changes must settle before resuming input. Check
that a critical commanded pose actually applied before leaving a safe platform.
A driver exception or failed route is failed evidence, even if earlier pictures
look correct; repair the harness and repeat the affected route.

### Entity base anchors

For every floor-standing sprite, record its alpha-derived visible bottom and
identified supporting floor/platform. Transparent cell padding is not contact.
Use `createAtlas.drawGrounded` for animated floor-standing props; choose the
nearest authored surface below the entity center, preserve cell scale, and
align the visible base to that surface. Broad-base detection ignores isolated
alpha noise. Narrow feet or hanging objects need an explicit reviewed anchor.
A missing base/support must remain a failed check, never a silent canvas-edge
fallback. Inspect every animation frame for zero gap and stable registration.
Review runtime contact diagnostics AND close screenshots at 1x, 2x and mobile;
prior approval or level completion cannot waive an unexplained visible gap.

## Connections after grounding corrections

Cables, ducts, shafts and hoses must use ports on the final grounded sprite
placement, never its old nominal rectangle. Critique must inspect every
connection terminal against actual opaque housing pixels after placement changes,
including all animation frames. Draw the housing over its terminal to seat the
connection naturally; retain physical floor contact and pixel-grid coordinates.

## Mounted scenery and physical shadow volumes

Camera travel must preserve every pipe, grille and gate mounting point relative
to its supporting wall on both axes. Attached scenery shares the wall transform;
parallax requires an independently complete wall/support plane. Compare identical
fixture world anchors across x/y camera movement, zoom and mobile layouts.

Opaque foreground volumes that block light must also stop bodies at their sides,
undersides and tops. Decorative rear masonry adds neither body collision nor
walk-plane shadow occlusion. Use one physical geometry source for movement and
lighting. Check heads rising below slabs, lateral entry and falling landings.
A raised leaf remains physical in its raised position; require actual body
clearance along the intended route and around the full range of lifting landings.
Do not accept a route that depends on walking or jumping through an opaque slab.

When adding enemy traversal, check the entire path against neighboring decks and
ceilings, including the exposed side of a wall, top turns and the return to the
floor. A clear anchor point does not establish clearance for the body and legs.
Exercise moving supports and death mid-climb: the corpse must settle on a real
support. Contact/attack visibility rays start at the rotated body in air, never
inside the wall at its attachment point. Verify wind-up, damaging interval,
recovery, shield block, evasion and repeated patrol turns separately. Diagnostics
must illuminate the actual subject and retain per-frame copies of mutable state;
dark or stale screenshots do not establish animation/contact quality.

For exits into a physical opening, compare the current/trajectory to the measured
sprite aperture. The actors must visibly enter it before disappearing; an opaque
foreground wall or frame cannot hide a mismatched destination. Check capture
against the actual volume, including jumping above and passing beside/below it,
and preserve the initial pose for late entry. If bodies recede with depth, world
markers must follow that presentation or yield to the HUD instead of floating
full-size outside the opening. Inspect approach, entry and deep states for all
three heroes in actual gameplay, not only the subsequent screen transition.

## Era and story continuity

The campaign opening takes place in the Vikings’ own time. The alehall must
establish their lived-in Norse home and existing relationships before the uncanny
find. Reject modern pubs, neon, arcade cabinets, electric fixtures and imported
machine-room assets in the opening. Inspect architecture, props, tasks, dialogue
and transitions together; material richness does not excuse an anachronistic
scene. The monumental sewer/mechanical world beneath is an unfamiliar discovery,
not ordinary village infrastructure. Source concepts may contain mistakes and
are never blanket approval to reproduce them. The mystery must not depend on
arbitrary social-task flags; serving and practice can teach through optional play.

### Character transition review

Run tests/browser/motion163.mjs with Playwright available. Check the resolved image hashes, and compare the last idle key with the first stride, the passing keys with both contacts, and the complete attack between idle poses. Inspect a mirrored strip and the same motions at 1×, 2× and phone scale. Run the real ladder input sequence in tests/browser/ladder157.mjs separately.

* Register the whole face to one moving head. Compare the visor, eyes, nose and beard together after compensating for the intended head movement.
* Review shoulder to wrist continuity, including during partial occlusion. Trace both boots through every step. Reject isolated changes of fabric, leg volume, or depth assignment.
* For a heavy swing, isolate the legs and belt from the blade and effects. Look for a loaded rear foot, widening stance, leading knee, hip transfer, torso rotation and recovery. Repeated idle legs fail this check.
* Ask an independent reviewer to compare the supplied native art, previous release and candidate before seeing the compiler rationale. Repeat the affected views after each correction. Do not approve an unreviewed change based on an earlier hash.

## Independent character reviews

Assign two reviewers with separate clean contexts. Supply the same candidate hashes and comparison evidence. One reviews art and the other reviews motion. Neither may approve a pose they built.

* Art reviewer compares full ImageGen sources, native extraction, the strongest earlier generated reference and the shipped set at equal size. Inspect isolated keys including the passing poses. Reject loss of facial identity, volume, material depth, shoulder anatomy, hand articulation or weapon weight. Check for procedural substitutions against the raw poses.
* Motion reviewer traces both hands and boots, gaze, handedness, contacts, weapon arc, grip, cloth and mass through mirrored loops at playback speed and frame by frame. Include idle transitions, stopping, reversal, lift and recovery. Compare timing and weight transfer to the approved choreography. Reject a polished sequence that pops, drifts or changes anatomy.
* Both inspect real 1×, 2× and phone 1.5× captures. Record separate source, runtime and aesthetic findings and outstanding issues. Revisit changed keys and adjacent transitions after corrections. A failed gate keeps the last accepted set live. Never weaken a test to obtain approval.

## Per-asset check

The orchestrator records a row per asset, crop, use and animation state. Include
target world size, effective native raster, baseline/pivot, material reference,
owner, source verdict and runtime verdict. Show a pilot in context before batch
production. Review every row, even when many share a sheet. A hero shot of a
finished orb says nothing about the joints or the gear behind it.

For new or changed shipped images, npm run release:check reads
config/art-reviews/<source path>.json, e.g. config/art-reviews/assets/nursery/kit.png.json.
Use version 3 with these fields. Keep evidence in version control outside dist.

- reviewVersion 3, kind (sprite, animation, scenery or interface), sha256 of
  shipped source bytes, captureSkin imagegen90, publicationAllowed true only after approval.
- raw and prompt each contain path relative to repository root and sha256.
  Hash actual bytes in lowercase hex. Use stable LF endings for prompt files.
- sourceGate, runtimeGate and aestheticGate each contain verdict "accepted"
  plus the reviewer's findings. Include comparison naming the reference and
  explaining what survived at gameplay size.
- For animation include distinct artReviewer and motionReviewer identifiers,
  motionGate with verdict "accepted" and evidence containing path and sha256
  of the reviewed sequence. For scenery specify preparation "native" or
  "prepareScenePixels" and include the isolated edge comparison.
- views contain distinct desktop 1×, desktop 2× and mobile 1.5× captures.
  Each view has mobile (boolean), camera (zoom, width, height from game data),
  capture (path and sha256), and draws. Each draw has asset (source path),
  crop [x,y,width,height] in source pixels, dest [width,height] in native
  raster pixels after canvas transforms, and smoothing false. Include every
  use. For prepared scenery measure the cached plane's final blit. Keep the
  original preparation trace separately. See tests/build/art-check.test.js
  for structural tests and tests/browser/art-trace.mjs for direct image draws.

The frozen 9a40dd0 list permits unchanged historical bytes only. Never extend it.
The release check validates supplied records and hashes. It cannot establish
that every state appeared, detect a renderer-only regression or judge quality.
Run the affected browser scenes again after renderer changes. For Pattern
Nursery run npm run art:nursery with Playwright and Chrome available. This
strict diagnostic samples the arrival look-up view, including the built phone
version, and exits nonzero on mismatches. Supplement it with all moving states,
offscreen blits and each chamber before signing off.

## Layer separation gate for every campaign slice

Reject a flattened environment even if a still looks finished. Compare the scene to Ember Freight and Inside the Clockwork at equal zoom. Inspect the source and native planes alone. Record draws for independent far and middle scenery, world-locked architecture, terrain, local trim, mechanisms and actors. Check horizontal travel, vertical ascent and reversal with the latest skin at 1×, 2× and phone scale. Verify distinct displacement, complete coverage, grounded pillars, anchored sockets, clear interactions and intentional foreground occlusion. Check both edges of transformation regions. Fail if precomposed gameplay art replaces any of these systems or a fallback reintroduces it.

## Whole-scene review

Apply this blocking check to every changed room, including story-only additions, reused sprites, audio cues and render-only changes. A native-density sheet can pass its source review while the scene fails. Keep the previous version playable until the scene passes. Review one change in one room before extending a motif across chapters.

1. Capture the existing and proposed room at matched camera positions, skin, zoom and gameplay states. Record ordinary entry, approach, trigger, motion and aftermath, including what the player sees when walking past without stopping. Show the full frame with HUD at 1×, 2× and phone scale. Include relevant water levels, camera extremes and moving occluders. Crops and forced fixtures can diagnose an issue. They cannot approve a scene.
2. Give an independent reviewer the unlabeled gameplay first, with hints off and no proposed story explanation. Ask what changed, what caused it, what can be touched, what seems dangerous and where the eye goes next. Save the first answer before disclosing intent. A mystery may leave motives unresolved. The physical event must make sense immediately.
3. Trace every moving part to a visible source, mount, support or demonstrated force through its entire stroke. Follow material from input to destination. Explain the timing and viewpoint of every sound. Verify depth, human scale, light direction, contact, atmosphere, material finish and occlusion in motion. Test changes in waterline and gravity. Ask why a person in that room would build or use this object there.
4. Compare with the unchanged scene. Name the specific information gained and what it cost in readability, composition and pacing. Reject ambiguous pickups, apparent hazards, unexplained floating parts, disconnected gestures, generic overlaid tokens, and anything that weakens an existing reveal. If the unchanged room reads better, keep it. Prefer an existing machine changing in response to play.
5. Record a separate verdict per room. Any missing evidence, failed physical explanation or unresolved design objection blocks publication of that change. Remove or redesign the addition and repeat the blind read on fresh play footage. A successful puzzle route or technical audit cannot override rejection.

### Required scene record

- Room, change, baseline revision, candidate revision and matched evidence paths
- Independent reviewer and their first unaided reading
- Trigger, source, physical path, destination and persistent result
- What reads as interactive, dangerous or decorative on desktop and phone
- What the changed scene adds, what it obscures and which version the reviewer prefers
- Scene verdict (accepted, rejected or pending), reasons and any retest evidence

### Calibration from the fourth-chair rollback

Reject a bucket drawing water inside a flooded chamber, a stamp that reads as a stray ball, a detached bell with no visible striker, or a tool moving without a machine. Adding a thin bracket fixes contact alone. It cannot supply missing purpose. The sewer Orb is a useful contrast. Its arms make three visibly distinct supplies, each falls into reach, and the player uses the actual objects.

## Puzzle review

[Gameplay design veto](GAMEPLAY-GAUNTLET.md) is a prerequisite. An attractive image or a scripted clear cannot overturn a failed puzzle critique.

## Environmental motion

Stylized visuals and arcade controls still require natural, believable environmental animation. Show the source of force. Plant feet, load joints before takeoff, preserve rigid volumes and absorb impacts through moving parts. A thrown object inherits its velocity at release and follows gravity until contact. Never ease sideways toward a destination in midair without a visible force.

Review at game speed and frame by frame through preparation, release, flight, impact and handoff. Reject sliding contacts, abrupt velocity changes without cause, or a pickup that snaps when it becomes interactive.

## Campaign comparison

Before approving any new or revised Fall & Chase room, include matched, same-zoom gameplay frames from Ember Freight and Inside the Clockwork in the evidence. Give the reviewer unlabelled play first. Then require a direct comparison with both references. Missing comparisons block approval, even with native crops and successful routes.

- Follow one exposed floor span and one vertical traverse. Mark repeated motifs, end caps, corners, changes in material, buried supports and grounding. Reject identical conspicuous repeats and disconnected platforms without visible suspension.
- Compare silhouettes and light across distance, middle, fixed structure, walkable edges and near occlusion. Mask each layer in turn. Repeating a middle strip as foreground does not establish a distinct plane. Reject props whose top face or horizon contradicts neighbouring tread surfaces.
- Trace every load from anchor through guides to moving attachment at rest, halfway, full travel and reversal. Mark stationary bracket, rotating sheave and axle separately. Track rope length, tension and tangency. A branch needs visible hardware and a mechanical purpose. Reject generic stroked lines in place of finished fittings and routes.
- Check the entire assembly at gameplay scale before accepting reused parts. A reused crop needs a matching material, viewpoint, mounting and moving boundary. Commission a dedicated part if these do not match.

### Rotating hardware veto

Before approval, isolate the moving material. Label the axle, bearing, yoke, rails, belt exits, spoke area and outer rim. A freely turning gear can carry teeth. A fixed fork, fastener, chain stub, shadow, highlight on a housing or surrounding chassis moving with the wheel rejects the scene. A round crop is insufficient when a bracket crosses the axle.

Capture the actual renderer at rest, several non-quarter-turn angles, reverse and return to origin. For a travelling assembly subtract its carriage translation first. Compare native pixels against independent stationary regions. Require zero changes on fixed parts, visible change on the rotor and exact recovery when reversing to the same angle. Inspect successive poses enlarged. Also check the complete installed mechanism in play, including both cable tangents. A still showing good contact cannot pass motion. Reference test in tests/browser/suncrane.mjs.
