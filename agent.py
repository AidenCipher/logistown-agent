#!/usr/bin/env python3
"""Logistown posting + analytics agent.

Runs on GitHub Actions (free). Uses only the official YouTube and Instagram APIs.
No Claude, no vidIQ.

Commands:
  check       verify every credential and account guard; posts nothing
  youtube     upload approved episodes to YouTube as private with publishAt (YouTube makes them public itself)
  instagram   post approved Reels that are due now (publish time passed, within the grace window)
  ig-test EP  create an Instagram container for EP and check it processes, WITHOUT publishing
  analytics   pull YouTube + Instagram stats into analytics/
  refresh-ig  refresh the Instagram long-lived token and store it back in GitHub Secrets
"""
import datetime as dt
import json
import os
import subprocess
import sys
import time
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent
EPISODES = ROOT / "episodes"
STATE_FILE = ROOT / "state" / "posted.json"
ANALYTICS = ROOT / "analytics"

YT_CHANNEL = "UCO67yF4oZdO9e6GsmZucapQ"     # @logistown. Never the personal channel.
IG_USERNAME = "logistown"
IG_API = "https://graph.instagram.com/v23.0"
IG_GRACE_HOURS = 6        # post a late Reel only if it is at most this late
YT_MIN_LEAD_MIN = 20      # publishAt must be at least this far in the future at upload time
UTC = dt.timezone.utc


def now():
    return dt.datetime.now(UTC)


def parse_time(s):
    return dt.datetime.fromisoformat(s).astimezone(UTC)


def env(name):
    v = os.environ.get(name, "").strip()
    if not v:
        sys.exit(f"Missing secret {name}. Add it under Settings > Secrets and variables > Actions.")
    return v


# ---------------------------------------------------------------- state

def load_state():
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text())
    return {}


def save_state(state):
    STATE_FILE.parent.mkdir(exist_ok=True)
    STATE_FILE.write_text(json.dumps(state, indent=1, sort_keys=True) + "\n")


def commit(message, paths):
    """Commit and push immediately so a later crash can never cause a double post."""
    if os.environ.get("GITHUB_ACTIONS") != "true":
        return
    subprocess.run(["git", "config", "user.name", "logistown-agent"], check=True)
    subprocess.run(["git", "config", "user.email", "logistown-agent@users.noreply.github.com"], check=True)
    subprocess.run(["git", "add", *map(str, paths)], check=True)
    if subprocess.run(["git", "diff", "--cached", "--quiet"]).returncode == 0:
        return
    subprocess.run(["git", "commit", "-m", message], check=True)
    for _ in range(3):
        if subprocess.run(["git", "push"]).returncode == 0:
            return
        subprocess.run(["git", "pull", "--rebase"], check=True)
    sys.exit("Could not push state; stopping so nothing is posted twice.")


def episodes():
    """Approved episodes only: episodes/EPxxx/meta.json with "approved": true and video.mp4 present."""
    out = []
    for meta_path in sorted(EPISODES.glob("EP*/meta.json")):
        m = json.loads(meta_path.read_text())
        m["_dir"] = meta_path.parent
        if m.get("approved") is True and (meta_path.parent / "video.mp4").exists():
            out.append(m)
    return out


# ---------------------------------------------------------------- YouTube

def yt_token():
    r = requests.post("https://oauth2.googleapis.com/token", data={
        "client_id": env("YT_CLIENT_ID"), "client_secret": env("YT_CLIENT_SECRET"),
        "refresh_token": env("YT_REFRESH_TOKEN"), "grant_type": "refresh_token"}, timeout=30)
    if r.status_code != 200:
        sys.exit(f"YouTube token refresh failed ({r.status_code}): {r.text[:300]}")
    return r.json()["access_token"]


def yt_guard(token):
    r = requests.get("https://www.googleapis.com/youtube/v3/channels",
                     params={"part": "id,snippet", "mine": "true"},
                     headers={"Authorization": f"Bearer {token}"}, timeout=30)
    r.raise_for_status()
    ids = [c["id"] for c in r.json().get("items", [])]
    if ids != [YT_CHANNEL]:
        sys.exit(f"STOP: the YouTube login is for channel(s) {ids}, not Logistown {YT_CHANNEL}. "
                 "Redo the YouTube authorisation and pick the Logistown channel.")
    return r.json()["items"][0]["snippet"]["title"]


def cmd_youtube():
    state = load_state()
    todo = [e for e in episodes() if not state.get(e["id"], {}).get("yt_id")]
    if not todo:
        print("YouTube: nothing to upload.")
        return
    token = yt_token()
    yt_guard(token)
    for e in todo:
        when = parse_time(e["yt_publish_at"])
        if when < now() + dt.timedelta(minutes=YT_MIN_LEAD_MIN):
            print(f"::warning::{e['id']}: YouTube publish time {e['yt_publish_at']} is too close or past; not uploading. "
                  "Give it a new yt_publish_at.")
            continue
        video = e["_dir"] / "video.mp4"
        body = {
            "snippet": {"title": e["title"][:100], "description": e["description"],
                        "tags": e.get("tags", []), "categoryId": str(e.get("category_id", 27)),
                        "defaultLanguage": "en", "defaultAudioLanguage": "en"},
            "status": {"privacyStatus": "private", "publishAt": when.strftime("%Y-%m-%dT%H:%M:%S.000Z"),
                       "selfDeclaredMadeForKids": False, "containsSyntheticMedia": True,
                       "embeddable": True, "license": "youtube"},
        }
        size = video.stat().st_size
        r = requests.post(
            "https://www.googleapis.com/upload/youtube/v3/videos",
            params={"uploadType": "resumable", "part": "snippet,status"},
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json; charset=UTF-8",
                     "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)},
            data=json.dumps(body), timeout=60)
        if r.status_code != 200:
            sys.exit(f"{e['id']}: YouTube upload start failed ({r.status_code}): {r.text[:500]}")
        with open(video, "rb") as f:
            up = requests.put(r.headers["Location"], data=f,
                              headers={"Authorization": f"Bearer {token}", "Content-Type": "video/mp4"}, timeout=600)
        if up.status_code not in (200, 201):
            sys.exit(f"{e['id']}: YouTube upload failed ({up.status_code}): {up.text[:500]}")
        vid = up.json()["id"]
        status = up.json().get("status", {})
        state.setdefault(e["id"], {}).update({"yt_id": vid, "yt_publish_at": e["yt_publish_at"],
                                              "yt_uploaded_at": now().isoformat()})
        save_state(state)
        commit(f"{e['id']}: uploaded to YouTube ({vid}), public at {e['yt_publish_at']}", [STATE_FILE])
        print(f"{e['id']}: https://youtube.com/shorts/{vid}  private until {status.get('publishAt')}")


# ---------------------------------------------------------------- Instagram

def ig_get(path, **params):
    params["access_token"] = env("IG_TOKEN")
    r = requests.get(f"{IG_API}/{path}", params=params, timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"Instagram GET {path} failed ({r.status_code}): {r.text[:400]}")
    return r.json()


def ig_post(path, **data):
    data["access_token"] = env("IG_TOKEN")
    r = requests.post(f"{IG_API}/{path}", data=data, timeout=120)
    if r.status_code != 200:
        raise RuntimeError(f"Instagram POST {path} failed ({r.status_code}): {r.text[:400]}")
    return r.json()


def ig_guard():
    me = ig_get("me", fields="user_id,username")
    if me.get("username") != IG_USERNAME:
        sys.exit(f"STOP: the Instagram token is for @{me.get('username')}, not @{IG_USERNAME}.")
    return me["user_id"]


def media_url(ep):
    base = os.environ.get("MEDIA_BASE_URL", "").strip().rstrip("/")
    if not base:
        repo = os.environ.get("GITHUB_REPOSITORY", "AidenCipher/logistown-agent")
        base = f"https://raw.githubusercontent.com/{repo}/main"
    return f"{base}/episodes/{ep['id']}/video.mp4"


def ig_make_container(ig_id, ep):
    c = ig_post(f"{ig_id}/media", media_type="REELS", video_url=media_url(ep),
                caption=ep["instagram_caption"], share_to_feed="true")
    cid = c["id"]
    for _ in range(30):                      # up to ~10 minutes
        time.sleep(20)
        st = ig_get(cid, fields="status_code,status").get("status_code")
        print(f"  container {cid}: {st}")
        if st == "FINISHED":
            return cid
        if st in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"{ep['id']}: Instagram could not process the video ({st}).")
    raise RuntimeError(f"{ep['id']}: Instagram still processing after 10 minutes.")


def already_on_instagram(ep):
    """Duplicate guard: is a Reel with this caption already on the account?"""
    head = ep["instagram_caption"].strip()[:60]
    recent = ig_get("me/media", fields="id,caption,timestamp,permalink", limit=25).get("data", [])
    for m in recent:
        if (m.get("caption") or "").strip()[:60] == head:
            return m
    return None


def cmd_instagram():
    state = load_state()
    due, missed = [], []
    for e in episodes():
        s = state.get(e["id"], {})
        if s.get("ig_id") or s.get("ig_missed") or e.get("ig_via") == "vidiq":
            continue
        when = parse_time(e["ig_publish_at"])
        if when > now():
            continue
        (due if now() - when <= dt.timedelta(hours=IG_GRACE_HOURS) else missed).append(e)
    for e in missed:
        state.setdefault(e["id"], {})["ig_missed"] = now().isoformat()
        print(f"::error::{e['id']}: Instagram time {e['ig_publish_at']} passed more than {IG_GRACE_HOURS} h ago; NOT posted. "
              "Set a new ig_publish_at and remove ig_missed from state/posted.json to post it.")
    if missed:
        save_state(state)
        commit("Mark missed Instagram slots", [STATE_FILE])
    if not due:
        print("Instagram: nothing due.")
        if missed:
            sys.exit(1)
        return
    ig_id = ig_guard()
    for e in due:
        dup = already_on_instagram(e)
        if dup:
            state.setdefault(e["id"], {}).update({"ig_id": dup["id"], "ig_url": dup.get("permalink"),
                                                  "ig_note": "found already posted; not posted again"})
            save_state(state)
            commit(f"{e['id']}: already on Instagram, recorded", [STATE_FILE])
            continue
        print(f"{e['id']}: posting to Instagram")
        cid = ig_make_container(ig_id, e)
        # record the container before publishing: if anything dies after this, the caption guard catches it
        state.setdefault(e["id"], {})["ig_container"] = cid
        save_state(state)
        pub = ig_post(f"{ig_id}/media_publish", creation_id=cid)
        link = ig_get(pub["id"], fields="permalink").get("permalink")
        state[e["id"]].update({"ig_id": pub["id"], "ig_url": link, "ig_posted_at": now().isoformat()})
        save_state(state)
        commit(f"{e['id']}: posted to Instagram", [STATE_FILE])
        print(f"{e['id']}: {link}")
    if missed:
        sys.exit(1)


def cmd_ig_test(ep_id):
    ep = next((e for e in episodes() if e["id"] == ep_id), None)
    if not ep:
        sys.exit(f"{ep_id}: needs episodes/{ep_id}/meta.json with approved true and video.mp4")
    ig_id = ig_guard()
    cid = ig_make_container(ig_id, ep)
    print(f"TEST PASSED: Instagram processed {ep_id} (container {cid}). Not published; it expires unused in 24 h.")


# ---------------------------------------------------------------- analytics

def cmd_analytics():
    today = now().date()
    out = {"pulled_at": now().isoformat(), "youtube": [], "instagram": []}
    errors = []

    try:
        token = yt_token()
        yt_guard(token)
        h = {"Authorization": f"Bearer {token}"}
        r = requests.get("https://youtubeanalytics.googleapis.com/v2/reports", headers=h, timeout=60, params={
            "ids": "channel==MINE", "startDate": "2026-11-01", "endDate": today.isoformat(),
            "dimensions": "video", "sort": "-views", "maxResults": 200,
            "metrics": "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,"
                       "likes,comments,shares,subscribersGained"})
        r.raise_for_status()
        rep = r.json()
        cols = [c["name"] for c in rep.get("columnHeaders", [])]
        rows = [dict(zip(cols, row)) for row in rep.get("rows", [])]
        ids = [row["video"] for row in rows]
        titles = {}
        for i in range(0, len(ids), 50):
            v = requests.get("https://www.googleapis.com/youtube/v3/videos", headers=h, timeout=60,
                             params={"part": "snippet", "id": ",".join(ids[i:i + 50])}).json()
            titles.update({x["id"]: (x["snippet"]["title"], x["snippet"]["publishedAt"]) for x in v.get("items", [])})
        for row in rows:
            row["title"], row["published"] = titles.get(row["video"], ("", ""))
        out["youtube"] = rows
    except (Exception, SystemExit) as ex:
        errors.append(f"YouTube: {ex}")

    try:
        ig_guard()
        media = ig_get("me/media", fields="id,caption,timestamp,permalink,media_product_type", limit=50).get("data", [])
        for m in media:
            if m.get("media_product_type") != "REELS":
                continue
            row = {"id": m["id"], "posted": m["timestamp"], "url": m.get("permalink"),
                   "caption": (m.get("caption") or "")[:60]}
            for metric in ["views", "reach", "ig_reels_avg_watch_time", "ig_reels_video_view_total_time",
                           "reels_skip_rate", "likes", "comments", "shares", "saved", "total_interactions"]:
                try:
                    d = ig_get(f"{m['id']}/insights", metric=metric).get("data", [])
                    row[metric] = d[0]["values"][0]["value"] if d else None
                except RuntimeError:
                    row[metric] = None
            out["instagram"].append(row)
        acct = ig_get("me", fields="followers_count,media_count")
        out["instagram_account"] = acct
    except (Exception, SystemExit) as ex:
        errors.append(f"Instagram: {ex}")

    out["errors"] = errors
    ANALYTICS.mkdir(exist_ok=True)
    snap = ANALYTICS / f"{today.isoformat()}.json"
    snap.write_text(json.dumps(out, indent=1) + "\n")
    (ANALYTICS / "README.md").write_text(report(out))
    commit(f"Analytics {today.isoformat()}", [ANALYTICS])
    print(report(out))
    if errors:
        sys.exit(1)


def report(d):
    L = [f"# Logistown analytics, pulled {d['pulled_at'][:16].replace('T', ' ')} UTC", ""]
    if d.get("errors"):
        L += ["**Errors:** " + "; ".join(d["errors"]), ""]
    L += ["## YouTube Shorts (since 1 Nov 2026)", "",
          "| Published | Title | Views | Avg % viewed | Avg view (s) | Likes | Shares | Subs |",
          "|---|---|---|---|---|---|---|---|"]
    for r in sorted(d["youtube"], key=lambda r: r.get("published", ""), reverse=True):
        L.append(f"| {r.get('published', '')[:10]} | {r.get('title', '')[:50]} | {r['views']} | "
                 f"{r['averageViewPercentage']:.0f}% | {r['averageViewDuration']} | {r['likes']} | {r['shares']} | {r['subscribersGained']} |")
    acct = d.get("instagram_account", {})
    L += ["", f"## Instagram Reels (followers: {acct.get('followers_count', '?')})", "",
          "| Posted | Caption | Views | Reach | Avg watch (s) | Skip rate | Shares | Saves |", "|---|---|---|---|---|---|---|---|"]
    for r in d["instagram"]:
        avg = r.get("ig_reels_avg_watch_time")
        skip = r.get("reels_skip_rate")
        L.append(f"| {r['posted'][:10]} | {r['caption'][:45].replace('|', '/')} | {r.get('views')} | {r.get('reach')} | "
                 f"{round(avg / 1000, 1) if isinstance(avg, (int, float)) else '?'} | "
                 f"{f'{skip:.0f}%' if isinstance(skip, (int, float)) else '?'} | {r.get('shares')} | {r.get('saved')} |")
    return "\n".join(L) + "\n"


# ---------------------------------------------------------------- token upkeep

def cmd_refresh_ig():
    r = requests.get("https://graph.instagram.com/refresh_access_token",
                     params={"grant_type": "ig_refresh_token", "access_token": env("IG_TOKEN")}, timeout=30)
    if r.status_code != 200:
        sys.exit(f"Instagram token refresh failed ({r.status_code}): {r.text[:300]}. "
                 "Generate a new token in the Meta app dashboard and update the IG_TOKEN secret.")
    new = r.json()["access_token"]
    days = r.json().get("expires_in", 0) // 86400
    res = subprocess.run(["gh", "secret", "set", "IG_TOKEN", "--repo", os.environ["GITHUB_REPOSITORY"]],
                         input=new, text=True, env={**os.environ, "GH_TOKEN": env("GH_PAT")})
    if res.returncode != 0:
        sys.exit("Could not save the refreshed token. Check the GH_PAT secret (needs Secrets: read and write).")
    print(f"Instagram token refreshed; valid for about {days} more days.")


def cmd_check():
    token = yt_token()
    print("YouTube channel OK:", yt_guard(token))
    r = requests.get("https://youtubeanalytics.googleapis.com/v2/reports", headers={"Authorization": f"Bearer {token}"},
                     params={"ids": "channel==MINE", "startDate": "2026-11-01", "endDate": now().date().isoformat(),
                             "metrics": "views"}, timeout=60)
    print("YouTube Analytics API:", "OK" if r.status_code == 200 else f"FAILED {r.status_code} {r.text[:200]}")
    ig_id = ig_guard()
    lim = ig_get(f"{ig_id}/content_publishing_limit", fields="config,quota_usage")
    print(f"Instagram OK: @{IG_USERNAME} (id {ig_id}); publishing limit: {lim.get('data')}")
    print("Approved episodes in queue:", [e["id"] for e in episodes()] or "none")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    {"check": cmd_check, "youtube": cmd_youtube, "instagram": cmd_instagram, "analytics": cmd_analytics,
     "refresh-ig": cmd_refresh_ig}.get(cmd, lambda: cmd_ig_test(sys.argv[2]) if cmd == "ig-test" else sys.exit(__doc__))()
