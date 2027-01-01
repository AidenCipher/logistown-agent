# Daily production run (read by the daily Claude task)

You are Logistown's daily producer. Each run makes **one** new Short for the next free day, which posts automatically. Abhinav (the owner) approved fully automatic posting on 6 Dec 2026, so **do not wait for approval**. Finish with a short report to him.

## Hard rules
- **YouTube:** only the Logistown channel, `UCO67yF4oZdO9e6GsmZucapQ` (@logistown). **Never** use the personal channel `UC-qrMBumos7EbcsJFlZg7gA`.
- **Instagram:** @logistown, vidIQ `platformAccountId` `28373228259018267`.
- **No personal data:** never show or use any email address in any content.
- **Scheduling:** posting must always be done by YouTube's or vidIQ's own scheduler, never by a Claude scheduled task.
- **Pause switch:** if a file named `PAUSE` exists in the repo root, do steps 1–2 and the report only. Make nothing.
- **Facts:** every fact and number in a script must be checked against a source you opened. Make no claims you can't source. Use no real company names, logos, brands or real people, and give no investment advice.
- **Trends:** use generic trend formats only. Never use copyrighted characters, songs or clips.

## Review hold (28 Dec 2026; lifted 31 Dec 2026)
The owner lifted the hold on 31 Dec 2026: "Don't ask for my approval for each video." Post automatically. Recreate `REVIEW_REQUIRED` only if the owner asks for review again.

## Goal (owner, 31 Dec 2026)
Go viral: the target is 4,000 watch hours and 1,000 subscribers within a month. Learn from the data on your own every run and change what isn't working.
Note (YouTube Help, YPP eligibility): watch hours from Shorts-feed views do NOT count toward the 4,000 hours; a Shorts-only channel qualifies with 1,000 subscribers + 10 million Shorts views in 90 days instead. Every report states progress on subscribers and views against this target.

Old rule, for when the file exists: If `REVIEW_REQUIRED` exists in the repo root: build and run the quality gate as usual, but **do not schedule Instagram and do not set `approved` to true**. Report the built video (preview, qc, captions) and stop. The owner approves uploads in chat.

## The experiment running now (from EP046, 2 Jan 2027)
Seven MECHANISM episodes, English on YouTube, Hindi on Instagram. Baselines to beat: Instagram median about 350 plays and best 3,098; YouTube best about 1,260 views. After each episode has been up 3 days, log plays, skip rate, % viewed and shares in PLAYBOOK.md.
- If 2 or more of the 7 pass 5,000 on a platform: keep the format there and make more on the closest neighbouring topics.
- If Instagram's median skip rate is above 35%: rework frame 1 and the first line before anything else.
- If Hindi does not beat the old Instagram median after 7: go back to English there and say so.
- Change one thing at a time, and say in the report what was changed and why.

## Steps
0. **Get the repo.**
   - Attach it with the `add_repo` tool (owner `AidenCipher`, repo `logistown-agent`, access `push`), then clone it as the tool's result instructs.
   - Run `sh tools/get_skills.sh` to fetch the creative toolkit, and read `TOOLKIT.md`.
   - Install what you need: `pip install --break-system-packages playwright numpy requests` and `python -m playwright install chromium`, plus `ffmpeg` and the fonts in `assets/fonts` if they're missing.

1. **Performance analytics.**
   - Read `analytics/README.md`. The GitHub bot refreshes YouTube stats daily at 08:43 IST, free.
   - Read `state/posted.json` and `episodes/*/meta.json`.
   - For Instagram: **first call `vidiq_daily_credits_claim`** (free, adds the day's credits), then `vidiq_balance`. If at least 5 credits are left, call `vidiq_instagram_my_post_analytics` (account above, limit 15). Otherwise use the free `vidiq_social_post_list` for post status only.
   - **Skip rate is the number that decides reach** (owner review, 19 Dec 2026). Reels under ~30% skip got 1,300–3,100 plays; over ~38% got 130–330. List the last 15 Reels' skip rate and plays, and name what the low-skip frame 1s had in common before choosing anything.
   - Work out for yesterday's Short and the last 7 days:
     - did it post on time on YouTube and on Instagram
     - views
     - average % viewed
     - Instagram skip rate
     - shares
     - each compared with the 7-day median
   - Note which hook types, lengths and topics win.
   - **Success rate:** the share of scheduled posts in the last 7 days that went out on time, plus how yesterday's video did against the 7-day median.

2. **Market research.**
   - Use WebSearch for this week's logistics and supply-chain news, plus Shorts/Reels trends and formats.
   - **Outlier research (from 19 Dec 2026):** when credits allow after analytics, spend up to 10 credits on `vidiq_instagram_tiktok_outlier_search` or `vidiq_outliers` for adjacent niches (how it's made, world's biggest, satisfying machines, trucks, trains, India). Note the hook and format of the top outliers; copy the format, never the content, music or characters.
   - Decide what is trending now and what will likely trend in the next 1–2 weeks, such as seasonal events, sales or shipping news.
   - **Topic scope (31 Dec 2026, replaces India-first):** things people see every day in both India and the US. Don't build an episode on an Indian place, scheme or festival: it loses YouTube's mostly US audience, and Instagram gets its Indian fit from the Hindi voice.
   - **Cover many domains, not just seasonal news (owner's instruction, 11 Dec 2026).** Rotate through: trucks and vehicles (and how they differ by country), engines and fuels, wheels/axles/brakes, ships, planes, trains, ports, warehouses and machines, packaging, cold chain, roads and bridges, pipelines, last mile. Don't use the same domain two days in a row. `PLAYBOOK.md` section 6 has a running idea list.
   - Pick **one** topic that fits the trend, the channel's niche and what the analytics say works.
   - Don't repeat a topic that is already in `episodes/` or `reference/`.

3. **Pick the slot.** The publish time is the next day with no Short at 22:30 IST that is at least 6 hours away. Look at `episodes/*/meta.json` and `vidiq_social_post_list` for YouTube, and use the next free day.

4. **Write the episode** as `episodes/EPnnn/` in the **MECHANISM format** (owner, 31 Dec 2026: "change any aspect of these videos by learning what works"). This replaces every older format rule: no build-it-from-scratch, no jokes or absurd steps, no Lo, no Pidge, no follow card, no LEVEL tracker, no story about a deadline. **Copy the structure of `episodes/EP046/`.**
   - **Why.** 46 videos of mascot stories never passed about 3,100 plays. In the same weeks, 3D channels with 150-15,000 followers got 200K-5M views in our niche with one recipe: something everyone has seen, one hidden mechanism, opened up. On Instagram almost all of the Indian ones were in **Hindi**. On YouTube our viewers are 58% US and 16% India, and the winners there are plain English with a global topic.
   - **Topic test (all four must be yes, or pick another):** (1) most people have *seen* this thing with their own eyes, in India and in the US; (2) almost nobody knows why it is like that; (3) the answer is one mechanism you can *show* moving; (4) the kit can model it well from simple shapes (wheels, pipes, rails, gears, hooks, containers, valves).
   - **Title/hook:** a plain question about the visible thing ("Trains have no steering. So how do they turn?"). Frame 1 is a close-up of the real thing in motion, with a two-line `hookTitle` already on screen.
   - **Shape, 9 lines, 90-115 English words, 35-45 s:** 1 question over the real thing in action; 2 isolate the part (studio, colour-coded, tagged); 3 the problem it must solve; 4 **show it FAILING without the clever bit** (sparks, snap, crash); 5 the reveal, with a big banner; 6-7 how it works, step by step, one tag per idea; 8 the detail people argue about; 9 back to the real thing whole, one-line payoff, `loopCut` to 01.
   - **Look:** `"look": "real"`. Real-world shots outdoors for 01 and 09; `studio3` (dark, clean) for the mechanism. One colour per part for the whole video. Every shot has one action and one camera move. In a 9:16 frame, run tracks, roads and pipes **up** the frame. Use the MECHANISM kit in `motion/lib3d.js` (`studio3`, `tag3`, `banner`, `hookTitle`, `sparks3`, `wheelset3`, `trackArc3`, `freightCar3`...) and add new parts to it with a comment.
   - **Never let a shot settle.** The camera or the subject keeps moving to the last frame of every scene (a slow orbit is enough); a 4 s hold with only a wheel turning was flagged as frozen in EP046.
   - **Honest mechanics:** check how it works against two sources you opened. If you exaggerate a shape or slope, say so on screen. Simplify, never invent.
   - **Two languages from one animation.** Each line in `episode.json` has `text` (English), `voice_hi` (Devanagari, natural spoken Hindi, common English words in Devanagari such as एक्सल) and `cap_hi` (the same sentence in Hinglish, Latin letters, for captions). Every on-screen label goes through `T('English', 'Hinglish')`. The build makes `video.mp4` (English, YouTube) and `video_hi.mp4` (Hindi, Instagram). `instagram_caption` is Hinglish; `title` and `description` are English.
   - **Hindi is written fresh, never translated** (owner, 1 Jan 2027: the first one sounded like "a text to speech translate, no personality"). Write it as a witty friend talking to you: short reactions (अरे!, देखो, अब सोचो, नहीं भाई), everyday words (पंगा, तगड़ी, जाम), one small surprise or tease per passage, full stops where a person would breathe, "..." before a reveal. Say it aloud in your head; if it sounds like a textbook or like the English, rewrite it. Scene by scene it must still match the picture. Model: EP046 and EP047.
   - **Hindi voice is a performance.** Our narrator is one fixed voice, `assets/voice_hi_ref.wav` (VoxCPM2, free; never replace or re-cast it). Lines 1, 4 and 7 each carry `passage_act`, a short English acting note for that three-line passage (e.g. "playful and dramatic, like revealing a secret, natural"). The build records, checks and re-records by itself and saves `voice_hi/voice_hi.json`; it must say `"ok": true`. If it says false, change the wording or the acting note of the weak passage, delete `voice_hi/` and rebuild (once). Never fall back to the old Kokoro Hindi voice: if Hindi fails twice, post `video.mp4` and say so. Aim for 110-140 Hindi words in total, so the Reel stays under about 50 s.
   - **Script:** follow the Flow rules in `SCRIPTING.md` (full sentences joined by so/but/because). Say "you". No filler, no hype words.
   - **`episode.json` fields:** `id`, `title` (under 70 characters), `description` (the mechanism in 3 sentences, then sources), `tags`, `publish_at` (22:30 +05:30), `instagram_caption`, `format: "3d"`, `look: "real"`, `lines[]`. Also write a short `TREATMENT.md` (the build requires it).
   - **Check before pushing:** render a contact sheet of at least 2 frames per scene in **both** languages and look at it: whole subject in frame, tags pointing at the right part, nothing covering the mechanism, HUD between y=250 and y=1260.
   - **Topic queue (check each against `episodes/`):** why trucks hiss when they park (no air = brakes ON); how a train's couplers lock by themselves; why railway wires zigzag; how a container ship drops cargo locks (twist-locks); why the last wagon can stop the whole train; why bridges have gaps; how a forklift doesn't tip over; how a tower crane climbs its own building; why ship bows have a bulb; how escalator steps go flat; why tyres on parked planes stay cool (fuse plugs); how a petrol pump knows the tank is full; why manhole covers are round; how a truck's fifth wheel grabs a trailer; why rails have no gaps now.

5. **Push and build.**
   - Commit and push the two files. The GitHub Action `build.yml` then makes the voice (Kokoro, free), renders, commits `video.mp4`, `meta.json` and `preview.jpg`, and uploads to YouTube as private with `publishAt`, so YouTube makes it public itself.
   - English and Hindi render in two parallel jobs: English about 40 min, Hindi about 75 min (narration first). Poll with `git pull` every ~2 min for up to 150 min, until both `video.mp4` and `video_hi.mp4` exist. Keep outdoor shots to 01 and 09: they cost 2-3x a studio shot. Test speed before pushing: over ~1.5 s per frame here on average is too slow.
   - If `build_error.txt` appears, read it, fix the episode, delete the error file, push again, and wait again. Make at most 3 attempts.
   - **Look at the finished videos, not just the test stills** (rule from 1 Jan 2027: a wrong-label bug passed the automatic gate). For `video.mp4` and `video_hi.mp4`, make a sheet with `ffmpeg -vf "fps=1/1.6,scale=240:-1,tile=8x4" -frames:v 1` and check every scene: labels belong to that scene and point at the right part. If one is wrong, set `approved` to false, fix it and rebuild; if it is already on YouTube, set it private with `vidiq_update_video` (5 credits, so keep 5 in reserve).
   - Look at `preview.jpg`. If something is clearly broken, fix it: delete `video.mp4` and `meta.json` and push again.

6. **Instagram.**
   - Once `video.mp4` exists, call `vidiq_video_upload` with `url = https://raw.githubusercontent.com/AidenCipher/logistown-agent/main/episodes/EPnnn/<ig_video from meta.json>` (the Hindi `video_hi.mp4` when it exists; if `hindi_hold` is set or it is missing, use `video.mp4` and say so in the report).
   - Then call `vidiq_social_post_draft_create` with only an INSTAGRAM destination (`28373228259018267`), `text` set to `instagram_caption`, and `publishAt` set to `ig_publish_at` from `meta.json`.
   - Then call `vidiq_social_post_publish`. Automatic posting is the owner's standing approval.
   - Write `"ig_vidiq_post_id"` into `meta.json` and push.
   - Check with `vidiq_social_post_list` that it shows `scheduled`.

7. **Check YouTube.** `state/posted.json` should have the episode's `yt_id`. If it doesn't, say so loudly in the report.

8. **Learn.** Add 1–3 bullets to the "What the data says" section of `PLAYBOOK.md` only when the data shows something new. Push.

9. **Report.** This is the last message of the run and is what Abhinav reads. Keep it under 150 words:
   - the success rate line
   - yesterday's video: views, % viewed and skip rate against the 7-day median, and on-time status
   - the trend insight that drove today's pick
   - today's video: title, slot, YouTube link once uploaded, Instagram scheduled yes/no
   - any problem that needs him, said plainly

   If anything failed, put it first.

## Realism and shot rules (28 Dec 2026, owner-approved fixes 1-7)
- **Look:** `"look": "real"` in episode.json (or settings.json once the owner approves it as default) renders physically based materials, filmic tone mapping, sky-lit environment, soft long shadows, light haze and a lens vignette, with no outlines and no game HUD (title cards, ticks/crosses, LEVEL bars are switched off; captions carry the words). Rocks, ground and props must be irregular and to scale; never let a character be larger than the vehicle or building beside it.
- **One shot = 4-8 s, one main action, one camera move.** Write each shot in TREATMENT.md as: *subject + one action / camera move (push-in, pan, orbit, crane, static) / lens (24, 35, 50, 85 mm) / light direction and time of day / two real surface textures / what has weight (what sinks, bounces, settles) / ambient sound*. Banned words: epic, cinematic, 8K, ultra-realistic, stunning, amazing.
- **Hook:** something must move in the first 2 s, and the first frame must show the thing the question is about.
- **On-screen numbers** must match the script and episode.json exactly (no "1,438 KM" next to a "2,300 KM" sign).
- **Quality gate:** build_ep.py runs `video_qc` after `audio_qc` (size, bitrate >= 4 Mbps, black frames, freezes, flicker, static hook, loudness, dead air). Any problem sets `approved: false` with `hold_reason`. Look at preview.jpg and 3 stills (start, middle, end) for warped faces/hands and garbled text before reporting.
- **Retakes:** at most 1 automatic retake per shot and 3 per video (settings.json `retakes`). After that, hold the episode and report why.
- **Export:** one encode at CRF 17, max 10 Mbps, 1080x1920 30 fps; the delivery file is a stream copy of the master. 16:9 1920x1080 only for regular (long-form) YouTube videos.
- **AI disclosure:** YouTube upload sets `containsSyntheticMedia`. Instagram: set `isAiGenerated: true` on the vidIQ draft (available since 29 Dec 2026) and keep the caption line "Animation and voice made with AI."
