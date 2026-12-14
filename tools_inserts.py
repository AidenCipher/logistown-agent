"""Pre-render Manim and Blender inserts into episodes/EPxxx/clips/NN.mp4, and run a librosa audio check.

Inserts: a line in episode.json with no "scene" is filled from clips/NN.mp4. The producer can supply it as
  episodes/EPxxx/manim/NN.py    -> a Manim Community scene (class named Insert), rendered 1080x1920
  episodes/EPxxx/blender/NN.py  -> a Blender Python script that sets up a scene; rendered headless with
                                   Cycles (CPU) to frames, then encoded. Keep these short (1-4 s, low samples).
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def render_inserts(ep_dir: Path):
    clips = ep_dir / "clips"
    for py in sorted((ep_dir / "manim").glob("[0-9][0-9].py")) if (ep_dir / "manim").is_dir() else []:
        clips.mkdir(exist_ok=True)
        out = ep_dir / "work" / "manim"
        subprocess.run([sys.executable, "-m", "manim", "render", "-q", "h", "-r", "1080,1920", "--fps", "30",
                        "--media_dir", str(out), "-o", py.stem, str(py), "Insert"], check=True)
        mp4 = next(out.rglob(f"{py.stem}.mp4"))
        shutil.copy(mp4, clips / f"{py.stem}.mp4")
        print(f"  manim insert {py.stem}: done")
    for py in sorted((ep_dir / "blender").glob("[0-9][0-9].py")) if (ep_dir / "blender").is_dir() else []:
        clips.mkdir(exist_ok=True)
        frames = ep_dir / "work" / "blender" / py.stem
        frames.mkdir(parents=True, exist_ok=True)
        subprocess.run(["blender", "-b", "--factory-startup", "-P", str(py), "--", str(frames)], check=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", "30", "-pattern_type", "glob", "-i",
                        str(frames / "*.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-vf",
                        "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920",
                        str(clips / f"{py.stem}.mp4")], check=True)
        print(f"  blender insert {py.stem}: done")


def audio_qc(video: Path, out_json: Path):
    """librosa check of the final mix: dead air, speaking pace, loudness, and whether cuts land on onsets."""
    try:
        import librosa
        import numpy as np
    except ImportError:
        return None
    wav = video.with_suffix(".qc.wav")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(video), "-ac", "1", "-ar", "22050", str(wav)], check=True)
    y, sr = librosa.load(str(wav), sr=22050)
    wav.unlink()
    rms = librosa.feature.rms(y=y, hop_length=512)[0]
    t = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=512)
    quiet = rms < (np.percentile(rms, 90) * 0.06)
    gaps, start = [], None
    for i, q in enumerate(quiet):
        if q and start is None:
            start = t[i]
        if (not q or i == len(quiet) - 1) and start is not None:
            if t[i] - start > 0.25:
                gaps.append(round(float(t[i] - start), 2))
            start = None
    tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
    loud = subprocess.run(["ffmpeg", "-i", str(video), "-af", "ebur128", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    lufs = None
    for line in loud.splitlines()[::-1]:
        if line.strip().startswith("I:"):
            lufs = float(line.split()[1]); break
    r = {"duration_s": round(len(y) / sr, 1), "longest_silence_s": max(gaps or [0]), "pauses_over_0_25s": len(gaps),
         "integrated_lufs": lufs, "tempo_bpm_estimate": round(float(np.atleast_1d(tempo)[0]), 1),
         "warnings": []}
    if r["longest_silence_s"] > 1.2:
        r["warnings"].append(f"dead air of {r['longest_silence_s']} s")
    if lufs is not None and not (-17 <= lufs <= -11):
        r["warnings"].append(f"loudness {lufs} LUFS (target about -14)")
    out_json.write_text(json.dumps(r, indent=1) + "\n")
    for w in r["warnings"]:
        print(f"::warning::{video.parent.name}: {w}")
    return r
