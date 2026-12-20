# Erik and Baleog, revision 166

## Sources and extraction

The new erik and baleog guides, prompts and raw ImageGen sheets are stored here. Each pose is generated whole. Retain 165 armor, shield and olaf4 sources for ladders and Olaf. The extraction grid uses 80 × 80 runtime cells and two world units per native pixel. Rebuild the inputs with an output directory present.

```
node tools/art/vikings/baleog163.mjs guide166
node tools/art/vikings/guides166.mjs
node tools/art/vikings/extract165.mjs 166
node tools/art/vikings/proof165.mjs 166
node tests/browser/motion163.mjs 166
node tests/browser/ladder157.mjs 166
node tests/browser/swim165.mjs 166
```

The new keyer rejects ambiguous blue steel only next to strong teal. Isolated transparent samples surrounded by four inked neighbours use a local median. Registration records every changed pixel including eye edges, pupils, pinholes and the one-pixel bowstring traced between generated limb tips. Look poses keep the tilted eyes. Erik’s trailing beard reaches the boot tops at rest and swings back during movement.

## Review

Independent source and aesthetic review accepted the native density, eyes, cloth coverage, beard and string after pinhole cleanup. Independent motion review initially rejected the empty bow and staged sequence. The revised sequence uses six frames with a fast initial snap. Only the live projectile supplies an arrow. During launch, its rendered position eases from glove height to the established collision lane over 160 ms. Collision and puzzle timings are unchanged.

The final motion and runtime visual gates passed on game captures at 1×, 2× and mobile 1.5×. Reviewers inspected frame strips. The bow test runs 17 simulation ticks, checks a single shot throughout, and captures all six keys. The walk preview slows down the captured steps for inspection. Ladder stop and reverse tests reported zero mismatches. See visual-gates.json for the reviewed hashes.
