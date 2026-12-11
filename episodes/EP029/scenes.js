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
// EP029 - Your TV probably rode on this: the wooden pallet (stack it, one standard size, rent/collect/repair)
// Bright warehouse, side view. Lo stage 3 (the fixer): drives the forklift and lifts the whole pile ("ONE LIFT!", shot 03). Pidge on the empty-pallet pile (shot 05).
const WOOD = '#c99a62', WOOD_D = '#a8754a', WOOD_L = '#dcb47e';
// wooden pallet, side view in metres: centre-bottom at (x px, gy px), 1.22 m wide, 0.144 m tall. o.broken shows a cracked top board, o.fix 0..1 swaps it for a new one
function palletM(x, gy, o = {}) {
  const {broken = 0, fix = 0} = o;
  metres(x, gy, () => {
    ctx.fillStyle = WOOD_D; ctx.fillRect(-.61, -.022, 1.22, .022);                       // bottom board
    [-.56, -.05, .46].forEach(b => { ctx.fillStyle = WOOD; ctx.fillRect(b, -.122, .1, .1); ctx.fillStyle = WOOD_D; ctx.fillRect(b, -.122, .1, .012); });
    ctx.fillStyle = WOOD; ctx.fillRect(-.61, -.144, 1.22, .024);                          // top deck
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-.61, -.124, 1.22, .006);
    if (broken > 0 && fix < 1) withAlpha(broken * (1 - fix), () => { ctx.strokeStyle = C.red; ctx.lineWidth = .03; ctx.beginPath();
      ctx.moveTo(.05, -.15); ctx.lineTo(.1, -.12); ctx.lineTo(.14, -.15); ctx.lineTo(.19, -.12); ctx.stroke(); });
    if (fix > 0) { ctx.fillStyle = WOOD_L; ctx.fillRect(-.61, -.144 - (1 - fix) * .6, 1.22, .024); }
  });
}
// goods stacked on a pallet (metres; gy = pallet top in px): a TV box, cereal boxes, gifts. glow pulses the top gift
function goodsM(x, gy, o = {}) {
  const {glow = 0} = o;
  metres(x, gy, () => {
    ctx.fillStyle = C.box; rr(-.58, -.66, 1.16, .66, .03); ctx.fill(); ctx.fillStyle = C.boxDark; ctx.fillRect(-.58, -.66, 1.16, .07);
    ctx.fillStyle = C.ink; rr(-.32, -.5, .46, .3, .03); ctx.fill(); ctx.fillStyle = '#7fc8f8'; rr(-.29, -.47, .4, .24, .02); ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = `900 .2px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('TV', .36, -.26);
    [[C.yellow, C.red], [C.red, C.yellow], [C.blue, C.white], [C.green, C.yellow]].forEach(([a, b], k) => {
      ctx.fillStyle = a; rr(-.56 + k * .285, -1.08, .26, .41, .02); ctx.fill(); circle(-.43 + k * .285, -.88, .07, b); });
    const gs = 1 + glow * .08;
    at(-.15, -1.08, gs, () => { ctx.fillStyle = C.red; rr(-.25, -.36, .5, .36, .03); ctx.fill(); ctx.fillStyle = C.yellow; ctx.fillRect(-.03, -.36, .06, .36); ctx.fillRect(-.25, -.2, .5, .05);
      ctx.beginPath(); ctx.ellipse(-.07, -.4, .08, .05, -.5, 0, 7); ctx.ellipse(.07, -.4, .08, .05, .5, 0, 7); ctx.fill(); });
    ctx.fillStyle = C.teal; rr(.18, -1.36, .38, .28, .03); ctx.fill(); ctx.fillStyle = C.white; ctx.fillRect(.35, -1.36, .05, .28);
  });
}
// forklift, side view in metres, facing right. x = mast (px), forks reach ~1.25 m ahead. lift = fork height in m. o.lo seats Lo
function forkliftM(x, gy, o = {}) {
  const {lift = 0, spin = 0, lo: withLo = true, pose = {}} = o;
  metres(x, gy, () => {
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(-.6, 0, 1.7, .12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.metalDark; ctx.fillRect(.05, -2.25 - Math.max(0, lift - 1.2), .1, 2.25 + Math.max(0, lift - 1.2)); ctx.fillRect(.2, -2.25 - Math.max(0, lift - 1.2), .06, 2.25 + Math.max(0, lift - 1.2));
    ctx.fillStyle = '#3d444a'; ctx.fillRect(.22, -.62 - lift, .1, .6);                   // carriage
    ctx.fillRect(.22, -.08 - lift, 1.25, .05);                                            // forks
    ctx.strokeStyle = '#3d444a'; ctx.lineWidth = .06; ctx.beginPath(); ctx.moveTo(-1.3, -1.0); ctx.lineTo(-1.3, -2.1); ctx.lineTo(-.25, -2.1); ctx.lineTo(-.1, -1.0); ctx.stroke();
  });
  if (withLo) lo(x - m(.78), gy - m(.42), 1.45 * PPM / LO_PX, Object.assign({armR: 1.2, mouth: 'grin'}, pose));
  metres(x, gy, () => {
    ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.roundRect(-2.0, -1.05, 2.0, .78, [.25, .08, .05, .05]); ctx.fill();
    ctx.fillStyle = '#d9a52f'; rr(-2.05, -1.0, .45, .78, .12); ctx.fill();                // counterweight
    ctx.fillStyle = '#2f3b48'; ctx.fillRect(-2.0, -.36, 2.0, .1);
    ctx.fillStyle = C.ink; ctx.fillRect(-.95, -1.12, .5, .1);                              // seat back edge
    wheelM(-1.55, -.3, .3, spin); wheelM(-.35, -.36, .36, spin);
  });
}
function loadedPallet(x, gy, glow = 0) { palletM(x, gy); goodsM(x, gy - m(.144), {glow}); }
function clockHud(x, y, s, t) { if (s <= 0) return; at(x, y, s, () => { circle(0, 0, 80, C.white); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(t * 9) * 56, -Math.cos(t * 9) * 56); ctx.stroke();
  ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(t * .9) * 36, -Math.cos(t * .9) * 36); ctx.stroke(); circle(0, 0, 9, C.red); }); }
// pallet seen from above (px), for the trailer plan
function palletTop(x, y, w, h, s = 1) { if (s <= 0) return; at(x, y, s, () => { ctx.fillStyle = WOOD_D; rr(-w / 2, -h / 2, w, h, 3); ctx.fill();
  ctx.fillStyle = WOOD; for (let k = 0; k < 5; k++) ctx.fillRect(-w / 2 + 2, -h / 2 + 2 + k * (h - 4) / 5, w - 4, (h - 4) / 5 - 3); }); }
// frame-1 composition (also the loop target)
function heroWorld(t, glow = 0, hl = 0) { PPM = 110; bgInterior(t); rackM(150, GROUND_Y, 2.6, .8, 3); rackM(1060, GROUND_Y, 2.6, .8, 9);
  PPM = 300; const px = 380 + m(.85), py = GROUND_Y - m(.35 + .03);
  forkliftM(380, GROUND_Y, {lift: .35});
  if (hl > 0) withAlpha(hl * (.55 + .25 * Math.sin(t * 10)), () => { ctx.fillStyle = C.yellow; rr(px - m(.68), py - m(.2), m(1.36), m(.26), 14); ctx.fill(); });
  loadedPallet(px, py, glow); }
const F0 = () => { heroWorld(0); card(540, 215, 'THIS PLANK?!', 'carried your TV', C.red, 1); };

// 01 "Your TV, your cereal, your gifts... they probably rode on this: a wooden pallet!"
SCENE('01', 4.6, t => {
  camera(lerp(1, 1.05, seg(t, 0, 4.6)), 540, 960, 0, t, () => heroWorld(t, 0, seg(t, 3.0, 3.3)));
  card(540, 215, 'THIS PLANK?!', 'carried your TV', C.red, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  pill(900, 1215, 'PALLET!', C.navy, back(seg(t, 3.0, 3.3)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.4, 'engine', .35], [3.0, 'pop'], [3.1, 'thud', .5]]);

// 02 "Lo's dock: buried in loose boxes. One by one? All night!"
SCENE('02', 3.6, t => {
  PPM = 150;
  const walk = seg(t, .3, 3.4);
  camera(1, 540, 960, 0, t, () => { bgInterior(t); loadingDoorM(900, GROUND_Y, 1);
    for (let k = 0; k < 34; k++) { const row = Math.floor(k / 8), col = k % 8; if (col > 7 - row) continue;
      parcelM(130 + col * 70 + row * 35, GROUND_Y - row * 52, .45, (rand(k) - .5) * .25); }
    loM(lerp(640, 820, walk), GROUND_Y + 10, {walk: t * 12, carry: true, mouth: 'o'});
    sweat(lerp(640, 820, walk) + 40, GROUND_Y - 330, t); });
  card(540, 215, 'ONE BY ONE?', 'all night!', C.red, back(seg(t, .1, .4)));
  clockHud(860, 520, back(seg(t, 1.6, 1.9)) * .9, t);
  cross(960, 430, back(seg(t, 2.6, 2.9)));
});
CUE('02', [[.1, 'pop'], [.3, 'tick', .4], [1.0, 'tick', .4], [1.6, 'pop'], [1.7, 'tick', .4], [2.6, 'thud', .6]]);

// 03 FIX 1/3 "Fix one: stack them on a pallet. A forklift lifts the whole pile at once!"
SCENE('03', 4.8, t => {
  PPM = 190;
  const drive = ease(seg(t, .3, 1.8)), lift = ease(seg(t, 2.2, 3.2)) * .9;
  const fx = lerp(-200, 330, drive);
  camera(1, 540, 960, shakeAt(t, 1.8, .25, 8), t, () => { bgInterior(t);
    loadedPallet(330 + m(.85), GROUND_Y - m(lift));
    forkliftM(fx, GROUND_Y, {lift, spin: drive < 1 ? t * 9 : 0, pose: lift > .1 ? {armR: 2.4, mouth: 'grin'} : {}}); });
  card(540, 215, 'USE A PALLET', 'one lift, whole pile', C.green, back(seg(t, .1, .4)));
  tracker('FIX', 1, 3, back(seg(t, 0, .3)));
  speech(330, 560, 'ONE LIFT!', back(seg(t, 3.0, 3.3)) * (1 - seg(t, 4.3, 4.5)), C.yellow);
  tick(880, 470, back(seg(t, 3.4, 3.7)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [.3, 'engine', .5], [1.8, 'thud', .5], [2.2, 'hiss', .5], [3.0, 'pop'], [3.4, 'ding', .7]]);

// 04 FIX 2/3 "Fix two: one standard size, so a big trailer packs twenty-six or more!"
SCENE('04', 4.6, t => {
  PPM = 50;
  camera(1, 540, 960, 0, t, () => { ctx.fillStyle = C.asphalt; ctx.fillRect(-400, -400, W + 800, H + 800);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let y = 0; y < H; y += 120) { ctx.fillRect(150, y, 10, 60); ctx.fillRect(920, y, 10, 60); }
    const tx = 540, top = 430, L = m(16.15), Wd = m(2.5);
    ctx.fillStyle = C.red; rr(tx - Wd / 2 - 6, top - 150, Wd + 12, 120, 22); ctx.fill();            // cab
    ctx.fillStyle = '#bfe3ff'; rr(tx - Wd / 2 + 10, top - 135, Wd - 20, 34, 8); ctx.fill();
    ctx.fillStyle = C.white; rr(tx - Wd / 2 - 8, top - 8, Wd + 16, L + 16, 10); ctx.fill();
    ctx.fillStyle = '#e7e1d4'; ctx.fillRect(tx - Wd / 2, top, Wd, L);
    for (let k = 0; k < 26; k++) { const r = Math.floor(k / 2), c = k % 2, t0 = .5 + k * .09;
      palletTop(tx - Wd / 4 + c * Wd / 2, top + m(1.22) * (r + .5) + 2, m(1.02) * .96, m(1.22) * .94, back(seg(t, t0, t0 + .2))); } });
  card(540, 215, 'ONE SIZE', 'so they pack tight', C.blue, back(seg(t, .1, .4)));
  tracker('FIX', 2, 3, back(seg(t, 0, .3)));
  ctx.fillStyle = 'rgba(255,255,255,.96)'; withAlpha(seg(t, .4, .7), () => { rr(735, 640, 300, 200, 36); ctx.fill(); });
  withAlpha(seg(t, .4, .7), () => txt(885, 790, `${countTo(0, 26, seg(t, .5, 2.95))}`, 130, C.ink));
  pill(885, 900, 'OR MORE!', C.green, back(seg(t, 3.1, 3.4)));
  withAlpha(seg(t, .4, .7), () => { at(190, 760, 1, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(-145, -140, 290, 280, 36); ctx.fill(); });
    palletTop(190, 740, 120, 140, 1); });
  pill(190, 960, 'SAME SIZE', C.navy, back(seg(t, .8, 1.1)));
});
CUE('04', [[0, 'pop'], [.1, 'pop'], [.5, 'tick', .35], [1.1, 'tick', .35], [1.7, 'tick', .35], [2.3, 'tick', .35], [2.95, 'ding', .7], [3.1, 'pop']]);

// 05 "But where do all the empties go?"
SCENE('05', 2.8, t => {
  PPM = 170;
  camera(lerp(1, 1.06, seg(t, 0, 2.8)), 540, 960, 0, t, () => { bgInterior(t);
    for (let k = 0; k < 10; k++) palletM(250 + (k % 2) * 8, GROUND_Y - k * m(.144), {});
    for (let k = 0; k < 7; k++) palletM(860 - (k % 2) * 8, GROUND_Y - k * m(.144), {});
    pidge(300, GROUND_Y - 10 * m(.144), 1.1, t, {facing: 1, peck: Math.max(0, Math.sin(t * 4)) * .4});
    loM(560, GROUND_Y + 10, {scratch: t, mouth: 'flat', facing: -1}); });
  card(540, 215, 'THE EMPTIES?', 'where do they go', C.orange, back(seg(t, .1, .4)));
});
CUE('05', [[.1, 'pop'], [.6, 'boing', .4]]);

// 06 FIX 3/3 "Fix three: rent them! Empties get collected, repaired, and sent back out."
SCENE('06', 4.6, t => {
  PPM = 230;
  camera(1, 540, 960, 0, t, () => { bgInterior(t); });
  const cx = 540, cy = 800, R = 300, pts = []; for (let k = 0; k <= 48; k++) { const a = -Math.PI / 2 + k / 48 * Math.PI * 2; pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R * .95]); }
  const p = seg(t, .5, 3.9);
  ctx.strokeStyle = 'rgba(34,49,63,.15)'; ctx.lineWidth = 16; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  const head = pathPx(pts, p, C.green, 16);
  palletTop(head.x, head.y, 54, 64, p > 0 && p < 1 ? 1 : 0);
  pill(cx + R * .72, cy - R * .72, 'COLLECT', C.blue, back(seg(t, .9, 1.2)));
  pill(cx, cy + R * .95 + 10, 'REPAIR', C.orange, back(seg(t, 1.9, 2.2)));
  pill(cx - R * .72, cy - R * .72, 'BACK OUT', C.green, back(seg(t, 2.9, 3.2)));
  PPM = 400; palletM(cx, cy + 40, {broken: seg(t, .3, .6), fix: easeOut(seg(t, 2.0, 2.5))});
  if (t > 2.0 && t < 2.6) stars(cx, cy - 20, t, 2.0, 110);
  card(540, 215, 'RENT THEM', 'collect, repair, reuse', C.purple, back(seg(t, .1, .4)));
  tracker('FIX', 3, 3, back(seg(t, 0, .3)));
});
CUE('06', [[0, 'pop'], [.1, 'pop'], [.5, 'whoosh', .5], [.9, 'pop'], [1.9, 'pop'], [2.1, 'thud', .6], [2.9, 'pop'], [3.9, 'ding', .7]]);

// 07 payoff "About three billion pallets in the United States... quietly carrying your next gift!"
SCENE('07', 4.4, t => {
  const N = 4.4;
  camera(lerp(1, 1.04, seg(t, 0, 3)), 540, 960, 0, t, () => heroWorld(t, Math.max(0, Math.sin(seg(t, 2.0, 3.2) * Math.PI * 3)) * seg(t, 2.0, 2.2)));
  const s = back(seg(t, .1, .4)) * (1 - seg(t, 2.6, 2.9));
  at(540, 300, s, () => { ctx.fillStyle = 'rgba(255,255,255,.96)'; rr(-330, -120, 660, 260, 40); ctx.fill();
    txt(0, 20, '3 BILLION', 104, C.ink); txt(0, 90, 'PALLETS IN THE U.S.', 38, C.muted); });
  qBubble(540, 560, 'WOOD OR PLASTIC?', back(seg(t, 1.8, 2.1)) * (1 - seg(t, 3.2, 3.4)) * .7);
  followCard(t, 2.4, 29);
  loopBack(t, N, F0);
});
CUE('07', [[.1, 'chime', .6], [.3, 'tick', .4], [.7, 'tick', .4], [1.2, 'ding', .6], [1.8, 'pop'], [2.0, 'boing', .4], [2.4, 'pop', .8], [3.9, 'whoosh', .7]]);
