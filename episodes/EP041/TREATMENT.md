# EP041 treatment: one day of eggs, from one district

Slot: Mon 21 Dec 2026, 22:30 IST (next free day; EP035 on 19 Dec, EP040 on 20 Dec). Format: 3D, India, **strange-object-explained** (not a build story; first episode under the 19 Dec owner review). Domain: **trucks / packaging / food supply** (EP040 storage, EP035 dairy rail).

Why this topic (analytics, 19 Dec): every Instagram Reel under ~30% skip opened on one familiar food or object made strange and huge (green banana at sea 32.5%, Christmas tree 28%, Lo chewing a cane stalk 26.1%). Every Reel over ~38% opened on a vehicle or situation (bullock cart 54.5%, raft 49.3%, mule 38%, plane shower 40%). So frame 1 is a single everyday food at an absurd scale: a mountain of eggs. Shares are ~0 on 39 of 40 videos, so the episode is built around one claim people argue about: one district lays more than one in ten of India's eggs.

Outlier research (vidIQ, India, 19 Dec): the breakout Indian Reels/TikToks this month in adjacent niches (Indian Railways locomotives, RC trucks, a ship's anchor "brake", a 3D train-safety explainer at 187x median) all open on one physical object in the first second with the narration already running, and most are moderate-paced explainers rather than story montages. Copy the format: object first, voice from frame 1.

## Benchmark
- **Learn from:** "this is how much X one place makes in a day" scale Shorts; the 3D technical explainer outlier (one object, one question, voice at 0 s).
- **Don't take:** any brand, farm, company or real person; no map of India; signs read only city names.

## Three candidate structures
1. **Strange object explained (chosen).** Egg mountain → goal (Lo's share to Amma's tea shop in Kochi by six) → roll them downhill (joke) → omelette → one egg per cup, trays of 30 (real) → midnight pothole, eggs can't touch (how it works) → six a.m. breakfast → the shareable number → either/or. 9 lines, ~32 s.
2. **Build an egg lorry from a basket.** Longer, and the build shape is what the owner asked us not to force.
3. **X vs Y: tray vs basket.** Clear, but the scale claim (the shareable bit) gets lost.

## Logline and arc
Lo has to get his share of one day's Namakkal eggs to a Kochi tea shop before it opens at six; gravity makes an omelette, a paper tray makes it work.
Hook (01) → goal + deadline (02) → joke (03) → low point (04 "Omelette.") → real fix (05) → tension (06 pothole) → relief (07) → claim (08) → question + loop (09).

## Shot list (video-shotcraft cards)
| # | Framing / angle / move | Shot card | Why |
|---|---|---|---|
| 01 | Low hero angle, slow dolly back from Lo raising one egg before the egg mountain | `opening/spotlight-hero-card` | One strange object, read in under a second |
| 02 | Side tracking shot along the highway with Lo carrying a tray stack to the painted lorry | `camera/tension-camera-moves` | Goal and deadline |
| 03 | High 3/4 crane down the hillside as the eggs roll | `camera/overhead-camera-moves` | Joke spike |
| 04 | Top-down crash zoom onto the omelette, shake, POW | `transition/whip-zoom` | Punch line, low point |
| 05 | Macro top-down on a 30-cell tray filling, then pull-back dolly to the loaded lorry | `reveal/pull-back-reveal` | The real fix, scale |
| 06 | Night tracking shot, bump on the pothole, cut to a low orbit inside the load | `camera/depth-layer-moves` | Tension, then how it works |
| 07 | Orbit at the Kochi tea shop at dawn | `camera/basic-3d-scene` orbit | Relief, warmth |
| 08 | Crane rise over the mountain to near top-down, lorries leaving | `camera/overhead-camera-moves` | The number, at scale |
| 09 | Dolly back into the exact frame-1 framing, loop cut | `transition/loop-cut` | Question + rewatch |

## Beat sheet
0–3 s hook; ~5 s goal + deadline; 7–10 s joke + "Omelette."; 10–16 s trays; 16–20 s pothole; ~22 s breakfast; 23–29 s the claim; 29–32 s question, loop.

## Sound design
| Moment | Sound |
|---|---|
| Card / pills | pop |
| Lorry | honk (low), engine |
| Eggs rolling | whoosh + boing |
| Omelette | crack + thud |
| Eggs into tray | tick count + ding |
| Pothole | thud + boing |
| Breakfast | hiss (steam) + ding + chime |
| Number | tick count + chime |
| Loop | whoosh |

## Toolkit
- **lib3d (three.js):** all sets; new INDIA EGG kit in `motion/lib3d.js`: `egg3`, `eggMountain3` (instanced), `eggTray3`, `trayStack3`, `stackBox3`/`trayLoad3`, `omelette3`, `pothole3`, `poultryShed3`, `appamPlate3`, `teaShop3`.
- **pixelfx:** one moment only, the cartoon POW on the omelette (04).
- **Manim / Blender / Rapier:** not used. The number is one ratio shown with ten egg icons; rolling eggs read fine as a scripted animation, and a physics bake would add render time for no clarity.
