# EP042 treatment: why does every Indian railway track sit on sharp stones?

Slot: Mon 28 Dec 2026, 22:30 IST (no Short has been queued since EP041 on 21 Dec, so today is the next free day, ~12 h away). Format: 3D, India, **strange-object-explained**. Domain: **trains / track infrastructure** (EP041 was trucks/packaging/food).

Why this topic (analytics, 28 Dec): the five lowest-skip Reels of the last 15 (milk 25.2%, sugarcane 26.1%, grain store 27.4%, Christmas tree 28%) open on one familiar thing you could hold; vehicles and situations lose. A track stone is the single most-seen, least-explained object in Indian travel: everyone has stared at it from a train window. Shares are still 0 on every recent Reel, so the episode is built on one claim people will send: about 4,000 tonnes of stone under every kilometre of track, i.e. ~250 lorry loads.

Outlier research (vidIQ, 28 Dec, India/global, hook embedding): the top adjacent-niche breakouts this month are Indian railway machines: a 3D simulation of a track-laying train (1.8M views, 27 s), a raw clip of a track-tamping machine (17.6x median), plus world's-biggest machines. All open on one machine or object in frame 1 with sound from 0 s. Copy the format (3D machine simulation, object first, voice at 0 s), not the content.

## Benchmark
- **Learn from:** 3D "how this machine works" simulations; the "why are there stones on tracks" curiosity question.
- **Don't take:** any brand, company, or real person; no map of India.

## Three candidate structures
1. **Strange object explained (chosen).** Stone in hand → goal (fix a sagging track before the 5 a.m. express) → smooth pebbles (joke) → they roll out → why sharp stones lock and drain (real) → 4 a.m. shovelling, 4,000 t/km (real) → 250 lorry loads → tamping machine (real) → express passes → either/or, loop.
2. **Build a railway from a dirt path.** Repeats EP032's build shape; too long.
3. **X vs Y: pebbles vs crushed stone.** Clear, but no deadline, no emotion.

## Logline and arc
Lo has to level a sunken stretch of track before the 5 a.m. express; pretty river pebbles roll away, sharp ballast and a tamping machine save the night.
Hook (01) → goal + deadline (02) → joke (03) → frustration (04) → how it works (05) → low point + number (06) → claim (07) → save (08) → relief + question + loop (09).

## Shot list (video-shotcraft cards)
| # | Framing / angle / move | Shot card | Why |
|---|---|---|---|
| 01 | Low hero close-up, Lo raising one sharp stone, slow dolly back | `opening/spotlight-hero-card` | One object, read in under a second |
| 02 | Night side tracking shot along the dip | `camera/tension-camera-moves` | Goal + deadline |
| 03 | Top-down crane descending as pebbles pop in | `camera/overhead-camera-moves` | Joke spike, Lo flosses |
| 04 | Wide low side shot, wagon rolls, pebbles squirt out, shake | `camera/depth-layer-moves` | Frustration |
| 05 | Macro orbit on interlocking stones, then a low dolly as rain drains through | `reveal/pull-back-reveal` | The "aha" |
| 06 | Slow push-in on Lo shovelling, count-up | `camera/push-in` | Low point |
| 07 | Crane up over a queue of lorries | `camera/overhead-camera-moves` | Scale of the claim |
| 08 | Tracking side shot with the tamping machine | `camera/tracking` | The save |
| 09 | Express whips past, dolly into the exact frame-1 framing, loop cut | `transition/loop-cut` | Relief, question, rewatch |

## Beat sheet
0–3 s hook; ~6 s goal + deadline; 7–11 s pebble joke and fail; 11–15 s how it works; 15–20 s 4 a.m. + 4,000 t; ~22 s 250 lorries; 23–27 s tamping; 27–31 s express + question, loop.

## Sound design
| Moment | Sound |
|---|---|
| Card / pills | pop |
| Deadline | tick ×3 |
| Pebbles in | whoosh + ticks + ding |
| Wagon / pebbles out | engine, thud, boing ×3, crack |
| Stones hold | thud + ding |
| Rain | rain |
| Shovel | thud; count ticks + ding |
| Lorries | honk + ticks + ding |
| Tamper | engine + rhythmic thuds |
| Express | whoosh + honk |
| Loop | whoosh |

## Toolkit
- **lib3d (three.js):** new INDIA TRACK-BED kit in `motion/lib3d.js`: `ballastBed3` (instanced stones or pebbles, concrete sleepers, segmented rails), `poseStones`, `sagTrack`, `heroStone3`, `shovel3`, `tamper3`.
- **pixelfx / Manim / Blender / Rapier:** not used. The pebble scatter is a scripted per-instance animation (deterministic, cheap); a physics bake of 3,600 pebbles would cost render time for no clarity.
