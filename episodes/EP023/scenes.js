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
// EP023 - This Christmas tree was cut a month ago. Why isn't it dead? (baling, cold chain, fresh cut)
// Side view, no top-down map. Lo stage 3 (the fixer): catches a fresh bale one-handed, "TIGHT!" bubble. Pidge on the fridge truck roof (shot 05).
function mix(a, b, p) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p)))).join(',')})`; }
function starShape(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let j = 0; j < 10; j++) { const rr2 = j % 2 ? r * .45 : r, a = j / 10 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.fill(); }
// conifer in metres, base at (x, gy). o.dry 0..1 browns it, o.bale 0..1 squeezes it into a netted bundle, o.lights 0..1, o.rot tips it over
function xtree(x, gy, h = 2.2, o = {}) {
  const {dry = 0, bale = 0, lights = 0, rot = 0, stand = false} = o;
  metres(x, gy, () => {
    ctx.rotate(rot);
    const g1 = mix('#2f8f4e', '#b58d42', dry), g2 = mix('#3fae5f', '#cfa653', dry), wf = lerp(1, .3, bale);
    ctx.fillStyle = '#7a5a3c'; ctx.fillRect(-.07, -h * .16, .14, h * .16);
    for (let k = 0; k < 4; k++) { const y0 = -h * .12 - k * h * .21, w = h * .42 * (1 - k * .2) * wf;
      ctx.fillStyle = k % 2 ? g2 : g1; ctx.beginPath(); ctx.moveTo(-w, y0); ctx.lineTo(w, y0); ctx.lineTo(0, y0 - h * .34); ctx.closePath(); ctx.fill(); }
    if (bale > .05) withAlpha(bale, () => { ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = h * .012;
      for (let k = 0; k < 10; k++) { const y = -h * .14 - k * h * .09, w = h * .4 * wf * (1 - k / 11);
        ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y - h * .05); ctx.moveTo(-w, y - h * .05); ctx.lineTo(w, y); ctx.stroke(); } });
    if (lights > 0) withAlpha(lights, () => { for (let k = 0; k < 14; k++) { const f = .2 + rand(k) * .72, ww = h * .4 * wf * Math.max(.15, 1 - (f - .12) / .97);
      circle((rand(k + 5) * 2 - 1) * ww * .75, -f * h, h * .022, [C.yellow, C.red, C.blue, C.pink][k % 4]); }
      starShape(0, -h * 1.1, h * .07, C.yellow); });
    if (stand) { ctx.fillStyle = C.red; rr(-.26, -.16, .52, .18, .05); ctx.fill(); }
  });
}
// tree lying on its side (bundle), px centre-left base at (x, y), metres length L
function lyingBale(x, y, L = 2, dry = 0) { xtree(x, y - m(L * .13), L, {bale: 1, dry, rot: -Math.PI / 2}); }
function snowflake(x, y, r, col = C.blue, w = 6) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    const bx = x + Math.cos(a) * r * .6, by = y + Math.sin(a) * r * .6; ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + .7) * r * .3, by + Math.sin(a + .7) * r * .3);
    ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - .7) * r * .3, by + Math.sin(a - .7) * r * .3); } ctx.stroke(); }
function sun(x, y, t) { ctx.strokeStyle = '#f7b733'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + t * .6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 92, y + Math.sin(a) * 92); ctx.lineTo(x + Math.cos(a) * 124, y + Math.sin(a) * 124); ctx.stroke(); }
  circle(x, y, 76, '#f7c843'); }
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
// cosy living room (px)
function roomBg(t) {
  ctx.fillStyle = '#f6ead8'; ctx.fillRect(-400, -400, W + 800, GROUND_Y + 400);
  ctx.fillStyle = '#efdcc4'; for (let x = -400; x < W + 400; x += 70) ctx.fillRect(x, 0, 22, GROUND_Y);
  ctx.fillStyle = '#c8a27a'; ctx.fillRect(-400, GROUND_Y, W + 800, H);
  ctx.fillStyle = 'rgba(0,0,0,.06)'; for (let x = -400; x < W + 400; x += 120) ctx.fillRect(x, GROUND_Y, 5, H);
  ctx.fillStyle = '#fffaf2'; ctx.fillRect(-400, GROUND_Y - 30, W + 800, 30);
  // window with falling snow
  ctx.fillStyle = '#fffaf2'; rr(50, 420, 230, 330, 14); ctx.fill(); ctx.fillStyle = '#2b3a67'; rr(66, 436, 198, 298, 8); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(66, 436, 198, 298); ctx.clip();
  for (let k = 0; k < 16; k++) circle(66 + rand(k) * 198, 436 + ((rand(k + 3) * 298 + t * 60 * (.6 + rand(k + 8))) % 298), 4 + rand(k) * 3, '#ffffff'); ctx.restore();
  ctx.fillStyle = '#fffaf2'; ctx.fillRect(162, 436, 8, 298); ctx.fillRect(66, 580, 198, 8);
}
function calendar(x, y, flip) {
  ctx.fillStyle = 'rgba(0,0,0,.1)'; rr(x - 72, y - 76, 150, 170, 12); ctx.fill();
  ctx.fillStyle = C.white; rr(x - 76, y - 82, 150, 170, 12); ctx.fill();
  ctx.fillStyle = C.red; rr(x - 76, y - 82, 150, 48, [12, 12, 0, 0]); ctx.fill();
  txt(x - 1, y - 45, flip > .5 ? 'DEC' : 'NOV', 34, C.white);
  ctx.fillStyle = 'rgba(34,49,63,.25)'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) ctx.fillRect(x - 60 + c * 25, y - 18 + r * 24, 16, 12);
}
function cutTag(x, y, t, s = 1) {
  if (s <= 0) return;
  at(x, y, s, () => { ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 0); ctx.stroke();
    ctx.rotate(Math.sin(t * 2.2) * .08);
    ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(90, 10); ctx.lineTo(90, 86); ctx.lineTo(-90, 86); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.strokeRect(-82, 18, 164, 60); txt(0, 61, 'CUT: NOV', 34, C.red); });
}
// frame-1 composition (also the loop target)
function room01(t, flip, cam = 1) {
  PPM = 300;
  camera(cam, 540, 900, 0, t, () => { roomBg(t); calendar(915, 500, flip); xtree(540, 1215, 2.2, {lights: 1, stand: true}); cutTag(745, 905, t); });
}
const F0 = () => { room01(0, 1); card(540, 215, 'STILL GREEN?', 'cut a month ago', C.green, 1); };

// 01 "This Christmas tree was cut a month ago. So why isn't it dead?"
SCENE('01', 3.8, t => {
  room01(t, seg(t, .7, 1.1), lerp(1, 1.05, seg(t, 0, 3.8)));
  card(540, 215, 'STILL GREEN?', 'cut a month ago', C.green, 1 + .06 * Math.sin(seg(t, 0, .5) * Math.PI));
  pill(250, 860, 'A MONTH OLD', C.red, back(seg(t, 1.2, 1.5)));
  qBubble(860, 780, '?!', back(seg(t, 2.5, 2.8)));
});
CUE('01', [[0, 'whoosh', .9], [.1, 'pop'], [.7, 'click', .6], [1.2, 'pop'], [2.5, 'boing', .6]]);

// 02 "Most trees are cut in early November, then wait for a truck."
SCENE('02', 4.4, t => {
  PPM = 110;
  camera(1, 540, 960, 0, t, () => { bgSide(t);
    [120, 290, 460, 630].forEach((x, k) => { const f = easeIn(seg(t, .5 + k * .35, .9 + k * .35)); xtree(x, GROUND_Y - f * m(.75), 2.4, {rot: f * 1.45}); });
    // waiting stack by the farm shed
    ctx.fillStyle = '#b5764a'; rr(770, 820, 300, 430, 10); ctx.fill(); ctx.fillStyle = '#8c5636'; ctx.beginPath(); ctx.moveTo(750, 830); ctx.lineTo(920, 720); ctx.lineTo(1090, 830); ctx.fill();
    for (let k = 0; k < 6; k++) { const s = seg(t, 2.0 + k * .12, 2.2 + k * .12); if (s > 0) withAlpha(s, () => lyingBale(1050, GROUND_Y - 6 - (k % 3) * 40 - Math.floor(k / 3) * 0, 2.2)); } });
  // waiting clock
  at(880, 560, back(seg(t, 2.6, 2.9)), () => { circle(0, 0, 54, C.white); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; const a = t * 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke(); });
  card(540, 215, 'EARLY NOVEMBER', 'cut, then wait', C.red, back(seg(t, .1, .4)));
  pill(540, 430, 'WAITING FOR A TRUCK', C.orange, back(seg(t, 2.9, 3.2)));
});
CUE('02', [[.1, 'pop'], [.6, 'crack', .5], [.95, 'crack', .5], [1.3, 'crack', .5], [1.65, 'crack', .5], [2.0, 'thud', .4], [2.6, 'tick', .5], [2.9, 'pop'], [3.3, 'tick', .5]]);

// 03 FIX 1/3 "Fix one: bale it. Tight bundles mean one trailer holds up to eight hundred."
SCENE('03', 5.0, t => {
  if (t < 2.6) {
    PPM = 110; const p = ease(seg(t, .3, 1.5)), x = lerp(130, 760, p), b = seg(x, 380, 560);
    camera(1, 540, 960, 0, t, () => { bgSide(t);
      // baler: a funnel the tree is pulled through
      ctx.fillStyle = C.metalDark; ctx.beginPath(); ctx.moveTo(360, 760); ctx.lineTo(560, 900); ctx.lineTo(560, 1120); ctx.lineTo(360, 1250); ctx.fill();
      ctx.fillStyle = C.yellow; rr(350, 740, 40, 520, 12); ctx.fill(); ctx.fillStyle = C.metal; rr(548, 880, 26, 260, 10); ctx.fill();
      ctx.fillStyle = '#4a525a'; ctx.fillRect(360, GROUND_Y - 8, 220, 8);
      if (t < 1.6) xtree(x, GROUND_Y - (b > 0 && b < 1 ? 120 : 0) * 0, 2.4, {bale: b, rot: -Math.PI / 2 * 0});
      // Lo catches the finished bale
      const held = t >= 1.6;
      loM(880, GROUND_Y, {facing: -1, mouth: held ? 'grin' : 'smile', armR: held ? 2.5 : .3});
      if (held) at(0, 0, 1, () => xtree(800, GROUND_Y - m(.9), 2.4, {bale: 1, rot: -.25}));
    });
    qBubble(880, 700, 'TIGHT!', back(seg(t, 1.7, 2.0)) * (1 - seg(t, 2.4, 2.6)));
    pill(460, 520, 'NETTED TIGHT', C.green, back(seg(t, 1.0, 1.3)));
  } else {
    PPM = 60;
    camera(1, 540, 960, 0, t, () => { bgSide(t); truckM(870, GROUND_Y, {fill: ease(seg(t, 2.8, 4.3))}); });
    pill(540, 560, 'UP TO 800 PER TRAILER', C.green, back(seg(t, 4.2, 4.5)));
  }
  card(540, 215, 'BALE IT', 'tight bundles', C.green, back(seg(t, .1, .4)));
  tracker('FIX', 1, 3, back(seg(t, 0, .3)));
});
CUE('03', [[0, 'pop'], [.1, 'pop'], [.4, 'hiss', .5], [1.0, 'pop'], [1.6, 'thud', .4], [1.7, 'boing', .4], [2.6, 'whoosh', .7], [2.9, 'click', .3], [3.3, 'click', .3], [3.7, 'click', .3], [4.1, 'click', .3], [4.2, 'chime', .7]]);

// 04 "But a long, warm ride dries the needles."
SCENE('04', 3.4, t => {
  PPM = 60; const d = seg(t, .5, 2.6);
  camera(1, 540, 960, 0, t, () => { bgSide(t); sun(900, 430, t); truckM(860 + Math.sin(t * 40) * 1.5, GROUND_Y, {spin: t * 8}); exhaust(880 - m(13.6), GROUND_Y - 60, t); });
  // zoom bubble: the tree inside, drying
  at(540, 800, back(seg(t, .2, .5)), () => { circle(0, 0, 250, C.white); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 250, 0, 7); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 240, 0, 7); ctx.clip(); PPM = 170; xtree(0, 200, 2.2, {dry: d});
    for (let k = 0; k < 14; k++) { const p = (t * .7 + rand(k)) % 1; if (d > .2) circle(-120 + rand(k + 2) * 240, -150 + p * 330, 6, mix('#3fae5f', '#b58d42', d)); }
    wavyLines(-150, -40, t, '#f28a2e'); wavyLines(150, -60, t + .3, '#f28a2e'); ctx.restore(); });
  card(540, 215, 'WARM RIDE', 'needles dry out', C.red, back(seg(t, .1, .4)));
  cross(780, 600, back(seg(t, 2.4, 2.7)));
});
CUE('04', [[.1, 'pop'], [.2, 'engine', .5], [.6, 'hiss', .4], [1.4, 'hiss', .4], [2.4, 'boing', .5]]);

// 05 FIX 2/3 "Fix two: keep it cold. Cool storage, then fridge trucks for long trips."
SCENE('05', 4.4, t => {
  if (t < 2.0) {
    PPM = 110;
    camera(1, 540, 960, 0, t, () => { bgInterior(t);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) lyingBale(480 + c * 500, GROUND_Y - 8 - r * 62, 2.2);
      withAlpha(.18, () => { ctx.fillStyle = '#9fd3f2'; ctx.fillRect(-400, -400, W + 800, H + 800); }); });
    for (let k = 0; k < 5; k++) withAlpha(back(seg(t, .3 + k * .1, .6 + k * .1)), () => snowflake(140 + k * 200, 560 + (k % 2) * 90 + Math.sin(t * 2 + k) * 10, 30, C.blue, 6));
    pill(540, 440, 'COOL STORAGE', C.blue, back(seg(t, .5, .8)));
  } else {
    PPM = 60;
    camera(1, 540, 960, 0, t, () => { bgSide(t); truckM(860 + Math.sin(t * 40) * 1.5, GROUND_Y, {reefer: true, spin: t * 8, color: C.blue});
      pidge(560, GROUND_Y - m(4.0), .9, t, {facing: 1, peck: Math.max(0, Math.sin(t * 5)) * .4}); });
    at(540, 760, back(seg(t, 2.2, 2.5)), () => { circle(0, 0, 200, C.white); ctx.strokeStyle = C.blue; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 200, 0, 7); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 190, 0, 7); ctx.clip(); PPM = 140; xtree(0, 165, 2.2, {}); snowflake(-120, -90, 26, C.blue, 5); snowflake(125, -60, 22, C.blue, 5); ctx.restore(); });
    pill(540, 440, 'FRIDGE TRUCK', C.blue, back(seg(t, 2.6, 2.9)));
    tick(700, 620, back(seg(t, 3.4, 3.7)));
  }
  card(540, 215, 'KEEP IT COLD', 'cool store, cold truck', C.blue, back(seg(t, .1, .4)));
  tracker('FIX', 2, 3, back(seg(t, 0, .3)));
});
CUE('05', [[0, 'pop'], [.1, 'pop'], [.3, 'tick', .4], [.5, 'pop'], [.7, 'tick', .4], [2.0, 'whoosh', .7], [2.1, 'engine', .5], [2.6, 'pop'], [3.4, 'ding']]);

// 06 FIX 3/3 "Fix three: at home, saw a thin slice off the trunk so it drinks again."
SCENE('06', 4.6, t => {
  const cut = seg(t, .4, 1.8), fall = easeIn(seg(t, 1.8, 2.3)), drink = seg(t, 2.6, 4.2), lift = ease(seg(t, 1.8, 2.3));
  camera(1, 540, 960, 0, t, () => { roomBg(t);
    // lower branches
    ctx.fillStyle = '#2f8f4e'; ctx.beginPath(); ctx.moveTo(140, 600 - lift * 40); ctx.lineTo(940, 600 - lift * 40); ctx.lineTo(540, 330 - lift * 40); ctx.fill();
    const by = 1080 - lift * 40;
    // water stand
    withAlpha(seg(t, 2.2, 2.6), () => { ctx.fillStyle = C.red; rr(330, 1040, 420, 200, 30); ctx.fill(); ctx.fillStyle = '#7cc6f2'; rr(360, 1060, 360, 60, 20); ctx.fill(); });
    // trunk
    ctx.fillStyle = '#7a5a3c'; ctx.fillRect(470, 590 - lift * 40, 140, by - 590); ctx.fillStyle = '#5f452e'; ctx.fillRect(500, 600, 12, by - 620);
    ctx.fillStyle = '#e8c79a'; ctx.beginPath(); ctx.ellipse(540, by, 70, 16, 0, 0, 7); ctx.fill();
    // the thin slice falling off
    if (t < 2.5) { const sy = 1100 + fall * 120; ctx.fillStyle = '#7a5a3c'; rr(470, sy - 10 - 1100 + by + 20, 140, 22, 4); ctx.fill(); ctx.fillStyle = '#e8c79a'; ctx.beginPath(); ctx.ellipse(540, sy + 12 - 1100 + by + 20, 70, 14, 0, 0, 7); ctx.fill(); }
    // saw
    if (t < 1.9) at(540 + Math.sin(t * 16) * 70 * (cut > 0 && cut < 1 ? 1 : 0), by + 6, back(seg(t, .1, .4)), () => {
      ctx.fillStyle = '#c6ccd2'; ctx.beginPath(); ctx.moveTo(-330, -14); ctx.lineTo(140, -14); ctx.lineTo(140, 18); ctx.lineTo(-330, 30); ctx.fill();
      ctx.fillStyle = '#8b939b'; for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.moveTo(-320 + k * 26, 26); ctx.lineTo(-307 + k * 26, 40); ctx.lineTo(-294 + k * 26, 24); ctx.fill(); }
      ctx.fillStyle = C.red; rr(140, -40, 120, 80, 22); ctx.fill(); ctx.fillStyle = '#f6ead8'; rr(170, -18, 60, 36, 14); ctx.fill(); });
    // water rising up the trunk
    if (drink > 0) for (let k = 0; k < 6; k++) { const p = (drink * 2 + k / 6) % 1; withAlpha((1 - p) * clamp(drink * 4), () => { ctx.fillStyle = C.blue; ctx.beginPath(); ctx.ellipse(540 + (k % 2 ? 24 : -24), by - 40 - p * 420, 12, 17, 0, 0, 7); ctx.fill(); }); }
  });
  card(540, 215, 'FRESH CUT', 'so it can drink', C.green, back(seg(t, .1, .4)));
  pill(270, 900, 'THIN SLICE', C.orange, back(seg(t, 1.9, 2.2)) * (1 - seg(t, 3.0, 3.2)));
  pill(800, 760, 'DRINKS AGAIN', C.blue, back(seg(t, 3.2, 3.5)));
  tracker('FIX', 3, 3, back(seg(t, 0, .3)));
});
CUE('06', [[0, 'pop'], [.1, 'pop'], [.5, 'hiss', .4], [1.0, 'hiss', .4], [1.5, 'hiss', .4], [1.9, 'thud', .5], [1.95, 'pop'], [2.6, 'ding', .3], [3.0, 'ding', .3], [3.2, 'pop'], [3.6, 'chime', .6]]);

// 07 payoff "Bundled, chilled, freshly cut. A month old, still fresh."
SCENE('07', 5.0, t => {
  const N = 5.0;
  room01(t, 1, lerp(1.05, 1, seg(t, 0, 1)));
  PPM = 210; loM(960, GROUND_Y + 10, {facing: -1, mouth: 'grin', armR: t > 1.6 ? 2.4 : .3});
  ['BUNDLED', 'CHILLED', 'FRESH CUT'].forEach((w, k) => {
    const s = back(seg(t, .1 + k * .4, .4 + k * .4)) * (1 - seg(t, 2.8, 3.0));
    pill(560, 380 + k * 80, w, [C.green, C.blue, C.orange][k], s); tick(420, 380 + k * 80, s * .5);
  });
  card(540, 215, 'STILL FRESH', 'a month after the cut', C.green, back(seg(t, 1.6, 1.9)));
  qBubble(560, 700, 'REAL OR FAKE?', back(seg(t, 3.1, 3.4)) * (1 - seg(t, 4.2, 4.4)) * .8);
  followCard(t, 3.0, 23);
  loopBack(t, N, F0);
});
CUE('07', [[.1, 'ding', .7], [.5, 'ding', .7], [.9, 'ding', .7], [1.6, 'pop'], [1.7, 'chime'], [3.0, 'pop', .8], [3.1, 'boing', .4], [4.4, 'whoosh', .7]]);
