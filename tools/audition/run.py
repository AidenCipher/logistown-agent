"""Hindi voice audition (1 Jan 2027). python run.py ENGINE -> out/ENGINE.mp3 + out/ENGINE.json (time, transcript, expressiveness)."""
import json, pathlib, subprocess, sys, time
import numpy as np, soundfile as sf
H = pathlib.Path(__file__).parent; L = json.loads((H / "ep046.json").read_text()); E = sys.argv[1]; O = H / "out"; O.mkdir(exist_ok=True); t0 = time.time()
DESIGN = {"vox_male": "A young Indian man in his twenties, lively Hindi storyteller, warm, witty, expressive, energetic conversational tone",
          "vox_female": "A young Indian woman in her twenties, lively Hindi storyteller, bright, witty, expressive, energetic conversational tone"}
parts = []
if E in DESIGN:
    from voxcpm import VoxCPM
    m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False); sr = m.tts_model.sample_rate
    ref = O / f"{E}_ref.wav"
    sf.write(ref, m.generate(text=f"({DESIGN[E]}){L[0]['hi']} {L[7]['hi']}", cfg_value=2.0, inference_timesteps=10), sr)
    print('ref done', round(time.time() - t0), flush=True)
    for l in L:
        parts.append(np.asarray(m.generate(text=f"({l['act']}){l['hi']}", reference_wav_path=str(ref), cfg_value=2.0, inference_timesteps=10)).squeeze()); print(len(parts), round(time.time() - t0), round(len(parts[-1]) / sr, 1), flush=True)
elif E == "chatterbox":
    import torch; _l = torch.load; torch.load = lambda *a, **k: _l(*a, **{**k, 'map_location': 'cpu'}); from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cpu")); sr = m.sr
    for l in L: parts.append(m.generate(l["hi"], language_id="hi", exaggeration=.8, cfg_weight=.35).squeeze().numpy())
elif E == "parler":
    import torch; from parler_tts import ParlerTTSForConditionalGeneration; from transformers import AutoTokenizer
    R = "ai4bharat/indic-parler-tts"; m = ParlerTTSForConditionalGeneration.from_pretrained(R); tk = AutoTokenizer.from_pretrained(R); dt = AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path); sr = m.config.sampling_rate
    for l in L:
        d = dt("Rohit speaks in a very expressive, animated, happy conversational tone at a slightly fast pace. The recording is very high quality with a clear close voice.", return_tensors="pt"); p = tk(l["hi"], return_tensors="pt")
        parts.append(m.generate(input_ids=d.input_ids, attention_mask=d.attention_mask, prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask).cpu().float().numpy().squeeze())
def trim(a):
    i = np.where(np.abs(a) > .01)[0]; return a[max(0, i[0] - int(.03 * sr)): i[-1] + int(.14 * sr)] if len(i) else a
parts = [trim(p.astype(np.float32)) for p in parts]; gen = time.time() - t0
for k, p in enumerate(parts, 1): sf.write(O / f"{E}_{k}.wav", p, sr)
full = np.concatenate(parts); sf.write(O / "f.wav", full, sr)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(O / "f.wav"), "-af", "loudnorm=I=-14", "-ar", "48000", str(O / f"{E}.mp3")], check=True)
import librosa; from faster_whisper import WhisperModel
y, s = librosa.load(O / "f.wav", sr=16000); f0 = librosa.pyin(y, fmin=70, fmax=500, sr=s)[0]; f0 = f0[~np.isnan(f0)]; st = 12 * np.log2(f0 / np.median(f0))
w = WhisperModel("medium", compute_type="int8"); tr = []
for k in range(1, len(parts) + 1): tr.append(" ".join(x.text for x in w.transcribe(librosa.load(O / f"{E}_{k}.wav", sr=16000)[0], language="hi")[0]).strip())
(O / f"{E}.json").write_text(json.dumps({"gen_s": round(gen), "audio_s": round(len(full) / sr, 1), "line_s": [round(len(p) / sr, 2) for p in parts], "pitch_sd_semitones": round(float(st.std()), 2), "median_hz": round(float(np.median(f0))), "heard": tr}, ensure_ascii=False, indent=1)); (O / "f.wav").unlink()
