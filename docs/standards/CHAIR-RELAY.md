# The Fourth Chair — timed spark crossing

Baseline e3f03fe. The old direct climb to a single gap gave a 1.85 second clamp timer. The new feed doubles back around the lift. Olaf has to cross the lower break, thread the moving jaws, read the discharge on the upper gap and leave the last clamp before its shoes meet.

## Design and recovery

1. The lower terminals and the open channel through the press show the route. The shoes close on their own rails. Sparks grow on both coils before the red current connects them.
2. Use the same direction and Arc inputs as One More Thing. The shared sparkInput, launchArc and flyArc own inertia, takeoff, gravity and recovery from an ordinary miss. A live pulse visibly repels the flying charge. Contact with the press discharges along the rail to the previous terminal.
3. There is no vertical conductor at the old shortcut. Olaf opens the circuit, Erik crushes and holds the jack, and Baleog has to time his shot. Each missing operator still fails the rescue.
4. Both added hazards stop on loss of power. A late shot lets the wire reconnect. The spark can retry from the cut socket. A successful rescue leaves the return path quiet. Use at either edge of the brass junction draws the spark into the pivot before the blade swings.
5. The lower and upper runs frame the same coil and lift from different elevations. The lift passes in front of that circuit on the way to the horizon.
6. The distinctive move is climbing with the opening press, jumping through the pause in the discharge, then taking the last arc on the run.

## Verification

The 120 Hz replay sampled 87 start times for each hazard over 2.9 seconds. The press gave 1.67 seconds clear and 1.23 blocked. The upper jump gave 1.63 seconds clear and 1.27 blocked. These are simulation windows for a committed input from the terminal. The final approach clamp closes in 0.95 seconds. The route intentionally hits both hazards before clearing them at 30, 60 and 120 Hz. Unit coverage includes changing operators during rejection, a missed arc, a stalled final launch, the early rebuild route and the safe return.

Source gate accepted. Original fittings in assets/nightshift/fittings.png retain native 35 × 35 sockets, 38 × 11 shoes and 34 × 36 coils at two world units per texel. The red discharge uses the shared spark filament. No new art or composite planes.

Compare local output/before-relay/Z with output/chair/Z for Z equal to 1, 1.5 and 2. Follow lowerArc, pressShut, recoil, grounded, winding, pulse, short, repelledArc, highArc, clamp, arc, quiet, return and ascent. The review receipts use imagegen90 with vikings173 Erik and vikings168 Baleog and Olaf. Desktop runs at 1280 × 720 and emulated touch at 844 × 390. The first review caught clearance below the coil and the return prompt under the picker. The revised assembly seats the coil against the wire, supports both outer elbows from the lift guide and leaves room beside the picker.

Independent review — runtime, aesthetic, gameplay and whole-scene gates accepted after retest. The reviewer read the route and hazards without a walkthrough and confirmed terminal support, sightlines and the quiet return. The input replays cleared the full fight and ending at all three zoom settings. No physical phone or human reaction-time test was performed.
