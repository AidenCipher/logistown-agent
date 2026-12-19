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
// EP041 (21 Dec 2026) - This mountain is one day of eggs, from one district. Namakkal eggs to a Kochi tea shop (format "3d", India + new EGG kit)
// Shape: strange-object-explained (not a build). Hook: Lo at the foot of a mountain of eggs -> goal: Lo's share to Amma's tea shop in Kochi, opens at six ->
// rolls them downhill (joke) -> OMELETTE -> one egg, one cup: 30-cell trays stacked to the lorry roof (real) -> midnight pothole, eggs can't touch (how it works) ->
// six a.m., egg roast + appam -> shareable claim: ~5 crore a day, more than 1 in 10 of India's eggs (real) -> either/or question, loop to 01.
// Lo in a kurta: floss at the top of the hill (03), panic at the omelette (04), robot dance on the lorry (05), bhangra at the tea shop (07). Pidge on the tea-shop roof (07). LEVEL n/4.
const AMMA = {outfit: 'kurta', suit: '#f4f1ea', pants: '#d9a441', hair: true, hairCol: '#2a1d17'};
function numBox(y, big, small, col, a, bs = 92) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(200, y - 110, 680, 200, 40); ctx.fill();
  txt(540, y + 5, big, bs, col); txt(540, y + 60, small, 28, C.muted); }); }
function noteBox(y, text, col, a, size = 44) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(150, y - 70, 780, 120, 36); ctx.fill(); txt(540, y + 12, text, size, col); }); }
function kurtaLo(x, y, z, ry = 0, root) { const lo = put(lo3d({outfit: 'kurta'}), x, y, z, root); lo.rotation.y = ry; return lo; }
function person(o, x, y, z, ry, root) { const p = put(lo3d(o), x, y, z, root); p.rotation.y = ry; return p; }
const shake = (t, t0, d = .35, a = .12) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
// Namakkal: warm morning, dusty ground, poultry sheds, neem trees, the egg mountain at (0, 0, -4)
function namakkal(root, o = {}) { sky3(o.top || '#ffc98a', o.bottom || '#fff3dc'); ground3(root, '#d2b48a');
  poultryShed3(root, -16, -16, 22, .25); poultryShed3(root, 15, -20, 22, -.3); poultryShed3(root, -2, -30, 26);
  [[-11, -6], [12, -7], [-20, 2], [21, 0], [6, -24]].forEach(([x, z], k) => neem3(root, x, z, 1.1 + (k % 2) * .3)); cloud3(root, -10, 18, -45, 1.6);
  return eggMountain3(root, 0, -4, 6, 7, .22); }
// Lo raising one egg in his right hand
function holdEgg(lo, s = 3.2) { return put(egg3('#f6ecd9', s), 0, -.8, .06, lo.userData.rig.armR); }

// 01 "This mountain is one day of eggs, from one district."  (frame 1: the strange object)
const F1 = [[2.6, 1.3, 11.5], [0, 4.0, -2]];
SCENE3('01', 3.6, root => { const m = namakkal(root); const lo = kurtaLo(1.7, 0, 3.6, -.25, root); const egg = holdEgg(lo); return {m, lo, egg}; }, (t, r) => {
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.z = 2.5; r.lo.userData.rig.head.rotation.x = -.25;
  camMove(seg(t, 0, 3.6), F1, [[3.6, 2.4, 14.5], [0, 4.4, -2.5]], 46, 48);
  card(540, 330, 'ONE DAY OF EGGS', 'from one district', C.orange, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 4, 1);
  pill(540, 1180, 'NAMAKKAL, TAMIL NADU', C.green, back(seg(t, 1.6, 1.9)));
});
CUE('01', [[0, 'whoosh', .8], [.1, 'pop'], [1.6, 'pop', .6]]);

// 02 "Lo's share goes to Amma's tea shop in Kochi. She opens at six."
SCENE3('02', 4.6, root => { envIndia(root, 'highway'); sign3(root, 'KOCHI  →', 6, -6, 0); palm3(root, 14, -9, 1.2);
  const lo = kurtaLo(-6, 0, 2.2, Math.PI / 2, root); const st = put(trayStack3(6), 0, .9, .32, lo.userData.rig.torso); st.scale.setScalar(1.6);
  const tr = put(indiaTruck3({tarp: false}), 4, 0, 1.2, root); tr.rotation.y = 0; return {lo, st, tr}; }, (t, r) => {
  const w = Math.min(t, 3.0); r.lo.position.x = -6 + w * 1.6; lo3dPose(r.lo, t < 3.0 ? 'walk' : 'idle', t);
  r.lo.userData.rig.armL.rotation.x = r.lo.userData.rig.armR.rotation.x = -1.3;
  cam([lerp(-6, 0, ease(seg(t, 0, 4.6))), 2.4, 14], [lerp(-3, 1.5, ease(seg(t, 0, 4.6))), 1.4, 0], 44, 0, t);
  pill(540, 330, "AMMA'S TEA SHOP · KOCHI", C.blue, back(seg(t, .3, .6)));
  numBox(1080, 'OPENS 6 AM', 'BREAKFAST CAN\'T WAIT', C.red, seg(t, 2.6, 2.9), 96);
  tracker('LEVEL', 1, 4, 1);
});
CUE('02', [[.3, 'pop', .6], [1.0, 'honk', .35], [2.6, 'pop'], [2.9, 'tick', .4], [3.3, 'tick', .4]]);

// 03 "So he rolls his eggs downhill, toward Kerala."  (joke; Lo flosses at the top)
const SLOPE = .32;
const slopeY = z => 7 - (z + 12) * SLOPE;   // hill surface height at z (top at z=-12)
SCENE3('03', 3.2, root => { sky3('#9fd8ff', '#fff3dc'); ground3(root, '#9fc46a');
  const hill = put(box3(16, 1, 26, '#b9c97a', {shadow: false}), 0, 0, 0, root); hill.rotation.x = Math.atan(SLOPE); hill.position.set(0, slopeY(1) - .5 / Math.cos(Math.atan(SLOPE)), 1);
  [[-9, -6], [9, -2], [-10, 6], [10, 9]].forEach(([x, z]) => { const n = neem3(root, x, z, 1); n.position.y = slopeY(z) - .2; });
  sign3(root, 'KERALA  ↓', 4.5, 12, 0, '#1f7a4a').position.y = slopeY(12) - .3;
  const eggs = []; for (let k = 0; k < 26; k++) { const e = put(egg3(['#f6ecd9', '#f1dcc0', '#fbf5ea'][k % 3], 4.2), 0, 0, 0, root); eggs.push(e); }
  const lo = kurtaLo(0, slopeY(-11.5), -11.5, 0, root); return {eggs, lo}; }, (t, r) => {
  r.eggs.forEach((e, k) => { const d = Math.max(0, (t - .2 - (k % 9) * .08) * (2.2 + rand(k) * 1.2)); const z = -10.5 + (k % 5) * .4 + d * d * .4; const x = ((k % 7) - 3) * .9 + Math.sin(k) * .4;
    e.position.set(x, slopeY(z) + .27, z); e.rotation.set(d * 3, 0, d * 2.2 + k); e.visible = z < 14; });
  lo3dPose(r.lo, t > .5 ? 'dance_floss' : 'push', t);
  camMove(seg(t, 0, 3.2), [[15, 10, -14], [0, 6, -9]], [[17, 6, 6], [0, 2, 3]], 46, 48);
  pill(540, 330, 'PLAN A: GRAVITY', C.orange, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 4, 1);
});
CUE('03', [[.1, 'pop', .6], [.3, 'whoosh', .7], [1.0, 'boing', .3], [1.6, 'boing', .3], [2.2, 'boing', .3]]);

// 04 "Omelette."  (crash zoom + shake, the joke lands)
SCENE3('04', 1.6, root => { sky3('#9fd8ff', '#fff3dc'); ground3(root, '#9fc46a'); const om = omelette3(root, 0, 0, 4.5);
  const shells = []; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; const s = put(mesh(new THREE.SphereGeometry(.22, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#f6ecd9', {outline: .05}), Math.cos(a) * (4.8 + rand(k) * 1.4), .02, Math.sin(a) * (4.8 + rand(k) * 1.4), root); s.rotation.set(rand(k + 3) * 2.5, k, rand(k + 5)); shells.push(s); }
  const lo = kurtaLo(1.8, 0, 5.0, -.2, root); return {om, lo}; }, (t, r) => {
  r.om.scale.setScalar(Math.max(.001, back(seg(t, 0, .35))));
  lo3dPose(r.lo, t > .3 ? 'panic' : 'idle', t);
  camMove(seg(t, 0, .45), [[0, 30, 6], [0, 0, 0]], [[2.5, 6, 13], [.8, .6, 2.5]], 46, 46, shake(t, .1, .5, .25), t);
  if (t > .1) pxfx(ctx, 'explosions/cartoon-pow', {x: 540, y: 760, scale: 4, t: t - .1});
  noteBox(1160, "WORLD'S BIGGEST OMELETTE", C.red, seg(t, .5, .7), 44);
  tracker('LEVEL', 2, 4, 1); cross(980, 70, back(seg(t, .4, .7)));
});
CUE('04', [[.05, 'crack', .9], [.1, 'thud', .9], [.5, 'pop', .6]]);

// 05 "So every egg gets its own cup: trays of thirty, stacked to the lorry roof."  (real: 30-cell paper trays; Lo robot-dances on the load)
SCENE3('05', 5.4, root => { envIndia(root, 'highway'); const tr = put(indiaTruck3({tarp: false}), 0, 0, 0, root);
  const load = trayLoad3(tr, -1.6, 2.2, 0, 20, 7, 2); const crate = put(box3(.8, .9, .8, '#9b6a3e', {outline: .02}), -7.4, .45, 2.6, root);
  const tray = put(eggTray3({eggs: 30}), -7.4, .9, 2.6, root); const lo = kurtaLo(-1.0, 3.5, 0, .6, tr); return {tr, load, tray, lo}; }, (t, r) => {
  r.tray.userData.eggs.forEach((e, k) => { const s = back(seg(t, .15 + k * .045, .3 + k * .045)); e.visible = s > 0; e.scale.set(.42 * s, .42 * 1.28 * s, .42 * s); });
  const S = r.load.userData.stacks, n = S.length; S.forEach((s, k) => s.scale.setScalar(Math.max(.001, back(seg(t, 2.2 + k / n * 1.6, 2.35 + k / n * 1.6)))));
  r.lo.visible = t > 3.6; lo3dPose(r.lo, 'dance_robot', t);
  if (t < 1.9) cam([-7.4, 1.55, 3.15], [-7.4, .9, 2.6], 40, 0, t);
  else camMove(seg(t, 1.9, 4.2), [[-8.5, 2.6, 5], [-7, 1, 2]], [[-9, 9, 11], [-1, 2.4, 0]], 44, 46);
  if (t < 1.9) numBox(1070, `${countTo(1, 30, seg(t, .15, 1.5))} EGGS`, 'ONE TRAY · ONE EGG PER CUP', C.orange, seg(t, .1, .3), 96);
  else pill(540, 330, 'STACKED TO THE ROOF', C.green, back(seg(t, 2.2, 2.5)));
  tracker('LEVEL', 3, 4, 1);
});
CUE('05', [[.15, 'pop', .4], [.5, 'tick', .25], [.8, 'tick', .25], [1.1, 'tick', .25], [1.5, 'ding', .6], [1.9, 'whoosh', .6], [2.2, 'pop', .5], [2.8, 'pop', .5], [3.4, 'pop', .5], [3.8, 'chime', .5]]);

// 06 "Midnight. A pothole. But no egg can touch its neighbour."  (night tracking shot, bump, then a close-up inside the load)
SCENE3('06', 4.0, root => { sky3('#121a3a', '#2b3166', false); ground3(root, '#3b4a3a'); road3(root, 400, 9, 0, 0, Math.PI / 2);
  for (let k = -12; k < 13; k++) put(box3(1.6, .02, .2, '#f2e9c8', {shadow: false}), k * 4, .02, 0, root);
  const moon = put(ball3(2.2, '#fff6d0', {glow: '#fff6d0', gi: 1.2, shadow: false}), -30, 30, -80, root);
  const lamp = new THREE.PointLight('#cfd8ff', 1.2, 60); lamp.position.set(0, 14, 10); root.add(lamp);
  const ph = pothole3(root, 2, 2.4, .9); const tr = put(indiaTruck3({tarp: '#3d6ea8'}), -14, 0, 1.2, root);
  [-1, 1].forEach(sd => put(ball3(.5, '#fff6c8', {glow: '#fff6c8', gi: 1.4, shadow: false}), 4.6, 1.35, sd * .9, tr));
  // inside-the-load insert set, far from the road
  const ins = group3(root, 200, 0, 0); put(box3(3, .1, 3, '#4a3a2c'), 0, -.05, 0, ins); const il = new THREE.PointLight('#ffd9a0', .7, 6); il.position.set(.4, 1.2, .6); ins.add(il);
  const tray = put(eggTray3(), 0, 0, 0, ins); put(stackBox3(2), .34, 0, 0, ins); put(stackBox3(2), -.34, 0, 0, ins);
  return {tr, tray, ins}; }, (t, r) => {
  const x = -14 + t * 9; r.tr.position.x = x; const hit = seg(t, 1.15, 1.6); const bump = Math.sin(hit * Math.PI) * .35;
  r.tr.position.y = bump; r.tr.rotation.z = Math.sin(hit * Math.PI * 2) * .05; r.tr.userData.wheels.forEach(w => w.userData.spin.rotation.z = -t * 18);
  if (t < 2.1) cam([x + 3, 3.2, 17], [x + 1.5, 1.4, 1], 42, shake(t, 1.2, .4, .2), t);
  else { const j = Math.max(0, 1 - (t - 2.1) / .9); r.tray.userData.eggs.forEach((e, k) => { e.position.y = .052 + Math.abs(Math.sin(t * 30 + k)) * .012 * j; e.rotation.z = Math.sin(t * 25 + k * 1.7) * .25 * j; });
    camOrbit([200, .05, 0], lerp(.85, .7, ease(seg(t, 2.1, 4))), lerp(.4, .1, seg(t, 2.1, 4)), .45, 40, 0, t); }
  if (t < 1.0) pill(540, 330, 'MIDNIGHT', C.navy, back(seg(t, .05, .3)));
  if (t > 1.1 && t < 2.1) speech(540, 520, 'BUMP.', back(seg(t, 1.2, 1.4)), C.white);
  if (t > 2.1) noteBox(1160, 'EACH EGG IN ITS OWN CUP', C.green, seg(t, 2.4, 2.7), 46);
  tracker('LEVEL', 3, 4, 1);
});
CUE('06', [[.05, 'pop', .5], [.1, 'engine', .5], [1.2, 'thud', .9], [1.25, 'boing', .4], [2.1, 'whoosh', .5], [2.4, 'pop'], [2.7, 'tick', .3]]);

// 07 "Six a.m. Egg roast and appam, hot."  (Kochi tea shop at dawn; Pidge on the roof; Lo bhangra)
SCENE3('07', 3.2, root => { sky3('#ffb27a', '#ffe9c8'); ground3(root, '#c9a77a'); road3(root, 300, 8, 0, 6, Math.PI / 2);
  [[-7, -3], [7, -4], [-12, 2], [12, 1], [0, -9]].forEach(([x, z], k) => palm3(root, x, z, 1.2 + (k % 2) * .2));
  const sh = teaShop3(root, 0, 0); pidge3d(sh, 1.5, 3.15, .6, 1.3);
  const amma = person(AMMA, -.6, 0, -.2, 0, sh); const plate = put(appamPlate3(1.6), -.4, 1.08, .9, sh);
  const lo = kurtaLo(2.3, 0, 2.8, -.4, root); const conf = makeConfetti(root, 60, MARIGOLD); return {amma, lo, plate, conf}; }, (t, r) => {
  lo3dPose(r.amma, t > .6 && t < 1.6 ? 'point' : 'idle', t); lo3dPose(r.lo, t > 1.2 ? 'bhangra' : 'idle', t); driveConfetti(r.conf, t, 1.2, [0, 6, 1.5], 7);
  camOrbit([.6, 1.6, 1.2], 9, lerp(.45, -.25, ease(seg(t, 0, 3.2))), 1.6, 42, 0, t);
  const [px, py] = toScreen(-.4, 1.25, .9); withAlpha(seg(t, .3, .6), () => wavyLines(px, py - 20, t, '#ffffff', 3));
  pill(540, 330, 'KOCHI · 6:00 AM', C.orange, back(seg(t, .05, .35)));
  noteBox(1160, 'EGG ROAST + APPAM, HOT', C.green, seg(t, .9, 1.2), 46);
  tracker('LEVEL', 4, 4, 1); tick(980, 70, back(seg(t, 1.1, 1.4)));
});
CUE('07', [[.05, 'pop'], [.3, 'hiss', .4], [.9, 'pop', .6], [1.1, 'ding', .7], [1.2, 'chime', .6]]);

// 08 "Namakkal lays about five crore eggs a day... more than one in ten of India's."  (real: ~5 crore/day; India 149.11 bn eggs in 2024-25 -> ~12%)
SCENE3('08', 5.4, root => { const m = namakkal(root, {top: '#9fd8ff', bottom: '#fff3dc'}); road3(root, 300, 8, 0, 9, Math.PI / 2);
  const trucks = [0, 1, 2].map(k => { const tr = put(indiaTruck3({tarp: ['#1f9d55', '#3d6ea8', '#e2483d'][k]}), 0, 0, 9 + (k % 2 ? 2 : -2), root); return tr; }); return {trucks}; }, (t, r) => {
  r.trucks.forEach((tr, k) => { tr.position.x = -30 + k * 14 + t * 6; tr.userData.wheels.forEach(w => w.userData.spin.rotation.z = -t * 12); });
  camMove(seg(t, 0, 5.4), [[6, 3, 18], [0, 4, -3]], [[0, 34, 16], [0, 2, -2]], 46, 46);
  numBox(1070, `${countTo(1, 5, seg(t, .3, 1.6))} CRORE`, 'EGGS A DAY · NAMAKKAL', C.orange, seg(t, .2, .5) * (1 - seg(t, 2.6, 2.8)), 104);
  // one in ten: a row of ten eggs, one highlighted
  const a = seg(t, 2.8, 3.1); withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(130, 930, 820, 290, 40); ctx.fill();
    for (let k = 0; k < 10; k++) { const x = 205 + k * 74, y = 1035, hi = k === 0; at(x, y, hi ? 1 + .15 * back(seg(t, 3.3, 3.6)) : 1, () => {
      ctx.fillStyle = hi ? C.orange : '#e6dccb'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 34, 0, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); }); }
    txt(540, 1140, 'MORE THAN 1 IN 10', 62, C.orange); txt(540, 1190, "OF INDIA'S EGGS", 30, C.muted); });
  tracker('LEVEL', 4, 4, 1);
});
CUE('08', [[.2, 'pop'], [.6, 'tick', .3], [1.0, 'tick', .3], [1.4, 'tick', .3], [1.6, 'ding', .6], [2.8, 'pop'], [3.3, 'chime', .7]]);

// 09 payoff "Was yours one of them? Yes, or no way?"  (either/or bubble, follow card, loop to 01)
SCENE3('09', 3.4, root => { const m = namakkal(root); const lo = kurtaLo(1.7, 0, 3.6, -.25, root); holdEgg(lo); return {lo}; }, (t, r) => {
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.z = lerp(.9, 2.5, ease(seg(t, 2.2, 3.0))); r.lo.userData.rig.armR.rotation.x = lerp(-1.3, 0, ease(seg(t, 2.2, 3.0)));
  r.lo.userData.rig.head.rotation.x = lerp(0, -.25, seg(t, 2.2, 3.0));
  camMove(seg(t, 0, 3.0), [[3.4, 1.9, 8.5], [1.6, 2.2, 2]], F1, 42, 46);
  qBubble(540, 640, 'YES OR NO WAY?', back(seg(t, .3, .6)) * (1 - seg(t, 2.2, 2.4)));
  followCard(t, .9, 41);
  loopCut(t, 3.4, '01', .2);
});
CUE('09', [[.3, 'pop', .8], [.9, 'pop', .8], [3.15, 'whoosh', .7]]);
