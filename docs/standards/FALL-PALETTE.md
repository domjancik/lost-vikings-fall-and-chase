# Fall & Chase background treatment C

Use 64 colors per independently moving background plate. Use a 4×4 Bayer
matrix at 76% strength in native source coordinates. Quantize after recovering
the native grid. Skip dithering at hard edges and alpha boundaries. Leave
actors, mechanical parts, collision tiles, optical effects and HUD alone.

Store the untreated native PNG in assets/palette-source under its existing
relative path. Run node tools/art/fall-palette.mjs from the root and use
--check to verify byte reproduction. Mixed sheets use explicit crops so the
palette budget never crosses between rooms or into a gameplay sprite. Keep
the existing deployment path. Only the prepared files ship.

## Campaign review

The reference was the user-selected C preview for the freight roof, aurora
and sunrise. The source and runtime reviews accepted all 27 PNGs. Compared
source and processed planes, then held the game at matched states with the
current hero skin at desktop 1× and 2× and touch 1.5×. The independent
reviewer checked the HUD and actor views after a first scenery-only pass.
These are still comparisons. Parallax motion and rendering code are unchanged.
The pattern is baked into each source pixel, with no screen-space noise or
runtime quantization.

| Room or set | Independent first reading and scene decision |
| --- | --- |
| Tavern and sewer | Accepted. The bar and lit supplies retain their contrast. Only rear masonry and the recessed bay are treated on the sewer sheet. |
| Regulator, Momentum and Clockwork | Accepted. Pump across water, crank, ladder and hanging half wheels still lead the eye. |
| Freight, Warden and the magnetic rooms | Accepted. The shot line, walker, wheel and lifts stay distinct from the industrial skyline. |
| Cycle of Depths | Accepted. The cyan tank and bridge stand out against the arches. |
| Orchard and Nursery | Accepted. The fruit wheel and clock hub remain readable. The busy cyan entry is present in both versions. |
| Kingdom, Gardens and the third Echo room | Accepted. The flooded lift, column steps and bell retain separate silhouettes. |
| Weight of Nothing and Unfinished Kingdom | Accepted. The dark vector area still dominates its room. The scaffold overlap predates this pass. |
| One More Thing and Fourth Chair | Accepted. The energy beam, furnace, ladder and airborne platform stay distinct. The compressed sunrise was retained for consistency at the user's request. |

For subsequent changes review new captures and refresh only affected receipts.
The earlier concept and prompt references remain in the prior receipts where available.
