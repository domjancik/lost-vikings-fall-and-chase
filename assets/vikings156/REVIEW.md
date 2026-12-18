# Motion review 156

Keep the retained ImageGen surfaces from vikings90 and olaf111. Each 80×80 cell represents 160×160 world units, with a roughly 36-pixel adult, origin (40,48), exclusive sole 70 and overhead disc centered on row 30. Preserve the moving whole-pose upper body. Redraw articulated knees, shins and rolling boots on the native grid with consistent front and back materials. Inspect the contact opposite the initial contact, both passing poses, the loop seam, ladder reversals and shield transitions.

Rebuild with `npm ci` and `node tools/art/vikings/compile-motion156.cjs`. The compiler uses the retained registered poses directly, preserving existing ImageGen lighting and editing joint coverage and equipment at native size. No new generative prompt was used.

Pass 1 rejected the original walk depth, missing sword, and shield state changes. Pass 2 rejected the broken arm rows and folded knee. Pass 3 retained a leather stripe on a bent thigh. Pass 4 cleared these issues. See gait-review.md and runtime-review.md and the three retained browser strips beside this file.
