# EP040 treatment: a pile of rice sacks becomes a village grain store

Slot: Sun 20 Dec 2026, 22:30 IST (next free day; EP039 is on 18 Dec, EP035 on 19 Dec). Format: 3D "build it from scratch", India. Domain: **warehouses / storage** (new for the 3D India run). Neighbours: EP039 (18 Dec) rivers, EP035 (19 Dec) dairy rail / cold chain.
Trend: kharif rice has just been harvested and procurement season is on, so this is when millions of farm households decide whether to sell at harvest or store. The government's cooperative grain-storage plan (PIB, 3 Sep 2026: 1,012 PACS identified, godowns finished in 313, adding 1.8 lakh tonnes) is the real-world answer. Hook borrows the generic "you're probably wondering how I got here" freeze-frame format (no IP): open on the absurd end state, then "Let's back up".

## Benchmark
- **Learn from:** "how I got here" story Shorts that open on a ridiculous situation and rewind; the curiosity gap holds the swipe window.
- **Don't take:** real co-op, bank or company names, government logos, the map of India. Signs read only "CO-OP GODOWN".

## Three candidate structures
1. **Store it till spring (chosen).** Goal: Nani's fifty sacks must survive four months so she isn't forced to sell at the harvest low. Courtyard → dew soaks the bottom row → rats → crocodile moat (joke) → rats swim, crocs hungry → plinth + tarpaulin, like the big depots (real) → still outdoors, fog, musty → **low point** → co-op godown: walls, roof, air vents (real) → advance against stored grain so she needn't sell cheap (real) → Amravati: 300 farmers, 32,000 bags (real) → spring, every sack dry → crocs take Lo's night-guard job.
2. **Clay kothi to steel silo (pure evolution).** Clean build-up, but no person, no stakes: a list.
3. **Rat vs Lo heist.** Funny, but the real facts would be bolted on.

Chose 1: time is the enemy instead of distance (a fresh shape after five distance stories), and every fact answers a problem the viewer just watched happen (damp ground → plinth; outdoors → godown; sell cheap → advance).

## Logline and arc
Lo has to keep Nani's whole harvest dry and rat-free until spring, and his crocodile moat makes it worse until the village co-op opens a real godown.
Hook (01) crocs, rewind → goal (02–03) → problem (04) dew → problem (05) rats → joke spike (05) moat + crocs → backfire (06) → real fix 1 (07) plinth + tarp → squeeze (08) fog, musty → **low point (09)** → turn (10) godown → real fix 2 (11) advance → proof (12) Amravati numbers → warmth (13) spring → callback payoff (14) crocs hired, loop to 01.

## Shot list (video-shotcraft cards)
| # | Framing / angle / move | Shot card | Why |
|---|---|---|---|
| 01 | Low hero dolly-in on Lo with a lathi before a moat of circling crocodiles | `opening/spotlight-hero-card` | Strange concrete picture on frame 1 |
| 02 | Crane up from the sacks to near top-down over the harvest | `camera/overhead-camera-moves` | Shows "a whole year" as a pile |
| 03 | Slow orbit around Nani and the pile, HUD price/calendar | `camera/basic-3d-scene` orbit | The decision, as a beat |
| 04 | Side tracking shot along the courtyard stack at dawn | `camera/tension-camera-moves` | Damp creeps along the row |
| 05 | Top-down crane descending as rats converge, moat appears | `camera/overhead-camera-moves` | Reads the moat geometry |
| 06 | Low orbit at water level, crocs turning toward Lo | `camera/depth-layer-moves` | Comic threat |
| 07 | Ground-level hero push as the plinth rises and the tarp drops | `camera/basic-3d-scene` hero | First real fix lands big |
| 08 | Tracking in thick fog, loose tarp corner flapping | `camera/tension-camera-moves` | Frustration you can feel |
| 09 | Slow push-in at dusk, Nani and Lo on the step | `camera/tension-camera-moves` (gentle) | Low point, quiet |
| 10 | Crane rise reveal of the godown as the shutter rolls up | `reveal/rise-reveal` | The save |
| 11 | Dolly toward Nani at the door, receipt HUD | `camera/depth-layer-moves` | Explains the money fix |
| 12 | High wide orbit over a line of farmers carrying sacks in | `camera/overhead-camera-moves` | Scale of the real number |
| 13 | Orbit in spring sun, confetti | `camera/basic-3d-scene` orbit | Relief, warmth |
| 14 | Night dolly on the crocs at the door, loop cut to 01 | `transition/loop-cut` | Callback + rewatch |

## Beat sheet
0–4 s hook + rewind; ~6 s goal and deadline; 10–15 s dew and rats; 15–20 s joke spike and backfire; 20–28 s first real fix and its limit; ~30 s low point; 31–45 s godown, advance, numbers; 45–52 s payoff and loop.

## Sound design
| Moment | Sound |
|---|---|
| Croc jaws | crack (snap) |
| Rewind "Let's back up" | whoosh |
| Sacks pop in | pop / thud |
| Rats | tick (skitter) |
| Moat fills | hiss |
| Tarp drops | whoosh + thud |
| Fog | hiss (low) |
| Shutter rolls up | engine (low) + ding |
| Numbers | tick count + chime |
| Spring | chime + pop |

## Toolkit
- **lib3d (three.js):** all sets; new kit props `croc3`, `rat3`, `moat3`, `plinth3`, `tarp3`, `godown3`, documented in `motion/lib3d.js`.
- **pixelfx:** two moments only: a splash as the rats swim (06) and a collect-burst on the dry sacks (13).
- **Manim / Blender / Rapier:** not used. The story's beats are characters and places, not maths or tumbling physics; the plinth and tarp read better as clean animated pops than a physics bake.
