import glob, json, os, shutil, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
def settings(): return json.loads((ROOT / "settings.json").read_text())
def drive_root():
    hits = sorted(glob.glob(os.path.expanduser(settings()["drive_pipeline_glob"]))); return Path(hits[0]) if hits else None
def episode_dir(ep): return ROOT / "episodes" / ep
def load_episode(ep): return json.loads((episode_dir(ep) / "episode.json").read_text())
def run(cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if r.returncode != 0: raise SystemExit("Command failed:\n" + " ".join(map(str, cmd)) + "\n" + r.stderr[-2000:])
    return r.stdout
def probe_duration(path): return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]).strip())
def has_audio(path): return bool(run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(path)]).strip())
def need(binary):
    if not shutil.which(binary): raise SystemExit(f"{binary} not found")
