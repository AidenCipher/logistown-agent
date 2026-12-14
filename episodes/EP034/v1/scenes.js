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
// EP034 - How to build a plane that lands in Delhi fog, starting from a kite (format "3d", India + new airport kit in lib3d.js)
// kite + parcel in Delhi winter fog -> string snaps, build a plane -> fog hides the runway -> joke city-sized fan (the cows fly)
// -> real: two radio guides (localiser left/right, glide path up/down) -> CAT IIIB: land with ~50 m visibility -> runway, plane and pilot all certified -> payoff.
// Bizarre beats: Lo flosses at the giant fan (04), cows blown away (04), robot dance by the antenna (05), spins on the plane roof while landing (06),
// bhangra on the wing with the kite stuck on the tail (08). Pidge on an approach-light bar (shot 06). LEVEL n/6 tracker.
const KITE_AT = t => [4.2 + Math.sin(t * 1.3) * .5, 8.6 + Math.sin(t * 2.1) * .35, -2];
function fieldSet(root, fogFar = 90) {
  sky3('#c9d0d6', '#e8ebee'); fog3(18, fogFar); ground3(root, '#b3b98a');
  [[-9, -10], [11, -13], [-18, -5], [17, -6], [3, -22]].forEach(([x, z], k) => neem3(root, x, z, 1.1 + (k % 2) * .3));
  hut3(root, -6, -15, 1.2); sign3(root, 'DELHI', 9, -4, -.3);
}

// 01 "Step one: a kite, a parcel, and a foggy Delhi winter!"
SCENE3('01', 4.0, root => {
  fieldSet(root);
  const lo = put(lo3d({outfit: 'kurta'}), 0, 0, 0, root); lo.rotation.y = .5;
  const kite = put(kite3(), 0, 0, 0, root); const str = line3(root, '#f4f1ea'); const str2 = line3(root);
  const box = put(parcel3(.7), 0, 0, 0, root);
  return {lo, kite, str, str2, box};
}, (t, r) => {
  const K = KITE_AT(t); r.kite.position.set(...K); r.kite.rotation.z = Math.sin(t * 1.7) * .25; r.kite.userData.tail.rotation.z = Math.sin(t * 3) * .3;
  r.box.position.set(K[0], K[1] - 3.4, K[2]); r.box.rotation.y = t * .6;
  aimLine(r.str, [.35, 1.55, .2], [K[0], K[1] - 1.1, K[2]]); aimLine(r.str2, [K[0], K[1] - 1.1, K[2]], [K[0], K[1] - 2.85, K[2]]);
  lo3dPose(r.lo, t < 2.4 ? 'point' : 'cheer', t);
  camMove(seg(t, 0, 4.0), [[-3.5, .9, 10], [1.8, 4.6, -1]], [[-5, 1.4, 12.5], [2.0, 4.8, -1]], 52, 50);
  card(540, 330, 'BUILD A PLANE', 'Delhi style, from a kite', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 6, 1);
  speech(330, 980, 'BRRR!', back(seg(t, 2.6, 2.85)) * (1 - seg(t, 3.6, 3.8)), C.yellow);
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.9, 'tick', .3], [1.7, 'tick', .3], [2.6, 'boing', .4], [3.3, 'tick', .3]]);

// 02 "The string snaps! So, add wings and an engine: a plane!"
SCENE3('02', 4.2, root => {
  fieldSet(root);
  const lo = put(lo3d({outfit: 'kurta'}), 0, 0, 0, root); lo.rotation.y = .5;
  const kite = put(kite3(), 0, 0, 0, root); const str = line3(root, '#f4f1ea'); const str2 = line3(root);
  const box = put(parcel3(.7), 0, 0, 0, root);
  const plane = put(cargoPlane3(), -1, 0, -9, root);
  return {lo, kite, str, str2, box, plane};
}, (t, r) => {
  const sn = .8, K0 = KITE_AT(sn), K = t < sn ? KITE_AT(t) : [K0[0] - (t - sn) * 4, K0[1] + (t - sn) * 5, K0[2] - (t - sn) * 3];
  r.kite.position.set(...K); r.kite.rotation.z = t < sn ? Math.sin(t * 1.7) * .25 : (t - sn) * 4;
  const fall = easeIn(seg(t, sn, sn + .6)); const bx = lerp(K0[0], 2.2, fall), by = lerp(K0[1] - 3.4, 0, fall);
  r.box.position.set(t < sn ? K[0] : bx, t < sn ? K[1] - 3.4 : by, K0[2] + fall * 3); r.box.rotation.z = fall * 2;
  r.str.visible = r.str2.visible = t < sn;
  if (t < sn) { aimLine(r.str, [.35, 1.55, .2], [K[0], K[1] - 1.1, K[2]]); aimLine(r.str2, [K[0], K[1] - 1.1, K[2]], [K[0], K[1] - 2.85, K[2]]); }
  else { r.str2.visible = false; }
  const pop = back(seg(t, 2.0, 2.5)); r.plane.scale.setScalar(Math.max(.001, pop)); r.plane.visible = pop > 0;
  r.plane.userData.fans.forEach(f => f.rotation.x = t * 20);
  lo3dPose(r.lo, t > sn && t < 2.0 ? 'panic' : t >= 2.6 ? 'cheer' : 'point', t);
  camMove(seg(t, 0, 4.2), [[9, 3, 13], [1, 3.6, -3]], [[-6, 5, 23], [0, 2.6, -6]], 48, 46, shakeAt(t, sn + .6, .35, .2), t);
  speech(330, 980, 'SNAP!', back(seg(t, .8, 1.0)) * (1 - seg(t, 1.8, 1.95)), C.yellow);
  card(540, 330, 'ADD WINGS + ENGINES', 'now it’s a plane', C.blue, back(seg(t, 2.0, 2.3)));
  tracker('LEVEL', 2, 6, 1);
  tick(860, 820, back(seg(t, 2.9, 3.2)));
});
CUE('02', [[.8, 'crack', .8], [.9, 'boing', .4], [1.4, 'thud', .7], [2.0, 'pop'], [2.1, 'engine', .6], [2.9, 'ding', .7]]);

// 03 "But the fog is so thick... where's the runway?"
SCENE3('03', 3.6, root => {
  envAirport(root, 'fog');
  const plane = put(cargoPlane3(), 0, 0, 0, root); const lo = put(lo3d({outfit: 'kurta'}), 1, plane.userData.top, 0, plane);
  return {plane, lo};
}, (t, r) => {
  const px = -120 + t * 18, py = 26 + Math.sin(t * 1.4) * .6; r.plane.position.set(px, py, 0); r.plane.rotation.x = Math.sin(t * 2) * .06;
  r.plane.userData.fans.forEach(f => f.rotation.x = t * 25); r.plane.userData.gear.scale.y = .001; r.plane.userData.gear.visible = false;
  fog3(1.5, lerp(60, 42, seg(t, 0, 2)), '#dde2e6');
  lo3dPose(r.lo, t > 1.2 ? 'panic' : 'idle', t); r.lo.rotation.y = t > 1.2 ? Math.sin(t * 3) * 1.2 : .6;
  camMove(seg(t, 0, 3.6), [[px - 24, py + 6, 20], [px + 1, py + 5, 0]], [[px - 20, py + 7, 24], [px + 2, py + 3, 0]], 44, 48);
  card(540, 330, 'PROBLEM: FOG', 'the runway just vanished', C.purple, back(seg(t, .2, .5)));
  tracker('LEVEL', 2, 6, 1);
  speech(560, 700, 'RUNWAY?!', back(seg(t, 1.9, 2.1)) * (1 - seg(t, 3.2, 3.4)), C.yellow);
  cross(540, 980, back(seg(t, 2.4, 2.7)));
});
CUE('03', [[.0, 'engine', .6], [.2, 'pop'], [1.2, 'hiss', .5], [1.9, 'boing', .5], [2.4, 'crack', .5]]);

// 04 "Easy fix: a fan the size of a city! Oops — there go the cows."  (joke step)
SCENE3('04', 4.4, root => {
  envAirport(root, 'fog');
  const fan = giantFan3(root, -70, 0, 2);
  const lo = put(lo3d({outfit: 'kurta'}), -54, 0, 14, root); lo.rotation.y = .9; lo.scale.setScalar(2.4);
  const cows = [0, 1, 2].map(k => { const c = put(bull3({color: k === 1 ? '#c9a27a' : '#f4f1ea'}), -46 + k * 4, 0, -4 + k * 4, root); c.scale.setScalar(2.2); c.userData.k = k; return c; });
  return {fan, lo, cows};
}, (t, r) => {
  const rise = back(seg(t, .3, 1.1)); r.fan.scale.set(2, Math.max(.001, 2 * rise), 2);
  const spin = seg(t, 1.2, 2.0); r.fan.userData.blades.rotation.x = (t - 1.2) * (t > 1.2 ? 14 * spin : 0);
  fog3(1.5, lerp(95, 300, easeIn(seg(t, 1.5, 2.6))), '#dde2e6');
  r.cows.forEach(c => { const k = c.userData.k, tau = Math.max(0, t - 2.6 - k * .15);
    c.position.set(-46 + k * 4 + tau * tau * 22, tau * 9 + tau * tau * 3, -4 + k * 4 + tau * (k - 1) * 2); c.rotation.set(tau * 3, tau * 2, tau * (2 + k)); bullWalk(c, t, tau > 0 ? 18 : 4); });
  lo3dPose(r.lo, t < 1.2 ? 'point' : 'dance_floss', t);
  camOrbit([-56, 11, 2], 66, lerp(.75, 1.05, ease(seg(t, 0, 4.4))), 2, 50, shakeAt(t, 1.2, .6, .25), t);
  card(540, 330, 'BUILD A GIANT FAN', 'the size of a city', C.orange, back(seg(t, .4, .7)));
  tracker('LEVEL', 3, 6, 1);
  speech(760, 760, 'MOO!', back(seg(t, 2.8, 3.0)) * (1 - seg(t, 3.9, 4.1)), C.yellow);
});
CUE('04', [[.3, 'whoosh', .8], [.5, 'thud', .7], [1.2, 'engine', .7], [1.6, 'whoosh', 1], [2.6, 'boing', .6], [2.8, 'pop'], [3.1, 'boing', .5]]);

// 05 "Real fix: radio beams from the runway. Left or right? Up or down?"
SCENE3('05', 4.6, root => {
  envAirport(root, 'fog'); const B = ilsBeams3(root, -30, 90, .16);
  const plane = put(cargoPlane3(), 0, 0, 0, root);
  const lo = put(lo3d({outfit: 'kurta'}), -24, 0, 11, root); lo.rotation.y = -.6;
  return {B, plane, lo};
}, (t, r) => {
  fog3(10, 120, '#dde2e6');
  const lp = back(seg(t, .5, 1.0)), gp = back(seg(t, 1.9, 2.4));
  r.B.userData.loc.scale.set(1, Math.max(.001, lp), 1); r.B.userData.loc.visible = lp > 0;
  r.B.userData.gp.scale.set(Math.max(.001, gp), 1, 1); r.B.userData.gp.visible = gp > 0;
  const px = lerp(-110, -48, ease(seg(t, .2, 4.6))); r.plane.position.set(px, gpY(r.B, px) - .2, 0); r.plane.rotation.z = -.07;
  r.plane.userData.fans.forEach(f => f.rotation.x = t * 25);
  lo3dPose(r.lo, 'dance_robot', t);
  camMove(seg(t, 0, 4.6), [[-40, 60, 42], [-55, 4, 0]], [[-96, 16, 38], [-56, 8, 0]], 44, 46);
  card(540, 330, 'ADD RADIO BEAMS', 'sent from the runway', C.green, back(seg(t, .1, .4)));
  tracker('LEVEL', 4, 6, 1);
  pill(540, 900, '← LEFT OR RIGHT? →', C.green, back(seg(t, 1.0, 1.3)));
  pill(540, 1010, '↑ UP OR DOWN? ↓', C.orange, back(seg(t, 2.4, 2.7)));
});
CUE('05', [[.1, 'pop'], [.5, 'hiss', .5], [1.0, 'pop'], [1.9, 'hiss', .5], [2.4, 'pop'], [3.0, 'engine', .5], [4.2, 'ding', .6]]);

// 06 "The best runways let planes land seeing just fifty metres ahead!"  (Pidge on an approach-light bar)
SCENE3('06', 4.4, root => {
  const rw = envAirport(root, 'fog'); pidge3d(rw.userData.approach[1], 0, .78, 1.2, 3);
  const plane = put(cargoPlane3(), 0, 0, 0, root); const lo = put(lo3d({outfit: 'kurta'}), -2, plane.userData.top, 0, plane);
  return {plane, lo};
}, (t, r) => {
  fog3(1, 50, '#dde2e6');
  const td = 2.3, px = t < td ? lerp(-74, -30, t / td) : -30 + (t - td) * 16 * (1 - seg(t, td, 4.4) * .5);
  const py = t < td ? lerp(7, 0, easeOut(t / td)) : 0; r.plane.position.set(px, py, 0); r.plane.rotation.z = t < td ? -.05 * (1 - t / td) + .04 * seg(t, 1.6, td) : 0;
  r.plane.userData.fans.forEach(f => f.rotation.x = t * 25);
  lo3dPose(r.lo, 'dance_spin', t);
  camMove(seg(t, 0, 4.4), [[px - 18, py + 5, 10], [px + 10, py + 3.5, 0]], [[px - 20, py + 4, 12], [px + 8, py + 4, 0]], 50, 50, shakeAt(t, td, .35, .3), t);
  card(540, 330, 'CAT III B RUNWAY', 'the top level of fog landing', C.navy, back(seg(t, .2, .5)));
  tracker('LEVEL', 5, 6, 1);
  withAlpha(seg(t, 1.0, 1.3), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(620, 1070, 380, 180, 40); ctx.fill();
    const d = countTo(400, 50, easeOut(seg(t, 1.0, 2.2))); txt(810, 1165, `${d} M`, 80, d <= 50 ? C.green : C.ink); txt(810, 1215, 'VISIBILITY', 28, C.muted); });
  tick(990, 1070, back(seg(t, td + .1, td + .4)));
});
CUE('06', [[.1, 'engine', .6], [.2, 'pop'], [1.0, 'tick', .3], [1.4, 'tick', .3], [1.8, 'tick', .3], [2.3, 'thud', .9], [2.45, 'ding', .7]]);

// 07 "But only if the runway, the plane, and the pilot are all certified!"
SCENE3('07', 4.2, root => {
  envAirport(root, 'fog');
  const plane = put(cargoPlane3(), 6, 0, 0, root);
  const lo = put(lo3d({outfit: 'kurta'}), 16, 0, 3.5, root); lo.rotation.y = -1.0;
  return {plane, lo};
}, (t, r) => {
  fog3(14, 110, '#dde2e6');
  lo3dPose(r.lo, t > 3.2 ? 'cheer' : 'point', t);
  camOrbit([8, 2.5, 0], 26, lerp(.9, .25, ease(seg(t, 0, 4.2))), 6, 44);
  card(540, 330, 'CERTIFY ALL THREE', 'or the flight waits', C.purple, back(seg(t, .1, .4)));
  tracker('LEVEL', 6, 6, 1);
  const rows = [['RUNWAY', 1.0], ['PLANE', 1.7], ['PILOT', 2.4]];
  withAlpha(seg(t, .6, .9), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(250, 860, 580, 360, 40); ctx.fill(); });
  rows.forEach(([lab, t0], k) => { const y = 935 + k * 105; withAlpha(seg(t, .6, .9), () => txt(330, y + 16, lab, 52, C.ink, 'left')); tick(740, y, back(seg(t, t0, t0 + .3))); });
});
CUE('07', [[.1, 'pop'], [.6, 'whoosh', .4], [1.0, 'ding', .6], [1.7, 'ding', .6], [2.4, 'ding', .6], [3.2, 'chime', .6]]);

// 08 payoff "You built a fog-proof plane... now, where's that kite?"
SCENE3('08', 4.0, root => {
  envAirport(root, 'clear'); sky3('#ffb877', '#ffe3c2');
  const plane = put(cargoPlane3(), 0, 0, 0, root); const ft = plane.userData.finTop;
  const kite = put(kite3(), ft[0] + .4, ft[1] - .6, .3, plane); kite.rotation.z = .5;
  const lo = put(lo3d({outfit: 'kurta'}), -.5, 2.0, 4.2, plane);
  const box = put(parcel3(.9), 4, 0, 4, root);
  const conf = makeConfetti(root, 90, MARIGOLD);
  return {plane, kite, lo, box, conf};
}, (t, r) => {
  const N = 4.0; fog3(30, 220, '#ffe3c2');
  lo3dPose(r.lo, 'bhangra', t); r.kite.userData.tail.rotation.z = Math.sin(t * 4) * .4;
  driveConfetti(r.conf, t, .2, [-2, 12, 2], 16);
  camMove(seg(t, 0, N), [[14, 6, 24], [-1, 3, 1]], [[-4, 6.5, 9], [-9.4, 5.0, 0]], 48, 40);
  card(540, 330, 'YOU BUILT IT!', 'a fog-proof plane, from a kite', C.green, back(seg(t, .2, .5)) * (1 - seg(t, 3.5, 3.7)));
  qBubble(540, 640, 'PLANE OR TRAIN?', back(seg(t, 1.3, 1.6)) * (1 - seg(t, 2.6, 2.8)) * .7);
  followCard(t, 2.0, 34);
  loopCut(t, N, '01', .2);
});
CUE('08', [[.2, 'chime', .7], [.3, 'pop'], [1.3, 'pop'], [2.0, 'pop', .8], [2.6, 'boing', .5], [3.6, 'whoosh', .7]]);
