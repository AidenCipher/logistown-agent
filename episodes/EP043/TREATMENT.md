# EP043 treatment: 119 kilos of ice in one minute, and it still arrives frozen

Slot: Wed 30 Dec 2026, 22:30 IST. The rule's next free day is 29 Dec, but the review hold is on (REVIEW_REQUIRED) and the realistic build takes up to ~2.5 h, so 29 Dec is left for EP042 if the owner approves it today, and EP043 takes 30 Dec, the night before New Year's Eve. Format: 3D, India, **strange-object-explained**. Domain: **last mile / warehouses / cold chain** (EP042 was trains/track).

Why this topic (analytics, 29 Dec): the low-skip Reels (milk 25.2%, sugarcane 26.1%, grain store 27.4%, Christmas tree 28%) open on one familiar thing you could hold, in an odd situation; vehicles and situations that need a sentence lose (bullock cart 54.5%, raft 40.1%). A heap of party-ice bags on a night street is instantly read. Trend: New Year's Eve is India's biggest night for 10-minute delivery, and ice is one of its top items every year (news, 1 Jan 2025 and 1 Jan 2026), so the topic peaks on 30-31 Dec. Shares are still 0, so the episode rests on one sendable claim: 119 kg of ice delivered in a single minute.

## Benchmark
- **Learn from:** "how does X arrive so fast" explainers; finished-result-first openers (the heap is already there).
- **Don't take:** any app or brand name, logo or real person; no map of India.

## Three candidate structures
1. **Strange object explained (chosen).** Ice heap → goal (one bag by midnight, factory 30 km away) → races it home, warm water → joke: party in a freezer truck → real: a hidden store 3 km away with a deep-freeze room → real: packed in ~2 min, at the door in under 10 → "Still frozen." + either/or, loop.
2. **Build a 10-minute delivery from one shopkeeper.** Build shape again; needs more lines than 35 s allows.
3. **X vs Y: factory ice vs dark-store ice.** Clear but no deadline or feeling.

## Logline and arc
Lo needs one bag of ice before midnight; the factory is too far and the bag melts, until he learns the ice was already 3 km away in a deep-freeze room.
Hook (01) → goal + deadline (02) → frustration (03) → joke spike (04) → reveal (05) → how it works + save (06) → payoff + question + loop (07).

## Shot list (video-shotcraft cards)
| # | Subject + action / move / lens / light / textures / weight / ambience | Shot card |
|---|---|---|
| 01 | Ice heap, last bags tumble on and bounce; slow low push-in; 40→38 mm-equiv fov; warm lamps from the right, fairy lights behind; clear plastic, wet asphalt; bags thud and settle; street hum | `opening/spotlight-hero-card` |
| 02 | Lo at an empty cooler, panics; dolly right to the green "ICE 30 KM" sign; 40→44; cold night key; plastic cooler, steel poles; ticks | `camera/tension-camera-moves` |
| 03 | Lo on a scooter past stopped traffic, the bag on the rack melts and drips; tracking side shot, 38; street lamps; plastic, rubber; the bag sags and sloshes; engine, horns | `camera/tracking` |
| 04 | JOKE: Lo flosses inside a freezer truck with snow falling; slow orbit round the open back; 42; cold blue interior light; steel walls, frost; snow drifts; chime | `camera/orbit` |
| 05 | Neighbourhood from above, a 3 km ring grows round a store with no signboard; crane down to its half-raised shutter; 50→42; cold glow from inside; concrete, corrugated shutter; whoosh | `camera/overhead-camera-moves` |
| 06 | Picker takes a bag off a freezer rack, walks it to the rider, rider leaves; dolly from rack to door, 46→40; cold strip lights; steel racks, frost; the scooter pulls away; clock ticks, ding, engine | `camera/push-in` |
| 07 | Rider hands Lo the bag, Lo cheers under confetti, Pidge on the awning; push back into the frame-1 framing, loop cut; warm lamps; plastic, confetti paper; whoosh | `transition/loop-cut` |

## Beat sheet
0–5 s hook + 119 kg; ~6–10 s goal + deadline; 10–14 s warm water; 14–17 s freezer-truck joke; 17–22 s hidden store 3 km; 22–27 s two minutes / under ten; 27–31 s "Still frozen", question, loop.

## Sound design
| Moment | Sound |
|---|---|
| Bags landing | thud ×6, chime on the number |
| Deadline | pop + ticks |
| Scooter / traffic | engine, honk ×2, hiss, boing on the water bag |
| Freezer party | whoosh, chime, boing |
| Ring / shutter | whoosh, pop, ding, hiss |
| Pack + leave | click, ticks, ding, engine |
| Payoff | click, chime, pop, cash, whoosh on the loop |

## Toolkit
- **lib3d (three.js):** new ICE + QUICK-DELIVERY kit in `motion/lib3d.js`: `iceBag3` + `meltBag`, `iceHeap3`, `scooter3` + `rideOn`/`rideArms`, joke `freezerTruck3`, `fairyLights3`, `darkStore3`, `freezerRoom3`, `ring3`.
- **pixelfx / Manim / Blender / Rapier:** not used. The melt is a scripted per-cube shrink (deterministic, cheap); nothing here needs physics or a chart.
