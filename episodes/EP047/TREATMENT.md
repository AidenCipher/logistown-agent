# EP047 treatment: Why do big trucks hiss when they park?
Format: MECHANISM (second episode). Benchmarks studied 1 Jan 2027 (vidIQ outliers, last 30 days): a Hindi 3D Reel on a shear bolt that is designed to snap (5.5M views, 610x median: "the failure is the design"), a tugboat Kort-nozzle explainer (680K, 151x: plain question over the real thing), a twist-lock container explainer (987K).
Seen by everyone: big trucks and buses parking with a loud PSSHH, in India and the US. Hidden thing: the spring brake. A strong spring always pushes the brakes ON; air pressure holds it off. Parking = letting the air out, so the hiss is the brakes grabbing.
Send-to: the friend who turns round at every truck hiss; anyone who thinks the hiss is the brakes releasing.
Structures considered: (a) myth-first "the hiss is not the release", (b) question -> x-ray -> problem -> FAIL -> reveal -> how -> myth -> payoff, (c) follow one molecule of air. Chosen: (b), with the myth as line 8.

Shots (subject + one action / camera / lens / light / textures / weight / sound):
- 01 truck rolls in and stops, air bursts from under it / low tracking push-in / 50 mm / low evening sun from behind camera-left / asphalt, painted steel / truck dips to a stop / engine, thud, hiss. Title on screen from frame 1.
- 02 studio, chamber shell fades to glass: spring + blue air inside / slow orbit / 40 mm / key top-right / brushed steel, glass / drum turning / whoosh, pops. (shotcraft: x-ray reveal)
- 03 air hose throbbing / push along the hose / 40 mm / dark studio / rubber hose / hose pulses / thud.
- 04 FAIL, red floor: air-only brake, hose snaps, air rushes out, drum spins free / push-out with shake on the snap / 40 mm / red-tinted studio / torn hose, drum / drum accelerates / crack, hiss.
- 05 reveal: no air, spring shoves the rod, lever turns, shoes bite, drum stops dead / push-out from the spring to the whole rig / 38-40 mm / spring glow / steel, lining / drum jolts to a stop / thud, chime. "simplified drawing" label on screen.
- 06 air flows in, spring squeezes back, shoes let go, drum spins up / slow orbit / 40 mm / hose glow / air, spring / drum gains speed / hiss, click.
- 07 valve opens, air puffs out, spring stretches, drum stops / push-out / 38-40 mm / puffs lit from above / valve body, air / drum stops / click, hiss, thud.
- 08 close on clamped drum, linings glowing red, last wisps / slow orbit / 38 mm / red lining glow / lining, drum / still clamped / pops, chime.
- 09 wide truck stop, last wisp of air, crane up and away / crane / 44-48 mm / evening sun / asphalt, trailers / parked truck / whoosh, engine. loopCut to 01.

Colour code: blue = air, orange = spring, yellow = lever / answer, red = failure or lining biting.
Toolkit: MECHANISM kit in motion/lib3d.js plus new parts added this episode (coil3, springBrake3/setBrake, drum3/setDrum). No physics bake or pixelfx: the clamp and the puff carry the moment.
Accuracy: checked against the Ontario Official Air Brake Handbook (spring brakes held off by about 60 psi of air; the control valve is pulled to exhaust air and apply them; they apply automatically when pressure drops) and the Newfoundland and Labrador Air Brake Manual (applied without air; exhausting the air lets the spring apply the brakes). The normal foot brake does use air to push the brakes on, so the script says "if ONLY air pushed the brakes on"; the spring is the backup. Layout simplified and labelled so on screen.
