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
// EP039 (18 Dec 2026) - Two thousand tonnes of rice, one raft, and the Ganga in no hurry: one log raft becomes a river barge on National Waterway 1 (format "3d", India + new river kit)
// Story: goal (the village's 2,000 t of rice from Varanasi to Kolkata's markets by New Year's Eve) -> by road that's 125 truckloads (real: ~2,000 t = ~125 trucks of 16 t) ->
// the river goes there anyway -> log raft, ten sacks -> dry-season Ganga barely moves (real: ~0.2 m/s), a cow overtakes -> GIANT ROBOT LEGS (joke) -> sink in a sandbank, sacks slide off ->
// low point (stuck, 4 days left) -> a dredger cuts one deep lane marked with buoys -> 2-3 m deep at least 330 days a year (real) -> the raft becomes a barge = 125 trucks (real) ->
// New Year's Eve in Kolkata -> back home, the next mountain: potatoes (loop to the mountain of sacks).
// Lo in a kurta: robot dance on the walking raft (07), sits slumped at the low point (09), bhangra at the Kolkata market (13). Pidge on a stall awning (13). LEVEL n/5.
const ROT_X = Math.PI / 2;
const VILLAGER = [{outfit: 'kurta', suit: '#e2483d', pants: '#f4f1ea'}, {outfit: 'kurta', suit: '#8e3b46', pants: '#2b3a67', hair: true}, {outfit: 'kurta', suit: '#2fb39a', pants: '#f4f1ea', hair: true, hairCol: '#e8e4dc'}];
function numBox(y, big, small, col, a, bs = 92) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(200, y - 110, 680, 200, 40); ctx.fill();
  txt(540, y + 5, big, bs, col); txt(540, y + 60, small, 28, C.muted); }); }
function noteBox(y, text, col, a, size = 44) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(170, y - 70, 740, 120, 36); ctx.fill(); txt(540, y + 12, text, size, col); }); }
function kurtaLo(x, y, z, ry = 0, root) { const lo = put(lo3d({outfit: 'kurta'}), x, y, z, root); lo.rotation.y = ry; return lo; }
// the river at Varanasi: sky, water, sandy bank behind (-z), ghats, neem trees
function riverSet(root, o = {}) { sky3(o.top || '#ffcf8a', o.bottom || '#fff1d6'); const sea = sea3(root, o.water || RIVER); coast3(root, -3);
  if (o.ghats !== false) ghats3(root, o.gx || 0, -3, 44, 6);
  (o.trees || [[-24, -10], [24, -11], [-30, -7], [31, -8]]).forEach(([x, z], k) => neem3(root, x, z, 1.2 + (k % 2) * .3));
  return sea; }
// a simple far-off truck (box cab + painted box body), cheap enough to line up dozens. Faces +x
function miniTruck(root, x, z, col = '#f2c14e') { const g = group3(root, x, 0, z); put(box3(1.6, 1.9, 2.3, '#f28a2e', {outline: .02}), 3, 1.35, 0, g);
  put(box3(5.6, 1.7, 2.4, col, {outline: .015}), -.6, 1.75, 0, g); put(box3(7.4, .3, 2.2, '#4a525a'), .3, .7, 0, g);
  [[3, 1.05], [3, -1.05], [-2, 1.05], [-2, -1.05]].forEach(([a, b]) => put(cyl3(.45, .45, .3, '#2a2a2a', {seg: 14}), a, .45, b, g).rotation.x = Math.PI / 2); return g; }
// loaded raft: raft + ten sacks on deck (userData.sacks)
function loadedRaft(root, x, z) { const r = put(raft3(), x, 0, z, root); const sacks = [];
  for (let k = 0; k < 10; k++) { const s = put(riceSack3(), (k % 4 - 1.5) * .9, Math.floor(k / 4) * .5, ((k % 2) - .5) * .7, r.userData.deck); s.scale.setScalar(.85); sacks.push(s); }
  r.userData.sacks = sacks; return r; }

// 01 "Lo is sitting on two thousand tonnes of rice, on the Ganga's steps in Varanasi."
const F1 = [[3.0, 4.2, 13.5], [0, 2.2, -5.5]];
SCENE3('01', 5.4, root => { const sea = riverSet(root); const pile = sackPile3(root, 0, .6, -6.2, 6, 5);
  const lo = kurtaLo(0, .6 + 4 * .55 + .45, -6.2, .25, root); const boat = put(fishBoat3({color: '#4f8fd9'}), -9, 0, 5, root); return {sea, lo, boat}; }, (t, r) => {
  driveSea(r.sea, t); lo3dPose(r.lo, 'sit', t); r.lo.userData.rig.armR.rotation.z = 2.3 + Math.sin(t * 7) * .25 * seg(t, 1.0, 1.3);   // waves
  r.boat.position.x = -9 + t * .4; r.boat.rotation.z = Math.sin(t * 1.4) * .03;
  camMove(seg(t, .5, 5.4), F1, [[5.5, 5.5, 17], [0, 2.4, -5.5]], 44, 46);
  card(540, 330, 'BUILD A BARGE', 'starting from a log raft', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 5, 1);
  pill(540, 470, '2,000 TONNES OF RICE', C.orange, back(seg(t, 1.6, 1.9)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [1.6, 'pop', .7]]);

// 02 "Kolkata's markets want it by New Year's Eve."
SCENE3('02', 3.2, root => { const sea = riverSet(root); sackPile3(root, 0, .6, -6.2, 6, 5); const lo = kurtaLo(0, .6 + 4 * .55 + .45, -6.2, .25, root);
  const vs = VILLAGER.map((o, k) => { const v = put(lo3d(o), -4.6 + k * 4.6 + (k === 1 ? 0 : 0), .6, -4.2 + (k === 1 ? -4.2 : 0), root); v.rotation.y = k === 1 ? 0 : (k ? -.6 : .6); return v; }); return {sea, lo, vs}; }, (t, r) => {
  driveSea(r.sea, t); lo3dPose(r.lo, 'idle', t); r.vs.forEach((v, k) => lo3dPose(v, k === 1 ? 'point' : 'cheer', t + k * .3));
  camMove(seg(t, 0, 3.2), [[-2, 7, 11], [0, 1.8, -5]], [[0, 24, 6], [0, 0, -3]], 46, 50);
  withAlpha(seg(t, .5, .8), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(380, 990, 320, 240, 32); ctx.fill(); ctx.fillStyle = C.red; rr(380, 990, 320, 70, 32); ctx.fill(); ctx.fillRect(380, 1030, 320, 30);
    txt(540, 1045, 'DECEMBER', 34, C.white); txt(540, 1190, '31', 110, C.ink); });
  pill(540, 330, 'KOLKATA BY NEW YEAR\'S EVE', C.navy, back(seg(t, .2, .5)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('02', [[.2, 'pop'], [.5, 'pop', .6], [.9, 'tick', .4]]);

// 03 "By road, that's a hundred and twenty-five truckloads. Lo has one truck."  (real: ~2,000 t = ~125 trucks of 16 t)
SCENE3('03', 4.6, root => { envIndia(root, 'highway'); sackPile3(root, 8, 0, -9, 6, 5);
  const truck = put(indiaTruck3(), 2, 0, -2.2, root); const ghosts = []; for (let k = 0; k < 24; k++) ghosts.push(miniTruck(root, -9 - k * 9, -2.2, TRUCK_ART[k % 7]));
  const lo = kurtaLo(6, 0, -5.2, -.6, root); return {truck, ghosts, lo}; }, (t, r) => {
  r.ghosts.forEach((g, k) => { const p = back(seg(t, .5 + k * .05, .75 + k * .05)); g.scale.setScalar(Math.max(.001, p)); });
  lo3dPose(r.lo, t > 2.8 ? 'panic' : 'idle', t);
  camMove(seg(t, 0, 3.0), [[10, 4, 10], [3, 2, -3]], [[30, 30, 34], [-40, 0, -4]], 46, 50);
  numBox(1040, `${countTo(1, 125, seg(t, .5, 2.2))} TRUCKLOADS`, '2,000 TONNES · ~16 TONNES A TRUCK', C.red, seg(t, .4, .7), 84);
  pill(540, 330, 'LO HAS ONE TRUCK', C.orange, back(seg(t, 2.8, 3.1)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('03', [[.2, 'whoosh', .5], [.5, 'tick', .3], [.9, 'tick', .3], [1.3, 'tick', .35], [1.7, 'tick', .4], [2.2, 'ding', .7], [2.8, 'pop'], [3.0, 'honk', .4]]);

// 04 "So he looks at the river. It's going to Kolkata anyway."
SCENE3('04', 4.2, root => { const sea = riverSet(root, {ghats: false, trees: [[-10, -6], [12, -7], [-20, -8], [22, -6]]});
  const lo = kurtaLo(1.2, .6, -3.5, ROT_X * .6, root); const sg = sign3(root, 'TO KOLKATA', 5.5, -5.5, 0, '#2b3a67');
  const boats = [[-6, 4, '#2fb39a'], [4, 8, '#e2483d']].map(([x, z, c]) => put(fishBoat3({color: c}), x, 0, z, root)); return {sea, lo, sg, boats}; }, (t, r) => {
  driveSea(r.sea, t); lo3dPose(r.lo, t > 1.5 ? 'point' : 'idle', t); r.lo.rotation.y = ROT_X * lerp(.2, .9, ease(seg(t, .3, 1.4)));
  r.boats.forEach((b, k) => { b.position.x += 0; b.position.x = (k ? 4 : -6) + t * .5; b.rotation.z = Math.sin(t * 1.3 + k) * .03; });
  r.sg.scale.setScalar(Math.max(.001, back(seg(t, 1.4, 1.7))));
  cam([lerp(-1.5, 1.5, ease(seg(t, 0, 4.2))), 3.4, 11], [3.2, 1.6, -3], 46, 0, t);
  const a = toScreen(0, .3, 2), b = toScreen(9, .3, 2); if (t > 1.6) arrowPx(a[0], a[1], b[0], b[1], C.white, 16, ease(seg(t, 1.6, 2.6)));
  pill(540, 330, 'THE RIVER GOES THERE', C.blue, back(seg(t, 2.0, 2.3)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('04', [[.2, 'whoosh', .4], [1.4, 'pop'], [1.6, 'whoosh', .6], [2.0, 'pop', .7]]);

// 05 "Four logs, one raft, ten sacks. He pushes off."
SCENE3('05', 3.8, root => { const sea = riverSet(root, {gx: -30}); const raft = loadedRaft(root, 0, 1.6); const lo = kurtaLo(1.6, .42, 0, ROT_X, raft);
  const pole = put(cyl3(.05, .05, 3.2, '#7a5a3c'), .5, .9, .35, lo.userData.rig.torso); pole.rotation.z = .5; return {sea, raft, lo}; }, (t, r) => {
  driveSea(r.sea, t); const logs = r.raft.children.slice(0, 4);
  logs.forEach((l, k) => l.scale.setScalar(Math.max(.001, back(seg(t, .1 + k * .2, .3 + k * .2)))));
  r.raft.userData.sacks.forEach((s, k) => s.scale.setScalar(.85 * Math.max(.001, back(seg(t, 1.0 + k * .08, 1.2 + k * .08)))));
  r.raft.position.x = Math.max(0, t - 2.4) * .9; r.raft.position.z = 1.6 + Math.max(0, t - 2.4) * .8; r.raft.rotation.z = Math.sin(t * 1.5) * .02;
  lo3dPose(r.lo, t > 2.2 ? 'push' : 'idle', t);
  camOrbit([r.raft.position.x, .6, r.raft.position.z], 12.5, lerp(-.5, .45, ease(seg(t, 0, 3.8))), 6, 44, 0, t);
  pill(540, 330, ['4 LOGS', '1 RAFT', '10 SACKS'][Math.min(2, Math.floor(seg(t, 0, 1.8) * 3))], C.navy, back(seg(t, .05, .3)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('05', [[.1, 'thud', .4], [.3, 'thud', .4], [.5, 'thud', .4], [.7, 'thud', .4], [1.0, 'pop', .5], [1.4, 'pop', .5], [1.8, 'pop', .5], [2.4, 'whoosh', .5]]);

// 06 "But in the dry months the Ganga barely moves. A cow on the bank overtakes him."  (real: dry-season current ~0.2 m/s)
SCENE3('06', 5.4, root => { const sea = riverSet(root, {ghats: false, top: '#ffe0a8', trees: [[-8, -7], [10, -8], [26, -7], [-22, -8], [40, -9]]});
  const raft = loadedRaft(root, 0, 1.2); const lo = kurtaLo(1.6, .42, 0, ROT_X, raft); const cow = put(cow3(), -6, .6, -4.6, root); return {sea, raft, lo, cow}; }, (t, r) => {
  driveSea(r.sea, t * .3); r.raft.position.x = t * .2; r.raft.rotation.z = Math.sin(t * 1.2) * .015;
  r.cow.position.x = -6 + t * 2.4; bullWalk(r.cow, t, 7);
  lo3dPose(r.lo, t > 3.2 ? 'sit' : 'idle', t); r.lo.userData.rig.head.rotation.y = -.9 * seg(t, 2.6, 3.2);   // watches the cow go by
  cam([r.raft.position.x + 1, 5.5, 15], [r.raft.position.x + 1, .4, -1.5], 44, 0, t);
  pill(540, 330, 'THE DRY MONTHS', C.orange, back(seg(t, .1, .4)));
  numBox(1110, '~0.2 M/S', 'DRY-SEASON CURRENT · SLOWER THAN A STROLL', C.navy, seg(t, 1.4, 1.7), 88);
  speech(760, 640, 'MOO.', back(seg(t, 3.4, 3.7)) * (1 - seg(t, 4.8, 5.0)), C.white);
  tracker('LEVEL', 2, 5, 1);
});
CUE('06', [[.1, 'pop', .6], [1.4, 'pop', .6], [2.0, 'thud', .2], [2.5, 'thud', .2], [3.0, 'thud', .2], [3.4, 'boing', .5]]);

// 07 "So he gives the raft giant robot legs."  (absurd step)
SCENE3('07', 3.6, root => { const sea = riverSet(root, {ghats: false}); const rig = group3(root, 0, 0, 2); const legs = robotLegs3(rig, 1.4); legs.position.y = 0;
  const raft = loadedRaft(rig, 0, 0); raft.position.y = 0; const lo = kurtaLo(1.6, .42, 0, ROT_X, raft); return {sea, rig, legs, raft, lo}; }, (t, r) => {
  driveSea(r.sea, t); const rise = ease(seg(t, .2, 1.0)); r.raft.position.y = rise * 6.8; r.legs.position.y = rise * 6.8 - 6.8 * (1 - rise) * 0 + 0;
  r.legs.position.y = r.raft.position.y; r.legs.scale.setScalar(1.4 * Math.max(.001, rise));
  legsWalk(r.legs, Math.max(0, t - 1.1) * 4); r.rig.position.x = Math.max(0, t - 1.1) * 1.6; r.raft.position.y += Math.abs(Math.sin(Math.max(0, t - 1.1) * 4)) * .25;
  lo3dPose(r.lo, t > 1.0 ? 'dance_robot' : 'idle', t);
  cam([r.rig.position.x + 4, 1.5, 22], [r.rig.position.x, 3.6, 1], 50, t > .2 && t < 1.0 ? .05 : 0, t);
  card(540, 330, 'BUILD ROBOT LEGS', 'for the raft', C.blue, back(seg(t, .3, .6)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('07', [[.1, 'crack', .5], [.3, 'pop'], [.5, 'engine', .7], [1.2, 'thud', .6], [1.6, 'thud', .6], [2.0, 'thud', .6], [2.4, 'thud', .6], [2.8, 'thud', .6]]);

// 08 "Ten steps in... they sink into a sandbank, and the sacks slide off."
SCENE3('08', 4.4, root => { const sea = riverSet(root, {ghats: false}); const bank = sandbank3(root, 2, 2, 7, 4, .25);
  const rig = group3(root, -2, 0, 2); const legs = robotLegs3(rig, 1.4); const raft = loadedRaft(rig, 0, 0); const lo = kurtaLo(1.6, .42, 0, ROT_X, raft); return {sea, rig, legs, raft, lo}; }, (t, r) => {
  driveSea(r.sea, t); const sink = easeIn(seg(t, 1.2, 2.2));
  legsWalk(r.legs, Math.min(t, 1.2) * 4); r.rig.position.x = -2 + Math.min(t, 1.2) * 1.6;
  r.legs.position.y = 6.8 - sink * 5.2; r.raft.position.y = r.legs.position.y + (t < 1.2 ? Math.abs(Math.sin(t * 4)) * .25 : 0); r.raft.rotation.z = -sink * .35; r.raft.rotation.x = sink * .12;
  r.raft.userData.sacks.forEach((s, k) => { const p = easeIn(seg(t, 2.0 + k * .07, 2.7 + k * .07)); const b = s.userData.b || (s.userData.b = s.position.clone());
    s.position.set(b.x + p * (2 + k % 3), b.y - p * 7.5, b.z + p * (k % 2 ? 1.5 : -1)); s.rotation.z = p * 2; s.visible = p < .98; });
  lo3dPose(r.lo, t > 1.6 ? 'panic' : 'dance_robot', t);
  cam([3, 3, 22], [1, 3.4, 1], 50, shakeAt(t, 1.4, .6, .2), t);
  if (t > 2.4) { const [sx, sy] = toScreen(2.5, 0, 3); pxfx(ctx, 'water/splash', {x: sx, y: sy - 70, scale: 6, t: t - 2.4}); }
  card(540, 330, 'SANDBANK', 'hiding under the water', C.red, back(seg(t, 1.5, 1.8)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('08', [[.0, 'thud', .5], [.3, 'thud', .5], [.6, 'thud', .5], [.9, 'thud', .5], [1.3, 'crack', .7], [1.5, 'pop'], [2.0, 'boing', .5], [2.4, 'thud', .8]]);

// 09 "Stuck. Four days to New Year."  (low point)
SCENE3('09', 3.2, root => { const sea = riverSet(root, {ghats: false, top: '#5a4a7a', bottom: '#f1a979', trees: [[-14, -6], [16, -7]]}); sandbank3(root, 0, 2, 7, 4, .35);
  const raft = put(raft3(), 0, .35, 2, root); raft.rotation.z = -.2; const lo = kurtaLo(.3, .42, 0, ROT_X * .4, raft);
  const sacks = []; for (let k = 0; k < 4; k++) { const s = put(riceSack3(), -4 + k * 2.4, -.1, 5 + (k % 2) * 1.5, root); s.rotation.z = k; sacks.push(s); } return {sea, lo, sacks}; }, (t, r) => {
  driveSea(r.sea, t * .4); lo3dPose(r.lo, 'sit', t); r.lo.userData.rig.head.rotation.x = .35; r.lo.userData.rig.torso.rotation.x = .2;
  r.sacks.forEach((s, k) => { s.position.x = -4 + k * 2.4 + t * .2; s.position.y = -.1 + Math.sin(t * 2 + k) * .05; });
  camMove(seg(t, 0, 3.2), [[0, 28, 11], [0, 0, 4.5]], [[0, 20, 9.5], [0, 0, 4.2]], 40, 40);
  pill(540, 330, 'STUCK', C.red, back(seg(t, .1, .4)) * (1 - seg(t, 1.7, 1.9)));
  withAlpha(seg(t, .9, 1.2), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(380, 1000, 320, 240, 32); ctx.fill(); ctx.fillStyle = C.red; rr(380, 1000, 320, 70, 32); ctx.fill(); ctx.fillRect(380, 1040, 320, 30);
    txt(540, 1055, 'DECEMBER', 34, C.white); txt(540, 1200, String(countTo(27, 28, seg(t, 1.6, 1.8))), 110, C.ink); });
  noteBox(330, '4 DAYS LEFT', C.red, seg(t, 1.9, 2.1), 48);
  tracker('LEVEL', 3, 5, 1);
});
CUE('09', [[.1, 'thud', .6], [1.0, 'pop', .5], [1.6, 'tick', .5], [1.9, 'pop', .6]]);

// 10 "Until a dredger chugs past, cutting one deep lane through the sand, marked with buoys."
SCENE3('10', 5.2, root => { const sea = riverSet(root, {ghats: false, top: '#9fd8ff', bottom: '#fff3dc'}); sandbank3(root, -6, 1, 12, 5, .3);
  const raft = put(raft3(), -6, .35, 1, root); raft.rotation.z = -.2; const lo = kurtaLo(.3, .42, 0, ROT_X, raft);
  const dr = put(dredger3(), -30, 0, 9, root); dr.scale.setScalar(.8); const buoys = []; for (let k = 0; k < 9; k++) [[4.5, '#e2483d'], [11.5, '#1f9d55']].forEach(([z, c]) => buoys.push(put(buoy3(c), -22 + k * 6, 0, z, root)));
  return {sea, lo, dr, buoys}; }, (t, r) => {
  driveSea(r.sea, t); const dx = -30 + t * 9; r.dr.position.x = dx; r.dr.userData.cutter.rotation.x = t * 10; r.dr.userData.arm.rotation.z = -.25;
  r.buoys.forEach((b, k) => { const bx = -22 + Math.floor(k / 2) * 6, p = back(seg(t, (bx + 30) / 9 + .2, (bx + 30) / 9 + .5)); b.scale.setScalar(Math.max(.001, p)); b.position.y = Math.sin(t * 2 + k) * .06; });
  lo3dPose(r.lo, t > 1.4 ? 'point' : 'sit', t); if (t > 1.4) r.lo.rotation.y = ROT_X * .2;
  camMove(seg(t, 0, 5.2), [[-12, 9, 30], [-7, 1, 4]], [[6, 14, 34], [0, 0, 6]], 46, 48);
  card(540, 330, 'ONE DEEP LANE', 'dug through the sand', C.green, back(seg(t, 1.2, 1.5)));
  pill(540, 1160, 'MARKED WITH BUOYS', C.navy, back(seg(t, 3.0, 3.3)));
  tracker('LEVEL', 4, 5, 1);
});
CUE('10', [[0, 'engine', .6], [.6, 'hiss', .3], [1.2, 'pop'], [1.6, 'pop', .4], [2.3, 'pop', .4], [3.0, 'pop'], [3.6, 'pop', .4], [4.2, 'pop', .4]]);

// 11 "Two to three metres deep, at least three hundred and thirty days a year."  (real: assured 2.2-3.0 m for 330+ days, Jal Marg Vikas)
SCENE3('11', 5.0, root => { const sea = riverSet(root, {ghats: false, top: '#9fd8ff', bottom: '#fff3dc'});
  const buoys = []; for (let k = 0; k < 12; k++) [[4.5, '#e2483d'], [11.5, '#1f9d55']].forEach(([z, c]) => buoys.push(put(buoy3(c), -30 + k * 6, 0, z, root)));
  const dr = put(dredger3(), 30, 0, 8, root); return {sea, buoys, dr}; }, (t, r) => {
  driveSea(r.sea, t); r.buoys.forEach((b, k) => b.position.y = Math.sin(t * 2 + k) * .06); r.dr.userData.cutter.rotation.x = t * 10; r.dr.position.x = 30 + t * 3;
  camMove(seg(t, 0, 5.0), [[-30, 14, 22], [0, 0, 8]], [[-10, 30, 18], [0, 0, 8]], 46, 46);
  // cross-section of the river: water, bed, the dug lane and a depth arrow
  withAlpha(seg(t, .3, .6), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(150, 560, 780, 360, 40); ctx.fill();
    ctx.fillStyle = '#7cc6f2'; ctx.fillRect(190, 640, 700, 150); ctx.fillStyle = '#d9c08a'; ctx.beginPath(); ctx.moveTo(190, 700); ctx.lineTo(420, 735);
    const d = ease(seg(t, .6, 1.6)); ctx.lineTo(470, 735 + d * 120); ctx.lineTo(610, 735 + d * 120); ctx.lineTo(660, 735); ctx.lineTo(890, 700); ctx.lineTo(890, 880); ctx.lineTo(190, 880); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.red; ctx.fillRect(458, 610, 16, 30); ctx.fillStyle = C.green; ctx.fillRect(606, 610, 16, 30);
    if (d > .5) { arrowPx(540, 650, 540, 640 + d * 205, C.navy, 8, 1); txt(680, 820, '2–3 M', 46, C.navy, 'left'); } });
  numBox(1080, '330+ DAYS', 'A YEAR, THAT DEEP · AT LEAST', C.green, seg(t, 2.0, 2.3), 96);
  tracker('LEVEL', 4, 5, 1);
});
CUE('11', [[.3, 'pop', .6], [.7, 'hiss', .4], [1.6, 'ding', .6], [2.0, 'pop'], [2.4, 'tick', .4], [2.8, 'chime', .6]]);

// 12 "So the raft becomes a barge. One barge... the load of a hundred and twenty-five trucks."  (real)
SCENE3('12', 6.2, root => { const sea = riverSet(root, {ghats: false, trees: []}); const raft = put(loadedRaft(root, 0, 7), 0, 0, 7, root);
  const barge = put(barge3(), 0, 0, 7, root); sackPile3(barge.userData.hold, 1.5, 0, 0, 6, 4); const buoys = [];
  for (let k = 0; k < 14; k++) [[2.5, '#e2483d'], [12, '#1f9d55']].forEach(([z, c]) => buoys.push(put(buoy3(c), -40 + k * 7, 0, z, root)));
  const lo = kurtaLo(-8, 3.8, 0, ROT_X, barge); const road = road3(root, 400, 8, 0, -7, Math.PI / 2); const trucks = []; for (let k = 0; k < 40; k++) trucks.push(miniTruck(root, 40 - k * 9.5, -7, TRUCK_ART[k % 7]));
  return {sea, raft, barge, lo, trucks}; }, (t, r) => {
  driveSea(r.sea, t); const m = ease(seg(t, .3, 1.4));
  r.raft.scale.setScalar(Math.max(.001, 1 - m)); r.barge.scale.setScalar(Math.max(.001, back(seg(t, .6, 1.5))));
  const bx = Math.max(0, t - 1.6) * 2.0; r.barge.position.x = bx; r.lo.visible = t > 1.4; lo3dPose(r.lo, t > 1.6 ? 'cheer' : 'idle', t);
  r.trucks.forEach((k3, k) => { k3.visible = t > 2.6; k3.scale.setScalar(Math.max(.001, back(seg(t, 2.6 + k * .02, 2.8 + k * .02)))); });
  if (t < 2.6) camOrbit([0, 1.5, 7], 22, lerp(-.5, .2, ease(seg(t, 0, 2.6))), 7, 46, 0, t);
  else camMove(seg(t, 2.6, 4.4), [[bx + 10, 12, 30], [bx, 0, 3]], [[bx + 20, 46, 46], [bx - 25, 0, -2]], 46, 50);
  card(540, 330, 'A BARGE', 'the raft grew up', C.blue, back(seg(t, .5, .8)) * (1 - seg(t, 2.4, 2.6)));
  numBox(1060, '1 BARGE = 125 TRUCKS', '~2,000 TONNES ON ONE BOAT', C.green, seg(t, 3.0, 3.3), 64);
  tracker('LEVEL', 5, 5, 1);
});
CUE('12', [[.3, 'whoosh', .6], [.6, 'pop'], [1.4, 'ding', .7], [1.6, 'engine', .5], [2.6, 'whoosh', .5], [3.0, 'pop'], [3.2, 'honk', .4], [3.6, 'chime', .7]]);

// 13 "New Year's Eve, and Kolkata's pots are full of Varanasi rice."  (Pidge on the stall awning)
SCENE3('13', 4.0, root => { sky3('#1d2450', '#3b3f7a', false); ground3(root, '#6b5a4a'); cityBlock3(root, 0, -9, 5); wires3(root, -14, 14, 6.5, -6.5);
  const stalls = [-5, 0, 5].map((x, k) => { const g = group3(root, x, 0, -3); put(box3(3.6, 1.0, 1.6, '#a8754a', {outline: .02}), 0, .5, 0, g);
    put(box3(4.0, .15, 2.2, ['#e2483d', '#f2c14e', '#2fb39a'][k], {outline: .02}), 0, 2.6, 0, g); [-1.8, 1.8].forEach(a => put(cyl3(.05, .05, 2.6, '#7a5a3c'), a, 1.3, .9, g));
    const pot = put(brassPot3(1.8), -.6, 1.0, 0, g); put(riceSack3(), 1.0, 1.0, 0, g); return {g, pot}; });
  pidge3d(root, 1.3, 2.7, -3.2, 1.1);
  [-6, -2, 2, 6].forEach((x, k) => put(ball3(.18, MARIGOLD[k], {glow: MARIGOLD[k], gi: 1.4, shadow: false}), x, 3.4, -1.5, root));
  const lamp = new THREE.PointLight('#ffb070', 1.6, 18); lamp.position.set(0, 4, 2); root.add(lamp);
  const lo = kurtaLo(2.0, 0, .6, -.3, root); const conf = makeConfetti(root, 70, MARIGOLD); const steam = makePuffs(root, 6, '#f4f1ea'); return {lo, conf, steam}; }, (t, r) => {
  lo3dPose(r.lo, t > .8 ? 'bhangra' : 'idle', t); driveConfetti(r.conf, t, .9, [0, 6, -1], 9);
  drivePuffs(r.steam, t * .6, -.6, 1.9, -3, [0, .2], 1, .6);
  camMove(seg(t, 0, 4.0), [[2.5, 3.2, 11], [.5, 1.2, -2]], [[-1.5, 3.8, 13], [.5, 1.4, -2]], 46, 48);
  pill(540, 330, 'NEW YEAR\'S EVE · KOLKATA', C.orange, back(seg(t, .2, .5)));
  if (t > 1.0) pxfx(ctx, 'explosions/firework-burst', {x: 760, y: 620, scale: 4, t: t - 1.0});
});
CUE('13', [[.1, 'pop'], [.6, 'chime', .8], [.9, 'whoosh', .4], [1.2, 'crack', .3], [2.2, 'crack', .25]]);

// 14 payoff "Back home, the village is stacking the next mountain. Potatoes."  (either/or bubble, follow card, loop to 01)
SCENE3('14', 4.0, root => { const sea = riverSet(root); const pile = sackPile3(root, 0, .6, -6.2, 6, 5, '#a8754a');
  const lo = kurtaLo(2.6, .6, -3.3, -.4, root); const vs = VILLAGER.map((o, k) => { const v = put(lo3d(o), -3.4 + k * 1.6, .6, -3.6, root); v.rotation.y = Math.PI * .9; return v; });
  return {sea, pile, lo, vs}; }, (t, r) => {
  driveSea(r.sea, t); const S = r.pile.userData.sacks, n = S.length;
  S.forEach((s, k) => s.scale.setScalar(Math.max(.001, back(seg(t, k / n * 1.6, k / n * 1.6 + .2)))));
  r.vs.forEach((v, k) => lo3dPose(v, 'walk', t + k));
  lo3dPose(r.lo, t > 1.4 ? 'panic' : 'idle', t);
  camMove(seg(t, 0, 3.6), [[5.5, 5.5, 17], [0, 2.4, -5.5]], F1, 46, 44);
  pill(540, 330, 'NEXT UP: POTATOES', C.orange, back(seg(t, 1.5, 1.8)));
  qBubble(540, 640, 'BOAT OR TRUCK?', back(seg(t, 1.9, 2.2)) * (1 - seg(t, 3.3, 3.5)));
  followCard(t, 2.3, 39);
  loopCut(t, 4.0, '01', .2);
});
CUE('14', [[.1, 'pop', .5], [.4, 'tick', .3], [.8, 'tick', .3], [1.2, 'tick', .3], [1.5, 'pop'], [1.9, 'pop', .7], [2.3, 'pop', .8], [3.7, 'whoosh', .7]]);
