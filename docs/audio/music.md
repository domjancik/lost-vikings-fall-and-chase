# The Fall & The Chase music

OpenAI Sound generated the instrumental palette audition and three original stereo performances from text. No reference audio, extracted samples or game melodies were supplied. The audition guided the instrument descriptions in subsequent prompts. These are rendered tracker-style recordings. They require no tracker player.

## Reference and direction

The [Genesis manual credits](https://segaretro.org/images/7/7d/The_Lost_Vikings_MD_US_Manual.pdf#page=15) distinguish Charles Deenen’s original Super Nintendo music from Matt Furniss’s Genesis music. In his [Sega-16 interview](https://www.sega-16.com/2010/04/interview-matt-furniss/), Furniss describes working with few voices, mixing sampled drums with FM sounds and using spare channels for spatial effects. That suggests a useful constraint for this campaign. Give each sound a distinct attack and leave room between them for the player’s actions.

The audition’s springy bass and crisp mallet attacks carried well on their own. Tumble pairs them with a loose reed-like lead for the fall from the hall. Ratchet trades that bounce for a strict pulse and alternating metallic and glassy sections as the machinery takes over. Pursuit puts rolling drums and quick exchanges between mallets and brass up front for the transformations and final chase.

## Playback and checks

Use the full decoded buffers in `assets/audio/fall-music/`. Each MP3 decodes to the master’s frame count at 48 kHz in Chrome. Campaign IDs follow [the active order](../../src/campaigns/machines/cycle-order.js).

| File | Stable IDs | Frames | Seconds | True peak (dBTP) |
|---|---|---:|---:|---:|
| tumble.mp3 | 11, 10, 4, 2 | 2,560,000 | 53.333333 | −3.1 |
| ratchet.mp3 | 3, 7, 5, 8, 9, 0, 13, 12 | 3,072,000 | 64 | −1.1 |
| pursuit.mp3 | 14–20 | 2,710,588 | 56.470583 | −3.6 |

Local originals (`*-source.wav`) and edited WAV masters remain in ignored `output/fall-music/`. The edit uses one contiguous passage from each take. At the end of each passage, crossfade into the audio immediately preceding its start using complementary squared-sine weights, then rotate left to a quiet file boundary. All frame offsets are zero-based.

| Take | Start (s) | Crossfade (ms) | Rotate (frames) | Gain (dB) |
|---|---:|---:|---:|---:|
| Tumble | 1.350 | 280 | 2,493,255 | +2.1 |
| Ratchet | 0.055 | 52 | 3,067,883 | +4.8 |
| Pursuit | 0.093 | 60 | 2,701,826 | +0.8 |

Soft-limit peaks above 0.70 full scale with a tanh knee approaching 0.82, then encode the 16-bit masters with FFmpeg libmp3lame at quality 2. All three MP3s measured −17.0 LUFS integrated before game gain. Listening checks covered the audition, full takes, complete encoded loops and four seconds on either side of each repeat. The beats carry through the seams without audible clicks or gaps.

## Exact Sound prompts

### Palette (12 seconds)

> Original 16-bit tracker game instrumental sound palette demo, 112 bpm, dry short low-bit PCM one-shots: rubbery electric slap bass up front, crunchy sampled kit and wood rims joining, a jaunty reed synth answered by clipped brass and a soft glass mallet. Hear each layer clearly entering the playful compact funk groove. Narrow stereo clean line output, no voice or ambience.

### Tumble (78 seconds)

> Original instrumental 16-bit sample tracker game soundtrack loop. A tipsy tumble through a tavern trapdoor into the waterways, playful, crooked and warm. 108 BPM bouncy sample-based funk, loping rubbery slap bass, wood rim clicks, crunchy sampled drum kit, cheeky reed synth call answered by a plunky bright mallet. B-section gives the bass room to show off, then back to the opening hook. Compact dry low-bit PCM one-shots, only a handful of simultaneous channels, catchy with small pattern variations and space for gameplay, clean stereo line output. Continuous steady tempo, start in full groove, reprise the opening groove for the final ten seconds for a seamless loop. No intro, ending, fade, voice or ambience.

### Ratchet (72 seconds)

> Original instrumental 16-bit sample tracker game soundtrack loop. A puzzle inside a huge clockwork freight engine. 120 BPM midtempo mechanical electro funk, propulsive and a little mysterious. Syncopated rubbery slap bass, tight crunchy sampled kick and snare, clipped FM brass stabs, tiny bright mallet ticks, steely staccato synth hook. Opens into a glassy suspended passage then clicks back to the first groove. Compact dry low-bit PCM one-shots, only a handful of simultaneous channels, catchy with small pattern variations and space for gameplay, clean stereo line output. Continuous steady tempo, start in full groove, reprise the opening groove for the final ten seconds for a seamless loop. No intro, ending, fade, voice or ambience.

### Pursuit (64 seconds)

> Original instrumental 16-bit sample tracker game soundtrack loop. A frantic escape through shifting mirror worlds and a dash to face the king. 136 BPM heroic and mischievous breakbeat chase, fast rubbery slap bass runs, dry crunchy sampled kit with tom fills, short overdriven guitar samples, bold brassy synth hook answered by bright little mallet echoes. A sly quieter breakdown builds tension before snapping back to the opening groove. Compact dry low-bit PCM one-shots, only a handful of simultaneous channels, catchy with small pattern variations and space for gameplay, clean stereo line output. Continuous steady tempo, start in full groove, reprise the opening groove for the final ten seconds for a seamless loop. No intro, ending, fade, voice or ambience.
