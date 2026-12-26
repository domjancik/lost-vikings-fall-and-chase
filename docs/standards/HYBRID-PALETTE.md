# The Fall & The Chase · G

Set `fallPalette` in config/release-manifest.json to `G` for the hybrid finish.
Use `C` and rebuild to restore the previous release treatment. Run
`npm run build`, `npm run release:check` and `npm run dev -- --dist` to inspect
the deliverable. The source server without --dist shows the C baseline.

## Preparation

Keep the native foreground sources at their normal asset paths and the
untreated native planes in assets/palette-source. The earlier
[background pass](FALL-PALETTE.md) remains the fallback. The G build reads
the untreated originals, never the dithered C plates. Never copy dist back
over a source. No extra image downloads or per-frame processing are needed.

Register sheets in tools/art/hybrid-palette.mjs using stable level IDs.
96 common material colors cover steel, wood, masonry, brass and illumination.
Each room gets 32 more sampled from the visible background pixels, including
any slots reserved for small local accents. Foregrounds and backgrounds use
the same colors. Reusable materials such as cables, ladders and terrain use
the common set. Art borrowed from another room retains its home palette,
including the workshop in The Fourth Chair. Shared tiles keep their finish
wherever they are drawn, including legacy rooms. Actor sheets, interface,
particles and lighting are outside the pass. This is an art budget per
sheet, not a cap on final screen colors.

Split Echo rows by room before sampling. Keep the sewer and Nursery masks
from the original plane manifest. Preserve alpha and the native grid. Keep
the ordered pattern on native coordinates and suppress it on edges and
bright highlights. Check transparent openings and moving surfaces.

## Review record

The source and runtime gates passed for this color-only build. Existing
source art receipts remain mandatory. The additional release check pairs
untreated and emitted pixel hashes in config/art-reviews/palette-g.json.
After an art change, inspect affected source and processed sheets, repeat
matched gameplay review, then refresh only the approved fingerprints.
PNG compression may differ between hosts.

The independent reviewer hybrid_read compared the prior treatment with
G at 1× and 2× desktop and 1.5× touch using the current Viking skin. The
first pass failed. The second passed the aesthetic and whole-scene color
review. These comparisons cover still frames, with movement and inventory
checked separately in the browser smoke test. No animation timing changed.

| Rooms | First reading and decision |
| --- | --- |
| Alehall and Lamplighter | Crew, benches and brick refuge read. Dirt has extra texture. Accepted. |
| Regulator, Momentum, Clockwork | Wheel, crank, hanging gear and ladder read. Reserved greens recover some muted moss. Accepted. |
| Freight, Warden, Orbit, Lode and Depths | Threats, gears, lift and suspended platforms separate. Second pass restores the steel deck. Mild pattern on posts remains. Accepted. |
| Orchard and Nursery | Red fruit merged into brass. Local reds and yellow now separate it. Saw and weight remain prominent. Accepted. |
| Echo rooms | Waterline, wheel, columns and pulleys read. Adjusted greenery in the second pass. Accepted. |
| Weight of Nothing and Unfinished Kingdom | Black vector regions predate this treatment. Cart and scaffolding remain distinct. Accepted. |
| One More Thing and Fourth Chair | Blue sky, energy spark and hearth stand out. Reserved sunlight and protected highlights removed pinholes from the sun. Accepted. |

[Matched campaign frames](../../config/art-reviews/palette-g/overview.png)
show C on the left of each pair and the accepted G on the right.
