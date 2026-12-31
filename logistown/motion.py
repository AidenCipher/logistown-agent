"""Code-animated shots: renders a scene from episodes/EPxxx/scenes.js (built on motion/lib.js)
to an MP4 of an exact length, frame by frame, in a headless browser."""
import asyncio, base64, os, subprocess
from .common import ROOT, episode_dir, settings

def _add_sfx(video, cues, seconds):
    """Mixes the scene's sound cues ([[t, name, vol], ...]) under the clip as its audio track."""
    sfx_dir = ROOT / "assets" / "sfx"
    cues = [c for c in cues if (sfx_dir / f"{c[1]}.wav").exists() and c[0] < seconds]
    tmp = str(video) + ".sfx.mp4"
    if not cues:
        return
    args, parts = ["ffmpeg", "-loglevel", "error", "-y", "-i", str(video)], []
    for k, (t, name, vol) in enumerate(cues, 1):
        args += ["-i", str(sfx_dir / f"{name}.wav")]
        ms = int(max(0, t) * 1000)
        parts.append(f"[{k}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={vol:.2f},adelay={ms}|{ms}[c{k}]")
    mix = ";".join(parts) + ";" + "".join(f"[c{k}]" for k in range(1, len(cues) + 1)) + \
          f"amix=inputs={len(cues)}:normalize=0:duration=longest,apad,atrim=0:{seconds:.3f}[a]"
    args += ["-filter_complex", mix, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-t", f"{seconds:.3f}", tmp]
    if subprocess.run(args).returncode == 0:
        os.replace(tmp, video)

FPS = 30
# software WebGL (SwiftShader) so three.js renders the same on GitHub runners and in the cloud sandbox
GL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]

def _page_html(ep):
    """2D episodes: lib.js + scenes.js on one canvas. 3D episodes (episode.json format "3d"):
    three.js WebGL canvas #g underneath, lib.js 2D canvas #c on top for the HUD, then lib3d.js."""
    import json
    lib = (ROOT / "motion" / "lib.js").read_text()
    scenes = (episode_dir(ep) / "scenes.js").read_text()
    fmt = json.loads((episode_dir(ep) / "episode.json").read_text()).get("format", "code")
    head = scenes[:400]
    look = json.loads((episode_dir(ep) / "episode.json").read_text()).get("look") or settings().get("look", "toon")
    lang = json.loads((episode_dir(ep) / "episode.json").read_text()).get("lang", "en")
    plug = "<script>window.LOOK = %s; window.LANG = %s;</script>" % (json.dumps(look), json.dumps(lang))
    if "@use rapier" in head or "@use pixelfx" in head:
        if "@use rapier" in head:
            plug += "<script>" + (ROOT / "motion" / "vendor" / "rapier.js").read_text() + "</script>"
        if "@use pixelfx" in head:
            plug += "<script>" + (ROOT / "motion" / "vendor" / "pixelfx.js").read_text() + "</script>"
        plug += "<script>" + (ROOT / "motion" / "plugins.js").read_text() + "</script>"
    if fmt == "3d":
        three = (ROOT / "motion" / "vendor" / "three.min.js").read_text()
        lib3d = (ROOT / "motion" / "lib3d.js").read_text()
        return ("<!doctype html><html><head><meta charset='utf-8'><style>html,body{margin:0;background:#000}"
                "canvas{display:block;position:absolute;left:0;top:0;width:1080px;height:1920px}</style></head><body>"
                "<canvas id='g' width='1080' height='1920'></canvas><canvas id='c' width='1080' height='1920'></canvas>"
                "<script>" + three + "</script>" + plug + "<script>" + lib + "\n" + lib3d + "\n" + scenes + "</script></body></html>")
    return ("<!doctype html><html><head><meta charset='utf-8'><style>html,body{margin:0;background:#000}"
            "canvas{display:block}</style></head><body><canvas id='c' width='1080' height='1920'></canvas>"
            + plug + "<script>" + lib + "\n" + scenes + "</script></body></html>")

async def _launch(p):
    try:
        return await p.chromium.launch(args=GL_ARGS)
    except Exception:
        return await p.chromium.launch(channel="chrome", args=GL_ARGS)   # fall back to the installed Google Chrome

async def _render_all(ep, jobs, size):
    from playwright.async_api import async_playwright
    w, h = size
    async with async_playwright() as p:
        browser = await _launch(p)
        page = await browser.new_page(viewport={"width": 1080, "height": 1920})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        html = _page_html(ep)
        await page.set_content(html)
        if await page.evaluate("!!(window.RAPIER && RAPIER.init)"):   # Rapier's WASM must init before scenes run
            await page.evaluate("RAPIER.init()")
        # realistic look: no game HUD (title cards, ticks/crosses, level bars) - captions carry the words
        await page.evaluate("if (window.LOOK === 'real') for (const f of ['card', 'tick', 'cross', 'tracker']) if (typeof window[f] === 'function') window[f] = () => {};")
        if errors:
            raise SystemExit("scenes.js error: " + errors[0])
        for scene_id, seconds, out in jobs:
            n = max(1, round(seconds * FPS)); tmp = str(out) + ".tmp.mp4"
            ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS),
                                   "-c:v", "mjpeg", "-i", "-", "-vf", f"scale={w}:{h}", "-c:v", "libx264", "-preset", "veryfast",
                                   "-crf", "18", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
            for f in range(n):
                await page.evaluate(f"renderShot('{scene_id}', {f / FPS}, {seconds})")
                b64 = await page.evaluate("window.grabFrame ? grabFrame() : null")   # 3D: flattened in the page
                ff.stdin.write(base64.b64decode(b64) if b64 else await page.screenshot(type="jpeg", quality=92))
            ff.stdin.close()
            if ff.wait() != 0:
                raise SystemExit(f"ffmpeg failed on scene {scene_id}")
            os.replace(tmp, out)
            cues = await page.evaluate(f"window.cuesFor ? cuesFor('{scene_id}', {seconds}) : []")
            _add_sfx(out, cues, seconds)
            print(f"  motion {scene_id}: {seconds:.2f}s, {len(cues)} sounds")
            if errors:
                raise SystemExit(f"scene {scene_id} error: " + errors[0])
        await browser.close()

def render_scenes(ep, jobs, size=(1080, 1920)):
    """jobs = [(scene_id, seconds, out_path), ...]"""
    if jobs:
        asyncio.run(_render_all(ep, jobs, size))
