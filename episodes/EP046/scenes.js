// EP046 (31 Dec 2026) - Trains have no steering. So how do they turn?  (first MECHANISM-format episode: no mascot, no jokes)
// Hook: wheels hammering round a bend, sparks -> x-ray the axle -> the problem on a bend -> show it FAIL with flat wheels -> the secret (cone) ->
// how it works (two circles) -> it steers itself -> the flange is the backup -> whole train on the bend, loops to 01.
// Colour code all through: ORANGE = outer wheel/rail, BLUE = inner wheel/rail. Slope exaggerated (.25 vs the real 1 in 20), and labelled so.
const RT = 70, STEP = 9.5 / RT, PAL = ['#b5432f', '#2f6ea5', '#d08a2e', '#3f7d58', '#8a3f5c', '#5b6b78', '#b5432f', '#2f6ea5', '#d08a2e'];
function outdoors(root) { sky3('#5fa8dc', '#e9eef0'); ground3(root, '#86914f').position.y = -.4; SUN.position.set(20, 18, 34); SUN.intensity = 2.1; SUN.color.set(0xffe0b0);
  SUN.target.position.set(0, 0, RT); SUN.position.set(16, 20, RT + 22); SUN.target.updateMatrixWorld();
  for (let k = 0; k < 26; k++) { const a = -1.3 + k * .1, r = 120 + rand(k) * 40, h = put(ball3(1, k % 2 ? '#6f8456' : '#7d8f60', {shadow: false}), ...onArc(a, k % 3 ? -r + 150 : r), root); h.scale.set(22 + rand(k + 2) * 14, 6 + rand(k + 5) * 7, 16); }
  for (let k = 0; k < 60; k++) { const a = -.95 + rand(k) * 1.9, r = RT - 14 - rand(k + 9) * 34, tr = group3(root, ...onArc(a, r)); const s = .8 + rand(k + 3) * .9; tr.scale.setScalar(s);
    put(cyl3(.16, .24, 2.4, '#5d4634'), 0, 1.2, 0, tr); [[0, 3.6, 0, 1.6], [.9, 3.0, .3, 1.15], [-.8, 3.1, -.3, 1.2], [.1, 4.5, .1, 1.05]].forEach(([x, y, z, q], j) => put(ball3(q, j % 2 ? '#4f6b36' : '#5b7a3e', {seg: 14}), x, y, z, tr)); } }
function trainSet(root, n) { trackArc3(root, RT, -1.0, 1.0, {ballast: true, stones: 9000, sleeper: '#b3aea4'}); const cars = []; for (let k = 0; k < n; k++) { const c = k ? freightCar3({color: PAL[k % 9]}) : freightLoco3(); root.add(c); cars.push(c); } return cars; }
function runTrain(cars, a, dist) { cars.forEach((c, k) => carOnArc(c, a - (k ? .012 : 0) - k * STEP, RT, dist)); }
function resetSun() { SUN.target.position.set(0, 0, 0); SUN.target.updateMatrixWorld(); }
const RM = 7;             // demo curve radius for the studio shots (tight, so the bend reads)

// 01 low and close on the wheels hammering past on the bend, sparks at the rail; title from frame 1; crane up to show the bend
SCENE3('01', 3.0, root => { outdoors(root); const cars = trainSet(root, 8); return {cars, sp: sparks3(root, 130)}; }, (t, r) => {
  const V = 12, d = V * t + 40, lead = .34 + V * t / RT; runTrain(r.cars, lead, d);
  const [wx, , wz] = onArc(.012, RT + HGAUGE + .06); driveSparks(r.sp, t + 2, [wx, RAIL_H + .02, wz], [-.9, .5], t < 1.7, 1.2);
  camMove(easeOut(seg(t, 1.0, 3.0)), [[-2.1, .75, RT + 4.4], [.45, .95, RT + .6]], [[-19, 10, RT + 7.5], [4, 1.0, RT - 1.5]], 50, 46, t < 1.2 ? .014 : 0, t);
  hookTitle(t, T('NO STEERING.', 'STEERING NAHI.'), T('HOW DOES IT TURN?', 'MUDTI KAISE HAI?'), {hold: true, y: 400, end: 2.1});
});
CUE('01', [[0, 'engine', .8], [0, 'hiss', .5], [.35, 'thud', .5], [.8, 'thud', .5], [1.25, 'whoosh', .7], [1.6, 'thud', .3], [2.2, 'honk', .35]]);

// 02 studio: one wheelset; the axle lights up; it spins as one piece
SCENE3('02', 4.2, root => { resetSun(); studio3(root); const ws = wheelset3({k: .05, paint: true, cols: [M_IN, M_OUT], axle: '#e9eef2'}); root.add(ws); [-1, 1].forEach(sd => put(box3(14, .05, .08, '#b9c2ca', {metal: .55, rough: .32}), 0, .175, sd * HGAUGE, root)); [-1, 1].forEach(sd => put(box3(14, .15, .03, '#6d5a4c'), 0, .075, sd * HGAUGE, root)); return {ws}; }, (t, r) => {
  const x = -1.3 + t * .62; r.ws.position.set(x, RAIL_H + WR, 0); r.ws.userData.spin.rotation.z = -(x * 1) / WR;
  camMove(seg(t, 0, 4.2), [[x + 3.6, 2.0, 3.9], [x, .5, 0]], [[x + 5.3, 2.0, 1.3], [x, .5, 0]], 42, 38);
  tag3(T('ONE SOLID AXLE', 'EK HI THOS AXLE'), [x, RAIL_H + WR + .08, 0], 0, -330, '#e9eef2', seg(t, .9, 1.2));
  banner(T('ALWAYS SPIN TOGETHER', 'HAMESHA SAATH GHOOMTE'), 1150, '#ffd21f', seg(t, 2.5, 2.8), 56);
});
CUE('02', [[0, 'whoosh', .5], [.9, 'click', .8], [2.5, 'pop', .6]]);

// 03 top-down: the two rails of a bend light up, the outer one unrolls longer than the inner one
SCENE3('03', 4.8, root => { resetSun(); studio3(root, {y: -.14}); trackArc3(root, RM, -.9, .9, {cols: ['#6f7a84', '#6f7a84'], sleeper: '#3d5368'}); const ws = wheelset3({k: .05, paint: true, cols: [M_IN, M_OUT]}); root.add(ws);
  const trail = [-1, 1].map((sd, i) => { const n = 40, a = []; for (let k = 0; k < n; k++) a.push(put(arcBand(RM + sd * HGAUGE - .075, RM + sd * HGAUGE + .075, -.55 + k * 1.1 / n, -.55 + (k + 1.05) * 1.1 / n, .03, i ? M_OUT : M_IN, {glow: i ? M_OUT : M_IN, gi: .9, shadow: false, n: 3}), 0, RAIL_H + .035, 0, root)); return a; }); return {ws, trail}; }, (t, r) => {
  const p = ease(seg(t, .3, 3.0)), a = lerp(-.55, .55, p); rollSet(r.ws, a, RM, a * RM); r.trail.forEach(tr => tr.forEach((m, k) => m.visible = k / 40 < p));
  if (t < 3.4) camMove(seg(t, 0, 3.4), [[-9.5, 4.6, RM + .2], [-1.2, 0, RM - .3]], [[-6.4, 11.0, RM - .9], [.6, 0, RM - .9]], 42, 44); else { const g = seg(t, 3.4, 4.8); cam([lerp(-6.4, -4.2, g), lerp(11.0, 12.0, g), RM - .9 - g * .5], [lerp(.6, .9, g), 0, RM - .9], 44); }
  const q = ease(seg(t, 3.0, 3.8)); withAlpha(seg(t, 2.8, 3.05), () => { ctx.fillStyle = 'rgba(11,17,24,.88)'; rr(90, 950, 900, 262, 34); ctx.fill();
    [[M_OUT, T('OUTER', 'BAHAR'), 1, 1020], [M_IN, T('INNER', 'ANDAR'), .8, 1135]].forEach(([c, l, f, y]) => { ctx.fillStyle = c; rr(330, y - 26, 610 * f * q + 20, 52, 26); ctx.fill(); ctx.font = '900 46px "Poppins"'; ctx.textAlign = 'left'; ctx.fillText(l, 125, y + 17); }); });
});
CUE('03', [[0, 'whoosh', .6], [.3, 'engine', .25], [2.8, 'pop', .6], [3.0, 'whoosh', .4], [3.8, 'ding', .5]]);

// 04 FAIL: flat wheels run straight on; the flange slams into the outer rail, sparks, it climbs and jams
SCENE3('04', 4.0, root => { resetSun(); studio3(root, {bottom: '#5b3434', y: -.14}); trackArc3(root, RM, -.7, .7, {sleeper: '#3d5368'}); const ws = wheelset3({k: 0, paint: true, cols: [M_IN, M_OUT]}); root.add(ws); return {ws, sp: sparks3(root, 90)}; }, (t, r) => {
  const hit = 1.35, a0 = -.42, u = Math.min(t, hit) * 1.55, y = RAIL_H + WR, th = a0 + .16;   // straight line from the entry point
  const [sx, , sz] = onArc(a0, RM); let x = sx + Math.cos(th * .0 - .30) * u, z = sz + .30 * u, yaw = a0 * .55, lift = 0; const g = t > hit ? t - hit : 0;
  if (t > hit) { const a = Math.atan2(x, z) + g * .13 * Math.exp(-g * .5), R2 = Math.hypot(x, z); [x, , z] = onArc(a, Math.min(R2, RM + .17)); yaw = a - .22 + Math.sin(t * 60) * .012; lift = .035 * seg(g, 0, .25) + Math.abs(Math.sin(t * 47)) * .012; }
  r.ws.position.set(x, y + lift, z); r.ws.rotation.set(-lift * .8, yaw, 0); r.ws.userData.spin.rotation.z = -(u + g * .5) / WR;
  const c = [x + Math.sin(yaw) * HGAUGE + .1, RAIL_H + .02, z + Math.cos(yaw) * HGAUGE]; driveSparks(r.sp, t, c, [.6, .8], t > hit, 1.0);
  camMove(easeOut(seg(t, 0, hit + .2)), [[sx + 6.2, 3.6, sz + 3.6], [sx + 1.2, .3, sz]], [[x + 3.9, 1.9, z + 3.0], [x, .45, z + .25]], 44, 42, t > hit && t < hit + .5 ? .05 * (1 - (t - hit) / .5) : t > hit ? .006 : 0, t);
  banner(T('IF WHEELS WERE FLAT', 'AGAR PAHIYE SAPAAT HOTE'), 330, '#e9eef2', seg(t, .1, .35) , 54);
  banner(T('SCREEEECH!', 'KHRRRRRR!'), 1150, '#ff4b3a', seg(t, hit, hit + .2), 92);
});
CUE('04', [[0, 'whoosh', .5], [.1, 'pop', .5], [1.35, 'thud', 1], [1.38, 'crack', .8], [1.45, 'hiss', .9], [2.4, 'hiss', .7]]);

// 05 the reveal: macro on the tread; a straight edge shows the slope; ghost cone extends out of the wheel
SCENE3('05', 3.8, root => { resetSun(); studio3(root); const ws = wheelset3({k: .25, paint: true, cols: [M_IN, M_OUT]}); root.add(ws); ws.position.set(0, RAIL_H + WR, 0);
  const H3 = WR / .25, h = 1.0, y0 = -WW / 2, r0 = WR + .25 * WW / 2; const g = new THREE.LatheGeometry([new THREE.Vector2(r0 + .004, y0), new THREE.Vector2(r0 - .25 * h * 1.0 + .004, y0 + h), new THREE.Vector2(.001, y0 + h)], 72);
  const cone = mesh(g, '#ffd21f', {opacity: .42, glow: '#ffd21f', gi: .5, shadow: false}); cone.rotation.x = Math.PI / 2; cone.position.z = HGAUGE; cone.material = cone.material.clone(); cone.material.depthWrite = false; ws.add(cone); return {ws, cone}; }, (t, r) => {
  r.ws.userData.spin.rotation.z = -t * .7; const s = ease(seg(t, 1.7, 2.5)); r.cone.scale.set(1, Math.max(.001, s), 1); r.cone.position.z = HGAUGE - (1 - s) * WW / 2; r.cone.visible = s > 0;
  camMove(seg(t, 0, 3.8), [[2.1, 1.35, 1.35], [0, .74, .74]], [[3.1, 1.15, 1.75], [0, .68, 1.12]], 36, 38);
  tag3(T('THICK SIDE', 'MOTA HISSA'), [0, RAIL_H + 2 * WR + .02, HGAUGE - .07], 210, -200, M_OUT, seg(t, .5, .75) * (1 - seg(t, 1.5, 1.7)), 46);
  tag3(T('THIN SIDE', 'PATLA HISSA'), [0, RAIL_H + 2 * WR - .02, HGAUGE + .075], -230, -330, M_OUT, seg(t, .9, 1.15) * (1 - seg(t, 1.5, 1.7)), 46);
  banner(T("IT'S A CONE", 'YE EK CONE HAI'), 380, '#ffd21f', seg(t, 2.1, 2.4), 96);
  banner(T('real slope: about 1 in 20', 'asli slope: lagbhag 1:20'), 1225, '#cfe0ee', seg(t, 2.6, 2.85), 40);
});
CUE('05', [[0, 'whoosh', .5], [.5, 'pop', .5], [.9, 'pop', .5], [1.7, 'whoosh', .7], [2.1, 'chime', .8]]);

// 06 straight-on view along the track: the axle slides outward, two glowing circles show what each wheel now rolls on
SCENE3('06', 6.4, root => { resetSun(); studio3(root); [-1, 1].forEach(sd => { put(box3(12, .05, .075, '#dfe6ec', {metal: .5, rough: .3}), 0, .175, sd * HGAUGE, root); put(box3(12, .13, .03, '#6d5a4c'), 0, .085, sd * HGAUGE, root); put(box3(12, .025, .15, '#6d5a4c'), 0, .0125, sd * HGAUGE, root); });
  const ws = wheelset3({k: .25, paint: true, cols: [M_IN, M_OUT]}); root.add(ws); const rings = [rollRing(ws, -1, WR, '#c9f0ff'), rollRing(ws, 1, WR, '#ffe3bd')]; return {ws, rings}; }, (t, r) => {
  const s = .062 * ease(seg(t, .7, 2.2)), k = .25; r.ws.position.set(0, RAIL_H + WR, s); r.ws.rotation.x = -Math.atan2(2 * k * s, 2 * HGAUGE); r.ws.userData.spin.rotation.z = -t * 1.6;
  const R1 = WR + k * s, R0 = WR - k * s; r.rings[1].scale.setScalar(R1 + .008); r.rings[0].scale.setScalar(R0 + .008); r.rings[1].position.z = HGAUGE - s; r.rings[0].position.z = -HGAUGE - s;
  const f = seg(t, 0, 2.4), g = seg(t, 2.4, 6.4); if (t < 2.4) camMove(f, [[6.6, 1.15, .3], [0, .58, 0]], [[5.9, 1.2, -.7], [0, .56, 0]], 37, 37); else { const an = lerp(-.118, .24, g), rd = lerp(5.94, 5.75, g); cam([Math.cos(an) * rd, lerp(1.2, .95, g), Math.sin(an) * rd], [0, .56, 0], 37); }
  if (t < 2.6) { const [x0, y0] = toScreen(0, 1.45, -.25), [x1] = toScreen(0, 1.45, .5); arrowM(x0, 640, x1, 640, '#ffd21f', 26, ease(seg(t, .5, 1.2)) ); }
  tag3(T('BIG CIRCLE', 'BADA CHAKKAR'), [.1, RAIL_H + 2 * WR, HGAUGE], 60, -330, M_OUT, seg(t, 2.6, 2.9), 50);
  tag3(T('SMALL CIRCLE', 'CHHOTA CHAKKAR'), [.1, RAIL_H + 2 * WR, -HGAUGE], -60, -190, M_IN, seg(t, 4.4, 4.7), 50);
});
function arrowM(x0, y0, x1, y1, col, w, p) { if (p <= 0) return; const x = lerp(x0, x1, p), s = Math.sign(x1 - x0); ctx.lineCap = 'round'; [['#0b1118', w + 12], [col, w]].forEach(([c, lw]) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y1); ctx.moveTo(x - s * 48, y1 - 48); ctx.lineTo(x, y1); ctx.lineTo(x - s * 48, y1 + 48); ctx.stroke(); }); }
CUE('06', [[0, 'whoosh', .4], [.7, 'whoosh', .7], [2.2, 'click', .8], [2.6, 'ding', .6], [4.4, 'ding', .5]]);

// 07 it rolls round the whole bend by itself, circles glowing, camera travelling with it
SCENE3('07', 5.4, root => { resetSun(); studio3(root, {y: -.14}); trackArc3(root, RM, -1.25, 1.25, {cols: [M_IN, M_OUT], glow: true, sleeper: '#3d5368'}); const ws = wheelset3({k: .25, paint: true, cols: [M_IN, M_OUT]}); root.add(ws); const rings = [rollRing(ws, -1, WR - .0155 + .008, '#c9f0ff'), rollRing(ws, 1, WR + .0155 + .008, '#ffe3bd')]; return {ws, rings}; }, (t, r) => {
  const a = lerp(-1.0, .95, t / 5.4), s = .062 * ease(seg(t, .0, .5)); rollSet(r.ws, a, RM, (a + 1) * RM, s); r.rings[1].position.z = HGAUGE - s; r.rings[0].position.z = -HGAUGE - s;
  const p = onArc(a, RM), c = onArc(a - .8, RM + .2, 3.2), h = ease(seg(t, 2.7, 4.6)); cam([lerp(c[0], -7.2, h), lerp(c[1], 10.8, h), lerp(c[2], RM - 1.2, h)], [lerp(p[0], .4, h), lerp(.35, 0, h), lerp(p[2], RM - 1.5, h)], lerp(42, 50, h));
  banner(T('IT STEERS ITSELF', 'APNE AAP MUDTA HAI'), 1160, '#ffd21f', seg(t, 3.1, 3.4), 72);
});
CUE('07', [[0, 'engine', .3], [0, 'whoosh', .5], [3.0, 'whoosh', .6], [3.1, 'chime', .8]]);

// 08 the flange: macro on the inside lip, red, not touching the rail
SCENE3('08', 3.6, root => { resetSun(); studio3(root); [-1, 1].forEach(sd => { put(box3(12, .05, .075, '#dfe6ec', {metal: .5, rough: .3}), 0, .175, sd * HGAUGE, root); put(box3(12, .13, .03, '#6d5a4c'), 0, .085, sd * HGAUGE, root); }); const ws = wheelset3({k: .12, paint: true, cols: [M_IN, M_OUT], flangeCol: '#ff4b3a', flangeGlow: true}); root.add(ws); return {ws}; }, (t, r) => {
  const x = -.3 + t * .16; r.ws.position.set(x, RAIL_H + WR, 0); r.ws.userData.spin.rotation.z = -x / WR * 1.0 - t * .5;
  camMove(seg(t, 0, 3.4), [[x + 2.6, 1.15, -.75], [x, .5, .5]], [[x + 1.75, .62, -.25], [x + .02, .36, .62]], 40, 38);
  tag3(T('THE LIP (FLANGE)', 'KINARA (FLANGE)'), [x + .38, RAIL_H + .22, HGAUGE - WW / 2 - .05], 120, -330, '#ff6a5c', seg(t, .4, .65), 46);
  banner(T('JUST THE BACKUP', 'BAS BACKUP HAI'), 1165, '#ffd21f', seg(t, 1.9, 2.15), 66);
});
CUE('08', [[0, 'whoosh', .5], [.4, 'pop', .6], [1.9, 'pop', .7]]);

// 09 aerial: the whole freight train bending round the curve; cut back to frame 1 for the loop
SCENE3('09', 3.6, root => { outdoors(root); return {cars: trainSet(root, 9)}; }, (t, r) => {
  const V = 12, a = -.1 + V * t / RT * .6; runTrain(r.cars, a, V * t);
  camMove(seg(t, 0, 3.6), [[16, 5.5, RT + 7], [-3, 1.2, RT - 2]], [[21, 11, RT + 9], [-4, 0, RT - 6]], 46, 48);
  loopCut(t, 3.6, '01', .12);
});
CUE('09', [[0, 'whoosh', .6], [0, 'engine', .7], [.6, 'thud', .3], [1.1, 'thud', .3], [1.6, 'thud', .3], [1.9, 'honk', .4]]);
