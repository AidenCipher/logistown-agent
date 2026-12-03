# Logistown agent

A free bot that posts Logistown Shorts and Reels and collects analytics. It runs on GitHub Actions using the official YouTube and Instagram APIs, with no Claude, no vidIQ and no credits. If a run fails, GitHub emails you.

| Workflow | When | What it does |
|---|---|---|
| Post | Daily at 12:07, 22:11, 22:53, 23:17 and 23:49 IST, and whenever an episode is added | Uploads approved episodes to YouTube as **private with a publish time**, so YouTube itself makes them public. Posts each Reel to Instagram once its time has passed (up to 6 hours late, never twice). |
| Analytics | Daily at 08:43 IST | Saves YouTube views, average % viewed and watch time, plus Instagram views, reach, average watch time, skip rate, shares and saves, to `analytics/`. `analytics/README.md` is the latest table. |
| Maintenance | Mondays at 09:59 IST, or by hand | Refreshes the Instagram token so it never expires, then checks every login (posts nothing). Run by hand with an episode id to test Instagram processing without publishing. |

Safety guards:
- It refuses to touch any YouTube channel except Logistown (UCO67yF4oZdO9e6GsmZucapQ) and any Instagram account except @logistown.
- It only posts episodes whose `meta.json` says `"approved": true`.
- Before posting, it checks Instagram for a Reel with the same caption, so a Reel never goes out twice.

## Queue format

There is one folder per episode, `episodes/EP023/`:
- `video.mp4` is the final video.
- `meta.json` holds the episode details:

```json
{
  "id": "EP023",
  "approved": true,
  "title": "Why ... #shorts",
  "description": "2-3 sentences...\n\nLogistown explains how the world's stuff moves, one fix at a time. New episode every day.\n\nAnimated and voiced with AI tools; script researched and written by Logistown.\n\n#logistics #shorts",
  "tags": ["logistics", "explained"],
  "category_id": 27,
  "yt_publish_at": "2026-12-06T22:30:00+05:30",
  "instagram_caption": "Hook... Send this to...\n\nSpot Pidge? 🐦 Question?\n\n#logistics #explained",
  "ig_publish_at": "2026-12-06T22:50:00+05:30"
}
```

`state/posted.json` is written by the bot and records what went out where. Don't edit it, except to retry a slot it marked as missed.

## One-time setup (about 30 minutes, all free)

You do these steps yourself, because they involve your logins and keys. Paste every key into **GitHub > this repo > Settings > Secrets and variables > Actions > New repository secret**. Never paste a key into a file or a chat.

### A. YouTube (Google Cloud)
1. Go to https://console.cloud.google.com and create a project named `logistown-agent`.
2. Under **APIs & Services > Library**, enable **YouTube Data API v3** and **YouTube Analytics API**.
3. Under **OAuth consent screen**, choose External and give it any app name. Add yourself as a test user, then click **Publish app** to move it to **In production**.
   - This matters: while the app is in Testing, the login expires after 7 days.
   - You'll see an "unverified app" warning; that's fine, because only you use it.
4. Under **Credentials > Create credentials > OAuth client ID**, choose type **Web application**.
   - Add the authorised redirect URI `https://developers.google.com/oauthplayground`.
   - Save the Client ID and Client secret as the secrets **YT_CLIENT_ID** and **YT_CLIENT_SECRET**.
5. Open https://developers.google.com/oauthplayground.
   1. Click the gear icon, tick **Use your own OAuth credentials** and paste the client ID and secret.
   2. In the scope box, enter these three, separated by spaces:
      `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly`
   3. Click **Authorize APIs**. When Google asks which account or channel, **pick the Logistown channel**, not your personal one.
   4. Click **Exchange authorization code for tokens**, copy the **Refresh token** and save it as the secret **YT_REFRESH_TOKEN**.

### B. Instagram (Meta for Developers)
1. Go to https://developers.facebook.com/apps and create an app.
   - Use case: **Manage messaging & content on Instagram** (the Instagram API with Instagram Login).
2. In the app, go to **Instagram > API setup with Instagram login**.
   1. Click **Add account** and log in as **@logistown**.
   2. Make sure the permissions include `instagram_business_basic`, `instagram_business_content_publish` and `instagram_business_manage_insights`.
   3. Click **Generate token**, copy it and save it as the secret **IG_TOKEN**.
3. This token lasts 60 days. The Maintenance workflow renews it every Monday, which needs step C.

### C. Let the bot renew the Instagram token
1. Go to https://github.com/settings/personal-access-tokens/new and create a fine-grained token:
   - Repository access: only `logistown-agent`.
   - Repository permissions: **Secrets: Read and write**.
   - Expiry: the longest allowed.
2. Save it as the secret **GH_PAT**.
3. Note its expiry date: renew it before then, or the Instagram token stops being refreshed.

### D. Test (posts nothing)
1. Go to **Actions > Maintenance > Run workflow** and leave the box empty. It should print the Logistown channel name and @logistown.
2. Go to **Actions > Analytics > Run workflow**. `analytics/README.md` should fill in.
3. With an approved episode in the queue, run **Maintenance** again with that episode id. It should print `TEST PASSED`; nothing is published.
