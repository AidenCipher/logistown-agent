"""Forced-align a whole-episode voiceover to the script (PocketSphinx) and cut it into per-line WAVs."""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from pocketsphinx import Decoder, get_model_path

DICT = {}
for line in open(Path(get_model_path()) / "en-us" / "cmudict-en-us.dict"):
    w = line.split()[0]; DICT.setdefault(w, line.split()[1:])
SUBS = {"lo's": "lows", "lo": "low", "crisscross": "criss cross", "logistown": "logistics town", "everyone's": "everyone is", "bullwhip": "bull whip"}
def words_of(text):
    out = []
    for w in re.findall(r"[A-Za-z']+", text.lower()):
        w = SUBS.get(w, w)
        for p in w.split():
            p = p.strip("'")
            if p in DICT: out.append(p)
            elif p.endswith("'s") and p[:-2] in DICT: out.append(p[:-2])
            else: print("  OOV skipped:", p)
    return out

def _run(raw, flat):
    dec = Decoder(samprate=16000, bestpath=False)
    dec.set_align_text(" ".join(flat))
    dec.start_utt(); dec.process_raw(raw.read_bytes(), full_utt=True); dec.end_utt()
    segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in dec.seg() if s.word not in ("<s>", "</s>", "<sil>", "[NOISE]") and not s.word.startswith("+")]
    if len(segs) != len(flat):
        raise SystemExit(f"alignment mismatch: {len(segs)} vs {len(flat)} words")
    return segs

def align(ep_dir):
    ep_dir = Path(ep_dir); work = ep_dir / "work"
    texts = [l["text"] for l in json.loads((ep_dir / "episode.json").read_text())["lines"]]
    raw = work / "voice_16k.raw"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(work / "voice_full.wav"), "-ac", "1", "-ar", "16000", "-f", "s16le", str(raw)], check=True)
    per_line = [words_of(t) for t in texts]
    segs = _run(raw, [w for ws in per_line for w in ws])
    # line k spans from its first word start to its last word end
    idx, spans = 0, []
    for ws in per_line:
        spans.append((segs[idx][1], segs[idx + len(ws) - 1][2])); idx += len(ws)
    with wave.open(str(work / "voice_full.wav")) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    for k, (a, b) in enumerate(spans):
        nxt = spans[k + 1][0] if k + 1 < len(spans) else len(x) / sr
        prv = spans[k - 1][1] if k else spans[0][0] - .25
        # keep Puck's natural breath after each line (capped), so the pacing never feels rushed;
        # the hook question (line 1) always gets at least a 0.35 s beat to land
        gap = min(.45, max(.12, nxt - b - .03)) if k + 1 < len(spans) else .25
        if k == 0: gap = max(gap, min(.35, nxt - b - .03) if nxt - b > .38 else gap)
        a2 = max(prv, a - .05); b2 = min(nxt - .02, b + gap) if k + 1 < len(spans) else min(nxt, b + gap)
        piece = x[max(0, int(a2 * sr)): int(b2 * sr)]
        with wave.open(str(work / f"vo_{k + 1:02d}.wav"), "wb") as o:
            o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(piece.tobytes())
        print(f"line {k + 1:02d}: {a2:6.2f}-{b2:6.2f}  {b2 - a2:4.2f}s  {len(texts[k].split())/(b2 - a2):3.1f} w/s  | {texts[k][:50]}")
    raw.unlink()

if __name__ == "__main__":
    for d in sys.argv[1:]: print(d); align(d)
