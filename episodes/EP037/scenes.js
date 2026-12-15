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
// EP037 (16 Dec 2026) - Ten tonnes of cut cane, a mill 15 km away, and the sugar is fading: one stalk becomes a sugar run (format "3d", India kit + sugar kit)
// Story: goal (Nani's freshly cut cane to the mill, 15 km) -> cut cane starts losing sugar -> carry it one bundle at a time -> WHEELS ON THE MILL (joke) ->
// chimney falls off -> 3 days: up to a tenth of the weight gone (real) -> low point -> Nani takes charge: tractor + trolley -> queue at the mill gate ->
// slip with your turn, cut only then (real) -> no two mills within 15 km, each has its own fields (real) -> Nani's own sugar in her chai -> Lo still chewing.
// Lo in a kurta: floss at the wheeled mill (05), robot dance on the trolley load (09), bhangra at dusk (13). Pidge on the hut wall at dusk (13). LEVEL n/5.
const ROT_X = Math.PI / 2;
const NANI = {outfit: 'kurta', suit: '#e2483d', pants: '#f2c14e', hair: true, hairCol: '#e8e4dc'};
const FRESH = new THREE.Color('#9cc84a'), DRY = new THREE.Color('#c9b46a');
// big HUD number box (white, centred)
function numBox(y, big, small, col, a) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(250, y - 110, 580, 200, 40); ctx.fill();
  txt(540, y + 5, big, 92, col); txt(540, y + 60, small, 28, C.muted); }); }
// sugar gauge (HUD): white panel, "SUGAR" bar at level p, colour shifts from green to amber as it drains
function sugarGauge(y, p, a) { if (a <= 0) return; withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(270, y - 60, 540, 120, 34); ctx.fill();
  txt(330, y + 12, 'SUGAR', 34, C.ink, 'left'); barPx(470, y - 16, 300, 32, p, p > .85 ? C.green : C.orange); }); }
// HUD clock face with a running hand
function clockHud(x, y, t, a) { if (a <= 0) return; at(x, y, a, () => { circle(0, 0, 62, C.white); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.stroke();
  for (let k = 0; k < 12; k++) { const q = k / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.sin(q) * 42, -Math.cos(q) * 42); ctx.lineTo(Math.sin(q) * 50, -Math.cos(q) * 50); ctx.stroke(); }
  const q = t * 2.4; ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(q) * 40, -Math.cos(q) * 40); ctx.stroke(); circle(0, 0, 9, C.red); }); }
// Nani's farm: dusty ground, a standing cane field behind, neem trees, a hut, and three piles of freshly cut cane
function farm(root, o = {}) { sky3(o.top || '#ffcf8a', o.bottom || '#fff1d6'); ground3(root, '#cfa86e');
  caneField3(root, -2, -12, 46, 9, 3.0); neem3(root, -12, -4, 1.2); neem3(root, 13, -6, 1.0); hut3(root, 9, -2.5, 1.0); cloud3(root, -8, 16, -40, 1.6);
  const piles = o.piles === false ? [] : [-2.8, 0, 2.8].map(x => canePile3(root, x, -2.0, 4, 22)); return piles; }
function dryPiles(piles, p) { piles.forEach(pl => { pl.userData.mat.color.copy(FRESH).lerp(DRY, clamp(p)); pl.scale.y = 1 - .12 * clamp(p); }); }
// Lo holding a tall cane stalk like a staff (stalk runs up through his right hand)
function staff(lo, len = 2.6) { const s = caneStalk3(len); lo.userData.rig.armR.add(s); s.position.set(0, -.6 - len * .5, .06); return s; }
// little white village temple with a saffron flag
function temple3(parent, x, z, s = 1) { const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(box3(3, 2.4, 3, '#f4f1ea', {outline: .02}), 0, 1.2, 0, g); const sh = cone3(1.5, 3.2, '#f4f1ea', {seg: 8, outline: .02}); sh.position.y = 4.0; g.add(sh);
  put(ball3(.2, '#f2c14e'), 0, 5.7, 0, g); put(cyl3(.03, .03, 1.4, '#7a5a3c'), 0, 6.4, 0, g); const f = box3(.7, .45, .02, '#f28a2e', {shadow: false}); f.position.set(.35, 6.8, 0); g.add(f);
  put(box3(1.0, 1.6, .05, '#b5532f'), 0, .8, 1.51, g); return g; }
// tractor + loaded trolley as one rig facing +x; returns {g, tr, tl}
function rig(parent, x, z, o = {}) { const g = group3(parent, x, 0, z); const tr = put(tractor3({color: o.color}), 0, 0, 0, g); const tl = put(trolley3({cane: o.cane !== false, dry: o.dry, color: o.tcol}), -3.3, 0, 0, g); return {g, tr, tl}; }

// 01 "Lo has ten tonnes of sugarcane, cut this morning from Nani's field."
SCENE3('01', 5.4, root => {
  const piles = farm(root); const lo = put(lo3d({outfit: 'kurta'}), .5, 0, 1.6, root); lo.rotation.y = -.25; staff(lo);
  const nani = put(lo3d(NANI), -4.2, 0, .9, root); nani.rotation.y = .5; return {piles, lo, nani};
}, (t, r) => {
  lo3dPose(r.lo, 'idle', t, {mouth: 1 + .6 * Math.abs(Math.sin(t * 7))}); r.lo.userData.rig.armR.rotation.x = -.35; r.lo.userData.rig.armR.rotation.z = .25;
  lo3dPose(r.nani, 'idle', t); r.nani.userData.rig.armR.rotation.z = 2.4 + Math.sin(t * 8) * .3;
  camMove(seg(t, 0, 5.2), [[1.15, 2.1, 4.6], [.45, 1.75, 1.6]], [[1.6, 2.5, 9.0], [-.6, 1.3, -.8]], 40, 46);
  card(540, 330, 'BUILD A SUGAR RUN', 'starting from one stalk', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 5, 1);
  pill(540, 1180, '10 TONNES, CUT TODAY', C.orange, back(seg(t, 2.6, 2.9)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [1.0, 'crack', .3], [2.6, 'pop', .7]]);

// 02 "The sugar mill is fifteen kilometres away."
SCENE3('02', 3.0, root => {
  sky3('#ffcf8a', '#fff1d6', false); ground3(root, '#cfa86e'); road3(root, 200, 6, 60, 2.5, Math.PI / 2);
  caneField3(root, 30, -9, 60, 8, 3.0); caneField3(root, 30, 14, 60, 8, 3.0); sugarMill3(root, 78, -6, 1.0);
  [-2.8, 0, 2.8].forEach(x => canePile3(root, x, -2.0, 4, 22)); sign3(root, 'SUGAR MILL 15 KM', 7, -.6, 0);
  const lo = put(lo3d({outfit: 'kurta'}), 4, 0, 2.5, root); lo.rotation.y = ROT_X; staff(lo); return {lo};
}, (t, r) => {
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.x = -.3;
  camMove(seg(t, 0, 3.0), [[.6, 2.5, 6.5], [20, 1.4, 0]], [[14, 18, 24], [55, 0, -4]], 40, 40);
  numBox(1040, '15 KM', 'TO THE MILL', C.navy, seg(t, .2, .45));
  tracker('LEVEL', 1, 5, 1);
});
CUE('02', [[.2, 'pop'], [.3, 'whoosh', .5]]);

// 03 "But once cane is cut, a clock starts. Its sugar begins to fade."
SCENE3('03', 4.2, root => { const piles = farm(root); return {piles}; }, (t, r) => {
  dryPiles(r.piles, seg(t, 1.5, 4.2) * .25);
  camOrbit([3.1, .8, -2.0], lerp(3.6, 3.0, ease(seg(t, 0, 4.2))), lerp(1.35, 1.0, ease(seg(t, 0, 4.2))), lerp(.6, .9, seg(t, 0, 4.2)), 40);
  card(540, 330, 'THE CLOCK STARTS', 'the moment it is cut', C.red, back(seg(t, .1, .4)));
  clockHud(540, 620, t, back(seg(t, .4, .7)));
  sugarGauge(1050, 1 - .2 * seg(t, 1.6, 4.2), seg(t, 1.5, 1.8));
  tracker('LEVEL', 1, 5, 1);
});
CUE('03', [[.1, 'pop'], [.5, 'tick', .5], [1.0, 'tick', .5], [1.5, 'tick', .5], [2.0, 'tick', .6], [2.5, 'tick', .6], [3.0, 'tick', .6], [3.5, 'tick', .7]]);

// 04 "So Lo carries it. One bundle at a time."
SCENE3('04', 3.2, root => {
  sky3('#ffcf8a', '#fff1d6'); ground3(root, '#cfa86e'); road3(root, 200, 5, 0, 2.5, Math.PI / 2); caneField3(root, 0, -8, 60, 8, 3.0); neem3(root, 8, -3, 1.1);
  const lo = put(lo3d({outfit: 'kurta'}), -2, 0, 2.5, root); lo.rotation.y = ROT_X; const b = caneBundle3(); lo.userData.rig.head.add(b); b.position.set(0, .3, 0); b.rotation.y = ROT_X;
  return {lo, b};
}, (t, r) => {
  const x = -2 + t * .9; r.lo.position.x = x; lo3dPose(r.lo, 'walk', t * .7); r.lo.userData.rig.armL.rotation.z = -2.6; r.lo.userData.rig.armR.rotation.z = 2.6;
  r.lo.userData.rig.armL.rotation.x = r.lo.userData.rig.armR.rotation.x = 0; r.lo.userData.rig.head.rotation.set(0, 0, 0);
  cam([x + 1.0, 1.6, 9.5], [x + .6, 1.5, 2.5], 38, 0, t);
  pill(540, 360, 'ONE BUNDLE AT A TIME', C.orange, back(seg(t, .3, .6)));
  withAlpha(seg(t, 1.6, 1.9), () => { ctx.fillStyle = 'rgba(255,255,255,.94)'; rr(300, 960, 480, 110, 34); ctx.fill(); txt(540, 1030, 'TOO SLOW', 52, C.red); });
  tracker('LEVEL', 2, 5, 1);
});
CUE('04', [[.3, 'pop'], [.6, 'thud', .3], [1.2, 'thud', .3], [1.6, 'boing', .5], [1.8, 'thud', .3], [2.4, 'thud', .3]]);

// 05 "Too slow. So he puts wheels on the whole sugar mill."  (absurd step)
SCENE3('05', 4.0, root => {
  sky3('#ffcf8a', '#fff1d6'); ground3(root, '#cfa86e'); caneField3(root, 0, -16, 70, 8, 3.0);
  const mill = sugarMill3(root, -3, -2, .55, {wheels: true}); const lo = put(lo3d({outfit: 'kurta'}), 5.2, 0, 3.4, root); lo.rotation.y = ROT_X;
  const rope = line3(root, '#c99a5a'); return {mill, lo, rope};
}, (t, r) => {
  const pop = back(seg(t, .3, .8)); r.mill.userData.giantWheels.forEach(w => w.scale.setScalar(Math.max(.001, pop)));
  const dancing = t > 1.0 && t < 2.8; lo3dPose(r.lo, dancing ? 'dance_floss' : t >= 2.8 ? 'push' : 'idle', t);
  if (t >= 2.8) { r.lo.rotation.y = ROT_X; r.lo.userData.rig.torso.rotation.x = -.35; } else r.lo.rotation.y = .6;
  aimLine(r.rope, [5.2, 1.3, 3.4], [-3 + 2.8, 1.0, -2 + 2.3]); r.rope.visible = t > 2.6;
  camOrbit([2.4, 2.2, .6], lerp(19, 16, ease(seg(t, 0, 4))), lerp(.55, .12, ease(seg(t, 0, 4))), lerp(.3, 2.2, seg(t, 0, 4)), 44);
  card(540, 330, 'PUT WHEELS ON THE MILL', 'obviously', C.blue, back(seg(t, .3, .6)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('05', [[.3, 'pop'], [.4, 'thud', .6], [.55, 'thud', .6], [.7, 'thud', .6], [1.0, 'whoosh', .5], [2.8, 'crack', .4]]);

// 06 "It moves one metre. The chimney falls off."
SCENE3('06', 3.2, root => {
  sky3('#ffcf8a', '#fff1d6'); ground3(root, '#cfa86e'); caneField3(root, 0, -16, 70, 8, 3.0);
  const mill = sugarMill3(root, -3, -2, .55, {wheels: true}); const lo = put(lo3d({outfit: 'kurta'}), 6.4, 0, 3.4, root); lo.rotation.y = ROT_X;
  const rope = line3(root, '#c99a5a'); const dust = makePuffs(root, 8, '#e3cfa6'); return {mill, lo, rope, dust};
}, (t, r) => {
  const mv = ease(seg(t, .1, 1.1)); r.mill.position.x = -3 + mv; r.mill.userData.giantWheels.forEach(w => spinWheel(w, mv / (2.2 * .55)));
  const fall = easeIn(seg(t, 1.5, 2.1)); r.mill.userData.chimney.rotation.z = -fall * 1.5;
  lo3dPose(r.lo, t < 1.2 ? 'push' : t < 2.1 ? 'idle' : 'panic', t); if (t < 1.2) r.lo.userData.rig.torso.rotation.x = -.35;
  aimLine(r.rope, [6.4, 1.3, 3.4], [r.mill.position.x + 2.8, 1.0, .3]);
  const cx = r.mill.position.x + 7.2 * .55 + 9 * .55; drivePuffs(r.dust, t - 2.1, cx, .2, -2.3, [1, .3], t > 2.1 && t < 3.0 ? 1 : 0, 1.6);
  cam([2.6, 4.6, 23], [2.6, 2.6, -1], 44, shakeAt(t, 2.1, .4, .12), t);
  numBox(560, '1 METRE', 'progress', C.navy, seg(t, .9, 1.1) * (1 - seg(t, 1.5, 1.6)));
  if (t > 2.1) { const [sx, sy] = toScreen(cx, .1, -2.3); pxfx(ctx, 'impacts/ground-slam', {x: sx, y: sy - 90, scale: 5, t: t - 2.1}); }
  card(540, 330, 'THE CHIMNEY', 'fell off', C.red, back(seg(t, 2.15, 2.4)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('06', [[.1, 'engine', .4], [1.1, 'click', .6], [1.5, 'crack', .8], [2.1, 'thud', 1], [2.15, 'boing', .3]]);

// 07 "Three days later, the cane has lost up to a tenth of its weight... and sugar with it."  (real)
SCENE3('07', 5.6, root => { const piles = farm(root, {top: '#ffb347', bottom: '#fff0c8'}); const sun = put(ball3(4, '#fff2a8', {glow: '#ffe066', gi: 1.4, shadow: false}), 20, 34, -70, root);
  return {piles, sun}; }, (t, r) => {
  dryPiles(r.piles, .25 + .75 * seg(t, .3, 3.0));
  camOrbit([0, 1.0, -2.0], lerp(11, 9, ease(seg(t, 0, 5.6))), lerp(-.6, .5, ease(seg(t, 0, 5.6))), lerp(5, 3.5, ease(seg(t, 0, 5.6))), 42);
  pill(540, 330, ['DAY 1', 'DAY 2', 'DAY 3'][Math.min(2, Math.floor(seg(t, 0, 2.4) * 3))], C.orange, back(seg(t, .1, .4)));
  numBox(600, 'UP TO 10%', 'OF ITS WEIGHT, GONE IN 3 DAYS', C.red, seg(t, 2.4, 2.7));
  sugarGauge(1050, .8 - .25 * seg(t, 3.6, 5.2), seg(t, 3.6, 3.9));
  tracker('LEVEL', 2, 5, 1);
});
CUE('07', [[.1, 'pop', .6], [.9, 'tick', .5], [1.7, 'tick', .5], [2.4, 'thud', .6], [3.6, 'hiss', .4]]);

// 08 "Nani's whole year, drying out."  (low point)
SCENE3('08', 3.0, root => { const piles = farm(root, {top: '#ffb347', bottom: '#fff0c8'}); dryPiles(piles, 1);
  const lo = put(lo3d({outfit: 'kurta'}), 0, 1.75, -2.0, root); const nani = put(lo3d(NANI), 1.8, 0, .9, root); nani.rotation.y = -.5; return {lo, nani}; }, (t, r) => {
  lo3dPose(r.lo, 'sit', t); r.lo.userData.rig.armL.rotation.x = r.lo.userData.rig.armR.rotation.x = -.7; r.lo.userData.rig.head.rotation.x = .5;
  lo3dPose(r.nani, 'idle', t); r.nani.userData.rig.head.rotation.x = .3;
  camMove(seg(t, 0, 3.0), [[1.4, 2.6, 7.5], [.8, 1.9, -.8]], [[1.4, 8.5, 11.5], [.8, 1.2, -1]], 42, 44);
  card(540, 330, 'DRYING OUT', "Nani's whole year", C.red, back(seg(t, .2, .5)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('08', [[.2, 'thud', .6], [1.0, 'whoosh', .3]]);

// 09 "So Nani takes charge. Tractor, trolley, stacked high, and the field moves in a few trips."
SCENE3('09', 5.6, root => {
  sky3('#ffcf8a', '#fff1d6'); ground3(root, '#cfa86e'); road3(root, 300, 6, 0, 0, Math.PI / 2); caneField3(root, 0, -9, 120, 8, 3.0);
  for (let k = -3; k < 4; k++) neem3(root, k * 14 + 4, -5, 1.0);
  const R = rig(root, 0, 0); const nani = put(lo3d(NANI), 0, 0, 0, R.tr); nani.position.set(-.55, 1.2, 0); nani.rotation.y = ROT_X;
  const lo = put(lo3d({outfit: 'kurta'}), 0, 0, 0, R.tl); lo.position.set(0, 1.7, 0); lo.rotation.y = .3; const ex = makePuffs(root, 6, '#9aa1a8');
  return {R, nani, lo, ex};
}, (t, r) => {
  const x = -6 + t * 3.2; r.R.g.position.x = x; spinTractor(r.R.tr, x); r.R.tl.userData.wheels.forEach(w => spinWheel(w, x / .55));
  r.R.g.position.y = Math.abs(Math.sin(t * 9)) * .03;
  lo3dPose(r.nani, 'sit', t); r.nani.userData.rig.armL.rotation.x = r.nani.userData.rig.armR.rotation.x = -1.3;
  lo3dPose(r.lo, 'dance_robot', t);
  drivePuffs(r.ex, t, x + 1.1, 2.5, .25, [-1, 0], 1, .5);
  if (t < 3.0) cam([x + .5, 3.0, 15.5], [x - 1.6, 2.0, 0], 42, 0, t);
  else camMove(seg(t, 3.0, 5.6), [[x + 9, 1.6, 7], [x - 1, 2.0, 0]], [[x + 10, 6, 10], [x - 1.5, 1.6, 0]], 42, 44);
  card(540, 330, 'TRACTOR + TROLLEY', 'stacked high', C.green, back(seg(t, .3, .6)));
  withAlpha(seg(t, 3.4, 3.6), () => { ctx.fillStyle = 'rgba(255,255,255,.94)'; rr(290, 1110, 500, 120, 36); ctx.fill(); txt(420, 1185, 'A FEW TRIPS', 38, C.ink); });
  [0, 1, 2].forEach(k => tick(700 + k * 60, 1170, .55 * back(seg(t, 3.7 + k * .4, 4.0 + k * .4))));
  tracker('LEVEL', 3, 5, 1);
});
CUE('09', [[0, 'engine', .7], [.3, 'pop'], [3.4, 'pop', .6], [3.7, 'ding', .5], [4.1, 'ding', .6], [4.5, 'ding', .7]]);

// 10 "But at the mill gate, the trolley queue stretches past the temple."
SCENE3('10', 3.8, root => {
  sky3('#ffcf8a', '#fff1d6'); ground3(root, '#cfa86e'); road3(root, 300, 6, -60, 0, Math.PI / 2); sugarMill3(root, 10, -6, .8);
  const cols = ['#d9302c', '#1f7a4a', '#4f8fd9', '#d9302c', '#f28a2e', '#1f7a4a', '#d9302c', '#4f8fd9', '#8e6bd1'];
  const rigs = cols.map((c, k) => rig(root, -2 - k * 8.2, 0, {color: c, tcol: ['#2f7fbf', '#f2c14e', '#e2483d'][k % 3]}));
  temple3(root, -48, -6, 1.2); neem3(root, -30, -6, 1.1); neem3(root, -55, 6, 1.0);
  const lo = put(lo3d({outfit: 'kurta'}), -2 - 8 * 8.2 + 2.0, 0, 2.4, root); lo.rotation.y = .4; return {rigs, lo};
}, (t, r) => {
  r.rigs.forEach((R, k) => { R.g.position.y = Math.abs(Math.sin(t * 20 + k)) * .02; });
  lo3dPose(r.lo, t > 2.0 ? 'panic' : 'idle', t);
  camMove(seg(t, 0, 3.6), [[5, 3.2, 8], [-6, 1.8, 0]], [[-28, 10, 18], [-48, 2.0, -5]], 44, 44);
  card(540, 330, 'THE QUEUE', 'past the temple', C.red, back(seg(t, .2, .5)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('10', [[.2, 'pop'], [.6, 'tick', .4], [1.2, 'tick', .4], [1.8, 'tick', .5], [2.2, 'honk', .4], [2.6, 'tick', .5], [3.2, 'tick', .5]]);

// 11 "So the mill gives each farm a slip with its turn. Get the slip, then cut."  (real)
function slipHud(t, a, stamp) { if (a <= 0) return; at(540, 700, a, () => { ctx.rotate(-.04);
  ctx.fillStyle = '#fffaf0'; rr(-260, -230, 520, 460, 18); ctx.fill(); ctx.strokeStyle = 'rgba(34,49,63,.25)'; ctx.lineWidth = 4; ctx.stroke();
  txt(0, -165, 'CANE SUPPLY SLIP', 44, C.navy); ctx.fillStyle = 'rgba(34,49,63,.2)'; ctx.fillRect(-220, -140, 440, 4);
  txt(-210, -80, "FARM", 30, C.muted, 'left'); txt(210, -80, "NANI'S FIELD", 34, C.ink, 'right');
  txt(-210, -10, "YOUR TURN", 30, C.muted, 'left'); txt(210, -10, 'TODAY', 34, C.ink, 'right');
  txt(-210, 60, "THEN", 30, C.muted, 'left'); txt(210, 60, 'CUT + DRIVE IN', 34, C.ink, 'right');
  if (stamp > 0) at(90, 150, stamp, () => { ctx.rotate(-.18); ctx.strokeStyle = C.green; ctx.lineWidth = 10; rr(-150, -50, 300, 100, 16); ctx.stroke(); txt(0, 18, 'GO', 64, C.green); }); }); }
SCENE3('11', 5.2, root => {
  sky3('#ffcf8a', '#fff1d6'); ground3(root, '#cfa86e'); road3(root, 300, 6, -60, 0, Math.PI / 2); sugarMill3(root, 10, -6, .8);
  caneField3(root, -40, -9, 60, 8, 3.0); const R = rig(root, -14, 0); const nani = put(lo3d(NANI), 0, 0, 0, R.tr); nani.position.set(-.55, 1.2, 0); nani.rotation.y = ROT_X;
  const lo = put(lo3d({outfit: 'kurta'}), 0, 0, 0, R.tl); lo.position.set(.6, 1.7, 0); lo.rotation.y = ROT_X; return {R, nani, lo};
}, (t, r) => {
  const x = -14 + 18 * ease(seg(t, 2.4, 5.2)); r.R.g.position.x = x; spinTractor(r.R.tr, x); r.R.tl.userData.wheels.forEach(w => spinWheel(w, x / .55));
  lo3dPose(r.nani, 'sit', t); r.nani.userData.rig.armL.rotation.x = r.nani.userData.rig.armR.rotation.x = -1.3; lo3dPose(r.lo, 'cheer', t);
  cam([x + 3.5, 3.0, 15], [x + .5, 2.0, -1], 42, 0, t);
  const slipA = back(seg(t, .1, .45)) * (1 - seg(t, 2.6, 2.9)); slipHud(t, slipA, back(seg(t, 1.5, 1.8)));
  if (t > 1.5 && t < 2.8) pxfx(ctx, 'pickups/collect-burst', {x: 630, y: 850, scale: 6, t: t - 1.5});
  pill(540, 1180, 'STRAIGHT IN', C.green, back(seg(t, 3.6, 3.9)));
  tracker('LEVEL', 4, 5, 1);
});
CUE('11', [[.1, 'whoosh', .5], [.3, 'pop'], [1.5, 'thud', .7], [1.6, 'chime', .8], [2.5, 'engine', .5], [3.6, 'pop', .7], [4.6, 'ding', .6]]);

// 12 "By law, no two mills stand within fifteen kilometres, so every mill has its own fields of cane."  (real)
SCENE3('12', 6.0, root => {
  sky3('#9fd8ff', '#fff3dc', false); ground3(root, '#c7b27c');
  const M = [[-13, -6, '#e2483d'], [13, -6, '#4f8fd9'], [0, 14, '#1f9d55']];
  const rings = M.map(([x, z, c]) => { const ring = new THREE.Mesh(new THREE.RingGeometry(10.2, 11, 64), new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: .85}));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, .05, z); root.add(ring);
    const fill = new THREE.Mesh(new THREE.CircleGeometry(10.2, 64), new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: .12})); fill.rotation.x = -Math.PI / 2; fill.position.set(x, .04, z); root.add(fill);
    [[-5, -4], [5, -3], [-4, 5], [5, 5]].forEach(([a, b]) => caneField3(root, x + a, z + b, 5, 3, 1.6)); sugarMill3(root, x, z - .5, .3); return [ring, fill]; });
  return {rings, M};
}, (t, r) => {
  r.rings.forEach(([ring, fill], k) => { const s = Math.max(.001, ease(seg(t, 2.6 + k * .3, 3.4 + k * .3))); ring.scale.setScalar(s); fill.scale.setScalar(s); });
  camMove(seg(t, 0, 6.0), [[0, 34, 30], [0, 0, 1]], [[0, 52, 22], [0, 0, 2]], 44, 44);
  pill(540, 330, 'BY LAW', C.navy, back(seg(t, .1, .4)));
  const [ax, ay] = toScreen(-13, 2, -6), [bx, by] = toScreen(13, 2, -6);
  arrowPx(ax + 40, ay - 60, bx - 40, by - 60, C.ink, 10, seg(t, .5, 1.2)); arrowPx(bx - 40, by - 60, ax + 40, ay - 60, C.ink, 10, seg(t, .5, 1.2));
  numBox(1040, '15 KM', 'AT LEAST, BETWEEN MILLS', C.navy, seg(t, .8, 1.1));
  pill(540, 1180, 'EVERY MILL, ITS OWN FIELDS', C.green, back(seg(t, 3.6, 3.9)));
  tracker('LEVEL', 5, 5, 1);
});
CUE('12', [[.1, 'pop'], [.5, 'whoosh', .5], [.8, 'ding', .6], [2.6, 'pop', .5], [2.9, 'pop', .5], [3.2, 'pop', .5], [3.6, 'chime', .7]]);

// 13 "That night, Nani stirs her own sugar into her chai."  (Pidge on the hut wall)
SCENE3('13', 3.8, root => {
  sky3('#3b3f7a', '#f2a65a'); ground3(root, '#a88a5e'); hut3(root, 0, -3.2, 1.2); neem3(root, -5, -4, 1.1);
  put(box3(1.2, .5, .8, '#8a5a32', {outline: .02}), 0, .25, .2, root);
  const nani = put(lo3d(NANI), -.2, .5, -.6, root); const ch = put(chai3(), .25, .5, .45, root); ch.scale.setScalar(2.2);
  const spoon = put(box3(.02, .32, .02, '#c6ccd2'), .25, .95, .45, root); const lamp = put(ball3(.14, '#ffd27a', {glow: '#ffb84a', gi: 1.6, shadow: false}), -1.1, 2.0, -1.9, root);
  const steam = makePuffs(root, 5, '#ffffff'); pidge3d(root, -1.4, 2.16, -1.9, 1.4); const lo = put(lo3d({outfit: 'kurta'}), 1.5, 0, -1.4, root); lo.rotation.y = -.4; return {nani, spoon, steam, lo, ch};
}, (t, r) => {
  lo3dPose(r.nani, 'sit', t); r.nani.userData.rig.armR.rotation.x = -1.0 + Math.sin(t * 6) * .12; r.nani.userData.rig.head.rotation.x = .15;
  r.spoon.position.x = .25 + Math.sin(t * 6) * .04; r.spoon.position.z = .45 + Math.cos(t * 6) * .04; r.spoon.rotation.z = Math.sin(t * 6) * .25;
  drivePuffs(r.steam, t * .6, .25, .85, .45, [0, .05], 1, .08);
  lo3dPose(r.lo, t > 1.2 ? 'bhangra' : 'idle', t);
  camMove(seg(t, 0, 3.8), [[.8, 1.6, 3.4], [.2, 1.1, .1]], [[1.4, 2.2, 6.4], [.6, 1.2, -.6]], 40, 44);
  pill(540, 330, 'HER OWN SUGAR', C.orange, back(seg(t, .6, .9)));
  if (t > .9) pxfx(ctx, 'holy/heal', {x: 610, y: 980, scale: 5, t: t - .9});
});
CUE('13', [[.2, 'click', .4], [.6, 'pop'], [.9, 'chime', .8], [1.2, 'whoosh', .3]]);

// 14 payoff "And Lo? Still chewing his first stalk."  (follow card, either/or bubble, loop to 01)
SCENE3('14', 3.2, root => { const piles = farm(root); piles.forEach(p => p.visible = false);
  const lo = put(lo3d({outfit: 'kurta'}), .5, 0, 1.6, root); lo.rotation.y = -.25; staff(lo, 1.4); return {lo}; }, (t, r) => {
  lo3dPose(r.lo, 'idle', t, {mouth: 1 + .7 * Math.abs(Math.sin(t * 8))}); r.lo.userData.rig.armR.rotation.x = -.35; r.lo.userData.rig.armR.rotation.z = .25;
  r.lo.userData.rig.head.rotation.z = Math.sin(t * 3) * .1;
  camMove(seg(t, 0, 3.2), [[1.6, 2.4, 6.5], [.4, 1.6, 1.4]], [[1.15, 2.1, 4.6], [.45, 1.75, 1.6]], 42, 40);
  qBubble(540, 620, 'CHEW OR JUICE?', back(seg(t, .4, .7)) * (1 - seg(t, 1.9, 2.1)));
  followCard(t, 1.2, 37);
  loopCut(t, 3.2, '01', .2);
});
CUE('14', [[.2, 'crack', .4], [.4, 'pop'], [1.2, 'pop', .8], [2.9, 'whoosh', .7]]);
