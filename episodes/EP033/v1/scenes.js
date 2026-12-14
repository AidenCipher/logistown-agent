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
// EP033 - How to build an Indian port, starting from a fishing boat (format "3d", India + new port kit in lib3d.js)
// Kerala fishing jetty + tiny boat + giant box -> breakwater -> joke sea monster -> sneeze, then quay cranes -> deep water (~20 m)
// -> build next to the east-west shipping lane (~10 nautical miles) -> swap boxes between ships at home (75% used to be swapped abroad) -> payoff.
// Bizarre beats: Lo flosses while taming the sea monster (03), the monster sneezes the boxes into the sky (04), Lo robot-dances on the jetty (04),
// spins on a ship turning in from the lane (06), bhangra on the giant box on the tiny boat (08). Pidge on the crane boom tip (shot 04). LEVEL n/6 tracker.
const ROT_X = Math.PI / 2;
const _v = new THREE.Vector3();
function toScreen(x, y, z) { CAM.updateMatrixWorld(); _v.set(x, y, z).project(CAM); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; }
function boatWithBox(root, x, z, col = '#4f8fd9') { const b = put(fishBoat3(), x, 0, z, root); const c = put(container3(col, 5), 0, .62, 0, b.userData.body); c.scale.set(1, .8, .8); b.userData.box = c; return b; }
function bob(b, t, k = 0) { b.position.y = Math.sin(t * 2.4 + k) * .06; b.userData.body.rotation.x = Math.sin(t * 2.1 + k) * .05; }

// 01 "Step one: a fishing jetty, a tiny boat, and one giant box!"
SCENE3('01', 4.2, root => {
  const sea = envPort(root, 'village'); jetty3(root, 0, -3, 9);
  const boat = boatWithBox(root, 2.6, 5); const lo = put(lo3d({outfit: 'kurta'}), 0, 1.2, 7.4, root);
  return {sea, boat, lo};
}, (t, r) => {
  driveSea(r.sea, t); bob(r.boat, t);
  lo3dPose(r.lo, t < 2.2 ? 'cheer' : 'point', t); r.lo.rotation.y = t < 2.2 ? 0 : .9;
  camMove(seg(t, 0, 4.2), [[8, 2.6, 21], [1.0, 1.9, 5]], [[11.5, 4.4, 26], [1.2, 2.0, 5]], 40, 42);
  card(540, 330, 'BUILD A PORT', 'Kerala style, from a fishing boat', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 6, 1);
  speech(760, 760, 'BIG BOX!', back(seg(t, 2.5, 2.8)) * (1 - seg(t, 3.6, 3.8)), C.yellow);
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.8, 'tick', .3], [1.6, 'tick', .3], [2.5, 'boing', .4], [3.2, 'tick', .3]]);

// 02 "Waves tipping it over? Dump rocks in the sea: a breakwater!"
SCENE3('02', 4.2, root => {
  const sea = envPort(root, 'village'); jetty3(root, 0, -3, 9);
  const boat = boatWithBox(root, 2.6, 5); const lo = put(lo3d({outfit: 'kurta'}), 0, 1.2, 7.4, root);
  const wave = cyl3(.9, .9, 70, '#bfe6ff', {shadow: false}); wave.rotation.z = Math.PI / 2; root.add(wave);
  const wave2 = cyl3(.9, .9, 70, '#bfe6ff', {shadow: false}); wave2.rotation.z = Math.PI / 2; root.add(wave2);
  const bw = breakwater3(root, -18, 22, 15, 22, 1.3); bw.userData.rocks.forEach(k => k.userData.y0 = k.position.y);
  return {sea, boat, lo, wave, wave2, bw};
}, (t, r) => {
  driveSea(r.sea, t); bob(r.boat, t);
  const w1 = seg(t, .1, 1.3); r.wave.position.set(0, 0, lerp(34, 3, w1)); r.wave.visible = w1 > 0 && w1 < 1; r.wave.scale.set(1 + w1 * .6, 1, 1 + w1 * .6);
  const hit = t - 1.15; if (hit > 0) r.boat.userData.body.rotation.x = .38 * Math.sin(hit * 9) * Math.exp(-hit * 2);
  r.bw.userData.rocks.forEach((k, i) => { const p = easeIn(seg(t, 1.8 + i * .04, 2.2 + i * .04)); k.position.y = k.userData.y0 + (1 - p) * 16; k.visible = p > 0; });
  const w2 = seg(t, 2.9, 3.7); r.wave2.position.set(0, 0, lerp(36, 17.5, w2)); r.wave2.visible = w2 > 0; r.wave2.scale.setScalar(Math.max(.001, 1 - seg(t, 3.6, 3.9)));
  lo3dPose(r.lo, t > 1.1 && t < 2.4 ? 'panic' : t > 3.7 ? 'cheer' : 'idle', t);
  camMove(seg(t, 0, 4.2), [[3, 30, 27], [3, 0, 8]], [[-12, 15, 34], [3, 1.4, 7]], 42, 40, shakeAt(t, 1.15, .4, .25), t);
  card(540, 330, 'ADD A BREAKWATER', 'a rock wall in the sea', C.blue, back(seg(t, 1.8, 2.1)));
  tracker('LEVEL', 2, 6, 1);
  speech(300, 760, 'WHOA!', back(seg(t, 1.2, 1.4)) * (1 - seg(t, 1.9, 2.0)), C.yellow);
  tick(860, 800, back(seg(t, 3.7, 4.0)));
});
CUE('02', [[.1, 'whoosh', .6], [1.15, 'thud', .8], [1.3, 'boing', .4], [1.8, 'pop'], [1.9, 'thud', .5], [2.1, 'thud', .5], [2.3, 'thud', .6], [3.6, 'hiss', .5], [3.75, 'ding', .7]]);

// 03 "Unloading by hand is slow... so tame a sea monster!"  (joke step)
SCENE3('03', 3.6, root => {
  const sea = envPort(root, 'village'); jetty3(root, 0, -3, 9);
  const boat = boatWithBox(root, 2.6, 5); const lo = put(lo3d({outfit: 'kurta'}), 0, 1.2, 7.6, root);
  const mon = put(seaMonster3(), 11, -12, 12, root); mon.rotation.y = -.7;
  return {sea, boat, lo, mon};
}, (t, r) => {
  driveSea(r.sea, t); bob(r.boat, t);
  const rise = easeOut(seg(t, 1.1, 1.9)); r.mon.position.y = lerp(-12, 0, rise);
  r.mon.userData.neck.rotation.z = Math.sin(t * 2.2) * .08; r.mon.userData.head.rotation.z = Math.sin(t * 3) * .12;
  lo3dPose(r.lo, t < 1.3 ? 'flex' : t > 2.0 ? 'dance_floss' : 'panic', t);
  camOrbit([6.5, 4.2, 9], 25, lerp(.05, .45, ease(seg(t, 0, 3.6))), -1.2, 50, shakeAt(t, 1.5, .4, .2), t);
  card(540, 330, 'TAME A SEA MONSTER', 'what could go wrong?', C.purple, back(seg(t, 1.2, 1.5)));
  tracker('LEVEL', 3, 6, 1);
  speech(420, 760, 'HEAVY!', back(seg(t, .3, .5)) * (1 - seg(t, 1.1, 1.2)), C.yellow);
  speech(760, 640, 'GOOD BOY!', back(seg(t, 2.4, 2.6)) * (1 - seg(t, 3.3, 3.5)), C.yellow);
});
CUE('03', [[.3, 'thud', .4], [.9, 'tick', .3], [1.1, 'whoosh', .9], [1.5, 'thud', .8], [1.25, 'pop'], [2.0, 'boing', .5], [2.4, 'pop', .6]]);

// 04 "It sneezes, the boxes fly! Fine — giant cranes."  (Pidge on the crane boom tip)
SCENE3('04', 3.6, root => {
  const sea = envPort(root, 'village'); jetty3(root, 0, -3, 9);
  const boat = boatWithBox(root, 2.6, 5, '#e2483d'); const lo = put(lo3d({outfit: 'kurta'}), 0, 1.2, 7.4, root);
  const mon = put(seaMonster3(), 9.5, 0, 9, root); mon.rotation.y = -.9;
  const flying = [0, 1, 2, 3].map(k => { const c = put(container3(CONT_COLS[k + 1], 6), 0, 0, 0, root); c.userData.p0 = [9.5 - k * 2.4, 2.2 + (k ? 0 : 6.5), 9 - k * 1.8]; return c; });
  const crane = quayCrane3(root, 2.6, -6.5, 1, '#e2483d'); const pid = pidge3d(crane.userData.boom, 0, .4, 21.5, 2.2);
  return {sea, boat, lo, mon, flying, crane};
}, (t, r) => {
  driveSea(r.sea, t); bob(r.boat, t);
  const sn = seg(t, .3, .6); r.mon.userData.neck.rotation.x = t < .6 ? -sn * .35 : -.35 + seg(t, .6, .8) * .7;
  r.mon.position.y = -easeIn(seg(t, 1.2, 1.9)) * 13;
  r.flying.forEach((c, k) => { const [x0, y0, z0] = c.userData.p0, tau = Math.max(0, t - .6);
    c.position.set(x0 - tau * (3 + k * 2), y0 + tau * (14 + k * 3) - 9 * tau * tau, z0 + tau * (k - 1.5) * 3); c.rotation.set(tau * (2 + k), tau * 3, tau * (1.5 - k));
    c.visible = c.position.y > -1; });
  const grow = back(seg(t, 1.5, 2.1)); r.crane.scale.set(1, Math.max(.001, grow), 1);
  const lower = ease(seg(t, 2.2, 2.7)), lift = ease(seg(t, 2.8, 3.5)); craneHang(r.crane, 11.5, lerp(6, 11.8, lower) - lift * 5);
  r.boat.userData.box.position.y = .62 + lift * 5;
  lo3dPose(r.lo, t < 1.6 ? 'panic' : 'dance_robot', t);
  camMove(seg(t, 0, 3.6), [[28, 8, 30], [6, 5.5, 6]], [[17, 10, 32], [2.6, 8.5, 2]], 48, 48, shakeAt(t, .6, .45, .35), t);
  speech(760, 620, 'ACHOO!', back(seg(t, .5, .7)) * (1 - seg(t, 1.3, 1.45)), C.yellow);
  card(540, 330, 'ADD GIANT CRANES', 'no more monsters', C.orange, back(seg(t, 1.6, 1.9)));
  tracker('LEVEL', 4, 6, 1);
});
CUE('04', [[.3, 'hiss', .5], [.6, 'whoosh', 1], [.62, 'boing', .6], [1.3, 'thud', .5], [1.6, 'pop'], [1.7, 'thud', .8], [2.3, 'click', .6], [2.8, 'engine', .4], [3.4, 'ding', .6]]);

// 05 "But huge ships scrape the seabed! The fix? Water about twenty metres deep."
SCENE3('05', 5.0, root => {
  sky3('#8fd3ff', '#fff3dc'); const sea = {userData: {crests: []}};
  put(box3(400, 16, 30, '#2f8fd0', {opacity: .45, shadow: false}), 0, -8, -10, root);
  put(box3(200, 20, 30, '#c9a46a', {shadow: false}), -110, -24, -10, root);   // deep bed, left
  const shallow = put(box3(200, 20, 30, '#d9b37a', {shadow: false}), 90, -14, -10, root);
  for (let k = 0; k < 12; k++) { const rk = rock3(shallow, -96 + k * 5, 10, .5 + rand(k) * .4, '#a88a60'); rk.position.y = 10 + rk.scale.y * .2; }
  const ship = put(containerShip3({len: 32, beam: 7, h: 9, draft: 6, stack: 2}), -46, 0, -10, root);
  const lo = put(lo3d({outfit: 'kurta'}), 5.3, ship.userData.top + 5.1, 0, ship); lo.rotation.y = .3;
  const puffs = makePuffs(root, 8, '#b08a55');
  return {sea, shallow, ship, lo, puffs};
}, (t, r) => {
  driveSea(r.sea, t);
  const drop = ease(seg(t, 2.3, 3.2)); r.shallow.position.y = lerp(-14, -20, drop);
  const x = t < 1.4 ? lerp(-46, -29, t / 1.4) : t < 3.2 ? -29 + Math.sin((t - 1.4) * 30) * .06 * (1 - seg(t, 1.4, 2.0)) : lerp(-29, -12, easeIn(seg(t, 3.2, 5.0)) * .9 + seg(t, 3.2, 5.0) * .1);
  r.ship.position.x = x; r.ship.rotation.z = t > 1.4 && t < 3.2 ? .03 * (1 - drop) : 0;
  drivePuffs(r.puffs, t, -10.5, -4.2, -6, [-1, 0], t > 1.4 && t < 2.4 ? 1 : 0, 1.6);
  lo3dPose(r.lo, t > 1.4 && t < 3.0 ? 'panic' : t >= 3.2 ? 'cheer' : 'idle', t);
  camMove(seg(t, 0, 5.0), [[-19, 5, 30], [-17, -2.5, -10]], [[-9, 5.5, 33], [-11, -2.5, -10]], 44, 44, shakeAt(t, 1.4, .45, .3), t);
  card(540, 330, 'GO DEEP', 'about 20 metres of water', C.blue, back(seg(t, 2.2, 2.5)));
  tracker('LEVEL', 5, 6, 1);
  speech(300, 640, 'SCRAPE!', back(seg(t, 1.45, 1.65)) * (1 - seg(t, 2.3, 2.45)), C.yellow);
  withAlpha(seg(t, 2.4, 2.7), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(700, 1020, 300, 190, 36); ctx.fill();
    const d = countTo(8, 20, easeOut(seg(t, 2.4, 3.3))); txt(850, 1125, `~${d} M`, 72, d >= 20 ? C.green : C.ink); txt(850, 1175, 'WATER DEPTH', 26, C.muted); });
  tick(985, 1020, back(seg(t, 3.3, 3.6)));
});
CUE('05', [[.1, 'engine', .5], [1.4, 'crack', .8], [1.45, 'thud', .9], [1.6, 'boing', .4], [2.3, 'whoosh', .6], [2.5, 'tick', .3], [2.9, 'tick', .3], [3.3, 'ding', .7], [3.4, 'engine', .5]]);

// 06 "Then build it ten nautical miles from a busy east-west shipping lane!"
SCENE3('06', 5.0, root => {
  const sea = envPort(root, 'port');
  [-14, -4, 6].forEach(x => quayCrane3(root, x, -6.5, 1, x === -4 ? '#f28a2e' : '#e2483d'));
  [40, 52].forEach(z => { for (let x = -90; x <= 90; x += 7) put(cyl3(.5, .6, 1.2, '#f2c14e', {outline: .05}), x, .3, z, root); });
  const shipA = put(containerShip3({len: 36, stack: 2}), -40, 0, 43, root);
  const shipB = put(containerShip3({len: 30, stack: 2, color: '#1f7a4a'}), 40, 0, 49, root); shipB.rotation.y = Math.PI;
  const shipC = put(containerShip3({len: 30, stack: 2, color: '#8e3b2f'}), -30, 0, 46, root);
  const lo = put(lo3d({outfit: 'kurta'}), 1.3, shipC.userData.top + 5.1, 0, shipC); lo.scale.setScalar(2.2);
  return {sea, shipA, shipB, shipC, lo};
}, (t, r) => {
  driveSea(r.sea, t);
  r.shipA.position.x = -40 + t * 7; r.shipB.position.x = 40 - t * 6;
  const q = ease(seg(t, .8, 5.0)), P0 = [-30, 46], P1 = [-4, 40], P2 = [-4, 6];
  const bx = (1 - q) * (1 - q) * P0[0] + 2 * (1 - q) * q * P1[0] + q * q * P2[0], bz = (1 - q) * (1 - q) * P0[1] + 2 * (1 - q) * q * P1[1] + q * q * P2[1];
  const dx = 2 * (1 - q) * (P1[0] - P0[0]) + 2 * q * (P2[0] - P1[0]), dz = 2 * (1 - q) * (P1[1] - P0[1]) + 2 * q * (P2[1] - P1[1]);
  r.shipC.position.set(bx, 0, bz); r.shipC.rotation.y = Math.atan2(-dz, dx);
  lo3dPose(r.lo, 'dance_spin', t);
  camMove(seg(t, 0, 5.0), [[0, 112, 40], [0, 0, 24]], [[-30, 72, 80], [-6, 0, 20]], 40, 42);
  card(540, 330, 'BUILD NEAR THE LANE', 'a tiny detour for big ships', C.green, back(seg(t, .1, .4)));
  tracker('LEVEL', 6, 6, 1);
  const [lx, ly] = toScreen(18, 0, 52); pill(540, clamp(ly - 70, 470, 1200), 'EAST-WEST SHIPPING LANE', C.navy, back(seg(t, .6, .9)));
  const [ax, ay] = toScreen(-4, 1, 0), [bx2, by2] = toScreen(-4, 1, 40);
  withAlpha(seg(t, 1.6, 1.9), () => { ctx.setLineDash([22, 16]); ctx.strokeStyle = C.white; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx2, by2); ctx.stroke(); ctx.setLineDash([]); });
  pill(540, clamp((ay + by2) / 2, 520, 1180), '~10 NAUTICAL MILES', C.red, back(seg(t, 1.8, 2.1)));
});
CUE('06', [[.1, 'pop'], [.3, 'whoosh', .6], [.6, 'pop', .6], [1.0, 'honk', .4], [1.8, 'pop'], [2.4, 'tick', .3], [3.2, 'tick', .3], [4.2, 'honk', .5], [4.6, 'ding', .6]]);

// 07 "Why? About seventy-five percent of India's transfer boxes swapped ships abroad... now Kerala handles millions!"
SCENE3('07', 5.6, root => {
  const sea = envPort(root, 'port'); sign3(root, 'KERALA', -17, -7);
  quayCrane3(root, -7, -6.5, 1, '#e2483d'); const crane = quayCrane3(root, 8, -6.5, 1, '#f28a2e');
  const mother = put(containerShip3({len: 48, beam: 8, h: 7, draft: 3, stack: 2}), 2, 0, 2.5, root);
  const feeder = put(containerShip3({len: 24, beam: 5.2, h: 4, draft: 1.5, stack: 1, color: '#2fb39a'}), 6, 0, 13, root);
  const box = put(container3('#f2c14e', 6), 0, -2.68, 0, crane.userData.spreader);
  const lo = put(lo3d({outfit: 'kurta'}), -2, .6, -1.6, root);
  return {sea, crane, mother, feeder, box, lo};
}, (t, r) => {
  driveSea(r.sea, t);
  const mv = ease(seg(t, .4, 2.0)), dn = ease(seg(t, 2.1, 2.9)), mv2 = ease(seg(t, 3.4, 4.6)), dn2 = ease(seg(t, 4.6, 5.3));
  // first box: mother -> feeder; then a second trip back toward the mother ship
  const z = lerp(lerp(9, 19.5, mv), 9, mv2), drop = lerp(lerp(2.4, 9.2, dn), 2.4, seg(t, 2.9, 3.4)) + dn2 * 0;
  craneHang(r.crane, z, drop); r.box.visible = t < 2.9;
  r.feeder.position.x = 6 - seg(t, 3.0, 5.6) * 4;
  lo3dPose(r.lo, t > 3.2 ? 'cheer' : 'point', t); r.lo.rotation.y = t > 3.2 ? 0 : 1.2;
  camOrbit([5, 6, 5], 52, lerp(.75, .25, ease(seg(t, 0, 5.6))), 14, 44);
  card(540, 330, 'SWAP SHIPS AT HOME', 'big ship to small ship', C.purple, back(seg(t, .1, .4)));
  tracker('LEVEL', 6, 6, 1);
  const a1 = seg(t, 1.0, 1.3) * (1 - seg(t, 3.0, 3.2)), a2 = seg(t, 3.2, 3.5);
  withAlpha(a1, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(230, 1030, 620, 200, 40); ctx.fill();
    txt(540, 1140, `${countTo(0, 75, easeOut(seg(t, 1.1, 2.2)))}%`, 92, C.red); txt(540, 1192, 'SWAPPED SHIPS ABROAD', 30, C.muted); });
  cross(830, 1040, back(seg(t, 2.5, 2.8)) * (1 - seg(t, 3.0, 3.2)));
  withAlpha(a2, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(230, 1030, 620, 200, 40); ctx.fill();
    txt(540, 1140, 'MILLIONS', 92, C.green); txt(540, 1192, 'NOW SWAPPED IN KERALA', 30, C.muted); });
  tick(830, 1040, back(seg(t, 4.2, 4.5)));
});
CUE('07', [[.1, 'pop'], [.4, 'engine', .4], [1.1, 'tick', .3], [1.5, 'tick', .3], [1.9, 'tick', .3], [2.5, 'crack', .5], [2.9, 'thud', .7], [3.2, 'pop'], [4.2, 'ding', .7], [4.3, 'cash', .5]]);

// 08 payoff "You built a port! Now, where's that fishing boat?"
SCENE3('08', 4.0, root => {
  const sea = envPort(root, 'port'); sky3('#ffb877', '#ffe3c2');
  quayCrane3(root, -10, -6.5, 1, '#e2483d'); quayCrane3(root, 4, -6.5, 1, '#f28a2e');
  put(containerShip3({len: 48, beam: 8, h: 7, draft: 3, stack: 3}), -3, 0, 2.5, root);
  breakwater3(root, -30, 40, 30, 26, 1.3);
  const boat = boatWithBox(root, 14, 13); const lo = put(lo3d({outfit: 'kurta'}), 0, 2.66, 0, boat.userData.body); lo.rotation.y = .5;
  const conf = makeConfetti(root, 90, MARIGOLD);
  return {sea, boat, lo, conf};
}, (t, r) => {
  const N = 4.0; driveSea(r.sea, t); bob(r.boat, t);
  lo3dPose(r.lo, 'bhangra', t);
  driveConfetti(r.conf, t, .2, [12, 12, 10], 16);
  camMove(seg(t, 0, N), [[-12, 26, 56], [2, 5, 4]], [[19.5, 3.2, 30], [14, 3.0, 13]], 44, 42);
  card(540, 330, 'YOU BUILT IT!', 'a port, from a fishing boat', C.green, back(seg(t, .2, .5)) * (1 - seg(t, 3.5, 3.7)));
  qBubble(540, 640, 'BOAT OR SHIP?', back(seg(t, 1.3, 1.6)) * (1 - seg(t, 2.6, 2.8)) * .7);
  followCard(t, 2.0, 33);
  loopCut(t, N, '01', .2);
});
CUE('08', [[.2, 'chime', .7], [.3, 'pop'], [1.3, 'pop'], [2.0, 'pop', .8], [2.6, 'boing', .5], [3.6, 'whoosh', .7]]);
