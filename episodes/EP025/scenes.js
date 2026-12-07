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
// passenger-style cargo plane, px, facing right
function plane(x, y, s = 1, ang = 0) { at(x, y, s, () => {
  ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.ellipse(0, 0, 190, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.ellipse(150, -10, 30, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.blue; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-80, 120); ctx.lineTo(-30, 120); ctx.lineTo(60, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-195, -110); ctx.lineTo(-160, -110); ctx.lineTo(-110, -10); ctx.fill();
  ctx.fillStyle = C.red; ctx.fillRect(-120, -4, 220, 10); }, ang); }
// EP025 - Why your Christmas gift was at sea in August (holiday goods ride the ocean peak season, months ahead)
// Sea side view + calendar strip. Lo stage 3 (the fixer): shelves the gift just in time ("MADE IT!"). Pidge on the ship's bridge (shot 04).
// wrapped gift with optional sunglasses (the "summer cruise" gag), px, centre-bottom at (x, y)
function giftBox(x, y, s = 1, shades = 0, col = C.red) { if (s <= 0) return; at(x, y, s, () => {
  ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(0, 0, 80, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = col; rr(-70, -120, 140, 120, 10); ctx.fill();
  ctx.fillStyle = C.yellow; ctx.fillRect(-12, -120, 24, 120); ctx.fillRect(-70, -72, 140, 20);
  circle(-22, -132, 20, C.yellow); circle(22, -132, 20, C.yellow); circle(0, -124, 10, '#e0a92e');
  if (shades > 0) withAlpha(shades, () => { ctx.fillStyle = C.ink; rr(-56, -104, 44, 26, 10); ctx.fill(); rr(12, -104, 44, 26, 10); ctx.fill(); ctx.fillRect(-14, -98, 28, 6);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -62, 16, .3, Math.PI - .3); ctx.stroke(); });
}); }
function sun(x, y, r, t) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + t * .4; ctx.moveTo(x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18)); ctx.lineTo(x + Math.cos(a) * (r + 48), y + Math.sin(a) * (r + 48)); }
  ctx.stroke(); circle(x, y, r, '#ffd34d'); }
const SEA_Y = 1060;
function bgSea(t, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, SEA_Y); g.addColorStop(0, o.summer === false ? '#c9dff0' : '#7fd0ff'); g.addColorStop(1, '#e8f8ff');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, SEA_Y + 400);
  if (o.summer !== false) sun(880, 470, 70, t);
  [[160, 380, .8], [560, 560, .6]].forEach(([x, y, s], i) => cloud(((x + t * 16 * (i + 1)) % (W + 400)) - 200, y, s));
  ctx.fillStyle = C.waterDark; ctx.fillRect(-400, SEA_Y, W + 800, H);
  ctx.fillStyle = C.water; ctx.beginPath(); ctx.moveTo(-400, SEA_Y + 20);
  for (let x = -400; x <= W + 400; x += 30) ctx.lineTo(x, SEA_Y + 14 + Math.sin(x / 60 + t * 3) * 8);
  ctx.lineTo(W + 400, H); ctx.lineTo(-400, H); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 5; for (let k = 0; k < 10; k++) { const x = ((k * 173 - t * 60) % (W + 200) + W + 200) % (W + 200) - 100, y = SEA_Y + 80 + (k % 4) * 90;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50, y); ctx.stroke(); }
}
// container ship side view, px, waterline at y, facing right. s scale (1 = 900 px long)
function shipSide(x, y, s = 1, t = 0, o = {}) { at(x, y + Math.sin(t * 2.2) * 5 * s, s, () => {
  ctx.fillStyle = C.navy; ctx.beginPath(); ctx.moveTo(-450, -90); ctx.lineTo(420, -90); ctx.lineTo(470, -130); ctx.lineTo(380, 40); ctx.lineTo(-430, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-430, 0, 820, 40);
  ctx.fillStyle = '#f4f1ea'; rr(-430, -250, 110, 160, 8); ctx.fill(); ctx.fillStyle = '#bfe3ff'; ctx.fillRect(-420, -232, 90, 26);
  ctx.fillStyle = C.metalDark; ctx.fillRect(-392, -290, 24, 40);
  const pal = ['#f28a2e', '#4f8fd9', '#1f9d55', '#e2483d', '#f2c14e', '#8e6bd1'];
  for (let c = 0; c < 9; c++) for (let r = 0; r < (o.rows || 2); r++) { ctx.fillStyle = pal[(c * 3 + r) % 6]; rr(-300 + c * 76, -90 - (r + 1) * 46, 72, 44, 3); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.13)'; for (let k = 0; k < 4; k++) ctx.fillRect(-292 + c * 76 + k * 16, -84 - (r + 1) * 46, 5, 32); }
  if (o.pidge) pidge(-375, -250, 1.1, t, {facing: 1, peck: Math.max(0, Math.sin(t * 4)) * .4});
}); }
// month strip JUL..DEC; hi = [from, to] indexes highlighted, p = highlight progress
const MONTHS = ['JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
function monthStrip(y, hi, p, mark = -1, s = 1) { if (s <= 0) return; at(540, y, s, () => {
  ctx.fillStyle = C.white; rr(-470, -80, 940, 160, 30); ctx.fill();
  MONTHS.forEach((mo, i) => { const x = -390 + i * 156, on = i >= hi[0] && i <= hi[1] && (i - hi[0]) / (hi[1] - hi[0] + 1) < p;
    if (on) { ctx.fillStyle = C.orange; rr(x - 68, -62, 136, 124, 20); ctx.fill(); }
    if (i === mark) { ctx.fillStyle = C.red; rr(x - 68, -62, 136, 124, 20); ctx.fill(); }
    txt(x, 16, mo, 44, on || i === mark ? C.white : C.ink); }); }); }
function treeXmas(x, y, s = 1) { at(x, y, s, () => { ctx.fillStyle = '#7a5a3c'; ctx.fillRect(-22, -70, 44, 70);
  [[-200, -70, -360], [-160, -260, -520], [-120, -430, -660]].forEach(([w, b, top]) => { ctx.fillStyle = '#2f8f4e'; ctx.beginPath(); ctx.moveTo(w, b); ctx.lineTo(-w, b); ctx.lineTo(0, top); ctx.fill(); });
  [[-90, -130, C.red], [70, -170, C.yellow], [-40, -330, C.blue], [60, -380, C.red], [0, -520, C.yellow]].forEach(([a, b, c]) => circle(a, b, 16, c));
  ctx.fillStyle = C.yellow; ctx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 18 : 42, a = j / 10 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, -670 + Math.sin(a) * r); } ctx.fill(); }); }
// frame-1 composition (also the loop target)
const F0 = () => { bgSea(0); shipSide(500, SEA_Y + 10, 1, 0); giftBox(520, SEA_Y - 172, 1.25, 1); card(540, 215, 'IN AUGUST?!', 'a Christmas gift, already at sea', C.red, 1); };

// 01 "This Christmas gift is at sea... in August?!"
SCENE('01', 3.6, t => {
  camera(lerp(1, 1.06, seg(t, 0, 3.6)), 540, 900, 0, t, () => { bgSea(t); shipSide(500, SEA_Y + 10, 1, t); giftBox(520, SEA_Y - 172 + Math.sin(t * 2.2) * 5, 1.25 + .05 * Math.sin(t * 5), 1); });
  card(540, 215, 'IN AUGUST?!', 'a Christmas gift, already at sea', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  pill(300, 1190, 'AUGUST', C.orange, back(seg(t, 1.6, 1.9)));
  pill(760, 1190, 'CHRISTMAS GIFT', C.green, back(seg(t, .5, .8)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.5, 'pop'], [1.6, 'boing', .5]]);

// 02 "Shops need it by December. But ships are slow, and everyone books at once!"
SCENE('02', 4.6, t => {
  camera(1, 540, 960, 0, t, () => { bgSea(t, {summer: false});
    withAlpha(1 - seg(t, 1.4, 1.7), () => shipSide(lerp(250, 420, seg(t, 0, 1.6)), SEA_Y + 10, .6, t));
    [0, 1, 2].forEach(k => shipSide(lerp(1500, 200 + k * 340, easeOut(seg(t, 1.6 + k * .35, 2.6 + k * .35))), SEA_Y + 10, .33, t + k)); });
  at(540, 640, back(seg(t, .3, .6)) * (1 - seg(t, 1.5, 1.7)), () => { ctx.fillStyle = C.white; rr(-150, -150, 300, 300, 30); ctx.fill(); ctx.fillStyle = C.red; rr(-150, -150, 300, 80, [30, 30, 0, 0]); ctx.fill();
    txt(0, -95, 'SHELF BY', 36, C.white); txt(0, 60, 'DEC', 110, C.red); });
  card(540, 215, 'SLOW + BUSY', 'every shop books at once', C.navy, back(seg(t, 1.6, 1.9)));
  pill(540, 1190, 'SHIPS FILL UP', C.red, back(seg(t, 3.0, 3.3)));
});
CUE('02', [[.3, 'pop'], [1.6, 'pop'], [1.7, 'honk', .4], [2.05, 'honk', .4], [2.4, 'honk', .4], [3.0, 'pop']]);

// 03 FIX 1/3 "Fix one: book early! The busy season at sea runs about August to October."
SCENE('03', 4.6, t => {
  camera(1, 540, 960, 0, t, () => { bgSea(t); shipSide(540, SEA_Y + 10, .7, t); giftBox(560, SEA_Y - 120, .85, 1); });
  monthStrip(640, [1, 3], seg(t, 1.6, 3.2), -1, back(seg(t, 1.2, 1.5)));
  at(540, 860, back(seg(t, .3, .6)), () => { ctx.fillStyle = C.white; rr(-190, -60, 380, 110, 20); ctx.fill(); txt(-30, 18, 'BOOKED', 54, C.green); });
  tick(700, 850, back(seg(t, .6, .9)));
  card(540, 215, 'BOOK EARLY', 'peak season: about Aug-Oct', C.green, back(seg(t, .1, .4)));
  tracker('FIX', 1, 3, back(seg(t, 0, .3)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [.3, 'pop'], [.6, 'ding'], [1.2, 'pop'], [1.6, 'tick', .5], [2.15, 'tick', .5], [2.7, 'tick', .5]]);

// 04 FIX 2/3 "Fix two: give it time! About two weeks to the West Coast... over a month to the East!"
SCENE('04', 5.4, t => {
  camera(1, 540, 960, 0, t, () => { bgSea(t); shipSide(lerp(380, 700, seg(t, 0, 5.4)), SEA_Y + 10, .8, t, {pidge: true}); });
  at(540, 560, back(seg(t, .4, .7)), () => { ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(-470, -150, 940, 330, 30); ctx.fill();
    txt(-440, -82, 'TO US WEST COAST', 38, C.ink, 'left'); barPx(-440, -60, 880, 44, seg(t, .9, 2.0) * .4, C.blue);
    withAlpha(seg(t, 1.9, 2.1), () => txt(440, -82, '~2 WEEKS', 38, C.blue, 'right'));
    txt(-440, 72, 'TO US EAST COAST', 38, C.ink, 'left'); barPx(-440, 94, 880, 44, seg(t, 2.6, 4.4), C.orange);
    withAlpha(seg(t, 4.3, 4.5), () => txt(440, 72, 'OVER A MONTH', 38, C.orange, 'right')); });
  card(540, 215, 'GIVE IT TIME', 'ocean, Asia to the US', C.blue, back(seg(t, .1, .4)));
  tracker('FIX', 2, 3, back(seg(t, 0, .3)));
});
CUE('04', [[0, 'pop'], [.1, 'pop'], [.4, 'pop'], [.9, 'engine', .4], [2.0, 'ding', .6], [2.6, 'engine', .4], [4.4, 'ding', .6]]);

// 05 "Then trucks and warehouses get it shelved!"
SCENE('05', 3.4, t => {
  PPM = 150;
  camera(1, 540, 960, 0, t, () => { bgInterior(t);
    PPM = 60; withAlpha(1 - seg(t, 1.0, 1.4), () => truckM(lerp(-300, 240, easeOut(seg(t, 0, .8))), GROUND_Y + 6, {spin: t * 8})); PPM = 150;
    rackM(790, GROUND_Y, 3.2, .6, 3);
    const lift = easeOut(seg(t, 1.4, 2.1));
    loM(lerp(330, 470, seg(t, .9, 1.4)), GROUND_Y, {mouth: t > 2.1 ? 'grin' : 'smile', walk: t > .9 && t < 1.4 ? t * 14 : null, armR: lerp(.2, 2.4, lift), armL: lerp(.15, 1.9, lift)});
    giftBox(lerp(lerp(330, 470, seg(t, .9, 1.4)) + 90, 700, lift), lerp(GROUND_Y - 160, GROUND_Y - m(1.18), lift), .7, 1);
 });
  pill(540, 430, 'TRUCK → WAREHOUSE → SHELF', C.navy, back(seg(t, .1, .4)));
  qBubble(430, 840, 'MADE IT!', back(seg(t, 2.1, 2.4)));
});
CUE('05', [[0, 'engine', .5], [.1, 'pop'], [.8, 'hiss', .4], [1.4, 'whoosh', .5], [2.1, 'thud', .5], [2.15, 'pop']]);

// 06 FIX 3/3 "Fix three: late? Fly it! Days, not weeks... but a bigger bill."
SCENE('06', 4.4, t => {
  camera(1, 540, 960, 0, t, () => { bgSea(t, {summer: false});
    const p = ease(seg(t, .6, 2.6)); plane(lerp(-300, 1400, p), lerp(820, 560, p), 1.1, -.06);
    giftBox(lerp(-300, 1400, p) - 40, lerp(820, 560, p) - 30, .45, 1); });
  monthStrip(1180, [0, -1], 0, 5, back(seg(t, .2, .5)) * .8);
  pill(540, 430, 'DAYS, NOT WEEKS', C.blue, back(seg(t, 1.6, 1.9)));
  [0, 1, 2].forEach(k => withAlpha(back(seg(t, 2.9 + k * .15, 3.2 + k * .15)), () => { circle(420 + k * 120, 640, 46, C.yellow); txt(420 + k * 120, 660, '$', 54, C.orangeDark); }));
  card(540, 215, 'LATE? FLY IT', 'faster, but pricier', C.purple, back(seg(t, .1, .4)));
  tracker('FIX', 3, 3, back(seg(t, 0, .3)));
});
CUE('06', [[0, 'pop'], [.1, 'pop'], [.2, 'pop'], [.6, 'whoosh', .9], [1.6, 'pop'], [2.9, 'cash', .5]]);

// 07 payoff "The gift under your tree? It took a summer cruise first!"
SCENE('07', 4.8, t => {
  const N = 4.8;
  camera(lerp(1, 1.04, seg(t, 0, 3)), 540, 960, 0, t, () => { ctx.fillStyle = '#fbeee0'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.fillStyle = '#c8a27a'; ctx.fillRect(-400, GROUND_Y, W + 800, H);
    treeXmas(380, GROUND_Y, 1.25); giftBox(870, GROUND_Y, 1.1, back(seg(t, 1.4, 1.8))); });
  card(540, 215, 'SUMMER CRUISE', 'then under your tree', C.green, back(seg(t, 1.4, 1.7)));
  qBubble(760, 760, 'SHIP OR FLY?', back(seg(t, 2.6, 2.9)) * (1 - seg(t, 4.0, 4.2)) * .7);
  followCard(t, 2.8, 25);
  loopBack(t, N, F0);
});
CUE('07', [[.1, 'chime', .6], [1.4, 'pop'], [1.5, 'boing', .5], [2.6, 'pop'], [2.8, 'pop', .8], [4.2, 'whoosh', .7]]);
