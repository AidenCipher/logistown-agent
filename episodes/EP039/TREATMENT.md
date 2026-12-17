# EP039 treatment: one log raft becomes a river barge on the Ganga

Slot: Fri 18 Dec 2026, 22:30 IST (next free day; EP035 is on 19 Dec). Format: 3D "build it from scratch", India. Domain: **rivers and inland shipping** (new for the India run). Neighbours: EP038 (17 Dec) roads/tunnels, EP035 (19 Dec) dairy rail.
Trend: India's inland-waterway push (cargo up from ~146 to ~198 million tonnes in a year; NW-1 cargo up 220% in a decade; ₹5,000 crore Jal Marg Vikas project on Varanasi–Haldia) plus the year-end rush to markets before New Year. No single viral news item this week, so the topic is chosen for domain rotation and a strange concrete hook (a man on a mountain of rice sacks on the ghats).

## Benchmark
- **Learn from:** "one barge vs a line of trucks" comparison Reels and "satisfying dredging" clips: the payoff is the reveal of scale (one boat, a highway-long queue of trucks).
- **Don't take:** real shipping-line or barge-operator names, temple close-ups, religious imagery, songs. Signs read only place names.

## Three candidate structures
1. **Raft to barge, against the clock (chosen).** Goal: the village's 2,000 t of rice from Varanasi to Kolkata's markets by New Year's Eve. Road = 125 truckloads (real) → the river goes there anyway → raft → dry-season Ganga barely moves (real) → robot legs (joke) → sandbank, sacks slide off → low point (stuck, 4 days left) → dredger cuts a buoyed lane → 2–3 m deep 330+ days a year (real) → barge = 125 trucks (real) → Kolkata on NYE → next mountain: potatoes (loop).
2. **Truck convoy vs barge race.** Clear X-vs-Y, but no low point and Lo is only a spectator.
3. **History of Ganga trade (country boats to barges).** Rich, but it's a list, which SCRIPTING.md forbids.

Chose 1: the 125-trucks number is planted as the problem in line 3 and paid off in line 12; the depth fact answers the sandbank the viewer just watched sink the raft.

## Logline and arc
Lo has to float a whole village's rice down the Ganga before New Year, and the slow, shallow winter river beats him until he follows the dredger's lane.
Setup (01–02) goal + deadline → problem (03) 125 truckloads, one truck → idea (04) the river → build (05) raft → squeeze (06) slow current (real), a cow overtakes → joke spike (07) robot legs → fall (08) sandbank → **low point (09)** stuck, 28 Dec → turn (10) dredger + buoys → real fact (11) 2–3 m, 330+ days → save (12) barge = 125 trucks (real) → warmth (13) Kolkata NYE → loop (14) next mountain.

## Shot list (video-shotcraft cards)
| # | Framing / angle / move | Shot card | Why |
|---|---|---|---|
| 01 | Hero from the water: Lo waving on a pyramid of sacks on the ghat, slow dolly back | `opening/spotlight-hero-card` | Strange concrete picture on frame 1 |
| 02 | Crane rise to near top-down over the pile, calendar HUD | `camera/overhead-camera-moves` | Deadline as an object |
| 03 | Close on the one truck, then pull up and back over a highway-long queue of trucks | `camera/depth-layer-moves` | The 125 becomes a picture |
| 04 | Slow track along the bank toward the sign, arrow downstream | `camera/tension-camera-moves` (gentle) | The idea lands |
| 05 | Orbit around the raft as logs and sacks pop in | `camera/basic-3d-scene` orbit | Build beat |
| 06 | Side tracking shot locked to the raft; the cow walks out of frame ahead | `camera/tension-camera-moves` | Frustration you can see |
| 07 | Extreme low angle as the legs unfold, tracking the stride | `camera/basic-3d-scene` hero | The joke needs a heroic build |
| 08 | Locked wide with a shake as the legs sink; splash | `rhythm/beat-cut-moves` | Comic payoff on the thud |
| 09 | Top-down at dusk, slow push in on Lo slumped on the stranded raft | `camera/overhead-camera-moves` | Low point = small, still |
| 10 | Wide crane as the dredger passes and buoys pop up in its wake | `camera/depth-layer-moves` | Rhythm of the buoys |
| 11 | High crane over the buoyed lane + cross-section HUD | `data` callout | Real fact readable |
| 12 | Orbit as raft morphs to barge, then pull up to the barge beside a line of trucks | `transition/transition-morph` + reveal | Scale payoff |
| 13 | Gentle dolly at a night market stall, fireworks | `camera/depth-layer-moves` | Warmth |
| 14 | Push in to the exact frame-1 framing as potato sacks stack | `transition/transition-hidden-cut` | Loop |

## Beat sheet (approx., 55 s)
0–5 s goal (01) · 5–8 s deadline (02) · 8–13 s 125 truckloads (03) · 13–17 s the river (04) · 17–20 s raft (05) · 20–26 s slow river, cow (06) · 26–29 s robot legs, retention spike (07) · 29–33 s sandbank (08) · 33–36 s stuck, low point (09) · 36–41 s dredger lane (10) · 41–46 s 2–3 m, 330 days (11) · 46–52 s barge = 125 trucks (12) · 52–55 s Kolkata NYE (13) · 55–58 s potatoes + loop (14).

## Sound design
No music bed; rhythm from the voice and SFX (assets/sfx only).
| Section | Ambience | Foley / SFX | State |
|---|---|---|---|
| 01–02 | river | whoosh in, pops | curious |
| 03 | traffic | ticks as trucks appear, ding at 125, honk | dismay |
| 04–05 | river | whoosh, thuds as logs land, pops per sack | hope |
| 06 | river | slow hoof thuds, boing on "MOO" | frustration |
| 07–08 | — | crack + engine as legs unfold, heavy footstep thuds, crack + thud on the sink, splash | joke, then fall |
| 09 | quiet | single thud, tick of the calendar | low point |
| 10–11 | engine | dredger engine, hiss, pops per buoy, ding + chime on the fact | relief |
| 12 | engine | whoosh morph, ding, honk under the truck line, chime | triumph |
| 13 | crowd | chime, crackles under fireworks | warmth |
| 14 | river | ticks as sacks stack, pops, whoosh into the loop | smile |

## Toolkit
- **pixelfx:** `water/splash` when the sacks hit the river (08), `explosions/firework-burst` over the Kolkata market (13). Two emotional beats only.
- **New 3D kit in `motion/lib3d.js` (INDIA RIVER):** ghats, rice sacks and sack piles, log raft, joke robot legs, sandbank, dredger, channel buoys, river barge — reusable for future river episodes.
- **librosa:** read `qc.json` after the build.
- Not used: Manim (the cross-section is simple enough as a HUD drawing), Rapier (the sacks' slide is keyframed; physics would add nothing here), Blender (no hero insert needed).
