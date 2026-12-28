# The Hanging Gardens · chapter 11

The counterbalanced planters lift the glider while Dizzy loads the opposite arm and the Prince holds the brake. Releasing early rewinds the beds. The far planter opens the palace door. Inside, the Prince reaches a second gate from above. His weight lowers the gold grip until the pawl seats. Releasing early returns the mechanism and leaves a clear route back to the first cornice. A water bucket descends as the final bed rises to the observatory.

## Play checks

- The full input replay includes a missed glide, umbrella recovery and a second trip. All three travellers must reach the roof. The lift returns for anyone left behind.
- At 30, 60 and 120 Hz the Prince catches all three lips, pulls up, fails a rush, crosses carefully, lowers to hang and releases. Holding Down once cannot also let go. The raised grille stops an upward jump without side ejection.
- Early versions allowed running through raised spikes for one heart and jumping through the lifted teeth. Both were reproduced independently. Both now have regression coverage in [echo.test.js](../../../tests/unit/echo.test.js).
- After a build, run `node tests/browser/gardens.mjs 1`, then repeat with `1.5` and `2`. This plays the route through the input handlers with fixed simulation ticks. The 1.5× run uses simulated touch. The full set of camera captures and draw traces goes under `output/gardens/`.

## Visual checks

The native source review uses the existing garden, palace and observatory sheets at their original detail pitch. Compare the garden lift with the bearing and winch silhouettes in Inside the Clockwork and Ember Freight. The far skyline, mid-distance bridge, fixed masonry, pulley runs, beds and crew remain separate. The castle uses the same colour treatment and native sampling as its source materials.

The rejected pass had a wheeled cart in midair, intersecting sheaves, coarse vines, apparent spike contact during a careful step and a phone selector covering the instrument. The revised water bucket runs opposite the planter. Look for their crossing in the centre of the shaft. The instrument has four empty rows below the plinth in the source sheet. The visible base must meet the roof at world Y 510.

[Step plates at 2×](spikes-2.png) · [Hanging grip at 1×](hang-1.png) · [Passing loads on touch](pass-1.5.png) · [Roof contact at 2×](crown-2.png)

Independent gameplay, native rendering and whole-scene reviews accepted after fixes. All three zooms cleared the chapter. The final contact check used still captures.
