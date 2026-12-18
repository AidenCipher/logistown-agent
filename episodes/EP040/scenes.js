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
// EP040 (20 Dec 2026) - Why is Lo guarding fifty sacks of rice with crocodiles? A pile of sacks becomes a village co-op godown (format "3d", India + new GRAIN STORE kit)
// Story: hook (Lo + crocodile moat, "let's back up") -> goal (Nani's fifty sacks must last till spring so she needn't sell at the harvest low) -> courtyard stack, dew soaks the bottom row ->
// rats -> CROCODILE MOAT (joke) -> rats swim, crocs hungry -> raised plinth + tarpaulin like the big depots (real: CAP storage) -> still outdoors, fog, musty -> low point (3 months to go) ->
// co-op godown: walls, roof, air vents (real: PACS godowns, ventilated) -> advance against stored grain, no distress sale (real) -> Amravati: ~300 farmers, ~32,000 bags (real) -> spring, every sack dry -> crocs take Lo's job.
// Lo in a kurta: floss at the moat (05), panic (06), robot dance tying the tarp (07), slumped at dusk (09), bhangra in spring (13). Pidge on the godown roof (13). LEVEL n/5.
const NANI = {outfit: 'kurta', suit: '#e2483d', pants: '#f2c14e', hair: true, hairCol: '#e8e4dc'};
const CLERK = {outfit: 'kurta', suit: '#2fb39a', pants: '#2b3a67'};
const FARMERS = [{outfit: 'kurta', suit: '#f4f1ea', pants: '#f4f1ea'}, {outfit: 'kurta', suit: '#8e3b46', pants: '#2b3a67', hair: true}, {outfit: 'kurta', suit: '#f2c14e', pants: '#f4f1ea'},
  {outfit: 'kurta', suit: '#4f8fd9', pants: '#f4f1ea', hair: true}, {outfit: 'kurta', suit: '#e2483d', pants: '#2b3a67'}];
function numBox(y, big, small, col, a, bs = 92) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(200, y - 110, 680, 200, 40); ctx.fill();
  txt(540, y + 5, big, bs, col); txt(540, y + 60, small, 28, C.muted); }); }
function noteBox(y, text, col, a, size = 44) { withAlpha(a, () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(170, y - 70, 740, 120, 36); ctx.fill(); txt(540, y + 12, text, size, col); }); }
function kurtaLo(x, y, z, ry = 0, root, stick = false) { const lo = put(lo3d({outfit: 'kurta'}), x, y, z, root); lo.rotation.y = ry;
  if (stick) { const s = put(cyl3(.04, .04, 1.9, '#7a5a3c'), 0, -.55, .12, lo.userData.rig.armR); s.rotation.x = .1; } return lo; }
function person(o, x, y, z, ry, root) { const p = put(lo3d(o), x, y, z, root); p.rotation.y = ry; return p; }
// Nani's courtyard: warm sky, dusty ground, her hut, neem trees
function yard(root, o = {}) { sky3(o.top || '#ffcf8a', o.bottom || '#fff1d6'); ground3(root, o.ground || '#d9b37a');
  hut3(root, -7.5, -7, 1.4, '#e8c9a0'); hut3(root, 8, -9, 1.2, '#f1d7b0');
  [[-13, -4], [12, -3], [3, -16], [-4, -18]].forEach(([x, z], k) => neem3(root, x, z, 1.2 + (k % 2) * .3)); }
// fifty-odd sacks (5-4-3-2-1 pyramid = 55) at (x, y, z)
const pile = (root, x, y, z, col) => sackPile3(root, x, y, z, 5, 4, col);
// crocodiles circling the moat (radius rr) around (cx, cz)
function circleCrocs(crocs, t, cx, cz, rr, sp = .22) { crocs.forEach((c, k) => { const a = k * Math.PI * 2 / crocs.length + 1.0 + t * sp;
  c.position.set(cx + Math.cos(a) * rr, -.05, cz + Math.sin(a) * rr); c.rotation.y = -a - Math.PI; c.userData.tail.rotation.y = Math.sin(t * 4 + k) * .4; }); }
function snap(c, t, t0) { c.userData.jaw.rotation.z = -.55 * Math.abs(Math.sin(Math.max(0, t - t0) * 9)) * (t > t0 ? 1 : 0); }

// 01 "This is Lo, guarding Nani's rice with crocodiles. Let's back up."  (frame 1: the absurd end state)
const F1 = [[3.5, 6.0, 15.5], [0, 1.0, .5]];
SCENE3('01', 4.6, root => { yard(root); const p = pile(root, 0, 0, -.4); moat3(root, 0, 0, 4.6, 6.8);
  const crocs = [0, 1, 2].map(() => put(croc3(1), 0, 0, 0, root)); const lo = kurtaLo(1.2, 0, 3.4, .2, root, true); return {p, crocs, lo}; }, (t, r) => {
  circleCrocs(r.crocs, t, 0, 0, 5.7); r.crocs.forEach((c, k) => snap(c, t, .4 + k * .7));
  lo3dPose(r.lo, 'idle', t); r.lo.userData.rig.armR.rotation.x = -.3;
  const back3 = seg(t, 2.6, 4.6);
  camMove(seg(t, 0, 2.6), F1, [[2.4, 4.6, 13], [0, 1.2, .5]], 44, 44);
  if (t > 2.6) cam([lerp(2.4, 6, ease(back3)), lerp(4.6, 11, ease(back3)), lerp(13, 22, ease(back3))], [0, 1.0, 0], 44, 0, t);
  card(540, 330, 'BUILD A GRAIN STORE', 'starting from a pile of sacks', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  tracker('LEVEL', 1, 5, 1);
  pill(540, 1180, 'GUARDING NANI\'S RICE', C.green, back(seg(t, .8, 1.1)) * (1 - seg(t, 2.5, 2.7)));
  pill(540, 1180, '◀◀  LET\'S BACK UP', C.navy, back(seg(t, 2.7, 3.0)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.4, 'crack', .5], [1.1, 'crack', .5], [1.8, 'crack', .5], [2.7, 'whoosh', .8]]);

// 02 "Nani just harvested fifty sacks of rice. Her whole year."
SCENE3('02', 3.6, root => { sky3('#ffd59a', '#fff4dc'); ground3(root, '#c9b062');
  for (let k = -7; k <= 7; k++) put(box3(30, .12, .25, '#a8923f', {shadow: false}), 0, .06, k * 1.6 - 4, root);   // stubble rows of the cut paddy field
  [[-14, -14], [13, -16], [-20, -4]].forEach(([x, z]) => neem3(root, x, z, 1.3)); hut3(root, 10, -20, 1.2);
  const p = pile(root, 0, 0, 0); const nani = person(NANI, 2.2, 0, 3.2, -.3, root); return {p, nani}; }, (t, r) => {
  const S = r.p.userData.sacks, n = S.length; S.forEach((s, k) => s.scale.setScalar(Math.max(.001, back(seg(t, k / n * 1.4, k / n * 1.4 + .2)))));
  lo3dPose(r.nani, t > 1.5 ? 'cheer' : 'idle', t);
  camMove(seg(t, 0, 3.6), [[4, 2.6, 12], [.5, 1.2, 1]], [[1.5, 17, 6.5], [0, 0, 1]], 44, 48);
  pill(540, 330, `${countTo(1, 50, seg(t, 0, 1.4))} SACKS OF RICE`, C.orange, back(seg(t, .05, .3)));
  noteBox(1150, 'A WHOLE YEAR\'S WORK', C.green, seg(t, 1.9, 2.2), 46);
  tracker('LEVEL', 1, 5, 1);
});
CUE('02', [[.1, 'pop', .6], [.4, 'tick', .3], [.7, 'tick', .3], [1.0, 'tick', .3], [1.3, 'tick', .3], [1.5, 'ding', .6], [1.9, 'pop']]);

// 03 "Sell at harvest and the price is low, so she'll wait for spring."
SCENE3('03', 4.4, root => { yard(root); const p = pile(root, 0, 0, 0); const nani = person(NANI, 2.8, 0, 2.6, -.3, root); const lo = kurtaLo(-2.8, 0, 2.6, .3, root); return {p, nani, lo}; }, (t, r) => {
  lo3dPose(r.nani, t > 1.6 ? 'point' : 'idle', t); r.nani.userData.rig.head.rotation.y = t < 1.6 ? Math.sin(t * 6) * .35 * seg(t, .6, .9) : 0;   // shakes her head at selling now
  lo3dPose(r.lo, 'idle', t);
  camOrbit([0, 1.4, 1], 12, lerp(-.6, .5, ease(seg(t, 0, 4.4))), 4.5, 44, 0, t);
  withAlpha(seg(t, .2, .5) * (1 - seg(t, 1.9, 2.1)), () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(220, 900, 640, 260, 40); ctx.fill();
    txt(540, 975, 'SELL AT HARVEST?', 46, C.ink); txt(540, 1080, 'PRICE: LOW', 72, C.red); cross(840, 1040, back(seg(t, .9, 1.2))); });
  numBox(1060, 'WAIT 4 MONTHS', 'DECEMBER → APRIL', C.green, seg(t, 2.1, 2.4), 80);
  pill(540, 330, 'WAIT FOR SPRING', C.green, back(seg(t, 2.4, 2.7)));
  tracker('LEVEL', 1, 5, 1);
});
CUE('03', [[.2, 'pop', .6], [.9, 'boing', .4], [2.1, 'pop'], [2.4, 'chime', .5]]);

// 04 "So Lo stacks them in the courtyard. By morning, dew has soaked the bottom row."
SCENE3('04', 4.8, root => { yard(root, {top: '#a9b8d8', bottom: '#ffdcb8'}); const p = pile(root, 0, 0, -.5);
  const wet = p.userData.sacks.slice(0, 25).map(s => { const w = put(riceSack3('#9c8a66'), s.position.x, s.position.y, s.position.z, p); w.scale.setScalar(.001); return w; });
  const drops = []; for (let k = 0; k < 24; k++) drops.push(put(ball3(.07, '#bfe3ff', {glow: '#bfe3ff', gi: .6, shadow: false}), (rand(k) - .5) * 4.6, .25 + rand(k + 9) * .3, 1.75 + rand(k + 3) * .2 - .5, root));
  const lo = kurtaLo(-3.4, 0, 2.2, .9, root); const sack = put(riceSack3(), 0, .5, .35, lo.userData.rig.torso); return {p, wet, drops, lo, sack}; }, (t, r) => {
  const S = r.p.userData.sacks; S.forEach((s, k) => s.scale.setScalar(k < 25 ? 1 : Math.max(.001, back(seg(t, (k - 25) / 30 * 1.2, (k - 25) / 30 * 1.2 + .15)))));
  r.wet.forEach((w, k) => w.scale.setScalar(Math.max(.001, 1.03 * ease(seg(t, 2.3 + (k % 5) * .1, 2.8 + (k % 5) * .1)))));
  r.drops.forEach((d, k) => d.scale.setScalar(Math.max(.001, back(seg(t, 2.2 + k * .04, 2.4 + k * .04)))));
  lo3dPose(r.lo, t < 1.6 ? 'walk' : t > 3.0 ? 'panic' : 'idle', t); r.sack.visible = t < 1.6;
  cam([lerp(-6, 3, ease(seg(t, 0, 4.8))), 1.6, 8.5], [lerp(-1.5, 1, ease(seg(t, 0, 4.8))), .8, -.5], 42, 0, t);
  if (t < 2.0) pill(540, 330, 'THE COURTYARD', C.orange, back(seg(t, .1, .4)) * (1 - seg(t, 1.8, 2.0)));
  else pill(540, 330, 'BY MORNING', C.blue, back(seg(t, 2.0, 2.3)));
  noteBox(1150, 'BOTTOM ROW: SOAKED', C.red, seg(t, 3.0, 3.3), 46);
  tracker('LEVEL', 1, 5, 1);
});
CUE('04', [[.1, 'pop', .5], [.4, 'thud', .3], [.8, 'thud', .3], [1.2, 'thud', .3], [2.0, 'pop'], [2.3, 'hiss', .4], [3.0, 'boing', .5]]);

// 05 "Night two, the rats arrive. So... a moat. With crocodiles."  (absurd step; Lo flosses)
SCENE3('05', 5.0, root => { yard(root, {top: '#1d2450', bottom: '#3b3f7a', ground: '#8a7458'}); const p = pile(root, 0, 0, 0);
  const lamp = new THREE.PointLight('#ffd9a0', 1.4, 30); lamp.position.set(3, 7, 6); root.add(lamp);
  const rats = []; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + .3; const rt = put(rat3(1.1), Math.cos(a) * 12, 0, Math.sin(a) * 12, root); rt.rotation.y = -a + Math.PI; rt.userData.a = a; rats.push(rt); }
  const moat = moat3(root, 0, 0, 4.6, 6.8); const crocs = [0, 1, 2].map(() => put(croc3(1), 0, 0, 0, root));
  const lo = kurtaLo(0, 0, 3.6, 0, root); return {rats, moat, crocs, lo}; }, (t, r) => {
  r.rats.forEach((rt, k) => { const d = lerp(12, 7.6, ease(seg(t, .1 + k * .05, 1.6 + k * .05))); rt.position.set(Math.cos(rt.userData.a) * d, Math.abs(Math.sin(t * 22 + k)) * .05, Math.sin(rt.userData.a) * d);
    rt.userData.tail.rotation.y = Math.sin(t * 12 + k) * .5; });
  r.moat.scale.setScalar(Math.max(.001, ease(seg(t, 2.4, 3.0))));
  circleCrocs(r.crocs, t, 0, 0, 5.7); r.crocs.forEach((c, k) => { c.scale.setScalar(Math.max(.001, back(seg(t, 3.1 + k * .15, 3.4 + k * .15)))); snap(c, t, 3.5 + k * .2); });
  lo3dPose(r.lo, t > 3.4 ? 'dance_floss' : t > 1.2 ? 'panic' : 'idle', t);
  camMove(seg(t, 0, 5.0), [[0, 30, 9], [0, 0, 0]], [[0, 14, 14], [0, 0, 1.5]], 46, 50);
  pill(540, 330, 'NIGHT TWO', C.navy, back(seg(t, .1, .4)) * (1 - seg(t, 2.2, 2.4)));
  card(540, 330, 'BUILD A MOAT', 'with crocodiles', C.blue, back(seg(t, 2.5, 2.8)));
  tracker('LEVEL', 2, 5, 1);
});
CUE('05', [[.1, 'pop', .6], [.3, 'tick', .35], [.6, 'tick', .35], [.9, 'tick', .35], [1.2, 'boing', .5], [2.4, 'hiss', .6], [2.5, 'pop'], [3.1, 'pop', .6], [3.5, 'crack', .6]]);

// 06 "But rats swim. And now the crocodiles are hungry."
SCENE3('06', 4.0, root => { yard(root, {top: '#1d2450', bottom: '#3b3f7a', ground: '#8a7458'}); pile(root, 0, 0, 0);
  const lamp = new THREE.PointLight('#ffd9a0', 1.4, 30); lamp.position.set(3, 7, 8); root.add(lamp); moat3(root, 0, 0, 4.6, 6.8);
  const rats = []; for (let k = 0; k < 5; k++) { const a = -.9 + k * .45; const rt = put(rat3(1.1), 0, 0, 0, root); rt.userData.a = a; rats.push(rt); }
  const crocs = [0, 1, 2].map((k) => { const a = 1.0 + k * .55; const c = put(croc3(1), Math.cos(a) * 5.7, -.05, Math.sin(a) * 5.7, root); c.rotation.y = -a - Math.PI / 2; return c; });
  const lo = kurtaLo(.5, 0, 8.6, Math.PI, root, true); return {rats, crocs, lo}; }, (t, r) => {
  r.rats.forEach((rt, k) => { const d = lerp(7.6, 4.2, ease(seg(t, .1 + k * .1, 1.8 + k * .1))); const a = rt.userData.a; rt.position.set(Math.cos(a) * d, d < 6.8 && d > 4.6 ? -.1 + Math.sin(t * 8 + k) * .05 : 0, Math.sin(a) * d);
    rt.rotation.y = -a + Math.PI; rt.userData.tail.rotation.y = Math.sin(t * 12 + k) * .5; });
  r.crocs.forEach((c, k) => { const turn = ease(seg(t, 2.0 + k * .15, 2.6 + k * .15)); const a = 1.0 + k * .55; const tgt = Math.atan2(8.6 - c.position.z, .5 - c.position.x);
    c.rotation.y = lerp(-a - Math.PI / 2, -tgt, turn); c.userData.head.rotation.z = .25 * turn; snap(c, t, 2.8 + k * .2); });
  lo3dPose(r.lo, t > 2.4 ? 'panic' : 'idle', t);
  camOrbit([0, .8, 3], 13, lerp(.9, .3, ease(seg(t, 0, 4.0))), 2.6, 46, 0, t);
  if (t > .9) { const [sx, sy] = toScreen(Math.cos(-.45) * 6, 0, Math.sin(-.45) * 6); pxfx(ctx, 'water/splash', {x: sx, y: sy - 50, scale: 5, t: t - .9}); }
  pill(540, 330, 'RATS CAN SWIM', C.red, back(seg(t, .3, .6)) * (1 - seg(t, 2.0, 2.2)));
  speech(540, 600, 'SNAP.', back(seg(t, 2.8, 3.1)), C.white);
  tracker('LEVEL', 2, 5, 1);
});
CUE('06', [[.2, 'pop', .6], [.9, 'thud', .3], [1.1, 'tick', .3], [2.0, 'whoosh', .4], [2.8, 'crack', .7], [3.0, 'crack', .5]]);

// 07 "So he copies the big depots: a raised plinth off the damp ground, tarpaulin tied tight on top."  (real: cover-and-plinth storage)
SCENE3('07', 5.4, root => { yard(root); const pl = plinth3(root, 0, 0, 5.8, 5.2, .9); const p = pile(pl, 0, pl.userData.top, 0); const tp = put(tarp3(5.4, 2.5, 4.8), 0, pl.userData.top, 0, pl);
  const lo = kurtaLo(-3.6, 0, 3.6, -.6, root); return {pl, p, tp, lo}; }, (t, r) => {
  r.pl.scale.y = Math.max(.001, back(seg(t, 0, .7)));
  const S = r.p.userData.sacks, n = S.length; S.forEach((s, k) => s.scale.setScalar(Math.max(.001, back(seg(t, 1.0 + k / n * 1.0, 1.15 + k / n * 1.0)))));
  const drop = easeIn(seg(t, 2.6, 3.2)); r.tp.position.y = r.pl.userData.top + (1 - drop) * 9; r.tp.visible = t > 2.5;
  r.tp.userData.flap.rotation.x = 0;
  lo3dPose(r.lo, t > 3.3 ? 'dance_robot' : 'idle', t);
  camMove(seg(t, 0, 5.4), [[-11, 1.6, 15], [0, 1.8, 0]], [[-7, 3.4, 14], [0, 2.2, 0]], 46, 44, t > 3.1 && t < 3.4 ? .06 : 0, t);
  card(540, 330, 'RAISED PLINTH', 'off the damp ground', C.orange, back(seg(t, .4, .7)));
  pill(540, 1160, '+ TARPAULIN, TIED TIGHT', C.blue, back(seg(t, 3.0, 3.3)));
  tracker('LEVEL', 3, 5, 1);
});
CUE('07', [[.3, 'thud', .7], [.4, 'pop'], [1.0, 'pop', .4], [1.4, 'pop', .4], [1.8, 'pop', .4], [2.6, 'whoosh', .6], [3.2, 'thud', .8], [3.3, 'pop']]);

// 08 "But it's still outdoors. After a foggy week, the top sacks smell musty."
SCENE3('08', 4.6, root => { yard(root, {top: '#c9d0d6', bottom: '#e8ecef'}); const pl = plinth3(root, 0, 0, 5.8, 5.2, .9); pile(pl, 0, pl.userData.top, 0);
  const tp = put(tarp3(5.4, 2.5, 4.8), 0, pl.userData.top, 0, pl); const lo = kurtaLo(-5.2, 0, 3.6, .5, root); return {tp, lo}; }, (t, r) => {
  fog3(lerp(30, 4, ease(seg(t, .2, 1.6))), lerp(90, 22, ease(seg(t, .2, 1.6))), '#d5dbe0');
  r.tp.userData.flap.rotation.x = -.3 - Math.abs(Math.sin(t * 7)) * .9; r.tp.userData.flap.rotation.z = Math.sin(t * 5) * .3;
  lo3dPose(r.lo, t > 2.6 ? 'idle' : 'walk', t); r.lo.position.x = -5.2 + Math.min(t, 2.6) * .8;
  if (t > 2.6) { r.lo.userData.rig.armR.rotation.x = -2.2; r.lo.userData.rig.head.rotation.x = .15; }   // holds his nose
  cam([lerp(-9, 6, ease(seg(t, 0, 4.6))), 3.2, 15], [0, 2.0, 0], 44, 0, t);
  pill(540, 330, 'STILL OUTDOORS', C.orange, back(seg(t, .2, .5)));
  if (t > 2.4) { const [sx, sy] = toScreen(0, 4.4, 0); withAlpha(seg(t, 2.4, 2.8), () => wavyLines(sx - 60, sy - 40, t, '#7da84a', 3)); }
  noteBox(1150, 'TOP SACKS: MUSTY', C.red, seg(t, 2.8, 3.1), 46);
  tracker('LEVEL', 3, 5, 1);
});
CUE('08', [[.2, 'pop', .6], [.4, 'hiss', .5], [1.0, 'whoosh', .3], [2.4, 'boing', .4], [2.8, 'pop']]);

// 09 "Three months to go. Nani goes quiet."  (low point)
SCENE3('09', 3.4, root => { yard(root, {top: '#5a4a7a', bottom: '#f1a979'}); const pl = plinth3(root, 4.5, -1, 5.8, 5.2, .9); pile(pl, 0, pl.userData.top, 0); put(tarp3(5.4, 2.5, 4.8), 0, pl.userData.top, 0, pl);
  put(box3(3.2, .35, 1.2, '#c9b48e'), -3, .18, 1.5, root); const nani = person(NANI, -3.6, .35, 1.5, .2, root); const lo = kurtaLo(-2.3, .35, 1.6, -.1, root);
  const cup = put(chai3(), 0, -.62, .1, nani.userData.rig.armR); cup.scale.setScalar(2); return {nani, lo}; }, (t, r) => {
  lo3dPose(r.nani, 'sit', t); lo3dPose(r.lo, 'sit', t); r.lo.userData.rig.head.rotation.x = .35; r.lo.userData.rig.torso.rotation.x = .2; r.nani.userData.rig.head.rotation.x = .2;
  camMove(seg(t, 0, 3.4), [[-1, 2.2, 10], [-2.5, 1.2, 1]], [[-2.4, 1.6, 6.2], [-3, 1.2, 1.4]], 40, 40);
  [r.nani, r.lo].forEach(p => p.userData.rig.mouth.rotation.z = 0);   // both frown
  numBox(430, '3 MONTHS', 'STILL TO GO', C.red, seg(t, .2, .5), 96);
  tracker('LEVEL', 3, 5, 1);
});
CUE('09', [[.2, 'pop', .5], [.5, 'tick', .4], [1.6, 'thud', .3]]);

// 10 "Until the village co-op opens a new godown. Walls, a roof, air vents."  (real: PACS godowns, ventilated)
SCENE3('10', 5.0, root => { sky3('#9fd8ff', '#fff3dc'); ground3(root, '#d9b37a'); [[-14, -12], [15, -10], [-20, 2], [22, 4]].forEach(([x, z]) => neem3(root, x, z, 1.4));
  const gd = put(godown3(), 0, 0, -4, root); const nani = person(NANI, -4.5, 0, 5, .4, root); const lo = kurtaLo(-3, 0, 5.6, .3, root); return {gd, nani, lo}; }, (t, r) => {
  r.gd.scale.setScalar(Math.max(.001, back(seg(t, .1, .8)))); r.gd.userData.shutter.scale.y = Math.max(.05, 1 - ease(seg(t, 1.2, 2.2)));
  lo3dPose(r.lo, t > 1.0 ? 'point' : 'idle', t); lo3dPose(r.nani, t > 2.2 ? 'cheer' : 'idle', t);
  camMove(seg(t, 0, 5.0), [[-2, 1.2, 15], [0, 3, -4]], [[-6, 9, 18], [0, 3, -4]], 46, 46);
  card(540, 330, 'CO-OP GODOWN', 'in the village', C.green, back(seg(t, .4, .7)));
  ['WALLS', 'A ROOF', 'AIR VENTS'].forEach((w, k) => pill(270 + k * 270, 1170, w, [C.orange, C.navy, C.blue][k], back(seg(t, 2.6 + k * .45, 2.9 + k * .45))));
  if (t > 3.5) { const [vx, vy] = toScreen(5.5, 5.0, 0); arrowPx(810, 1110, vx, vy + 30, C.blue, 10, ease(seg(t, 3.5, 4.0))); }
  tracker('LEVEL', 4, 5, 1);
});
CUE('10', [[.1, 'whoosh', .6], [.4, 'pop'], [1.2, 'engine', .5], [2.2, 'ding', .6], [2.6, 'pop', .6], [3.05, 'pop', .6], [3.5, 'pop', .6]]);

// 11 "And it lends Nani money against the stored rice, so she needn't sell cheap."  (real: advance against stored produce, no distress sale)
SCENE3('11', 4.6, root => { sky3('#9fd8ff', '#fff3dc'); ground3(root, '#d9b37a'); const gd = put(godown3(), 0, 0, -6, root); gd.userData.shutter.scale.y = .05;
  const inside = sackPile3(root, 0, .7, -5, 3, 3); const clerk = person(CLERK, 1.2, 0, 1.2, -.7, root); const nani = person(NANI, -1.0, 0, 1.6, .7, root); const lo = kurtaLo(-2.6, 0, 2.4, .4, root); return {clerk, nani, lo}; }, (t, r) => {
  lo3dPose(r.clerk, t > .8 && t < 2.2 ? 'point' : 'idle', t); lo3dPose(r.nani, t > 2.4 ? 'cheer' : 'idle', t); lo3dPose(r.lo, t > 2.6 ? 'dance_spin' : 'idle', t);
  camMove(seg(t, 0, 4.6), [[3, 2.6, 13], [0, 1.6, 0]], [[.5, 1.8, 10], [0, 1.6, 1]], 44, 42);
  withAlpha(seg(t, .5, .8), () => { ctx.fillStyle = 'rgba(255,255,255,.97)'; rr(250, 330, 580, 290, 30); ctx.fill(); ctx.fillStyle = C.green; rr(250, 330, 580, 70, 30); ctx.fill(); ctx.fillRect(250, 370, 580, 30);
    txt(540, 382, 'CO-OP STORAGE RECEIPT', 32, C.white); txt(540, 470, '50 SACKS · RICE', 44, C.ink); txt(540, 530, 'STORED, DRY', 30, C.muted); });
  withAlpha(seg(t, 1.4, 1.6), () => at(690, 570, back(seg(t, 1.4, 1.7)), () => { ctx.rotate(-.18); ctx.strokeStyle = C.red; ctx.lineWidth = 8; rr(-150, -42, 300, 84, 14); ctx.stroke(); txt(0, 14, 'ADVANCE PAID', 34, C.red); }));
  pill(540, 1160, 'NO NEED TO SELL CHEAP', C.green, back(seg(t, 2.4, 2.7)));
  tracker('LEVEL', 4, 5, 1);
});
CUE('11', [[.5, 'pop', .6], [1.4, 'thud', .7], [1.5, 'cash', .7], [2.4, 'pop'], [2.6, 'chime', .5]]);

// 12 "One co-op in Amravati: three hundred farmers, thirty-two thousand bags."  (real: Nerpingalai PACS, ~300 farmers, ~32,000 bags)
SCENE3('12', 4.8, root => { sky3('#9fd8ff', '#fff3dc'); ground3(root, '#d9b37a'); const gd = put(godown3({len: 22, depth: 10, h: 6}), 0, 0, -6, root); gd.userData.shutter.scale.y = .05;
  [[-18, -16], [20, -14], [-26, 2], [26, 6]].forEach(([x, z]) => neem3(root, x, z, 1.5));
  const ppl = []; for (let k = 0; k < 18; k++) { const p = person(FARMERS[k % 5], 0, 0, 0, Math.PI, root); put(riceSack3(k % 3 ? '#e9dcc0' : '#d6c08f'), 0, 1.0, 0, p.userData.rig.head); ppl.push(p); }
  return {ppl}; }, (t, r) => {
  r.ppl.forEach((p, k) => { const s = ((k * 1.3 + t * 2.2) % 24); const z = 18 - s; p.position.set((k % 2 ? .7 : -.7), 0, Math.max(-.6, z)); p.visible = z > -.6; lo3dPose(p, 'walk', t + k);
    p.userData.rig.armL.rotation.z = -2.8; p.userData.rig.armR.rotation.z = 2.8; });
  camOrbit([0, 1, 4], 30, lerp(.7, .2, ease(seg(t, 0, 4.8))), 18, 46, 0, t);
  pill(540, 330, 'AMRAVATI, MAHARASHTRA', C.navy, back(seg(t, .1, .4)));
  numBox(1060, `${countTo(10, 300, seg(t, .5, 1.6))} FARMERS`, 'ONE VILLAGE CO-OP', C.orange, seg(t, .4, .7) * (1 - seg(t, 2.3, 2.5)), 88);
  numBox(1060, `${countTo(1000, 32000, seg(t, 2.5, 3.6)).toLocaleString('en-IN')} BAGS`, 'STORED IN ITS GODOWN', C.green, seg(t, 2.5, 2.8), 88);
  tracker('LEVEL', 5, 5, 1);
});
CUE('12', [[.1, 'pop', .6], [.5, 'tick', .3], [.9, 'tick', .3], [1.3, 'tick', .3], [1.6, 'ding', .6], [2.5, 'pop'], [2.9, 'tick', .3], [3.3, 'tick', .3], [3.6, 'chime', .7]]);

// 13 "Spring. Every sack comes out dry. Nani sells when she's ready."  (Pidge on the godown roof)
SCENE3('13', 4.2, root => { sky3('#8fd3ff', '#f2fbff'); ground3(root, '#9fd16a'); for (let k = -5; k <= 5; k++) put(box3(40, .3, .5, '#6fb84a', {shadow: false}), 0, .15, -22 + k * 1.4, root);
  [[-14, -12], [15, -10], [-20, 2]].forEach(([x, z]) => neem3(root, x, z, 1.4)); const gd = put(godown3(), 0, 0, -10, root); gd.userData.shutter.scale.y = .05;
  pidge3d(root, 3.2, .7 + 5 + 1.25, -9.0, 1.4);
  const p = pile(root, 4.5, 0, 2); const nani = person(NANI, 1.2, 0, 3.2, .3, root); const lo = kurtaLo(-1.4, 0, 3.6, .2, root);
  const conf = makeConfetti(root, 70, MARIGOLD); return {p, nani, lo, conf}; }, (t, r) => {
  const S = r.p.userData.sacks, n = S.length; S.forEach((s, k) => s.scale.setScalar(Math.max(.001, back(seg(t, k / n * .9, k / n * .9 + .15)))));
  lo3dPose(r.nani, t > .9 ? 'cheer' : 'idle', t); lo3dPose(r.lo, t > .9 ? 'bhangra' : 'idle', t); driveConfetti(r.conf, t, .9, [1, 7, 2], 10);
  camOrbit([.8, 1.6, 2.6], 13.5, lerp(-.45, .35, ease(seg(t, 0, 4.2))), 4.2, 46, 0, t);
  if (t > 1.0) { const [sx, sy] = toScreen(4.5, 2.2, 2); pxfx(ctx, 'pickups/collect-burst', {x: sx, y: sy, scale: 5, t: t - 1.0}); }
  noteBox(1150, t < 1.0 ? 'SPRING' : 'SPRING · EVERY SACK DRY', C.green, seg(t, .05, .3), 46);
});
CUE('13', [[.05, 'pop'], [.3, 'chime', .8], [.9, 'whoosh', .4], [1.0, 'ding', .6]]);

// 14 payoff "Lo's been sacked as night guard. The crocodiles got the job."  (either/or bubble, follow card, loop to 01)
SCENE3('14', 4.4, root => { sky3('#1d2450', '#3b3f7a', false); ground3(root, '#8a7458'); const gd = put(godown3(), 0, 0, -6, root);
  const lamp = new THREE.PointLight('#ffd9a0', 1.8, 24); lamp.position.set(0, 6.5, -1); root.add(lamp); put(ball3(.25, '#fff2b0', {glow: '#ffe08a', gi: 1.6, shadow: false}), 0, 5.9, -1.8, root);
  const crocs = [-2.9, 2.9].map((x, k) => { const c = put(croc3(1), x, 0, -.4, root); c.rotation.y = -Math.PI / 2 + (k ? -.35 : .35); put(cyl3(.24, .26, .22, '#2b3a67', {outline: .05}), .2, .3, 0, c.userData.head); put(box3(.3, .04, .3, '#2b3a67'), .45, .22, 0, c.userData.head); return c; });
  const lo = kurtaLo(1, 0, 4, .2, root, true); return {crocs, lo}; }, (t, r) => {
  r.crocs.forEach((c, k) => { c.userData.tail.rotation.y = Math.sin(t * 3 + k) * .3; c.userData.head.rotation.z = .2; c.userData.jaw.rotation.z = t > 1.2 && t < 1.6 ? -.4 : 0; });
  const w = Math.min(t, 2.0); lo3dPose(r.lo, t < 2.0 ? 'walk' : 'idle', t); r.lo.position.set(1 + w * 1.4, 0, 4 + w * .8); r.lo.rotation.y = 1.1; r.lo.userData.rig.head.rotation.x = .3;
  if (t > 2.0) r.lo.userData.rig.armR.rotation.z = .6;   // shrug
  camMove(seg(t, 0, 3.8), [[-2, 2.2, 13], [0, 2, -1]], F1, 46, 44);
  pill(540, 1160, 'NEW NIGHT GUARDS', C.green, back(seg(t, .2, .5)) * (1 - seg(t, 2.1, 2.3)));
  qBubble(540, 640, 'STORE OR SELL?', back(seg(t, 1.8, 2.1)) * (1 - seg(t, 3.4, 3.6)));
  followCard(t, 2.4, 40);
  loopCut(t, 4.4, '01', .2);
});
CUE('14', [[.2, 'pop'], [1.2, 'crack', .5], [1.8, 'pop', .7], [2.4, 'pop', .8], [4.1, 'whoosh', .7]]);
