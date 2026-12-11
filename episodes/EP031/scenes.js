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
// EP031 - How to build an Indian truck, starting from a bullock cart (format "3d", India kit in lib3d.js)
// Village -> city jam -> highway -> Golden Quadrilateral -> toll plaza -> payoff. Lo in a kurta; bhangra on the truck roof (04, 07).
// Bizarre beats: the bull puts on sunglasses and walks off on holiday (02); a horn so loud the traffic slides apart (03).
// Pidge on the toll plaza canopy (shot 06). LEVEL n/5 tracker.
const ROT_X = Math.PI / 2;
function car3(col = '#4f8fd9') { const g = new THREE.Group(); put(box3(3.6, .8, 1.7, col, {outline: .02}), 0, .7, 0, g); put(box3(1.9, .6, 1.5, '#bfe3ff', {outline: .02}), -.2, 1.35, 0, g);
  const ws = [[1.2, .8], [1.2, -.8], [-1.2, .8], [-1.2, -.8]].map(([x, z]) => put(wheel3(.32, .2), x, .32, z, g)); g.userData.wheels = ws; return g; }
function ring3(root) { const r = mesh(new THREE.TorusGeometry(1, .12, 8, 40), '#ffffff', {shadow: false, opacity: .8}); r.rotation.y = Math.PI / 2; root.add(r); return r; }

// 01 "Step one: a bullock cart, a sack of rice, and one very patient bull!"
SCENE3('01', 4.4, root => {
  envIndia(root, 'village'); const cart = put(bullockCart3({sack: true, bull: true}), 0, 0, 0, root);
  const lo = put(lo3d({outfit: 'kurta'}), .9, 1.07, 0, root); lo.rotation.y = ROT_X; return {cart, lo};
}, (t, r) => {
  const x = t * .45; r.cart.position.x = x; r.lo.position.x = x + .7; r.cart.userData.wheels.forEach(w => spinWheel(w, x / .8));
  bullWalk(r.cart.userData.bull, t, 5); lo3dPose(r.lo, 'sit', t);
  camMove(seg(t, 0, 4.4), [[9.5, 1.8, 10.5], [2.6, 1.3, 0]], [[11, 3.6, 14], [3.0, 1.2, 0]], 40, 40);
  card(540, 215, 'BUILD A TRUCK', 'Indian style, from a bullock cart', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 5, 1);
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.6, 'tick', .3], [1.4, 'tick', .3], [2.2, 'tick', .3], [3.2, 'boing', .4]]);

// 02 "The bull wants a holiday? Bolt on an engine!"
SCENE3('02', 3.6, root => {
  envIndia(root, 'village'); const cart = put(bullockCart3({sack: true}), 0, 0, 0, root);
  const bull = put(bull3({shades: true}), 3.4, 0, 0, root); const eng = group3(cart, -.9, 1.07, 0);
  put(box3(.8, .6, .9, '#4a7a5a', {outline: .04}), 0, .3, 0, eng); const ex = cyl3(.06, .06, .8, '#5b636b'); ex.position.set(-.3, .9, .3); eng.add(ex);
  const lo = put(lo3d({outfit: 'kurta'}), .9, 1.07, 0, root); lo.rotation.y = ROT_X; const puffs = makePuffs(root, 7);
  return {cart, bull, eng, lo, puffs};
}, (t, r) => {
  const turn = ease(seg(t, .2, .7)), walk = seg(t, .7, 3.6);
  r.bull.rotation.y = -turn * 1.3; r.bull.position.set(3.4 + walk * 1.5, 0, walk * 7); bullWalk(r.bull, t, walk > 0 ? 8 : 0);
  const es = back(seg(t, 1.2, 1.5)); r.eng.scale.setScalar(Math.max(.001, es)); r.eng.position.y = 1.07 + (1 - seg(t, 1.2, 1.45)) * 2;
  const go = seg(t, 1.9, 3.6), x = easeIn(go) * 9; r.cart.position.x = x; r.cart.userData.wheels.forEach(w => spinWheel(w, x / .8));
  r.lo.position.x = x + .7; lo3dPose(r.lo, go > 0 ? 'cheer' : 'sit', t);
  drivePuffs(r.puffs, t, x - 1.2, 2.2, .3, [-1, 0], go > 0 ? 1 : 0);
  const cx = lerp(1.5, x + 1, go);
  cam([cx + 3, 2.6, 12], [cx, 1.4, 1.5], 40, shakeAt(t, 1.45, .3, .08), t);
  card(540, 215, 'BOLT ON AN ENGINE', 'the bull is on holiday', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 5, 1);
  speech(760, 640, 'BYE!', back(seg(t, .6, .9)) * (1 - seg(t, 1.6, 1.8)), C.yellow);
});
CUE('02', [[.1, 'pop'], [.6, 'boing', .5], [1.2, 'whoosh', .5], [1.45, 'thud', .7], [1.6, 'click', .5], [1.9, 'engine', .8]]);

// 03 "Traffic jam? Easy! Build a horn so loud it parts the whole road!"
SCENE3('03', 4.8, root => {
  envIndia(root, 'city'); const cart = put(bullockCart3({sack: true}), -6, 0, 0, root);
  const horn = group3(cart, .6, 1.1, 0); const hc = cone3(.9, 2.2, '#f2c14e', {outline: .03, seg: 24}); hc.rotation.z = -Math.PI / 2; hc.position.x = 1.1; horn.add(hc); put(ball3(.3, '#e2483d'), -.1, 0, 0, horn);
  const autos = [[0, .9, '#1f9d55'], [3.5, -1.2, '#1f9d55'], [6.5, 1.0, '#2b3a67'], [9.5, -.8, '#1f9d55']].map(([x, z, c]) => { const a = put(autoRickshaw3({body: c}), x, 0, z, root); a.userData.z0 = z; return a; });
  const cows = [[1.8, -.2], [8, .2]].map(([x, z]) => { const c = put(bull3({color: '#f4f1ea', horn: '#8a5a32'}), x, 0, z, root); c.rotation.y = 1.3; c.userData.z0 = z; return c; });
  const lo = put(lo3d({outfit: 'kurta'}), -5.6, 1.07, -.2, root); const ring = ring3(root);
  return {cart, horn, autos, cows, lo, ring};
}, (t, r) => {
  const hs = back(seg(t, 1.0, 1.4)); r.horn.scale.setScalar(Math.max(.001, hs));
  const blast = seg(t, 2.0, 3.0), push = easeOut(blast);
  r.autos.forEach((a, k) => { a.position.z = a.userData.z0 + Math.sign(a.userData.z0) * push * 4.5; a.rotation.y = Math.sign(a.userData.z0) * push * .5 * (k % 2 ? 1 : -1); });
  r.cows.forEach(c => { c.position.z = c.userData.z0 + (c.userData.z0 >= 0 ? 1 : -1) * push * 5; c.rotation.y = 1.3 + push * 2; });
  r.ring.position.set(-3.6 + blast * 10, 1.6, 0); r.ring.scale.setScalar(.5 + blast * 5); r.ring.visible = blast > 0 && blast < 1;
  lo3dPose(r.lo, t > 3.0 ? 'bhangra' : t > 2.0 ? 'cheer' : 'panic', t); r.lo.rotation.y = .4;
  camMove(seg(t, 0, 2.0), [[4, 22, 8], [2, 0, 0]], [[-13, 3.6, 9], [-2, 1.6, 0]], 44, 42, shakeAt(t, 2.0, .5, .3), t);
  card(540, 215, 'TRAFFIC JAM?', 'build a horn so loud...', C.purple, back(seg(t, .1, .4)));
  tracker('LEVEL', 3, 5, 1);
  speech(540, 600, 'HOOONK!', back(seg(t, 2.0, 2.2)) * (1 - seg(t, 3.0, 3.2)), C.yellow);
});
CUE('03', [[.1, 'pop'], [.3, 'honk', .4], [.7, 'honk', .3], [1.0, 'pop'], [2.0, 'honk', 1], [2.05, 'whoosh', .9], [2.3, 'thud', .6], [3.0, 'chime', .5]]);

// 04 "Paint it every colour, and on the back: Horn OK Please... honk before you overtake!"
SCENE3('04', 5.4, root => {
  envIndia(root, 'highway'); const tr = put(indiaTruck3(), 0, 0, -1.8, root); const lo = put(lo3d({outfit: 'kurta'}), -1.5, 3.6, -1.8, root);
  const car = put(car3('#e2483d'), -9, 0, -1.8, root); return {tr, lo, car};
}, (t, r) => {
  const pop = back(seg(t, .1, .7)); r.tr.scale.setScalar(Math.max(.001, pop)); r.tr.rotation.y = (1 - seg(t, .1, .7)) * 2;
  r.tr.userData.charm.rotation.x = Math.sin(t * 6) * .3;
  const pass = ease(seg(t, 3.2, 5.2)); r.car.position.set(-9 + pass * 18, 0, -1.8 + Math.sin(pass * Math.PI) * 3.6 * (pass < .5 ? 1 : 1)); if (pass > .5) r.car.position.z = -1.8 + 3.6 * Math.max(0, Math.sin(pass * Math.PI));
  r.car.userData.wheels.forEach(w => spinWheel(w, pass * 18 / .32));
  lo3dPose(r.lo, 'bhangra', t);
  camOrbit([-2, 2.4, -1.8], 15, lerp(.6, -1.25, ease(seg(t, .6, 3.0))), lerp(1, 0, seg(t, 0, 3)), 40);
  card(540, 215, 'PAINT IT ALL', 'Horn OK Please = honk to overtake', C.orange, back(seg(t, .1, .4)));
  tracker('LEVEL', 4, 5, 1);
  speech(380, 760, 'BEEP BEEP!', back(seg(t, 3.0, 3.3)) * (1 - seg(t, 4.3, 4.5)), C.yellow);
});
CUE('04', [[.1, 'pop'], [.2, 'whoosh', .7], [.7, 'chime', .6], [3.0, 'honk', .9], [3.3, 'whoosh', .6]]);

// 05 "Need a long road? The Golden Quadrilateral: almost six thousand kilometres!"
const GQ = [[0, -12], [6.5, -3], [2.5, 11], [-6, 3]];   // Delhi (north), Kolkata (east), Chennai (south), Mumbai (west): schematic, not a map
SCENE3('05', 4.2, root => {
  sky3('#8fd3ff', '#fff3dc'); ground3(root, '#b9c97a');
  for (let k = 0; k < 4; k++) { const [x0, z0] = GQ[k], [x1, z1] = GQ[(k + 1) % 4], L = Math.hypot(x1 - x0, z1 - z0);
    const rd = box3(L, .12, 1.1, '#f2c14e', {glow: '#f2c14e', gi: .35}); rd.position.set((x0 + x1) / 2, .06, (z0 + z1) / 2); rd.rotation.y = -Math.atan2(z1 - z0, x1 - x0); root.add(rd); }
  ['DELHI', 'KOLKATA', 'CHENNAI', 'MUMBAI'].forEach((n, k) => { const [x, z] = GQ[k]; put(cyl3(.5, .5, .4, '#e2483d', {outline: .04}), x, .2, z, root); const off = [[0, 2.6], [-1.2, -1.4], [0, 2.4], [1.8, -1.4]][k]; const sg = sign3(root, n, x + off[0], z + off[1], 0, '#1f7a4a'); sg.scale.setScalar(1.4); sg.rotation.x = -1.0; });
  [[-6, -6], [6, 5], [-3, 9], [9, -9], [-13, -8], [14, 8]].forEach(([x, z]) => neem3(root, x, z, .8));
  const tr = put(indiaTruck3(), 0, 0, 0, root); tr.scale.setScalar(.5); return {tr};
}, (t, r) => {
  const p = seg(t, .3, 4.0) * 4, k = Math.min(3, Math.floor(p)), f = p - k, [x0, z0] = GQ[k], [x1, z1] = GQ[(k + 1) % 4];
  r.tr.position.set(lerp(x0, x1, f), .1, lerp(z0, z1, f)); r.tr.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
  camOrbit([.5, 0, -3], 14, lerp(-.15, .15, ease(seg(t, 0, 4.2))), lerp(50, 46, seg(t, 0, 4.2)), 44);
  ctx.fillStyle = 'rgba(255,255,255,.96)'; withAlpha(seg(t, .6, .9), () => { rr(300, 1060, 480, 180, 40); ctx.fill(); txt(540, 1165, `~${countTo(0, 6000, easeOut(seg(t, .7, 2.8))).toLocaleString('en-IN')} KM`, 86, C.ink); txt(540, 1215, 'OF HIGHWAY', 30, C.muted); });
  card(540, 215, 'GOLDEN QUADRILATERAL', '4 big cities, 1 loop', C.green, back(seg(t, .1, .4)));
});
CUE('05', [[.1, 'pop'], [.3, 'engine', .4], [.7, 'tick', .3], [1.3, 'tick', .3], [1.9, 'tick', .3], [2.8, 'ding', .6]]);

// 06 "Toll queue? A FASTag sticker cut the wait from twelve minutes to under one!"  (Pidge on the canopy)
SCENE3('06', 4.8, root => {
  envIndia(root, 'highway'); const plaza = tollPlaza3(root, 0, 0, 3);
  const tr = put(indiaTruck3({fastag: true}), -9, 0, -.6, root);
  const queue = [[-20, 3.6, '#3d6ea8'], [-29, 3.6, '#e2483d'], [-20, -4.8, '#8e6bd1']].map(([x, z, c]) => put(indiaTruck3({cab: c, tarp: '#3d6ea8'}), x, 0, z, root));
  pidge3d(root, .6, 6.45, 2.5, 1.3); return {plaza, tr};
}, (t, r) => {
  const tag = seg(t, 1.6, 2.0); r.tr.userData.tag.material = mat('#ffffff', {glow: '#4f8fd9', gi: tag > 0 ? 1.2 : 0});
  const lift = ease(seg(t, 2.2, 2.7)); r.plaza.userData.arms[1].rotation.x = -lift * 1.4;
  const x = -9 + lerp(0, 4.5, ease(seg(t, 0, 1.4))) + easeIn(seg(t, 2.6, 4.8)) * 14; r.tr.position.x = x; r.tr.userData.wheels.forEach(w => spinWheel(w, x / .52));
  camMove(seg(t, 0, 4.8), [[17, 4.5, 10], [-3, 2.4, -.6]], [[15, 3.2, 8], [2, 2.4, -.6]], 42, 42);
  const p = seg(t, .6, 2.4);
  withAlpha(seg(t, .4, .7), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(280, 400, 520, 200, 40); ctx.fill();
    txt(540, 510, p < 1 ? `${Math.round(lerp(12, 1, easeOut(p)))} MIN` : '< 1 MIN', 96, p < 1 ? C.red : C.green); txt(540, 570, 'AVERAGE WAIT AT THE TOLL', 26, C.muted); });
  card(540, 215, 'FASTAG', 'the toll paid by a sticker', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 5, 5, 1);
  tick(880, 420, back(seg(t, 2.4, 2.7)));
});
CUE('06', [[.1, 'pop'], [.6, 'tick', .4], [1.0, 'tick', .4], [1.6, 'ding', .7], [2.2, 'click', .7], [2.6, 'engine', .6]]);

// 07 payoff "Congratulations... you built an Indian truck! Now, where's that bull?"
SCENE3('07', 4.4, root => {
  envIndia(root, 'highway'); S3.background = null; sky3('#ffb877', '#ffe3c2');
  const tr = put(indiaTruck3(), 0, 0, -1.8, root); const lo = put(lo3d({outfit: 'kurta'}), 0, 3.6, -1.8, root); lo.rotation.y = .5;
  const bull = put(bull3({shades: true}), -14, 0, 1.6, root); const conf = makeConfetti(root, 90, MARIGOLD); return {tr, lo, bull, conf};
}, (t, r) => {
  const N = 4.4, x = -4 + t * 2.4; r.tr.position.x = x; r.tr.userData.wheels.forEach(w => spinWheel(w, x / .52)); r.lo.position.x = x - 1.5;
  r.tr.userData.charm.rotation.x = Math.sin(t * 6) * .3; lo3dPose(r.lo, 'bhangra', t);
  r.bull.position.x = x - 10 + easeOut(seg(t, 2.4, 4.0)) * 6; bullWalk(r.bull, t, 11);
  driveConfetti(r.conf, t, .2, [x, 12, -1], 14);
  camOrbit([x - 1.5, 2.8, -1], 22, lerp(1.0, .55, ease(seg(t, 0, N))), lerp(1, 3.5, seg(t, 0, N)), 40);
  card(540, 215, 'YOU BUILT IT!', 'an Indian truck, from a bullock cart', C.green, back(seg(t, .2, .5)) * (1 - seg(t, 3.7, 3.9)));
  qBubble(540, 560, 'TRUCK OR TRAIN?', back(seg(t, 1.5, 1.8)) * (1 - seg(t, 2.9, 3.1)) * .7);
  followCard(t, 2.0, 31);
  loopCut(t, N, '01', .2);
});
CUE('07', [[.2, 'chime', .7], [.3, 'pop'], [1.5, 'pop'], [2.0, 'pop', .8], [2.4, 'boing', .5], [3.9, 'whoosh', .7]]);
