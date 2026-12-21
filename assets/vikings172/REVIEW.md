# Rear-view climbing

One full stride covers two rungs, or 52 world units. Four distance keys at 150 units per second yield 11.54 pose changes per second. A fifth drawing lands on the top deck. Actor movement and collision stay continuous. The drawing and its UI share one nearest contact, up to six world units away from the snapped simulation position. The prior 26-phase function stays available to reproduce historical sheets.

## Reproduce

1. Run `node tools/art/vikings/guide172.mjs`. The 48×56 native guides use a 36-pixel standing reference in the left column. The 80×80 runtime cells have origin (40,48). One native pixel spans two world units.
2. The archived ImageGen result for guide.png and prompt.txt is raw.png. Run `node tools/art/vikings/extract172.mjs --base` and `node tools/art/vikings/armor172.mjs` to reconstruct the second guide.
3. The second guide armor-guide.png and armor-prompt.txt produced armor-raw.png. The earlier rejected-density.png attempt is retained for comparison only. Its detail was too fine to survive on the native grid.
4. Run `node tools/art/vikings/extract172.mjs` then `node tools/art/vikings/proof172.mjs`. The extractor samples complete cells. Registration records list phase offsets and the two preserved teal samples at the edge of Erik’s trousers. Comparison columns show standing, prior climb, four new cycle poses and the deck pose.
5. Run `npm test`, `node tests/browser/ladder157.mjs 172d` and the built gallery test. The capture scripts use PLAYWRIGHT_PATH and CHROME_PATH.

## Review

The initial review caught holes in teal cloth, near-gray armor, blocky boots and obscured hands. The revised artwork uses clear lateral grips, plain belts seen from behind, blue steel and brown leather. The original guide remains the source of Erik, the overhead climb and the deck poses.

The four solo states were checked at 1×, 2× and 1.5× phone zoom. All 26 input phases were sampled. Every stop held and every reversal matched. Hand and boot contacts were measured against the rendered rungs during the loop. The final step plants a boot on the deck without claiming a handhold above the ladder. The GIF places four separate 2× game captures side by side at game speed. No passenger was tested during climbing.
