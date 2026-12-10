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
// EP028 helpers (night airport reused from EP026, snow from EP027)
function mix(a, b, p) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p)))).join(',')})`; }
const NIGHT_TOP = '#0d1838', NIGHT_LOW = '#33295e';
function bgNight(t) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y); g.addColorStop(0, NIGHT_TOP); g.addColorStop(1, NIGHT_LOW);
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, GROUND_Y + 400);
  for (let k = 0; k < 12; k++) { const x = -60 + k * 100, h = 90 + rand(k + 3) * 130;
    ctx.fillStyle = '#1c2347'; ctx.fillRect(x, GROUND_Y - 120 - h, 90, h + 120);
    ctx.fillStyle = '#ffe08a'; for (let j = 0; j < 4; j++) if (rand(k * 7 + j) > .45) ctx.fillRect(x + 14 + (j % 2) * 38, GROUND_Y - 100 - h + Math.floor(j / 2) * 40, 20, 18); }
  ctx.fillStyle = '#3a3f4a'; ctx.fillRect(-400, GROUND_Y - 120, W + 800, H);
  ctx.fillStyle = '#e9eef3'; ctx.fillRect(-400, GROUND_Y - 124, W + 800, 10);
  ctx.fillStyle = 'rgba(255,255,255,.45)'; for (let x = -400; x < W + 400; x += 160) ctx.fillRect(x + 30, GROUND_Y - 64, 90, 10);
  for (let k = 0; k < 14; k++) { const x = -20 + k * 84, on = Math.sin(t * 5 - k * .6) > 0; circle(x, GROUND_Y - 8, 7, on ? '#ffd34d' : '#7a6a2a'); }
}
function snowfall(t, n = 40) { for (let k = 0; k < n; k++) { const x = (rand(k) * (W + 200) + Math.sin(t * 1.3 + k) * 30) % (W + 200) - 100,
  y = ((rand(k + 40) * 1300 + t * (60 + rand(k + 7) * 60)) % 1300) - 40; circle(x, y, 4 + rand(k + 3) * 5, 'rgba(255,255,255,.9)'); } }
// parked cargo plane, side view, px, facing right; ice 0..1 = frost patches, coat 0..1 = green anti-ice layer spreading nose-to-tail
const PX = 680, PY = 1000, PS = 1.3, CZ = 1.4, CX = 560, CY = 900;
function planeG(x, y, s, t, o = {}) { const {ice = 0, coat = 0, gear = 1} = o; at(x, y, s, () => {
  if (gear > 0) { ctx.strokeStyle = '#5b636b'; ctx.lineWidth = 8; [[-70, 0], [120, 0]].forEach(([gx]) => { ctx.beginPath(); ctx.moveTo(gx, 20); ctx.lineTo(gx, 20 + 76 * gear); ctx.stroke(); circle(gx, 22 + 76 * gear, 16 * gear, '#2a2f36'); }); }
  ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.ellipse(0, 0, 190, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.ellipse(150, -10, 30, 14, 0, 0, 7); ctx.fill();
  const wing = () => { ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-80, 90); ctx.lineTo(-30, 90); ctx.lineTo(60, 0); ctx.closePath(); };
  const fin = () => { ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-195, -110); ctx.lineTo(-160, -110); ctx.lineTo(-110, -10); ctx.closePath(); };
  ctx.fillStyle = C.blue; wing(); ctx.fill(); fin(); ctx.fill();
  ctx.fillStyle = C.orange; ctx.fillRect(-120, -4, 220, 10);
  if (Math.sin(t * 9) > 0) circle(-178, -112, 11, '#ff3b30');
  if (ice > 0) withAlpha(ice, () => { ctx.fillStyle = '#ffffff';
    for (let k = 0; k < 9; k++) { const xx = -160 + k * 38; ctx.beginPath(); ctx.ellipse(xx, -28 + Math.abs(xx) * .02, 22, 10, 0, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(60, 0); ctx.lineTo(40, 18); ctx.lineTo(-30, 30); ctx.fill();
    for (let k = 0; k < 5; k++) circle(-50 - k * 6, 20 + k * 14, 9, '#ffffff'); });
  if (coat > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 192, 36, 0, 0, 7); ctx.moveTo(-20, 0); ctx.lineTo(-80, 90); ctx.lineTo(-30, 90); ctx.lineTo(60, 0); ctx.clip();
    ctx.fillStyle = 'rgba(46,190,90,.55)'; ctx.fillRect(200 - 400 * coat, -40, 400 * coat, 140); ctx.restore(); }
}); }
// de-icing truck with a boom and bucket, px; truck sits on gy, bucket floor at (bx, by)
function deicer(x, gy, bx, by, o = {}) { const {pid = false, t = 0, lo = null} = o;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, gy, 150, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.yellow; rr(x - 140, gy - 150, 190, 110, 14); ctx.fill();
  ctx.fillStyle = '#e9edf0'; rr(x - 130, gy - 140, 120, 60, 30); ctx.fill(); ctx.fillStyle = C.orange; ctx.fillRect(x - 130, gy - 116, 120, 12);
  ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.roundRect(x + 50, gy - 130, 90, 90, [10, 30, 6, 6]); ctx.fill();
  ctx.fillStyle = '#bfe3ff'; rr(x + 80, gy - 118, 46, 36, 8); ctx.fill();
  [x - 100, x + 95].forEach(wx => { circle(wx, gy - 30, 30, '#2a2f36'); circle(wx, gy - 30, 12, '#8b939b'); });
  ctx.strokeStyle = '#5b636b'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 40, gy - 150); ctx.lineTo(bx, by + 50); ctx.stroke();
  circle(x - 40, gy - 150, 18, '#3a4048');
  if (lo) lo(); 
  ctx.fillStyle = C.orange; rr(bx - 55, by, 110, 62, 10); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(bx - 55, by + 22, 110, 6);
  if (pid) pidge(x + 95, gy - 130, 1.0, t, {facing: -1, peck: Math.max(0, Math.sin(t * 4)) * .4});
}
// spray jet from (x0,y0) to (x1,y1), animated droplets
function spray(x0, y0, x1, y1, t, col, s = 1) { if (s <= 0) return; const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 60;
  const P = p => [(1 - p) * (1 - p) * x0 + 2 * (1 - p) * p * cx + p * p * x1, (1 - p) * (1 - p) * y0 + 2 * (1 - p) * p * cy + p * p * y1];
  withAlpha(.35 * s, () => { ctx.strokeStyle = col; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); });
  for (let k = 0; k < 22; k++) { const p = (t * 1.6 + k / 22) % 1, [px, py] = P(p); circle(px + Math.sin(k * 3.1) * 10 * p, py + Math.cos(k * 2.3) * 10 * p, (6 + rand(k) * 7) * s, col); }
  for (let k = 0; k < 6; k++) { const a = t * 3 + k; withAlpha(.5 * s, () => circle(x1 + Math.sin(a * 2.1) * 40, y1 - 10 - ((t * 60 + k * 20) % 70), 12, 'rgba(255,255,255,.7)')); }
}
const BX = 380, BY = 820, NZ = [430, 840];
function loBucket(t, armR = 2.2) { lo(BX, BY + 40, .45, {armR, mouth: 'grin'}); }
// clock face (from EP026)
function clockFace(x, y, s, h, label = '') { if (s <= 0) return; at(x, y, s, () => {
  circle(0, 0, 112, C.white); circle(0, 0, 100, '#f4f7fa');
  for (let k = 0; k < 12; k++) at(Math.sin(k * Math.PI / 6) * 84, -Math.cos(k * Math.PI / 6) * 84, 1, () => { ctx.fillStyle = C.ink; ctx.fillRect(-3, -9, 6, 18); }, k * Math.PI / 6);
  const ha = (h % 12) / 12 * Math.PI * 2, ma = (h % 1) * Math.PI * 2;
  ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
  ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * 50, -Math.cos(ha) * 50); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ma) * 76, -Math.cos(ma) * 76); ctx.stroke();
  circle(0, 0, 11, C.red);
  if (label) { ctx.fillStyle = C.ink; rr(-120, 128, 240, 64, 32); ctx.fill(); txt(0, 174, label, 38, C.white); }
}); }
function stopwatch(x, y, s, p, label, color = C.green) { if (s <= 0) return; at(x, y, s, () => {
  ctx.fillStyle = C.metalDark; rr(-20, -128, 40, 26, 6); ctx.fill(); circle(0, 0, 110, C.white);
  ctx.strokeStyle = 'rgba(34,49,63,.15)'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.stroke();
  if (p > 0) { ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(p)); ctx.stroke(); }
  txt(0, 14, label, 36, C.ink); }); }

// EP028 - Why do planes get a hot orange shower at night? (aircraft de-icing: hot Type I removes ice, thick Type IV stops new ice, holdover time, glycol recovery)
// Snowy night at the hub, side view. Lo stage 3 (the fixer): in the de-icing bucket, sprays and shouts "MELT IT!" (shot 03). Pidge on the de-icing truck cab (shot 04).
const airport = (t, o = {}, pl = null) => { bgNight(t); if (pl) pl(); deicer(250, GROUND_Y - 120, BX, BY, {lo: o.lo, pid: o.pid, t}); };
const F0 = () => { camera(CZ, CX, CY, 0, 0, () => { airport(0, {lo: () => loBucket(0)}, () => planeG(PX, PY, PS, 0, {ice: .6})); spray(NZ[0], NZ[1], 640, 945, 0, C.orange); snowfall(0); });
  clockFace(900, 470, .5, 0, 'MIDNIGHT'); card(540, 215, 'ORANGE SHOWER?!', 'for a plane, at midnight', C.red, 1); };

// 01 "Midnight, snow... and this plane is getting a hot orange shower?!"
SCENE('01', 3.4, t => {
  camera(CZ * lerp(1, 1.05, seg(t, 0, 3.4)), CX, CY, 0, t, () => { airport(t, {lo: () => loBucket(t)}, () => planeG(PX, PY, PS, t, {ice: .6}));
    spray(NZ[0], NZ[1], 640 + Math.sin(t * 2) * 60, 945, t, C.orange); snowfall(t); });
  clockFace(900, 470, .5, 0, 'MIDNIGHT');
  card(540, 215, 'ORANGE SHOWER?!', 'for a plane, at midnight', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  pill(540, 470, 'WHY?!', C.orange, back(seg(t, 1.8, 2.1)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.3, 'whoosh', .4], [1.8, 'boing', .5]]);

// 02 "Frost as rough as sandpaper can cut a wing's lift by up to thirty percent!"
function bez(p, a, b, c, d) { const q = 1 - p; return q * q * q * a + 3 * q * q * p * b + 3 * q * p * p * c + p * p * p * d; }
SCENE('02', 4.4, t => {
  camera(1, 540, 960, 0, t, () => { bgNight(t); snowfall(t, 20); });
  ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(110, 420, 860, 780, 40); ctx.fill();
  txt(540, 500, 'A WING, SIDE ON', 44, C.navy);
  // airflow
  for (let k = 0; k < 5; k++) { const y = 650 + k * 75 + (k > 2 ? 60 : 0); for (let j = 0; j < 4; j++) { const x = 140 + ((t * 260 + j * 220 + k * 50) % 860);
    if (x < 930) { ctx.strokeStyle = 'rgba(79,143,217,.45)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y); ctx.stroke(); } } }
  // airfoil
  ctx.fillStyle = C.blue; ctx.beginPath(); ctx.moveTo(250, 880); ctx.bezierCurveTo(270, 760, 520, 740, 840, 885); ctx.bezierCurveTo(560, 930, 300, 945, 250, 880); ctx.fill();
  const fp = ease(seg(t, 1.2, 2.4));
  for (let k = 0; k < 16; k++) { const p = .03 + k * .03, x = bez(p, 250, 270, 520, 840), y = bez(p, 880, 760, 740, 885), s = fp * (.7 + rand(k) * .6);
    if (s > 0) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9fd3f2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 14 * s, y + 4); ctx.lineTo(x, y - 22 * s); ctx.lineTo(x + 14 * s, y + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  pill(330, 640, 'FROST ≈ SANDPAPER', C.navy, back(seg(t, 1.3, 1.6)) * .85);
  const L = lerp(250, 175, ease(seg(t, 2.4, 3.4)));
  arrowPx(620, 790, 620, 790 - L, mix('#1f9d55', '#e2483d', seg(t, 2.4, 3.4)), 22, ease(seg(t, .2, .8)));
  txt(720, 640, 'LIFT', 44, C.green);
  pill(540, 1100, 'UP TO 30% LESS LIFT', C.red, back(seg(t, 3.0, 3.3)));
});
CUE('02', [[.2, 'whoosh', .5], [1.2, 'tick', .4], [1.5, 'tick', .4], [1.8, 'tick', .4], [2.4, 'thud', .5], [3.0, 'pop']]);

// 03 FIX 1/3 "Fix one: hot orange fluid, sprayed hard, melts the ice right off!"
SCENE('03', 4.4, t => {
  const melt = 1 - ease(seg(t, .6, 3.0)), aim = 550 + 220 * ease(seg(t, .4, 3.0));
  camera(CZ, CX, CY, 0, t, () => { airport(t, {lo: () => loBucket(t, 2.2 + Math.sin(t * 5) * .15)}, () => planeG(PX, PY, PS, t, {ice: .9 * melt}));
    spray(NZ[0], NZ[1], aim, 950, t, C.orange); snowfall(t, 20); });
  speech(300, 690, 'MELT IT!', back(seg(t, 1.0, 1.3)) * (1 - seg(t, 2.4, 2.6)), C.yellow);
  card(540, 215, 'HOT ORANGE SPRAY', 'blasts the ice off', C.orange, back(seg(t, .1, .4)));
  tracker('FIX', 1, 3, back(seg(t, 0, .3)));
  pill(540, 470, 'SPRAYED HOT: ~55-80°C', C.red, back(seg(t, 3.0, 3.3)));
  tick(900, 470, back(seg(t, 3.0, 3.3)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [.4, 'whoosh', .6], [1.0, 'boing', .4], [3.0, 'pop'], [3.0, 'ding', .6]]);

// 04 FIX 2/3 "Still snowing? Fix two: a thick green coat stops new ice sticking."
SCENE('04', 4.4, t => {
  const cp = ease(seg(t, 1.0, 3.0)), aim = 880 - 360 * cp;
  camera(CZ, CX, CY, 0, t, () => { airport(t, {lo: () => loBucket(t, 2.2), pid: true}, () => planeG(PX, PY, PS, t, {coat: cp}));
    spray(NZ[0], NZ[1], aim, 950, t, C.green, seg(t, .8, 1.0) * (1 - seg(t, 3.0, 3.2))); snowfall(t * 2.2, 70);
    if (cp > .5) for (let k = 0; k < 4; k++) { const p = (t * .8 + k * .25) % 1; withAlpha(1 - p, () => circle(640 + k * 60 + p * 80, 940 + p * 60, 8, '#ffffff')); } });
  card(540, 215, 'THICK GREEN COAT', 'new ice can\'t stick', C.green, back(seg(t, .1, .4)));
  tracker('FIX', 2, 3, back(seg(t, 0, .3)));
  pill(540, 470, 'STILL SNOWING? COAT IT', C.navy, back(seg(t, 3.0, 3.3)));
});
CUE('04', [[0, 'pop'], [.1, 'pop'], [1.0, 'whoosh', .6], [3.0, 'pop'], [3.1, 'ding', .6]]);

// 05 FIX 3/3 "Fix three: beat the clock! Wait too long, and it's sprayed again."
SCENE('05', 4.6, t => {
  const go = easeIn(seg(t, 3.0, 4.4)), rp = 1 - seg(t, .4, 3.0);
  camera(CZ, CX, CY, 0, t, () => { airport(t, {lo: () => loBucket(t, .2)}, () => planeG(PX + 900 * go, PY, PS, t, {coat: 1})); snowfall(t, 40); });
  stopwatch(800, 480, back(seg(t, .2, .5)) * .8, rp, 'TIME', mix('#1f9d55', '#e2483d', 1 - rp));
  card(540, 215, 'BEAT THE CLOCK', 'the coat only lasts a while', C.purple, back(seg(t, .1, .4)));
  tracker('FIX', 3, 3, back(seg(t, 0, .3)));
  pill(380, 650, 'TOO LATE? SPRAY AGAIN', C.red, back(seg(t, 1.8, 2.1)) * (1 - seg(t, 3.6, 3.8)));
  tick(800, 650, back(seg(t, 3.6, 3.9)));
});
CUE('05', [[0, 'pop'], [.1, 'pop'], [.5, 'tick', .4], [1.0, 'tick', .4], [1.5, 'tick', .4], [1.8, 'pop'], [3.0, 'engine', .6], [3.6, 'ding', .7]]);

// 06 "Some airports even vacuum up the sticky slush!"
function vacTruck(x, gy, t, on) { ctx.fillStyle = C.teal; rr(x - 150, gy - 130, 170, 100, 14); ctx.fill(); ctx.fillStyle = '#e9edf0'; rr(x - 140, gy - 120, 150, 50, 25); ctx.fill();
  ctx.fillStyle = C.teal; ctx.beginPath(); ctx.roundRect(x + 20, gy - 120, 80, 90, [10, 30, 6, 6]); ctx.fill(); ctx.fillStyle = '#bfe3ff'; rr(x + 46, gy - 108, 40, 34, 8); ctx.fill();
  [x - 110, x + 70].forEach(wx => { circle(wx, gy - 26, 26, '#2a2f36'); circle(wx, gy - 26, 10, '#8b939b'); });
  ctx.strokeStyle = '#2a2f36'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 100, gy - 50); ctx.quadraticCurveTo(x + 150, gy - 10, x + 170, gy + 30); ctx.stroke();
  if (on) for (let k = 0; k < 3; k++) { const p = (t * 2 + k / 3) % 1; circle(lerp(x + 170, x + 100, p), lerp(gy + 30, gy - 50, p), 7, C.orange); } }
SCENE('06', 3.6, t => {
  const d = easeOut(seg(t, .2, 1.4)), sh = 1 - ease(seg(t, 1.5, 3.2)), vx = lerp(-150, 380, d);
  camera(CZ, CX, CY, 0, t, () => { bgNight(t); planeG(PX, PY, PS, t, {coat: 1});
    if (sh > .02) { ctx.fillStyle = 'rgba(242,138,46,.85)'; ctx.beginPath(); ctx.ellipse(640, GROUND_Y - 90, 210 * sh, 26 * sh, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(46,190,90,.75)'; ctx.beginPath(); ctx.ellipse(720, GROUND_Y - 86, 120 * sh, 16 * sh, 0, 0, 7); ctx.fill(); }
    vacTruck(vx, GROUND_Y - 80, t, d > .99 && sh > .02); snowfall(t, 15); });
  card(540, 215, 'VACUUM THE SLUSH', 'used fluid gets sucked up', C.teal, back(seg(t, .1, .4)));
  pill(540, 470, 'AT SOME AIRPORTS', C.navy, back(seg(t, 1.6, 1.9)));
});
CUE('06', [[.1, 'pop'], [.2, 'engine', .5], [1.5, 'whoosh', .5], [1.6, 'pop']]);

// 07 payoff "So your parcel flies tonight... right after its hot orange shower!"
SCENE('07', 4.4, t => {
  const N = 4.4, up = easeIn(seg(t, .2, 3.6));
  camera(CZ, CX, CY, 0, t, () => { bgNight(t); snowfall(t, 25);
    planeG(lerp(PX, 1000, up), lerp(PY, 560, up), PS * (1 - .3 * up), t, {gear: 1 - seg(up, .2, .5)}); });
  card(540, 215, 'CLEAN WINGS!', 'your parcel flies tonight', C.green, back(seg(t, .8, 1.1)));
  qBubble(560, 640, 'FLY OR WAIT?', back(seg(t, 1.9, 2.2)) * (1 - seg(t, 3.3, 3.5)) * .8);
  followCard(t, 2.4, 28);
  loopBack(t, N, F0);
});
CUE('07', [[.1, 'chime', .6], [.2, 'engine', .7], [.8, 'pop'], [1.9, 'pop'], [2.4, 'pop', .8], [3.9, 'whoosh', .7]]);
