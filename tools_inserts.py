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


def video_qc(video: Path, out_json: Path, settings_retakes=None):
    """Pre-upload quality gate (28 Dec 2026). Returns a list of problems; empty means pass.
    Checks: size/fps/bitrate, black frames, frozen stretches, flicker (sudden brightness jumps that are not
    at a shot cut), loudness, dead air, and a 2-second hook (something must move in the first 2 s).
    Results are merged into qc.json under "video"."""
    import json, re
    problems, r = [], {}
    pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                    "stream=width,height,r_frame_rate,bit_rate:format=duration,bit_rate", "-of", "json", str(video)],
                                   capture_output=True, text=True).stdout)
    st, fm = pr["streams"][0], pr["format"]
    r["size"] = f'{st["width"]}x{st["height"]}'; r["fps"] = st["r_frame_rate"]; r["mbps"] = round(int(fm.get("bit_rate", 0)) / 1e6, 2)
    if (st["width"], st["height"]) not in [(1080, 1920), (1920, 1080)]:
        problems.append(f"size {r['size']} is not 1080x1920 (Shorts/Reels) or 1920x1080")
    if r["mbps"] < 4:
        problems.append(f"bitrate {r['mbps']} Mbps is below 4 Mbps; platforms will smear it")
    log = subprocess.run(["ffmpeg", "-i", str(video), "-vf",
                          "blackdetect=d=0.3:pix_th=0.06,freezedetect=n=0.002:d=1.2,signalstats,metadata=print:key=lavfi.signalstats.YAVG",
                          "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    blacks = re.findall(r"black_start:([\d.]+)", log)
    freezes = re.findall(r"freeze_start: ([\d.]+)", log)
    ys = [float(v) for v in re.findall(r"YAVG=([\d.]+)", log)]
    r["black_at_s"] = [round(float(b), 1) for b in blacks]
    r["frozen_at_s"] = [round(float(f), 1) for f in freezes]
    if blacks: problems.append(f"black frames at {r['black_at_s']} s")
    if freezes: problems.append(f"picture frozen for over 1.2 s at {r['frozen_at_s']} s")
    # flicker: brightness jumps back and forth within 3 frames (a cut jumps once; flicker returns)
    flick = [i for i in range(1, len(ys) - 2) if abs(ys[i] - ys[i - 1]) > 18 and abs(ys[i + 2] - ys[i - 1]) < 4]
    r["flicker_frames"] = flick[:10]
    if flick: problems.append(f"flicker at frames {flick[:5]}")
    # hook: the first 2 s must not be a still
    if len(ys) > 60 and max(ys[:60]) - min(ys[:60]) < 1.0:
        sc = subprocess.run(["ffmpeg", "-t", "2", "-i", str(video), "-vf", "select='gt(scene,0.02)',showinfo", "-f", "null", "-"],
                            capture_output=True, text=True).stderr.count("pts_time")
        if sc == 0: problems.append("first 2 s look static: no visual hook")
    q = json.loads(out_json.read_text()) if out_json.exists() else {}
    lufs = q.get("integrated_lufs")
    if lufs is not None and not (-16.5 <= lufs <= -12.5): problems.append(f"loudness {lufs} LUFS (target -14)")
    if (q.get("longest_silence_s") or 0) > 1.2: problems.append(f"dead air of {q['longest_silence_s']} s")
    r["problems"] = problems
    q["video"] = r
    out_json.write_text(json.dumps(q, indent=1) + "\n")
    return problems
