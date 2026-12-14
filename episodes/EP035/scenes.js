// @use rapier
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
// EP035 - How to build a milk train, starting from one cow (format "3d", India + dairy kit in lib3d.js)
// Story: Lo must get two lakh litres of milk from his village in Andhra Pradesh to his aunt's sweet shop in Delhi by Saturday.
// Village cow -> village cans -> heat (sours in 3-4 h) -> joke glacier melts -> bulk milk cooler (4°C) -> 2,300 km -> tanker trucks
// -> Thursday-night jam (low point) -> milk train (6 x 40,000 L, ~30 h) -> kheer in Delhi -> one pot back home.
// Lo beats: floss on the glacier (05), robot dance by the cooler (07), spin on the loco roof (11), bhangra at the kadhai (13).
// Pidge on an overhead-wire mast (shot 11). LEVEL n/5 tracker.
const ROT_X = Math.PI / 2;
function holdPot(lo, pot) { lo.add(pot); pot.position.set(0, .98, .55); }
function canRow(root, n, x0, z, dx = .7) { const a = []; for (let k = 0; k < n; k++) a.push(put(milkCan3(), x0 + k * dx, 0, z, root)); return a; }
function panelBox(x, y, w, h) { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(x, y, w, h, 40); ctx.fill(); }

// 01 "This brass pot is warm milk from Lo's cow, in a village in Andhra Pradesh."
SCENE3('01', 5.0, root => {
  envIndia(root, 'village'); const cow = put(cow3(), 1.4, 0, -.4, root); cow.rotation.y = -.5;
  const lo = put(lo3d({outfit: 'kurta'}), -.9, 0, .4, root); lo.rotation.y = .35; const pot = brassPot3(1); holdPot(lo, pot);
  const steam = makePuffs(root, 5, '#ffffff'); return {cow, lo, pot, steam};
}, (t, r) => {
  lo3dPose(r.lo, 'push', 0); r.lo.userData.rig.torso.rotation.x = 0; r.lo.userData.rig.head.rotation.x = 0; r.lo.userData.rig.armL.rotation.x = r.lo.userData.rig.armR.rotation.x = -.95; r.lo.userData.rig.body.position.y = Math.abs(Math.sin(t * 2)) * .02;
  r.cow.userData.head.rotation.z = Math.sin(t * 1.5) * .08; r.cow.userData.head.rotation.y = Math.sin(t * .9) * .15;
  drivePuffs(r.steam, t * .6, -.75, 1.5, 1.05, [0, .05], 1, .14);
  camMove(seg(t, 0, 5.0), [[-.5, 1.6, 4.2], [-.6, 1.3, .6]], [[.2, 1.8, 11], [-.1, 1.3, 0]], 40, 40);
  pill(540, 1180, 'A VILLAGE IN ANDHRA PRADESH', C.green, back(seg(t, 2.4, 2.7)));
  card(540, 330, 'BUILD A MILK TRAIN', 'starting from one cow', C.blue, 1 + .05 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 5, 1);
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [1.6, 'boing', .3], [2.6, 'ding', .3]]);

// 02 "His aunt's Delhi sweet shop needs two lakh litres for the wedding rush. By Saturday."
SCENE3('02', 5.6, root => {
  envIndia(root, 'village'); const cow = put(cow3(), 1.4, 0, -.4, root); cow.rotation.y = -.5;
  const lo = put(lo3d({outfit: 'kurta'}), -.9, 0, .4, root); lo.rotation.y = .35; holdPot(lo, brassPot3(1));
  return {cow, lo};
}, (t, r) => {
  lo3dPose(r.lo, t > 3.6 ? 'panic' : 'push', t); if (t <= 3.6) { const g = r.lo.userData.rig; g.torso.rotation.x = 0; g.head.rotation.x = 0; g.armL.rotation.x = g.armR.rotation.x = -.95; g.legL.rotation.x = g.legR.rotation.x = 0; g.body.position.y = 0; }
  bullWalk(r.cow, 0, 0);
  camMove(ease(seg(t, .2, 4.8)), [[.2, 1.8, 11], [-.1, 1.3, 0]], [[2, 11, 13], [0, 0, -1]], 40, 46);
  const p = seg(t, 1.6, 3.4);
  withAlpha(seg(t, 1.2, 1.5), () => { panelBox(240, 560, 600, 250); txt(540, 690, `${countTo(1, 200000, easeOut(p)).toLocaleString('en-IN')} L`, 92, p < 1 ? C.ink : C.red); txt(540, 760, 'OF MILK FOR DELHI', 30, C.muted); });
  pill(540, 900, 'BY SATURDAY 📅', C.red, back(seg(t, 3.8, 4.1)));
  card(540, 330, 'THE ORDER', 'aunt\'s sweet shop, wedding rush', C.orange, back(seg(t, .1, .4)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('02', [[.1, 'pop'], [1.6, 'tick', .3], [2.2, 'tick', .3], [2.8, 'tick', .3], [3.4, 'ding', .6], [3.8, 'pop'], [4.0, 'boing', .5]]);

// 03 "So the whole village pours milk into Lo's cans."
SCENE3('03', 4.4, root => {
  envIndia(root, 'village'); const cans = canRow(root, 9, -3.2, 1.2, .8);
  const cows = [[-4, -2.2], [-1, -2.6], [2, -2.2], [5, -2.6]].map(([x, z], k) => { const c = put(cow3(), x, 0, z, root); c.rotation.y = .3 + k * .2; return c; });
  const lo = put(lo3d({outfit: 'kurta'}), -5, 0, 1.9, root); lo.rotation.y = ROT_X;
  sign3(root, 'ANDHRA PRADESH', 7, -6, -.3, '#1f7a4a'); return {cans, cows, lo};
}, (t, r) => {
  r.cans.forEach((c, k) => { const s = back(seg(t, .3 + k * .28, .6 + k * .28)); c.scale.setScalar(Math.max(.001, s)); });
  r.cows.forEach((c, k) => bullWalk(c, t + k, 0));
  r.lo.position.x = -5 + ease(seg(t, .2, 4.2)) * 9; lo3dPose(r.lo, 'run', t);
  camMove(seg(t, 0, 4.4), [[-6, 2.6, 9], [-2, 1, 0]], [[6, 2.6, 9], [3, 1, 0]], 42, 42);
  card(540, 330, 'EVERY DOOR', 'the whole village chips in', C.green, back(seg(t, .1, .4)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('03', [[.1, 'pop'], [.3, 'pop', .3], [.86, 'pop', .3], [1.42, 'pop', .3], [1.98, 'pop', .3], [2.54, 'pop', .3], [2.8, 'chime', .4]]);

// 04 "But the sun beats down. Warm milk sours in three or four hours."
SCENE3('04', 5.0, root => {
  sky3('#ffb35c', '#ffe9c2'); ground3(root, '#d9a868'); [[-9, -9], [10, -12], [-17, -4]].forEach(([x, z]) => neem3(root, x, z, 1));
  const sun = put(ball3(3, '#fff1a8', {glow: '#ffd166', gi: 1.4, shadow: false}), 6, 18, -30, root);
  const cans = []; for (let k = 0; k < 6; k++) cans.push(put(milkCan3(), (k % 3 - 1) * .8, 0, Math.floor(k / 3) * .8 - .4, root));
  const lo = put(lo3d({outfit: 'kurta'}), .2, 0, -1.6, root); lo.rotation.y = 0; const puffs = makePuffs(root, 6, '#c9e59a');
  return {sun, cans, lo, puffs};
}, (t, r) => {
  r.sun.scale.setScalar(1 + .08 * Math.sin(t * 5)); lo3dPose(r.lo, t > 2.6 ? 'panic' : 'idle', t);
  drivePuffs(r.puffs, t, 0, .9, 0, [0, 0], t > 2.4 ? 1 : 0, .8);
  camOrbit([0, .6, 0], 6.5, lerp(-.5, .5, ease(seg(t, 0, 5))), 2.2, 40);
  thermo(900, 820, lerp(4, 30, ease(seg(t, .3, 1.8))), back(seg(t, .2, .5)));
  withAlpha(seg(t, 1.8, 2.1), () => { panelBox(140, 560, 560, 220); txt(420, 680, '3–4 HRS', 96, C.red); txt(420, 740, 'UNTIL IT TURNS SOUR', 28, C.muted); });
  if (t > 2.8) { wavyLines(420, 1060, t, '#8bc34a', 3); wavyLines(640, 1080, t + .3, '#8bc34a', 3); }
  card(540, 330, 'HOT SUN', 'warm milk sours fast', C.red, back(seg(t, .1, .4)));
  tracker('LEVEL', 1, 5, 1);
  cross(820, 1160, back(seg(t, 3.6, 3.9)));
});
CUE('04', [[.1, 'pop'], [.3, 'hiss', .4], [2.0, 'tick', .4], [2.5, 'tick', .4], [3.0, 'tick', .4], [3.6, 'thud', .6]]);

// 05 "So Lo drags a glacier down from the Himalayas."  (the joke)
SCENE3('05', 3.6, root => {
  envIndia(root, 'village'); const gl = put(glacier3(1), 0, 0, 0, root);
  const rope = line3(root, '#7a5a3c'); const lo = put(lo3d({outfit: 'kurta'}), 6, 0, 0, root); lo.rotation.y = ROT_X;
  const lo2 = put(lo3d({outfit: 'kurta'}), 0, 4.6, 0, root); lo2.visible = false;
  sign3(root, 'FROM THE HIMALAYAS', -9, -4, .3, '#8e6bd1'); return {gl, rope, lo, lo2};
}, (t, r) => {
  const x = -8 + ease(seg(t, 0, 2.2)) * 8; r.gl.position.x = x; r.lo.position.x = x + 6.5; lo3dPose(r.lo, 'push', t); r.lo.rotation.y = -ROT_X;
  aimLine(r.rope, [x + 2, 1.4, 0], [x + 6.2, 1.3, 0]); r.rope.visible = t < 2.4;
  const up = t > 2.4; r.lo.visible = !up; r.lo2.visible = up; r.lo2.position.set(x + .4, 4.5, 0); lo3dPose(r.lo2, 'dance_floss', t);
  cam([x + 4, 1.2, 23], [x + 3, 2.4, 0], 44, shakeAt(t, 2.2, .3, .12), t);
  card(540, 330, 'DRAG A GLACIER', '(obviously)', C.purple, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('05', [[.1, 'pop'], [.3, 'whoosh', .6], [1.0, 'thud', .4], [2.2, 'thud', .9], [2.5, 'boing', .5]]);

// 06 "It melts by the next village. Puddles."  (Rapier: the glacier cracks into ice chunks that tumble and melt; pixelfx splash on the puddle)
const ICE = [[0, 3.2, 0], [1.2, 2.4, .5], [-1.1, 2.6, -.3], [.4, 4.0, -.2], [-.5, 1.8, 1.0], [1.5, 1.4, -.6], [-1.6, 1.2, .6], [.2, 2.0, 1.2], [.9, 3.4, -.9]];
SCENE3('06', 3.0, root => {
  envIndia(root, 'village');
  const track = physBake({seconds: 3.2, ground: {size: [30, .5, 30], pos: [0, -.5, 0], friction: .6},
    bodies: ICE.map((p, k) => ({id: 'ice' + k, shape: 'box', size: [.45, .45, .45], pos: p, rot: [Math.sin(k) * .3, 0, Math.cos(k) * .3, .95],
      vel: [(p[0] || .3) * 1.6, 2.5 + (k % 3), (p[2] || .2) * 1.6], angvel: [k % 3, (k + 1) % 2 * 2, 1], restitution: .3, at: .25}))});
  const chunks = ICE.map((p, k) => { const b = mesh(new THREE.DodecahedronGeometry(.55, 0), k % 2 ? '#d6f1ff' : '#b8e4fb', {outline: .03}); b.material = mat(k % 2 ? '#d6f1ff' : '#b8e4fb', {glow: '#9fd8ff', gi: .35}); root.add(b); return b; });
  const pud = put(cyl3(1, 1, .04, '#7cc6f2', {shadow: false}), 0, .02, 0, root); const lo = put(lo3d({outfit: 'kurta'}), 2.8, 0, 2.2, root);
  return {track, chunks, pud, lo};
}, (t, r) => {
  const m = ease(seg(t, .9, 2.3));
  r.chunks.forEach((c, k) => { physPose(r.track, 'ice' + k, t, c); c.scale.setScalar(Math.max(.001, 1 - m)); });
  r.pud.scale.set(.3 + m * 3.4, 1, .3 + m * 3.4);
  lo3dPose(r.lo, t > 2.0 ? 'sit' : 'panic', t); r.lo.rotation.y = -.6;
  camMove(seg(t, 0, 3), [[1.5, 6, 11], [0, 1.5, 0]], [[1, 11, 9], [.5, 0, .5]], 44, 44, shakeAt(t, .3, .35, .12), t);
  if (t > 1.8) { const [sx, sy] = toScreen(0, .1, 0); pxfx(ctx, 'water/splash', {x: sx, y: sy - 80, scale: 5, t: t - 1.8}); }
  card(540, 330, 'PUDDLES.', '', C.blue, back(seg(t, 1.9, 2.2)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('06', [[.25, 'crack', .9], [.4, 'thud', .6], [.8, 'thud', .4], [1.1, 'hiss', .6], [1.8, 'pop'], [2.0, 'thud', .4]]);

// 07 "So he thinks smaller: a village tank that chills every can to four degrees, fast."
SCENE3('07', 5.4, root => {
  envIndia(root, 'village'); hut3(root, -1, -4, 1.4, '#f1d7b0');
  const bmc = put(bmc3(), 0, 0, 0, root); const cans = canRow(root, 5, -3.4, 2.4, .9);
  const lo = put(lo3d({outfit: 'kurta'}), 2.2, 0, 2.6, root); lo.rotation.y = -.4; return {bmc, cans, lo};
}, (t, r) => {
  const s = back(seg(t, .2, .7)); r.bmc.scale.setScalar(Math.max(.001, s));
  r.cans.forEach((c, k) => { const p = seg(t, 1.0 + k * .25, 1.5 + k * .25); c.position.y = Math.sin(p * Math.PI) * 2; c.position.z = 2.4 - p * 2.4; c.position.x = lerp(-3.4 + k * .9, -.6 + k * .3, p); c.visible = p < .99; });
  const temp = lerp(30, 4, ease(seg(t, 2.4, 4.0))); setPanel(r.bmc.userData.panel, `${temp > 0 ? '+' : ''}${Math.round(temp)}°C`, temp > 10 ? '#e2483d' : '#4fe3ff');
  lo3dPose(r.lo, t > 4.0 ? 'dance_robot' : 'point', t);
  camMove(seg(t, 0, 5.4), [[-7, 1.6, 8], [0, 1.6, 0]], [[6, 2.6, 8.5], [.5, 1.6, 0]], 42, 40);
  thermo(910, 840, temp, back(seg(t, 2.2, 2.5)));
  card(540, 330, 'BULK MILK COOLER', 'chills it to 4°C, in the village', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 3, 5, 1); tick(170, 840, back(seg(t, 4.0, 4.3)));
});
CUE('07', [[.1, 'pop'], [.3, 'thud', .6], [1.0, 'click', .3], [1.5, 'click', .3], [2.0, 'click', .3], [2.4, 'hiss', .5], [4.0, 'ding', .7]]);

// 08 "It works. But Delhi is two thousand three hundred kilometres away."
SCENE3('08', 4.4, root => {
  envIndia(root, 'highway'); const s1 = sign3(root, 'DELHI 2,300 KM', 3, -7, 0, '#1f7a4a');
  const bmc = put(bmc3(), -6, 0, -8, root); setPanel(bmc.userData.panel, '+4°C', '#4fe3ff');
  const lo = put(lo3d({outfit: 'kurta'}), 0, 0, 1.5, root); lo.rotation.y = Math.PI * .9; return {lo};
}, (t, r) => {
  lo3dPose(r.lo, t > 2.4 ? 'panic' : 'idle', t);
  camMove(ease(seg(t, .3, 4.2)), [[-1, 1.8, 11], [2, 3.0, -4]], [[-30, 6, 4], [40, 1, -1]], 42, 30);
  withAlpha(seg(t, .8, 1.1), () => { panelBox(270, 560, 540, 220); txt(540, 690, `${countTo(0, 2300, easeOut(seg(t, 1.0, 3.0))).toLocaleString('en-IN')} KM`, 96, C.ink); txt(540, 750, 'TO DELHI', 30, C.muted); });
  card(540, 330, 'IT WORKS.', 'but Delhi is far', C.green, back(seg(t, .1, .4)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('08', [[.1, 'pop'], [1.0, 'whoosh', .6], [1.4, 'tick', .3], [2.0, 'tick', .3], [2.6, 'tick', .3], [3.0, 'ding', .5]]);

// 09 "So it rides in tanker trucks, insulated like giant flasks."
SCENE3('09', 3.6, root => {
  envIndia(root, 'highway'); const trucks = [0, 1, 2].map(k => put(milkTruck3(), -k * 11, 0, -1.8, root));
  const lo = put(lo3d({outfit: 'kurta'}), -1.6, 3.45, -1.8, root); lo.rotation.y = ROT_X; return {trucks, lo};
}, (t, r) => {
  const d = easeIn(seg(t, .4, 3.6)) * 10 + t * 2; r.trucks.forEach((tr, k) => { tr.position.x = -k * 11 + d; tr.userData.wheels.forEach(w => spinWheel(w, d / .52)); });
  r.lo.position.x = -1.6 + d; lo3dPose(r.lo, 'cheer', t);
  cam([d - 7, 4.5, 24], [d - 9, 1.8, -1.8], 42);
  card(540, 330, 'INSULATED TANKERS', 'like giant flasks', C.teal, back(seg(t, .1, .4)));
  tracker('LEVEL', 4, 5, 1);
});
CUE('09', [[.1, 'pop'], [.4, 'engine', .8], [1.2, 'honk', .4]]);

// 10 "Thursday night. The tankers sit in a jam, engines ticking. They won't make it."  (the low point)
SCENE3('10', 4.8, root => {
  envIndia(root, 'highway'); S3.background = null; sky3('#14213d', '#3a4a6b');
  const tr = put(milkTruck3({lights: true}), 0, 0, -1.8, root);
  const jam = [[-11, -1.8], [11, -1.8], [22, -1.8], [-22, -1.8], [-8, 2.2], [-18, 2.2], [17, 2.2]].map(([x, z], k) => k % 3 === 2 ? put(autoRickshaw3(), x, 0, z, root) : put(indiaTruck3({cab: ['#3d6ea8', '#e2483d', '#8e6bd1'][k % 3]}), x, 0, z, root));
  const lo = put(lo3d({outfit: 'kurta'}), -1.6, 3.45, -1.8, root); return {tr, lo};
}, (t, r) => {
  const x = t * .25; r.tr.position.x = x; r.lo.position.x = x - 1.6; lo3dPose(r.lo, t > 2.6 ? 'sit' : 'panic', t); r.lo.rotation.y = .6;
  camMove(seg(t, 0, 4.2), [[x + 14, 9, 18], [x, 2, -1]], [[x + 4, 5.5, 12], [x - 1, 3.0, -1.8]], 42, 40);
  withAlpha(seg(t, .3, .6), () => { panelBox(290, 880, 500, 200); txt(540, 1000, 'THURSDAY', 84, C.navy); txt(540, 1055, 'DEADLINE: SATURDAY', 28, C.muted); });
  card(540, 330, 'STUCK.', 'the clock is ticking', C.red, back(seg(t, .1, .4)));
  tracker('LEVEL', 4, 5, 1); cross(840, 900, back(seg(t, 2.8, 3.1)));
});
CUE('10', [[.1, 'pop'], [.4, 'honk', .5], [.9, 'honk', .3], [1.6, 'tick', .4], [2.2, 'tick', .4], [2.8, 'thud', .7]]);

// 11 "Then... the railway. Six milk tankers on one train, forty thousand litres each."  (Pidge on a mast)
SCENE3('11', 5.2, root => {
  sky3('#ffcf8a', '#fff1d6'); ground3(root, '#c9b48e'); track3(root, 300, 0, 0, 0);
  for (let k = -5; k < 9; k++) mast3(root, k * 14, -2.6, 6.2, -1); wire3(root, -80, 140, 6.5, 0);
  const tr = train3(root, elecLoco3(), [0, 1, 2, 3, 4, 5].map(() => milkWagon3()), 0, 0);
  const lo = put(lo3d({outfit: 'kurta'}), 0, RAIL_Y + 4.0, 0, root);
  pidge3d(root, 14, 7.0, -2.6, 1.6);
  [[-6, -10], [10, -14], [24, -9], [-20, -12]].forEach(([x, z]) => neem3(root, x, z, 1.1)); return {tr, lo};
}, (t, r) => {
  const x = easeIn(seg(t, 3.4, 5.2)) * 6; r.tr.position.x = x; spinTrain(r.tr, x); r.lo.position.x = x - 2.5;
  const panto = r.tr.userData.cars[0].userData.panto; panto.scale.y = Math.max(.05, ease(seg(t, .3, .9)));
  lo3dPose(r.lo, t > 1.0 ? 'dance_spin' : 'cheer', t);
  camOrbit([x - 7, 2.5, 0], 30, lerp(1.0, .35, ease(seg(t, 0, 5.2))), lerp(10, 6, seg(t, 0, 5.2)), 44);
  const n = Math.min(6, Math.floor(seg(t, 1.4, 3.4) * 6.99));
  withAlpha(seg(t, 1.2, 1.5), () => { panelBox(220, 560, 640, 230); txt(540, 680, `${n} × 40,000 L`, 80, C.blue); txt(540, 750, `= ${(n * 40000).toLocaleString('en-IN')} LITRES`, 34, n === 6 ? C.green : C.muted); });
  card(540, 330, 'THE MILK TRAIN', 'one train, six tankers', C.blue, back(seg(t, .1, .4)));
  if (t > 3.3) pxfx(ctx, 'pickups/collect-burst', {x: 540, y: 690, scale: 7, t: t - 3.3});
  tracker('LEVEL', 5, 5, 1); tick(880, 600, back(seg(t, 3.5, 3.8)));
});
CUE('11', [[.1, 'pop'], [.3, 'click', .5], [1.5, 'tick', .3], [1.85, 'tick', .3], [2.2, 'tick', .3], [2.55, 'tick', .3], [2.9, 'tick', .3], [3.3, 'ding', .7], [3.6, 'engine', .7]]);

// 12 "Two thousand three hundred kilometres... in about thirty hours."
SCENE3('12', 3.6, root => {
  envIndia(root, 'highway'); track3(root, 400, 0, -9, 0); for (let k = -8; k < 12; k++) mast3(root, k * 14, -11.6, 6.2, -1); wire3(root, -120, 170, 6.5, -9);
  const tr = train3(root, elecLoco3(), [0, 1, 2, 3, 4, 5].map(() => milkWagon3()), 0, -9);
  const sg = sign3(root, 'NEW DELHI →', 50, -3, 0, '#1f7a4a'); return {tr};
}, (t, r) => {
  const x = t * 22; r.tr.position.x = x; spinTrain(r.tr, x); r.tr.userData.cars[0].userData.panto.scale.y = 1;
  cam([x - 4, 3.2, 6], [x - 18, 2.6, -9], 46);
  withAlpha(seg(t, .2, .5), () => { panelBox(220, 560, 640, 240); txt(540, 670, `${countTo(0, 2300, seg(t, .3, 3.0)).toLocaleString('en-IN')} KM`, 80, C.ink); txt(540, 750, `~${countTo(0, 30, seg(t, .3, 3.0))} HOURS`, 58, C.green); });
  card(540, 330, 'NON-STOP', 'cold all the way', C.teal, back(seg(t, .1, .4)));
  tracker('LEVEL', 5, 5, 1);
});
CUE('12', [[.1, 'whoosh', .8], [.3, 'engine', .6], [1.2, 'tick', .3], [2.0, 'tick', .3], [3.0, 'ding', .6]]);

// 13 "Saturday morning, the kheer bubbles and the queue reaches the door."
SCENE3('13', 4.4, root => {
  envIndia(root, 'city'); const k = put(kadhai3(), 0, 0, -4, root); const puffs = makePuffs(root, 7, '#ffffff');
  const lo = put(lo3d({outfit: 'kurta'}), 2.2, 0, -3.0, root); lo.rotation.y = -.5; const conf = makeConfetti(root, 90, MARIGOLD);
  const cans = canRow(root, 3, -3.6, -2.6, .7);
  const queue = ['#e2483d', '#8e6bd1', '#2fb39a', '#f2c14e', '#f28bb0', '#4f8fd9'].map((c, i) => { const q = put(lo3d({outfit: 'kurta', suit: c, hair: i % 2 === 0}), -1.8 - i * .95, 0, -6.4 - (i % 2) * .3, root); q.rotation.y = ROT_X; return q; });
  return {k, puffs, lo, conf, queue};
}, (t, r) => {
  drivePuffs(r.puffs, t, 0, 1.4, -4, [0, .3], 1, .7); lo3dPose(r.lo, 'bhangra', t); r.queue.forEach((q, i) => lo3dPose(q, 'idle', t + i)); driveConfetti(r.conf, t, .6, [0, 8, -4], 10);
  camOrbit([.4, 1.4, -4], 9, lerp(-.6, .4, ease(seg(t, 0, 4.4))), lerp(4, 2.4, seg(t, 0, 4.4)), 42);
  card(540, 330, 'SATURDAY', 'the milk made it', C.green, back(seg(t, .1, .4)));
  pill(540, 1180, 'THE QUEUE REACHES THE DOOR', C.orange, back(seg(t, 1.8, 2.1)));
});
CUE('13', [[.1, 'pop'], [.3, 'hiss', .4], [.6, 'chime', .6], [1.4, 'pop']]);

// 14 payoff "Back home, the cow gives one more pot. This one, Lo drinks himself."
SCENE3('14', 4.8, root => {
  envIndia(root, 'village'); const cow = put(cow3(), 1.4, 0, -.4, root); cow.rotation.y = -.5;
  const lo = put(lo3d({outfit: 'kurta'}), -.9, 0, .4, root); lo.rotation.y = .35; const pot = brassPot3(1); holdPot(lo, pot);
  return {cow, lo, pot};
}, (t, r) => {
  const N = 4.8, sip = seg(t, 1.6, 2.4) * (1 - seg(t, 3.6, 4.1));
  lo3dPose(r.lo, 'push', 0); const rig = r.lo.userData.rig; rig.torso.rotation.x = 0; rig.head.rotation.x = -sip * .5;
  rig.armL.rotation.x = rig.armR.rotation.x = -.95 - sip * 1.1; r.pot.position.set(0, .98 + sip * .7, .55 - sip * .2); r.pot.rotation.x = -sip * 1.1;
  r.cow.userData.head.rotation.y = Math.sin(t * .9) * .15;
  camMove(seg(t, 0, N - .3), [[-2, 1.6, 7], [-.4, 1.5, 0]], [[.4, 1.6, 9.5], [-.1, 1.3, 0]], 40, 40);
  qBubble(540, 600, 'TRAIN OR TRUCK?', back(seg(t, .3, .6)) * (1 - seg(t, 1.5, 1.7)) * .7);
  followCard(t, 2.6, 35);
  loopCut(t, N, '01', .2);
});
CUE('14', [[.3, 'pop'], [1.6, 'boing', .3], [2.6, 'pop', .8], [4.5, 'whoosh', .7]]);
