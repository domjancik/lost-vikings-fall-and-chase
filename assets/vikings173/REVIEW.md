# Shield passengers and Erik transparency

Run `node tools/art/vikings/alpha173.mjs` from the repository root. This uses the retained 167/168 ImageGen sheets, guides and prompts, with the original sampling coordinates in 168 registration. Native sprite size stays 80×80 with two world units per pixel. The alpha pass identifies exterior matte separately from interior fabric and helmet details. Each entry in retained.json records the source cell, x, y and original RGBA. Idle keys use the same registered source and display scaling as 170. No replacement drawing was generated.

Independent art and motion reviews accepted source, aesthetic and runtime. 199 regular and 20 swimming pixels were restored from original renders. The idle cache gains 16 pixels. Existing opaque pixels stay identical. The comparison alternates original and repaired rows. Captured strips cover both facings and zoom settings, with swim strips normalized for comparison. Review was on frame sequences.

Run the following with PLAYWRIGHT_PATH and CHROME_PATH set where necessary.

- `node tests/browser/motion163.mjs 173 1x2xmobile`
- `node tests/browser/swim165.mjs 173`
- `node tests/browser/motion163.mjs 173 1x2xmobile --passengers`
- `node tests/browser/ladder157.mjs 173`
- `npm test`

The Clockwork test places both riders on the raised shield, checks their actual canvas transforms while climbing, pausing and reversing, then tests the loaded top-deck stance. Unit tests exercise individual and combined riders, ladder centering, deck crossing and jumping off. The camera follows the same held ladder key as the actor, with reduced correction near camera bounds. Scenery advances in steps matching the climb cadence during tracking.
