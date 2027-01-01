"""Cast a Hindi narrator: python tools/cast_hi.py SEED OUT "design text" -> 5 candidate reference clips with voice-quality numbers."""
import difflib, json, re, sys
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
from faster_whisper import WhisperModel
from voxcpm import VoxCPM
seed, out, design = int(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]; out.mkdir(parents=True, exist_ok=True)
M = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False); SR = M.tts_model.sample_rate; W = WhisperModel("small", compute_type="int8")
T = "अरे, ये तो कमाल की बात है! रोज़ देखते हो, पर कभी सोचा है ये काम कैसे करता है? चलो, आज इसे खोलकर देखते हैं।"; n = lambda s: re.sub(r"[^\u0900-\u097f]", "", s).replace("़", "")
for k in range(5):
    torch.manual_seed(seed * 100 + k); np.random.seed(seed * 100 + k)
    y = np.asarray(M.generate(text=f"({design}){T}", cfg_value=2.0, inference_timesteps=12), dtype=np.float32).squeeze(); f = out / f"c{seed}_{k}.wav"; sf.write(f, y, SR)
    z = librosa.resample(y, orig_sr=SR, target_sr=16000); f0, v, _ = librosa.pyin(z, fmin=65, fmax=450, sr=16000); rms = librosa.feature.rms(y=z)[0][:len(v)]; a = rms > rms.max() * .08; p = f0[v & a]
    got = "".join(s.text for s in W.transcribe(z, language="hi")[0])
    r = {"file": f.name, "hz": int(np.median(p)) if len(p) else 0, "sd": round(float((12 * np.log2(p / np.median(p))).std()), 1) if len(p) else 0, "voiced": round(float((v & a).sum() / a.sum()), 2), "match": round(difflib.SequenceMatcher(None, n(T), n(got)).ratio(), 2), "s": round(len(y) / SR, 1)}
    print(json.dumps(r), flush=True); (out / f"c{seed}_{k}.json").write_text(json.dumps(r))
