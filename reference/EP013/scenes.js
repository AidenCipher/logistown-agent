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
// EP013 - Why one truck visiting 6 suppliers beats 6 trucks (milk run, fixed time slots, standard bins)
// Top-down map; Lo stage 2: "Hmm..." then he draws the loop on his clipboard.
const FAC = {x: 540, y: 1090};
const SUP = [[170, 880], [170, 620], [420, 500], [660, 500], [910, 620], [910, 880]];
const LOOPP = [[FAC.x, FAC.y], ...SUP, [FAC.x, FAC.y]];
const TIMES = ['08:00', '08:20', '08:40', '09:00', '09:20', '09:40'];
function mapBase(t) {
  bgTopDown(); treesTopDown([[70, 330], [1010, 340], [300, 760], [780, 760], [540, 700], [80, 1180], [1000, 1180]]);
  SUP.forEach(([x, y], k) => { shop(x, y, k, 1.2); txt(x, y + 70, `S${k + 1}`, 30, C.ink); });
  hub(FAC.x, FAC.y, .9, 'FACTORY');
}
function loadBar(x, y, p, s = 1) { if (s <= 0) return; at(x, y, s, () => { ctx.fillStyle = C.white; rr(-50, -14, 100, 28, 14); ctx.fill(); barPx(-44, -8, 88, 16, p, p > .9 ? C.green : C.orange); }); }
function spokes(t, p, alpha = 1) {
  withAlpha(alpha, () => SUP.forEach(([x, y], k) => { ctx.setLineDash([16, 12]); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(FAC.x, FAC.y); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    const u = (Math.sin((t * .8 + k * .4) * Math.PI) + 1) / 2 * p, vx = lerp(FAC.x, x, u), vy = lerp(FAC.y, y, u);
    vehicleTop(vx, vy, Math.atan2(y - FAC.y, x - FAC.x), true, C.red); loadBar(vx, vy - 34, .45, .6); }));
}
const F0 = () => { mapBase(0); spokes(0, 1, .55); pathPx(LOOPP, 1, C.green, 12);
  card(540, 215, '1 TRUCK BEATS 6?', 'six suppliers, one loop', C.ink, 1); };

// 01 "Why does one truck visiting six suppliers beat six trucks?"
SCENE('01', 3.6, t => {
  camera(lerp(1, 1.05, seg(t, 0, 3.6)), 540, 960, 0, t, () => { mapBase(t); spokes(t, 1, .55); pathPx(LOOPP, 1, C.green, 12);
    const h = pathPx(LOOPP, seg(t, 0, 3.6), 'rgba(0,0,0,0)', 1); vehicleTop(h.x, h.y, h.ang, true, C.green); });
  card(540, 215, '1 TRUCK BEATS 6?', 'six suppliers, one loop', C.ink, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  pill(540, 420, '6 TRUCKS vs 1 LOOP', C.navy, back(seg(t, 1.0, 1.3)));
  speech(860, 1010, '?', back(seg(t, 2.4, 2.7)), C.yellow);
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.2, 'engine', .4], [1.0, 'pop'], [2.4, 'boing', .6]]);

// 02 "Lo's factory needs parts from six suppliers. Six half-empty trucks each make their own trip."
SCENE('02', 5.2, t => {
  camera(1, 540, 960, 0, t, () => { mapBase(t); if (t > 1.6) spokes(t, ease(seg(t, 1.6, 2.4)));
    SUP.forEach(([x, y], k) => { const s = back(seg(t, .3 + k * .15, .6 + k * .15)); if (s > 0) at(x, y - 70, s, () => { circle(0, 0, 22, C.white); parcelM(0, 14, .18); }); });
    loMini(FAC.x + 150, FAC.y - 10, 1, 0); });
  card(540, 215, '6 SUPPLIERS', '6 half-empty trucks', C.red, back(seg(t, .1, .4)));
  pill(300, 420, '6 TRIPS', C.red, back(seg(t, 2.4, 2.7))); pill(760, 420, 'HALF EMPTY', C.orange, back(seg(t, 3.0, 3.3)));
});
CUE('02', [[.1, 'pop'], [.3, 'pop', .5], [.6, 'pop', .5], [.9, 'pop', .5], [1.6, 'engine', .6], [2.4, 'pop'], [3.0, 'pop'], [3.2, 'cash', .5]]);

// 03 FIX 1/3 "Fix one: a milk run. One truck loops past every supplier, like an old-time milkman."
SCENE('03', 5.2, t => {
  const p = ease(seg(t, 1.6, 4.6));
  camera(1, 540, 960, 0, t, () => { mapBase(t); spokes(t, 1, 1 - seg(t, .2, .8));
    pathPx(LOOPP, p, C.green, 12); const h = pathPx(LOOPP, p, 'rgba(0,0,0,0)', 1); vehicleTop(h.x, h.y, h.ang, true, C.green);
    loadBar(h.x, h.y - 36, p * 1.05, .9); });
  // Lo with clipboard, drawing the loop
  at(870, 1120, back(seg(t, .3, .6)) * (1 - seg(t, 1.8, 2.0)), () => { circle(0, -40, 150, 'rgba(255,255,255,.95)'); PPM = 120; loM(-40, 70, {facing: 1, scratch: t, mouth: 'flat'}); clipboard(50, -70, 1.1, 0); });
  speech(800, 900, 'Hmm...', back(seg(t, .4, .7)) * (1 - seg(t, 1.6, 1.8)));
  card(540, 215, 'MILK RUN', 'one truck, one loop', C.green, back(seg(t, .1, .4)));
  pill(540, 420, 'FULL BY THE END', C.green, back(seg(t, 4.4, 4.7)));
  tracker('FIX', 1, 3, back(seg(t, 0, .3)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [.3, 'pop', .6], [1.6, 'engine', .5], [2.1, 'ding', .3], [2.6, 'ding', .3], [3.1, 'ding', .3], [3.6, 'ding', .3], [4.1, 'ding', .3], [4.4, 'chime', .7]]);

// 04 "But if one supplier isn't ready, the whole loop waits."
SCENE('04', 3.6, t => {
  const stopAt = 3 / 7;
  camera(1, 540, 960, 0, t, () => { mapBase(t); pathPx(LOOPP, 1, 'rgba(31,157,85,.45)', 12);
    const h = pathPx(LOOPP, stopAt + Math.sin(t * 30) * .001, 'rgba(0,0,0,0)', 1); vehicleTop(h.x, h.y, h.ang, true, C.green); });
  at(SUP[2][0], SUP[2][1] - 110, back(seg(t, .4, .7)), () => { circle(0, 0, 54, C.white); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const a = t * 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke(); });
  pill(SUP[2][0], SUP[2][1] + 120, 'NOT READY', C.red, back(seg(t, .6, .9)));
  [3, 4, 5].forEach((k, i) => pill(SUP[k][0], SUP[k][1] - 90, 'WAITING...', C.orange, back(seg(t, 1.4 + i * .3, 1.7 + i * .3)) * .8));
  card(540, 215, 'ONE LATE STOP', 'the whole loop waits', C.red, back(seg(t, .1, .4)));
});
CUE('04', [[.1, 'pop'], [.4, 'tick', .5], [.6, 'pop'], [.8, 'tick', .5], [1.2, 'tick', .5], [1.4, 'pop', .5], [1.7, 'pop', .5], [2.0, 'pop', .5], [2.2, 'honk', .5]]);

// 05 FIX 2/3 "Fix two: fixed time slots. Every pickup gets a set time on the loop."
SCENE('05', 4.5, t => {
  const p = ease(seg(t, 1.4, 4.2));
  camera(1, 540, 960, 0, t, () => { mapBase(t); pathPx(LOOPP, 1, 'rgba(31,157,85,.45)', 12);
    const h = pathPx(LOOPP, p, 'rgba(0,0,0,0)', 1); vehicleTop(h.x, h.y, h.ang, true, C.green); });
  SUP.forEach(([x, y], k) => { const s = back(seg(t, .4 + k * .15, .7 + k * .15)); const done = p > (k + 1) / 7;
    pill(x, y - 96, TIMES[k], done ? C.green : C.navy, s * .85); if (done) tick(x + 92, y - 96, .4); });
  card(540, 215, 'FIXED TIME SLOTS', 'every pickup on the clock', C.green, back(seg(t, .1, .4)));
  tracker('FIX', 2, 3, back(seg(t, 0, .3)));
});
CUE('05', [[0, 'pop'], [.1, 'pop'], [.4, 'tick', .5], [.7, 'tick', .5], [1.0, 'tick', .5], [1.4, 'engine', .5], [2.0, 'ding', .4], [2.6, 'ding', .4], [3.2, 'ding', .4], [3.8, 'ding', .4]]);

// 06 FIX 3/3 "Fix three: standard bins, so every load packs tight and the truck leaves full."
SCENE('06', 4.5, t => {
  bgInterior(t);
  const cargo = (x, label, std, fill, col) => {
    ctx.fillStyle = C.white; rr(x - 220, 520, 440, 560, 26); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.strokeRect(x - 190, 560, 380, 440);
    const n = Math.floor(fill * (std ? 20 : 11));
    for (let i = 0; i < n; i++) { if (std) { const c = i % 4, r = Math.floor(i / 4); ctx.fillStyle = [C.blue, C.teal][r % 2]; rr(x - 182 + c * 92, 1000 - 86 - r * 86, 88, 82, 10); ctx.fill(); }
      else { const w = 60 + rand(i) * 80, h = 50 + rand(i + 3) * 70; ctx.fillStyle = C.box; rr(x - 180 + rand(i + 9) * (360 - w), 1000 - h - Math.floor(i / 3) * 95, w, h, 6); ctx.fill(); } }
    txt(x, 1060, label, 34, col);
  };
  cargo(290, 'MIXED BOXES', false, ease(seg(t, .4, 1.6)), C.red);
  cargo(790, 'STANDARD BINS', true, ease(seg(t, 1.6, 3.2)), C.green);
  pidge(880, 520, 1.1, t, {facing: -1, peck: Math.max(0, Math.sin(t * 5)) * .5});
  pill(290, 470, '~60% FULL', C.red, back(seg(t, 1.6, 1.9))); pill(790, 470, 'PACKED FULL', C.green, back(seg(t, 3.2, 3.5)));
  card(540, 215, 'STANDARD BINS', 'packs tight, leaves full', C.blue, back(seg(t, .1, .4)));
  tracker('FIX', 3, 3, back(seg(t, 0, .3)));
});
CUE('06', [[0, 'pop'], [.1, 'pop'], [.6, 'thud', .3], [1.1, 'thud', .3], [1.6, 'pop'], [1.8, 'click', .3], [2.2, 'click', .3], [2.6, 'click', .3], [3.0, 'click', .3], [3.2, 'ding']]);

// 07 payoff "One loop, set times, a full truck. That's why one truck beats six."
SCENE('07', 5.0, t => {
  const N = 5.0;
  camera(1, 540, 960, 0, t, () => { mapBase(t); pathPx(LOOPP, 1, C.green, 12); const h = pathPx(LOOPP, seg(t, 0, 4.4), 'rgba(0,0,0,0)', 1); vehicleTop(h.x, h.y, h.ang, true, C.green); loadBar(h.x, h.y - 36, seg(t, 0, 4.4), .9); });
  ['ONE LOOP', 'SET TIMES', 'A FULL TRUCK'].forEach((w, k) => {
    const s = back(seg(t, .1 + k * .45, .4 + k * .45)) * (1 - seg(t, 2.8, 3.0));
    pill(560, 400 + k * 92, w, C.green, s); tick(400, 400 + k * 92, s * .55);
  });
  card(540, 215, '1 TRUCK > 6', 'fewer trips, fuller loads', C.green, back(seg(t, 1.9, 2.2)));
  qBubble(540, 800, 'ONE OR SIX?', back(seg(t, 3.1, 3.4)) * (1 - seg(t, 4.2, 4.4)) * .8);
  followCard(t, 3.0, 13);
  loopBack(t, N, F0);
});
CUE('07', [[.1, 'ding', .7], [.55, 'ding', .7], [1.0, 'ding', .7], [1.9, 'pop'], [2.0, 'chime'], [3.0, 'pop', .8], [3.1, 'boing', .4], [4.4, 'whoosh', .7]]);
