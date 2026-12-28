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
// EP042 (28 Dec 2026) - Why does every Indian railway track sit on sharp stones? (format "3d", India + new TRACK-BED kit)
// Shape: strange-object-explained (not a build). Hook: Lo holding one sharp grey track stone -> goal: fix a sagging track before the 5 a.m. express ->
// swaps the stones for smooth river pebbles (joke) -> the first wagon rolls, and so do the pebbles -> sharp edges lock, rain drains through (real) ->
// low point: shovelling at 4 a.m., about 4,000 tonnes per km (real) = 250 truckloads -> tamping machine packs stone under every sleeper (real) ->
// 5 a.m. the express passes, not one stone moves -> either/or "Stones, or concrete?", loop to 01.
// Lo in a kurta: floss on the pebbles (03), panic as they roll (04), slump with the shovel (06), robot dance on the tamper roof (08). Pidge on an OHE mast (09). LEVEL n/4.
function numBox(y, big, small, col, a, bs = 92) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(200, y - 110, 680, 200, 40); ctx.fill();
  txt(540, y + 5, big, bs, col); txt(540, y + 60, small, 28, C.muted); }); }
function noteBox(y, text, col, a, size = 44) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(150, y - 70, 780, 120, 36); ctx.fill(); txt(540, y + 12, text, size, col); }); }
function kurtaLo(x, y, z, ry = 0, root) { const lo = put(lo3d({outfit: 'kurta'}), x, y, z, root); lo.rotation.y = ry; return lo; }
const shake = (t, t0, d = .35, a = .12) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
const RAILTOP = .30;   // ballastBed3 rails sit .30 m higher than track3's, so rolling stock goes at y = RAILTOP
// lineside set: dusty ground, neem trees, OHE masts + contact wire along the track
function lineside(root, o = {}) { sky3(o.top || '#9fd8ff', o.bottom || '#fff3dc', o.fog !== false); ground3(root, o.ground || '#c9b48e');
  [[-9, -9], [10, -11], [-16, 8], [15, 9], [3, -22]].forEach(([x, z], k) => neem3(root, x, z, 1 + (k % 2) * .3));
  const masts = [-12, 0, 12].map(x => mast3(root, x, -2.6, 6.2, -1)); wire3(root, -40, 40, 6.5, 0); return masts; }
// Lo holding one stone up in his right hand
function holdStone(lo, s = .62) { return put(heroStone3(s), 0, -.82, .08, lo.userData.rig.armR); }
const night = (root) => { sky3('#121a3a', '#2b3166', false); ground3(root, '#3b4a3a'); const l = new THREE.PointLight('#cfd8ff', 1.3, 60); l.position.set(0, 12, 8); root.add(l);
  put(ball3(1.8, '#fff6d0', {glow: '#fff6d0', gi: 1.2, shadow: false}), -30, 28, -70, root); };
const dip0 = (amp, w = 2.6, c = 0) => x => amp * Math.exp(-(((x - c) / w) ** 2));

// 01 "Why does every Indian railway track sit on sharp stones?"  (frame 1: one sharp grey stone held up beside the track)
const F1 = [[3.4, 1.7, 6.6], [1.2, 1.7, 2.2]];
SCENE3('01', 3.6, root => { lineside(root, {top: '#ffd9a8', bottom: '#fff3dc'}); const bed = ballastBed3(root, 40, 0, 0); const lo = kurtaLo(.9, 0, 2.6, -.45, root); const st = holdStone(lo); return {lo, st}; }, (t, r) => {
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.z = 2.2; r.lo.userData.rig.head.rotation.x = -.2; r.st.rotation.y = t * .6;
  camMove(seg(t, 0, 3.6), F1, [[4.4, 1.9, 8.0], [1.0, 1.5, 1.8]], 40, 42);
  card(540, 330, 'WHY THESE STONES?', 'under every railway track', C.orange, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 4, 1);
});
CUE('01', [[0, 'whoosh', .8], [.1, 'pop'], [1.4, 'click', .5]]);

// 02 "Lo must fix this sagging track before the five a.m. express."  (night tracking shot along the dip)
SCENE3('02', 4.4, root => { night(root); const masts = [-12, 0, 12].map(x => mast3(root, x, -2.6, 6.2, -1)); wire3(root, -40, 40, 6.5, 0);
  const bed = ballastBed3(root, 40, 0, 0); const lo = kurtaLo(-7, 0, 2.6, Math.PI / 2, root); return {bed, lo}; }, (t, r) => {
  if (!r.done) { sagTrack(r.bed, dip0(.75, 3)); r.done = true; }
  const w = Math.min(t, 2.6); r.lo.position.x = -7 + w * 2.2; lo3dPose(r.lo, t < 2.6 ? 'walk' : 'panic', t);
  cam([lerp(-8, 1, ease(seg(t, 0, 4.4))), 4.2, 11], [lerp(-5, .5, ease(seg(t, 0, 4.4))), .2, 0], 42, 0, t);
  pill(540, 330, 'NIGHT SHIFT · THE TRACK HAS SUNK', C.navy, back(seg(t, .2, .5)));
  numBox(1070, 'EXPRESS 5:00 AM', 'FIX IT BEFORE IT ARRIVES', C.red, seg(t, 2.4, 2.7), 92);
  tracker('LEVEL', 1, 4, 1);
});
CUE('02', [[.2, 'pop', .6], [1.0, 'tick', .35], [2.4, 'pop'], [2.7, 'tick', .4], [3.1, 'tick', .4], [3.5, 'tick', .4]]);

// 03 "So he swaps them for smooth river pebbles."  (top-down crane; pebbles pop in in a wave; Lo flosses)
SCENE3('03', 3.0, root => { night(root); const bed = ballastBed3(root, 30, 0, 0, {round: true, n: 3000}); const lo = kurtaLo(1.5, .32, 2.1, .3, root); return {bed, lo}; }, (t, r) => {
  const wave = lerp(-16, 18, seg(t, 0, 1.6));
  poseStones(r.bed, (k, b) => { const s = clamp((wave - b[0]) / 2.5); return [b[0], b[1] + (1 - s) * .6, b[2], b[3], b[4], b[5], Math.max(.001, b[6] * back(s))]; });
  lo3dPose(r.lo, t > .6 ? 'dance_floss' : 'idle', t);
  camMove(seg(t, 0, 3.0), [[0, 16, 3], [0, 0, 0]], [[3, 7.5, 8], [.5, .3, .5]], 44, 42);
  pill(540, 330, 'PLAN A: PRETTY PEBBLES', C.orange, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 4, 1);
});
CUE('03', [[.1, 'pop', .6], [.2, 'whoosh', .6], [.6, 'tick', .25], [.9, 'tick', .25], [1.2, 'tick', .25], [1.5, 'ding', .5]]);

// 04 "But the first wagon rolls, and so do the pebbles."  (low side angle; pebbles squirt out sideways, sleepers sink; Lo panics)
SCENE3('04', 3.4, root => { night(root); const bed = ballastBed3(root, 40, 0, 0, {round: true, n: 3600});
  const tr = group3(root, -22, RAILTOP, 0); const wg = put(wagon3({kind: 'open', color: '#8a5a32'}), 0, 0, 0, tr); const wg2 = put(wagon3({kind: 'open', color: '#6b4a2c'}), -12.6, 0, 0, tr);
  const lo = kurtaLo(2.5, 0, 3.3, -.3, root); return {bed, tr, wg, wg2, lo}; }, (t, r) => {
  const fx = -22 + t * 9; r.tr.position.x = fx + 6;
  [r.wg, r.wg2].forEach(w => w.userData.wheels.forEach(wh => spinWheel(wh, t * 9 / .42)));
  const behind = x => clamp((fx + 6 - x) / 3);
  poseStones(r.bed, (k, b) => { const d = behind(b[0]); if (d <= 0) return null; const out = Math.sign(b[2]) || 1;
    return [b[0] + d * (rand(k) - .5) * .8, Math.max(.05, b[1] - d * .15), b[2] + out * d * (1.2 + rand(k + 4) * 1.6), b[3] + d * 6, b[4], b[5] + d * 4, b[6]]; });
  const {sleepers, rails} = r.bed.userData; sleepers.forEach(s => { const d = behind(s.position.x); s.position.y = .36 - d * .22; s.rotation.x = d * .12 * Math.sin(s.position.x * 3); });
  rails.forEach(rl => rl.position.y = .54 - behind(rl.position.x) * .22); r.tr.position.y = RAILTOP - behind(r.tr.position.x - 3) * .22; r.tr.rotation.x = Math.sin(t * 14) * .02 * behind(r.tr.position.x - 3);
  lo3dPose(r.lo, t > 1.1 ? 'panic' : 'idle', t);
  cam([lerp(0, 3, seg(t, 0, 3.4)), 3.4, 17], [lerp(-1, 2, seg(t, 0, 3.4)), 1.0, 0], 42, shake(t, 1.0, 1.6, .06), t);
  speech(540, 520, 'ROLL...', back(seg(t, 1.3, 1.5)) * (1 - seg(t, 2.6, 2.8)), C.white);
  tracker('LEVEL', 2, 4, 1); cross(980, 70, back(seg(t, 2.0, 2.3)));
});
CUE('04', [[.05, 'engine', .5], [.9, 'thud', .7], [1.2, 'boing', .3], [1.5, 'boing', .3], [1.8, 'boing', .3], [2.0, 'crack', .7]]);

// 05 "Sharp stones lock together like fists, and rain runs straight through."  (macro insert: a sleeper presses, stones hold; then rain drains out underneath)
SCENE3('05', 4.4, root => { sky3('#9fd8ff', '#fff3dc'); ground3(root, '#c9b48e');
  const ins = group3(root, 0, 0, 0); put(box3(3.4, .3, 2.2, '#6f6a62'), 0, .15, 0, ins);
  const stones = []; for (let k = 0; k < 70; k++) { const s = heroStone3(.34 + rand(k) * .14, ['#9a9ea4', '#8a8f96', '#a9adb2'][k % 3]);
    s.position.set((rand(k * 2) - .5) * 2.9, .42 + (k % 3) * .2 + rand(k * 5) * .08, (rand(k * 2 + 1) - .5) * 1.8); s.rotation.set(rand(k + 1) * 6, rand(k + 2) * 6, rand(k + 3) * 6); ins.add(s); stones.push(s); }
  const sl = put(box3(.5, .4, 2.4, '#bdb8ae', {outline: .02}), 0, 2.6, 0, ins);
  const rain = makeRain(root, 160, 4, 6); const drops = []; for (let k = 0; k < 14; k++) drops.push(put(ball3(.05, '#5fb0f0', {glow: '#5fb0f0', gi: .6, shadow: false}), 0, -9, 0, root));
  const gut = put(box3(4, .06, .5, '#4f8fd9', {shadow: false, opacity: .8}), 0, .03, 1.4, root); return {sl, rain, drops, stones}; }, (t, r) => {
  r.sl.position.y = lerp(2.6, 1.22, ease(seg(t, .2, .8))) - (t > .8 && t < 1.2 ? Math.sin((t - .8) * 25) * .02 : 0);
  driveRain(r.rain, t, 0, 0, t > 2.2 ? 1 : 0);
  r.drops.forEach((d, k) => { const q = ((t - 2.4) * .9 + k / 14) % 1; if (t < 2.4) { d.position.y = -9; return; }
    d.position.set((rand(k) - .5) * 2.6, lerp(1.0, -.1, q), lerp((rand(k + 7) - .5) * 1.6, 1.4, clamp((q - .7) / .3))); });
  if (t < 2.2) camOrbit([0, .7, 0], 4.4, lerp(.5, .2, seg(t, 0, 2.2)), 1.0, 40, 0, t);
  else camMove(seg(t, 2.2, 3.2), [[1.2, 1.7, 4.3], [0, .7, 0]], [[3.6, .8, 3.4], [0, .35, .4]], 40, 40);
  if (t < 2.2) { noteBox(1160, 'SHARP EDGES LOCK TOGETHER', C.green, seg(t, .9, 1.2), 46); tick(980, 70, back(seg(t, 1.0, 1.3))); }
  else noteBox(1160, 'RAIN RUNS STRAIGHT THROUGH', C.blue, seg(t, 2.6, 2.9), 46);
  tracker('LEVEL', 3, 4, 1);
});
CUE('05', [[.2, 'whoosh', .5], [.8, 'thud', .9], [1.0, 'ding', .5], [2.2, 'rain', .5], [2.6, 'pop', .5]]);

// 06 "So he shovels. Four a.m. Each kilometre needs about four thousand tonnes."  (dolly in on Lo shovelling a tiny pile; the count; he slumps)
SCENE3('06', 4.4, root => { night(root); ballastBed3(root, 40, 0, 0);
  const heap = group3(root, 2.4, 0, 3.6); for (let k = 0; k < 18; k++) { const s = heroStone3(.22 + rand(k) * .1); s.position.set((rand(k * 3) - .5) * .9, .1 + rand(k * 3 + 1) * .25, (rand(k * 3 + 2) - .5) * .7); heap.add(s); }
  const lo = kurtaLo(1.0, 0, 3.6, .8, root); const sh = put(shovel3(), 0, -.5, .1, lo.userData.rig.armR); return {lo, sh}; }, (t, r) => {
  const dig = t < 2.6; lo3dPose(r.lo, dig ? 'idle' : 'sit', t);
  if (dig) { const q = Math.sin(t * 7); r.lo.userData.rig.armR.rotation.x = -.6 + q * .6; r.lo.userData.rig.armL.rotation.x = -.9 + q * .5; r.lo.userData.rig.torso.rotation.x = .25 + q * .12; }
  camMove(seg(t, 0, 4.4), [[7, 2.8, 10], [1.6, .9, 3.4]], [[5, 2.1, 8.4], [1.6, .9, 3.4]], 40, 40);
  pill(540, 330, '4:00 AM', C.navy, back(seg(t, .5, .8)));
  numBox(1070, `${(Math.round(countTo(100, 4000, seg(t, 1.4, 3.0)) / 50) * 50).toLocaleString('en-IN')} TONNES`, 'OF STONE · EVERY KM OF TRACK', C.orange, seg(t, 1.4, 1.7), 96);
  tracker('LEVEL', 3, 4, 1);
});
CUE('06', [[.2, 'thud', .4], [.5, 'pop', .6], [.9, 'thud', .4], [1.4, 'pop'], [1.8, 'tick', .3], [2.2, 'tick', .3], [2.6, 'tick', .3], [3.2, 'ding', .7]]);

// 07 "That's two hundred and fifty truckloads."  (crane up over a highway queue of stone lorries)
SCENE3('07', 3.0, root => { envIndia(root, 'highway'); const trucks = []; for (let k = 0; k < 26; k++) { const tr = put(indiaTruck3({tarp: '#8a8f96'}), -k * 9.5 + 20, 0, k % 2 ? 2 : -2, root); trucks.push(tr); } return {trucks}; }, (t, r) => {
  r.trucks.forEach((tr, k) => { tr.position.x = -k * 9.5 + 20 + t * 2.5; tr.userData.wheels.forEach(w => w.userData.spin.rotation.z = -t * 5); });
  camMove(seg(t, 0, 3.0), [[30, 4, 14], [16, 2, 0]], [[34, 26, 30], [-20, 0, 0]], 44, 46);
  numBox(1070, `${countTo(1, 250, seg(t, .2, 1.6))} TRUCKLOADS`, 'FOR ONE KILOMETRE (16-TONNE LORRIES)', C.red, seg(t, .1, .4), 92);
  tracker('LEVEL', 3, 4, 1);
});
CUE('07', [[.1, 'pop'], [.3, 'honk', .4], [.6, 'tick', .3], [1.0, 'tick', .3], [1.4, 'tick', .3], [1.6, 'ding', .6]]);

// 08 "So in rolls the tamping machine, packing stone under every sleeper."  (tracking side shot; the sag disappears behind the tamping unit; Lo robot-dances on the roof)
SCENE3('08', 4.4, root => { sky3('#3b5a9a', '#f6b48a'); ground3(root, '#7a7060'); const l = new THREE.PointLight('#ffd9a0', .8, 60); l.position.set(0, 10, 8); root.add(l);
  const bed = ballastBed3(root, 44, 0, 0, {n: 4200}); const tm = put(tamper3(), -12, RAILTOP, 0, root); const lo = kurtaLo(-2, RAILTOP + 3.9, 0, 0, tm); return {bed, tm, lo, last: -1}; }, (t, r) => {
  const x = -12 + t * 2.6; r.tm.position.x = x; r.tm.userData.wheels.forEach(w => spinWheel(w, t * 2.6 / .45));
  const ux = x + 2.6; r.tm.userData.tines.position.y = -.45 * Math.max(0, Math.sin(t * 12));
  const amp = .42, dip = xx => xx > ux ? dip0(amp, 2.6, 3)(xx) : dip0(amp, 2.6, 3)(xx) * clamp((xx - ux + 1.2) / 1.2);
  const key = Math.round(t * 15); if (key !== r.last) { sagTrack(r.bed, dip); r.last = key; }
  r.tm.position.y = RAILTOP - dip(x + 5) * .5; lo3dPose(r.lo, 'dance_robot', t);
  cam([x + 2, 3.4, 18], [x + 2, 2.2, 0], 44, 0, t);
  pill(540, 330, 'TAMPING MACHINE', C.green, back(seg(t, .2, .5)));
  noteBox(1160, 'STONE PACKED UNDER EVERY SLEEPER', C.green, seg(t, 1.8, 2.1), 42);
  tracker('LEVEL', 4, 4, 1);
});
CUE('08', [[.1, 'engine', .6], [.2, 'pop', .6], [.5, 'thud', .3], [1.0, 'thud', .3], [1.5, 'thud', .3], [1.8, 'pop'], [2.0, 'thud', .3], [2.5, 'thud', .3], [3.0, 'thud', .3]]);

// 09 payoff "Five a.m. Not one stone moves. Stones, or concrete?"  (dawn; the express flies past behind Lo; Pidge on a mast; either/or; loop to 01)
SCENE3('09', 4.2, root => { const masts = lineside(root, {top: '#ffd9a8', bottom: '#fff3dc'}); pidge3d(masts[1], 0, 7.05, 0, 1.4); ballastBed3(root, 40, 0, 0);
  const cars = [coach3('#3d6ea8'), coach3('#e2483d'), coach3('#3d6ea8'), coach3('#f2c14e')]; const tr = train3(root, elecLoco3({color: '#e2483d'}), cars, -80, 0); tr.position.y = RAILTOP;
  const lo = kurtaLo(.9, 0, 2.6, -.45, root); const st = holdStone(lo); return {tr, lo, st}; }, (t, r) => {
  const tx = -80 + t * 40; r.tr.position.x = tx; spinTrain(r.tr, t * 40); r.tr.visible = t < 3.2;
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.z = lerp(.9, 2.5, ease(seg(t, 2.6, 3.4))); r.lo.userData.rig.head.rotation.x = lerp(0, -.2, seg(t, 2.6, 3.4)); r.st.rotation.y = t * .6;
  camMove(seg(t, 0, 3.6), [[7, 1.0, 9.5], [0, 1.6, 0]], F1, 44, 40, shake(t, .6, 2.2, .04), t);
  pill(540, 330, '5:00 AM · NOT ONE STONE MOVES', C.orange, back(seg(t, .1, .4)) * (1 - seg(t, 1.6, 1.8)));
  qBubble(540, 640, 'STONES OR CONCRETE?', back(seg(t, 1.8, 2.1)) * (1 - seg(t, 3.4, 3.6)));
  followCard(t, 2.4, 42);
  tracker('LEVEL', 4, 4, 1); tick(980, 70, back(seg(t, .5, .8)));
  loopCut(t, 4.2, '01', .2);
});
CUE('09', [[.1, 'pop', .6], [.4, 'whoosh', .9], [.5, 'honk', .5], [1.8, 'pop', .8], [2.4, 'pop', .8], [3.95, 'whoosh', .7]]);
