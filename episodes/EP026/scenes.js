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
// EP024 helpers reused from EP023
function mix(a, b, p) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p)))).join(',')})`; }
// tractor + 13.6 m trailer, side view in metres, facing right. o.reefer = fridge unit + snowflake, o.fill 0..1 cutaway of bales
function truckM(x, gy, o = {}) {
  const {reefer = false, fill = null, spin = 0, color = C.red} = o;
  metres(x, gy, () => {
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(-5.5, 0, 9.5, .25, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a525a'; ctx.fillRect(-13.4, -1.3, 13.6, .2);
    ctx.fillStyle = reefer ? '#f7fafc' : '#d4d9de'; rr(-13.6, -4.0, 13.4, 2.75, .12); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = .06; ctx.stroke();
    if (reefer) { ctx.fillStyle = C.metalDark; rr(-.55, -3.85, .5, 1.3, .08); ctx.fill(); ctx.fillStyle = '#9aa3ad'; for (let k = 0; k < 4; k++) ctx.fillRect(-.5, -3.7 + k * .28, .4, .08);
      at(-6.8, -2.6, 1, () => snowflake(0, 0, .75, C.blue, .14)); }
    if (fill !== null) { ctx.fillStyle = 'rgba(255,255,255,.9)'; rr(-13.3, -3.8, 12.8, 2.35, .08); ctx.fill();
      const n = Math.round(clamp(fill) * 36);
      for (let k = 0; k < n; k++) { const c = k % 6, r = Math.floor(k / 6);
        at(-13.15 + c * 2.1, -1.58 - r * .37, 1, () => { ctx.fillStyle = r % 2 ? '#3fae5f' : '#2f8f4e'; rr(0, -.32, 2.0, .32, .16); ctx.fill();
          ctx.fillStyle = '#7a5a3c'; ctx.fillRect(-.12, -.22, .14, .12); ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = .04;
          ctx.beginPath(); for (let j = 1; j < 6; j++) { ctx.moveTo(j * .33, -.32); ctx.lineTo(j * .33 + .16, 0); } ctx.stroke(); }); } }
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(.05, -3.5, 2.6, 2.6, [.2, .7, .1, .1]); ctx.fill();
    ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.roundRect(1.25, -3.2, 1.05, .95, [.06, .5, .06, .06]); ctx.fill();
    ctx.fillStyle = '#2f3b48'; rr(-.1, -1.0, 2.9, .22, .06); ctx.fill();
    [-12.2, -11.0, -1.1, 1.9].forEach(wx => wheelM(wx, -.5, .5, spin));
  });
}
// EP026 - Why this airport is busiest at midnight (overnight express air hubs: meet at one hub, sort fast, fly out in a wave, trucks at dawn)
// Night side view. Lo stage 3 (the fixer): marshals planes in with glowing wands (shot 03), then a big dawn yawn ("YAWN!", shot 06). Pidge on the control tower (shot 03).
const NIGHT_TOP = '#0d1838', NIGHT_LOW = '#33295e';
function bgNight(t, dawn = 0) {
  const top = mix(NIGHT_TOP, '#6fa8dc', dawn), low = mix(NIGHT_LOW, '#ffc58a', dawn);
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y); g.addColorStop(0, top); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, GROUND_Y + 400);
  withAlpha(1 - dawn, () => {
    for (let k = 0; k < 46; k++) { const x = rand(k) * W, y = 330 + rand(k + 50) * 620; withAlpha(.45 + .55 * Math.abs(Math.sin(t * 2.5 + k)), () => circle(x, y, 2 + rand(k + 9) * 3, C.white)); }
    circle(150, 360, 46, '#fff6d8'); circle(136, 350, 9, '#eadfb8'); circle(166, 378, 6, '#eadfb8');
  });
  if (dawn > 0) withAlpha(dawn, () => sunDisc(820, GROUND_Y - 170, 80));
  // far city skyline with lit windows
  for (let k = 0; k < 12; k++) { const x = -60 + k * 100, h = 90 + rand(k + 3) * 130;
    ctx.fillStyle = mix('#1c2347', '#9a86b0', dawn); ctx.fillRect(x, GROUND_Y - 120 - h, 90, h + 120);
    withAlpha(1 - dawn * .8, () => { ctx.fillStyle = '#ffe08a'; for (let j = 0; j < 4; j++) if (rand(k * 7 + j) > .45) ctx.fillRect(x + 14 + (j % 2) * 38, GROUND_Y - 100 - h + Math.floor(j / 2) * 40, 20, 18); }); }
  // apron + runway
  ctx.fillStyle = mix('#3a3f4a', '#8e98a3', dawn); ctx.fillRect(-400, GROUND_Y - 120, W + 800, H);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let x = -400; x < W + 400; x += 160) ctx.fillRect(x + 30, GROUND_Y - 64, 90, 10);
  for (let k = 0; k < 14; k++) { const x = -20 + k * 84, on = Math.sin(t * 5 - k * .6) > 0;
    circle(x, GROUND_Y - 112, 7, on ? '#7ec8ff' : '#2f5a80'); circle(x, GROUND_Y - 8, 7, on ? '#ffd34d' : '#7a6a2a'); }
}
function sunDisc(x, y, r) { circle(x, y, r + 30, 'rgba(255,211,77,.35)'); circle(x, y, r, '#ffd34d'); }
// cargo plane, px, facing 1 (right) | -1 (left), blinking beacon + landing light
function planeN(x, y, s = 1, ang = 0, t = 0, facing = 1, cargo = 0) { if (s <= 0) return; at(x, y, 1, () => { ctx.scale(facing * s, s);
  if (cargo > 0) at(-30, 70, 1, () => parcelM(0, 0, 1.0 * cargo));
  ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.ellipse(0, 0, 190, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.ellipse(150, -10, 30, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.blue; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-80, 90); ctx.lineTo(-30, 90); ctx.lineTo(60, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-195, -110); ctx.lineTo(-160, -110); ctx.lineTo(-110, -10); ctx.fill();
  ctx.fillStyle = C.orange; ctx.fillRect(-120, -4, 220, 10);
  if (Math.sin(t * 9 + x * .01) > 0) circle(-178, -112, 11, '#ff3b30');
  ctx.fillStyle = 'rgba(255,240,150,.5)'; ctx.beginPath(); ctx.moveTo(185, 6); ctx.lineTo(320, -14); ctx.lineTo(320, 30); ctx.fill();
  circle(186, 8, 8, '#fff6b0');
}, facing * ang); }
// the hub: big lit sorting building, px, centre-bottom at (x, gy)
function hubBuilding(x, gy, s = 1, lit = 1) { at(x, gy, s, () => {
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-370, -6, 740, 12);
  ctx.fillStyle = '#5b6b8c'; rr(-360, -280, 720, 280, 12); ctx.fill();
  ctx.fillStyle = '#4a5878'; ctx.fillRect(-360, -280, 720, 40);
  for (let k = 0; k < 6; k++) { ctx.fillStyle = mix('#3a4560', '#ffe08a', lit); rr(-320 + k * 110, -215, 80, 55, 8); ctx.fill(); }
  for (let k = 0; k < 3; k++) { ctx.fillStyle = mix('#3a4560', '#ffd98a', lit); rr(-280 + k * 200, -120, 160, 120, 6); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let j = 0; j < 5; j++) ctx.fillRect(-280 + k * 200, -110 + j * 22, 160, 4); }
  ctx.fillStyle = C.orange; rr(-100, -350, 200, 74, 18); ctx.fill(); txt(0, -296, 'HUB', 52, C.white);
}); }
// control tower, px
function tower(x, gy, t, pid = false) { at(x, gy, 1, () => {
  ctx.fillStyle = '#c9ced3'; ctx.fillRect(-26, -330, 52, 330);
  ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.moveTo(-80, -330); ctx.lineTo(80, -330); ctx.lineTo(60, -360); ctx.lineTo(-60, -360); ctx.fill();
  ctx.fillStyle = '#7ec8ff'; ctx.beginPath(); ctx.moveTo(-60, -360); ctx.lineTo(60, -360); ctx.lineTo(74, -420); ctx.lineTo(-74, -420); ctx.fill();
  ctx.fillStyle = '#5b636b'; rr(-84, -440, 168, 22, 8); ctx.fill();
  if (Math.sin(t * 6) > 0) circle(0, -452, 9, '#ff3b30');
  if (pid) pidge(40, -440, 1.0, t, {facing: -1, peck: Math.max(0, Math.sin(t * 4)) * .4});
}); }
// clock face, px; h = hours (0 = midnight)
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
// stopwatch ring that fills to p, px
function stopwatch(x, y, s, p, label, color = C.green) { if (s <= 0) return; at(x, y, s, () => {
  ctx.fillStyle = C.metalDark; rr(-20, -128, 40, 26, 6); ctx.fill();
  circle(0, 0, 110, C.white);
  ctx.strokeStyle = 'rgba(34,49,63,.15)'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(p)); ctx.stroke();
  txt(0, 14, label, 36, C.ink);
}); }
// Lo's marshalling wands: hand points follow lo()'s arm geometry
function loWands(x, gy, sc, aR, aL, t) {
  [[40, aR], [-40, aL]].forEach(([px, a]) => { const hx = px + 62 * Math.sin(a), hy = -190 + 62 * Math.cos(a), dx = Math.sin(a), dy = Math.cos(a);
    const X0 = x + hx * sc, Y0 = gy + hy * sc, X1 = X0 + dx * 80 * sc, Y1 = Y0 + dy * 80 * sc;
    ctx.strokeStyle = 'rgba(255,170,60,.35)'; ctx.lineWidth = 26 * sc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.stroke();
    ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 12 * sc; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.stroke(); });
}
// landing queue for frame 1: 4 planes on one glide line, left to right
const QA = [-260, 380], QB = [1240, 900], QANG = Math.atan2(QB[1] - QA[1], QB[0] - QA[0]);
function landingQueue(t) { for (let k = 0; k < 4; k++) { const p = (t * .07 + k * .25 + .06) % 1;
  withAlpha(seg(p, 0, .08) * (1 - seg(p, .9, 1)), () => planeN(lerp(QA[0], QB[0], p), lerp(QA[1], QB[1], p), .58, QANG, t + k, 1)); } }
// frame-1 composition (also the loop target)
const F0 = () => { bgNight(0); hubBuilding(540, GROUND_Y - 60, 1); landingQueue(0); clockFace(890, 520, .62, 0, 'MIDNIGHT'); card(540, 215, 'RUSH HOUR?!', 'at an airport, at midnight', C.red, 1); };

// 01 "Midnight... and this airport is at rush hour?!"
SCENE('01', 3.4, t => {
  camera(lerp(1, 1.05, seg(t, 0, 3.4)), 540, 900, 0, t, () => { bgNight(t); hubBuilding(540, GROUND_Y - 60, 1); landingQueue(t); });
  clockFace(890, 520, .62, 0, 'MIDNIGHT');
  card(540, 215, 'RUSH HOUR?!', 'at an airport, at midnight', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  pill(540, 1190, 'BUSIEST TIME OF DAY?', C.orange, back(seg(t, 1.6, 1.9)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.6, 'engine', .5], [1.6, 'boing', .5]]);

// 02 "Parcels picked up tonight must land across the country by morning!"
function panelCard(x, y, s, h, top, bottom, icon) { if (s <= 0) return; at(x, y, s, () => {
  ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(-200, -270, 400, 540, 34); ctx.fill();
  txt(0, -205, top, 44, C.ink); clockFace(0, -60, .75, h); txt(0, 120, bottom, 40, C.navy); icon(); }); }
SCENE('02', 4.2, t => {
  PPM = 150;
  camera(1, 540, 960, 0, t, () => { bgNight(t); });
  panelCard(280, 720, back(seg(t, .2, .5)), 19, 'PICKED UP', 'TONIGHT', () => parcelM(0, 245, .8));
  panelCard(800, 720, back(seg(t, 1.9, 2.2)), 9, 'DELIVERED', 'BY MORNING', () => sunDisc(0, 200, 34));
  arrowPx(400, 720, 680, 720, C.yellow, 14, seg(t, 1.0, 1.8));
  card(540, 215, 'BY MORNING', 'picked up tonight, far away', C.navy, back(seg(t, 2.6, 2.9)));
});
CUE('02', [[.2, 'pop'], [1.0, 'whoosh', .6], [1.9, 'pop'], [2.0, 'ding', .6], [2.6, 'pop']]);

// 03 FIX 1/3 "Fix one: meet in the middle! Planes from all over land at one hub."
SCENE('03', 4.6, t => {
  PPM = 150;
  const sc = 1.75 * PPM / LO_PX, wave = Math.sin(t * 6) * .35, aR = 2.5 + wave, aL = -(2.5 - wave);
  camera(1, 540, 960, 0, t, () => { bgNight(t); tower(820, GROUND_Y - 60, t, true); hubBuilding(560, GROUND_Y - 60, .9);
    [[-320, 720, 420, 960, 1, .3], [1400, 700, 760, 960, -1, .9], [-320, 680, 420, 960, 1, 2.1]].forEach(([x0, y0, x1, y1, f, t0]) => {
      const p = ease(seg(t, t0, t0 + 2.0)); if (p <= 0) return;
      withAlpha(1 - seg(p, .85, 1), () => planeN(lerp(x0, x1, p), lerp(y0, y1, p), .6, Math.atan2(y1 - y0, Math.abs(x1 - x0)), t + t0, f)); });
    loM(190, GROUND_Y - 20, {mouth: 'grin', armR: aR, armL: aL});
    loWands(190, GROUND_Y - 20, sc, aR, aL, t); });
  card(540, 215, 'MEET IN THE MIDDLE', 'one hub, around midnight', C.green, back(seg(t, .1, .4)));
  tracker('FIX', 1, 3, back(seg(t, 0, .3)));
  pill(560, 1190, 'ALL PLANES → ONE HUB', C.navy, back(seg(t, 2.4, 2.7)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [.3, 'engine', .5], [.9, 'engine', .5], [2.0, 'engine', .5], [2.4, 'pop']]);

// 04 FIX 2/3 "Fix two: sort fast! Miles of belts get most parcels to their next plane in about fifteen minutes!"
const BELTS = [[1250, C.red, 'TO A'], [1010, C.blue, 'TO B'], [770, C.green, 'TO C']];
SCENE('04', 6.0, t => {
  PPM = 150;
  camera(1, 540, 960, 0, t, () => { bgInterior(t);
    BELTS.forEach(([gy, col, lab], i) => { conveyorM(-100, 900, gy - 20, t, 1.2);
      for (let k = 0; k < 7; k++) { const x = ((k * 150 + t * 180 * (1 + i * .1)) % 1050) - 120; if (x < 860) parcelM(x, gy - 20 - m(.95), .45, 0, col); }
      ctx.fillStyle = col; rr(880, gy - 220, 170, 200, 14); ctx.fill(); txt(965, gy - 105, lab, 40, C.white); }); });
  stopwatch(840, 440, back(seg(t, .4, .7)) * .8, seg(t, 1.2, 4.6), countTo(0, 15, seg(t, 1.2, 4.6)) + ' MIN');
  card(540, 215, 'SORT FAST', 'miles of conveyor belts', C.blue, back(seg(t, .1, .4)));
  tracker('FIX', 2, 3, back(seg(t, 0, .3)));
  pill(380, 440, 'NEXT PLANE: ~15 MIN', C.green, back(seg(t, 4.6, 4.9)));
});
CUE('04', [[0, 'pop'], [.1, 'pop'], [.4, 'pop'], [1.2, 'tick', .4], [2.3, 'tick', .4], [3.4, 'tick', .4], [4.6, 'ding', .7], [4.6, 'pop']]);

// 05 FIX 3/3 "Fix three: fly out in a wave! At peak, a plane leaves every minute!"
SCENE('05', 5.0, t => {
  camera(1, 540, 960, 0, t, () => { bgNight(t); hubBuilding(300, GROUND_Y - 60, .7);
    for (let k = 0; k < 4; k++) { const t0 = .5 + k * 1.05, p = easeIn(seg(t, t0, t0 + 1.6)); if (p <= 0) continue;
      planeN(lerp(-200, 1400, p), lerp(1080, 420, p * p), .65, -.35 * p, t + k, 1); } });
  const lap = ((t - .5) % 1.05) / 1.05;
  stopwatch(540, 600, back(seg(t, .3, .6)) * .8, t < .5 ? 0 : lap, '1 MIN', C.orange);
  card(540, 215, 'FLY OUT IN A WAVE', 'at peak: one plane a minute', C.purple, back(seg(t, .1, .4)));
  tracker('FIX', 3, 3, back(seg(t, 0, .3)));
});
CUE('05', [[0, 'pop'], [.1, 'pop'], [.3, 'pop'], [.5, 'whoosh', .7], [1.55, 'whoosh', .7], [2.6, 'whoosh', .7], [3.65, 'whoosh', .7]]);

// 06 "By about five a.m., the last one's gone... trucks take over."
SCENE('06', 4.4, t => {
  const dawn = ease(seg(t, .2, 2.4)), yawn = seg(t, 2.4, 2.7) * (1 - seg(t, 3.9, 4.2));
  camera(1, 540, 960, 0, t, () => { bgNight(t, dawn); hubBuilding(380, GROUND_Y - 60, .8, 1 - dawn * .6);
    const p = easeIn(seg(t, 0, 1.4)); if (p < 1) planeN(lerp(700, 1400, p), lerp(560, 300, p), .32, -.3, t, 1);
    PPM = 40; [0, 1].forEach(k => { const q = easeOut(seg(t, 1.6 + k * .5, 3.6 + k * .5)); if (q > 0) truckM(lerp(-300, 560 + k * 60, q), GROUND_Y - 60 + k * 50, {spin: t * 8, color: k ? C.blue : C.red}); });
    PPM = 150; loM(880, GROUND_Y - 10, {armR: lerp(-.15, 2.9, yawn), armL: lerp(.15, -2.9, yawn), eyes: yawn > .5 ? 'closed' : 'open', mouth: yawn > .5 ? 'o' : 'smile'}); });
  clockFace(540, 560, back(seg(t, .1, .4)) * .7, lerp(3, 5, ease(seg(t, .2, 1.6))), '~5 AM');
  qBubble(800, 840, 'YAWN!', back(seg(t, 2.6, 2.9)) * (1 - seg(t, 3.9, 4.1)));
  card(540, 215, 'LAST PLANE OUT', 'then trucks take over', C.orange, back(seg(t, 1.2, 1.5)));
});
CUE('06', [[0, 'whoosh', .6], [.1, 'pop'], [1.2, 'pop'], [1.6, 'engine', .5], [2.6, 'boing', .5]]);

// 07 payoff "While you sleep... your parcel is at rush hour!"
SCENE('07', 4.4, t => {
  const N = 4.4;
  camera(lerp(1, 1.04, seg(t, 0, 3)), 540, 960, 0, t, () => { bgNight(t);
    PPM = 110; houseM(540, GROUND_Y - 60, 2); PPM = 150;
    ctx.fillStyle = 'rgba(13,24,56,.8)'; [-1.85, 1.85].forEach(wx => { ctx.fillRect(540 + (wx - .5) * 110, GROUND_Y - 60 - 2.25 * 110, 110, .95 * 110); });
    [0, 1, 2].forEach(k => { const p = (t * .5 + k / 3) % 1; withAlpha(1 - p, () => txt(360 + p * 50 + k * 10, GROUND_Y - 330 - p * 160, 'z', 40 + k * 14, C.white)); });
    const p = seg(t, .3, 3.8); planeN(lerp(-300, 1380, p), lerp(640, 560, p), .7, -.05, t, 1, 1); });
  card(540, 215, 'NEVER SLEEPS', 'your parcel, at rush hour', C.green, back(seg(t, 1.3, 1.6)));
  qBubble(420, 560, 'NIGHT OR DAY?', back(seg(t, 2.4, 2.7)) * (1 - seg(t, 3.6, 3.8)) * .7);
  followCard(t, 2.6, 26);
  loopBack(t, N, F0);
});
CUE('07', [[.1, 'chime', .6], [.6, 'whoosh', .6], [1.3, 'pop'], [2.4, 'pop'], [2.6, 'pop', .8], [3.9, 'whoosh', .7]]);
