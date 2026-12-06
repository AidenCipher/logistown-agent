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

## Steps
0. **Get the repo.**
   - Attach it with the `add_repo` tool (owner `AidenCipher`, repo `logistown-agent`, access `push`), then clone it as the tool's result instructs.
   - Install what you need: `pip install --break-system-packages playwright numpy requests` and `python -m playwright install chromium`, plus `ffmpeg` and the fonts in `assets/fonts` if they're missing.

1. **Performance analytics.**
   - Read `analytics/README.md`. The GitHub bot refreshes YouTube stats daily at 08:43 IST, free.
   - Read `state/posted.json` and `episodes/*/meta.json`.
   - For Instagram: call `vidiq_balance`. If at least 10 credits are left, call `vidiq_instagram_my_post_analytics` (account above, limit 10). Otherwise use the free `vidiq_social_post_list` for post status only.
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
   - Use `vidiq_youtube_search` or `vidiq_trending_videos` only if credits allow.
   - Decide what is trending now and what will likely trend in the next 1–2 weeks, such as seasonal events, sales or shipping news.
   - Pick **one** topic that fits the trend, the channel's niche and what the analytics say works.
   - Don't repeat a topic that is already in `episodes/` or `reference/`.

3. **Pick the slot.** The publish time is the next day with no Short at 22:30 IST that is at least 6 hours away. Look at `episodes/*/meta.json` and `vidiq_social_post_list` for YouTube, and use the next free day.

4. **Write the episode** as `episodes/EPnnn/`. `nnn` is the next number after the highest in `episodes/` (EP022 was the last made before this system, so start at EP023).
   - **`episode.json`:**
     - Use the same schema as `reference/EP013/episode.json`: `id`, `title` (under 70 characters), `description` (2–3 sentences), `tags`, `publish_at` (ISO with +05:30, at 22:30), `instagram_caption` (hook, share prompt, one either/or question, hashtags), `format: "code"`, and `lines[]` of `{shot, scene, text}`.
     - Write **7 lines of 70–85 words in total**, for 25–32 s.
   - **`scenes.js`:**
     - Copy the kit block at the top of `reference/EP013/scenes.js` unchanged.
     - Add one `SCENE` and one `CUE` per line, using `motion/lib.js`.
     - Follow `PLAYBOOK.md`: Lo's character and growth, Pidge hidden in one shot, the FIX 1/2/3 tracker, and `followCard` plus `loopBack` in the last scene.
     - Keep key action between y=250 and y=1260, and keep y=1270–1520 clear for captions.
   - **Write for the voice.** The narrator is Kokoro `af_heart`. It takes its emotion and pauses from punctuation, and the build adds a clear beat after every mark:
  - Use `!` for surprise and payoffs, `?` for real questions, and `...` before a reveal (the longest pause).
  - Use `,` and `—` for short breaths and `:` before a fix ("Fix one: a milk run.").
  - Keep sentences short, and use an exclamation or question in most lines so the read never goes flat.
  - Don't use ALL CAPS or emoji in `lines[].text`, because the voice can't read them.
- **What the data says works:**
     - The first frame is a strange, concrete picture or an X-vs-Y comparison, never an abstract question.
     - The first fix lands by about 8 s.
     - There's no recap; end with a one-line payoff that loops back to the hook.
     - Ask the viewer an either/or question.
   - **Check before pushing:** render contact sheets with Playwright (a few frames per scene via `window.renderShot`), **look at them**, and fix overlaps, off-screen parts, unreadable text and JS errors.

5. **Push and build.**
   - Commit and push the two files. The GitHub Action `build.yml` then makes the voice (Kokoro, free), renders, commits `video.mp4`, `meta.json` and `preview.jpg`, and uploads to YouTube as private with `publishAt`, so YouTube makes it public itself.
   - Poll with `git pull` every ~60 s for up to 40 min.
   - If `build_error.txt` appears, read it, fix the episode, delete the error file, push again, and wait again. Make at most 3 attempts.
   - Look at `preview.jpg`. If something is clearly broken, fix it: delete `video.mp4` and `meta.json` and push again.

6. **Instagram.**
   - Once `video.mp4` exists, call `vidiq_video_upload` with `url = https://raw.githubusercontent.com/AidenCipher/logistown-agent/main/episodes/EPnnn/video.mp4`.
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
