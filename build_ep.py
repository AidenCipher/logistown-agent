#!/usr/bin/env python3
"""Turns every episode that has episode.json + scenes.js but no video.mp4 into a finished,
queued Short: Kokoro voice -> code animation -> captions -> mix -> video.mp4 + meta.json.

Runs on GitHub Actions (build.yml). On failure writes episodes/EPxxx/build_error.txt so the
daily production task can fix the scene and push again.
"""
import datetime as dt
import json
import shutil
import subprocess
import sys
import traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

DESC_TAIL = ("Logistown explains how the world's stuff moves, one fix at a time. New episode every day.\n\n"
             "Animated and voiced with AI tools; script researched and written by Logistown.")


def pending():
    out = []
    for ep_json in sorted((ROOT / "episodes").glob("EP*/episode.json")):
        d = ep_json.parent
        if (d / "scenes.js").exists() and not (d / "video.mp4").exists():
            out.append(d.name)
    return out


def meta_for(ep_dir):
    e = json.loads((ep_dir / "episode.json").read_text())
    title = e["title"].strip()
    if "#shorts" not in title.lower():
        title = (title[:91] + " #shorts") if len(title) > 91 else title + " #shorts"
    desc = e["description"].strip()
    if "Logistown explains" not in desc:
        desc = desc + "\n\n" + DESC_TAIL
    yt_at = dt.datetime.fromisoformat(e["publish_at"])
    return {
        "id": e["id"], "approved": not (ROOT / "REVIEW_REQUIRED").exists(), "auto": True,
        "title": title, "description": desc, "tags": e.get("tags", []), "category_id": 27,
        "yt_publish_at": yt_at.isoformat(),
        "instagram_caption": e["instagram_caption"],
        "ig_publish_at": (yt_at + dt.timedelta(minutes=20)).isoformat(),
        "ig_via": e.get("ig_via", "vidiq"),
    }


def contact_sheet(video, out):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(video), "-vf",
                    "fps=1/3,scale=270:-1,tile=5x2", "-frames:v", "1", str(out)], check=False)


GATE = """NOT BUILT: this episode is missing TREATMENT.md.

Owner's instruction (14 Dec 2026): every episode that is not yet uploaded must use BOTH the new script method
(SCRIPTING.md) AND the creative toolkit (TOOLKIT.md). Before building:
1. Run `sh tools/get_skills.sh` and read TOOLKIT.md.
2. Write episodes/EPxxx/TREATMENT.md following .skills/lemo-opuscar/DIRECTOR.md sections 2-4: benchmark,
   3 candidate structures, logline and arc, shot list naming a video-shotcraft shot card per shot,
   beat sheet, sound design table, and which toolkit pieces you use (Rapier physics, pixelfx, Manim,
   Blender inserts) and why. Use at least one of them where it makes a moment land harder.
3. Rework the script (SCRIPTING.md, with the critique loop) and scenes.js to match the treatment.
4. Delete this file and push again.
"""


def build_hindi(ep):
    """Instagram version: same scenes, Hindi voice (line field voice_hi, Devanagari), Hinglish captions (cap_hi)
    and Hinglish labels (window.LANG = 'hi', picked by T(en, hi) in scenes.js). Writes episodes/EPxxx/video_hi.mp4.
    A failure or a failed quality check never blocks the English version."""
    from logistown.assemble import build
    from tools_inserts import audio_qc, video_qc
    src = ROOT / "episodes" / ep
    e = json.loads((src / "episode.json").read_text())
    if not all(l.get("voice_hi") and l.get("cap_hi") for l in e["lines"]):
        return None
    vr = src / "voice_hi" / "voice_hi.json"
    if vr.exists() and not json.loads(vr.read_text()).get("ok", True):
        print(f"::warning::{ep}: Hindi narration failed its own check; not built (delete voice_hi/ to re-record)"); return ["voice"]
    tmp = ROOT / "episodes" / f"{ep}_hi"
    shutil.rmtree(tmp, ignore_errors=True); (tmp / "work").mkdir(parents=True)
    try:
        for k, l in enumerate(e["lines"], 1):
            performed = src / "voice_hi" / f"vo_{k:02d}.wav"     # tools/voice_hi.py (VoxCPM2 narrator)
            if not performed.exists():
                raise SystemExit(f"{ep}: no performed Hindi voice ({performed.name}); run tools/voice_hi.py first")
            shutil.copy(performed, tmp / "work" / performed.name)
            l["text"] = l["cap_hi"]
        e["lang"] = "hi"
        (tmp / "episode.json").write_text(json.dumps(e, ensure_ascii=False))
        shutil.copy(src / "scenes.js", tmp / "scenes.js")
        final = build(f"{ep}_hi")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(final), "-c", "copy",
                        "-movflags", "+faststart", str(src / "video_hi.mp4")], check=True)
        audio_qc(src / "video_hi.mp4", src / "qc_hi.json")
        problems = video_qc(src / "video_hi.mp4", src / "qc_hi.json")
        contact_sheet(src / "video_hi.mp4", src / "preview_hi.jpg")
        if problems:
            print(f"::warning::{ep}: Hindi version failed the quality gate: {problems} (see qc_hi.json; Instagram should use video.mp4)")
        return problems
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def build_one(ep):
    from logistown.assemble import build
    ep_dir = ROOT / "episodes" / ep
    (ep_dir / "build_error.txt").unlink(missing_ok=True)
    if not (ep_dir / "TREATMENT.md").exists():
        (ep_dir / "build_error.txt").write_text(GATE)
        raise SystemExit("missing TREATMENT.md (see build_error.txt)")
    # voice: whole script in one pass (natural flow), then cut per line by forced alignment;
    # falls back to line-by-line synthesis if alignment fails
    from logistown.tts import synth_full
    work = ep_dir / "work"; work.mkdir(exist_ok=True)
    lines = [l["text"] for l in json.loads((ep_dir / "episode.json").read_text())["lines"]]
    synth_full(lines, work / "voice_full.wav")
    try:
        from align_voice import align
        align(ep_dir)
    except BaseException as ex:
        print(f"::warning::{ep}: alignment failed ({str(ex)[:200]}); using line-by-line voice")
        for f in work.glob("vo_*.wav"):
            f.unlink()
    from tools_inserts import render_inserts, audio_qc
    render_inserts(ep_dir)
    final = build(ep)
    small = ep_dir / "video.mp4"
    # one clean high-bitrate delivery file (~8-10 Mbps at 1080x1920) so Reels/Shorts re-compress from a sharp source
    # (the master is already encoded once at that quality: copy, never re-compress)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(final), "-c", "copy",
                    "-movflags", "+faststart", str(small)], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                str(small)], capture_output=True, text=True).stdout.strip())
    contact_sheet(small, ep_dir / "preview.jpg")
    audio_qc(small, ep_dir / "qc.json")
    from tools_inserts import video_qc
    problems = video_qc(small, ep_dir / "qc.json")
    m = meta_for(ep_dir)
    if problems:   # quality gate: hold the episode, never upload it
        m["approved"] = False; m["hold_reason"] = problems
        print("::warning::" + ep + " held by the quality gate: " + "; ".join(problems))
    m["duration_s"] = round(dur, 1)
    e = json.loads((ep_dir / "episode.json").read_text())
    if all(l.get("voice_hi") and l.get("cap_hi") for l in e["lines"]):
        m["ig_video"] = "video_hi.mp4"   # built by the parallel "hindi" job in build.yml
    (ep_dir / "meta.json").write_text(json.dumps(m, indent=1, ensure_ascii=False) + "\n")
    shutil.rmtree(ep_dir / "work", ignore_errors=True)
    shutil.rmtree(ep_dir / "render", ignore_errors=True)
    print(f"{ep}: built {dur:.1f}s, {small.stat().st_size // 1024} KB")


def pending_hindi():
    return [p.parent.name for p in sorted((ROOT / "episodes").glob("EP*/episode.json"))
            if not (p.parent / "video_hi.mp4").exists() and (p.parent / "scenes.js").exists()
            and all(l.get("voice_hi") for l in json.loads(p.read_text())["lines"])]


def main():
    if sys.argv[1:2] == ["--hindi"]:
        for ep in sys.argv[2:] or pending_hindi():
            build_hindi(ep)
        return
    if sys.argv[1:2] == ["--pending-hindi"]:
        print("todo=" + " ".join(pending_hindi()))
        return
    eps = sys.argv[1:] or pending()
    if not eps:
        print("Nothing to build.")
        return
    failed = []
    for ep in eps:
        try:
            build_one(ep)
        except BaseException as ex:  # SystemExit from the engine included
            failed.append(ep)
            (ROOT / "episodes" / ep / "build_error.txt").write_text(
                f"{dt.datetime.now(dt.timezone.utc).isoformat()}\n{ex}\n\n{traceback.format_exc()[-3000:]}")
            print(f"::error::{ep}: build failed: {str(ex)[:500]}")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
