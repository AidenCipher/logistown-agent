# EP037 treatment: one stalk becomes a sugar run

Slot: Wed 16 Dec 2026, 22:30 IST (first free day; EP031–EP034 slots were emptied on 14 Dec). Format: 3D "build it from scratch", India. Domain: farm-to-factory (agri inbound). Neighbours: EP036 (15 Dec) last mile, EP035 (19 Dec) dairy cold chain + rail.
Trend: the 2026-27 sugarcane crushing season is in full swing (about 446 mills crushing by 30 Nov 2026, NFCSF); queues of tractor trolleys at mill gates are a common winter sight in Maharashtra, UP and Karnataka.

## Benchmark
- **Learn from:** "race against a melting clock" food clips (ice cream in the sun) and "satisfying farm machinery" Reels: a visible decay timer creates tension; a loaded tractor rolling out is the release.
- **Don't take:** any brand of tractor or mill, logos, real mill names, songs. Tractors are generic red/green/blue; the mill sign just says SUGAR MILL.

## Three candidate structures
1. **Race against fading sugar (chosen).** One goal (Nani's cut cane to the mill), one enemy (time since cutting). Carry → wheels on the mill (joke) → chimney falls → 3 days, a tenth of the weight gone (real, low point) → tractor + trolley → queue → slip system (real) → mills 15 km apart by law (real) → Nani's own sugar in her chai.
2. **Field-to-spoon reverse:** start on a spoon of sugar in chai and trace it back. Neat loop but no stakes and the jokes have nowhere to sit.
3. **Mill's point of view:** the mill waits for cane. Clever, but the viewer can't feel the farmer's loss.

Chose 1: the decay clock makes every real fact the answer to a felt problem (SCRIPTING.md rule 4).

## Logline and arc
Lo has ten tonnes of freshly cut cane and a mill fifteen kilometres away, and every hour the sugar fades, until Nani shows him how the real system keeps cane fresh.
Setup (01–03) goal, distance, clock → rising (04–06) carry, wheels on the mill, chimney falls → **low point (07–08)** three days, up to a tenth of the weight gone; Nani's year drying out → turn (09) Nani takes charge: tractor + trolley → squeeze (10) the queue past the temple → save (11) the slip: get your turn, then cut → reveal (12) mills 15 km apart by law, each with its own fields → warmth (13) Nani's own sugar in her chai → twist (14) Lo still chewing his first stalk, loop.

## Shot list (video-shotcraft cards)
| # | Framing / angle / move | Shot card | Why |
|---|---|---|---|
| 01 | Close-up of Lo + giant stalk, dolly back to the cut piles | `opening/spotlight-hero-card` | Strange concrete picture on frame 1 |
| 02 | Over-shoulder down the road to a far-off mill, crane up | `opening/crane-rise-reveal` | Distance without a map |
| 03 | Low orbit on the cut ends; HUD clock + sugar gauge | `camera/graze-face-tour` | Make the invisible decay visible |
| 04 | Locked tracking side shot, slow walk | `camera/tension-camera-moves` | Slowness you can feel |
| 05 | Wide hero orbit round the wheeled mill | `camera/basic-3d-scene` orbit | The joke needs a heroic build |
| 06 | Locked wide; shake on the chimney landing | `rhythm/beat-cut-moves` | Comic payoff on the thud |
| 07 | High slow orbit, piles bleach from green to straw | `camera/overhead-camera-moves` | The real fact, shown as colour |
| 08 | Crane rise from Lo on the dry pile | `opening/crane-rise-reveal` | Low point = small figure, big loss |
| 09 | Tracking side shot, then low 3/4 | `camera/depth-layer-moves` | Momentum returns |
| 10 | Dolly back along the queue to the temple | `camera/tension-camera-moves` | Scale of the jam |
| 11 | HUD slip insert + follow shot through the gate | `data` callout + tracking | The fix is readable |
| 12 | Top-down schematic, rings grow round each mill | `camera/overhead-camera-moves` | Rule as geometry |
| 13 | Gentle dolly at dusk | `camera/depth-layer-moves` | Warm, quiet payoff |
| 14 | Push in to frame-1 framing | `transition/transition-hidden-cut` | Loop |

## Beat sheet (approx., 55 s)
0–4 s goal (01) · 4–6 s distance (02) · 6–10 s clock (03) · 10–13 s carry (04) · 13–20 s wheels + chimney, retention spike (05–06) · 20–27 s three days, low point (07–08) · 27–33 s tractor (09) · 33–37 s queue (10) · 37–42 s slip (11) · 42–48 s 15 km rule (12) · 48–52 s chai (13) · 52–55 s chewing + loop (14).

## Sound design
No music bed; rhythm from the voice and SFX.
| Section | Ambience | Foley / SFX | State |
|---|---|---|---|
| 01–02 | farm | whoosh in, crack (a bite of cane), pops | warm, curious |
| 03 | quiet | ticks accelerating | tension |
| 04 | road | soft thuds of footsteps, boing on TOO SLOW | frustration |
| 05–06 | farm | thuds as the wheels land, engine, crack, big thud on the chimney | comic spike |
| 07–08 | hot noon | ticks, hiss, low thud | deflation |
| 09 | road | engine, dings per trip | relief |
| 10 | gate | ticks, one honk | squeeze |
| 11–12 | gate / map | stamp thud + chime, pops per ring, ding | triumph |
| 13–14 | dusk | click, chime, crack, whoosh into loop | warmth, smile |

## Toolkit used
- **Lemo-Opuscar DIRECTOR.md:** this treatment.
- **video-shotcraft:** shot cards above; `final-review.md` checklist run on contact sheets before push.
- **pixelfx:** 3 moments: `impacts/ground-slam` (chimney lands, 06), `pickups/collect-burst` (slip stamped GO, 11), `holy/heal` sparkle on Nani's chai (13).
- **librosa:** automatic `qc.json`; read and fix warnings.
- **New kit props (motion/lib3d.js, INDIA SUGAR kit):** cane stalk, instanced cane pile (recolours as it dries), cane bundle, standing cane field, tractor, trolley, sugar mill with a topple-able chimney and joke giant wheels, chai tumbler; `lo3d` gains `hairCol` for Nani.
- **Not used:** Rapier (the chimney topple is one clean rotation), Manim (the 15 km rings read clearly in 3D), Blender (no hero shot needs real materials).
