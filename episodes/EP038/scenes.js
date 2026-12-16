// @use pixelfx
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
// EP038 (17 Dec 2026) - One heater, one mule, and a Himalayan pass about to snow shut: one mule becomes a mountain road, then a tunnel (format "3d", India + mountain kit)
// Story: goal (a heater from Manali to Dolma Aunty in Keylong before deep winter) -> a mountain, a mule, a goat path -> snow, the mule goes home ->
// hairpin road over Rohtang Pass -> snow shuts it ~6 months a year (real) -> HAIRDRYER THE SIZE OF A MOUNTAIN (joke) -> the road melts too -> low point (frosted window) ->
// go through the mountain -> 9 km tunnel ~3,000 m up (real) -> phone every 150 m (real) -> 116 km becomes 71 (real) -> warm kitchen ->
// twist: 28,210 vehicles on one Christmas Eve (real) -> next December, the mule (loop).
// Lo in a kurta + red scarf: floss at the hairdryer (06), robot dance in a hard hat after the blast (10), bhangra in the warm kitchen (13). Pidge on the kitchen windowsill (13). LEVEL n/5.
const ROT_X = Math.PI / 2;
const AUNTY = {outfit: 'kurta', suit: '#8e3b46', pants: '#2b3a67', hair: true, hairCol: '#3a2a22'};
const ROCK = new THREE.Color('#8a8f99'), SNOW = new THREE.Color('#c9d4de'), ASPH = new THREE.Color('#59636e');
// big HUD number box (white, centred)
function numBox(y, big, small, col, a, bs = 92) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(200, y - 110, 680, 200, 40); ctx.fill();
  txt(540, y + 5, big, bs, col); txt(540, y + 60, small, 28, C.muted); }); }
function noteBox(y, text, col, a, size = 44) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(170, y - 70, 740, 120, 36); ctx.fill(); txt(540, y + 12, text, size, col); }); }
// red woollen scarf for Lo (winter), hard hat for the tunnel crew
function scarf(lo, col = '#e2483d') { const s = put(mesh(new THREE.TorusGeometry(.27, .08, 8, 20), col), 0, .74, 0, lo.userData.rig.torso); s.rotation.x = Math.PI / 2;
  const tail = put(box3(.14, .42, .05, col), .12, .5, .3, lo.userData.rig.torso); tail.rotation.z = .15; return s; }
function hardHat(lo) { const h = put(mesh(new THREE.SphereGeometry(.34, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#f2c14e', {outline: .03}), 0, .08, 0, lo.userData.rig.head);
  put(cyl3(.42, .42, .04, '#f2c14e'), 0, .08, 0, lo.userData.rig.head); return h; }
function kurtaLo(x, z, ry = 0, root) { const lo = put(lo3d({outfit: 'kurta'}), x, 0, z, root); lo.rotation.y = ry; scarf(lo); return lo; }
// Manali side of the pass: winter sky, snowy ground, deodar trees, far peaks
function winter(root, o = {}) { sky3(o.top || '#8fc3ee', o.bottom || '#eef6ff', o.fog !== false); ground3(root, o.ground || '#e6ecef');
  if (o.peaks !== false) [[-60, -110, 2.6], [10, -130, 3.2], [75, -105, 2.4], [-120, -90, 2.0], [130, -95, 2.2]].forEach(([x, z, s]) => mountain3(root, x, z, s, {rock: '#8d97a6'}));
  (o.trees || [[-9, -6], [-12, -10], [9, -7], [13, -11], [-16, -3], [17, -4]]).forEach(([x, z], k) => tree3(root, x, z, 1.2 + (k % 3) * .25, '#2f6b4f')); }
// mule with the heater strapped on its back
function loadedMule(root, x, z, ry = 0) { const m = put(mule3({saddle: true}), x, 0, z, root); m.rotation.y = ry; const h = put(heater3(), -.05, 1.77, 0, m); h.rotation.y = ROT_X; return {m, h}; }
// dashed goat path drawn up the front face of a mountain3 at (mx, mz), scale s; p = 0..1 drawn
function goatPath(mx, mz, s, p, col = '#7a5a3c') { const pts = []; for (let k = 0; k <= 7; k++) { const y = k / 7 * 12.5 * s, r = (1 - y / (14 * s)) * 10 * s, xx = (k % 2 ? .45 : -.45) * r * (1 - k / 9);
  pts.push(toScreen(mx + xx, y + .3, mz + Math.sqrt(Math.max(0, r * r - xx * xx)) + .2)); } return pathPx(pts, p, col, 9, [18, 16]); }
// the hairpin road (same set in 04, 05, 07): returns {road, slope}; materials cloned so recolouring never leaks into the shared cache
function passSet(root, o = {}) { winter(root, {trees: [[-14, 4], [14, 3], [-18, -2], [19, -3]], top: o.top, bottom: o.bottom});
  mountain3(root, 0, -46, 2.2, {rock: '#8d97a6'});
  const road = hairpinRoad3(root, 0, -2, {levels: 6, span: 7, rise: 2.2, a: .55, w: 2.4, rock: '#8a8f99'}); const slope = road.children[0]; slope.material = slope.material.clone();
  road.userData.segs.forEach(s => { s.material = s.material.clone(); });
  return {road, slope}; }

// 01 "Lo's carrying a heater to Dolma Aunty in Keylong, high in the Himalayas."
const F1 = [[-.6, 1.5, 11.5], [-.7, 2.6, 0]];
SCENE3('01', 4.8, root => {
  winter(root); const big = mountain3(root, -2, -30, 1.4); const lo = kurtaLo(.9, 1.4, -.3, root); const M = loadedMule(root, -2.4, .4, 0);
  const snow = makeSnow(root, 120, 20, 10); return {lo, M, snow, big};
}, (t, r) => {
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.z = 2.3 + Math.sin(t * 7) * .25;   // waves
  bullWalk(r.M.m, 0); r.M.m.userData.head.rotation.z = Math.sin(t * 2) * .08;
  r.M.h.userData.bars.forEach((b, k) => b.material.emissiveIntensity = 0);
  driveSnow(r.snow, t, 0, 0, 1);
  camMove(seg(t, .6, 4.8), F1, [[1.6, 2.4, 14], [-.8, 4.6, -6]], 46, 48);
  card(540, 330, 'BUILD A ROAD', 'starting from a mule', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 5, 1);
  pill(540, 470, 'A HEATER FOR DOLMA AUNTY', C.orange, back(seg(t, 2.2, 2.5)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [2.2, 'pop', .7]]);

// 02 "Between them, a mountain. All he has is a mule and a goat path."
SCENE3('02', 4.6, root => {
  winter(root, {trees: [[-10, 2], [10, 1], [-14, -4], [15, -5]]}); mountain3(root, 0, -16, 1.3, {rock: '#8a8f99'}); sign3(root, 'KEYLONG 116 KM', 3.6, -1.5, -.15);
  const lo = kurtaLo(-1.2, 1.5, .5, root); const M = loadedMule(root, -3.4, 1.2, 0); return {lo, M};
}, (t, r) => {
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.head.rotation.x = -.35 * seg(t, .4, 1.2);
  camMove(seg(t, 0, 4.4), [[1.0, 2.4, 13], [0, 3.6, -4]], [[3, 8, 30], [0, 8.5, -16]], 46, 44);
  if (t > 1.8) goatPath(0, -16, 1.3, seg(t, 1.8, 3.6));
  pill(540, 330, 'ONE MULE. ONE GOAT PATH.', C.orange, back(seg(t, 1.9, 2.2)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('02', [[.2, 'whoosh', .5], [1.9, 'pop'], [2.4, 'tick', .4], [2.9, 'tick', .4], [3.4, 'tick', .4]]);

// 03 "Halfway up, it snows. The mule turns around and goes home."
SCENE3('03', 4.2, root => {
  sky3('#9fb7d0', '#e8eef3'); ground3(root, '#d5dde3'); put(box3(200, 18, 6, '#8a8f99', {outline: .004}), 0, 9, -5.5, root);
  for (let k = -6; k < 7; k++) rock3(root, k * 7 + 2, -2.2, .8 + (k % 3) * .3, '#7d838c');
  const path = mesh(new THREE.PlaneGeometry(200, 2.2), '#c9b89c', {shadow: false}); path.rotation.x = -Math.PI / 2; path.position.set(0, .02, 1.2); root.add(path);
  const lo = kurtaLo(0, 1.4, ROT_X, root); const M = loadedMule(root, 2.6, 1.1, 0); const snow = makeSnow(root, 320, 26, 12); return {lo, M, snow};
}, (t, r) => {
  const stop = 1.7, turn = seg(t, 1.9, 2.4), wx = t => 0 + Math.min(t, stop) * 1.2;
  const lx = wx(t); r.lo.position.x = lx; lo3dPose(r.lo, t < stop ? 'walk' : t < 2.6 ? 'idle' : 'panic', t);
  const mx = 2.6 + Math.min(t, stop) * 1.2 - Math.max(0, t - 2.4) * 2.2; r.M.m.position.x = mx; r.M.m.rotation.y = Math.PI * ease(turn); r.M.m.position.z = 1.1 + Math.sin(turn * Math.PI) * .6;
  bullWalk(r.M.m, t < stop || t > 2.4 ? t : 0, 7);
  driveSnow(r.snow, t, lx + 2, 0, t > .5 ? 1 : 0);
  cam([lx + 1.8, 1.8, 10.5], [lx + 1.3, 1.5, 0], 40, 0, t);
  pill(540, 330, 'HALFWAY UP', C.navy, back(seg(t, .1, .4)) * (1 - seg(t, 1.6, 1.8)));
  card(540, 330, 'THE MULE', 'went home', C.red, back(seg(t, 2.5, 2.8)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('03', [[.1, 'pop', .6], [.4, 'thud', .25], [.9, 'thud', .25], [1.4, 'thud', .25], [1.9, 'boing', .6], [2.5, 'pop'], [2.9, 'thud', .25], [3.4, 'thud', .25]]);

// 04 "So Lo builds a road, hairpin after hairpin, over Rohtang Pass."
SCENE3('04', 4.2, root => { const P = passSet(root); const top = P.road.userData;
  const lo = kurtaLo(0, 0, 0, root); const sg = sign3(root, 'ROHTANG PASS', 0, -26, 0, '#2b3a67'); sg.position.y = 13.6; return {...P, lo, sg}; }, (t, r) => {
  const segs = r.road.userData.segs, n = segs.length;
  segs.forEach((s, k) => { const p = seg(t, .3 + k * .23, .5 + k * .23); s.scale.set(1, 1, Math.max(.001, p)); s.visible = p > 0; });
  const end = r.road.userData.pt(5, 1); r.lo.position.set(end.x - .4, end.y, end.z); r.lo.visible = t > 3.0; lo3dPose(r.lo, 'dance_robot', t);
  r.sg.scale.setScalar(Math.max(.001, back(seg(t, 2.9, 3.2))));
  camMove(seg(t, 0, 4.2), [[0, 6, 30], [0, 5.5, -8]], [[3, 9, 24], [0, 7.5, -12]], 44, 44);
  card(540, 330, 'BUILD A ROAD', 'hairpin after hairpin', C.blue, back(seg(t, .2, .5)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('04', [[.2, 'pop'], [.5, 'tick', .4], [.96, 'tick', .4], [1.42, 'tick', .45], [1.88, 'tick', .45], [2.34, 'tick', .5], [2.8, 'tick', .5], [2.9, 'ding', .7], [3.1, 'pop', .6]]);

// 05 "Until the big snow comes... and the road shuts for almost six months a year."  (real)
SCENE3('05', 5.2, root => { const P = passSet(root, {top: '#7f90a6', bottom: '#cfd8e2'}); const snow = makeSnow(root, 420, 40, 24);
  const closed = sign3(root, 'ROAD CLOSED', -9, 3, .25, '#e2483d'); return {...P, snow, closed}; }, (t, r) => {
  const p = ease(seg(t, .4, 2.6));
  r.road.userData.segs.forEach(s => s.material.color.copy(ASPH).lerp(SNOW, p)); r.slope.material.color.copy(ROCK).lerp(SNOW, p);
  driveSnow(r.snow, t * 1.6, 0, -8, 1, 0);
  r.closed.scale.setScalar(Math.max(.001, back(seg(t, 2.4, 2.7))));
  camMove(seg(t, 0, 5.2), [[-8, 10, 30], [0, 6, -10]], [[6, 8, 28], [0, 6.5, -10]], 44, 44);
  pill(540, 330, 'THE BIG SNOW', C.navy, back(seg(t, .1, .4)));
  numBox(1040, '6 MONTHS', 'ALMOST, EVERY YEAR: ROAD SHUT', C.red, seg(t, 2.6, 2.9));
  tracker('LEVEL', 2, 5, 1);
});
CUE('05', [[.1, 'pop', .6], [.5, 'hiss', .5], [2.4, 'thud', .6], [2.6, 'pop']]);

// 06 "So he builds a hairdryer the size of a mountain."  (absurd step)
SCENE3('06', 3.6, root => {
  winter(root, {top: '#a9b8c8', bottom: '#e9eef2', trees: [[-18, 4], [-22, -2]]}); const mt = mountain3(root, 14, -36, 1.5, {rock: '#dfe7ee'});
  const dryer = hairdryer3(root, -12, 8, -30, 1.6); const lo = kurtaLo(0, 10, -.2, root); const heat = makePuffs(root, 8, '#ffb07a'); return {dryer, lo, heat};
}, (t, r) => {
  const pop = back(seg(t, .1, .6)); r.dryer.scale.setScalar(1.5 * Math.max(.001, pop));
  lo3dPose(r.lo, t > .9 ? 'dance_floss' : 'point', t);
  drivePuffs(r.heat, t * 1.4, -1.5, 8, -30, [1.4, -.1], t > .8 ? 1 : 0, 3.2);
  cam([3, 1.2, 22], [0, 6.5, -14], 50, t > .8 ? .06 : 0, t);
  card(540, 330, 'BUILD A HAIRDRYER', 'the size of a mountain', C.blue, back(seg(t, .3, .6)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('06', [[.1, 'thud', .7], [.3, 'pop'], [.8, 'engine', .8], [.9, 'whoosh', .6]]);

// 07 "The snow melts. So does the road."
SCENE3('07', 3.0, root => { const P = passSet(root, {top: '#a9b8c8', bottom: '#e9eef2'});
  const water = mesh(new THREE.PlaneGeometry(60, 40), '#5fb2e6', {shadow: false, opacity: .9}); water.rotation.x = -Math.PI / 2; water.position.set(0, -.2, 4); root.add(water);
  const lo = kurtaLo(-10, 8, .3, root); return {...P, water, lo}; }, (t, r) => {
  const melt = ease(seg(t, 0, .8)), slide = easeIn(seg(t, 1.0, 1.7));
  r.road.userData.segs.forEach((s, k) => { s.material.color.copy(SNOW).lerp(ASPH, melt); if (!s.userData.y0) { s.userData.y0 = s.position.y; s.userData.z0 = s.position.z; }
    s.position.y = s.userData.y0 - slide * (s.userData.y0 + 1.5); s.position.z = s.userData.z0 + slide * (12 + k * .3); s.rotation.z = slide * (k % 2 ? .4 : -.4); });
  r.slope.material.color.copy(SNOW).lerp(ROCK, melt); r.water.position.y = lerp(-.2, .25, seg(t, 1.5, 2.2));
  lo3dPose(r.lo, t > 1.4 ? 'panic' : 'idle', t);
  cam([0, 7, 34], [0, 4.5, -6], 46, shakeAt(t, 1.6, .5, .25), t);
  if (t > 1.65) { const [sx, sy] = toScreen(0, .3, 8); pxfx(ctx, 'water/splash', {x: sx, y: sy - 80, scale: 6, t: t - 1.65}); }
  card(540, 330, 'THE ROAD MELTED', 'too', C.red, back(seg(t, 1.7, 2.0)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('07', [[0, 'hiss', .6], [1.0, 'crack', .8], [1.6, 'thud', 1], [1.7, 'pop'], [1.75, 'boing', .3]]);

// 08 "December. Aunty's window frosts over. The heater's still in Manali."  (low point)
function frostTex() { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#cfe6f7'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; for (let k = 0; k < 40; k++) { const x = rand(k) * 256, y = rand(k + 50) * 256; g.beginPath(); for (let j = 0; j < 6; j++) { const q = j * Math.PI / 3 + rand(k + 9); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * 22, y + Math.sin(q) * 22); } g.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; return tx; }
SCENE3('08', 4.2, root => {
  sky3('#2f3566', '#9fb2d4'); ground3(root, '#e6ecef'); const hut = hut3(root, 0, -2, 1.4, '#e8d8c0');
  [-4.5, 4.8].forEach(x => tree3(root, x, -4, 1.3, '#2f6b4f')); mountain3(root, -10, -60, 2.4, {rock: '#6f7890'}); mountain3(root, 30, -70, 2.0, {rock: '#6f7890'});
  put(box3(1.3, 1.0, .06, '#7a5a3c'), 0, 1.5, -2 + 1.55, root);
  const fm = new THREE.MeshBasicMaterial({map: frostTex(), transparent: true, opacity: 0}); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .8), fm); win.position.set(0, 1.5, -2 + 1.6); root.add(win);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .8), new THREE.MeshBasicMaterial({color: '#2a3550'})); glass.position.set(0, 1.5, -2 + 1.59); root.add(glass);
  const aunty = put(lo3d(AUNTY), 0, 0, -2 + .5, root); aunty.scale.setScalar(.7); aunty.position.y = .62; aunty.visible = false;
  const snow = makeSnow(root, 260, 20, 10); return {fm, snow};
}, (t, r) => {
  r.fm.opacity = .15 + .85 * ease(seg(t, .5, 2.6)); driveSnow(r.snow, t, 0, 0, 1);
  camMove(seg(t, 0, 4.2), [[1.2, 2.4, 11], [0, 2.0, -1]], [[.4, 2.0, 9.5], [0, 1.0, -.5]], 42, 40);
  pill(540, 330, 'DECEMBER', C.navy, back(seg(t, .1, .4)));
  withAlpha(seg(t, 2.6, 2.9), () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(170, 1100, 740, 130, 36); ctx.fill(); txt(560, 1182, 'HEATER: STILL IN MANALI', 40, C.ink); });
  cross(230, 1165, .6 * back(seg(t, 2.8, 3.1)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('08', [[.1, 'pop', .6], [.6, 'hiss', .25], [2.6, 'pop', .6], [2.8, 'thud', .5]]);

// 09 "So Lo stops going over the mountain... and goes through it."
SCENE3('09', 4.0, root => { winter(root, {trees: [[-12, 2], [12, 1]]}); const mt = mountain3(root, 0, -22, 1.5);
  const lo = kurtaLo(0, 4, Math.PI, root); return {lo, mt}; }, (t, r) => {
  lo3dPose(r.lo, t > 2.0 ? 'point' : 'idle', t); if (t > 2.0) { r.lo.userData.rig.armR.rotation.x = -1.6; r.lo.userData.rig.head.rotation.y = 0; }
  camMove(seg(t, 0, 4.0), [[2, 3.2, 30], [0, 8.5, -18]], [[1, 2.6, 24], [0, 7.5, -18]], 46, 46);
  // over: an arc above the peak, crossed out; through: a straight dashed line at the base
  const L = toScreen(-15, 1.5, -12), T = toScreen(0, 22.5, -22), Rr = toScreen(15, 1.5, -12);
  const arc = []; for (let k = 0; k <= 16; k++) { const q = k / 16; arc.push([lerp(L[0], Rr[0], q), lerp(L[1], Rr[1], q) - Math.sin(q * Math.PI) * (L[1] - T[1] + 40)]); }
  withAlpha(1 - seg(t, 2.0, 2.4) * .6, () => pathPx(arc, seg(t, .2, 1.2), C.muted, 10, [16, 14]));
  cross(T[0], T[1] - 50, .7 * back(seg(t, 1.2, 1.5)));
  const B0 = toScreen(-14, 2, -14), B1 = toScreen(14, 2, -14);
  if (t > 2.0) arrowPx(B0[0], B0[1], B1[0], B1[1], C.orange, 14, ease(seg(t, 2.0, 2.8)));
  card(540, 330, 'GO THROUGH IT', 'not over it', C.green, back(seg(t, 2.2, 2.5)));
  tracker('LEVEL', 4, 5, 1);
});
CUE('09', [[.2, 'whoosh', .4], [1.2, 'thud', .5], [2.0, 'whoosh', .7], [2.2, 'pop']]);

// 10 "Drill, blast, brace. Nine kilometres of tunnel, three thousand metres up."  (real)
SCENE3('10', 4.8, root => { winter(root, {trees: [[-16, 3], [16, 2]], peaks: true}); const portal = tunnelPortal3(root, 0, -6, 1, 'TUNNEL');
  mountain3(root, 0, -24, 1.8); const lo = kurtaLo(3.2, 4.5, -.5, root); hardHat(lo);
  const rocks = []; for (let k = 0; k < 8; k++) rocks.push(rock3(root, 0, -5, .35 + rand(k) * .3, '#7d838c')); const dust = makePuffs(root, 8, '#c9c2b6'); return {portal, lo, rocks, dust}; }, (t, r) => {
  const bt = 1.0; r.rocks.forEach((k3, k) => { const p = seg(t, bt, bt + 1.2), a = k * 2.4; k3.visible = t > bt && p < 1;
    k3.position.set(Math.cos(a) * p * 7, 2.4 + p * 5 - p * p * 7, -5 + Math.abs(Math.sin(a)) * p * 6); k3.rotation.set(p * 6, p * 4, 0); });
  drivePuffs(r.dust, t - bt, 0, 1.6, -4.6, [0, .4], t > bt && t < bt + 1.6 ? 1 : 0, 1.8);
  lo3dPose(r.lo, t < bt ? 'idle' : t < 2.0 ? 'panic' : 'dance_robot', t);
  camOrbit([1, 3.6, -3], lerp(27, 24, ease(seg(t, 0, 4.8))), lerp(-.45, .4, ease(seg(t, 0, 4.8))), lerp(1.2, 3.0, seg(t, 0, 4.8)), 46, shakeAt(t, bt, .5, .2), t);
  if (t > bt) { const [sx, sy] = toScreen(0, 2, -5); pxfx(ctx, 'explosions/dirt-explosion', {x: sx, y: sy - 40, scale: 5, t: t - bt}); }
  pill(540, 330, ['DRILL', 'BLAST', 'BRACE'][Math.min(2, Math.floor(seg(t, 0, 1.8) * 3))], C.navy, back(seg(t, .05, .3)));
  withAlpha(seg(t, 2.0, 2.2), () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(170, 990, 740, 190, 36); ctx.fill(); txt(230, 1060, 'TUNNEL', 34, C.muted, 'left');
    barPx(230, 1085, 620, 34, seg(t, 2.1, 3.4), C.orange); txt(850, 1060, `${countTo(0, 9, seg(t, 2.1, 3.4))} KM`, 44, C.ink, 'right'); txt(540, 1165, 'ABOUT 3,000 M UP', 30, C.muted); });
  tracker('LEVEL', 4, 5, 1);
});
CUE('10', [[.05, 'pop', .6], [.4, 'click', .6], [1.0, 'thud', 1], [1.05, 'crack', .7], [2.0, 'pop', .6], [2.4, 'tick', .4], [2.8, 'tick', .4], [3.4, 'ding', .7]]);

// 11 "In case anyone breaks down, there's a phone every hundred and fifty metres."  (real)
SCENE3('11', 4.6, root => { S3.background = new THREE.Color('#1b222b'); const bore = tunnelBore3(root, 140, 15);
  const car = put(car3('#4f8fd9'), 1.8, 0, -10, root); car.rotation.y = ROT_X; return {bore, car}; }, (t, r) => {
  const cz = -t * 9; r.car.position.z = cz - 10; r.car.userData.wheels.forEach(w => spinWheel(w, t * 9 / .36));
  r.bore.userData.fans.forEach(f => f.rotation.z = t * 14);
  cam([1.2, 2.2, cz + 6], [-.6, 1.8, cz - 12], 50, 0, t);
  pill(540, 330, 'SOS PHONE', C.orange, back(seg(t, .3, .6)));
  numBox(1040, 'EVERY 150 M', 'ALL THE WAY THROUGH', C.navy, seg(t, 1.4, 1.7), 84);
  tracker('LEVEL', 4, 5, 1);
});
CUE('11', [[0, 'engine', .4], [.3, 'pop'], [1.0, 'pop', .4], [1.4, 'ding', .6], [2.6, 'pop', .4], [4.2, 'pop', .4]]);

// 12 "Snow on top, open road below. A hundred and sixteen kilometres becomes seventy-one."  (real)
SCENE3('12', 5.4, root => { winter(root, {top: '#a9b8c8', bottom: '#e9eef2', trees: [[-16, 4], [17, 3], [-20, -1]]}); mountain3(root, 0, -22, 1.8);
  tunnelPortal3(root, 0, -6, 1, 'TUNNEL'); const rd = mesh(new THREE.PlaneGeometry(8, 60), '#59636e', {shadow: false}); rd.rotation.x = -Math.PI / 2; rd.position.set(0, .02, 24); root.add(rd);
  const cars = ['#e2483d', '#f2c14e', '#2fb39a', '#8e6bd1'].map(c => { const k = put(car3(c), 0, 0, 0, root); k.rotation.y = -ROT_X; return k; });
  const snow = makeSnow(root, 380, 40, 18); return {cars, snow}; }, (t, r) => {
  r.cars.forEach((k, j) => { const z = -6 + (t - j * .9) * 7; k.position.set(-1.8 + (j % 2) * 3.6, 0, z); k.visible = z > -5.5; k.userData.wheels.forEach(w => spinWheel(w, z / .36)); });
  driveSnow(r.snow, t, 0, -14, 1, 12);
  camMove(seg(t, 0, 5.4), [[6, 3, 26], [0, 6, -8]], [[3, 6, 32], [0, 8.5, -10]], 48, 48);
  pill(540, 330, 'OPEN ALL YEAR', C.green, back(seg(t, .3, .6)));
  withAlpha(seg(t, 2.4, 2.7), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(170, 930, 740, 250, 40); ctx.fill();
    txt(540, 990, 'MANALI → KEYLONG', 32, C.muted); txt(360, 1085, '116 KM', 70, C.muted); txt(760, 1085, '71 KM', 84, C.green); txt(560, 1080, '→', 60, C.ink);
    txt(540, 1150, 'OVER THE PASS → THROUGH THE TUNNEL', 26, C.muted); });
  withAlpha(seg(t, 2.8, 3.0), () => { ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(240, 1062); ctx.lineTo(480, 1062); ctx.stroke(); });
  tracker('LEVEL', 5, 5, 1);
});
CUE('12', [[.1, 'whoosh', .5], [.3, 'pop'], [1.0, 'engine', .4], [2.4, 'pop'], [2.8, 'crack', .5], [3.1, 'ding', .7], [3.5, 'chime', .7]]);

// 13 "By New Year's Eve, Aunty's kitchen is warm."  (Pidge on the windowsill)
SCENE3('13', 3.4, root => { S3.background = new THREE.Color('#2f3566');
  put(box3(10, .2, 8, '#b98a5a'), 0, -.1, 0, root); put(box3(10, 9, .2, '#f1d7b0', {shadow: false}), 0, 4.5, -3, root); put(box3(.2, 9, 8, '#e8c9a0', {shadow: false}), -4.5, 4.5, 1, root);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({color: '#41507e'})); win.position.set(1.8, 2.6, -2.88); root.add(win);
  put(box3(2.0, .12, .3, '#8a5a32'), 1.8, 1.95, -2.8, root); pidge3d(root, 2.3, 2.0, -2.78, 1.1);
  const ht = put(heater3(), -.4, 0, -.6, root); ht.scale.setScalar(1.8);
  const lamp = new THREE.PointLight('#ffb070', 1.4, 12); lamp.position.set(-.4, 1.5, .5); root.add(lamp);
  const aunty = put(lo3d(AUNTY), -1.9, .5, .4, root); aunty.rotation.y = .6; put(box3(.9, .5, .9, '#8a5a32'), -1.9, .25, .4, root);
  const lo = kurtaLo(1.4, .9, -.5, root); return {ht, aunty, lo};
}, (t, r) => {
  r.ht.userData.bars.forEach((b, k) => b.material.emissiveIntensity = 1.4 + Math.sin(t * 5 + k) * .2);
  lo3dPose(r.aunty, 'sit', t); r.aunty.userData.rig.armL.rotation.x = r.aunty.userData.rig.armR.rotation.x = -1.3;
  lo3dPose(r.lo, t > .9 ? 'bhangra' : 'idle', t);
  camMove(seg(t, 0, 3.4), [[.2, 2.0, 7.5], [-.2, 1.2, -.6]], [[.9, 2.3, 9.2], [0, 1.5, -1]], 44, 46);
  pill(540, 330, 'NEW YEAR\'S EVE', C.orange, back(seg(t, .2, .5)));
  if (t > .5) { const [sx, sy] = toScreen(-.4, 1.4, -.6); pxfx(ctx, 'holy/heal', {x: sx, y: sy, scale: 5, t: t - .5}); }
});
CUE('13', [[.1, 'click', .5], [.2, 'pop'], [.5, 'chime', .8], [.9, 'whoosh', .3]]);

// 14 "But word gets out. One Christmas Eve, twenty-eight thousand vehicles squeeze through."  (real twist)
SCENE3('14', 5.2, root => { winter(root, {trees: [[-30, -8], [-50, 9], [-70, -8]]}); mountain3(root, 40, -6, 1.8);
  const portal = tunnelPortal3(root, 26, 0, 1, 'TUNNEL'); portal.rotation.y = -Math.PI / 2;
  const rd = mesh(new THREE.PlaneGeometry(200, 8), '#59636e', {shadow: false}); rd.rotation.x = -Math.PI / 2; rd.position.set(-70, .02, 0); root.add(rd);
  const cols = ['#e2483d', '#f2c14e', '#2fb39a', '#4f8fd9', '#8e6bd1', '#f28a2e', '#f4f1ea'], cars = [];
  for (let k = 0; k < 30; k++) [-1.9, 1.9].forEach((z, j) => { const c = put(car3(cols[(k * 2 + j) % 7]), 20 - k * 5.2, 0, z, root); cars.push(c); });
  const lo = kurtaLo(20 - 9 * 5.2, -1.9, ROT_X, root); lo.position.y = 1.95; return {cars, lo};
}, (t, r) => {
  r.cars.forEach((c, k) => { c.position.y = Math.abs(Math.sin(t * 18 + k)) * .02; });
  lo3dPose(r.lo, t > 2.4 ? 'panic' : 'idle', t);
  camMove(seg(t, 0, 5.0), [[8, 3, 12], [18, 2.0, 0]], [[-30, 14, 26], [-10, 1.5, 0]], 46, 48);
  card(540, 330, 'WORD GOT OUT', 'one Christmas Eve', C.red, back(seg(t, .2, .5)));
  numBox(1040, countTo(0, 28210, seg(t, 2.0, 3.2)).toLocaleString('en-IN'), 'VEHICLES IN ONE DAY · 24 DEC 2023', C.red, seg(t, 1.9, 2.2));
  pill(540, 1210, 'BUILT FOR 4,500 A DAY', C.navy, back(seg(t, 3.4, 3.7)));
  tracker('LEVEL', 5, 5, 1);
});
CUE('14', [[.2, 'pop'], [.8, 'honk', .4], [1.5, 'honk', .5], [2.0, 'tick', .4], [2.4, 'tick', .5], [2.8, 'tick', .5], [3.2, 'ding', .7], [3.4, 'pop'], [3.9, 'honk', .6]]);

// 15 payoff "Next December, Lo's taking the mule."  (follow card, either/or bubble, loop to 01)
SCENE3('15', 3.2, root => { winter(root); mountain3(root, -2, -30, 1.4); const lo = kurtaLo(.9, 1.4, -.3, root); const M = loadedMule(root, -2.4, .4, 0);
  const snow = makeSnow(root, 120, 20, 10); return {lo, M, snow}; }, (t, r) => {
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.head.rotation.y = -.5;   // looks fondly at the mule
  bullWalk(r.M.m, 0); r.M.m.userData.head.rotation.z = Math.sin(t * 3) * .12;
  r.M.h.userData.bars.forEach(b => b.material.emissiveIntensity = 0);
  driveSnow(r.snow, t, 0, 0, 1);
  camMove(seg(t, 0, 3.0), [[1.6, 2.4, 14], [-.8, 4.6, -6]], F1, 48, 46);
  qBubble(540, 640, 'OVER OR THROUGH?', back(seg(t, .3, .6)) * (1 - seg(t, 1.9, 2.1)));
  followCard(t, 1.1, 38);
  loopCut(t, 3.2, '01', .2);
});
CUE('15', [[.1, 'pop', .6], [.3, 'pop'], [1.1, 'pop', .8], [2.9, 'whoosh', .7]]);
