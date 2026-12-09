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
// EP027 - Why is a moving truck bringing your parcel? (holiday peak capacity: rent trucks, add a helper, hire seasonal workers)
// Winter street, side view. Lo stage 3 (the fixer): sprints a parcel to the door as the helper and shouts "NEXT!" (shot 04). Pidge on the rental truck's roof (shot 03).
function snowfall(t, n = 40) { for (let k = 0; k < n; k++) { const x = (rand(k) * (W + 200) + Math.sin(t * 1.3 + k) * 30) % (W + 200) - 100,
  y = ((rand(k + 40) * 1300 + t * (60 + rand(k + 7) * 60)) % 1300) + 260; circle(x, y, 4 + rand(k + 3) * 5, 'rgba(255,255,255,.9)'); } }
function bgWinter(t) {
  bgSide(t, {birds: false});
  ctx.fillStyle = 'rgba(214,228,240,.35)'; ctx.fillRect(-400, -400, W + 800, GROUND_Y + 400);
  ctx.fillStyle = '#f4f8fb'; ctx.fillRect(-400, GROUND_Y - 14, W + 800, 10);
  ctx.fillStyle = '#eef4f8'; ctx.fillRect(-400, GROUND_Y + 112, W + 800, 30);
}
// generic rental box truck, side view in metres, facing right, ~8.7 m long. o.hat = Santa hat on the cab, o.open = rear door 0..1, o.pid = Pidge on roof
function rentalTruckM(x, gy, o = {}) {
  const {spin = 0, hat = 0, open = 0, pid = false, t = 0} = o;
  metres(x, gy, () => {
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(-2, 0, 5.2, .22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a525a'; ctx.fillRect(-6.2, -1.15, 8.6, .22);
    ctx.fillStyle = '#f7f9fb'; rr(-6.4, -4.0, 6.3, 3.0, .14); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = .05; ctx.stroke();
    ctx.fillStyle = C.orange; ctx.fillRect(-6.4, -1.75, 6.3, .38);
    ctx.fillStyle = C.orange; ctx.font = `900 .95px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('RENTAL', -3.25, -2.45);
    if (open > 0) { ctx.fillStyle = '#3a4048'; ctx.fillRect(-6.4, -3.85, .25, 2.75 * open);
      for (let k = 0; k < 4; k++) parcelRaw(-5.9 + (k % 2) * .5, -1.05 - Math.floor(k / 2) * .4, .45); }
    ctx.fillStyle = '#e9edf0'; ctx.beginPath(); ctx.roundRect(0, -3.0, 2.45, 2.0, [.2, .75, .1, .1]); ctx.fill();
    ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.roundRect(1.1, -2.75, 1.0, .85, [.06, .5, .06, .06]); ctx.fill();
    ctx.fillStyle = C.orange; ctx.fillRect(0, -1.6, 2.45, .2);
    ctx.fillStyle = '#2f3b48'; rr(-.1, -1.05, 2.65, .22, .06); ctx.fill(); ctx.fillStyle = C.yellow; rr(2.35, -1.45, .14, .2, .04); ctx.fill();
    if (hat > 0) at(1.2, -3.0, hat, () => { ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-1.0, -.1); ctx.quadraticCurveTo(-.2, -1.6, 1.2, -1.2); ctx.lineTo(1.0, -.1); ctx.fill();
      ctx.fillStyle = C.white; rr(-1.15, -.32, 2.3, .36, .18); ctx.fill(); circle(1.25, -1.2, .24, C.white); });
    wheelM(-5.2, -.5, .5, spin); wheelM(-4.1, -.5, .5, spin); wheelM(1.55, -.5, .5, spin);
  });
  if (pid) pidge(x - m(4.6), gy - m(4.0), 1.1, t, {facing: 1, peck: Math.max(0, Math.sin(t * 4)) * .4});
}
// little seasonal worker (vest + cap), px
function worker(x, y, s, col) { if (s <= 0) return; at(x, y, s, () => {
  ctx.fillStyle = C.navy; rr(-14, -40, 12, 40, 5); ctx.fill(); rr(2, -40, 12, 40, 5); ctx.fill();
  ctx.fillStyle = col; rr(-22, -92, 44, 56, 14); ctx.fill(); ctx.fillStyle = C.vestStripe; ctx.fillRect(-22, -66, 44, 6);
  circle(0, -110, 20, C.skin); ctx.fillStyle = C.navy; ctx.beginPath(); ctx.arc(0, -116, 21, Math.PI, 0); ctx.fill(); }); }
// calendar page, px
function calPage(x, y, s, month, day) { if (s <= 0) return; at(x, y, s, () => {
  ctx.fillStyle = 'rgba(0,0,0,.12)'; rr(-116, -126, 240, 260, 24); ctx.fill();
  ctx.fillStyle = C.white; rr(-120, -130, 240, 260, 24); ctx.fill();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(-120, -130, 240, 72, [24, 24, 0, 0]); ctx.fill();
  txt(0, -80, month, 40, C.white); txt(0, 70, day, 120, C.ink); }); }
// frame-1 composition (also the loop target)
const F0 = () => { PPM = 85; bgWinter(0); houseM(110, GROUND_Y, 2); rentalTruckM(800, GROUND_Y + 40, {open: 1}); parcelM(110, GROUND_Y, .5);
  snowfall(0); card(540, 215, 'A MOVING TRUCK?!', 'bringing your parcel', C.red, 1); };

// 01 "December... and a moving truck is bringing your parcel?!"
SCENE('01', 3.4, t => {
  PPM = 85;
  camera(lerp(1, 1.05, seg(t, 0, 3.4)), 540, 900, 0, t, () => { bgWinter(t); houseM(110, GROUND_Y, 2); rentalTruckM(800, GROUND_Y + 40, {open: 1}); parcelM(110, GROUND_Y, .5); snowfall(t); });
  card(540, 215, 'A MOVING TRUCK?!', 'bringing your parcel', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  calPage(900, 520, back(seg(t, 1.4, 1.7)) * .6, 'DEC', '11');
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.5, 'engine', .4], [1.4, 'pop'], [1.6, 'boing', .5]]);

// 02 "Holiday parcels can double... but the vans don't!"
SCENE('02', 3.6, t => {
  PPM = 150;
  camera(1, 540, 960, 0, t, () => { bgWinter(t); snowfall(t, 20); });
  const p = ease(seg(t, .3, 1.6));
  // parcels column: doubles
  ctx.fillStyle = 'rgba(255,255,255,.92)'; rr(130, 430, 360, 720, 30); ctx.fill(); rr(590, 430, 360, 720, 30); ctx.fill();
  txt(310, 510, 'PARCELS', 48, C.ink); txt(770, 510, 'VANS', 48, C.ink);
  const nP = Math.round(lerp(6, 12, p));
  for (let k = 0; k < nP; k++) parcelM(240 + (k % 2) * 140, 1110 - Math.floor(k / 2) * 92, .7, 0);
  for (let k = 0; k < 3; k++) at(770, 1100 - k * 190, .55, () => { PPM = 150; vanM(0, 0, {color: C.red, label: 'LT'}); });
  PPM = 150;
  pill(310, 1200, '×2', C.red, back(seg(t, 1.4, 1.7)));
  pill(770, 1200, 'SAME', C.navy, back(seg(t, 2.3, 2.6)));
  cross(940, 470, back(seg(t, 2.6, 2.9)));
});
CUE('02', [[.1, 'pop'], [.3, 'tick', .4], [.8, 'tick', .4], [1.3, 'tick', .4], [1.4, 'pop'], [2.3, 'pop'], [2.6, 'thud', .6]]);

// 03 FIX 1/3 "Fix one: rent more trucks! Even moving trucks join the fleet."
SCENE('03', 4.4, t => {
  PPM = 70;
  camera(1, 540, 960, 0, t, () => { bgWinter(t);
    const b = easeOut(seg(t, .4, 1.8)), c = easeOut(seg(t, 1.6, 3.2));
    vanM(lerp(-300, 190, b), GROUND_Y + 40, {color: C.blue, label: 'RENT', spin: t * 8});
    rentalTruckM(lerp(-300, 868, c), GROUND_Y + 40, {spin: t * 8, pid: c > .99, t});
    snowfall(t, 25); });
  card(540, 215, 'RENT MORE TRUCKS', 'even moving trucks join in', C.green, back(seg(t, .1, .4)));
  tracker('FIX', 1, 3, back(seg(t, 0, .3)));
  pill(540, 470, 'BIGGER FLEET, FOR A FEW WEEKS', C.navy, back(seg(t, 3.4, 3.7)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [.4, 'engine', .5], [1.6, 'engine', .6], [3.2, 'boing', .3], [3.4, 'pop']]);

// 04 FIX 2/3 "Fix two: add a helper! One runs to the doors, so some stops take about half the time!"
SCENE('04', 6.0, t => {
  PPM = 110;
  const run = seg(t, 1.0, 2.6), back2 = seg(t, 2.9, 3.6), lx = lerp(lerp(760, 360, ease(run)), 760, ease(back2));
  camera(1, 540, 960, 0, t, () => { bgWinter(t); houseM(300, GROUND_Y, 3);
    vanM(860, GROUND_Y + 40, {color: C.red, cargo: .7});
    if (t > 2.6 && t < 6) parcelM(300, GROUND_Y, .5);
    const moving = (run > 0 && run < 1) || (back2 > 0 && back2 < 1);
    loM(lx, GROUND_Y + 10, {walk: moving ? t * 16 : null, carry: run < 1, facing: back2 > 0 ? 1 : -1, mouth: 'grin', armR: run >= 1 && back2 <= 0 ? 2.6 : -.15});
    if (run > 0 && run < 1) speedLines(lx + 80, GROUND_Y - 150, 120, t, 1);
    snowfall(t, 20); });
  speech(lx > 600 ? 600 : lx + 120, 760, 'NEXT!', back(seg(t, 2.6, 2.9)) * (1 - seg(t, 3.8, 4.0)), C.yellow);
  card(540, 215, 'ADD A HELPER', 'one drives, one runs', C.blue, back(seg(t, .1, .4)));
  tracker('FIX', 2, 3, back(seg(t, 0, .3)));
  stopwatch2(820, 520, back(seg(t, 4.0, 4.3)) * .75, seg(t, 4.2, 5.2));
  pill(380, 520, 'SOME STOPS: ~½ THE TIME', C.green, back(seg(t, 4.4, 4.7)));
});
function stopwatch2(x, y, s, p) { if (s <= 0) return; at(x, y, s, () => {
  ctx.fillStyle = C.metalDark; rr(-20, -128, 40, 26, 6); ctx.fill(); circle(0, 0, 110, C.white);
  ctx.strokeStyle = 'rgba(34,49,63,.15)'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.stroke();
  const f = lerp(1, .5, ease(p)); ctx.strokeStyle = p > .9 ? C.green : C.orange; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.stroke();
  txt(0, 16, p > .9 ? '½' : '1', 64, C.ink); }); }
CUE('04', [[0, 'pop'], [.1, 'pop'], [1.0, 'whoosh', .6], [2.6, 'thud', .5], [2.65, 'pop'], [4.0, 'pop'], [4.4, 'ding', .7]]);

// 05 FIX 3/3 "Fix three: hire an army! One big carrier is adding a hundred thousand seasonal workers!"
SCENE('05', 5.4, t => {
  PPM = 150;
  camera(1, 540, 960, 0, t, () => { bgWinter(t);
    const cols = [C.orange, C.yellow, C.teal, C.pink, C.blue];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { const i = r * 8 + k, t0 = .4 + i * .07;
      worker(110 + k * 123 + (r % 2) * 40, 820 + r * 130, back(seg(t, t0, t0 + .3)) * (.8 + r * .08), cols[i % 5]); }
    snowfall(t, 18); });
  ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(220, 470, 640, 150, 40); ctx.fill();
  txt(540, 575, countTo(0, 100000, ease(seg(t, .6, 3.4))).toLocaleString('en-US'), 96, C.ink);
  card(540, 215, 'HIRE AN ARMY', 'seasonal workers', C.purple, back(seg(t, .1, .4)));
  tracker('FIX', 3, 3, back(seg(t, 0, .3)));
  pill(540, 680, 'ONE CARRIER, THIS YEAR', C.navy, back(seg(t, 3.4, 3.7)));
});
CUE('05', [[0, 'pop'], [.1, 'pop'], [.5, 'tick', .4], [1.2, 'tick', .4], [1.9, 'tick', .4], [2.6, 'tick', .4], [3.4, 'ding', .7], [3.4, 'pop']]);

// 06 "Come January... the rentals go back, and the season's over."
SCENE('06', 4.2, t => {
  PPM = 62;
  camera(1, 540, 960, 0, t, () => { bgWinter(t);
    const q = easeIn(seg(t, 1.4, 3.4));
    vanM(200, GROUND_Y + 40, {color: C.red});
    rentalTruckM(lerp(860, 1900, q), GROUND_Y + 40, {spin: t * 8});
    snowfall(t, 15); });
  calPage(540, 560, back(seg(t, .1, .4)) * .9, 'JAN', '2');
  card(540, 215, 'BACK TO NORMAL', 'rentals return in January', C.orange, back(seg(t, 1.2, 1.5)));
});
CUE('06', [[.1, 'pop'], [1.2, 'pop'], [1.4, 'engine', .5], [2.4, 'whoosh', .6]]);

// 07 payoff "So that moving truck? It's Santa's spare sleigh!"
SCENE('07', 4.2, t => {
  const N = 4.2; PPM = 85;
  camera(lerp(1, 1.04, seg(t, 0, 3)), 540, 900, 0, t, () => { bgWinter(t); houseM(110, GROUND_Y, 2);
    rentalTruckM(800, GROUND_Y + 40, {open: 1, hat: back(seg(t, .9, 1.3))}); parcelM(110, GROUND_Y, .5); snowfall(t); });
  card(540, 215, 'SPARE SLEIGH', 'Santa\'s holiday rental', C.green, back(seg(t, 1.0, 1.3)));
  qBubble(560, 640, 'DRIVER OR HELPER?', back(seg(t, 2.0, 2.3)) * (1 - seg(t, 3.3, 3.5)) * .7);
  followCard(t, 2.4, 27);
  loopBack(t, N, F0);
});
CUE('07', [[.1, 'chime', .6], [.9, 'pop'], [1.0, 'boing', .5], [2.0, 'pop'], [2.4, 'pop', .8], [3.7, 'whoosh', .7]]);
