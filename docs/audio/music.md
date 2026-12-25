# The Fall & The Chase music

OpenAI Sound generated the instrumental palette audition and original stereo performances from text. No reference audio, extracted samples or game melodies were supplied. The audition guided the instrument descriptions in subsequent prompts. These are rendered tracker-style recordings. They require no tracker player.

## Reference and direction

The [Genesis manual credits](https://segaretro.org/images/7/7d/The_Lost_Vikings_MD_US_Manual.pdf#page=15) distinguish Charles Deenen’s original Super Nintendo music from Matt Furniss’s Genesis music. In his [Sega-16 interview](https://www.sega-16.com/2010/04/interview-matt-furniss/), Furniss describes working with few voices, mixing sampled drums with FM sounds and using spare channels for spatial effects. That suggests a useful constraint for this campaign. Give each sound a distinct attack and leave room between them for the player’s actions.

## Campaign score

Open Sound during play to see the current title. The [music controller](../../src/audio/fall-music.js) uses stable room IDs from the [campaign order](../../src/campaigns/machines/cycle-order.js).

| Theme | Starts at | Stable IDs or phase | File |
|---|---|---|---|
| Tavern Tumble | The Familiar Hearth | 11 | tumble.mp3 |
| Sluice Shuffle | The Last Lamplighter | 10, 4 | sluice.mp3 |
| Ratchet | The Momentum Works | 2, 3, 7, 5, 8, 9, 0, 13, 12 | ratchet.mp3 |
| Pursuit | The Drowned Kingdom | 14–19 and the opening of 20 | pursuit.mp3 |
| Resistance | The knock in The Fourth Chair | 20, rise and hoist | resistance.mp3 |
| Homecoming | Knut’s release | 20, free through dawn | homecoming.mp3 |

The two water rooms share one playhead. Sluice Shuffle enters on the hollow drum groove and trades the plucked phrase with a low reed line. The master uses three inputs from the same recording, a four-bar crossfade and a 1.09× rate change. It measures −17.7 LUFS integrated and −1.5 dBTP. The final tavern passage of Homecoming starts only when the party walks through the door.

Run the unit suite and the desktop and touch checks in tests/browser/fall-audio.mjs after building. Use tests/browser/chair.mjs with arguments 1 score or 1.5 score for the finale transitions.

Current prompts and mastering settings are beside the matching MP3s in [fall-music](../../assets/audio/fall-music). Ratchet retains its original 64-second master.

## Resistance orchestral mix

The fight starts on the original groove from commit 7b4efea. The player starts both recordings on the same audio clock at the same offset and blends them over roughly two seconds. Both masters decode to 3,834,240 frames at 48 kHz. Keep their trim, tempo and loop boundaries identical. The groove receives −0.8 dB to match the shared rhythm track.

The first broken pin brings in 32% of the orchestral mix. The jack takes it to 58%, the spark to 80%, and the first power cut to 100%. Rewiring keeps the full arrangement. Release fades both recordings into Homecoming. A missing groove falls back to the orchestral master.

The original performance remains the rhythm track. The second Sound take supplies short brass, cello, drum and swell samples. The arrangement in [resistance.py](../../tools/audio/resistance.py) follows the bass changes and leaves the first eight seconds of the breakdown exposed.

Place both local WAV originals named in [resistance.json](../../assets/audio/fall-music/resistance.json) together. With NumPy, SciPy and FFmpeg installed, run `python tools/audio/resistance.py <source-directory> output/resistance-review.mp3`. Listen through the loop before replacing the campaign MP3. The reviewed mix measures −18.2 LUFS integrated and −1.5 dBTP.

## Original audition and first-pass Sound prompts

### Palette (12 seconds)

> Original 16-bit tracker game instrumental sound palette demo, 112 bpm, dry short low-bit PCM one-shots: rubbery electric slap bass up front, crunchy sampled kit and wood rims joining, a jaunty reed synth answered by clipped brass and a soft glass mallet. Hear each layer clearly entering the playful compact funk groove. Narrow stereo clean line output, no voice or ambience.

### Tumble (78 seconds)

> Original instrumental 16-bit sample tracker game soundtrack loop. A tipsy tumble through a tavern trapdoor into the waterways, playful, crooked and warm. 108 BPM bouncy sample-based funk, loping rubbery slap bass, wood rim clicks, crunchy sampled drum kit, cheeky reed synth call answered by a plunky bright mallet. B-section gives the bass room to show off, then back to the opening hook. Compact dry low-bit PCM one-shots, only a handful of simultaneous channels, catchy with small pattern variations and space for gameplay, clean stereo line output. Continuous steady tempo, start in full groove, reprise the opening groove for the final ten seconds for a seamless loop. No intro, ending, fade, voice or ambience.

### Ratchet (72 seconds)

> Original instrumental 16-bit sample tracker game soundtrack loop. A puzzle inside a huge clockwork freight engine. 120 BPM midtempo mechanical electro funk, propulsive and a little mysterious. Syncopated rubbery slap bass, tight crunchy sampled kick and snare, clipped FM brass stabs, tiny bright mallet ticks, steely staccato synth hook. Opens into a glassy suspended passage then clicks back to the first groove. Compact dry low-bit PCM one-shots, only a handful of simultaneous channels, catchy with small pattern variations and space for gameplay, clean stereo line output. Continuous steady tempo, start in full groove, reprise the opening groove for the final ten seconds for a seamless loop. No intro, ending, fade, voice or ambience.

### Pursuit (64 seconds)

> Original instrumental 16-bit sample tracker game soundtrack loop. A frantic escape through shifting mirror worlds and a dash to face the king. 136 BPM heroic and mischievous breakbeat chase, fast rubbery slap bass runs, dry crunchy sampled kit with tom fills, short overdriven guitar samples, bold brassy synth hook answered by bright little mallet echoes. A sly quieter breakdown builds tension before snapping back to the opening groove. Compact dry low-bit PCM one-shots, only a handful of simultaneous channels, catchy with small pattern variations and space for gameplay, clean stereo line output. Continuous steady tempo, start in full groove, reprise the opening groove for the final ten seconds for a seamless loop. No intro, ending, fade, voice or ambience.
