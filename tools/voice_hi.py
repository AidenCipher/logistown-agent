"""Hindi narrator (from 1 Jan 2027): VoxCPM2 (Apache-2.0, free, CPU), performed in whole passages by ONE fixed voice.
  python tools/voice_hi.py LINES.json OUTDIR [--ref assets/voice_hi_ref.wav] [--design "..."]
LINES.json: list of {"voice_hi": Devanagari, "act": "how to say it"}; writes OUTDIR/vo_01.wav ... and OUTDIR/voice_hi.json (report).
Lines are grouped into passages of ~3 so intonation flows; each passage is transcribed back (faster-whisper) and re-recorded
(max 3 takes) if words are wrong or the pitch leaves the narrator's range; then it is cut back into lines at the quietest point."""
import argparse, difflib, json, re, time
from pathlib import Path
import librosa, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
from voxcpm import VoxCPM
A = argparse.ArgumentParser(); A.add_argument("lines"); A.add_argument("out"); A.add_argument("--ref"); A.add_argument("--design"); A.add_argument("--hz", default="100-190"); A.add_argument("--group", type=int, default=3); A.add_argument("--max_s", type=float, default=46); a = A.parse_args()
L = json.loads(Path(a.lines).read_text()); O = Path(a.out); O.mkdir(parents=True, exist_ok=True); t0 = time.time(); lo, hi = map(float, a.hz.split("-"))
M = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False); SR = M.tts_model.sample_rate; W = WhisperModel("small", compute_type="int8")
log = lambda *x: print(round(time.time() - t0), *x, flush=True)
def gen(text, ref=None, steps=10): return np.asarray(M.generate(text=text, cfg_value=2.0, inference_timesteps=steps, **({"reference_wav_path": str(ref)} if ref else {})), dtype=np.float32).squeeze()
def hz(y):
    """median pitch, pitch movement (semitones), and the share of the speech that is clearly voiced (a whispery take scores under .5)"""
    z = librosa.resample(y, orig_sr=SR, target_sr=16000); f0, v, _ = librosa.pyin(z, fmin=65, fmax=450, sr=16000); m = librosa.feature.rms(y=z)[0][:len(v)]; on = m > m.max() * .08; p = f0[v & on]
    return (float(np.median(p)), float((12 * np.log2(p / np.median(p))).std()), float((v & on).sum() / on.sum())) if len(p) else (0., 0., 0.)
norm = lambda s: re.sub(r"[^\u0900-\u097f]", "", s).replace("़", "").replace("ँ", "ं")
def hear(y): return [w for s in W.transcribe(librosa.resample(y, orig_sr=SR, target_sr=16000), language="hi", word_timestamps=True)[0] for w in s.words]
ref = a.ref
if not ref:                                   # cast the voice once: best of 5 by pitch range and clear words
    txt = "अरे, ये तो कमाल की बात है! रोज़ देखते हो, पर कभी सोचा है ये काम कैसे करता है? चलो, आज इसे खोलकर देखते हैं।"; best = None
    for k in range(5):
        y = gen(f"({a.design}){txt}"); h, sd, vo = hz(y); r = difflib.SequenceMatcher(None, norm(txt), norm("".join(w.word for w in hear(y)))).ratio()
        sc = r - (0 if lo <= h <= hi else .3) + min(sd, 5) * .02 - max(0, .85 - vo); log("cast", k, round(h), round(sd, 1), round(r, 2), round(sc, 2))
        if best is None or sc > best[0]: best = (sc, y)
    ref = O / "ref.wav"; sf.write(ref, best[1], SR)
base = hz(librosa.load(ref, sr=SR)[0])[0]; rep = {"ref_hz": round(base), "passages": []}; rep["rule"] = "fail if any passage has match < .8, voiced < .65 or pitch more than 6 semitones off the narrator"
def quietest(y, t, win=.22):                  # cut at the lowest energy near time t
    c = int(t * SR); n = int(win * SR); h = int(.02 * SR); i0 = max(0, c - n); seg = y[i0:c + n]
    e = [float(np.mean(seg[i:i + h] ** 2)) for i in range(0, max(1, len(seg) - h), h // 2)]; return i0 + int(np.argmin(e)) * (h // 2) + h // 2
def trim(y, tail):
    i = np.where(np.abs(y) > .012)[0]; return y[max(0, i[0] - int(.05 * SR)): min(len(y), i[-1] + int(tail * SR))] if len(i) else y
n = 0
for g in range(0, len(L), a.group):
    part = L[g:g + a.group]; act = part[0].get("passage_act") or ", ".join(dict.fromkeys(p["act"] for p in part if p.get("act"))); text = " ".join(p["voice_hi"] for p in part); best = None
    for take in range(4):
        import torch; torch.manual_seed(1000 * g + take)
        y = gen(f"({act}){text}", ref); ws = hear(y); got = "".join(norm(w.word) for w in ws); r = difflib.SequenceMatcher(None, norm(text), got).ratio(); h, sd, vo = hz(y); off = abs(12 * np.log2(max(h, 1) / base))
        sc = r - max(0, off - 3) * .05 - max(0, .8 - vo) + min(sd, 4.5) * .02; log("passage", g // a.group + 1, "take", take + 1, "match", round(r, 2), "hz", round(h), "sd", round(sd, 1), "voiced", round(vo, 2), "len", round(len(y) / SR, 1))
        if best is None or sc > best[0]: best = (sc, y, ws, r, h, sd, vo)
        if r >= .86 and off <= 4 and vo >= .78 and sd >= 2.5: break
    sc, y, ws, r, h, sd, vo = best; rep["passages"].append({"match": round(r, 2), "hz": round(h), "pitch_sd": round(sd, 1), "voiced": round(vo, 2), "heard": " ".join(w.word.strip() for w in ws)})
    want = norm(text); got, tm = "", []       # character -> time map of what was heard, aligned to the script
    for w in ws:
        c = norm(w.word); got += c; tm += list(np.linspace(w.start, w.end, len(c) + 1)[1:])
    mp = {}; [mp.update({b.a + i: tm[b.b + i] for i in range(b.size)}) for b in difflib.SequenceMatcher(None, want, got, autojunk=False).get_matching_blocks()]
    cuts, pos = [0], 0
    for p in part[:-1]:
        pos += len(norm(p["voice_hi"])); before = [mp[i] for i in range(max(0, pos - 6), pos) if i in mp]; after = [mp[i] for i in range(pos, pos + 6) if i in mp]
        t = (before[-1] if before else None); u = (after[0] if after else None); t = (t + max(t, u - .12)) / 2 if t and u else t or u or len(y) / SR * pos / len(want); cuts.append(quietest(y, t))
    cuts.append(len(y))
    for k in range(len(part)): n += 1; sf.write(O / f"vo_{n:02d}.wav", trim(y[cuts[k]:cuts[k + 1]], .16), SR, subtype="PCM_16")
tot = sum(sf.info(O / f"vo_{k:02d}.wav").duration for k in range(1, n + 1)); tempo = min(1.14, max(1.0, tot / a.max_s)); rep["tempo"] = round(tempo, 3)
if tempo > 1.01:                              # keep the Reel tight without changing the pitch
    import subprocess
    for k in range(1, n + 1):
        f = O / f"vo_{k:02d}.wav"; q = O / "q.wav"; subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(f), "-af", f"atempo={tempo:.3f}", "-c:a", "pcm_s16le", str(q)], check=True); q.replace(f)
rep["line_s"] = [round(sf.info(O / f"vo_{k:02d}.wav").duration, 2) for k in range(1, n + 1)]; rep["seconds_to_make"] = round(time.time() - t0)
rep["ok"] = all(p["match"] >= .8 and p["voiced"] >= .65 and abs(12 * np.log2(max(p["hz"], 1) / base)) <= 6 for p in rep["passages"])
(O / "voice_hi.json").write_text(json.dumps(rep, ensure_ascii=False, indent=1)); log(json.dumps(rep["line_s"]))
