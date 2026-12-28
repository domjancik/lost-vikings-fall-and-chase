# Campaign ladder landings

The shared cycle renderer owns the landing grips. Each room still draws its own ladder body. The upper rail columns meet the 24-pixel rung tile at 0–3 and 20–23. Full grips occupy 24 × 23 native pixels (48 × 46 world units), with an eight-pixel opening. The two short Clockwork flights attach directly to the assembly using the crown and base of each grip. A neighbouring flight takes priority over an overlapping grip. The gear entry has no landing.

* Native art pass. The hand-authored grid in scene-render95.js is the source. It uses the rail's copper ramp, dark outline and bright pin heads. No resampling or external art step.
* Runtime pass. Checked 1× and 2× and mobile 1.5×. The real climbing sequence in tests/browser/ladder157.mjs checks the paired, adjoining and short fixtures, rung positions, deck contact, stops and reversals for the three heroes and raised shield. No changes to collision, animation keys or input.
* Scene review. Compared 26 initial ladder placements across 11 campaign rooms. Independent visual comparison found no new obstruction or lost supports. The Orchard upper landing remains partly under the HUD at 1×. Dynamic ladders share the same renderer but were not individually captured.
