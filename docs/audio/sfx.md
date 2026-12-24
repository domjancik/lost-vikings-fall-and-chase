# The Fall & The Chase effects

OpenAI Sound generated ten original recordings from [these requests](../../assets/audio/fall-sfx/prompts.json). No reference audio was supplied. The first three recordings are sheets of one-shot effects. Six more isolate footsteps, a sword, a bow, an energy weapon, fire and water. The tenth provides wordless vocal effects for dialogue. Original WAVs and matching continuation files remain local in `output/fall-sfx/`. Only `assets/audio/fall-sfx/foley.wav` ships.

I listened to the recordings and the assembled bank. The sheets varied in timing and skipped some requested sounds. The [cut list](../../assets/audio/fall-sfx/cuts.json) records the actual start and end in seconds for each selected region. The first 48 cuts cover 85 gameplay cues, including two alternating boot contacts. Several related actions use the same recording at different speeds and gains. For example the rising pressure sound leads into steam, laser, inspector and debris hazards. The shared ramp lasts about 0.8 s for steam and 0.6 s for the Momentum laser. The Warden's longer warning can stop if tracking breaks.

## Dialogue

Nine vowel pops from the final sheet share the SFX slider. [Dialogue timing](../../src/audio/dialogue.js) gives each speaker a register, rate and cadence. Only visible spoken lines play samples. A speaker name appears immediately and the full line determines the bubble size. The text and sound follow simulation time, including punctuation breaks. If the bank is still loading, the text proceeds silently.

Run `node tests/browser/dialogue-roll.mjs` after building to check the pub, One More Thing and The Fourth Chair. The test compares the partial and complete bubble dimensions and checks that multiple samples played. Independent runtime and scene review passed the opening, halfway and completed text against the previous renderer at 1× in the pub, 1.5× on touch in One More Thing and 2× in The Fourth Chair. No sprite changes. The existing overlap with the cabin underside in One More Thing remains.

## Bank and playback

The mono bank lasts 42.808 s and occupies 2,054,828 bytes. Run `python tools/audio/master-foley.py` with NumPy, SciPy and the local recordings to rebuild the bank and print the offsets to `output/fall-sfx/clips.js`. To reproduce it from the local originals, process the sheets and cuts in JSON order. Average the stereo int16 channels and halve the 48 kHz rate using scipy.signal.resample_poly with factors 1 and 2. Round cut positions to the nearest sample. Apply a 48-frame linear fade in and a linear fade out lasting the smaller of 1,680 frames or a fifth of the cut rounded down. Scale each region by the smaller of 0.88 divided by peak magnitude or 0.14 divided by RMS. Append 480 silent frames after each region. Multiply by 32767, round and save as 24 kHz signed 16-bit PCM WAV.

[The player](../../src/audio/fall-sfx.js) fetches once for this campaign and decodes after device unlock. The game uses its existing effects while loading or if decoding fails. Spatial gain, pitch and pan still come from the world event, including sewer wall attenuation. The existing ambient pulse and musical cues sit outside this effects bank. The shared sound switch mutes the entire mix. Inspect the canvas audio data under `foley.state` and `foley.sampled` to distinguish decoded playback from fallback events.

[The inventory](sfx-inventory.md) records the baseline and further design suggestions. [The focused tests](../../tests/unit/fall-sfx.test.js) cover cut integrity, playback settings, hazard warnings, Echo and Orchard event edges, ladders and air. Run `node --test tests/unit/fall-sfx.test.js tests/unit/*audio*.test.js tests/unit/warden-sfx102.test.js` from the repository root.
