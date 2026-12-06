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
// EP015 - The boring metal box that made everything cheaper (containerisation: one standard box, standard corners, stacking)
// Side views at PPM 60: a 20-ft box is 6.1 x 2.6 m = 366 x 156 px; Lo 105 px. Payoff: Lo earns his 15th sticker.
const CB = {w: 366, h: 156};
function box(x, yb, col = C.orange, s = 1, label = '') {
  at(x, yb, s, () => { const w = CB.w, h = CB.h;
    ctx.fillStyle = col; rr(-w / 2, -h, w, h, 6); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.15)'; for (let k = -w / 2 + 14; k < w / 2 - 10; k += 16) ctx.fillRect(k, -h + 10, 6, h - 20);
    ctx.fillStyle = '#3d444a'; [[-w / 2, -h], [w / 2 - 22, -h], [-w / 2, -22], [w / 2 - 22, -22]].forEach(([a, b]) => { rr(a, b, 22, 22, 3); ctx.fill(); });
    if (label) txt(0, -h / 2 + 16, label, 44, C.white); });
}
function quay(t) {
  bgSide(t, {road: false, birds: true});
  ctx.fillStyle = C.waterDark; ctx.fillRect(-400, GROUND_Y - 6, 560, H); ctx.fillStyle = '#b9bec5'; ctx.fillRect(160, GROUND_Y - 6, W + 400, H); ctx.fillStyle = C.yellow; ctx.fillRect(160, GROUND_Y + 4, W + 400, 6);
}
function hullSide(x, top = GROUND_Y - 60) { ctx.fillStyle = C.navy; ctx.beginPath(); ctx.moveTo(x - 700, top); ctx.lineTo(x + 20, top); ctx.lineTo(x - 10, GROUND_Y + 120); ctx.lineTo(x - 700, GROUND_Y + 120); ctx.fill(); ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 700, GROUND_Y + 40, 720, 80); }
function craneArm(tx, hy) { ctx.fillStyle = C.orange; ctx.fillRect(820, 330, 22, GROUND_Y - 330); ctx.fillRect(960, 330, 22, GROUND_Y - 330); ctx.fillStyle = C.orangeDark; ctx.fillRect(-100, 320, 1150, 24);
  ctx.fillStyle = C.ink; rr(tx - 30, 344, 60, 24, 6); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx, 368); ctx.lineTo(tx, hy); ctx.stroke(); }
function truckSide(x, yb, s = 1) { at(x, yb, s, () => { ctx.fillStyle = '#2f3b48'; ctx.fillRect(-200, -40, 400, 16); ctx.fillStyle = C.red; rr(200, -120, 90, 96, 14); ctx.fill(); ctx.fillStyle = '#bfe3ff'; rr(240, -108, 40, 36, 6); ctx.fill();
  [-150, -100, 140, 250].forEach(wx => wheelM(wx, -16, 18, 0)); }); }
function trainSide(x, yb, s = 1) { at(x, yb, s, () => { ctx.fillStyle = '#5b636b'; ctx.fillRect(-200, -42, 400, 18); [-150, -110, 110, 150].forEach(wx => wheelM(wx, -14, 15, 0)); ctx.fillStyle = C.metalDark; ctx.fillRect(-260, -2, 520, 6); }); }
const F0 = () => { quay(0); box(540, 900, C.orange, 1.6, '20 FT'); card(540, 215, 'THIS BORING BOX', 'made almost everything cheaper', C.ink, 1); };

// 01 "This boring metal box made almost everything you own cheaper."
SCENE('01', 3.6, t => {
  camera(lerp(1, 1.05, seg(t, 0, 3.6)), 540, 960, 0, t, () => { quay(t); box(540, 900, C.orange, 1.6, '20 FT'); });
  ['SHOES', 'PHONES', 'KETTLES'].forEach((w, k) => { const s = back(seg(t, 1.0 + k * .35, 1.3 + k * .35)); pill(220 + k * 320, 1040, `${w} ↓`, C.green, s * .9); });
  card(540, 215, 'THIS BORING BOX', 'made almost everything cheaper', C.ink, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  speech(860, 560, '?', back(seg(t, 2.6, 2.9)), C.yellow);
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.3, 'thud', .5], [1.0, 'cash', .4], [1.35, 'cash', .4], [1.7, 'cash', .4], [2.6, 'boing', .6]]);

// 02 "Before it, cargo was loaded piece by piece: sacks, barrels, crates. Ships waited in port for days."
SCENE('02', 5.9, t => {
  PPM = 60;
  camera(1, 540, 960, 0, t, () => {
    quay(t); hullSide(420);
    for (let k = 0; k < 3; k++) { const q = ((t * .45 + k / 3) % 1), x = lerp(900, 380, q);
      loM(x, GROUND_Y - (x < 420 ? 60 : 0), {walk: t * 8 + k, facing: -1, mouth: 'flat'});
      const it = k % 3; at(x - 20, GROUND_Y - (x < 420 ? 60 : 0) - 130, 1, () => { if (it === 0) { ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 22, 0, 0, 7); ctx.fill(); }
        else if (it === 1) { ctx.fillStyle = C.wood; rr(-22, -28, 44, 56, 10); ctx.fill(); ctx.fillStyle = C.metalDark; ctx.fillRect(-22, -14, 44, 5); ctx.fillRect(-22, 10, 44, 5); }
        else { ctx.fillStyle = C.box; rr(-26, -24, 52, 48, 4); ctx.fill(); } }); }
    for (let k = 0; k < 12; k++) { const x = 620 + (k % 4) * 70, y = GROUND_Y - Math.floor(k / 4) * 50; if (k % 3 === 0) { ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.ellipse(x, y - 22, 30, 22, 0, 0, 7); ctx.fill(); } else { ctx.fillStyle = k % 3 === 1 ? C.wood : C.box; rr(x - 26, y - 48, 52, 48, 6); ctx.fill(); } }
  });
  ['SACKS', 'BARRELS', 'CRATES'].forEach((w, k) => pill(230 + k * 310, 470, w, C.wood, back(seg(t, .6 + k * .4, .9 + k * .4))));
  at(540, 700, back(seg(t, 2.8, 3.1)), () => { ctx.fillStyle = C.white; rr(-150, -100, 300, 200, 24); ctx.fill(); ctx.fillStyle = C.red; rr(-150, -100, 300, 56, 24); ctx.fill();
    txt(0, -60, 'IN PORT', 28, C.white); txt(0, 60, `DAY ${countTo(1, 6, seg(t, 3.0, 5.0))}`, 64, C.ink); });
  card(540, 215, 'PIECE BY PIECE', 'ships waited for days', C.red, back(seg(t, .1, .4)));
});
CUE('02', [[.1, 'pop'], [.6, 'pop', .6], [1.0, 'pop', .6], [1.4, 'pop', .6], [2.8, 'pop'], [3.2, 'tick', .5], [3.8, 'tick', .5], [4.4, 'tick', .5], [5.0, 'boing', .4]]);

// 03 FIX 1/3 "Fix one: one standard box. Same size everywhere, so a crane lifts it in minutes."
SCENE('03', 5.2, t => {
  const lift = ease(seg(t, 1.4, 3.2));
  const tx = lerp(860, 300, lift), hy = lerp(GROUND_Y - CB.h - 20, 600, Math.sin(lift * Math.PI) * .9) + lift * 0;
  const yb = lift < 1 ? hy + CB.h + 10 : GROUND_Y - 60;
  camera(1, 540, 960, 0, t, () => { quay(t); hullSide(500); craneArm(tx, yb - CB.h); box(tx, yb, C.blue, 1, '20 FT'); });
  at(860, 640, back(seg(t, 1.2, 1.5)), () => { circle(0, 0, 80, C.white); ctx.strokeStyle = C.green; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 60, -Math.PI / 2, -Math.PI / 2 + 6.28 * lift); ctx.stroke(); txt(0, 14, 'MINS', 30, C.ink); });
  card(540, 215, 'ONE STANDARD BOX', 'same size everywhere', C.green, back(seg(t, .1, .4)));
  pill(540, 470, 'LIFTED IN MINUTES', C.green, back(seg(t, 3.3, 3.6)));
  tracker('FIX', 1, 3, back(seg(t, 0, .3)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [1.2, 'pop', .6], [1.4, 'hiss', .5], [3.2, 'thud', .8], [3.3, 'ding']]);

// 04 "But a box only helps if ships, trucks and trains can all carry it."
SCENE('04', 4.8, t => {
  camera(1, 540, 960, 0, t, () => { quay(t); box(540, 620 + Math.sin(t * 3) * 10, C.orange, .9);
    hullSide(280, GROUND_Y - 40); truckSide(560, GROUND_Y, .8); trainSide(880, GROUND_Y, .7); });
  [['SHIP', 160], ['TRUCK', 540], ['TRAIN', 900]].forEach(([w, x], k) => { pill(x, 1000, w, C.navy, back(seg(t, .6 + k * .4, .9 + k * .4))); speech(x, 900, '?', back(seg(t, .8 + k * .4, 1.1 + k * .4)) * .7, C.yellow); });
  card(540, 215, 'WILL IT FIT?', 'ships · trucks · trains', C.orangeDark, back(seg(t, .1, .4)));
});
CUE('04', [[.1, 'pop'], [.6, 'pop'], [1.0, 'pop'], [1.4, 'pop'], [.8, 'boing', .3], [1.2, 'boing', .3], [1.6, 'boing', .3]]);

// 05 FIX 2/3 "Fix two: standard corners. The same corner fittings lock onto ships, trucks and trains."
SCENE('05', 4.9, t => {
  if (t < 2.2) {
    bgInterior(t);
    const turn = ease(seg(t, .9, 1.6)) * Math.PI / 2;
    at(540, 760, 3.2, () => { ctx.fillStyle = '#3d444a'; rr(-60, -60, 120, 120, 10); ctx.fill(); ctx.fillStyle = '#1e2329'; ctx.beginPath(); ctx.ellipse(0, -10, 30, 16, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.rotate(turn); ctx.fillStyle = C.yellow; rr(-26, -8, 52, 16, 6); ctx.fill(); ctx.restore(); });
    pill(540, 1080, 'TWISTLOCK', C.yellow === 0 ? C.ink : C.orangeDark, back(seg(t, 1.0, 1.3)));
  } else {
    camera(1, 540, 960, 0, t, () => { quay(t); hullSide(280, GROUND_Y - 40); truckSide(560, GROUND_Y, .8); trainSide(880, GROUND_Y, .7);
      [[200, GROUND_Y - 40, C.blue], [560, GROUND_Y - 36, C.orange], [880, GROUND_Y - 32, C.green]].forEach(([x, y, c], k) => { const q = easeIn(seg(t, 2.4 + k * .35, 2.8 + k * .35)); if (q > 0) box(x, lerp(500, y, q), c, .8); }); });
    [160, 540, 900].forEach((x, k) => tick(x, 900, back(seg(t, 2.8 + k * .35, 3.1 + k * .35)) * .7));
  }
  card(540, 215, 'STANDARD CORNERS', 'lock onto anything', C.green, back(seg(t, .1, .4)));
  tracker('FIX', 2, 3, back(seg(t, 0, .3)));
});
CUE('05', [[0, 'pop'], [.1, 'pop'], [.9, 'click', .8], [1.0, 'pop'], [2.2, 'whoosh', .5], [2.8, 'thud', .6], [3.15, 'thud', .6], [3.5, 'thud', .6]]);

// 06 FIX 3/3 "Fix three: stack them high. Identical boxes stack safely, so one ship carries thousands."
SCENE('06', 4.9, t => {
  const n = Math.floor(ease(seg(t, .4, 3.0)) * 36);
  const pal = [C.orange, C.blue, C.green, C.red, C.purple, C.teal];
  camera(lerp(1, .9, ease(seg(t, 2.6, 4.0))), 540, 900, 0, t, () => { quay(t); hullSide(980, GROUND_Y - 40);
    for (let i = 0; i < n; i++) { const c = i % 6, r = Math.floor(i / 6); box(330 + c * 122, GROUND_Y - 40 - r * 52, pal[(i + r) % 6], .33); }
    if (n >= 36) pidge(330 + 5 * 122, GROUND_Y - 40 - 6 * 52, 1.1, t, {facing: -1}); });
  pill(540, 470, n >= 36 ? 'THOUSANDS PER SHIP' : `${n} BOXES`, n >= 36 ? C.green : C.navy, back(seg(t, .5, .8)));
  card(540, 215, 'STACK THEM HIGH', 'identical boxes stack safely', C.blue, back(seg(t, .1, .4)));
  tracker('FIX', 3, 3, back(seg(t, 0, .3)));
});
CUE('06', [[0, 'pop'], [.1, 'pop'], [.5, 'thud', .3], [1.0, 'thud', .3], [1.5, 'thud', .3], [2.0, 'thud', .3], [2.5, 'thud', .3], [3.0, 'ding']]);

// 07 payoff "Same size, same corners, stacked high. That's how a boring metal box made everything cheaper."   (Lo's 15th sticker)
SCENE('07', 5.8, t => {
  const N = 5.8; PPM = 120;
  const st = t > 2.6 ? 15 : 14;
  camera(1, 540, 960, 0, t, () => { quay(t); box(250, GROUND_Y - 6, C.orange, .55, '20 FT'); vanM(600, GROUND_Y, {stickers: st}); loM(960, GROUND_Y, {facing: -1, mouth: 'grin', armR: t > 2.6 ? 2.6 : .3}); stars(600 + m(1.15), GROUND_Y - m(1.0), t, 2.6, 70); });
  ['SAME SIZE', 'SAME CORNERS', 'STACKED HIGH'].forEach((w, k) => {
    const s = back(seg(t, .2 + k * .55, .5 + k * .55)) * (1 - seg(t, 3.3, 3.5));
    pill(560, 420 + k * 92, w, C.green, s); tick(360, 420 + k * 92, s * .55);
  });
  card(540, 215, 'BORING BOX, BIG DEAL', 'it made your stuff cheaper', C.green, back(seg(t, 2.3, 2.6)));
  pill(640, 760, '15 STICKERS!', C.orangeDark, back(seg(t, 2.7, 3.0)) * (1 - seg(t, 3.4, 3.6)));
  qBubble(860, 640, 'WHAT NEXT?', back(seg(t, 3.7, 4.0)) * (1 - seg(t, 4.9, 5.1)) * .8);
  followCard(t, 3.5, 15);
  loopBack(t, N, F0);
});
CUE('07', [[.2, 'ding', .7], [.75, 'ding', .7], [1.3, 'ding', .7], [2.3, 'pop'], [2.6, 'chime'], [2.7, 'pop', .7], [3.5, 'pop', .8], [3.7, 'boing', .4], [5.2, 'whoosh', .7]]);
