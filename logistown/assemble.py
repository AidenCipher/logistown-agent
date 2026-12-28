"""Turn Veo clips + per-line voiceover into a captioned 9:16 video."""
import shutil
from pathlib import Path
from .common import settings, episode_dir, load_episode, run, probe_duration, has_audio, drive_root, need
from .tts import synth_line, wav_duration
from .captions import build_ass

VIDEO_EXT = (".mp4", ".mov", ".m4v", ".webm")

def find_clips(ep, n_lines, need=None):
    """Shot NN comes from NN.mp4 (or .mov/.m4v/.webm). Looks in episodes/EPxxx/clips first
    (code-rendered motion graphics land there), then Drive '02 Veo Clips (drop here)/EPxxx'."""
    dirs = [episode_dir(ep) / "clips"]
    d = drive_root()
    if d:
        dirs.append(d / "02 Veo Clips (drop here)" / ep)
    found = {}
    for folder in dirs:
        if not folder.is_dir():
            continue
        for p in sorted(folder.iterdir()):
            if p.suffix.lower() in VIDEO_EXT and not p.name.startswith(".") and p.stem[:2].isdigit():
                found.setdefault(int(p.stem[:2]), p)
    need = need if need is not None else range(1, n_lines + 1)
    missing = [f"{i:02d}" for i in need if i not in found]
    if missing:
        raise SystemExit("Missing shots: " + ", ".join(missing) + "\nPut them in one of: " + ", ".join(map(str, dirs)))
    return {i: found[i] for i in need}, "; ".join(str(x) for x in dirs if x.is_dir())

def build(ep, dry_tts=False):
    for b in ("ffmpeg", "ffprobe"):
        need(b)
    s = settings()
    W, H, fps, pause = s["width"], s["height"], s["fps"], s["pause_between_lines_s"]
    e = load_episode(ep)
    lines = [l["text"] for l in e["lines"]]
    work = episode_dir(ep) / "work"
    work.mkdir(exist_ok=True)
    motion_lines = [i for i, l in enumerate(e["lines"], 1) if l.get("scene")]
    veo_lines = [i for i in range(1, len(lines) + 1) if i not in motion_lines]
    veo, src = find_clips(ep, len(lines), veo_lines) if veo_lines else ({}, "")
    if veo_lines:
        print(f"Veo clips for shots {veo_lines} from {src}")

    # 1. voiceover per line
    durs, vo_list = [], []
    for i, text in enumerate(lines, 1):
        wav = work / f"vo_{i:02d}.wav"
        if not wav.exists() or dry_tts:
            print(f"  voice {i}/{len(lines)}")
            synth_line(text, wav, dry=dry_tts)
        durs.append(wav_duration(wav))
        vo_list.append(wav)

    # 1b. render code-animated shots at exactly line length + pause
    clips = {}
    if motion_lines:
        from .motion import render_scenes
        print(f"Rendering {len(motion_lines)} code-animated shots...")
        jobs = []
        for i in motion_lines:
            out = work / f"motion_{i:02d}.mp4"
            jobs.append((e["lines"][i - 1]["scene"], durs[i - 1] + pause, out)); clips[i] = out
        render_scenes(ep, jobs, (W, H))
    clips.update(veo)
    clips = [clips[i] for i in range(1, len(lines) + 1)]

    # 2. one video+sfx segment per line, length = line + pause
    seg_v, seg_a = [], []
    vf = (f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
          f"fps={fps},setsar=1,format=yuv420p")
    for i, (clip, d) in enumerate(zip(clips, durs), 1):
        seg = d + pause
        v = work / f"seg_{i:02d}.mp4"; a = work / f"sfx_{i:02d}.wav"
        run(["ffmpeg", "-y", "-stream_loop", "-1", "-i", str(clip), "-t", f"{seg:.3f}", "-an", "-vf", vf,
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", str(v)])
        if has_audio(clip):
            run(["ffmpeg", "-y", "-stream_loop", "-1", "-i", str(clip), "-t", f"{seg:.3f}", "-vn",
                 "-ac", "2", "-ar", "48000", str(a)])
        else:
            run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{seg:.3f}", str(a)])
        seg_v.append(v); seg_a.append(a)

    def concat(items, out, extra):
        lst = out.with_suffix(".txt")
        lst.write_text("".join(f"file '{p.name}'\n" for p in items))
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst.name] + extra + [out.name], cwd=work)

    concat(seg_v, work / "video.mp4", ["-c", "copy"])
    concat(seg_a, work / "sfx.wav", [])
    # voice track: each line followed by the pause
    padded = []
    for i, w in enumerate(vo_list, 1):
        p = work / f"vop_{i:02d}.wav"
        run(["ffmpeg", "-y", "-i", str(w), "-af", f"apad=pad_dur={pause}", "-ar", "48000", "-ac", "2", str(p)])
        padded.append(p)
    concat(padded, work / "voice.wav", [])

    # 3. captions
    build_ass(lines, durs, pause, work / "captions.ass")

    # 4. final mix: voice + clip SFX + optional music bed (assets/music.mp3)
    out_dir = episode_dir(ep) / "render"; out_dir.mkdir(exist_ok=True)
    final = out_dir / f"{ep}_{s['channel']}.mp4"
    music = Path(__file__).resolve().parent.parent / "assets" / "music.mp3"
    inputs = ["-i", "video.mp4", "-i", "voice.wav", "-i", "sfx.wav"]
    mix = f"[1:a]volume=1.0[v];[2:a]volume={s['clip_sfx_db']}dB[s]"
    labels = "[v][s]"
    if music.exists():
        inputs += ["-stream_loop", "-1", "-i", str(music)]
        mix += f";[3:a]volume={s['music_db']}dB[m]"; labels += "[m]"
    n = labels.count("[")
    mix += f";{labels}amix=inputs={n}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    run(["ffmpeg", "-y"] + inputs + [
        "-filter_complex", mix + ";[0:v]subtitles=captions.ass[vout]",
        "-map", "[vout]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
        "-maxrate", "10M", "-bufsize", "20M", "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(final)], cwd=work)
    print(f"Rendered {final} ({probe_duration(final):.1f}s)")

    d = drive_root()
    if d and (d / "04 Final Renders (for approval)").is_dir():
        shutil.copy2(final, d / "04 Final Renders (for approval)" / final.name)
        print("Copied to Drive: 04 Final Renders (for approval)")
    return final
