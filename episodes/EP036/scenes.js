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
// EP036 (15 Dec 2026) - Hot lunch, 40 km across Mumbai, by one o'clock: one tiffin becomes the dabbawala relay (format "3d", India kit + dabba kit)
// Story: goal (Aai's dal to Lo's sister on her first day, 40 km, lunch at 1) -> bicycle stuck in traffic -> CATAPULT (joke) -> into the sea ->
// spare tiffin + local train -> every mother hands him a tiffin -> hundreds of identical boxes, low point -> lid code (real) -> train stops for seconds ->
// crates of 40, loaded in under 40 s (real) -> 5,000 dabbawalas, up to 2 lakh lunches a day (real) -> 12:50, still warm -> a happy fish has tiffin #1.
// Lo in a kurta: floss at the catapult (04), robot dance on the sorted tiffins (09), bhangra outside the office (13). Pidge on the luggage-van roof (11). LEVEL n/5.
const ROT_X = Math.PI / 2;
const SIS = {outfit: 'kurta', suit: '#f28bb0', pants: '#f4f1ea', hair: true};
const AUNTIES = ['#e2483d', '#8e6bd1', '#2fb39a', '#f2c14e', '#f28a2e'];
const LID = ['#e2483d', '#4f8fd9', '#1f9d55', '#f2c14e', '#8e6bd1'];
function car3(col = '#4f8fd9') { const g = new THREE.Group(); put(box3(3.6, .8, 1.7, col, {outline: .02}), 0, .7, 0, g); put(box3(1.9, .6, 1.5, '#bfe3ff', {outline: .02}), -.2, 1.35, 0, g);
  const ws = [[1.2, .8], [1.2, -.8], [-1.2, .8], [-1.2, -.8]].map(([x, z]) => put(wheel3(.32, .2), x, .32, z, g)); g.userData.wheels = ws; return g; }
// hang a tiffin from Lo's right hand
function holdTiffin(lo, tf) { lo.userData.rig.armR.add(tf); tf.position.set(0, -.98, 0); return tf; }
// Lo on a bicycle (seat at .86): returns {bike, lo}
function rider(parent, x, z, o = {}) { const bike = put(bicycle3(o.col), x, 0, z, parent); const lo = put(lo3d(o.lo || {outfit: 'kurta'}), -.15, .45, 0, bike); lo.rotation.y = ROT_X; return {bike, lo}; }
function pedal(r, t) { lo3dPose(r.lo, 'sit', t); r.lo.userData.rig.legL.rotation.x = -1.2 + Math.sin(t * 9) * .35; r.lo.userData.rig.legR.rotation.x = -1.2 - Math.sin(t * 9) * .35;
  r.lo.userData.rig.armL.rotation.x = r.lo.userData.rig.armR.rotation.x = -1.2; }
// big HUD number box (white, centred)
function numBox(y, big, small, col, a) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(250, y - 110, 580, 200, 40); ctx.fill();
  txt(540, y + 5, big, 92, col); txt(540, y + 60, small, 28, C.muted); }); }
// a station floor full of identical tiffins: returns list of {obj, i, j}
function tiffinField(root, nx = 16, nz = 12, gap = .42, cols = null) { const a = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = cols ? (i * 7 + j * 3) % cols.length : 0; const o = put(tiffinLite(cols ? cols[c] : null), (i - (nx - 1) / 2) * gap, 0, (j - (nz - 1) / 2) * gap, root); a.push({o, i, j, c, p0: [o.position.x, o.position.z]}); }
  return a; }
function stationFloor(root, name) { sky3('#9fd8ff', '#fff3dc'); ground3(root, '#cfc6b4');
  if (name) { const b = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshBasicMaterial({map: textTexture(name, '#22313f', '#f2c14e', 1024, 220)})); b.position.set(0, 4.2, -6); root.add(b);
    [-2.1, 2.1].forEach(x => put(cyl3(.08, .08, 4.6, '#22313f'), x, 2.3, -6.05, root)); }
  put(box3(60, .25, 4.6, '#2fb39a', {outline: .005}), 0, 6.0, -8, root); for (let k = -24; k <= 24; k += 8) put(cyl3(.12, .12, 6, '#2fb39a'), k, 3, -8, root); }
function localTrain(root, x, z, n = 3) { const cars = []; for (let k = 0; k < n; k++) cars.push(coach3(LOCAL_COLS[0]));
  const tr = train3(root, cars[0], cars.slice(1), x, z); return tr; }

// 01 "This tiffin holds Aai's dal and rotis, for Lo's sister. It's her first day at a new job."
SCENE3('01', 6.4, root => {
  envIndia(root, 'city'); put(box3(1.4, .8, .9, '#a8754a', {outline: .02}), 0, .4, 2.2, root);
  const tf = put(tiffin3({code: null}), 0, .8, 2.2, root); tf.scale.setScalar(1.3);
  const steam = makePuffs(root, 6, '#ffffff');
  const lo = put(lo3d({outfit: 'kurta'}), 1.3, 0, 1.6, root); lo.rotation.y = -.5;
  return {tf, steam, lo};
}, (t, r) => {
  drivePuffs(r.steam, t * .6, 0, 1.25, 2.2, [0, .05], 1, .12);
  lo3dPose(r.lo, t > 3.2 ? 'point' : 'idle', t); if (t > 3.2) { r.lo.userData.rig.armR.rotation.x = -.9; r.lo.userData.rig.armR.rotation.z = -.5; }
  camMove(seg(t, 0, 6.0), [[.55, 1.25, 3.4], [0, 1.15, 2.2]], [[2.4, 2.1, 7.6], [.75, 1.15, 1.9]], 40, 40);
  card(540, 330, 'BUILD A LUNCH RELAY', 'starting from one tiffin', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 5, 1);
  pill(540, 1180, "FOR HIS SISTER'S FIRST DAY", C.orange, back(seg(t, 3.0, 3.3)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [1.2, 'ding', .4], [3.0, 'pop', .6]]);

// 02 "Forty kilometres across Mumbai. Lunch is at one."
SCENE3('02', 3.2, root => {
  envIndia(root, 'city'); const lo = put(lo3d({outfit: 'kurta'}), -3, 0, 1.5, root); lo.rotation.y = ROT_X; const tf = holdTiffin(lo, tiffin3());
  sign3(root, 'CHURCHGATE 40 KM', 5, -2.5, 0); return {lo, tf};
}, (t, r) => {
  const x = -3 + t * 1.2; r.lo.position.x = x; lo3dPose(r.lo, 'walk', t); r.lo.userData.rig.armR.rotation.x = 0;
  camMove(seg(t, 0, 3.2), [[x, 24, 5], [x + 1, 0, 0]], [[x - 2.5, 4.0, 8.5], [x + 2.2, 2.0, 0]], 42, 42);
  numBox(1040, '40 KM', 'LUNCH IS AT 1:00', C.red, seg(t, .1, .35));
  tracker('LEVEL', 1, 5, 1);
});
CUE('02', [[.1, 'pop'], [1.6, 'tick', .4], [2.0, 'tick', .4], [2.4, 'tick', .4]]);

// 03 "So Lo pedals, into a wall of honking traffic."
SCENE3('03', 3.4, root => {
  envIndia(root, 'city'); const rd = rider(root, -6, 2.6); holdTiffin(rd.lo, tiffin3()).scale.setScalar(.8);
  const jam = [];
  [[1, 2.6, 'auto'], [6.5, 2.6, 'car', '#e2483d'], [-1, -1.8, 'truck'], [10, -1.8, 'auto'], [12, 2.6, 'car', '#8e6bd1'], [-9, -1.8, 'car', '#f2c14e'], [17, 2.6, 'auto']].forEach(([x, z, k, c]) => {
    const v = put(k === 'auto' ? autoRickshaw3() : k === 'truck' ? indiaTruck3() : car3(c), x, 0, z, root); jam.push(v); });
  return {rd, jam};
}, (t, r) => {
  const x = -6 + 4.2 * easeOut(seg(t, 0, 1.6)); r.rd.bike.position.x = x; r.rd.bike.userData.wheels.forEach(w => spinWheel(w, x / .33));
  if (t < 1.6) pedal(r.rd, t); else lo3dPose(r.rd.lo, 'panic', t); r.rd.lo.position.y = t < 1.6 ? .45 : .45;
  r.jam.forEach((v, k) => { v.position.x += 0; v.rotation.z = (t > 1.7 && k % 2) ? Math.sin(t * 30 + k) * .01 : 0; });
  cam([x + .9, 1.9, 8.6], [x + .4, 1.2, 2.6], 42, shakeAt(t, 1.7, .3, .05), t);
  card(540, 330, 'A WALL OF TRAFFIC', 'honk honk honk', C.red, back(seg(t, 1.6, 1.9)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('03', [[.1, 'whoosh', .6], [1.6, 'honk', .8], [1.9, 'honk', .6], [2.3, 'honk', .7], [2.7, 'honk', .5]]);

// 04 "So he builds a catapult, and fires lunch over the rooftops."  (absurd step)
function rooftop(root) { sky3('#ffcf8a', '#fff1d6'); put(box3(14, .4, 10, '#d8cfc0', {outline: .005}), 0, -.2, 0, root);
  [[-7, 0, .25, 10], [7, 0, .25, 10], [0, -5, 14, .25], [0, 5, 14, .25]].forEach(([x, z, w, d]) => put(box3(w, .8, d, '#efe6d6'), x, .4, z, root));
  put(cyl3(.8, .8, 1.6, '#3a3f45', {outline: .02}), -5, 1.2, -3.5, root);
  const below = group3(root, 0, -4, 0); cityBlock3(below, -4, -16, 5); cityBlock3(below, 12, -24, 5); cityBlock3(below, -16, -30, 6); cityBlock3(below, 4, -40, 6); }
SCENE3('04', 4.0, root => {
  rooftop(root); const cat = put(catapult3(), 0, 0, 0, root); const tf = put(tiffin3(), 0, 0, 0, cat.userData.cup); tf.position.y = .05; tf.scale.setScalar(.9);
  const lo = put(lo3d({outfit: 'kurta'}), 1.7, 0, 1.3, root); lo.rotation.y = .3; return {cat, lo, tf};
}, (t, r) => {
  const pop = back(seg(t, .1, .6)); r.cat.scale.setScalar(Math.max(.001, pop)); r.cat.rotation.y = (1 - seg(t, .1, .6)) * 2.5;
  const fire = easeIn(seg(t, 3.0, 3.3)); r.cat.userData.arm.rotation.z = -1.0 + fire * 1.6 + (t < 3 ? -.05 * Math.sin(t * 8) * seg(t, 1, 3) : 0);
  r.tf.visible = t < 3.25;
  lo3dPose(r.lo, t > .8 && t < 2.9 ? 'dance_floss' : t >= 2.9 ? 'point' : 'idle', t);
  camOrbit([1.0, 1.3, .6], lerp(9, 7.5, ease(seg(t, 0, 4))), lerp(.7, .05, ease(seg(t, 0, 4))), lerp(.3, 1.4, seg(t, 0, 4)), 42, shakeAt(t, 3.2, .3, .08), t);
  card(540, 330, 'BUILD A CATAPULT', 'what could go wrong', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('04', [[.1, 'pop'], [.2, 'whoosh', .7], [.6, 'thud', .8], [3.1, 'crack', .8], [3.2, 'whoosh', 1]]);

// 05 "Into the Arabian Sea."
SCENE3('05', 2.4, root => {
  sky3('#8fd3ff', '#fff3dc'); const sea = sea3(root); coast3(root, -8, 'beach');
  cityBlock3(root, -12, -14, 6); cityBlock3(root, 14, -16, 4); palm3(root, 3, -10, 1.2); palm3(root, -3, -11, 1);
  const tf = put(tiffin3(), -14, 10, 0, root); tf.scale.setScalar(1.4); const spl = makePuffs(root, 8, '#ffffff'); return {sea, tf, spl};
}, (t, r) => {
  driveSea(r.sea, t); const p = seg(t, 0, 1.3);
  r.tf.position.set(lerp(-14, 6, p), 10 * (1 - p * p) + .1 - 6 * p * (1 - p) * 0 , 4 * p); r.tf.rotation.z = -p * 9; r.tf.visible = p < 1;
  drivePuffs(r.spl, t - 1.3, 6, .1, 4, [0, 0], t > 1.4 && t < 2.0 ? 1 : 0, .5);
  const c = r.tf.position; const fx = Math.min(c.x, 6);
  cam([fx - 2, 4, 16], [fx, Math.max(1.2, c.y * .7), 3], 44, shakeAt(t, 1.3, .35, .2), t);
  if (t > 1.25) { cam([4, 4, 16], [6, 1.2, 3], 44, shakeAt(t, 1.3, .35, .2), t); const [sx, sy] = toScreen(6, .4, 4); pxfx(ctx, 'water/splash', {x: sx, y: sy - 120, scale: 5, t: t - 1.3}); }
  card(540, 330, 'SPLASH', 'wrong destination', C.purple, back(seg(t, 1.35, 1.6)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('05', [[0, 'whoosh', .9], [1.3, 'thud', .7], [1.35, 'hiss', .6], [1.6, 'boing', .4]]);

// 06 "Luckily, Aai packed a spare. So, the local train."
SCENE3('06', 3.4, root => {
  sky3('#9fd8ff', '#fff3dc'); ground3(root, '#b9b09e'); platform3(root, 0, -3, 80, {name: 'BORIVALI', nameX: 4}); track3(root, 300, 0, 2.6);
  const lo = put(lo3d({outfit: 'kurta'}), 0, 1.0, -1.2, root); lo.rotation.y = -1.0; holdTiffin(lo, tiffin3());
  const tr = localTrain(root, 70, 2.6, 4); return {lo, tr};
}, (t, r) => {
  const p = easeOut(seg(t, .6, 3.2)); const x = lerp(70, 8, p); r.tr.position.x = x; spinTrain(r.tr, x);
  lo3dPose(r.lo, t < 1.4 ? 'idle' : 'cheer', t); if (t < 1.4) { r.lo.userData.rig.armR.rotation.x = -1.6 * back(seg(t, .1, .5)); }
  camMove(seg(t, 0, 3.4), [[-4.6, 2.2, .6], [0, 2.0, -1.1]], [[-6.2, 2.5, .5], [1.5, 2.0, -.3]], 40, 44);
  card(540, 330, 'THE LOCAL TRAIN', 'it flies past the traffic', C.green, back(seg(t, 1.6, 1.9)));
  pill(540, 1180, 'AAI PACKED A SPARE', C.orange, back(seg(t, .2, .5)) * (1 - seg(t, 1.5, 1.7)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('06', [[.2, 'pop', .7], [.6, 'whoosh', .6], [1.6, 'pop'], [2.4, 'hiss', .5]]);

// 07 "But word gets out. Every mother on the street hands Lo a tiffin."
SCENE3('07', 4.8, root => {
  envIndia(root, 'city'); const lo = put(lo3d({outfit: 'kurta'}), 0, 0, 2, root); lo.rotation.y = -.3;
  const aunts = AUNTIES.map((c, k) => { const a = put(lo3d({outfit: 'kurta', suit: c, pants: c, hair: true}), -2.2 - k * 1.2, 0, 2.6 + (k % 2) * .5, root); a.rotation.y = ROT_X; holdTiffin(a, tiffinLite()); return a; });
  const pile = []; for (let k = 0; k < 36; k++) { const tf = put(tiffinLite(), 0, 0, 0, root); const lay = Math.floor(k / 9), q = k % 9;
    tf.position.set(1.2 + (q % 3) * .3 + lay * .05, lay * .33, 1.6 + Math.floor(q / 3) * .3); pile.push(tf); }
  return {lo, aunts, pile};
}, (t, r) => {
  const n = Math.floor(seg(t, .9, 4.2) * 36); r.pile.forEach((tf, k) => { tf.visible = k < n; });
  r.aunts.forEach((a, k) => { a.position.x = -2.2 - k * 1.2 + seg(t, .5, 4.5) * 1.6; lo3dPose(a, 'walk', t + k); });
  lo3dPose(r.lo, t < 2.6 ? 'cheer' : 'panic', t);
  camMove(seg(t, 0, 4.8), [[-1, 2.2, 9], [-.5, 1.2, 2]], [[1.5, 2.6, 7.2], [.3, 1.2, 2]], 42, 40);
  pill(540, 360, 'WORD GETS OUT', C.orange, back(seg(t, .2, .5)) * (1 - seg(t, 2.4, 2.6)));
  numBox(560, 'HUNDREDS', 'of tiffins', C.red, seg(t, 3.0, 3.3));
  tracker('LEVEL', 3, 5, 1);
});
CUE('07', [[.4, 'chime', .5], [1.0, 'pop', .5], [1.5, 'pop', .5], [2.0, 'pop', .5], [2.5, 'pop', .6], [3.0, 'pop', .6], [3.4, 'pop', .7], [3.8, 'pop', .7], [4.1, 'boing', .5]]);

// 08 "Hundreds of steel boxes, all the same... and only one is his sister's."  (low point)
SCENE3('08', 4.8, root => {
  stationFloor(root, 'BORIVALI'); const f = tiffinField(root, 18, 14); const lo = put(lo3d({outfit: 'kurta'}), 0, 0, .2, root);
  f.forEach(e => { if (Math.abs(e.o.position.x) < .5 && Math.abs(e.o.position.z - .2) < .5) e.o.visible = false; }); return {f, lo};
}, (t, r) => {
  lo3dPose(r.lo, t < 2.6 ? 'panic' : 'sit', t); if (t >= 2.6) { r.lo.userData.rig.armL.rotation.x = r.lo.userData.rig.armR.rotation.x = -2.3; r.lo.userData.rig.head.rotation.x = .35; }
  camMove(seg(t, 0, 3.6), [[0, 2.6, 4.8], [0, 1.0, 0]], [[.5, 14, 7], [0, 0, 0]], 40, 44);
  card(540, 330, 'ALL THE SAME', 'which one is hers?', C.red, back(seg(t, .2, .5)));
  withAlpha(seg(t, 2.8, 3.1), () => { txt(540, 760, '?', 220, C.red); });
  tracker('LEVEL', 3, 5, 1);
});
CUE('08', [[.2, 'pop'], [1.2, 'whoosh', .5], [2.8, 'thud', .6], [3.0, 'boing', .3]]);

// 09 "So every lid gets a code: a colour for where it starts, a number for where it's going, a mark for the building and floor."
SCENE3('09', 8.6, root => {
  sky3('#9fd8ff', '#fff3dc'); ground3(root, '#cfc6b4'); const tf = put(tiffin3({code: {col: '#e2483d', num: '5', mark: 'B3'}}), 0, 0, 0, root); tf.scale.setScalar(2.2);
  const f = tiffinField(root, 18, 14, .42, LID); f.forEach(e => { e.o.position.z -= 9; e.p0[1] -= 9; });
  const order = f.filter(e => e.o.visible).sort((a, b) => a.c - b.c || a.i - b.i || a.j - b.j);
  order.forEach((e, k) => { const col = Math.floor(k / 14), row = k % 14; e.p1 = [(col - 8.5) * .42 + (e.c - 2) * .5, (row - 6.5) * .42 - 9]; e.p0[1] -= 0; });
  const lo = put(lo3d({outfit: 'kurta'}), 0, 0, -9, root); lo.visible = true; return {tf, f: order, lo};
}, (t, r) => {
  // sort the field into colour groups (rows by colour) once the code is explained
  const s = ease(seg(t, 6.6, 8.0));
  r.f.forEach(e => { e.o.position.x = lerp(e.p0[0], e.p1[0], s); e.o.position.z = lerp(e.p0[1], e.p1[1], s); });
  r.lo.position.set(1.2, 0, -5.6); r.lo.rotation.y = -.2;
  lo3dPose(r.lo, 'dance_robot', t);
  if (t < 6.7) { camOrbit([0, .55, 0], lerp(2.5, 2.2, seg(t, 0, 6.7)), lerp(-.3, .4, ease(seg(t, 0, 6.7))), 1.5, 34);
    const bandA = back(seg(t, .5, .8)), numA = back(seg(t, 2.6, 2.9)), markA = back(seg(t, 4.4, 4.7));
    const [bx, by] = toScreen(0, .6, .3), [nx, ny] = toScreen(0, .79, -.05), [mx, my] = toScreen(0, .79, .11);
    if (bandA > 0) { arrowPx(300, 980, bx - 10, by + 10, C.red, 10, seg(t, .5, .9)); pill(300, 1040, 'COLOUR = WHERE IT STARTS', C.red, bandA); }
    if (numA > 0) { arrowPx(300, 470, nx, ny - 10, C.blue, 10, seg(t, 2.6, 3.0)); pill(330, 420, "NUMBER = WHERE IT'S GOING", C.blue, numA); }
    if (markA > 0) { arrowPx(800, 560, mx + 10, my - 10, C.green, 10, seg(t, 4.4, 4.8)); pill(740, 610, 'BUILDING + FLOOR', C.green, markA); }
    if (t > 5.4) pxfx(ctx, 'pickups/collect-burst', {x: 540, y: 820, scale: 6, t: t - 5.4});
  } else { camMove(seg(t, 6.7, 8.6), [[1, 3.2, -1.5], [1.2, .8, -7]], [[2, 8.5, -.5], [.5, 0, -9]], 42, 44);
    pill(540, 1180, 'EVERY BOX KNOWS WHERE IT GOES', C.green, back(seg(t, 6.9, 7.2))); }
  tracker('LEVEL', 4, 5, 1);
});
CUE('09', [[.5, 'pop'], [2.6, 'pop'], [4.4, 'pop'], [5.4, 'chime', .8], [6.7, 'whoosh', .6]]);

// 10 "But the train stops for seconds."
SCENE3('10', 2.4, root => {
  sky3('#9fd8ff', '#fff3dc'); ground3(root, '#b9b09e'); platform3(root, 0, -3, 80, {name: 'BORIVALI', nameX: -6}); track3(root, 300, 0, 2.6);
  const tr = localTrain(root, 18, 2.6, 4); const lo = put(lo3d({outfit: 'kurta'}), 0, 1.0, -.8, root); lo.rotation.y = -1.1;
  const stack = []; for (let k = 0; k < 12; k++) stack.push(put(tiffinLite(LID[k % 5]), 0, 1.0 + k * .33, 0, lo)); return {tr, lo, stack};
}, (t, r) => {
  lo3dPose(r.lo, 'panic', t); r.lo.userData.rig.armL.rotation.z = -.6; r.lo.userData.rig.armR.rotation.z = .6;
  r.stack.forEach((s, k) => { s.position.set(-.62 + Math.sin(t * 6 + k * .4) * k * .02, .9 + k * .33, .25); s.rotation.z = Math.sin(t * 6) * .02 * k; });
  const go = easeIn(seg(t, 1.6, 2.4)); r.tr.position.x = 18 - go * 10; spinTrain(r.tr, r.tr.position.x);
  cam([-4.6, 2.7, -3.4], [0, 2.4, -.4], lerp(46, 38, ease(seg(t, 0, 2.4))));
  withAlpha(1, () => { ctx.fillStyle = 'rgba(255,255,255,.94)'; rr(260, 300, 560, 150, 36); ctx.fill(); }); txt(540, 365, 'TRAIN LEAVING', 44, C.red); barPx(300, 395, 480, 30, 1 - seg(t, .2, 2.2), C.red);
  tracker('LEVEL', 4, 5, 1);
});
CUE('10', [[.1, 'tick', .6], [.5, 'tick', .6], [.9, 'tick', .6], [1.3, 'tick', .7], [1.6, 'hiss', .6], [1.7, 'tick', .8], [2.1, 'tick', .8]]);

// 11 "So the tiffins ride in crates of forty, loaded in under forty seconds."  (Pidge on the van roof)
SCENE3('11', 4.8, root => {
  sky3('#9fd8ff', '#fff3dc'); ground3(root, '#b9b09e'); platform3(root, 0, -3, 80, {name: 'BORIVALI', nameX: -10}); track3(root, 300, 0, 2.6);
  const tr = localTrain(root, 6, 2.6, 3); pidge3d(root, 3.5, RAIL_Y + 4.0, 2.6, 1.6);
  const crates = [0, 1, 2, 3].map(k => put(dabbaCrate3([LID[k], LID[(k + 2) % 5]]), -5 + k * 2.0, 1.0, -1.6, root));
  const lo = put(lo3d({outfit: 'kurta'}), -6.4, 1.0, -2.6, root); lo.rotation.y = ROT_X;
  const pal = put(lo3d({outfit: 'kurta', suit: '#f4f1ea'}), 3.2, 1.0, -1.4, root); pal.rotation.y = -.6; return {tr, crates, lo, pal};
}, (t, r) => {
  r.crates.forEach((c, k) => { const p = ease(seg(t, .8 + k * .7, 1.5 + k * .7)); c.position.set(lerp(-5 + k * 2.0, 2.4, p), 1.0 + Math.sin(p * Math.PI) * 1.4, lerp(-1.6, 1.6, p)); c.visible = p < .98; });
  lo3dPose(r.lo, 'run', t); r.lo.position.x = -6.4 + seg(t, .6, 4) * 6; lo3dPose(r.pal, 'cheer', t);
  camMove(seg(t, 0, 4.8), [[-6.5, 3.4, -6.6], [-3, 1.4, 0]], [[-2.5, 3.6, -6.8], [1.5, 1.8, .8]], 46, 46);
  pill(540, 1180, '40 TIFFINS PER CRATE', C.orange, back(seg(t, .3, .6)));
  numBox(560, '< 40 SEC', 'TO LOAD THE CRATES', C.green, seg(t, 2.6, 2.9));
  tick(860, 470, back(seg(t, 4.0, 4.3)));
  tracker('LEVEL', 5, 5, 1);
});
CUE('11', [[.3, 'pop'], [.9, 'whoosh', .5], [1.5, 'thud', .5], [2.2, 'thud', .5], [2.6, 'pop'], [2.9, 'thud', .5], [3.6, 'thud', .5], [4.0, 'ding', .8]]);

// 12 "It's real. About five thousand dabbawalas move up to two lakh lunches a day across Mumbai."
SCENE3('12', 5.8, root => {
  envIndia(root, 'city'); road3(root, 300, 8, 0, 0, 0);
  const riders = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const rd = rider(root, 0, 0, {lo: {outfit: 'kurta', suit: '#f4f1ea'}, col: '#22313f'});
    rd.bike.rotation.y = -a; const cr = put(dabbaCrate3([LID[k % 5]]), .75, .95, 0, rd.bike); cr.scale.setScalar(.45); rd.a = a; riders.push(rd); }
  return {riders};
}, (t, r) => {
  r.riders.forEach((rd, k) => { const d = 1.5 + t * 1.2 + (k % 3) * .6; rd.bike.position.set(Math.cos(rd.a) * d, 0, Math.sin(rd.a) * d); pedal(rd, t + k); rd.bike.userData.wheels.forEach(w => spinWheel(w, d / .33)); });
  camOrbit([0, 0, 0], lerp(9, 13, ease(seg(t, 0, 5.8))), .3 + t * .2, lerp(12, 17, ease(seg(t, 0, 5.8))), 46);
  pill(540, 330, "IT'S REAL", C.green, back(seg(t, .1, .4)));
  numBox(560, `${countTo(0, 5000, easeOut(seg(t, .8, 2.4))).toLocaleString('en-IN')}`, 'DABBAWALAS', C.navy, seg(t, .8, 1.0));
  numBox(860, `${countTo(0, 2, seg(t, 2.6, 3.6))} LAKH`, 'LUNCHES A DAY', C.red, seg(t, 2.6, 2.8));
  tracker('LEVEL', 5, 5, 1);
});
CUE('12', [[.1, 'chime', .6], [.8, 'tick', .4], [1.4, 'tick', .4], [2.4, 'ding', .7], [2.6, 'tick', .4], [3.6, 'ding', .8]]);

// 13 "Ten to one. His sister lifts the lid. Still warm."
SCENE3('13', 3.8, root => {
  sky3('#ffd9a0', '#fff3dc'); ground3(root, '#d9cbb4'); put(box3(12, 6, .3, '#e8eef2'), 0, 3, -2.5, root);
  const win = put(box3(3.4, 2.2, .05, '#bfe3ff', {opacity: .5}), 2.6, 2.4, -2.33, root);
  put(box3(2.6, .1, 1.3, '#a8754a', {outline: .02}), 0, .9, 0, root); [[-1.2, -.55], [1.2, -.55], [-1.2, .55], [1.2, .55]].forEach(([x, z]) => put(box3(.08, .9, .08, '#7a5a3c'), x, .45, z, root));
  const tf = put(tiffin3({code: {col: '#e2483d', num: '5', mark: 'B3'}}), .3, .95, .2, root); tf.scale.setScalar(1.3);
  const sis = put(lo3d(SIS), -.4, 0, -.9, root); const steam = makePuffs(root, 6, '#ffffff');
  const lo = put(lo3d({outfit: 'kurta'}), 1.7, 0, -1.7, root); lo.rotation.y = -.4; return {tf, sis, steam, lo};
}, (t, r) => {
  const up = ease(seg(t, 1.0, 1.6)); r.tf.userData.lid.position.y = .33 + up * .4; r.tf.userData.lid.rotation.z = up * .9;
  drivePuffs(r.steam, t * .7, .3, 1.45, .2, [0, .05], up > .5 ? 1 : 0, .14);
  lo3dPose(r.sis, up > .8 ? 'cheer' : 'idle', t); if (up <= .8) { r.sis.userData.rig.armR.rotation.x = -1.3; }
  lo3dPose(r.lo, 'bhangra', t);
  camMove(seg(t, 0, 3.8), [[.4, 2.0, 4.8], [.3, 1.3, -.3]], [[.9, 1.95, 4.6], [.3, 1.4, -.5]], 40, 40);
  pill(540, 330, '12:50', C.navy, back(seg(t, .1, .4)));
  if (up > .5) pxfx(ctx, 'pickups/collect-burst', {x: 600, y: 900, scale: 5, t: t - 1.5});
  pill(540, 1180, 'STILL WARM', C.orange, back(seg(t, 2.4, 2.7)));
});
CUE('13', [[.1, 'tick', .5], [1.0, 'click', .7], [1.5, 'chime', .9], [2.4, 'pop']]);

// 14 payoff "And the first tiffin? One very happy fish."  (follow card, either/or bubble, loop to 01)
SCENE3('14', 3.4, root => {
  sky3('#8fd3ff', '#fff3dc'); const sea = sea3(root); const fish = put(fish3('#f28a2e'), 0, 0, 0, root);
  const tf = put(tiffin3(), 0, 0, 0, root); tf.scale.setScalar(.9); const lid = tf.userData.lid; return {sea, fish, tf, lid};
}, (t, r) => {
  driveSea(r.sea, t); const j = Math.sin(seg(t, .1, 1.4) * Math.PI); r.fish.position.set(0, -.4 + j * 1.8, 0); r.fish.rotation.z = (seg(t, .1, 1.4) - .5) * -1.2;
  r.fish.userData.tail.rotation.y = Math.sin(t * 14) * .4;
  r.tf.position.set(-.05, r.fish.position.y + .35, 0); r.tf.rotation.z = r.fish.rotation.z * .5; r.lid.position.y = .33 + .25; r.lid.rotation.z = .8;
  if (t > 1.4) { r.fish.position.y = -.1 + Math.sin(t * 3) * .08; r.tf.position.y = r.fish.position.y + .35; r.fish.rotation.z = Math.sin(t * 2) * .1; }
  camOrbit([0, .8, 0], lerp(5.5, 4.2, ease(seg(t, 0, 3.4))), lerp(.4, -.2, ease(seg(t, 0, 3.4))), .6, 40);
  qBubble(540, 620, 'TIFFIN OR CANTEEN?', back(seg(t, .5, .8)) * (1 - seg(t, 2.0, 2.2)) * .7);
  followCard(t, 1.3, 36);
  loopCut(t, 3.4, '01', .2);
});
CUE('14', [[.1, 'whoosh', .5], [.5, 'pop'], [1.3, 'pop', .8], [1.4, 'boing', .5], [3.1, 'whoosh', .7]]);
