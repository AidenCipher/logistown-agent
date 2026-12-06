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
function snowflake(x, y, r, col = C.blue, w = 6) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    const bx = x + Math.cos(a) * r * .6, by = y + Math.sin(a) * r * .6; ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + .7) * r * .3, by + Math.sin(a + .7) * r * .3);
    ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - .7) * r * .3, by + Math.sin(a - .7) * r * .3); } ctx.stroke(); }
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
// EP024 - Christmas is the 25th. Why ship by the 17th? (ship-by dates = trip time counted back; ground vs air vs overnight)
// Calendar close-ups + side view. Lo stage 3 (the fixer): points at the plane, "FLY IT!" bubble. Pidge on the hub roof (shot 02).
function gift(x, y, s = 1, col = C.red) { if (s <= 0) return; at(x, y, s, () => { ctx.fillStyle = col; rr(-34, -30, 68, 56, 6); ctx.fill();
  ctx.fillStyle = C.yellow; ctx.fillRect(-6, -30, 12, 56); ctx.fillRect(-34, -8, 68, 10); circle(-10, -36, 10, C.yellow); circle(10, -36, 10, C.yellow); }); }
// December 2026 grid (Mon first; 1 Dec is a Tuesday). marks: {day: color}. ring: day to circle.
const CAL = {x0: 85, y0: 470, cw: 130, ch: 118};
function dayXY(d) { const i = d; return [CAL.x0 + (i % 7) * CAL.cw + CAL.cw / 2, CAL.y0 + Math.floor(i / 7) * CAL.ch + CAL.ch / 2]; }
function calendarDec(t, o = {}) {
  const {marks = {}, ring = 0, ringP = 1, giftS = 1, dim = 0} = o;
  ctx.fillStyle = 'rgba(0,0,0,.10)'; rr(CAL.x0 - 16, CAL.y0 - 138, 7 * CAL.cw + 40, 5 * CAL.ch + 168, 34); ctx.fill();
  ctx.fillStyle = C.white; rr(CAL.x0 - 20, CAL.y0 - 144, 7 * CAL.cw + 40, 5 * CAL.ch + 168, 34); ctx.fill();
  ctx.fillStyle = C.red; rr(CAL.x0 - 20, CAL.y0 - 144, 7 * CAL.cw + 40, 80, [34, 34, 0, 0]); ctx.fill();
  txt(540, CAL.y0 - 86, 'DECEMBER 2026', 46, C.white);
  ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, k) => txt(CAL.x0 + k * CAL.cw + CAL.cw / 2, CAL.y0 - 22, d, 30, C.muted));
  for (let d = 1; d <= 31; d++) { const [x, y] = dayXY(d), mk = marks[d];
    if (mk) { ctx.fillStyle = mk; rr(x - 58, y - 52, 116, 104, 18); ctx.fill(); }
    withAlpha(dim && !mk && d !== 25 ? .35 : 1, () => txt(x, y + 16, String(d), 46, mk ? C.white : C.ink)); }
  const [gx, gy] = dayXY(25); gift(gx + 38, gy - 30, giftS * .7);
  if (ring && ringP > 0) { const [rx, ry] = dayXY(ring); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(rx, ry, 64, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(ringP)); ctx.stroke(); }
}
function wallBg() { ctx.fillStyle = '#eaf3ff'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#dbe9fa'; for (let x = 0; x < W; x += 70) ctx.fillRect(x, 0, 22, GROUND_Y);
  ctx.fillStyle = '#c8a27a'; ctx.fillRect(0, GROUND_Y, W, H); ctx.fillStyle = '#fffaf2'; ctx.fillRect(0, GROUND_Y - 30, W, 30); }
// parcel hub building, side view px (base at gy)
function hubSide(x, gy, label = 'HUB', s = 1) { at(x, gy, s, () => { ctx.fillStyle = '#cfd6dc'; rr(-150, -230, 300, 230, 10); ctx.fill();
  ctx.fillStyle = C.navy; ctx.fillRect(-160, -246, 320, 26); ctx.fillStyle = '#9aa3ad'; [-90, 0, 90].forEach(dx => ctx.fillRect(dx - 34, -120, 68, 120));
  ctx.fillStyle = C.white; rr(-70, -205, 140, 54, 12); ctx.fill(); txt(0, -165, label, 34, C.navy); }); }
// passenger-style cargo plane, px, facing right
function plane(x, y, s = 1, ang = 0) { at(x, y, s, () => {
  ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.ellipse(0, 0, 190, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.ellipse(150, -10, 30, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.blue; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-80, 120); ctx.lineTo(-30, 120); ctx.lineTo(60, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-195, -110); ctx.lineTo(-160, -110); ctx.lineTo(-110, -10); ctx.fill();
  ctx.fillStyle = C.red; ctx.fillRect(-120, -4, 220, 10); }, ang); }
// frame-1 composition (also the loop target)
const F0 = () => { wallBg(); calendarDec(0, {ring: 17, marks: {}}); card(540, 215, '17 OR 25?', 'US ship-by dates, 2026', C.red, 1); };

// 01 "Christmas is on the twenty-fifth. So why is the cheap shipping deadline the seventeenth?"
SCENE('01', 4.2, t => {
  camera(lerp(1, 1.05, seg(t, 0, 4.2)), 540, 960, 0, t, () => { wallBg(); calendarDec(t, {ring: 17, marks: {}, giftS: 1 + .1 * Math.sin(t * 6)}); });
  card(540, 215, '17 OR 25?', 'US ship-by dates, 2026', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  pill(330, 1190, 'CHEAP SHIPPING ENDS', C.red, back(seg(t, 2.2, 2.5)));
  pill(820, 1190, 'GIFTS', C.green, back(seg(t, .8, 1.1)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.8, 'pop'], [2.2, 'pop'], [2.4, 'boing', .5]]);

// 02 "Ground parcels hop truck to truck, hub to hub, for up to five days."
SCENE('02', 4.4, t => {
  PPM = 45; const p = seg(t, .2, 4.2), day = Math.min(5, 1 + Math.floor(p * 5));
  camera(1, 540, 960, 0, t, () => { bgSide(t); hubSide(170, GROUND_Y, 'HUB'); hubSide(910, GROUND_Y, 'HUB');
    pidge(860, GROUND_Y - 246, .8, t, {facing: -1, peck: Math.max(0, Math.sin(t * 5)) * .4});
    const leg = (p * 5) % 1, x = lerp(-200, 1500, leg); truckM(x, GROUND_Y + 6, {spin: t * 8}); });
  card(540, 215, 'GROUND', 'truck to truck, hub to hub', C.navy, back(seg(t, .1, .4)));
  pill(540, 430, `DAY ${day} OF 5`, C.orange, back(seg(t, .4, .7)));
});
CUE('02', [[.1, 'pop'], [.2, 'engine', .5], [.4, 'pop'], [1.0, 'tick', .5], [1.8, 'tick', .5], [2.6, 'tick', .5], [3.4, 'tick', .5], [4.0, 'honk', .4]]);

// 03 DEADLINE 1/3 "Deadline one: ground. Count the trip back from Christmas, and you land near the seventeenth."
SCENE('03', 5.0, t => {
  const p = seg(t, .8, 3.6), back5 = Math.floor(p * 6);   // 24, 23, 22, 21, 18, 17 (business days, skipping the weekend)
  const days = [24, 23, 22, 21, 18, 17], marks = {};
  for (let k = 0; k < back5 && k < 6; k++) marks[days[k]] = k === 5 ? C.red : C.orange;
  camera(1, 540, 960, 0, t, () => { wallBg(); calendarDec(t, {marks, ring: t > 3.6 ? 17 : 0, ringP: seg(t, 3.6, 4.1), dim: 1}); });
  if (back5 > 0 && back5 < 6) { const [hx, hy] = dayXY(days[back5 - 1]); at(hx + 34, hy - 40, .8, () => { ctx.fillStyle = C.navy; rr(-30, -18, 60, 30, 6); ctx.fill(); circle(-16, 14, 8, '#2a2a2a'); circle(16, 14, 8, '#2a2a2a'); }); }
  card(540, 215, 'GROUND', 'count the trip back', C.orange, back(seg(t, .1, .4)));
  pill(540, 1190, 'GROUND: ~DEC 17', C.red, back(seg(t, 3.8, 4.1)));
  tracker('DEADLINE', 1, 3, back(seg(t, 0, .3)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [1.27, 'tick', .5], [1.73, 'tick', .5], [2.2, 'tick', .5], [2.67, 'tick', .5], [3.13, 'tick', .5], [3.6, 'thud', .5], [3.8, 'chime', .6]]);

// 04 "Miss it? You'll need something faster."
SCENE('04', 3.0, t => {
  PPM = 150;
  camera(1, 540, 960, 0, t, () => { bgSide(t); loM(360, GROUND_Y, {mouth: t > 1.2 ? 'grin' : 'o', eyes: t > 1.2 ? 'open' : 'wide', armR: t > 1.2 ? 2.3 : .2});
    parcelM(560, GROUND_Y, .5); gift(560, GROUND_Y - 110, .8);
    plane(lerp(1300, 820, easeOut(seg(t, 1.2, 2.4))), 520, .9, -.08); });
  at(780, 900, back(seg(t, .2, .5)) * (1 - seg(t, 1.0, 1.2)), () => { circle(0, 0, 70, C.white); txt(0, 22, '18', 64, C.red); });
  cross(860, 860, back(seg(t, .4, .7)) * (1 - seg(t, 1.0, 1.2)));
  qBubble(420, 760, 'FLY IT!', back(seg(t, 1.3, 1.6)));
  card(540, 215, 'MISSED IT?', 'go faster', C.red, back(seg(t, .1, .4)));
});
CUE('04', [[.1, 'pop'], [.2, 'pop'], [.4, 'boing', .5], [1.2, 'whoosh', .7], [1.3, 'pop']]);

// 05 DEADLINE 2/3 "Deadline two: two-day air, around the twenty-second. Faster, but it costs more."
SCENE('05', 4.6, t => {
  PPM = 45;
  camera(1, 540, 960, 0, t, () => { bgSide(t); hubSide(170, GROUND_Y, 'HUB'); hubSide(910, GROUND_Y, 'HUB');
    plane(lerp(-250, 1350, ease(seg(t, .3, 3.0))), lerp(820, 560, seg(t, .3, 3.0)), 1, -.05); });
  at(540, 960, back(seg(t, 1.2, 1.5)), () => { circle(0, 0, 92, C.white); txt(0, -8, 'DEC', 34, C.muted); txt(0, 46, '22', 70, C.blue); });
  card(540, 215, '2-DAY AIR', 'about two days', C.blue, back(seg(t, .1, .4)));
  pill(540, 430, 'COSTS MORE', C.orange, back(seg(t, 3.0, 3.3)));
  [0, 1, 2].forEach(k => withAlpha(back(seg(t, 3.3 + k * .15, 3.6 + k * .15)), () => { circle(780 + k * 70, 430, 28, C.yellow); txt(780 + k * 70, 442, '$', 34, C.orangeDark); }));
  tracker('DEADLINE', 2, 3, back(seg(t, 0, .3)));
});
CUE('05', [[0, 'pop'], [.1, 'pop'], [.3, 'whoosh', .8], [1.2, 'pop'], [3.0, 'pop'], [3.3, 'cash', .5]]);

// 06 DEADLINE 3/3 "Deadline three: overnight, the twenty-third. Same-day, the twenty-fourth."
SCENE('06', 4.2, t => {
  const marks = {}; if (t > .6) marks[17] = C.red; if (t > .6) marks[22] = C.blue; if (t > .9) marks[23] = C.purple; if (t > 2.4) marks[24] = C.green;
  camera(1, 540, 960, 0, t, () => { wallBg(); calendarDec(t, {marks, dim: 1}); });
  pill(330, 1190, 'OVERNIGHT: DEC 23', C.purple, back(seg(t, .9, 1.2)));
  pill(780, 1190, 'SAME-DAY: DEC 24', C.green, back(seg(t, 2.4, 2.7)));
  card(540, 215, 'LAST CALLS', 'overnight, then same-day', C.purple, back(seg(t, .1, .4)));
  tracker('DEADLINE', 3, 3, back(seg(t, 0, .3)));
});
CUE('06', [[0, 'pop'], [.1, 'pop'], [.6, 'click', .4], [.9, 'ding'], [2.4, 'ding']]);

// 07 payoff "Slow trip, early deadline. Fast trip, late one, bigger bill."
SCENE('07', 4.8, t => {
  const N = 4.8, marks = {17: C.red, 22: C.blue, 23: C.purple, 24: C.green};
  camera(1, 540, 960, 0, t, () => { wallBg(); withAlpha(1 - seg(t, 4.0, 4.3), () => calendarDec(t, {marks, dim: 1})); });
  pill(540, 1150, 'SLOW TRIP = EARLY DEADLINE', C.red, back(seg(t, .1, .4)) * (1 - seg(t, 2.8, 3.0)));
  pill(540, 1220, 'FAST TRIP = LATE, BIGGER BILL', C.blue, back(seg(t, 1.3, 1.6)) * (1 - seg(t, 2.8, 3.0)));
  card(540, 215, 'SHIP EARLY', 'or pay to fly it', C.green, back(seg(t, 1.9, 2.2)));
  qBubble(540, 820, 'EARLY OR LAST-MINUTE?', back(seg(t, 3.1, 3.4)) * (1 - seg(t, 4.0, 4.2)) * .65);
  followCard(t, 3.0, 24);
  loopBack(t, N, F0);
});
CUE('07', [[.1, 'ding', .7], [1.3, 'ding', .7], [1.9, 'pop'], [2.0, 'chime'], [3.0, 'pop', .8], [3.1, 'boing', .4], [4.2, 'whoosh', .7]]);
