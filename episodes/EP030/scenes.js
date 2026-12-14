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
// EP030 (rebuild, 14 Dec 2026) - Rice for a wedding 300 km away: a bullock cart becomes an Indian highway truck (format "3d", India kit)
// Story: goal (wedding rice by Saturday) -> old bull sits -> JET ENGINE (joke) takes off -> diesel -> invisible among trucks ->
// Horn OK Please (real) -> 12-minute toll queues, low point -> FASTag (real: 734 s -> 47 s) -> feast -> bull on holiday.
// Lo in a kurta: floss on the jet cart (04), robot dance on the painted truck (08), bhangra at the feast (13). Pidge on the toll canopy (11). LEVEL n/4.
const ROT_X = Math.PI / 2;
const OLD_BULL = '#d8d2c4';
function car3(col = '#4f8fd9') { const g = new THREE.Group(); put(box3(3.6, .8, 1.7, col, {outline: .02}), 0, .7, 0, g); put(box3(1.9, .6, 1.5, '#bfe3ff', {outline: .02}), -.2, 1.35, 0, g);
  const ws = [[1.2, .8], [1.2, -.8], [-1.2, .8], [-1.2, -.8]].map(([x, z]) => put(wheel3(.32, .2), x, .32, z, g)); g.userData.wheels = ws; return g; }
// bull folding its legs and lying down, p = 0..1
function bullSit(B, p) { B.position.y = -.55 * p; B.userData.legs.forEach((l, k) => { l.rotation.z = (k < 2 ? 1 : -1) * 1.35 * p; }); B.userData.head.rotation.z = -.25 * p; }
// joke prop (EP030): a jet engine nacelle with a spinning fan, axis along x, intake facing +x
function jetEngine3() { const g = new THREE.Group();
  const n = cyl3(.75, .6, 2.6, '#c6ccd2', {outline: .03, seg: 28}); n.rotation.z = Math.PI / 2; g.add(n);
  const lip = mesh(new THREE.TorusGeometry(.72, .08, 8, 28), '#8b939b'); lip.rotation.y = Math.PI / 2; lip.position.x = 1.3; g.add(lip);
  const fan = group3(g, 1.25, 0, 0); put(cyl3(.66, .66, .04, '#22313f', {seg: 28}), 0, 0, 0, fan).rotation.z = Math.PI / 2;
  for (let k = 0; k < 10; k++) { const b = box3(.03, .62, .14, '#e8eef2'); b.position.set(.03, Math.cos(k * .628) * .32, Math.sin(k * .628) * .32); b.rotation.x = -k * .628; b.rotation.y = .4; fan.add(b); }
  const cone = cone3(.18, .35, '#f4f1ea'); cone.rotation.z = -Math.PI / 2; cone.position.x = .2; fan.add(cone);
  const fl = cone3(.5, 2.4, '#f28a2e', {glow: '#f28a2e', gi: 1.3, shadow: false}); fl.rotation.z = Math.PI / 2; fl.position.x = -2.4; const fg = group3(g, 0, 0, 0); fg.add(fl);
  g.userData.fan = fan; g.userData.flame = fg; return g; }
// small diesel engine block with an exhaust pipe (sits on the cart bed)
function diesel3(parent) { const e = group3(parent, -.85, 1.07, 0); put(box3(.8, .6, .9, '#4a7a5a', {outline: .04}), 0, .3, 0, e);
  const ex = cyl3(.06, .06, .8, '#5b636b'); ex.position.set(-.3, .9, .3); e.add(ex); return e; }
// wedding shamiana (EP030): striped canopy on poles, marigold strings, a big pot of rice
function shamiana3(parent, x, z) { const g = group3(parent, x, 0, z);
  for (let k = 0; k < 6; k++) put(box3(1.6, .12, 8, k % 2 ? '#e2483d' : '#f2c14e', {outline: .01}), -4 + k * 1.6, 4.2, 0, g);
  [[-4.6, -3.8], [-4.6, 3.8], [4.6, -3.8], [4.6, 3.8]].forEach(([a, b]) => put(cyl3(.1, .1, 4.2, '#f4f1ea'), a, 2.1, b, g));
  for (let k = 0; k < 14; k++) put(ball3(.12, MARIGOLD[k % 5], {shadow: false}), -4.5 + k * .7, 3.9 - Math.sin(k / 13 * Math.PI) * .5, 3.9, g);
  put(box3(5, .9, 1.4, '#f4f1ea', {outline: .02}), 0, .45, 0, g);
  const pot = put(cyl3(.75, .55, .7, '#b87333', {outline: .03}), 0, 1.25, 0, g); put(cyl3(.7, .7, .08, '#fbf7ee'), 0, .36, 0, pot);
  g.userData.pot = pot; return g; }

// 01 "This rice is for Lo's cousin's wedding feast, three hundred kilometres away. The wedding's Saturday."
SCENE3('01', 5.8, root => {
  envIndia(root, 'village'); const cart = put(bullockCart3({sack: true}), 0, 0, 0, root);
  const bull = put(bull3({color: OLD_BULL}), 3.4, 0, 0, root);
  const lo = put(lo3d({outfit: 'kurta'}), .9, 1.07, 0, root); lo.rotation.y = ROT_X; return {cart, bull, lo};
}, (t, r) => {
  const x = t * .35; r.cart.position.x = x; r.bull.position.x = x + 3.4; r.lo.position.x = x + .7; r.cart.userData.wheels.forEach(w => spinWheel(w, x / .8));
  bullWalk(r.bull, t, 4); lo3dPose(r.lo, 'sit', t);
  camMove(seg(t, 0, 5.8), [[10, 1.6, 11], [3.0, 1.4, 0]], [[12, 3.2, 14], [3.4, 1.3, 0]], 42, 40);
  card(540, 215, 'BUILD A TRUCK', 'starting from a bullock cart', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 4, 1);
  pill(540, 1180, 'WEDDING: SATURDAY · 300 KM', C.orange, 1);
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.8, 'tick', .3], [1.8, 'tick', .3], [2.8, 'tick', .3], [3.8, 'pop', .6]]);

// 02 "All Lo has is a wooden cart and one very old bull."
SCENE3('02', 4.3, root => {
  envIndia(root, 'village'); const cart = put(bullockCart3({sack: true}), 0, 0, 0, root);
  const bull = put(bull3({color: OLD_BULL}), 3.4, 0, 0, root);
  const lo = put(lo3d({outfit: 'kurta'}), 3.6, 0, -1.4, root); lo.rotation.y = .4; return {cart, bull, lo};
}, (t, r) => {
  bullWalk(r.bull, t, 1.2); r.bull.userData.head.rotation.z = -.2 - Math.sin(t * 1.5) * .05;
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.x = -1.3 - Math.sin(t * 5) * .25;
  camOrbit([3.6, 1.5, -.3], lerp(8, 6.5, ease(seg(t, 0, 4.3))), lerp(1.1, .55, ease(seg(t, 0, 4.3))), .6, 40);
  card(540, 270, 'ONE WOODEN CART', '+ one very old bull', C.orange, back(seg(t, .1, .4)));
  tracker('LEVEL', 1, 4, 1);
});
CUE('02', [[.1, 'pop'], [1.2, 'boing', .3]]);

// 03 "At the village edge, the bull plants its hooves in the dust... and sits."
SCENE3('03', 5.4, root => {
  envIndia(root, 'village'); const cart = put(bullockCart3({sack: true}), 0, 0, 0, root);
  const bull = put(bull3({color: OLD_BULL}), 3.4, 0, 0, root);
  const lo = put(lo3d({outfit: 'kurta'}), .9, 1.07, 0, root); lo.rotation.y = ROT_X; const dust = makePuffs(root, 8, '#d9b37a');
  sign3(root, 'JAIPUR 300 KM', 9, -3.5, -.3); return {cart, bull, lo, dust};
}, (t, r) => {
  const sit = ease(seg(t, 2.8, 3.6)); bullWalk(r.bull, t, t < 1.6 ? 4 : 0); bullSit(r.bull, sit);
  const plant = seg(t, 1.6, 2.4); r.bull.rotation.z = -plant * .12 * (1 - sit);
  drivePuffs(r.dust, t, 4.4, .2, 0, [1, 0], plant > 0 && plant < 1 || (sit > 0 && sit < 1) ? 1 : 0, .8);
  lo3dPose(r.lo, t > 3.4 ? 'panic' : 'sit', t);
  camMove(seg(t, 0, 4.2), [[3, 16, 6], [2.5, 0, 0]], [[8.5, 2.2, 8.5], [2.8, 1.3, 0]], 44, 40, shakeAt(t, 3.5, .3, .06), t);
  tracker('LEVEL', 1, 4, 1);
});
CUE('03', [[1.7, 'thud', .4], [2.1, 'thud', .4], [3.5, 'thud', .9], [3.6, 'boing', .5]]);

// 04 "So Lo bolts on an engine. A jet engine."  (absurd step)
SCENE3('04', 3.6, root => {
  envIndia(root, 'village'); const cart = put(bullockCart3({sack: true}), 0, 0, 0, root);
  const bull = put(bull3({color: OLD_BULL}), 3.6, 0, 2.2, root); bullSit(bull, 1); bull.rotation.y = -.6;
  const jet = put(jetEngine3(), -.3, 2.0, 0, root); jet.scale.setScalar(.7);
  const lo = put(lo3d({outfit: 'kurta'}), 1.3, 1.07, 0, root); lo.rotation.y = 1.0; return {cart, bull, jet, lo};
}, (t, r) => {
  const drop = seg(t, .5, 1.0); r.jet.position.y = 1.6 + (1 - easeIn(drop)) * 9; r.jet.userData.fan.rotation.x = t * 14 * seg(t, 1.6, 2.2);
  r.jet.userData.flame.scale.setScalar(Math.max(.001, seg(t, 2.2, 2.6) * (.9 + .1 * Math.sin(t * 40))));
  lo3dPose(r.lo, t > 1.3 ? 'dance_floss' : 'point', t);
  camOrbit([.6, 1.7, 0], 10.5, lerp(-.2, .7, ease(seg(t, 0, 3.6))), 1.4, 42, shakeAt(t, 1.0, .35, .12), t);
  card(540, 215, 'BOLT ON AN ENGINE', 'a jet engine', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 4, 1);
});
CUE('04', [[.1, 'pop'], [.5, 'whoosh', .7], [1.0, 'thud', 1], [1.6, 'engine', .6], [2.2, 'whoosh', .9]]);

// 05 "The cart takes off. Briefly."
SCENE3('05', 2.6, root => {
  envIndia(root, 'village'); const cart = put(bullockCart3({sack: true}), 0, 0, 0, root);
  const jet = put(jetEngine3(), -.3, 1.6, 0, cart); jet.scale.setScalar(.7); const lo = put(lo3d({outfit: 'kurta'}), 1.3, 1.07, 0, cart); lo.rotation.y = 1.0;
  const puffs = makePuffs(root, 8, '#d9b37a'); return {cart, jet, lo, puffs};
}, (t, r) => {
  const up = seg(t, 0, 1.5), down = seg(t, 1.5, 2.0);
  r.cart.position.set(easeIn(up) * 10 + down * 3, easeIn(up) * 7 * (1 - easeIn(down)), 0); r.cart.rotation.z = up * .35 * (1 - down);
  r.jet.userData.fan.rotation.x = t * 20; r.jet.userData.flame.scale.setScalar(Math.max(.001, 1 - down));
  lo3dPose(r.lo, 'panic', t);
  drivePuffs(r.puffs, t, r.cart.position.x, .2, 0, [-1, 0], down > 0 ? 1 : 0, 1.4);
  const c = r.cart.position;
  cam([c.x - 5, 1.8 + c.y * .85, 13], [c.x + .5, 1.6 + c.y, 0], 44, shakeAt(t, 2.0, .4, .25), t);
  card(540, 215, 'LIFT-OFF', 'briefly', C.purple, back(seg(t, .1, .4)) * (1 - seg(t, 1.6, 1.8)));
  tracker('LEVEL', 2, 4, 1);
});
CUE('05', [[0, 'whoosh', 1], [.1, 'pop'], [1.5, 'whoosh', .5], [2.0, 'thud', 1]]);

// 06 "So, a diesel. Onto the highway."
SCENE3('06', 2.9, root => {
  envIndia(root, 'highway'); const cart = put(bullockCart3({sack: true}), 0, 0, -1.8, root); diesel3(cart);
  const lo = put(lo3d({outfit: 'kurta'}), .9, 1.07, 0, cart); lo.rotation.y = ROT_X; const puffs = makePuffs(root, 7);
  sign3(root, 'JAIPUR 280 KM', 14, -6.5); return {cart, lo, puffs};
}, (t, r) => {
  const x = -6 + t * 6; r.cart.position.x = x; r.cart.userData.wheels.forEach(w => spinWheel(w, x / .8));
  lo3dPose(r.lo, 'cheer', t); drivePuffs(r.puffs, t, x - 1.2, 2.2, -1.5, [-1, 0], 1);
  cam([x + 1.5, 2.8, 11], [x + .6, 2.6, -1.8], 40);
  card(540, 215, 'A DIESEL', 'onto the highway', C.green, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 4, 1);
});
CUE('06', [[.1, 'pop'], [.2, 'engine', .8]]);

// 07 "But trucks crowd every lane, and nobody sees him in their mirrors."
SCENE3('07', 4.6, root => {
  envIndia(root, 'highway'); const cart = put(bullockCart3({sack: true}), 0, 0, -1.8, root); diesel3(cart);
  const lo = put(lo3d({outfit: 'kurta'}), .9, 1.07, 0, cart); lo.rotation.y = ROT_X;
  const trucks = [[6, -1.8, '#3d6ea8'], [-9, -1.8, '#e2483d'], [-2, 2.2, '#8e6bd1'], [9, 2.2, '#1f9d55'], [-14, 2.2, '#f28a2e']].map(([x, z, c]) => { const k = put(indiaTruck3({cab: c, tarp: '#3d6ea8'}), x, 0, z, root); k.userData.x0 = x; return k; });
  return {cart, lo, trucks};
}, (t, r) => {
  const v = t * 5; r.cart.position.x = v; r.cart.userData.wheels.forEach(w => spinWheel(w, v / .8));
  r.trucks.forEach((k, i) => { const x = k.userData.x0 + v * (i === 1 ? 1.06 : 1.0); k.position.x = x; k.userData.wheels.forEach(w => spinWheel(w, x / .52)); });
  r.trucks[2].position.z = 2.2 - ease(seg(t, 2.0, 3.2)) * 2.0;    // the truck beside him drifts over
  lo3dPose(r.lo, t > 2.4 ? 'panic' : 'sit', t);
  camMove(seg(t, 0, 4.6), [[v - 2, 24, 6], [v, 0, 0]], [[v - 4, 7, -11], [v + .5, 1.0, -1.8]], 44, 42);
  card(540, 215, 'NOBODY SEES HIM', 'too small for the mirrors', C.red, back(seg(t, .1, .4)));
  tracker('LEVEL', 2, 4, 1);
});
CUE('07', [[.1, 'pop'], [.2, 'engine', .6], [2.2, 'honk', .5], [2.6, 'whoosh', .5]]);

// 08 "So he paints it every colour, with Horn OK Please on the back. Honk if you're passing."
SCENE3('08', 6.4, root => {
  envIndia(root, 'highway'); const tr = put(indiaTruck3(), 0, 0, -1.8, root); const lo = put(lo3d({outfit: 'kurta'}), -1.5, 3.6, -1.8, root);
  const car = put(car3('#e2483d'), -12, 0, -1.8, root); return {tr, lo, car};
}, (t, r) => {
  const pop = back(seg(t, .1, .7)); r.tr.scale.setScalar(Math.max(.001, pop)); r.tr.rotation.y = (1 - seg(t, .1, .7)) * 2;
  r.tr.userData.charm.rotation.x = Math.sin(t * 6) * .3;
  const pass = ease(seg(t, 4.0, 6.2)); r.car.position.set(-12 + pass * 22, 0, -1.8 + 3.6 * Math.max(0, Math.sin(pass * Math.PI)));
  r.car.userData.wheels.forEach(w => spinWheel(w, pass * 22 / .32));
  lo3dPose(r.lo, 'dance_robot', t); r.lo.visible = t > .55;
  camOrbit([-2, 2.2, -1.8], 15, lerp(.7, -1.3, ease(seg(t, .6, 3.6))), lerp(1, 0, seg(t, 0, 3)), 40);
  card(540, 215, 'HORN OK PLEASE', "honk if you're passing", C.orange, back(seg(t, .1, .4)));
  tracker('LEVEL', 3, 4, 1);
});
CUE('08', [[.1, 'pop'], [.2, 'whoosh', .7], [.7, 'chime', .6], [3.8, 'honk', .9], [4.1, 'whoosh', .6]]);

// 09 "It works. Until the toll plaza, where the queue reaches the horizon."
const QUEUE = [];
for (let k = 0; k < 14; k++) QUEUE.push([-10 - k * 10.5, [-4.2, 0, 4.2][k % 3], TRUCK_ART[k % 7]]);
function queueSet(root) { envIndia(root, 'highway'); const plaza = tollPlaza3(root, 0, 0, 3);
  QUEUE.forEach(([x, z, c], i) => put(indiaTruck3({cab: c, tarp: TRUCK_ART[(i + 3) % 7]}), x, 0, z, root)); return plaza; }
SCENE3('09', 4.6, root => {
  const plaza = queueSet(root); return {plaza};
}, (t, r) => {
  camMove(seg(t, 0, 4.6), [[12, 11, 13], [-30, -9, 0]], [[10, 14, 16], [-80, -14, 0]], 40, 44);
  card(540, 215, 'THE TOLL PLAZA', 'the queue never ends', C.purple, back(seg(t, .1, .4)));
  tracker('LEVEL', 3, 4, 1);
});
CUE('09', [[.1, 'pop'], [.5, 'whoosh', .6], [2.0, 'honk', .3], [3.0, 'honk', .25]]);

// 10 "Twelve minutes, every toll. Four tolls left... the rice won't make it."  (low point)
SCENE3('10', 4.8, root => {
  envIndia(root, 'highway'); S3.background = null; sky3('#ff9e6b', '#ffd9b0');
  const tr = put(indiaTruck3(), 0, 0, 0, root); const lo = put(lo3d({outfit: 'kurta'}), -1.5, 3.6, 0, root); lo.rotation.y = .8;
  [[10, '#3d6ea8'], [21, '#8e6bd1'], [-11, '#1f9d55']].forEach(([x, c]) => put(indiaTruck3({cab: c}), x, 0, 0, root));
  return {tr, lo};
}, (t, r) => {
  lo3dPose(r.lo, t > 2.6 ? 'panic' : 'idle', t);
  cam(lerpV([-6.5, 4.8, 9], [-4.8, 5.0, 7], ease(seg(t, 0, 4.8))).toArray(), [-1.5, 5.9, 0], 40);
  withAlpha(seg(t, .2, .5), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(300, 360, 480, 200, 40); ctx.fill();
    txt(540, 475, '12 MIN', 96, C.red); txt(540, 530, 'AT EVERY TOLL', 28, C.muted); });
  pill(540, 610, '4 TOLLS LEFT', C.red, back(seg(t, 1.8, 2.1)));
  cross(860, 380, back(seg(t, 3.2, 3.5)));
  tracker('LEVEL', 3, 4, 1);
});
CUE('10', [[.2, 'pop'], [.6, 'tick', .4], [1.2, 'tick', .4], [1.8, 'pop', .6], [2.4, 'tick', .4], [3.2, 'thud', .7]]);

// 11 "Then, one small sticker on the windscreen: FASTag. A scanner reads it as he rolls through."  (Pidge on the canopy)
SCENE3('11', 6.0, root => {
  envIndia(root, 'highway'); const plaza = tollPlaza3(root, 0, 0, 3);
  const tr = put(indiaTruck3({fastag: true}), -9, 0, -.6, root); const lo = put(lo3d({outfit: 'kurta'}), -1.5, 3.6, 0, tr);
  const beam = put(box3(.08, 4.0, .08, '#4f8fd9', {glow: '#4f8fd9', gi: 1.4, shadow: false, opacity: .7}), 0, 4.2, -.6, root);
  [[-20, 3.6, '#3d6ea8'], [-29, 3.6, '#e2483d'], [-20, -4.8, '#8e6bd1']].forEach(([x, z, c]) => put(indiaTruck3({cab: c, tarp: '#3d6ea8'}), x, 0, z, root));
  pidge3d(root, .6, 6.45, 2.5, 1.3); return {plaza, tr, lo, beam};
}, (t, r) => {
  const glow = seg(t, 1.0, 1.4); r.tr.userData.tag.material = mat('#ffffff', {glow: '#4f8fd9', gi: glow > 0 ? 1.2 : 0});
  const x = -9 + lerp(0, 6.5, ease(seg(t, 1.6, 3.4))) + easeIn(seg(t, 3.6, 6.0)) * 14; r.tr.position.x = x; r.tr.userData.wheels.forEach(w => spinWheel(w, x / .52));
  r.beam.visible = t > 2.8 && t < 3.6; r.beam.position.x = x + 3.9;
  const lift = ease(seg(t, 3.2, 3.6)); r.plaza.userData.arms[1].rotation.x = -lift * 1.4;
  lo3dPose(r.lo, t > 3.6 ? 'cheer' : 'idle', t);
  if (t < 1.8) camMove(seg(t, 0, 1.6), [[1.5, 3.6, 5.5], [-5.6, 2.6, -.6]], [[0, 3.4, 4.5], [-5.4, 2.7, -.6]], 34, 30);
  else camMove(seg(t, 1.8, 6.0), [[16, 4.5, 10], [-3, 2.4, -.6]], [[15, 3.2, 8], [3, 2.4, -.6]], 42, 42);
  card(540, 215, 'FASTAG', 'the sticker pays the toll', C.blue, back(seg(t, .1, .4)));
  tracker('LEVEL', 4, 4, 1);
  tick(880, 420, back(seg(t, 3.4, 3.7)));
});
CUE('11', [[.1, 'pop'], [1.0, 'ding', .7], [2.9, 'tick', .5], [3.2, 'click', .7], [3.6, 'engine', .6]]);

// 12 "Twelve minutes became under one."
SCENE3('12', 2.6, root => {
  const plaza = queueSet(root); const flow = []; root.children.forEach(o => { if (o.userData && o.userData.wheels && o.position.x < -5) flow.push(o); });
  flow.forEach(o => o.userData.x0 = o.position.x); return {plaza, flow};
}, (t, r) => {
  r.plaza.userData.arms.forEach(a => a.rotation.x = -1.4);
  r.flow.forEach(k => { const x = k.userData.x0 + t * 12; k.position.x = x; k.userData.wheels.forEach(w => spinWheel(w, x / .52)); });
  camMove(seg(t, 0, 2.6), [[10, 14, 16], [-60, -12, 0]], [[10, 12, 15], [-40, -8, 0]], 44, 42);
  const p = seg(t, .2, 1.6);
  withAlpha(seg(t, 0, .2), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(280, 400, 520, 200, 40); ctx.fill();
    txt(540, 510, p < 1 ? `${Math.round(lerp(12, 1, easeOut(p)))} MIN` : '< 1 MIN', 96, p < 1 ? C.red : C.green); txt(540, 570, 'AVERAGE WAIT AT THE TOLL', 26, C.muted); });
  tick(880, 420, back(seg(t, 1.6, 1.9)));
  tracker('LEVEL', 4, 4, 1);
});
CUE('12', [[.2, 'tick', .4], [.6, 'tick', .4], [1.0, 'tick', .4], [1.6, 'ding', .8]]);

// 13 "Saturday, the rice is gone first at the feast."
SCENE3('13', 3.8, root => {
  envIndia(root, 'village'); const tent = shamiana3(root, 0, 0);
  put(indiaTruck3(), -2, 0, -9, root);
  const lo = put(lo3d({outfit: 'kurta'}), 0, 0, 2.2, root); const conf = makeConfetti(root, 90, MARIGOLD); return {tent, lo, conf};
}, (t, r) => {
  lo3dPose(r.lo, 'bhangra', t); r.tent.userData.pot.children[1].position.y = .36 - ease(seg(t, .6, 3.0)) * .55;
  driveConfetti(r.conf, t, .2, [0, 8, 1], 10);
  camOrbit([0, 1.6, 1.2], 11, lerp(.3, -.3, ease(seg(t, 0, 3.8))), 2.6, 42);
  card(540, 215, 'SATURDAY', 'the rice goes first', C.green, back(seg(t, .1, .4)));
});
CUE('13', [[.1, 'chime', .7], [.2, 'pop'], [1.0, 'pop', .5], [2.0, 'pop', .5]]);

// 14 payoff "And the bull? Finally on holiday."  (follow card, either/or bubble, loop to 01)
SCENE3('14', 3.8, root => {
  envIndia(root, 'village'); S3.background = null; sky3('#ffb877', '#ffe3c2');
  const bull = put(bull3({color: OLD_BULL, shades: true}), 0, 0, 0, root); bullSit(bull, 1); bull.rotation.y = .5;
  const um = group3(root, -1.2, 0, -.6); put(cyl3(.05, .05, 3, '#f4f1ea'), 0, 1.5, 0, um); put(cone3(2.0, .8, '#e2483d', {seg: 8, outline: .02}), 0, 3.2, 0, um);
  const drink = group3(root, 2.4, 0, .2); put(ball3(.3, '#6dbb58', {outline: .04}), 0, .3, 0, drink); const st = cyl3(.02, .02, .5, '#e2483d'); st.position.set(.05, .7, 0); st.rotation.z = -.3; drink.add(st);
  return {bull};
}, (t, r) => {
  r.bull.userData.head.rotation.z = -.15 + Math.sin(t * 1.2) * .05;
  camOrbit([0, 1.1, 0], lerp(9, 6.5, ease(seg(t, 0, 3.8))), lerp(.9, .6, ease(seg(t, 0, 3.8))), 1.6, 40);
  qBubble(540, 600, 'TRUCK OR TRAIN?', back(seg(t, .6, .9)) * (1 - seg(t, 2.2, 2.4)) * .7);
  followCard(t, 1.4, 30);
  loopCut(t, 3.8, '01', .2);
});
CUE('14', [[.2, 'boing', .4], [.6, 'pop'], [1.4, 'pop', .8], [3.5, 'whoosh', .7]]);
