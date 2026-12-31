// ---------- Logistown batch kit (EP005+): shared helpers prepended to each episode's scenes ----------
function tick(x, y, s, color = C.green) {
  if (s <= 0) return;
  at(x, y, s, () => { circle(0, 0, 44, color); ctx.strokeStyle = C.white; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(-6, 18); ctx.lineTo(22, -16); ctx.stroke(); });
}
function cross(x, y, s, color = C.red) {
  if (s <= 0) return;
  at(x, y, s, () => { circle(0, 0, 44, color); ctx.strokeStyle = C.white; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-17, -17); ctx.lineTo(17, 17); ctx.moveTo(17, -17); ctx.lineTo(-17, 17); ctx.stroke(); });
}
function txt(x, y, s, size = 40, color = C.ink, align = 'center') {
  ctx.fillStyle = color; ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = align; ctx.fillText(s, x, y);
}
// silent follow card (CTA test, EP005+): pops at t0, gone 1.4 s later
function followCard(t, t0, ep) {
  const s = back(seg(t, t0, t0 + .25)) * (1 - seg(t, t0 + 1.15, t0 + 1.4));
  pill(540, 1180, ep >= 9 ? "FOLLOW LO'S STORY 🚚" : "FOLLOW LO'S ROOKIE SEASON 🚚", C.red, s);
}
// Lo's comment-question bubble (yellow), HUD
function qBubble(x, y, text, s) { speech(x, y, text, s, C.yellow); }
// arrow in px, drawn to progress p
function arrowPx(x0, y0, x1, y1, color = C.ink, w = 12, p = 1) {
  if (p <= 0) return;
  const x = lerp(x0, x1, p), y = lerp(y0, y1, p), a = Math.atan2(y1 - y0, x1 - x0);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * w * 1.6, y + Math.sin(a) * w * 1.6);
  ctx.lineTo(x + Math.cos(a + 2.4) * w * 2, y + Math.sin(a + 2.4) * w * 2); ctx.lineTo(x + Math.cos(a - 2.4) * w * 2, y + Math.sin(a - 2.4) * w * 2); ctx.fill();
}
// polyline drawn to progress p (0..1 of total length); returns the head point
function pathPx(pts, p, color, w = 10, dash = null) {
  let total = 0; const L = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); total += d; }
  let left = total * clamp(p); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); let head = pts[0], ang = 0;
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / L[i - 1]);
    head = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; ang = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
    ctx.lineTo(head[0], head[1]); left -= L[i - 1]; }
  ctx.stroke(); ctx.setLineDash([]); return {x: head[0], y: head[1], ang};
}
// HUD progress bar
function barPx(x, y, w, h, p, color, bg = 'rgba(34,49,63,.18)') {
  ctx.fillStyle = bg; rr(x, y, w, h, h / 2); ctx.fill();
  if (p > 0) { ctx.fillStyle = color; rr(x, y, Math.max(h, w * clamp(p)), h, h / 2); ctx.fill(); }
}
// clipboard prop (stage 2+), px
function clipboard(x, y, s = 1, ticks = 0) {
  if (s <= 0) return;
  at(x, y, s, () => { ctx.fillStyle = C.wood; rr(-40, -54, 80, 108, 8); ctx.fill(); ctx.fillStyle = C.white; rr(-32, -42, 64, 90, 4); ctx.fill();
    ctx.fillStyle = C.metalDark; rr(-18, -60, 36, 16, 5); ctx.fill();
    for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(34,49,63,.35)'; ctx.fillRect(-12, -26 + k * 20, 34, 5);
      if (k < ticks) { ctx.strokeStyle = C.green; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-26, -24 + k * 20); ctx.lineTo(-21, -19 + k * 20); ctx.lineTo(-14, -30 + k * 20); ctx.stroke(); } } });
}
// thermometer HUD: temp in C, range -30..30
function thermo(x, y, temp, s = 1) {
  if (s <= 0) return;
  at(x, y, s, () => { const p = clamp((temp + 30) / 60), col = temp > 0 ? C.red : C.blue;
    ctx.fillStyle = C.white; rr(-26, -200, 52, 230, 26); ctx.fill(); circle(0, 30, 40, C.white);
    ctx.fillStyle = col; rr(-12, -186 + 200 * (1 - p), 24, 200 * p + 10, 12); ctx.fill(); circle(0, 30, 28, col);
    txt(0, -222, `${temp > 0 ? '+' : ''}${Math.round(temp)}°C`, 44, col); });
}
// stink lines / steam
function wavyLines(x, y, t, color = '#8bc34a', n = 3) {
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) { const p = (t * .9 + k / n) % 1; withAlpha(1 - p, () => { ctx.beginPath();
    for (let j = 0; j <= 8; j++) { const yy = y - p * 80 - j * 8; ctx.lineTo(x + (k - 1) * 26 + Math.sin(j * .9 + t * 6) * 8, yy); } ctx.stroke(); }); }
}
// counter that ticks from a to b
const countTo = (a, b, p) => Math.round(lerp(a, b, clamp(p)));
// crossfade into the exact frame-1 composition for a seamless loop
function loopBack(t, N, drawFrame1) { const a = seg(t, N - .55, N - .1); if (a > 0) withAlpha(a, drawFrame1); }
// top-down ship (px), length L
function shipTop(x, y, ang, L = 120, color = C.navy, load = 1) {
  at(x, y, 1, () => { const w = L * .22;
    ctx.fillStyle = C.shadow; ctx.beginPath(); ctx.ellipse(6, 8, L / 2, w / 2 + 2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-L / 2, -w / 2); ctx.lineTo(L * .32, -w / 2); ctx.quadraticCurveTo(L / 2 + 6, 0, L * .32, w / 2); ctx.lineTo(-L / 2, w / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f1ea'; ctx.fillRect(-L / 2 + 4, -w / 2 + 3, L * .12, w - 6);
    const cols = Math.floor(L * .62 / 12) * load; const pal = ['#f7d58b', '#9fd3f2', '#f6a5c0', '#b9e4a8', '#f9b98a', '#e2483d'];
    for (let k = 0; k < cols; k++) for (let j = 0; j < 2; j++) { ctx.fillStyle = pal[(k * 2 + j) % 6]; ctx.fillRect(-L / 2 + L * .15 + k * 12, -w / 2 + 3 + j * (w - 6) / 2, 10, (w - 6) / 2 - 1); }
  }, ang);
}
// EP045 (31 Dec 2026) - Why does this lorry drive with two wheels in the air? (format "3d", India + new LIFT AXLE kit)
// Shape: strange-object-explained. Hook: tracking close-up on a painted lorry's lifted wheels hanging above the highway, then a pull-back to the whole lorry ->
// goal: Lo's New Year promise, new tyres must last all year -> problem: driving home empty, every tyre scrubs -> joke: 100 balloons, he floats away (low point) ->
// he bumps down at a dhaba, an old driver shows him the lift axle -> real: CMVR rule 93, saves tyres when not fully laden, lowered to share heavy loads ->
// payoff: tyres last the year + either/or "Broken or on purpose?", loop to 01. Lo in a kurta; cheer (02), floss + panic on the cab roof (04), bhangra on the cab roof (07). Pidge on the highway sign (07).
function numBox(y, big, small, col, a, bs = 92) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(150, y - 110, 780, 200, 40); ctx.fill();
  txt(540, y + 5, big, bs, col); txt(540, y + 60, small, 28, C.muted); }); }
function noteBox(y, text, col, a, size = 44) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(130, y - 70, 820, 120, 36); ctx.fill(); txt(540, y + 12, text, size, col); }); }
function kurtaLo(x, y, z, ry = 0, root) { const lo = put(lo3d({outfit: 'kurta'}), x, y, z, root); lo.rotation.y = ry; return lo; }
function oldDriver3(x, y, z, ry, root) { const d = put(lo3d({outfit: 'kurta', suit: '#f4f1ea', pants: '#8b939b', hair: true, hairCol: '#e8e4dc'}), x, y, z, root); d.rotation.y = ry; return d; }
const shake = (t, t0, d = .35, a = .12) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
function lightDusk() { SUN.intensity = REAL ? 1.3 : 1.0; SUN.color.set(0xffc890); SUN.position.set(-20, 12, 16); }
function lightDay() { SUN.intensity = REAL ? 1.6 : 1.05; SUN.color.set(0xffe2b8); SUN.position.set(16, 24, 14); }
// highway set: road along x, neem trees behind (-z), a few low shrubs in front so the foreground isn't bare
function highway(root, col = '#b9c97a') { sky3('#8fd3ff', '#fff3dc'); ground3(root, col); road3(root, 400, 9, 0, 0, Math.PI / 2); for (let k = 0; k < 14; k++) neem3(root, -70 + k * 11 + rand(k) * 4, -14 - rand(k + 9) * 8, .9 + rand(k + 3) * .4); }
const V = 8;   // lorry speed on the highway, m/s
// frame-1 framing relative to the lorry: low and close on the raised lift wheels (+z side)
const F1 = (x) => [[x - .3, .75, 6.8], [x - 2.1, 1.15, 1.1]];
// arrow from a HUD point to a world point
function arrowTo(x0, y0, w, col, p) { const [x, y] = toScreen(...w); arrowPx(x0, y0, x, y - 40, col, 12, p); }

// 01 "This lorry drives with two wheels in the air, on purpose."  (frame 1: tracking close-up on the lifted wheels, road rushing under them; pull-back to the whole lorry)
SCENE3('01', 5.0, root => { lightDay(); highway(root); const tr = put(liftTruck3(), 0, 0, 0, root); setLift(tr, 1);
  sign3(root, 'NASHIK 120 KM', 46, -7.5); return {tr}; }, (t, r) => {
  const x = -6 + V * t; r.tr.position.x = x; rollTruck(r.tr, x, 1);
  const A = F1(x), B = [[x - 1, 3.0, 28], [x - 1, .3, 0]];
  camMove(easeOut(seg(t, 1.1, 2.9)), A, B, 40, 38);
  pill(540, 330, 'LOOK AT THESE WHEELS', C.navy, back(seg(t, 0, .25)) * (1 - seg(t, 2.6, 2.8)));
  if (t > 3.0) arrowTo(540, 760, [x - 1.65, 1.5, 1.2], C.orange, ease(seg(t, 3.0, 3.4)));
  numBox(1150, '2 WHEELS IN THE AIR', 'ON PURPOSE', C.orange, seg(t, 2.9, 3.2), 84);
});
CUE('01', [[0, 'honk', .5], [0, 'engine', .4], [0, 'whoosh', .5], [.05, 'tick', .3], [1.1, 'whoosh', .7], [2.9, 'pop'], [3.3, 'chime', .5]]);

// 02 "Lo has promised that his new tyres will last all year."  (dusk, lorry parked: low hero push-in on Lo patting a shiny new front tyre; marigold confetti; he cheers)
SCENE3('02', 4.4, root => { lightDusk(); highway(root); sky3('#f6a86a', '#ffe2c0'); const tr = put(liftTruck3(), 0, 0, 0, root); setLift(tr, 0);
  const lo = kurtaLo(3.0, 0, 2.3, -.4, root); const conf = makeConfetti(root, 70, MARIGOLD);
  dhaba3(root, -14, -9, .3); return {tr, lo, conf}; }, (t, r) => {
  lo3dPose(r.lo, t < 2.2 ? 'point' : 'cheer', t); if (t < 2.2) r.lo.userData.rig.armR.rotation.x = -1.0 + Math.sin(t * 9) * .15;
  driveConfetti(r.conf, t, 2.2, [3, 6, 1.5], 7);
  camMove(seg(t, 0, 4.4), [[6.5, .7, 7.5], [2.6, 1.2, 1.5]], [[5.0, .9, 5.4], [2.8, 1.4, 1.6]], 42, 40);
  pill(540, 330, "LO'S NEW YEAR PROMISE", C.navy, back(seg(t, .2, .5)));
  noteBox(1160, 'NEW TYRES. MUST LAST ALL YEAR.', C.green, seg(t, 1.2, 1.5), 42);
});
CUE('02', [[.2, 'pop', .6], [.7, 'tick', .3], [1.0, 'tick', .3], [1.2, 'pop', .5], [2.2, 'chime', .7], [2.3, 'pop', .5]]);

// 03 "But driving home empty, every tyre still scrubs on the hot road,"  (noon, empty lorry, all wheels down: top-down crane drops to a tyre close-up, dust kicking off every tyre; tyre-life bar drains)
SCENE3('03', 4.6, root => { lightDay(); highway(root); sky3('#9fd8ff', '#fff1d6'); const tr = put(liftTruck3(), 0, 0, 0, root); setLift(tr, 0);
  const puffs = [3.2, -1.65, -3.0].map(() => makePuffs(root, 5, '#d9c7a5')); return {tr, puffs}; }, (t, r) => {
  const x = -10 + V * t; r.tr.position.x = x; rollTruck(r.tr, x, 0);
  [3.2, -1.65, -3.0].forEach((ax, k) => drivePuffs(r.puffs[k], t + k * .2, x + ax - .4, .15, 1.4, [-1, .2], 1, .7));
  camMove(seg(t, 0, 4.6), [[x - 1, 30, 6], [x - .5, 0, 0]], [[x + 2.0, 1.6, 6.5], [x - 1.6, .6, 1.1]], 42, 40);
  pill(540, 330, 'DRIVING HOME EMPTY', C.navy, back(seg(t, .1, .4)));
  const life = lerp(1, .62, ease(seg(t, 1.0, 4.2)));
  withAlpha(seg(t, 1.0, 1.3), () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(190, 1020, 700, 150, 36); ctx.fill(); txt(540, 1075, 'TYRE LIFE', 40, C.ink); barPx(240, 1105, 600, 34, life, life > .75 ? C.green : C.red); });
});
CUE('03', [[.1, 'whoosh', .6], [1.0, 'pop', .5], [1.6, 'tick', .3], [2.4, 'tick', .3], [3.2, 'tick', .3], [4.0, 'boing', .4]]);

// 04 "so he ties the lorry to a hundred balloons... and floats away."  (JOKE: orbit as Lo flosses on the cab roof under a cloud of balloons; the lorry lifts off and rises out of frame; panic)
SCENE3('04', 4.8, root => { lightDusk(); highway(root); sky3('#f6b27a', '#ffe8c8'); const rig = group3(root, 0, 0, 0); const tr = put(liftTruck3(), 0, 0, 0, rig); setLift(tr, 0);
  const lo = kurtaLo(2.9, 3.2, 0, .3, rig); const bb = []; [[-3.6, 0], [-.8, 0], [1.8, 0]].forEach(([bx]) => bb.push(balloonBunch3(rig, bx, 2.8, 0, 34, 4.5)));
  bb.forEach(b => b.scale.setScalar(.01)); return {rig, tr, lo, bb}; }, (t, r) => {
  r.bb.forEach((b, k) => { b.scale.setScalar(Math.max(.01, back(seg(t, .1 + k * .2, .6 + k * .2)))); b.rotation.z = Math.sin(t * 1.6 + k) * .04; });
  const up = Math.max(0, t - 2.1); r.rig.position.y = up * up * .9; r.rig.rotation.z = Math.sin(t * 2) * .03 * seg(t, 2.1, 2.6);
  lo3dPose(r.lo, t < 2.6 ? 'dance_floss' : 'panic', t);
  camOrbit([-.5, 2.5 + r.rig.position.y * .55, 0], 20, lerp(.25, .9, ease(seg(t, 0, 4.8))), lerp(1.5, -1.0, ease(seg(t, 2, 4.8))), 46, shake(t, 2.1, .3, .04), t);
  pill(540, 330, 'PLAN B: 100 BALLOONS', C.orange, back(seg(t, .2, .5)) * (1 - seg(t, 2.8, 3.0)));
  noteBox(1160, '...AND AWAY HE GOES', C.red, seg(t, 3.0, 3.25), 46);
});
CUE('04', [[.15, 'pop', .4], [.35, 'pop', .4], [.55, 'pop', .4], [.8, 'pop', .4], [2.1, 'whoosh', .7], [2.6, 'boing', .5], [3.0, 'pop', .5]]);

// 05 "He bumps down at a dhaba, where an old driver shows him the lift axle."  (low dolly at wheel height: the lorry drops onto the gravel by a dhaba, bounces; an old driver points and the lift axle rises)
SCENE3('05', 4.6, root => { lightDusk(); highway(root); sky3('#f6a86a', '#ffe2c0'); dhaba3(root, -2, -8.5, 0);
  const tr = put(liftTruck3(), 0, 0, 0, root); setLift(tr, 0); const lo = kurtaLo(.5, 0, 2.4, -.5, root); const drv = oldDriver3(-7.5, 0, 2.4, Math.PI / 2, root);
  const loose = balloon3('#e2483d', 3); root.add(loose); return {tr, lo, drv, loose}; }, (t, r) => {
  const d = ease(seg(t, 0, .55)); r.tr.position.y = lerp(3.5, 0, d * d) + Math.abs(Math.sin(seg(t, .55, 1.1) * Math.PI)) * .25 * (1 - seg(t, .55, 1.1));
  r.loose.position.set(1.5 + t * .4, 3.2 + t * 2.2, 0); lo3dPose(r.lo, t < 1.6 ? 'sit' : 'idle', t); r.lo.position.y = t < .55 ? -9 : 0;
  const w = ease(seg(t, .9, 2.2)); r.drv.position.x = lerp(-7.5, -3.9, w); lo3dPose(r.drv, w < 1 ? 'walk' : 'point', t); if (w >= 1) { r.drv.rotation.y = 1.2; r.drv.userData.rig.armR.rotation.x = -1.2; }
  setLift(r.tr, ease(seg(t, 2.6, 3.4)));
  camMove(seg(t, 0, 4.6), [[2.0, 1.6, 13], [-1.0, 1.6, 1]], [[-1.5, 1.2, 13], [-1.7, 1.3, 1.1]], 44, 42, shake(t, .55, .35, .06), t);
  pill(540, 330, 'A DHABA, SOMEWHERE NEAR NASHIK', C.navy, back(seg(t, .7, 1.0)) * (1 - seg(t, 2.3, 2.5)));
  pill(540, 330, 'THE LIFT AXLE', C.orange, back(seg(t, 2.5, 2.8)));
  if (t > 2.8) arrowTo(540, 760, [-1.65, 1.6, 1.2], C.orange, ease(seg(t, 2.8, 3.2)));
});
CUE('05', [[.5, 'thud', .9], [.6, 'boing', .4], [1.0, 'tick', .25], [1.4, 'tick', .25], [1.8, 'tick', .25], [2.5, 'pop', .6], [2.7, 'hiss', .6]]);

// 06 "By Indian rules it saves tyres when empty, and drops to share heavy loads."  (tracking side shot at a loading bay: empty lorry, wheels up; sacks drop onto the lorry, the axle comes down to the road)
SCENE3('06', 5.0, root => { lightDay(); sky3('#9fd8ff', '#fff1d6'); ground3(root, '#c9b48e'); road3(root, 200, 9, 0, 0, Math.PI / 2);
  for (let k = 0; k < 6; k++) neem3(root, -24 + k * 9, -12, 1.1); sackPile3(root, -8, 0, -7, 4, 3);
  const tr = put(liftTruck3({load: true}), 0, 0, 0, root); const sacks = tr.userData.load.children; return {tr, sacks}; }, (t, r) => {
  r.sacks.forEach((s, k) => { const t0 = 2.2 + k * .04, q = clamp((t - t0) / .35); s.visible = t > t0; s.position.y = (k % 2) * .5 + (1 - q * q) * 3; });
  setLift(r.tr, 1 - ease(seg(t, 3.0, 3.6))); rollTruck(r.tr, 0, 1 - seg(t, 3.0, 3.6));
  const x = lerp(-.4, -2.6, ease(seg(t, 0, 5.0))); cam([x + .5, 1.0 + seg(t, 2, 5) * 1.0, 13], [x, 1.0 + seg(t, 2, 5) * .8, 0], 40, shake(t, 3.55, .3, .03), t);
  pill(540, 300, 'CENTRAL MOTOR VEHICLES RULES', C.navy, back(seg(t, .2, .5)));
  noteBox(450, 'EMPTY: WHEELS UP, SAVES TYRES', C.green, seg(t, .6, .9) * (1 - seg(t, 2.6, 2.8)), 42);
  noteBox(450, 'LOADED: DOWN, SHARES THE WEIGHT', C.blue, seg(t, 3.2, 3.5), 40);
});
CUE('06', [[.2, 'pop', .6], [.6, 'pop', .5], [2.2, 'thud', .5], [2.4, 'thud', .5], [2.6, 'thud', .5], [3.0, 'hiss', .7], [3.55, 'thud', .8], [3.6, 'pop', .5]]);

// 07 payoff "The tyres last all year! Broken or on purpose: what did you think?"  (highway again: lorry rolls by with its wheels up, Lo does bhangra on the cab roof, Pidge on the sign; question; camera swings into the frame-1 close-up, loop)
SCENE3('07', 4.8, root => { lightDay(); highway(root); const tr = put(liftTruck3(), 0, 0, 0, root); setLift(tr, 1);
  const lo = kurtaLo(2.9, 3.2, 0, .5, tr); const sg = sign3(root, 'HOME 2 KM', 12, -6.5); pidge3d(sg, 1.2, 4.62, 0, .8);
  const conf = makeConfetti(root, 70, MARIGOLD); return {tr, lo, conf}; }, (t, r) => {
  const x = -14 + V * t; r.tr.position.x = x; rollTruck(r.tr, x, 1); lo3dPose(r.lo, 'bhangra', t); driveConfetti(r.conf, t, .2, [x, 7, 0], 8);
  camMove(ease(seg(t, 2.7, 4.6)), [[x - 1, 3.4, 27], [x - 1, 1.6, 0]], F1(x), 40, 40);
  pill(540, 330, 'ONE YEAR LATER: TYRES STILL GOOD', C.green, back(seg(t, .2, .5)) * (1 - seg(t, 1.9, 2.1)));
  qBubble(540, 640, 'BROKEN OR ON PURPOSE?', back(seg(t, 2.0, 2.3)) * (1 - seg(t, 3.9, 4.1)));
  followCard(t, 2.6, 45);
  loopCut(t, 4.8, '01', .2);
});
CUE('07', [[.2, 'pop', .6], [.25, 'chime', .5], [1.0, 'tick', .3], [2.0, 'pop', .8], [2.6, 'pop', .6], [4.5, 'whoosh', .7]]);
