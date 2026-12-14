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
// EP032 - How to build an Indian freight train, starting from a handcart (format "3d", India + rail kit in lib3d.js)
// Village handcart -> steam -> joke rocket -> electric + wagons -> freight-only corridor -> double-stack under raised wires -> 1.5 km train -> payoff.
// Bizarre beats: a rocket loco blasts off and leaves the cargo behind (03); Lo flosses on the abandoned handcart (03), robot-dances on the loco roof (04),
// spins on a double-stacked container (06), bhangra at the end (08). Pidge on an overhead-wire mast (shot 06). LEVEL n/6 tracker.
const ROT_X = Math.PI / 2;
function masts3(root, x0, x1, step, h, z = 0) { for (let x = x0; x <= x1; x += step) mast3(root, x, z - 2.4, h, -1); return wire3(root, x0, x1, h, z); }

// 01 "Step one: a handcart, two rails, and one sweaty Lo!"
SCENE3('01', 4.2, root => {
  envIndia(root, 'village'); track3(root, 240);
  const cart = put(handcart3(), 0, 0, 0, root); const lo = put(lo3d({outfit: 'kurta'}), -1.9, .2, 0, root); lo.rotation.y = ROT_X;
  return {cart, lo};
}, (t, r) => {
  const x = t * .55; r.cart.position.x = x; r.lo.position.x = x - 1.75; r.cart.userData.wheels.forEach(w => spinWheel(w, x / .28));
  lo3dPose(r.lo, 'push', t);
  camMove(seg(t, 0, 4.2), [[x + 3.2, 2.4, 7.2], [x - .6, 1.4, 0]], [[x + 6.5, 3.4, 10.5], [x - .3, 1.4, 0]], 42, 40);
  card(540, 330, 'BUILD A TRAIN', 'Indian style, from a handcart', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 6, 1);
  speech(300, 720, 'PHEW!', back(seg(t, 2.4, 2.7)) * (1 - seg(t, 3.5, 3.7)), C.yellow);
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.7, 'tick', .3], [1.5, 'tick', .3], [2.4, 'boing', .4], [3.1, 'tick', .3]]);

// 02 "Too slow? Bolt on a steam engine... and shovel coal!"
SCENE3('02', 3.8, root => {
  envIndia(root, 'village'); track3(root, 240);
  const loco = steamLoco3(); const cart = handcart3(); const tr = train3(root, loco, [cart], 0, 0);
  const lo = put(lo3d({outfit: 'kurta'}), -4.4, 1.02, .3, tr); lo.rotation.y = ROT_X; const puffs = makePuffs(root, 8, '#e8ecef');
  return {tr, loco, lo, puffs};
}, (t, r) => {
  const drop = seg(t, .5, .9); r.loco.position.y = (1 - easeIn(drop)) * 9; r.loco.visible = t > .45;
  const go = seg(t, 1.5, 3.8), x = easeIn(go) * 10; r.tr.position.x = x; spinTrain(r.tr, x);
  lo3dPose(r.lo, t > 1.0 ? 'push' : 'cheer', t * (t > 1 ? 1.6 : 1));
  const [cx0, cy0] = r.loco.userData.chimney; drivePuffs(r.puffs, t, x + cx0, cy0, 0, [-1, 0], go > 0 ? 1 : 0, 1.5);
  cam([x - .8, 3.6, 17], [x - 2.0, 2.0, 0], 42, shakeAt(t, .9, .35, .12), t);
  card(540, 330, 'ADD STEAM', 'and a lot of coal', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 6, 1);
});
CUE('02', [[.1, 'pop'], [.5, 'whoosh', .6], [.9, 'thud', .8], [1.5, 'hiss', .7], [1.7, 'engine', .6], [2.6, 'hiss', .4]]);

// 03 "Still slow? Strap on a rocket! Whoa... it left the cargo!"  (joke step)
SCENE3('03', 4.4, root => {
  envIndia(root, 'village'); track3(root, 400);
  const loco = put(steamLoco3(), 3.7, 0, 0, root); const cart = put(handcart3(), -.6, 0, 0, root);
  const rk = rocket3(); rk.position.set(-.6, RAIL_Y + 4.4, 0); loco.add(rk);
  const lo = put(lo3d({outfit: 'kurta'}), -.9, 1.02, .2, root); lo.rotation.y = ROT_X; const puffs = makePuffs(root, 10, '#f4d6b0');
  return {loco, cart, rk, lo, puffs};
}, (t, r) => {
  const strap = back(seg(t, .5, .9)); r.rk.scale.setScalar(Math.max(.001, strap));
  const ign = seg(t, 1.3, 1.6); r.rk.userData.flame.scale.set(1, Math.max(.001, ign * (1 + .2 * Math.sin(t * 40))), Math.max(.001, ign));
  const go = seg(t, 1.8, 4.4), x = 3.7 + easeIn(go) * 120; r.loco.position.x = x; r.loco.userData.wheels.forEach(w => spinWheel(w, x / .6));
  drivePuffs(r.puffs, t, x - 3, RAIL_Y + 4.4, 0, [-1, 0], ign > 0 ? 1 : 0, 2);
  lo3dPose(r.lo, t > 3.0 ? 'dance_floss' : t > 1.9 ? 'panic' : 'cheer', t); r.lo.rotation.y = t > 3.0 ? .2 : ROT_X;
  camMove(seg(t, 0, 1.3), [[1.5, 17, 6], [1.5, 0, 0]], [[-8, 4.2, 15], [1.0, 2.6, 0]], 44, 44, shakeAt(t, 1.8, .6, .25), t);
  card(540, 330, 'STRAP ON A ROCKET', 'what could go wrong?', C.purple, back(seg(t, .1, .4)));
  tracker('LEVEL', 3, 6, 1);
  speech(560, 760, 'WAIT!', back(seg(t, 2.3, 2.5)) * (1 - seg(t, 3.0, 3.2)), C.yellow);
});
CUE('03', [[.1, 'pop'], [.5, 'click', .7], [.9, 'pop', .6], [1.3, 'hiss', .8], [1.8, 'whoosh', 1], [1.85, 'thud', .7], [2.3, 'boing', .5]]);

// 04 "No rocket. An electric engine, and a long line of wagons!"
SCENE3('04', 4.0, root => {
  envIndia(root, 'village'); sky3('#9fd8ff', '#fff3dc'); track3(root, 300, 0, -1); masts3(root, -96, 60, 12, 5.8, -1);
  const loco = elecLoco3(); const cars = [0, 1, 2, 3, 4, 5, 6].map(k => wagon3({kind: 'open', color: ['#8a5a32', '#6b4f3a'][k % 2], seed: k}));
  const tr = train3(root, loco, cars, 0, -1); const lo = put(lo3d({outfit: 'kurta'}), -1.5, RAIL_Y + 3.9, 0, loco);
  return {tr, loco, lo};
}, (t, r) => {
  const pop = back(seg(t, -.2, .45)); r.tr.scale.setScalar(Math.max(.001, pop));
  r.loco.userData.panto.scale.y = Math.max(.05, ease(seg(t, .6, 1.1)));
  const x = t * 3.2; r.tr.position.x = x; spinTrain(r.tr, x);
  lo3dPose(r.lo, 'dance_robot', t);
  camOrbit([x - 2.5, 3.2, -1], 21, lerp(.9, -.5, ease(seg(t, 0, 4))), lerp(7, 3, seg(t, 0, 4)), 42);
  card(540, 330, 'GO ELECTRIC', 'one engine, many wagons', C.orange, back(seg(t, .1, .4)));
  tracker('LEVEL', 4, 6, 1);
});
CUE('04', [[.1, 'pop'], [.2, 'whoosh', .6], [.7, 'click', .6], [1.0, 'hiss', .4], [1.3, 'engine', .5], [2.4, 'tick', .3], [3.2, 'tick', .3]]);

// 05 "Passenger trains in the way? Lay freight-only tracks: over two thousand eight hundred kilometres!"
SCENE3('05', 5.0, root => {
  sky3('#8fd3ff', '#fff3dc'); ground3(root, '#b9c97a');
  track3(root, 400, 0, -5); const pass = train3(root, elecLoco3({color: '#3d6ea8'}), [coach3(), coach3(), coach3(), coach3()], 0, -5);
  const ft = track3(root, 400, 0, 3); ft.scale.set(1, 1, .001);
  const fr = train3(root, elecLoco3(), [0, 1, 2, 3, 4, 5].map(k => wagon3({kind: 'open', color: ['#8a5a32', '#6b4f3a'][k % 2], seed: k})), -30, 3);
  for (let k = -12; k <= 12; k++) put(box3(.12, 1, .12, '#c6ccd2'), k * 4, .5, -.9, root);
  put(box3(100, .08, .06, '#c6ccd2'), 0, .9, -.9, root);
  const sg = sign3(root, 'FREIGHT ONLY', 14, 6.4, 0, '#1f7a4a'); sg.scale.setScalar(1.3);
  [[-14, -14], [12, -16], [-26, 12], [24, 14], [2, 16]].forEach(([x, z]) => neem3(root, x, z, 1.1));
  return {pass, ft, fr};
}, (t, r) => {
  const px = 2 - t * 9; r.pass.position.x = px; r.pass.rotation.y = Math.PI; spinTrain(r.pass, px);
  const lay = ease(seg(t, 1.6, 2.4)); r.ft.scale.z = Math.max(.001, lay);
  const fx = -30 + ease(seg(t, 2.2, 5.0)) * 34; r.fr.position.x = fx; spinTrain(r.fr, fx);
  camMove(seg(t, 0, 5.0), [[2, 24, 14], [0, 0, -1]], [[16, 9, 22], [-2, 1.5, 0]], 44, 42);
  card(540, 330, 'FREIGHT-ONLY TRACKS', 'no waiting for passenger trains', C.green, back(seg(t, .1, .4)));
  tracker('LEVEL', 5, 6, 1);
  withAlpha(seg(t, 2.4, 2.7), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(270, 1040, 540, 190, 40); ctx.fill();
    const n = countTo(0, 2800, easeOut(seg(t, 2.5, 4.4))); txt(540, 1150, `${n.toLocaleString('en-IN')}${n >= 2800 ? '+' : ''} KM`, 86, C.ink); txt(540, 1200, 'OF FREIGHT CORRIDORS', 30, C.muted); });
});
CUE('05', [[.1, 'pop'], [.3, 'whoosh', .6], [1.6, 'thud', .6], [2.0, 'click', .6], [2.5, 'tick', .3], [3.1, 'tick', .3], [3.7, 'tick', .3], [4.4, 'ding', .7]]);

// 06 "More boxes? Stack them two high... and raise the wires above seven metres!"  (Pidge on a mast)
SCENE3('06', 4.8, root => {
  envIndia(root, 'village'); sky3('#9fd8ff', '#fff3dc'); track3(root, 300, 0, -1);
  const masts = []; for (let x = -48; x <= 36; x += 14) masts.push(mast3(root, x, -3.4, 5.8, -1));
  const wire = wire3(root, -48, 36, 5.8, -1);
  const cars = [0, 1, 2, 3].map(k => wagon3({kind: 'flat', stack: 2, seed: k}));
  const tr = train3(root, elecLoco3(), cars, 6, -1); const lo = put(lo3d({outfit: 'kurta'}), 0, RAIL_Y + 1.18 + 5.2, 0, cars[0]);
  const pid = pidge3d(root, masts[3].position.x, 6.6, -3.4, 1.2);
  return {tr, cars, masts, wire, lo, pid};
}, (t, r) => {
  const drop = seg(t, .6, 1.4);
  r.cars.forEach((c, k) => { const p = ease(seg(t, .6 + k * .15, 1.1 + k * .15)); const top = c.userData.conts[1]; top.position.y = RAIL_Y + 1.18 + 2.6 + (1 - p) * 6; top.visible = p > 0; });
  const lift = ease(seg(t, 1.8, 2.8)), h = lerp(5.8, 7.6, lift);
  r.masts.forEach(m => m.scale.y = h / 5.8); r.wire.position.y = h; r.pid.position.y = 6.6 * h / 5.8;
  r.lo.visible = drop >= 1; lo3dPose(r.lo, t > 2.9 ? 'dance_spin' : 'cheer', t);
  r.tr.userData.cars[0].userData.panto.scale.y = Math.max(.05, lerp(1, 1.55, lift));
  camMove(seg(t, 0, 4.8), [[8, 1.2, 12], [-3, 3.4, -1]], [[9, 5.0, 19], [-4, 4.4, -1]], 46, 44);
  card(540, 330, 'STACK TWO HIGH', 'then lift the wires', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 6, 6, 1);
  withAlpha(seg(t, 2.0, 2.3), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(700, 560, 300, 170, 36); ctx.fill();
    txt(850, 660, lift >= 1 ? '7 M+' : `${lerp(5.8, 7.4, lift).toFixed(1)} M`, 70, lift >= 1 ? C.green : C.ink); txt(850, 705, 'WIRE HEIGHT', 26, C.muted); });
  tick(950, 560, back(seg(t, 2.8, 3.1)));
});
CUE('06', [[.1, 'pop'], [.7, 'thud', .6], [.85, 'thud', .6], [1.0, 'thud', .6], [1.15, 'thud', .6], [1.8, 'whoosh', .5], [2.8, 'ding', .7], [3.0, 'boing', .4]]);

// 07 "And one long double-stack train carries about two hundred seventy trucks' worth!"
SCENE3('07', 5.2, root => {
  envIndia(root, 'highway'); track3(root, 900, -300, -8);
  const cars = []; for (let k = 0; k < 30; k++) cars.push(wagon3({kind: 'flat', stack: 2, seed: k, ribs: false}));
  const tr = train3(root, elecLoco3(), cars, 0, -8); wire3(root, -500, 60, 7.6, -8);
  for (let x = -480; x <= 40; x += 40) mast3(root, x, -5.6, 7.6, 1);
  const trucks = [0, 1, 2, 3, 4].map(k => put(indiaTruck3({cab: TRUCK_ART[k], tarp: ['#1f9d55', '#3d6ea8'][k % 2]}), 10 - k * 11, 0, -1.8, root));
  return {tr, trucks};
}, (t, r) => {
  const x = t * 4; r.tr.position.x = x; spinTrain(r.tr, x);
  r.trucks.forEach((tk, k) => { const tx = 10 - k * 11 + t * 3; tk.position.x = tx; tk.userData.wheels.forEach(w => spinWheel(w, tx / .52)); });
  const pull = ease(seg(t, .2, 5.0));
  cam([lerp(x + 14, x + 40, pull), lerp(6, 34, pull), lerp(16, 46, pull)], [lerp(x - 2, x - 60, pull), 2, -8], lerp(40, 46, pull));
  card(540, 330, '1 TRAIN, 1.5 KM', 'double-stacked, end to end', C.red, back(seg(t, .1, .4)));
  withAlpha(seg(t, 1.8, 2.1), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(250, 1040, 580, 190, 40); ctx.fill();
    const n = countTo(0, 270, easeOut(seg(t, 1.9, 4.2))); txt(540, 1150, `= ~${n} TRUCKS`, 66, n >= 270 ? C.green : C.ink); txt(540, 1200, "WORTH OF CARGO", 30, C.muted); });
  tracker('LEVEL', 6, 6, 1);
});
CUE('07', [[.1, 'pop'], [.3, 'engine', .5], [1.9, 'tick', .3], [2.5, 'tick', .3], [3.1, 'tick', .3], [3.7, 'honk', .4], [4.2, 'ding', .7]]);

// 08 payoff "You built a freight train! Now... where's that handcart?"
SCENE3('08', 4.2, root => {
  envIndia(root, 'village'); S3.background = null; sky3('#ffb877', '#ffe3c2');
  track3(root, 400, 0, -2); track3(root, 30, 4, 3.4);
  const cars = [0, 1, 2, 3, 4, 5].map(k => wagon3({kind: 'flat', stack: 2, seed: k + 3}));
  const tr = train3(root, elecLoco3(), cars, 0, -2); const lo = put(lo3d({outfit: 'kurta'}), 0, RAIL_Y + 1.18 + 5.2, 0, cars[0]); lo.rotation.y = .4;
  const cart = put(handcart3(), 6, 0, 3.4, root); const conf = makeConfetti(root, 90, MARIGOLD);
  return {tr, lo, cart, conf};
}, (t, r) => {
  const N = 4.2, x = -6 + t * 3.5; r.tr.position.x = x; spinTrain(r.tr, x);
  lo3dPose(r.lo, 'bhangra', t);
  driveConfetti(r.conf, t, .2, [x - 10, 13, -2], 16);
  const q = ease(seg(t, 2.0, 3.4)); camOrbit([lerp(x - 6, 6, q), lerp(4.2, 1.6, q), lerp(-2, 3.4, q)], lerp(26, 9, q), lerp(1.0, .7, ease(seg(t, 0, N))), lerp(3, 2.6, q), 42);
  card(540, 330, 'YOU BUILT IT!', 'a freight train, from a handcart', C.green, back(seg(t, .2, .5)) * (1 - seg(t, 3.6, 3.8)));
  qBubble(540, 640, 'STEAM OR ELECTRIC?', back(seg(t, 1.3, 1.6)) * (1 - seg(t, 2.6, 2.8)) * .7);
  followCard(t, 2.0, 32);
  loopCut(t, N, '01', .2);
});
CUE('08', [[.2, 'chime', .7], [.3, 'pop'], [1.3, 'pop'], [2.0, 'pop', .8], [2.6, 'boing', .5], [3.7, 'whoosh', .7]]);
