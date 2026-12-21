# Erik walk correction 168

Only the first eight complete Erik poses are new. The other source cells in erik-raw.png are unused. Revision 167 supplies all other poses as described in its review. The gallery switches guides and raw sheets by action.

The earlier rear swing brought the fist through the gold tie. The guide raises the streaming beard and lowers the swing at the hip. The regenerated poses keep a dark edge between them. The extractor checks possible sampling origins for pinholes before the existing local eye and transparency repair pass. The tests track three knuckle pixels and a shadow boundary on each pose and compare all untouched cells against 167.

## Rebuild and inspect

Use the checked-in raw sheet and prompt with the native guide. Run the following commands from the project root.

```
node tools/art/vikings/guides166.mjs clear
node tools/art/vikings/extract165.mjs 168
node tools/art/vikings/proof165.mjs 168
node tests/browser/motion163.mjs 168
node tests/browser/motion163.mjs 168 2x1xmobile --erik-turn
node tests/browser/swim165.mjs 168
node tests/browser/ladder157.mjs 168
```

The walk GIF uses 110 ms per key for inspection. The turn contact sheet records 120 simulation ticks at 60 Hz with the other two crew members parked outside the route. Erik starts right at tick 6, reverses at 44 and releases the direction at 82. The same motion and rendering code runs in both directions.
Independent art and motion reviewers accepted source density, runtime and aesthetics for 56d6ebe2 at 1×, 2× and mobile 1.5×. The near cuff is partly concealed, but the fist stays distinct beneath the beard through the crossover and the rear swing clears the gold tie at the loop boundary. No blocking findings remained after reviewing the unobstructed reversal.
