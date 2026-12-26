# Speech bubble grid

Frame and portrait placement uses the game framebuffer. Snap the outer bounds to world cells, using two frame texels per world cell when zoom or limited space requires a compact panel. Draw lettering at integer device-pixel coordinates and pitch on the labels layer. Reveal by character count after wrapping the complete line.

- Source gate passed. Existing native portraits and bitmap glyphs are unchanged.
- Runtime gate passed. Run `node tests/browser/dialogue-roll.mjs --matrix` after building. Check the tavern, workshop and finale at all three zooms. Run `node tests/browser/dialogue-grid.mjs` for physical stroke widths at display densities from 1 to 3 including 1.25 and 1.5.
- Scene gate passed for the reviewed opening lines. Independent review caught oversized panels and a selection marker overlapping Knut. Rechecked after compacting the panel and masking lower-priority labels under its cloth. Names remain small at mobile 1.5×.
