# EP044 treatment: six of every ten spoonfuls of India's cooking oil arrive by ship

Slot: Thu 31 Dec 2026 (New Year's Eve), 22:30 IST: the next day with no Short (EP043 has 30 Dec). Format: 3D, India, **strange-object-explained**. Domain: **ships / ports** (EP043 was last mile, EP042 trains).

Why this topic (analytics, 30 Dec): the low-skip Reels open on one familiar food in an odd situation (milk/glacier 25.2%, sugarcane 26.1%, croc moat 27.4%); EP042's "one stone held up" landed at the 33.8% median but got 753 plays in ~16 h, already 1.8x the 7-Reel median. A kadhai of pakoras sizzling on the deck of an oil tanker is one familiar food, wrong place, read in under a second. Trend: this month's Indian outliers next to our niche are bulk-cargo and "how heavy stuff moves" explainers (a coal ship loading from Indonesia to India, 69x median; marble blocks, 81x); news: nearly 50 edible-oil tankers waited 8-10 days at Kandla in mid-December (Maritime Gateway, 16 Dec 2026). New Year's Eve is a frying night, so the topic fits the slot.

**Who sends it to whom:** to the friend or relative who fries the pakoras at every party, or the one who argues mustard oil beats refined. The claim people will doubt or argue with: "six of every ten spoonfuls of India's cooking oil arrive by ship".

## Benchmark
- **Learn from:** big-cargo explainers with the object on screen at 0 s and the number as text; finished-result-first.
- **Don't take:** any brand, company, oil label or real person; no map of India; no ship names.

## Three candidate structures
1. **Strange object explained (chosen).** Pakoras on a tanker → goal (bottle dry, pakoras by midnight) → real: oil queued behind ~50 tankers off Kandla → real: shore tanks have no room, up to 10 days → joke: 30 km straw, slurps a fish → Nani's village mustard oil → payoff + "Mustard or refined?", loop.
2. **X vs Y: home-grown mustard vs imported palm.** Clear, but no deadline or feeling.
3. **Build an oil supply from one mustard seed.** Build shape needs more than 35 s.

## Logline and arc
Lo needs oil for New Year's Eve pakoras, but his oil is stuck at sea in a queue of tankers, until Nani brings oil from her own village.
Hook (01) → goal + deadline (02) → reveal of the queue (03) → why: no tank room (04) → joke spike + low point (05) → save (06) → payoff + question + loop (07).

## Shot list (video-shotcraft cards)
| # | Subject + action / move / lens / light / textures / weight / ambience | Shot card |
|---|---|---|
| 01 | Kadhai of hot oil, six pakoras drop in and bob; fast pull-back (0.15-2.4 s) reveals the tanker at sea; 44→40; low dusk sun from the left; steel kadhai, painted deck; pakoras plop and settle; sizzle, sea | `opening/spotlight-hero-card` |
| 02 | Lo tips an empty bottle over a cold kadhai, one drop, panic; slow push-in; 42→40; warm ceiling lamp, night window; plastic bottle, tiled wall; the last drop falls; ticks | `camera/push-in` |
| 03 | 48 tankers at anchor seen from above, crane down to the last ship, a ring marks it; 46→42; high noon; painted hulls, sea crests; the ring pops; sea, ticks | `camera/overhead-camera-moves` |
| 04 | Tank farm, every level band climbs to full while Lo walks, day counter to 10; tracking side shot; 42; daylight from the right; white steel tanks, concrete quay; levels rise and stop; ticks, ding | `camera/tracking` |
| 05 | JOKE: Lo robot-dances, a striped straw grows out to sea, he slurps, a fish pops out, panic; slow orbit behind his shoulder; 42; dusk; plastic straw, concrete; the fish arcs and falls; hiss, boing | `camera/orbit` |
| 06 | Nani walks in and lifts a jar of golden mustard oil, Lo cheers; low hero angle, push-in; 44→42; warm lamp; glass jar, cloth lid; jar raised; footsteps, chime | `camera/low-angle-hero` |
| 07 | Pakoras drop into sizzling oil, marigold confetti, Lo bhangra, Nani cheers, Pidge by the stove; push into the frame-1 kadhai close-up, loop cut; 44; lamp; steel, petals; pakoras plop; sizzle, whoosh | `transition/loop-cut` |

## Beat sheet
0-5 s hook + 6 IN 10; ~5-9 s goal + midnight; 9-14 s ~50 ships; 14-19 s tanks full, 10 days; 19-24 s straw + fish (low point); 24-28 s Nani's oil; 28-33 s sizzle, question, loop.

## Sound design
| Moment | Sound |
|---|---|
| Pakoras landing | hiss, pop ×4, whoosh on the pull-back, chime on the number |
| Empty bottle | pop, boing, tick, ding on the last drop, ticks |
| Anchorage | whoosh, pop, ticks, pop + boing on the ring |
| Tank farm | ticks, pop, ding at 10 days |
| Straw | pop, whoosh, hiss ×2, boing on the fish |
| Nani | click, footstep ticks, chime, pop |
| Payoff | hiss, pop, chime, pop, whoosh on the loop |

## Toolkit
- **lib3d (three.js):** new COOKING OIL + TANKER kit in `motion/lib3d.js`: `tanker3`, `pakora3`, `stoveKadhai3` + `sizzle`, `oilBottle3` + `oilLevel`, `mustardJar3`, `shoreTank3` + `tankLevel`, joke `straw3`, `kitchen3`. Reuses the port kit (`sea3`, `coast3`, `hullGeo`) and `fish3`, `fairyLights3`, `ring3`.
- **pixelfx / Manim / Blender / Rapier:** not used; the pakora drops and the fish arc are simple scripted curves, nothing needs physics or a chart.
