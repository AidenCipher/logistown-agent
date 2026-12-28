"""Original, licence-free music bed for Logistown (28 Dec 2026): a warm 4-chord pad with a soft plucked
arpeggio and a light pulse, 96 BPM, 40 s seamless loop. Writes assets/music.mp3. Mixed at settings music_db."""
import numpy as np, subprocess, pathlib
SR, BPM = 44100, 96
beat = 60 / BPM; bar = beat * 4
chords = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]]  # D  Bm  G  A
f = lambda m: 440 * 2 ** ((m - 69) / 12)
bars = 16; n = int(SR * bar * bars); t = np.arange(n) / SR; out = np.zeros(n)
rng = np.random.default_rng(7)
for b in range(bars):
    ch = chords[b % 4]; s0 = int(b * bar * SR); L = int(bar * SR); tt = np.arange(L) / SR
    env = np.minimum(1, tt / 0.6) * np.minimum(1, (bar - tt) / 0.6)
    pad = sum(np.sin(2 * np.pi * f(m - 12) * tt * (1 + d)) for m in ch for d in (-0.002, 0.002)) / 8
    out[s0:s0 + L] += pad * env * 0.5
    for k in range(8):                                   # eighth-note pluck arpeggio
        m = ch[[0, 1, 2, 3, 2, 1, 2, 3][k]] + 12; p0 = s0 + int(k * beat / 2 * SR); pl = int(0.5 * SR)
        tp = np.arange(pl) / SR; e = np.exp(-tp * 7)
        tone = (np.sin(2 * np.pi * f(m) * tp) + 0.3 * np.sin(4 * np.pi * f(m) * tp)) * e * 0.12
        out[p0:p0 + pl] += tone[:len(out[p0:p0 + pl])]
    for k in range(4):                                   # soft kick-like pulse on each beat
        p0 = s0 + int(k * beat * SR); pl = int(0.25 * SR); tp = np.arange(pl) / SR
        out[p0:p0 + pl] += np.sin(2 * np.pi * (55 + 60 * np.exp(-tp * 30)) * tp) * np.exp(-tp * 14) * 0.25
    for k in range(8):                                   # shaker on the off-beats
        p0 = s0 + int((k + .5) * beat / 2 * SR); pl = int(0.06 * SR)
        out[p0:p0 + pl] += rng.standard_normal(pl) * np.exp(-np.arange(pl) / SR * 60) * 0.03
# gentle low-pass for warmth
k = np.ones(6) / 6; out = np.convolve(out, k, mode="same")
out = out / np.max(np.abs(out)) * 0.8
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16).tobytes()
dst = pathlib.Path(__file__).resolve().parent.parent / "assets" / "music.mp3"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-c:a", "libmp3lame", "-b:a", "160k", str(dst)], input=pcm, check=True)
print(dst, round(n / SR, 1), "s")
