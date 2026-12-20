# Complete pose review 165

The default and imagegen90 skins share these seven atlases. Each 80 × 80 native cell uses root (40,48) and two world units per pixel. Adult standing heights are roughly 36–38 pixels with the sole ending before row 70. The overhead shield supports riders at row 30. The original 163 files remain the previous release and guide references. Legacy skin choices are unchanged.

## Inputs and rebuild

Each raw PNG and its matching prompt and input guide share a filename stem. The first transparent generations were overly detailed. Revision 2 established the coarse grid and 4 uses stronger gaze, clearer passing boots and an articulated hand guide. The ladder inputs were paired in armor and shield to keep density consistent. These five final opaque ImageGen sources supply every pose. No procedural body, equipment or face enters the extraction. The compiler may select an entire pose twice for reversing an action, or reference a complete climbing pose in the fallback atlas.

Run the following from the repository root after installing dependencies. Only the final two commands are needed to reproduce the runtime PNGs and proof from retained raw art. The guide steps are included to reproduce the inputs to ImageGen. New model calls may vary.

    node -e "require('fs').mkdirSync('output',{recursive:true})"
    node tools/art/vikings/erik163.mjs guide165
    node tools/art/vikings/baleog163.mjs guide165
    node tools/art/vikings/poses165.mjs guide
    node tools/art/vikings/poses165.mjs grid
    node tools/art/vikings/poses165.mjs ladder
    node tools/art/vikings/poses165.mjs refine
    node tools/art/vikings/poses165.mjs look
    node tools/art/vikings/extract165.mjs
    node tools/art/vikings/proof165.mjs

Registration uses a uniform native pitch for each sheet, searches sampling phase and translates whole poses. The solver uses older silhouettes and joint positions to score candidates. It constrains soles, the rider plane and ladder contacts. The registration log records each selected cell, phase, translation and individual exception. Corrections are limited to stray pixels from the look guide, a disconnected stud between helmet horns and single-pixel shield holes. The teal background key preserves steel shading. The provenance test compares every output pixel of every distinct pose against a fresh sample from the recorded raw source.

## Review evidence

Independent art reviewer accepted native source, runtime and aesthetic gates for 165e. Earlier failures included fused passing boots, weak eye contrast and fine-grained ladder shading. Final poses retain hand highlights, warm knuckles, thick trouser forms, metal and wood grain. Shoulder supports replace a helmet-mounted post on the raised ladder. A second pass removed a detached stud and a final chroma pass removed residual turquoise pixels. See poses.png and the mirrored strips.

Independent motion reviewer accepted the same three gates for 165e. Checked leg exchange, gaze, shield registration, rider contacts, both directions and all eight swim keys. The 160-frame browser playback showed two complete swings with six 40 ms keys and two shield strides. Gameplay timing and attack collision are unchanged. Gait.gif shows matched keys for inspection. Strike.gif slows the six attack keys to one quarter speed with a pause at recovery.

The controlled scene fixtures cover 1×, 2× and mobile 1.5×. Rider strips check visual contact in staged poses. Ladder tests use actual movement, stop and reversal input on mid-ladder rungs. Swimming strips are staged in the Drowned Regulator. These are animation checks, not full campaign playthroughs or physical device tests.

Run npm test, npm run build and npm run release:check. With Playwright available via PLAYWRIGHT_PATH and optionally CHROME_PATH, run tests/browser/motion163.mjs 165e, tests/browser/ladder157.mjs 165e, tests/browser/swim165.mjs 165e and tests/browser/gallery165.mjs using Node. The gallery shows the current guide, corresponding raw source and registered pose for each action.
