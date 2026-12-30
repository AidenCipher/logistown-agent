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
// EP044 (30 Dec 2026) - Six of every ten spoonfuls of India's cooking oil arrive by ship (format "3d", India + new COOKING OIL + TANKER kit)
// Shape: strange-object-explained. Hook: a kadhai of pakoras, pakoras dropping in, then the pull-back shows it sits on the deck of an oil tanker at sea ->
// goal: Lo's bottle runs dry on New Year's Eve, pakoras due by midnight -> real: his oil is still at sea, queued behind nearly fifty tankers off Kandla ->
// real: the shore tanks have no room, ships wait up to ten days -> joke: a 30 km straw, slurps up a fish -> Nani's village mustard oil ->
// payoff: pakoras sizzle by midnight + either/or "Mustard or refined?", loop to 01. Lo in a kurta; robot dance at the straw (05), panic (02, 05), bhangra (07). Pidge on the window sill (07).
function numBox(y, big, small, col, a, bs = 92) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(170, y - 110, 740, 200, 40); ctx.fill();
  txt(540, y + 5, big, bs, col); txt(540, y + 60, small, 28, C.muted); }); }
function noteBox(y, text, col, a, size = 44) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(150, y - 70, 780, 120, 36); ctx.fill(); txt(540, y + 12, text, size, col); }); }
function kurtaLo(x, y, z, ry = 0, root) { const lo = put(lo3d({outfit: 'kurta'}), x, y, z, root); lo.rotation.y = ry; return lo; }
function nani3(x, y, z, ry, root) { const n = put(lo3d({outfit: 'kurta', suit: '#d9302c', pants: '#f2c14e', hair: true, hairCol: '#e8e4dc'}), x, y, z, root); n.rotation.y = ry; n.scale.setScalar(.93); return n; }
const shake = (t, t0, d = .35, a = .12) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
// lighting: every scene sets its own, so the order scenes render in never matters
function lightDusk() { SUN.intensity = REAL ? 1.3 : 1.0; SUN.color.set(0xffd2a0); SUN.position.set(-20, 14, 16); }
function lightDay() { SUN.intensity = REAL ? 1.6 : 1.05; SUN.color.set(0xffe2b8); SUN.position.set(18, 22, 12); }
function lightKitchen() { SUN.intensity = REAL ? .35 : .45; SUN.color.set(0xa9b8ff); SUN.position.set(6, 10, 14); sky3('#0d1533', '#2a3363', false); }
// hold an object in a hand: attach to the arm group, palm end at local y -.62
function hold(lo, obj, side = 'R') { return put(obj, 0, -.66, .02, lo.userData.rig['arm' + side]); }
// the queue of tankers at anchor (lite: hull + bridge), in rows along x; returns the list
function anchorage(root, rows = 6, cols = 8, gap = [16, 14]) { const a = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const g = group3(root, i * gap[0] - (cols - 1) * gap[0] / 2 + (j % 2) * 4, 0, j * gap[1]); g.rotation.y = .25 + rand(i * 9 + j) * .15;
    const L = 22, B = 4; const h = mesh(hullGeo(L, B, 2.4), ['#7a2f2a', '#2b3a67', '#3a5a40', '#5b636b'][(i + j) % 4]); h.position.y = -1.3; g.add(h);
    put(box3(L - 6, .1, B - .4, '#5d7a5a', {shadow: false}), 1, 1.12, 0, g); put(box3(3, 2.6, B - .4, '#f4f1ea'), -L / 2 + 2, 2.4, 0, g); a.push(g); }
  return a; }
// kadhai close-up framing relative to the kadhai's base (frame 1, and 07 ends on it for the loop)
const KF0 = [[.25, 1.62, 1.05], [0, 1.1, 0]];
const rel = (K, f) => [[K[0] + f[0][0], K[1] + f[0][1], K[2] + f[0][2]], [K[0] + f[1][0], K[1] + f[1][1], K[2] + f[1][2]]];
// pakoras dropping into a kadhai: pool of 6, each lands at its t0 and then bobs in the oil
const DROPS = [[-.06, .04, .2], [.07, -.03, .45], [0, .08, .7], [-.09, -.06, .95], [.1, .06, 1.2], [.02, -.09, 1.45]];
function dropPakoras(pool, t, base) { pool.forEach((p, k) => { const [x, z, t0] = DROPS[k], q = t - (t0 - .45);
  if (q < 0) { p.visible = false; return; } p.visible = true; const f = clamp(q / .45);
  p.position.set(x, lerp(1.9, 1.13, f * f) + (q > .45 ? Math.abs(Math.sin((q - .45) * 6)) * .012 * Math.max(0, 1 - (q - .45)) : 0), z); p.rotation.y = k + q; }); }

// 01 "Six of every ten spoonfuls of India's cooking oil arrive by ship."  (frame 1: a kadhai of hot oil, pakoras dropping in; fast pull-back reveals it on a tanker's deck at sea)
SCENE3('01', 5.0, root => { lightDusk(); sky3('#f6b27a', '#ffe8c8'); const sea = sea3(root, '#2a7fb8');
  const tk = put(tanker3(), 0, 0, 0, root); const dy = tk.userData.top + .12;
  const st = group3(root, 6, dy - .95, 2.3); const K = stoveKadhai3(st, 0, 0); K.children[0].visible = K.children[1].visible = false;
  const pool = DROPS.map(() => put(pakora3(1.15), 0, -9, 0, K)); const lo = kurtaLo(6.9, dy, 3.0, -.7, root);
  return {sea, K, pool, lo, base: [6, dy - .95, 2.3]}; }, (t, r) => {
  driveSea(r.sea, t); sizzle(r.K, t, 1); dropPakoras(r.pool, t * 1.3 + .1, r.base);
  lo3dPose(r.lo, t > 2.6 ? 'point' : 'idle', t);
  const F0 = rel(r.base, KF0), F1 = [[r.base[0] + 26, r.base[1] + 15, 38], [r.base[0] - 10, r.base[1] + 1.5, 0]];
  if (t < 2.8) camMove(easeOut(seg(t, 1.2, 2.8)), [[F0[0][0], F0[0][1] + .12 * seg(t, 0, 1.2), F0[0][2] - .25 * seg(t, 0, 1.2)], F0[1]], F1, 44, 40); else cam([F1[0][0] + (t - 2.8) * .6, F1[0][1], F1[0][2] - (t - 2.8) * .5], F1[1], 40, 0, t);
  numBox(1070, '6 IN EVERY 10', "SPOONFULS OF INDIA'S COOKING OIL ARRIVE BY SHIP", C.orange, seg(t, 2.9, 3.2), 100);
});
CUE('01', [[0, 'hiss', .5], [.12, 'pop', .4], [.31, 'pop', .4], [.5, 'pop', .4], [.7, 'pop', .4], [1.2, 'whoosh', .7], [2.9, 'pop'], [3.3, 'chime', .5]]);

// 02 "Tonight Lo's bottle runs dry, and the pakoras are due by midnight."  (kitchen at night: low push-in; Lo shakes an empty bottle over the cold kadhai, one last drop, panic)
SCENE3('02', 4.4, root => { lightKitchen(); const kt = kitchen3(root); const K = kt.userData.K;
  const lo = kurtaLo(-.75, 0, .2, 1.25, root); const b = hold(lo, oilBottle3()); const drop = put(ball3(.015, OILC, {glow: '#b07a10', gi: .4, shadow: false}), 0, -9, 0, root);
  return {K, lo, b, drop}; }, (t, r) => {
  sizzle(r.K, t, 0); r.K.userData.oil.visible = false; r.K.userData.flame.visible = false;
  const tip = ease(seg(t, .2, .9)), shk = t > .9 && t < 2.4 ? Math.sin(t * 28) * .18 : 0, panic = t > 2.6;
  lo3dPose(r.lo, panic ? 'panic' : 'idle', t); const a = r.lo.userData.rig.armR;
  if (!panic) { a.rotation.x = -1.35 * tip; a.rotation.z = .12 - .5 * tip + shk; }
  oilLevel(r.b, 0); r.b.rotation.set(Math.PI * tip, 0, 0); r.b.visible = !panic;
  const q = t - 1.6; if (q > 0 && q < .5) r.drop.position.set(0, lerp(1.45, 1.06, (q / .5) ** 2), -.5); else r.drop.position.y = -9;
  camMove(seg(t, 0, 4.4), [[1.6, 1.3, 4.6], [-.5, 1.25, -.2]], [[.9, 1.45, 3.3], [-.4, 1.25, -.3]], 42, 40);
  pill(540, 330, "NEW YEAR'S EVE · 9 PM", C.navy, back(seg(t, .2, .5)) * (1 - seg(t, 2.4, 2.6)));
  pill(540, 330, 'PAKORAS DUE BY MIDNIGHT', C.red, back(seg(t, 2.6, 2.9)));
});
CUE('02', [[.2, 'pop', .6], [1.0, 'boing', .25], [1.6, 'tick', .3], [2.05, 'ding', .4], [2.6, 'pop', .6], [3.0, 'tick', .35], [3.5, 'tick', .35], [4.0, 'tick', .35]]);

// 03 "But his oil is still at sea, queued behind nearly fifty tankers off Kandla,"  (top-down crane over the anchorage: forty-eight tankers at anchor, Lo's ship at the back ringed)
SCENE3('03', 4.8, root => { lightDay(); sky3('#8fd3ff', '#e8f7ff'); const sea = sea3(root, '#2f8fd0', 900); coast3(root, -40, 'quay');
  for (let k = 0; k < 7; k++) shoreTank3(root, -54 + k * 18, -52, 6, 8);
  const ships = anchorage(root); const last = ships[ships.length - 1]; const ring = ring3(root, last.position.x, last.position.z, 15, 1.1, '#ffd166', .3);
  const fill = new THREE.PointLight('#ffffff', .6, 300); fill.position.set(0, 80, 40); root.add(fill); return {sea, ring, last}; }, (t, r) => {
  driveSea(r.sea, t); r.ring.scale.setScalar(lerp(.2, 1, back(seg(t, 2.6, 3.1))) * (1 + Math.sin(t * 5) * .03)); r.ring.visible = t > 2.6;
  const L = r.last.position; camMove(seg(t, 0, 4.8), [[10, 150, 60], [0, 0, 20]], [[L.x + 34, 55, L.z + 70], [L.x - 6, 0, L.z - 18]], 46, 42);
  numBox(1070, 'NEARLY 50 SHIPS', 'WAITING OFF KANDLA · DECEMBER 2026', C.blue, seg(t, .5, .8) * (1 - seg(t, 2.5, 2.7)), 96);
  pill(540, 330, "LO'S OIL IS ON THIS ONE", C.orange, back(seg(t, 2.9, 3.2)));
});
CUE('03', [[.1, 'whoosh', .6], [.5, 'pop'], [1.2, 'tick', .3], [1.8, 'tick', .3], [2.9, 'pop', .7], [3.2, 'boing', .3]]);

// 04 "because the shore tanks have no room, so ships wait up to ten days."  (tracking side shot along the shore tank farm, every level band climbs to full; the day counter runs)
SCENE3('04', 4.8, root => { lightDay(); sky3('#8fd3ff', '#e8f7ff'); const sea = sea3(root, '#2f8fd0'); coast3(root, -3, 'quay');
  const tanks = []; for (let k = 0; k < 7; k++) tanks.push(shoreTank3(root, k * 10 - 30, -10, 4, 7.5));
  const pipe = cyl3(.25, .25, 70, '#c6ccd2', {seg: 10}); pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 1.0, -4.5); root.add(pipe);
  const tk = put(tanker3(), 8, 0, 3.6, root); const lo = kurtaLo(-20, .6, -1.6, .3, root);
  return {sea, tanks, lo}; }, (t, r) => {
  driveSea(r.sea, t); r.tanks.forEach((T, k) => tankLevel(T, lerp(.55 + rand(k) * .2, 1, ease(seg(t, .2 + k * .12, 1.4 + k * .12)))));
  lo3dPose(r.lo, t > 2.8 ? 'panic' : 'walk', t); r.lo.position.x = -20 + clamp(t / 2.8) * 30; r.lo.rotation.y = t > 2.8 ? .2 : Math.PI / 2;
  const x = lerp(-24, 10, ease(seg(t, 0, 4.8))); cam([x, 9.5, 30], [x + 3, 2.6, -8], 42, 0, t);
  noteBox(1160, 'SHORE TANKS: FULL', C.red, seg(t, 1.6, 1.9) * (1 - seg(t, 2.6, 2.8)), 46);
  const d = countTo(1, 10, seg(t, 2.8, 4.0)); numBox(1070, d < 10 ? 'DAY ' + d : 'UP TO 10 DAYS', 'WAITING FOR ROOM IN THE SHORE TANKS', C.blue, seg(t, 2.8, 3.0), 104);
});
CUE('04', [[.1, 'whoosh', .5], [.4, 'tick', .3], [1.0, 'tick', .3], [1.6, 'pop', .6], [2.8, 'tick', .35], [3.2, 'tick', .35], [3.6, 'tick', .35], [4.0, 'ding', .6]]);

// 05 "So Lo runs a straw thirty kilometres to sea, and slurps up... a fish."  (JOKE: orbit round Lo on the quay with a giant striped straw running out to the tankers; robot dance, slurp, a fish pops out, panic)
SCENE3('05', 4.8, root => { lightDusk(); sky3('#f6b27a', '#ffe8c8'); const sea = sea3(root, '#2a7fb8'); coast3(root, -3, 'quay');
  [[30, 70], [-20, 85], [55, 95]].forEach(([x, z]) => put(tanker3({len: 40}), x, 0, z, root).rotation.y = .3);
  const lo = kurtaLo(0, .6, -3.6, 0, root); const st = put(straw3(80, .12), 0, 1.98, -3.2, root); st.rotation.set(0, -Math.PI / 2, -.022);
  const fish = put(fish3('#f28a2e'), 0, -9, 0, root); fish.scale.setScalar(.45); return {sea, lo, st, fish}; }, (t, r) => {
  driveSea(r.sea, t);
  if (t < 1.4) lo3dPose(r.lo, 'dance_robot', t); else if (t < 3.0) { lo3dPose(r.lo, 'idle', t); const g = r.lo.userData.rig; g.armL.rotation.x = g.armR.rotation.x = -1.4; g.head.rotation.x = .15; }
  else lo3dPose(r.lo, 'panic', t);
  r.st.scale.set(lerp(.02, 1, ease(seg(t, .3, 1.4))), 1, 1); r.st.position.y = 1.98 + (t > 1.6 && t < 3 ? Math.sin(t * 24) * .01 : 0);
  const q = t - 3.0; if (q > 0) { r.fish.position.set(q * .9, 2.0 + q * 2.2 - q * q * 3.5, -3.1 + q * .6); r.fish.rotation.z = q * 9; r.fish.userData.tail.rotation.y = Math.sin(t * 30) * .5; } else r.fish.position.y = -9;
  camOrbit([.5, 1.6, -3.0], 6.8, lerp(2.25, 1.75, ease(seg(t, 0, 4.8))), 1.5, 42, shake(t, 3.0, .3, .05), t);
  pill(540, 330, 'PLAN B: A 30 KM STRAW', C.orange, back(seg(t, .2, .5)) * (1 - seg(t, 2.9, 3.1)));
  noteBox(1160, '...ONE FISH. NO OIL.', C.red, seg(t, 3.3, 3.55), 46);
});
CUE('05', [[.2, 'pop', .6], [.5, 'whoosh', .5], [1.8, 'hiss', .4], [2.4, 'hiss', .4], [3.0, 'boing', .7], [3.3, 'pop', .5]]);

// 06 "Then Nani walks in with mustard oil, pressed in her own village."  (low hero angle: Nani walks into the kitchen holding up a jar of golden mustard oil; Lo turns, grins)
SCENE3('06', 4.2, root => { lightKitchen(); const kt = kitchen3(root); const K = kt.userData.K;
  const lo = kurtaLo(-.75, 0, .3, .95, root); const nani = nani3(-3.6, 0, .9, Math.PI / 2, root); const jar = hold(nani, mustardJar3());
  return {K, lo, nani, jar}; }, (t, r) => {
  sizzle(r.K, t, 0); r.K.userData.oil.visible = false; r.K.userData.flame.visible = false;
  const w = ease(seg(t, 0, 2.0)); r.nani.position.x = lerp(-3.6, -2.0, w); r.nani.rotation.y = lerp(Math.PI / 2, .5, ease(seg(t, 1.8, 2.4)));
  lo3dPose(r.nani, w < 1 ? 'walk' : 'idle', t); const a = r.nani.userData.rig.armR; a.rotation.x = -lerp(.9, 2.3, ease(seg(t, 2.0, 2.6))); r.jar.rotation.x = -a.rotation.x - .1;
  lo3dPose(r.lo, t > 2.4 ? 'cheer' : 'idle', t); r.lo.rotation.y = lerp(.95, -1.0, ease(seg(t, 1.2, 1.8)));
  camMove(seg(t, 0, 4.2), [[-.6, .9, 5.4], [-2.0, 1.25, .6]], [[-1.0, 1.0, 4.0], [-1.45, 1.4, .6]], 44, 42);
  pill(540, 330, "NANI'S MUSTARD OIL", C.orange, back(seg(t, 2.2, 2.5)));
  noteBox(1160, 'PRESSED IN HER VILLAGE', C.green, seg(t, 2.8, 3.05), 46);
});
CUE('06', [[.1, 'click', .4], [.4, 'tick', .25], [.9, 'tick', .25], [1.4, 'tick', .25], [2.2, 'chime', .6], [2.5, 'pop', .6], [2.8, 'pop', .5]]);

// 07 payoff "The pakoras sizzle by midnight! Mustard or refined: which is yours?"  (kitchen: pakoras drop into sizzling oil, confetti, Lo bhangra, Nani cheers, Pidge on the sill; question; push into the frame-1 kadhai close-up, loop)
SCENE3('07', 4.6, root => { lightKitchen(); const kt = kitchen3(root); const K = kt.userData.K; pidge3d(root, 1.0, .95, -.55, .8);
  const pool = DROPS.map(() => put(pakora3(1.15), 0, -9, 0, K)); const lo = kurtaLo(-1.5, 0, .5, .5, root); const nani = nani3(-2.6, 0, .6, .5, root);
  const conf = makeConfetti(root, 70, MARIGOLD); return {K, pool, lo, nani, conf}; }, (t, r) => {
  sizzle(r.K, t, 1); dropPakoras(r.pool, t + .2, [0, 0, -.5]);
  lo3dPose(r.lo, t > .6 ? 'bhangra' : 'cheer', t); lo3dPose(r.nani, 'cheer', t * .8); driveConfetti(r.conf, t, .5, [-.8, 3, .4], 4);
  const F0 = rel([0, 0, -.5], KF0); camMove(ease(seg(t, 2.6, 4.4)), [[.2, 1.7, 5.4], [-1.5, 1.2, 0]], F0, 44, 44, shake(t, .5, .3, .02), t);
  pill(540, 330, '11:59 PM · PAKORAS DONE', C.green, back(seg(t, .2, .5)) * (1 - seg(t, 1.9, 2.1)));
  qBubble(540, 640, 'MUSTARD OR REFINED?', back(seg(t, 2.0, 2.3)) * (1 - seg(t, 3.9, 4.1)));
  followCard(t, 2.6, 44);
  loopCut(t, 4.6, '01', .2);
});
CUE('07', [[.2, 'hiss', .6], [.5, 'pop', .8], [.55, 'chime', .5], [1.2, 'pop', .4], [2.0, 'pop', .8], [2.6, 'pop', .6], [4.35, 'whoosh', .7]]);
