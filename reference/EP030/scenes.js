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
// EP030 - How to build a truck, starting from a plank (format "3d": three.js + lib3d.js)
// "Build it from scratch" evolution format: prehistoric plank -> motor -> absurd reactor/oil/refinery -> steel box -> bridge cracks -> 18 wheels -> diesel -> truck.
// Lo evolves too: caveman (01-03), courier (04+). Bizarre beats: floss dance at the reactor (03), robot dance in the rain (04), spin on the trailer roof (07).
// Pidge on the steel mill roof (shot 04). LEVEL n/6 tracker replaces FIX n/3 in this format.
const ROT_X = Math.PI / 2;   // rotate Lo (faces +z) to face +x
function envPre(root) { sky3('#ffb877', '#ffe9c7'); ground3(root, '#a7c96a'); volcano3(root, -14, -40, 1.6);
  [[-8, -10], [9, -14], [-16, -4], [15, -6], [3, -22]].forEach(([x, z], k) => palm3(root, x, z, .9 + (k % 3) * .2));
  [[-5, -3], [7, -6], [11, -4]].forEach(([x, z], k) => rock3(root, x, z, .5 + k * .2));
  cloud3(root, -10, 16, -30, 1.4); cloud3(root, 12, 19, -36, 1.8); }
function envField(root, top = '#8fd3ff', bot = '#e8f7ff', grass = '#8fd16a') { sky3(top, bot); ground3(root, grass);
  [[-12, -14], [13, -16], [-20, -6], [18, -4], [-4, -26], [6, -30]].forEach(([x, z], k) => tree3(root, x, z, .9 + (k % 3) * .25)); }
// the evolving cart: plank + two stone wheels (+ boulder, + motor, + steel box)
function cart3(root, o = {}) {
  const g = group3(root); const r = {g};
  put(box3(2.6, .14, 1.3, '#c99a62', {outline: .03}), 0, .62, 0, g);
  const ax = cyl3(.06, .06, 1.7, '#6b5a4a'); ax.rotation.x = ROT_X; ax.position.y = .55; g.add(ax);
  r.wheels = [-1, 1].map(sd => put(stoneWheel3(.55, .3), 0, .55, sd * .82, g));
  if (o.boulder) r.boulder = put(mesh(new THREE.DodecahedronGeometry(.45, 0), '#9aa1a8', {outline: .04}), .3, 1.12, 0, g);
  if (o.motor) { r.motor = group3(g, -1.0, .69, 0); put(box3(.7, .55, .8, '#4a7a5a', {outline: .04}), 0, .28, 0, r.motor);
    const ex = cyl3(.06, .06, .7, '#5b636b'); ex.position.set(-.25, .8, .3); r.motor.add(ex); r.puffs = makePuffs(root, 7, '#c9ced3'); }
  if (o.steel) r.steel = put(box3(2.5, 1.6, 1.3, '#9aa6b2', {outline: .02}), 0, 1.5, 0, g);
  return r;
}
function engine3(root) { const g = group3(root); put(box3(1.6, 1.0, 1.0, '#5b636b', {outline: .03}), 0, .5, 0, g);
  const p = []; for (let k = 0; k < 6; k++) p.push(put(cyl3(.12, .12, .5, '#c6ccd2'), -.6 + k * .24, 1.15, 0, g));
  put(box3(1.7, .15, .3, '#e2483d'), 0, 1.0, .45, g); g.userData.pistons = p; return g; }
function gauge(x, y, s, p, label, big) { if (s <= 0) return; at(x, y, s, () => {
  ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.beginPath(); ctx.arc(0, 0, 130, Math.PI, 0); ctx.lineTo(130, 40); ctx.lineTo(-130, 40); ctx.fill();
  ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(34,49,63,.15)'; ctx.beginPath(); ctx.arc(0, 0, 96, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = p > .9 ? C.green : C.orange; ctx.beginPath(); ctx.arc(0, 0, 96, Math.PI, Math.PI + Math.PI * clamp(p)); ctx.stroke();
  const a = Math.PI + Math.PI * clamp(p); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); ctx.stroke(); circle(0, 0, 12, C.ink);
  if (big) txt(0, -20, big, 40, C.ink); txt(0, 30, label, 26, C.muted); }); }

// 01 "Step one: a caveman, a plank, and two wheels. Logistics!"
SCENE3('01', 3.8, root => {
  envPre(root); const c = cart3(root, {boulder: true}); const lo = put(lo3d({outfit: 'caveman'}), -2.0, 0, 0, root); lo.rotation.y = ROT_X;
  return {c, lo};
}, (t, r) => {
  const x = t * .55; r.c.g.position.x = x; r.c.wheels.forEach(w => spinWheel(w, x / .55)); r.lo.position.x = x - 2.0;
  lo3dPose(r.lo, 'push', t);
  camMove(seg(t, 0, 3.8), [[4.5, 1.6, 9.5], [-.3, 1.0, 0]], [[6.5, 3.6, 13], [1.3, 1.0, 0]], 40, 40);
  card(540, 215, 'BUILD A TRUCK', 'starting from a plank', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 6, 1);
  pill(540, 1150, 'LOGISTICS!', C.green, back(seg(t, 2.7, 3.0)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.3, 'thud', .4], [1.2, 'tick', .3], [2.7, 'pop'], [2.8, 'chime', .5]]);

// 02 "Pushing is exhausting, so you bolt on a motor!"
SCENE3('02', 3.6, root => {
  envPre(root); const c = cart3(root, {boulder: true, motor: true}); const lo = put(lo3d({outfit: 'caveman'}), 0, 0, 0, root); lo.rotation.y = ROT_X;
  road3(root, 300, 5, 0, 0, ROT_X).visible = false;
  return {c, lo};
}, (t, r) => {
  const go = seg(t, 1.5, 3.6), x = 4 + easeIn(go) * 14;
  r.c.g.position.x = x; r.c.wheels.forEach(w => spinWheel(w, x / .55));
  const ms = back(seg(t, .9, 1.25)); r.c.motor.scale.setScalar(Math.max(.001, ms)); r.c.motor.position.y = .69 + (1 - seg(t, .9, 1.2)) * 2;
  drivePuffs(r.c.puffs, t, x - 1.25, 1.5, .3, [-1, 0], go > 0 ? 1 : 0);
  if (t < 1.5) { r.lo.position.set(x - 2.0, 0, 0); lo3dPose(r.lo, t < .9 ? 'push' : 'panic', t); r.lo.userData.rig.body.position.y += 0; }
  else { r.lo.position.set(x + .95, .69, 0); lo3dPose(r.lo, 'cheer', t); }
  const cx = lerp(3.2, x - .3, seg(t, 1.5, 3.6));
  cam([cx + 2.5, 2.2, 11.5 - go * 2], [cx, 1.0, 0], 40, shakeAt(t, 1.5, .4, .08), t);
  card(540, 215, 'BOLT ON A MOTOR', 'no more pushing', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 6, 1);
  speech(360, 600, 'PHEW!', back(seg(t, .3, .6)) * (1 - seg(t, 1.0, 1.2)), C.yellow);
});
CUE('02', [[.1, 'pop'], [.3, 'pop'], [.9, 'thud', .6], [1.2, 'click', .6], [1.5, 'engine', .8], [2.2, 'whoosh', .6]]);

// 03 "Out of fuel? Easy! Build a nuclear reactor, an oil rig, and a refinery!"
SCENE3('03', 5.0, root => {
  envPre(root); const c = cart3(root, {boulder: true, motor: true}); c.g.position.set(-2.6, 0, 2); c.g.rotation.y = .5;
  const tower = coolingTower3(root, 0, -16, 1), rig = derrick3(root, 4.6, -5, .7), ref = refinery3(root, -4.6, -6, .7);
  const lo = put(lo3d({outfit: 'caveman'}), 0, 0, 3.5, root); const steam = makePuffs(root, 8, '#ffffff');
  return {c, tower, rig, ref, lo, steam};
}, (t, r) => {
  const a = seg(t, 1.0, 1.6), b = seg(t, 2.0, 2.5), d = seg(t, 2.9, 3.4);
  r.tower.scale.set(1, Math.max(.001, back(a)), 1); r.tower.visible = a > 0;
  r.rig.scale.setScalar(Math.max(.001, back(b) * .9)); r.rig.visible = b > 0; r.rig.userData.beam.rotation.z = Math.sin(t * 5) * .25;
  r.ref.scale.setScalar(Math.max(.001, back(d))); r.ref.visible = d > 0; r.ref.userData.flame.scale.set(1, 1 + Math.sin(t * 20) * .25, 1);
  drivePuffs(r.steam, t * .6, 0, 8.4, -16, [0, 0], a >= 1 ? 1 : 0, 3);
  lo3dPose(r.lo, t > 3.4 ? 'dance_floss' : 'idle', t);
  camOrbit([0, 3.6, -6], lerp(22, 25, seg(t, 0, 5)), lerp(-.28, .28, ease(seg(t, 0, 5))), lerp(-1.2, 1.5, seg(t, 0, 5)), 42);
  gauge(830, 560, back(seg(t, .2, .5)) * (1 - seg(t, 1.0, 1.2)) * .85, 0, 'FUEL', 'EMPTY');
  card(540, 215, 'TOTALLY NORMAL', 'reactor, oil rig, refinery', C.purple, back(seg(t, .9, 1.2)));
  tracker('LEVEL', 3, 6, 1);
  pill(540, 1150, 'FUEL: FOREVER', C.green, back(seg(t, 3.5, 3.8)));
});
CUE('03', [[.2, 'pop'], [.5, 'boing', .4], [1.0, 'whoosh', .7], [1.2, 'thud', .8], [2.0, 'pop'], [2.3, 'click', .5], [2.9, 'pop'], [3.1, 'hiss', .6], [3.5, 'chime', .6]]);

// 04 "Rain soaks the cargo? Build a steel mill and roll yourself a box!"  (Pidge on the mill roof)
SCENE3('04', 4.6, root => {
  envField(root, '#7d8ea3', '#c9d3dd', '#7fae62'); HEMI.intensity = .75;
  const mill = steelMill3(root, -3, -4, 1); const c = cart3(root, {motor: true, steel: true}); c.g.position.set(2.6, 0, 1.4);
  const lo = put(lo3d({outfit: 'courier'}), .2, 0, 3.0, root); const rain = makeRain(root, 260, 26, 14);
  pidge3d(root, -4.6, 3.65, -3.0, 1.2);
  return {mill, c, lo, rain};
}, (t, r) => {
  driveRain(r.rain, t, 0, 0, 1 - seg(t, 3.4, 3.8));
  r.mill.userData.rollers.forEach((ro, k) => ro.rotation.y = (k ? -1 : 1) * t * 6);
  const drop = seg(t, 1.6, 2.4); r.c.steel.position.y = 1.5 + (1 - easeIn(drop)) * 5; r.c.steel.visible = t > 1.6;
  r.c.steel.rotation.y = (1 - drop) * 1.2;
  lo3dPose(r.lo, t < 2.4 ? 'panic' : 'dance_robot', t); r.lo.rotation.y = t < 2.4 ? 0 : -.4;
  camMove(seg(t, 0, 3.6), [[1, 19, 11], [0, 0, -1]], [[4, 3.8, 15.5], [-.2, 2.0, -1.5]], 44, 40);
  card(540, 215, 'ROLL A STEEL BOX', 'rain-proof cargo', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 4, 6, 1);
  tick(900, 470, back(seg(t, 2.5, 2.8)));
});
CUE('04', [[.1, 'pop'], [.2, 'hiss', .5], [1.0, 'click', .5], [1.6, 'whoosh', .6], [2.4, 'thud', .9], [2.5, 'ding', .6]]);

// 05 "Now it's eighty thousand pounds on two wheels... the bridge cracks!"
SCENE3('05', 4.2, root => {
  envField(root); const water = mesh(new THREE.PlaneGeometry(40, 9), '#7cc6f2', {shadow: false}); water.rotation.x = -Math.PI / 2; water.position.y = .05; root.add(water);
  const br = bridge3(root, 0, 0); const c = cart3(root, {motor: true, steel: true}); const lo = put(lo3d({outfit: 'courier'}), 0, 0, 0, root); lo.rotation.y = ROT_X;
  return {br, c, lo};
}, (t, r) => {
  const x = lerp(-11, 0, ease(seg(t, 0, 1.8))), sag = easeIn(seg(t, 2.0, 3.0)) * .1;
  r.br.userData.sag(sag);
  r.c.g.position.set(x, 4.25 - (x > -1 ? sag * 4 : 0), 0); r.c.wheels.forEach(w => spinWheel(w, x / .55));
  r.lo.position.set(x + .1, 6.55 - (x > -1 ? sag * 4 : 0), 0); lo3dPose(r.lo, t < 2.2 ? 'sit' : 'panic', t);
  const sh = shakeAt(t, 2.2, .9, .25);
  camMove(seg(t, 0, 2.2), [[-11, 9, 20], [-4.5, 5.2, 0]], [[-6, 8.5, 21], [0, 5.6, 0]], 40, 40, sh, t);
  pill(540, 400, '80,000 LB ON 2 WHEELS', C.navy, back(seg(t, .5, .8)));
  card(540, 215, 'TOO HEAVY!', 'the bridge cracks', C.red, back(seg(t, 2.2, 2.5)));
  cross(900, 470, back(seg(t, 2.5, 2.8)));
});
CUE('05', [[.1, 'engine', .5], [.5, 'pop'], [2.0, 'hiss', .5], [2.2, 'thud', 1], [2.4, 'thud', .8], [2.5, 'boing', .4]]);

// 06 "So add axles! Eighteen wheels spread the weight."
SCENE3('06', 3.4, root => {
  envField(root); const water = mesh(new THREE.PlaneGeometry(40, 9), '#7cc6f2', {shadow: false}); water.rotation.x = -Math.PI / 2; water.position.y = .05; root.add(water);
  const br = bridge3(root, 0, 0); br.scale.set(1.3, 1, 1); const tr = put(semi3({trailer: '#9aa6b2'}), 0, 4.25, 0, root);
  return {br, tr};
}, (t, r) => {
  r.br.userData.sag(.1 * (1 - ease(seg(t, 1.6, 2.6))));
  const ws = r.tr.userData.wheels; ws.forEach((w, k) => { const t0 = .2 + k * .12; w.scale.setScalar(Math.max(.001, back(seg(t, t0, t0 + .25)))); });
  camMove(seg(t, 0, 3.4), [[24, 3.0, 13], [0, 5.0, 0]], [[22, 6.0, 9], [0, 5.0, 0]], 42, 42);
  const n = ws.reduce((a, w, k) => a + (seg(t, .2 + k * .12, .45 + k * .12) > .5 ? (k < 2 ? 1 : 2) : 0), 0);
  ctx.fillStyle = 'rgba(255,255,255,.96)'; withAlpha(seg(t, .2, .4), () => { rr(340, 420, 400, 190, 40); ctx.fill(); txt(540, 535, `${Math.min(18, n)}`, 110, C.ink); txt(540, 590, 'WHEELS', 34, C.muted); });
  card(540, 215, 'ADD AXLES', 'spread the weight', C.green, back(seg(t, .1, .4)));
  tracker('LEVEL', 5, 6, 1);
  pill(540, 1150, 'BRIDGE SAVED', C.green, back(seg(t, 2.6, 2.9)));
});
CUE('06', [[.1, 'pop'], [.3, 'tick', .4], [.6, 'tick', .4], [.9, 'tick', .4], [1.2, 'tick', .4], [1.5, 'tick', .4], [1.8, 'ding', .6], [2.6, 'pop']]);

// 07 "Swap in a diesel: about two thousand pound-feet of torque!"
SCENE3('07', 3.9, root => {
  envField(root, '#8fd3ff', '#fff3dc', '#d8c690'); road3(root, 300, 8, 0, 0, ROT_X);
  const tr = put(semi3({label: 'LOGISTOWN'}), 0, 0, 0, root); const eng = engine3(root); const lo = put(lo3d({outfit: 'courier'}), -2, 4.3, 0, root);
  return {tr, eng, lo};
}, (t, r) => {
  const up = back(seg(t, .3, .8)) * (1 - seg(t, 2.6, 3.0)); r.eng.position.set(6.8, 4.2 + up * 1.2, 0); r.eng.scale.setScalar(Math.max(.001, up));
  r.eng.userData.pistons.forEach((p, k) => p.position.y = 1.15 + Math.abs(Math.sin(t * 14 + k)) * .18);
  const x = easeIn(seg(t, 2.6, 3.9)) * 10; r.tr.position.x = x; r.tr.userData.wheels.forEach(w => spinWheel(w, x / .5)); r.lo.position.x = x - 2;
  lo3dPose(r.lo, 'dance_spin', t);
  camMove(seg(t, 0, 3.9), [[24, 1.4, 12], [3, 3.6, 0]], [[28, 2.4, 14], [8, 3.4, 0]], 44, 42);
  gauge(540, 560, back(seg(t, .9, 1.2)), easeOut(seg(t, 1.1, 2.4)), 'TORQUE (LB-FT)', `~${countTo(0, 2000, easeOut(seg(t, 1.1, 2.4))).toLocaleString('en-US')}`);
  card(540, 215, 'GO DIESEL', 'huge pulling power', C.orange, back(seg(t, .1, .4)));
  tracker('LEVEL', 6, 6, 1);
});
CUE('07', [[.1, 'pop'], [.3, 'whoosh', .5], [.8, 'thud', .6], [1.1, 'engine', .6], [2.4, 'ding', .6], [2.6, 'honk', .7]]);

// 08 payoff "Congratulations... you built a truck! Now, where's that plank?"
SCENE3('08', 4.3, root => {
  envField(root, '#8fd3ff', '#fff3dc', '#d8c690'); road3(root, 300, 8, 0, 0, ROT_X);
  const tr = put(semi3({label: 'LOGISTOWN'}), 0, 0, 0, root); const lo = put(lo3d({outfit: 'courier'}), 3.5, 4.3, 0, root); lo.rotation.y = .4;
  const conf = makeConfetti(root, 90); return {tr, lo, conf};
}, (t, r) => {
  const N = 4.3;
  r.tr.position.x = -6 + t * 2.2; r.tr.userData.wheels.forEach(w => spinWheel(w, t * 2.2 / .5)); r.lo.position.x = r.tr.position.x + 3.5;
  lo3dPose(r.lo, t < 2.2 ? 'cheer' : 'dance_hips', t);
  driveConfetti(r.conf, t, .2, [r.tr.position.x, 12, 0], 14);
  camOrbit([r.tr.position.x + 1, 3.6, 0], 30, lerp(1.15, .7, ease(seg(t, 0, N))), lerp(1, 4, seg(t, 0, N)), 40);
  card(540, 215, 'YOU BUILT A TRUCK!', 'from one plank', C.green, back(seg(t, .2, .5)) * (1 - seg(t, 3.6, 3.8)));
  qBubble(540, 560, 'DIESEL OR ELECTRIC?', back(seg(t, 1.6, 1.9)) * (1 - seg(t, 3.0, 3.2)) * .7);
  followCard(t, 2.2, 30);
  loopCut(t, N, '01', .2);
});
CUE('08', [[.2, 'chime', .7], [.3, 'pop'], [1.6, 'pop'], [2.2, 'pop', .8], [3.9, 'whoosh', .7]]);
