"""Layer the Sound session over the original groove. Pass source WAV directory and output MP3."""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

metadata = json.loads(Path("assets/audio/fall-music/resistance.json").read_text())
root = Path(sys.argv[1])
rate = 48000


def take(name):
    sr, pcm = wavfile.read(root / name, mmap=True)
    assert sr == rate and pcm.shape[1] == 2
    return pcm.astype(np.float32) / 32768


bed = take(metadata["file"])
bank = take(metadata["orchestra"]["file"])
layers = np.zeros_like(bed)
# Start, end, gain. Keep tails from spilling into the next sample.
cuts = {
    "hit": (0, .735, .58), "tutti": (1.495, 2.91, .64),
    "horn": (3.009, 4.49, 1.04), "answer": (4.505, 5.91, .95),
    "chop": (6.001, 6.36, 1.38), "bow": (6.745, 7.12, 1.32),
    "drum": (8.994, 10.46, 1.12), "roll": (11.995, 14.96, .54),
    "swell": (14.994, 17.98, .39),
}


def play(sample, t, pitch=0, weight=1):
    start, end, gain = cuts[sample]
    part = bank[round(start * rate):round(end * rate)]
    # Tracker-style sample playback at a different rate for each chord.
    pos = np.arange(0, len(part)-1, 2 ** (pitch / 12))
    clip = np.stack([np.interp(pos, np.arange(len(part)), ch) for ch in part.T], axis=1)
    clip[:64] *= np.linspace(0, 1, 64)[:, None]
    clip[-2400:] *= np.linspace(1, 0, 2400)[:, None]
    i = round(max(0, t - .049) * rate)
    target = layers[i:i+len(clip)]
    target += clip[:len(target)] * (weight * gain)


# Eight-second phrases. Answer the existing backbeat, then leave a hole.
for phrase, low in enumerate([0, 8, 16, 24, 32, 40, 48, 56, 64, 72]):
    first, second = (-4, -5) if low in (32, 40) else (0, -4)
    if low == 48:
        # The drop gives the last build somewhere to go.
        play("drum", low, weight=.82)
        continue
    play("drum", low, weight=.9)
    play("drum", low+4, -1, .78)
    if low in (32, 40):
        play("swell", low, first, .86)
        play("hit", low+4, second, .83)
        play("horn", low+5.5, second, .82)
        play("answer", low+6.25, second, .68)
    elif low == 56:
        play("horn", low+2.75, first, .61)
        play("answer", low+4, second, .73)
    else:
        play("hit" if low in (8, 24) else "tutti", low, first, .76 if low == 8 else 1)
        if low != 8:
            play("horn", low + (.75 if phrase%2 == 0 else 1.5), first, .92)
        if low in (8, 72):
            play("answer", low+2.25, first, .82)
            play("horn", low+2.75, first, .64)
        elif low != 16:
            play("answer", low+3.25, first, .68)
        play("swell" if low == 8 else "hit", low+4, second, .81 if low == 8 else .94)
        if low in (16, 64, 72):
            play("tutti", low+4.75, second, .78)
            play("horn", low+6.25, second, .88)
        if low == 24:
            play("horn", low+5.5, second)
            play("hit", low+6.25, second, .72)
    for j, t in enumerate([.5, 1.25, 2, 2.75, 3.5, 4.5, 5.25, 6, 6.75, 7.5]):
        if low in (0, 32, 56) and j%2:
            continue
        play("bow" if j%2 else "chop", low+t, first if t<4 else second, .7 if j%2 else 1)
for t in (29, 61, 77):
    play("roll", t, weight=.75 if t<30 else .9)

mix = bed + sosfilt(butter(2, 5400, fs=rate, output="sos"), layers, axis=0).astype(np.float32)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ac", "2",
                "-ar", str(rate), "-i", "-", "-af", metadata["master"]["filter"],
                "-c:a", "libmp3lame", "-q:a", "3", sys.argv[2]], input=mix.tobytes(), check=True)
