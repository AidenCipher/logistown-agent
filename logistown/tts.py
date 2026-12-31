"""Voiceover. Uses Kokoro (free, open-source, runs on CPU) when its model files are present;
otherwise writes silence of the right length (only for dry runs)."""
import os
import wave
from pathlib import Path

from .common import ROOT, run, settings

MODEL_DIR = Path(os.environ.get("KOKORO_DIR", ROOT / ".kokoro"))
_K = None


def _kokoro():
    global _K
    if _K is None:
        from kokoro_onnx import Kokoro
        _K = Kokoro(str(MODEL_DIR / "kokoro-v1.0.onnx"), str(MODEL_DIR / "voices-v1.0.bin"))
    return _K


def synth_line(text, out_path, dry=False):
    if dry or not (MODEL_DIR / "kokoro-v1.0.onnx").exists():
        if not dry:
            raise SystemExit(f"Kokoro model not found in {MODEL_DIR}")
        dur = max(1.5, len(text.split()) / 2.7)
        run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{dur:.2f}", str(out_path)])
        return
    import numpy as np
    s = settings()
    samples, sr = _kokoro().create(text, voice=s.get("kokoro_voice", "am_puck"),
                                   speed=float(s.get("kokoro_speed", 1.1)), lang="en-us")
    # trim leading/trailing near-silence, keep a short natural tail
    a = np.asarray(samples, dtype=np.float32)
    idx = np.where(np.abs(a) > 0.01)[0]
    if len(idx):
        a = a[max(0, idx[0] - int(0.03 * sr)): min(len(a), idx[-1] + int(0.18 * sr))]
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(out_path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())


def synth_hindi(text, out_path):
    """One Hindi line (Devanagari) with Kokoro's Hindi voice; trimmed, with a short natural tail."""
    import numpy as np
    s = settings()
    samples, sr = _kokoro().create(text, voice=s.get("kokoro_voice_hi", "hf_alpha"),
                                   speed=float(s.get("kokoro_speed_hi", 1.05)), lang="hi")
    a = np.asarray(samples, dtype=np.float32)
    idx = np.where(np.abs(a) > 0.01)[0]
    if len(idx):
        a = a[max(0, idx[0] - int(0.03 * sr)): min(len(a), idx[-1] + int(0.14 * sr))]
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(out_path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())


def synth_full(lines, out_path):
    """Reads the whole script in one go, so pacing and intonation flow naturally across lines."""
    import numpy as np
    s = settings()
    text = " ".join(l.strip() for l in lines)
    samples, sr = _kokoro().create(text, voice=s.get("kokoro_voice", "am_puck"),
                                   speed=float(s.get("kokoro_speed", 1.1)), lang="en-us")
    pcm = (np.clip(np.asarray(samples, dtype=np.float32), -1, 1) * 32767).astype(np.int16)
    with wave.open(str(out_path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())


def wav_duration(path):
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()
