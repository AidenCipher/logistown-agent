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
// EP043 (29 Dec 2026) - 119 kilos of ice in one minute: how New Year's Eve ice reaches your door frozen (format "3d", India + new ICE kit)
// Shape: strange-object-explained. Hook: a heap of ice bags on a night street, bags still tumbling on -> goal: one bag by midnight, factory 30 km away ->
// races it home, it arrives as warm water -> joke: moves the whole party into a freezer truck -> real: a hidden store ~3 km away keeps ice in a deep-freeze room ->
// real: packed in about 2 minutes, at the door in under 10 -> payoff "Still frozen." + either/or "Ice or snacks?", loop to 01.
// Lo in a kurta; floss in the freezer truck (04), panic over the water bag (03), cheer at the door (07). Pidge on the awning (07).
function numBox(y, big, small, col, a, bs = 92) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(200, y - 110, 680, 200, 40); ctx.fill();
  txt(540, y + 5, big, bs, col); txt(540, y + 60, small, 28, C.muted); }); }
function noteBox(y, text, col, a, size = 44) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(150, y - 70, 780, 120, 36); ctx.fill(); txt(540, y + 12, text, size, col); }); }
function kurtaLo(x, y, z, ry = 0, root) { const lo = put(lo3d({outfit: 'kurta'}), x, y, z, root); lo.rotation.y = ry; return lo; }
const shake = (t, t0, d = .35, a = .12) => (t > t0 && t < t0 + d) ? a * (1 - (t - t0) / d) : 0;
// lighting: every scene sets its own, so the order scenes render in never matters
function lightNight() { SUN.intensity = REAL ? .45 : .5; SUN.color.set(0xa9b8ff); }
function lightCold() { SUN.intensity = REAL ? .25 : .4; SUN.color.set(0xcfe6ff); }
// New Year's Eve street: dark sky, asphalt, a row of shops strung with fairy lights, warm street lamps
function street(root, o = {}) { lightNight(); sky3('#0d1533', '#2a3363', false); ground3(root, '#3b4048'); road3(root, 300, 9, 0, o.roadZ ?? 7, Math.PI / 2);
  cityBlock3(root, o.bx || 0, -5, 6); fairyLights3(root, -13, 13, 5.6, -3.0, 70, .5); fairyLights3(root, -13, 13, 4.4, -3.0, 60, .35);
  [-9, 0, 9].forEach(x => { const l = new THREE.PointLight('#ffcf8a', 1.3, 16); l.position.set(x, 4.6, 0); root.add(l);
    put(cyl3(.07, .09, 4.6, '#5b636b'), x + 4.5, 2.3, -2.7, root); put(ball3(.2, '#ffe2a8', {glow: '#ffe2a8', gi: 2, shadow: false}), x + 4.5, 4.7, -2.7, root); });
  const fill = new THREE.PointLight('#c9d4ff', .8, 60); fill.position.set(4, 10, 14); root.add(fill); }
// Lo holding one bag up in his right hand
function holdBag(lo) { const b = put(iceBag3(), 0, -.78, .12, lo.userData.rig.armR); b.rotation.x = Math.PI; return b; }

// 01 "On New Year's Eve, one app delivered a hundred and nineteen kilos of ice... in one minute."  (frame 1: a heap of ice bags, more tumbling on; low push-in)
const F1 = [[3.2, 1.2, 7.4], [.4, 1.0, 0]];
const F0 = [[5.4, 2.6, 10.6], [.4, 1.2, 0]];   // opening framing (07 ends on it for the loop)
const DROPS = [[-.5, .1, .25], [.4, -.1, .45], [-.1, .2, .65], [.6, .05, .85], [-.7, -.1, 1.05], [.15, 0, 1.25], [-.35, .15, 1.45], [.5, .1, 1.65], [-.2, -.15, 1.85], [.3, .2, 2.05], [-.6, .05, 2.3], [.05, -.05, 2.6]];
SCENE3('01', 5.6, root => { street(root); const heap = iceHeap3(root, 0, 0); const lo = kurtaLo(1.9, 0, 1.4, -.5, root); const bag = holdBag(lo);
  const drops = DROPS.map(([x, z], k) => put(iceBag3({lite: true, band: k % 2 ? '#2fb39a' : '#4f8fd9'}), x, 9, z * 0, root)); return {heap, lo, bag, drops}; }, (t, r) => {
  r.drops.forEach((b, k) => { const [x, z, t0] = DROPS[k], top = 1.35 + (k % 3) * .06 + (k > 7 ? .25 : 0), q = t - (t0 - .55);   // each lands at t0
    if (q < 0) { b.position.set(x, 9, z); b.visible = false; return; } b.visible = true;
    const fall = clamp(q / .55), y = lerp(6.0, top, fall * fall) + (q > .55 && q < .8 ? Math.sin((q - .55) * 12.5) * .08 : 0);
    b.position.set(x, y, z); b.rotation.set(0, k * 1.3, (1 - fall) * (k % 2 ? .8 : -.8)); });
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.z = 2.3; r.lo.userData.rig.head.rotation.x = -.15; r.bag.rotation.y = Math.sin(t * 1.4) * .3;
  if (t < 2.4) camMove(seg(t, 0, 2.4), F0, F1, 44, 38); else cam([F1[0][0] + (t - 2.4) * .22, F1[0][1], F1[0][2] - (t - 2.4) * .12], F1[1], 38, 0, t);
  numBox(1070, '119 KG OF ICE', 'DELIVERED IN ONE MINUTE · NEW YEAR\'S EVE', C.blue, seg(t, 2.8, 3.1), 104);
});
CUE('01', [[0, 'whoosh', .7], [.25, 'thud', .5], [.65, 'thud', .5], [1.05, 'thud', .5], [1.45, 'thud', .5], [1.85, 'thud', .5], [2.3, 'thud', .5], [2.8, 'pop'], [3.4, 'chime', .5]]);

// 02 "Lo needs one bag by midnight, but the ice factory is thirty kilometres away."  (dolly right along the party street: empty cooler, Lo panics, the 30 km sign)
SCENE3('02', 4.6, root => { street(root, {bx: -6});
  const cooler = group3(root, -2.6, 0, 1.6); put(box3(1.0, .55, .6, '#2fb39a'), 0, .28, 0, cooler); put(box3(1.04, .08, .64, '#f4f1ea'), 0, .6, -.0, cooler);
  [[-3.6, 0], [-1.6, 0]].forEach(([x, z]) => { put(cyl3(.5, .5, .06, '#f4f1ea'), x, .9, z + 1.2, root); put(cyl3(.05, .05, .9, '#5b636b'), x, .45, z + 1.2, root); });
  put(ball3(.12, '#e2483d'), -3.6, 1.0, 1.2, root); put(ball3(.12, '#f2c14e'), -1.6, 1.0, 1.2, root);
  const lo = kurtaLo(-2.6, 0, 2.6, .2, root); const sg = sign3(root, 'ICE 30 KM', 6, 2.6, -.12); sg.children[2].material.map = textTexture('ICE 30 KM', '#ffffff', '#1f7a4a', 1400, 300); sg.children[2].position.z = .14; return {lo, cooler}; }, (t, r) => {
  lo3dPose(r.lo, t > 1.0 && t < 2.6 ? 'panic' : 'idle', t); r.lo.rotation.y = lerp(.2, -.9, ease(seg(t, 2.4, 3.0)));
  if (t < 2.6) r.lo.userData.rig.head.rotation.x = .35 * seg(t, .4, .8);
  camMove(seg(t, 0, 4.6), [[-2.2, 2.8, 8.8], [-2.6, .9, 1.4]], [[5.6, 3.4, 16.5], [6.0, 2.9, 2.6]], 40, 44);
  pill(540, 330, '11:00 PM · THE COOLER IS EMPTY', C.navy, back(seg(t, .2, .5)) * (1 - seg(t, 2.4, 2.6)));
  pill(540, 330, 'NEEDED BY MIDNIGHT', C.red, back(seg(t, 2.6, 2.9)));
});
CUE('02', [[.2, 'pop', .6], [1.0, 'boing', .3], [2.6, 'pop', .6], [3.0, 'tick', .35], [3.4, 'tick', .35], [3.8, 'tick', .35], [4.2, 'tick', .35]]);

// 03 "So he races it home, but it arrives as warm water."  (tracking side shot of Lo on a scooter past stopped traffic; the bag on the rack melts and drips)
SCENE3('03', 4.0, root => { street(root, {roadZ: 0});
  const traffic = []; for (let k = 0; k < 9; k++) { const v = k % 3 === 1 ? put(autoRickshaw3(), k * 7 - 26, 0, -2.4, root) : put(car3(['#e2483d', '#f4f1ea', '#4f8fd9', '#f2c14e'][k % 4]), k * 7 - 26, 0, -2.4, root); traffic.push(v); }
  const sc = put(scooter3('#2fb39a', '#f4f1ea'), -14, 0, 1.6, root); const lo = rideOn(sc, kurtaLo(0, 0, 0, 0, null)); sc.userData.box.visible = false; const bag = put(iceBag3(), -.7, .92, 0, sc); bag.rotation.y = Math.PI / 2; bag.scale.setScalar(1.4);
  const drips = []; for (let k = 0; k < 10; k++) drips.push(put(ball3(.035, '#7fc3ef', {glow: '#7fc3ef', gi: .5, shadow: false, seg: 8}), 0, -9, 0, root));
  return {sc, lo, bag, drips}; }, (t, r) => {
  const run = clamp(t / 3.0), x = -14 + 26 * (1 - (1 - run) * (1 - run)) * .62 + run * 0; r.sc.position.x = x;
  r.sc.userData.wheels.forEach(w => spinWheel(w, x / .26));
  const m = ease(seg(t, .3, 3.0)); meltBag(r.bag, m);
  lo3dPose(r.lo, 'sit', t); rideArms(r.lo); r.lo.userData.rig.head.rotation.y = t > 3.0 ? -1.2 : 0;
  r.drips.forEach((d, k) => { const q = ((t * 1.6 + k / 10) % 1); if (t < .8 || t > 3.3) { d.position.y = -9; return; } d.position.set(r.sc.position.x - .7 - q * 1.2 + rand(k) * .1, 1.2 - q * 1.15, 1.6 + (rand(k + 3) - .5) * .3); });
  if (t > 3.0) { r.lo.userData.rig.armR.rotation.x = -.4; }
  cam([x - 2.6, 2.2, 6.4], [x - .2, 1.0, 1.6], 38, 0, t);
  pill(540, 330, '11:58 PM', C.navy, back(seg(t, .1, .4)));
  noteBox(1160, 'ONE BAG OF WARM WATER', C.red, seg(t, 3.0, 3.25), 46);
});
CUE('03', [[.05, 'engine', .5], [.4, 'honk', .4], [1.3, 'honk', .3], [2.2, 'hiss', .3], [3.0, 'boing', .5]]);

// 04 "So he moves the whole party into a freezer truck,"  (JOKE: slow orbit round the open back of a freezer truck; snow inside, Lo flossing under fairy lights)
SCENE3('04', 3.4, root => { street(root); const tr = put(freezerTruck3(), 1.8, 0, 2.4, root); tr.rotation.y = .0;
  const fy = tr.userData.floorY, ox = tr.userData.openX + 1.8; const lo = kurtaLo(ox + 1.4, fy, 2.4, -Math.PI / 2 + .6, root);
  fairyLights3(root, ox + .2, ox + 4.2, fy + 2.5, 2.4, 24, .25); const snow = makeSnow(root, 220, 2.2, 2.6);
  const tbl = put(cyl3(.4, .4, .05, '#f4f1ea'), ox + 2.8, fy + .8, 2.0, root); put(cyl3(.04, .04, .8, '#5b636b'), ox + 2.8, fy + .4, 2.0, root);
  put(iceBag3(), ox + 2.8, fy + .83, 2.0, root); return {lo, snow, ox, fy}; }, (t, r) => {
  lo3dPose(r.lo, t > .4 ? 'dance_floss' : 'cheer', t); driveSnow(r.snow, t, r.ox + 2.2, 2.4, 1, r.fy);
  camOrbit([r.ox + 1.6, r.fy + 1.1, 2.4], 7.2, lerp(-1.95, -1.35, ease(seg(t, 0, 3.4))), .9, 42, 0, t);
  pill(540, 330, 'PLAN B: PARTY IN THE FREEZER', C.orange, back(seg(t, .1, .4)));
});
CUE('04', [[.05, 'whoosh', .6], [.1, 'pop', .6], [.5, 'chime', .4], [1.2, 'boing', .3], [2.0, 'boing', .3]]);

// 05 "but a hidden store three kilometres away kept ice in a deep-freeze room."  (top-down crane over the neighbourhood: a glowing 3 km ring round a store with no signboard, then down to its shutter)
SCENE3('05', 4.6, root => { lightNight(); sky3('#0d1533', '#2a3363', false); ground3(root, '#3b4048');
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { if (i === 0 && j >= 0) continue; const h = 3 + (rand(i * 7 + j) * 6 | 0);
    put(box3(5.2, h, 5.2, ['#f6c6a8', '#a8d8c8', '#f7e0a3', '#c9b8e8', '#bfe0f5'][(i * 3 + j + 30) % 5]), i * 8, h / 2, j * 8, root); }
  for (let k = -3; k <= 3; k++) { road3(root, 60, 2.6, k * 8 + 4, 0); road3(root, 60, 2.6, 0, k * 8 + 4, Math.PI / 2); }
  const st = darkStore3(root, 0, 0); st.scale.setScalar(.75); const ring = ring3(root, 0, 0, 20, .9, '#6bd6ff', 9.5); ring.material.side = THREE.DoubleSide; const home = put(ball3(.6, '#ffd166', {glow: '#ffd166', gi: 2.2, shadow: false}), 16, 7, 12, root);
  const fill = new THREE.PointLight('#c9d4ff', 1.0, 120); fill.position.set(0, 40, 10); root.add(fill); return {ring, home}; }, (t, r) => {
  r.ring.scale.setScalar(lerp(.05, 1, ease(seg(t, .2, 1.4)))); r.home.position.y = 7 + Math.sin(t * 4) * .3;
  camMove(seg(t, .8, 4.6), [[2, 60, 14], [0, 0, 1]], [[3.0, 4.2, 15.5], [0, 1.8, 1.5]], 50, 42);
  numBox(1070, '3 KM AWAY', 'A HIDDEN STORE · DEEP-FREEZE ROOM', C.blue, seg(t, .6, .9) * (1 - seg(t, 3.2, 3.5)), 104);
});
CUE('05', [[.2, 'whoosh', .6], [.6, 'pop'], [1.4, 'ding', .5], [2.4, 'whoosh', .5], [3.4, 'hiss', .4]]);

// 06 "A picker packs it in about two minutes, so it reaches the door in under ten."  (inside the deep-freeze room: track from the rack to the door, the rider leaves)
SCENE3('06', 5.0, root => { lightCold(); sky3('#0d1533', '#2a3363', false); const fr = freezerRoom3(root);
  const picker = put(lo3d({outfit: 'courier', suit: '#2fb39a', hair: true}), 0, 0, -2.2, root); picker.rotation.y = Math.PI;
  const bag = iceBag3(); root.add(bag); const pick = fr.racks[1][7]; pick.visible = false;
  const sc = put(scooter3('#e2483d', '#f2c14e'), 3.4, 0, 3.2, root); const rider = rideOn(sc, lo3d({outfit: 'courier'}));
  const snow = makeSnow(root, 160, 10, 4); return {picker, bag, sc, rider, snow}; }, (t, r) => {
  driveSnow(r.snow, t, 0, 0, .4);
  const turn = ease(seg(t, .9, 1.3)), walk = ease(seg(t, 1.3, 2.3));
  r.picker.rotation.y = lerp(Math.PI, .4, turn); r.picker.position.set(lerp(0, 2.4, walk), 0, lerp(-2.2, 2.4, walk));
  lo3dPose(r.picker, t < .9 ? 'idle' : walk > 0 && walk < 1 ? 'walk' : 'idle', t); const rg = r.picker.userData.rig;
  if (t < .9) { rg.armR.rotation.x = rg.armL.rotation.x = -2.0 + seg(t, .3, .8) * .6; } else { rg.armR.rotation.x = rg.armL.rotation.x = -1.1; }
  if (t < 2.4) { const hp = new THREE.Vector3(); r.picker.updateMatrixWorld(); rg.armR.updateMatrixWorld(); rg.armR.localToWorld(hp.set(-.37, -.66, .1));
    r.bag.position.set(hp.x, hp.y - .2, hp.z); r.bag.visible = true; r.bag.rotation.y = r.picker.rotation.y; }
  else r.bag.visible = false;
  const go = ease(seg(t, 2.8, 4.6)); r.sc.position.x = 3.4 + go * go * 14; r.sc.userData.wheels.forEach(w => spinWheel(w, r.sc.position.x / .26));
  lo3dPose(r.rider, 'sit', t); rideArms(r.rider);
  camMove(seg(t, 0, 4.6), [[-1.6, 2.2, 3.2], [0, 1.4, -3.2]], [[-1.2, 1.8, 8.4], [3.6, 1.0, 2.6]], 46, 40);
  const secs = countTo(0, 120, seg(t, .2, 2.4)), clock = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  numBox(1070, t < 2.4 ? clock + ' MIN' : 'PACKED', 'PICKED AND PACKED IN ABOUT 2 MINUTES', C.blue, seg(t, .2, .5) * (1 - seg(t, 2.9, 3.1)), 100);
  numBox(1070, 'UNDER 10 MIN', 'FROM THE STORE TO YOUR DOOR', C.green, seg(t, 3.15, 3.45), 104);
});
CUE('06', [[.3, 'click', .5], [.8, 'pop', .5], [1.4, 'tick', .3], [1.8, 'tick', .3], [2.2, 'tick', .3], [2.4, 'ding', .6], [2.8, 'engine', .5], [3.2, 'pop']]);

// 07 payoff "Still frozen. So, ice or snacks: which runs out first?"  (the rider hands over the bag; Lo cheers, confetti; Pidge on the awning; question; loop to 01)
SCENE3('07', 4.4, root => { street(root); const aw = put(box3(4, .12, 1.4, '#e2483d'), 0, 3.0, -2.6, root); pidge3d(aw, 1.2, .06, .3, 1.3);
  const lo = kurtaLo(-.5, 0, .9, .7, root); const rider = put(lo3d({outfit: 'courier'}), .9, 0, 1.4, root); rider.rotation.y = -1.6;
  const bag = iceBag3(); root.add(bag); const conf = makeConfetti(root, 90, MARIGOLD); return {lo, rider, bag, conf}; }, (t, r) => {
  const hand = ease(seg(t, .1, .9)); r.bag.position.set(lerp(.45, -.05, hand), lerp(1.05, 1.6 + Math.abs(Math.sin(t * 7)) * .15 * seg(t, 1.0, 1.2), hand), lerp(1.3, 1.0, hand));
  r.bag.rotation.y = t * .5; meltBag(r.bag, 0);
  lo3dPose(r.lo, t > 1.0 ? 'cheer' : 'idle', t); lo3dPose(r.rider, 'idle', t); r.rider.userData.rig.armR.rotation.x = -1.3 * (1 - seg(t, .9, 1.2));
  driveConfetti(r.conf, t, 1.0, [0, 4, 0], 6);
  camMove(seg(t, 0, 4.4), [[-1.8, 1.6, 5.8], [.1, 1.4, .9]], F0, 40, 44, shake(t, 1.0, .3, .03), t);
  pill(540, 330, '11:59 PM · STILL FROZEN', C.blue, back(seg(t, .3, .6)) * (1 - seg(t, 1.9, 2.1)));
  qBubble(540, 640, 'ICE OR SNACKS?', back(seg(t, 2.0, 2.3)) * (1 - seg(t, 3.8, 4.0)));
  followCard(t, 2.6, 43);
  loopCut(t, 4.4, '01', .2);
});
CUE('07', [[.2, 'click', .5], [.6, 'chime', .5], [1.0, 'pop', .8], [1.05, 'cash', .3], [2.0, 'pop', .8], [2.6, 'pop', .6], [4.15, 'whoosh', .7]]);
