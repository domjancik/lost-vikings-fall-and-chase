---
name: cooperative-world-design
description: Design and validate thoughtful Lost Vikings worlds with novel physically legible mechanisms, escalating cooperative puzzles and recoverable platforming. Use for level concepts, story/environment arcs, puzzle implementation and critique.
---

# Worlds whose machines explain the puzzles

Ember Freight is the user's explicit quality bar: palpable heat and danger,
well-made active robots, beautiful layered city scenery, and a rewarding sky
reveal after climbing above the buildings. Keep that atmosphere and pacing when
introducing new mechanisms; novelty must retain clear threats, readable materials
and earned changes of view.

Start with why this place exists, what its mechanism processes, why it obstructs
the crew and what changes when they leave. The opening is set in the Vikings’ own time: a lived-in Norse alehall, familiar
people and period materials. Modern pubs, neon, arcades and electricity do not
belong in their home world. The recovered uncanny object introduces the unknown.
The broader arc descends into machines and deeper systems/cyberspace, then
reaches a meaningful higher reality;
each new environment should express a new idea, not rename an old level. Serious
worldbuilding can live in architecture, machinery, wear and consequences instead
of long arbitrary lore blurbs. Human service doors, stairs and workspaces keep
the adult Vikings to scale beside enormous machines.

Use visual brainstorming to discover spatial mechanisms when helpful. Compare
concepts by causal clarity, new player verbs, contribution of all three heroes,
challenge pacing, recoverability and feasible high-quality animation. Keep
original concepts/prompts; generate runtime assets separately at native density
using [native-sprite-art](../native-sprite-art/SKILL.md). Brainstorm pictures are
not pixel-density-approved sprite sheets. Apply
[grounded-parallax](../grounded-parallax/SKILL.md) to depth layers.

Choose a distinctive core mechanism and evolve its use:

1. A safe commissioning area teaches one physical relationship through action.
2. A constrained application needs two abilities and shows their consequences.
3. A short combined challenge needs planning, positioning and timed execution.
4. An earned release/reunion lets all three reach the same exit.

Erik jumps, runs and bashes; Baleog shoots at range and cuts with a sword; Olaf
blocks/deflects, supplies a raised-shield walking plane and floats in drafts or
fluids. Cooperation comes from position, timing, carrying/support, redirected
forces and shared machinery. Do not merely assign three colored switches or
change what opens the same-looking box to force a different Viking. Material and
construction must clearly explain which action works: a soft exposed rope, an
armored arrow shutter, a cracked masonry plug, a pressure-driven diaphragm.
Any deviation from an established visual rule needs an unmistakable construction.

For each action, document input -> local mechanical change -> continuously
animated transfer -> observable result. Trace actual ducts, shafts, cables and
gear contacts. Inventive puzzles may need thought; they must not need guessing
invisible flags or arbitrary author intention. Keep hints hidden by default;
state animation and environmental structure should explain progress.

Challenge comes from increasingly demanding combinations, not long waits or
unannounced rule changes. Give waiting/parked heroes safe positions. Build recovery
floors, reversible controls and persistent commissioning progress where sensible;
failure should allow a readable retry rather than a softlock. Tune traversal and
hazards against real movement acceleration/jump envelopes. Show each hazard's
warning, active interval and recovery; examine simultaneous risks and switch time.

Before publication, independently critique puzzle causality, active/completed
state visibility, grounded machinery/enemies/posts, adult scale, connection ports
and every movement envelope using [VISUAL-REVIEW-GATE](../../docs/standards/VISUAL-REVIEW-GATE.md).
Use normal controls for a complete route with all three alive, plus relevant
failure/retry and state captures at 1x/2x/mobile. A successful flag, debug teleport
or static spawn screenshot cannot establish clearability or visual quality.

## Transformation rooms

Write a traveller-by-chamber matrix before drawing. Give each traveller a
recognisable silhouette, retained personal detail and distinct way of
manipulating the same physical system. Show one solo opportunity, a pair
handoff and a three-person solution. Explain access through reach, load,
clearance or momentum. Demonstrate the rule with a safe first interaction.
Storyboard an object crossing the field, partial activation, retreat and
recovery. Review the moving pilot with all three visible before multiplying
costumes. Keep regional palettes distinct under the same material lighting.

## Depth plan for the first playable build

Include a pass diagram in the puzzle brief. Mark inert distance, middle scenery, mounted architecture, terrain contacts, interactive parts, actors and foreground occluders. Identify what moves with the camera, what grounds the puzzle and which silhouettes must stay readable during each handoff. Use the campaign engine and shared renderers from the start. Reject a single illustrated playfield even for a short slice. Apply grounded-parallax before art production.

## Story changes to existing rooms

Apply the [whole-scene review](../../docs/standards/VISUAL-REVIEW-GATE.md#whole-scene-review) before sign-off. Start with the unchanged room and identify the player observation worth adding. Sketch how a local actor or existing machine can produce it. State why it happens here, why now, and why the player should notice. Preserve the established focal point and any quiet reveal.

Prototype one room first. Show an independent reviewer ordinary play without explaining the lore. Record their interpretation of cause, interaction and consequence. Reject an unexplained symbol, an apparent objective with no interaction, or a visual metaphor that only works after reading the pitch. A repeated motif must earn its place in each room. Leave the room alone if it already tells the story better.

## Puzzle review

Apply the [gameplay design veto](../../docs/standards/GAMEPLAY-GAUNTLET.md) before art. Map simultaneous roles and draw the load path. Remove each participant in turn. Replace a list of solo triggers with a shared moving system. Require a vertical route that reveals new space, a reason to revisit a height, and a safe retry. Keep the same form, controls and physics across every appearance. Only Lemming job items change available work.

## Environmental motion

Stylized visuals and arcade controls still require natural, believable environmental animation. Show the source of force. Plant feet, load joints before takeoff, preserve rigid volumes and absorb impacts through moving parts. A thrown object inherits its velocity at release and follows gravity until contact. Never ease sideways toward a destination in midair without a visible force.

Review at game speed and frame by frame through preparation, release, flight, impact and handoff. Reject sliding contacts, abrupt velocity changes without cause, or a pickup that snaps when it becomes interactive.

## Reference discipline

Build the Fall & Chase reference packet from Ember Freight hardware and routing and Inside the Clockwork architecture and mechanisms. Exclude legacy campaigns and rooms under review. Follow the campaign comparison in docs/standards/VISUAL-REVIEW-GATE.md and operating range checks in docs/standards/GAMEPLAY-GAUNTLET.md. Prototype linework and borrowed kit pieces require an explicit production replacement or a verified match before release.

## Returning character controls

Start with the defining locomotion, momentum and contacts of the supplied character reference. Preserve those across hosts and rooms. Let the target determine what a tool pulls and highlight that target before activation. Use one familiar action for the same verb. Do not introduce a second button, room-only speed change or invisible position lock to force an intended solution. Verify idle, careful approach, moving activation, reversal, release, an early miss and a retry with both touch and keyboard.

## Mechanics across rooms

Start with the [shared mechanic owners](../../docs/ARCHITECTURE.md#shared-campaign-mechanics). Give rooms targets, forces and geometry. Keep actions, cooldowns, ladder handling, transformation cleanup and shot travel shared. Describe the visible reason and reset condition for any exception and prove both in the [cross-room veto](../../docs/standards/GAMEPLAY-GAUNTLET.md#cross-room-consistency-veto). Show the consequence of a distant action with the shared reveal clock.

### Shared fields and late chapters

Resolve field membership once from geometry and a consistent actor reference point. Pick the transformation from the field's cast after resolving membership. Every Viking crossing the same patch must transform, including during a ladder climb and when a moving patch sweeps over a stationary hero. Use reach, momentum and useful abilities to differentiate routes. Test every actor against every patch.

A late chapter must change the problem as it progresses. Require a second use of the same geography with different consequences, an opportunity to combine forms across a boundary and a recovery path for a missed ride. Repeating an aim at another height counts as one puzzle. Attempt the endgame machinery from spawn before signing off the opening.
