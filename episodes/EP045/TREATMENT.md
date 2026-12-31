# EP045 treatment: why does this lorry drive with two wheels in the air?

Slot: Fri 1 Jan 2027 (New Year's Day), 22:30 IST: the next day with no Short (EP044 holds 31 Dec, pending owner approval). Format: 3D, India, **strange-object-explained**. Domain: **trucks / wheels and axles** (EP044 ships, EP043 last mile, EP042 trains).

Why this topic (analytics, 31 Dec): the low-skip Reels open on one familiar thing in an odd state you read in under a second (milk/glacier 25.2%, sugarcane 26.1%, croc moat 27.4%, ice 30%); vehicle-situation hooks lose (bullock cart 54.5%, raft 40.1%). A painted lorry rolling down the highway with one pair of wheels hanging in the air is an everyday Indian sight made strange, with no sentence needed. Trend: this month's biggest Indian outlier next to our niche is a "why does this truck have these tyres??" curiosity Reel (1.4M views, 391x the creator's median): one odd vehicle part, a question at 0 s. We copy the format (odd part + question), not the content. New Year's Day fits Lo's "tyres last all year" promise.

**Who sends it to whom:** to the friend who stares at every truck on the highway, or the one who once said "that truck's wheel is broken". The claim people argue with: "those floating wheels are on purpose".

## Benchmark
- **Learn from:** the odd-part-question Reels: the part on screen at 0 s, the question as text, one answer.
- **Don't take:** any truck brand, logo, music or real driver; no map of India.

## Three candidate structures
1. **Strange object explained (chosen).** Wheels in the air → goal (tyres must last the year) → problem (empty, every tyre scrubs) → joke (100 balloons, floats away, low point) → dhaba driver shows the lift axle → real: CMVR purpose, up when empty, down to share heavy loads → payoff + "Broken or on purpose?", loop.
2. **X vs Y: loaded lorry vs empty lorry.** Clear, but no goal or feeling.
3. **Build a lorry from a bullock cart.** Done in EP031 (dropped); no.

## Logline and arc
Lo wants his new tyres to last the whole year, but an empty lorry wears every tyre for nothing, until an old driver shows him the wheels that lift.
Hook (01) → goal (02) → problem (03) → joke spike + low point (04) → save (05) → the real rule (06) → payoff + question + loop (07).

## Shot list (video-shotcraft cards)
| # | Subject + action / move / lens / light / textures / weight / ambience | Shot card |
|---|---|---|
| 01 | Lifted lift-axle wheels hang above the rushing road beside the spinning duals; tracking close-up, then pull-back (1.1-2.9 s) to the whole lorry; 40→38; midday sun, front-right; painted steel, rubber; road wheels press on the tarmac; horn, engine, whoosh | `camera/tracking` + `opening/spotlight-hero-card` |
| 02 | Lo points at a new front tyre, then cheers under marigold confetti; slow low push-in; 42→40; dusk sun from the left; rubber, painted panel; confetti falls and settles; tick, chime | `camera/low-angle-hero` |
| 03 | Empty lorry, all wheels down, dust off every tyre, tyre-life bar drains; top-down crane down to tyre level; 42→40; hot noon light; asphalt, dust; tyres grind; whoosh, ticks | `camera/overhead-camera-moves` |
| 04 | JOKE: balloons pop up over the lorry, Lo flosses on the cab roof, the lorry lifts and rises, Lo panics; orbit + crane up; 46; dusk; latex, painted steel; the lorry sways under the bunch; pops, whoosh, boing | `camera/orbit` |
| 05 | The lorry drops by a dhaba and bounces; an old driver walks in and points; the lift axle rises; low dolly in; 44→42; dusk; gravel, tin roof; the lorry thuds and settles; thud, footsteps, hiss | `camera/dolly` |
| 06 | Empty lorry with wheels up; sacks drop on; the axle comes down to the road; slow side pan with a crane up; 40; daylight; jute sacks, asphalt; sacks land, axle settles; thuds, hiss | `camera/tracking` |
| 07 | Lorry rolls by with wheels up, Lo bhangra on the cab roof, Pidge on the HOME sign; question; swing into the frame-1 close-up, loop cut; 40; daylight; petals; whoosh | `transition/loop-cut` |

## Beat sheet
0-5 s hook + "2 wheels in the air"; ~5-9 s goal; 9-13 s empty, tyres wear; 13-18 s balloons (low point); 18-23 s dhaba, lift axle; 23-28 s up when empty, down when loaded; 28-33 s payoff, question, loop.

## Sound design
| Moment | Sound |
|---|---|
| Hook | horn + engine at 0 s, whoosh on the pull-back, pop + chime on the card |
| Promise | pop, ticks, chime on the cheer |
| Empty run | whoosh, pop, ticks, boing as the bar turns red |
| Balloons | pops ×4, whoosh on lift-off, boing, pop |
| Dhaba | thud on landing, boing, footstep ticks, pop, hiss as the axle rises |
| Rule | pops, sack thuds, hiss + thud as the axle comes down |
| Payoff | pop, chime, pop, whoosh on the loop |

## Toolkit
- **lib3d (three.js):** new LIFT AXLE kit in `motion/lib3d.js`: `liftTruck3` (indiaTruck3 + liftable single-tyre axle with air bag, optional sack load), `setLift`, `rollTruck`, `balloon3`, `balloonBunch3`, `dhaba3`. Reuses `indiaTruck3`, `sign3`, `neem3`, `riceSack3`, `sackPile3`, `pidge3d`, marigold confetti.
- **pixelfx / Manim / Blender / Rapier:** not used; the drops and the lift are simple scripted curves.
