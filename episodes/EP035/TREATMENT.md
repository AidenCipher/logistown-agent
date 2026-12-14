# EP035 treatment (remake): a milk train, built from one cow

Slot: Sat 19 Dec 2026, 22:30 IST (unchanged). Format: 3D "build it from scratch", India. Domain: cold chain + rail. Remade on 14 Dec to the new script method (SCRIPTING.md) and creative toolkit (TOOLKIT.md).

## Benchmark
- **Learn from:** "how it's made" style factory explainers (one product, followed stage by stage, each stage justified) and the "from farm to city" relay montages in public-service rail films: steady escalation of scale, from one pot to one train.
- **Don't take:** any dairy brand, packaging, logo or jingle; any real railway livery beyond a generic red loco; no copyrighted footage or music.

## Three candidate structures
1. **Single journey with a deadline (chosen).** Two lakh litres to his aunt's Delhi sweet shop by Saturday. Each fix creates the next problem: heat → glacier (joke) melts → village cooler → distance → tankers → Thursday-night jam (low point) → milk train → kheer. Escalates scale from one pot to 2.4 lakh litres.
2. **Countdown of the milk's 3–4 hour freshness window.** Strong tension but only covers the first kilometre; the train never comes in.
3. **Two-lane race (truck vs train).** Clear comparison but becomes a list of stats; no character goal.

Chose 1: the real numbers (3–4 h, 4°C, 2,300 km, 6 × 40,000 L, ~30 h) each answer a problem Lo has just hit.

## Logline and arc
Lo has one cow, one brass pot and an order for two lakh litres in Delhi by Saturday; to keep the milk from souring on a 2,300 km trip, he ends up building a milk train.
Setup (01–02) → rising (03–09): village pours in, sun sours milk, glacier melts (joke), village cooler, distance, tankers → **low point (10)** Thursday night, stuck in a jam → save (11–12) six 40,000-litre tankers, 2,300 km in ~30 h → payoff (13) kheer and a queue to the door → warm twist (14) one more pot, Lo drinks it; loops to the pot close-up.

## Shot list (video-shotcraft cards)
| # | Framing / angle / move | Shot card | Why |
|---|---|---|---|
| 01 | Close-up on the steaming brass pot, dolly back to Lo + cow | `opening/spotlight-hero-card` | Concrete object on frame 1 |
| 02 | Pull back and crane up while the order counts to 2,00,000 L | `opening/crane-rise-reveal` | Scale of the order dwarfs one pot |
| 03 | Tracking side shot as cans pop in | `rhythm/beat-cut-moves` | A pop per can, on the beat |
| 04 | Slow orbit under a pulsing sun, thermometer climbs | `camera/tension-camera-moves` | Heat as a threat |
| 05 | Wide lateral track of Lo hauling a glacier | `camera/depth-layer-moves` | Joke needs the whole glacier in frame |
| 06 | High crane, shake on the crack; chunks tumble (Rapier) and melt into a puddle (pixelfx splash) | `camera/overhead-camera-moves` | The joke's collapse lands physically |
| 07 | Arc around the cooler as cans fly in and the panel drops 30→4°C | `camera/graze-face-tour` | The real fix gets its moment |
| 08 | Push past Lo down a long empty highway, km counter | `transition/transition-travel` | Distance as the new problem |
| 09 | Wide tracking shot of the tanker convoy | `camera/depth-layer-moves` | Speed and size |
| 10 | Night, descending crane onto Lo slumped on a tanker in a jam | `camera/tension-camera-moves` | The low point |
| 11 | Big orbit on the train; tanker counter 6 × 40,000 L; pixelfx burst on the total | `camera/space-camera-moves` | The save, the "aha" |
| 12 | Fast parallel tracking with the train, km + hours counters | `rhythm/speed-ramp-freeze` | Speed of the solution |
| 13 | Orbit on the bubbling kadhai, queue behind, marigold confetti | `outro/outro-group-photo-launch` (feel) | Warm payoff |
| 14 | Medium on Lo sipping, hard cut to frame 1 | `transition/transition-hidden-cut` | Loop |

## Beat sheet (approx., 55 s)
0–5 s pot + village (01) · 5–10 s order + deadline (02) · 10–18 s cans, sun, 3–4 h (03–04) · 18–25 s glacier joke + Rapier collapse (05–06) · 25–34 s cooler 4°C, 2,300 km (07–08) · 34–42 s tankers, Thursday jam, low point (09–10) · 42–50 s milk train, 6 × 40,000 L, ~30 h (11–12) · 50–55 s kheer + last pot, loop (13–14).

## Sound design
| Section | Ambience | Foley / SFX | State |
|---|---|---|---|
| 01–03 | village | whoosh in, pops per can, chime | warm, busy |
| 04 | heat | hiss, ticks, thud on the cross | worry |
| 05–06 | village | thud (glacier), crack + thuds (chunks), hiss (melt), pop on "Puddles." | comic spike |
| 07–08 | village / highway | clicks (cans in), hiss (cooling), ding at 4°C, ticks on km | relief → new problem |
| 09–10 | highway / night | engine, honks, slow ticks, thud | tension |
| 11–12 | rail | click (pantograph), ticks per tanker, ding, engine, whoosh | triumph |
| 13–14 | shop / village | hiss (kheer), chime, pop, boing, whoosh into loop | warmth |

## Subtitles and titles
Standard burned-in captions (y 1270–1520 kept clear). HUD numbers only where the script says them: 2,00,000 L (two lakh), 3–4 hrs, 4°C, 2,300 km, 6 × 40,000 L (= 2,40,000), ~30 hours. Removed the old unscripted numbers ("2,000 km" glacier sign, "THU 11 PM", "1,150 km" sign, "500 guests").

## Toolkit used
- **Lemo-Opuscar DIRECTOR.md:** this treatment.
- **video-shotcraft:** shot cards above; `final-review.md` checks on the contact sheets before push.
- **Rapier physics (`// @use rapier`):** scene 06, the glacier cracks into nine ice chunks baked with `physBake` and posed with `physPose`; they bounce, settle and melt. This makes the joke's failure physical instead of a simple scale-down.
- **pixelfx (`// @use pixelfx`):** `water/splash` as the last chunk melts into the puddle (06), `pickups/collect-burst` when the six tankers add up (11).
- **librosa:** automatic `qc.json` after the build.
- **Not used:** Manim and Blender (the HUD counters already explain the numbers; no shot needs real materials).
