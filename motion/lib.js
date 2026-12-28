// Logistown drawing library v2. Canvas 1080x1920, flat "cosy sim" cartoon style.
// SIZES ARE REAL-WORLD: side-view scenes set PPM (pixels per metre) and every object is drawn in metres,
// so Lo (1.75 m), vans (2.1 m tall), doors (2.05 m), parcels (0.45 m) and conveyors (0.85 m) stay in proportion.
// Episodes define:   SCENE('01', naturalSeconds, t => {...})   and optional   CUE('01', [[t, 'pop'], ...])
// renderShot(id, t, D) stretches the natural timeline to the voice line's real length D.
const W = 1080, H = 1920;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const C = {
  sky1: '#a9dcff', sky2: '#e6f6ff', grass: '#8fd16a', grassDark: '#7cc257', hill: '#a9dc8a', hill2: '#c3e8a6',
  road: '#e9e1cc', roadEdge: '#d6cbb0', asphalt: '#8e98a3', curb: '#cfd6dc', pavement: '#e4e0d6', water: '#7cc6f2', waterDark: '#5fb2e6',
  ink: '#22313f', muted: '#5f6f7d', red: '#e2483d', orange: '#f28a2e', orangeDark: '#d46f17',
  navy: '#2b3a67', skin: '#f2c18d', boot: '#7a4e2d', vestStripe: '#e8eef2',
  green: '#1f9d55', yellow: '#f2c14e', blue: '#4f8fd9', purple: '#8e6bd1', teal: '#2fb39a', pink: '#f28bb0',
  box: '#d9a56a', boxDark: '#b9844c', tape: '#f3dfb8', white: '#ffffff', wood: '#a8754a', metal: '#8b939b', metalDark: '#5b636b',
  shadow: 'rgba(30,60,20,0.18)', floor: '#cfc3ae', wall: '#efe6d6', wall2: '#e3d8c4',
  roofs: ['#e2483d', '#4f8fd9', '#f2c14e', '#8e6bd1', '#2fb39a'],
  walls: ['#fff4e2', '#fde7d3', '#eaf3ff', '#fff0f0', '#f1fbe9']
};
const FONT = '"Arial Black", "Poppins", "DejaVu Sans", "Helvetica Neue", sans-serif';

// ---------- maths ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const easeOut = p => 1 - Math.pow(1 - p, 3);
const easeIn = p => p * p * p;
const back = p => { const c = 1.9; return p <= 0 ? 0 : 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
function rand(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.abs(r), 0, 7); ctx.fill(); }
function withAlpha(a, fn) { ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
function at(x, y, s, fn, rot = 0) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); }

// ---------- camera: draw world inside camera(...), HUD (cards, pills) after it ----------
// z = zoom, (fx, fy) = world point at screen centre, shake = pixels of shake amplitude
function camera(z, fx, fy, shake, t, fn) {
  ctx.save();
  const sx = shake ? Math.sin(t * 91) * shake : 0, sy = shake ? Math.cos(t * 77) * shake : 0;
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  fn(); ctx.restore();
}
const shakeAt = (t, t0, dur = .35, amp = 14) => (t >= t0 && t < t0 + dur) ? amp * (1 - (t - t0) / dur) : 0;

// ---------- side-view world (metres) ----------
let PPM = 150;                 // pixels per metre for the current side-view scene
const GROUND_Y = 1250;         // ground line; captions sit just below it
const LO_PX = 335;             // Lo's drawn height at scale 1
const m = v => v * PPM;
function metres(x, gy, fn) { at(x, gy, PPM, fn); }   // draw in metres, y negative = up

function bgSide(t = 0, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y); g.addColorStop(0, C.sky1); g.addColorStop(1, C.sky2);
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, GROUND_Y + 400);
  [[150, 250, 1], [700, 170, .8], [960, 420, .6], [420, 520, .5]].forEach(([x, y, s], i) => cloud(((x + t * 14 * (i + 1)) % (W + 400)) - 200, y, s));
  // two layers of hills with tiny far trees
  ctx.fillStyle = C.hill2; ctx.beginPath(); ctx.moveTo(-400, GROUND_Y - 260);
  for (let x = -400; x <= W + 400; x += 40) ctx.lineTo(x, GROUND_Y - 230 - Math.sin(x / 230 + 1) * 70);
  ctx.lineTo(W + 400, GROUND_Y); ctx.lineTo(-400, GROUND_Y); ctx.fill();
  ctx.fillStyle = C.hill; ctx.beginPath(); ctx.moveTo(-400, GROUND_Y - 120);
  for (let x = -400; x <= W + 400; x += 40) ctx.lineTo(x, GROUND_Y - 120 - Math.sin(x / 170) * 40);
  ctx.lineTo(W + 400, GROUND_Y); ctx.lineTo(-400, GROUND_Y); ctx.fill();
  for (let k = 0; k < 14; k++) { const x = -300 + k * 120 + rand(k) * 60, y = GROUND_Y - 150 - Math.sin(x / 170) * 40 + rand(k + 4) * 20; tinyTree(x, y, 18 + rand(k + 9) * 10); }
  if (o.birds !== false) birds(t);
  ctx.fillStyle = C.grass; ctx.fillRect(-400, GROUND_Y, W + 800, H - GROUND_Y + 400);
  if (o.road !== false) {
    ctx.fillStyle = C.pavement; ctx.fillRect(-400, GROUND_Y - 10, W + 800, 22);
    ctx.fillStyle = C.curb; ctx.fillRect(-400, GROUND_Y + 12, W + 800, 10);
    ctx.fillStyle = C.asphalt; ctx.fillRect(-400, GROUND_Y + 22, W + 800, 90);
    ctx.fillStyle = C.white; for (let x = -400; x < W + 400; x += 140) ctx.fillRect(x + 20, GROUND_Y + 62, 70, 8);
    ctx.fillStyle = C.grassDark; ctx.fillRect(-400, GROUND_Y + 112, W + 800, 12);
  } else { ctx.fillStyle = C.grassDark; ctx.fillRect(-400, GROUND_Y, W + 800, 14); }
}
function cloud(x, y, s) {
  at(x, y, s, () => { ctx.fillStyle = 'rgba(255,255,255,.92)';
    [[0, 0, 46], [44, -18, 56], [96, 0, 44], [48, 12, 50]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); }); });
}
function tinyTree(x, y, r) { ctx.fillStyle = '#6dbb58'; ctx.beginPath(); ctx.arc(x, y - r * .6, r * .7, 0, 7); ctx.fill(); ctx.fillStyle = '#7a5a3c'; ctx.fillRect(x - 2, y - r * .2, 4, r * .5); }
function birds(t) {
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const x = ((t * 60 + k * 90 + 200) % (W + 200)) - 100, y = 330 + k * 26 + Math.sin(t * 3 + k) * 8, f = Math.sin(t * 14 + k) * 8;
    ctx.beginPath(); ctx.moveTo(x - 16, y - f); ctx.quadraticCurveTo(x - 8, y - 8, x, y); ctx.quadraticCurveTo(x + 8, y - 8, x + 16, y - f); ctx.stroke(); }
}
function treeM(x, gy, h = 4.6, k = 0) {
  metres(x, gy, () => {
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(.2, 0, 1.4, .18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.wood; rr(-.16, -h * .45, .32, h * .45, .08); ctx.fill();
    [[0, -h * .62, h * .26, '#4fb257'], [-.7, -h * .5, h * .2, '#45a64e'], [.75, -h * .52, h * .19, '#5cbf62'], [0, -h * .82, h * .19, '#5cbf62']]
      .forEach(([a, b, r, c]) => circle(a, b, r, c));
  });
}
function bushM(x, gy, w = 1.3) { metres(x, gy, () => { [[-w * .3, -.35, .4, '#4fb257'], [w * .25, -.38, .42, '#45a64e'], [0, -.55, .45, '#5cbf62']].forEach(([a, b, r, c]) => circle(a, b, r, c)); }); }
function fenceM(x0, x1, gy) {
  metres(0, gy, () => {
    ctx.fillStyle = '#fff8ec'; const a = x0 / PPM, b = x1 / PPM;
    ctx.fillRect(a, -.75, b - a, .08); ctx.fillRect(a, -.38, b - a, .08);
    for (let x = a; x < b; x += .32) { rr(x, -.95, .14, .95, .05); ctx.fill(); }
  });
}
function lampM(x, gy, on = false) {
  metres(x, gy, () => {
    ctx.fillStyle = C.metalDark; ctx.fillRect(-.07, -3.6, .14, 3.6); ctx.fillRect(-.07, -3.6, .7, .1);
    rr(.38, -3.55, .5, .22, .06); ctx.fill(); ctx.fillStyle = on ? '#fff3b0' : '#e8eef2'; rr(.42, -3.36, .42, .08, .03); ctx.fill();
  });
}
function mailboxM(x, gy, flag = 0) {
  metres(x, gy, () => {
    ctx.fillStyle = C.wood; ctx.fillRect(-.05, -1.1, .1, 1.1);
    ctx.fillStyle = C.blue; rr(-.28, -1.4, .56, .32, .1); ctx.fill();
    ctx.fillStyle = C.red; ctx.save(); ctx.translate(.26, -1.32); ctx.rotate(-flag * 1.4); ctx.fillRect(0, -.02, .05, -.28); ctx.fillRect(0, -.3, .16, .1); ctx.restore();
  });
}
// house: 6 m wide, walls 2.8 m, roof peak 4.6 m, door 0.95 x 2.05 m (always taller than Lo)
function houseM(x, gy, i = 1, o = {}) {
  metres(x, gy, () => {
    ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.fillRect(-3.1, -.06, 6.4, .12);
    ctx.fillStyle = C.roofs[i % 5]; ctx.fillRect(1.6, -4.3, .5, 1.2);                                   // chimney
    ctx.fillStyle = C.walls[i % 5]; rr(-3, -2.8, 6, 2.8, .08); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.05)'; for (let y = -2.6; y < 0; y += .35) ctx.fillRect(-3, y, 6, .03);
    ctx.fillStyle = C.roofs[i % 5]; ctx.beginPath(); ctx.moveTo(-3.5, -2.7); ctx.lineTo(0, -4.6); ctx.lineTo(3.5, -2.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(-3.5, -2.8, 7, .12);
    // door + step
    ctx.fillStyle = '#b8b0a2'; ctx.fillRect(-.7, -.12, 1.4, .12);
    ctx.fillStyle = '#8a5a35'; rr(-.475, -2.17, .95, 2.05, .08); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(-.36, -2.0, .72, .55, .05); ctx.fill();
    circle(.3, -1.15, .05, C.yellow);
    // windows with curtains + flower boxes
    [-1.85, 1.85].forEach(wx => {
      ctx.fillStyle = '#9fd0f5'; rr(wx - .5, -2.25, 1.0, .95, .06); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(wx - .03, -2.25, .06, .95); ctx.fillRect(wx - .5, -1.8, 1.0, .05);
      ctx.fillStyle = C.pink; ctx.fillRect(wx - .5, -2.25, .18, .95); ctx.fillRect(wx + .32, -2.25, .18, .95);
      ctx.fillStyle = C.wood; ctx.fillRect(wx - .55, -1.32, 1.1, .16);
      [-.35, -.12, .12, .35].forEach((fx, k) => circle(wx + fx, -1.38, .08, [C.red, C.yellow, C.pink, C.purple][k]));
    });
    if (o.number) { ctx.fillStyle = C.ink; ctx.font = '700 .28px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(o.number, 0, -2.3); }
  });
}
function wheelM(x, y, r, spin) {
  circle(x, y, r, '#2a2a2a'); circle(x, y, r * .5, '#c6ccd2');
  ctx.strokeStyle = '#7d868e'; ctx.lineWidth = r * .14; ctx.beginPath();
  for (let k = 0; k < 2; k++) { const a = spin + k * Math.PI / 2; ctx.moveTo(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45); ctx.lineTo(x - Math.cos(a) * r * .45, y - Math.sin(a) * r * .45); }
  ctx.stroke();
}
// compact delivery van: 4.6 m long, 2.15 m tall, wheels r 0.36 m. cargo 0..1 shows parcels through a cutaway.
function vanM(x, gy, o = {}) {
  const {color = C.red, facing = 1, spin = 0, cargo = null, bob = 0, label = 'LT'} = o;
  metres(x, gy + bob, () => {
    ctx.scale(facing, 1);
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(0, 0, 2.5, .16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = color; rr(-2.3, -2.15, 3.15, 1.7, .14); ctx.fill();                                  // cargo box
    ctx.beginPath(); ctx.roundRect(.75, -1.8, 1.55, 1.35, [.12, .55, .12, .12]); ctx.fill();               // cab
    ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.roundRect(1.05, -1.66, .95, .55, [.06, .4, .06, .06]); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(.9, -1.0, .5, .05);                                  // door handle line
    ctx.fillStyle = '#2f3b48'; rr(-2.35, -.55, 4.7, .14, .05); ctx.fill();                               // bumper/skirt
    ctx.fillStyle = C.yellow; rr(2.2, -.95, .12, .2, .04); ctx.fill(); ctx.fillStyle = C.red; rr(-2.36, -.95, .1, .22, .03); ctx.fill();
    if (cargo === null) { ctx.fillStyle = C.white; rr(-1.7, -1.75, 1.9, .55, .27); ctx.fill();
      ctx.fillStyle = color; ctx.font = '900 .38px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, -.75, -1.33); }
    else {                                                                                                // cutaway
      ctx.fillStyle = 'rgba(255,255,255,.82)'; rr(-2.1, -1.98, 2.75, 1.35, .08); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = .04; ctx.stroke();
      const n = Math.round(cargo * 18);
      for (let k = 0; k < n; k++) parcelRaw(-1.85 + (k % 6) * .45, -.88 - Math.floor(k / 6) * .37, .42);
    }
    // Lo's sticker collection: one sticker per episode he has learned from (continuity for regular viewers)
    for (let k = 0; k < (o.stickers || 0); k++) { const sx = 1.0 + (k % 4) * .3, sy = -.72 - Math.floor(k / 4) * .3;
      circle(sx, sy, .13, C.white); circle(sx, sy, .1, [C.yellow, C.blue, C.green, C.purple, C.orange, C.pink][k % 6]);
      ctx.fillStyle = C.white; ctx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? .025 : .06, a = j / 10 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } ctx.fill(); }
    wheelM(-1.45, -.36, .36, spin); wheelM(1.5, -.36, .36, spin);
  });
}
// parcel in metres (call inside metres()), centre-bottom at (x,y), width w metres
function parcelRaw(x, y, w = .45, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const h = w * .78; ctx.fillStyle = C.box; rr(-w / 2, -h, w, h, w * .08); ctx.fill();
  ctx.fillStyle = C.boxDark; ctx.fillRect(-w / 2, -h, w, h * .17); ctx.fillStyle = C.tape; ctx.fillRect(-w * .09, -h, w * .18, h);
  ctx.restore();
}
function parcelM(x, y, w = .45, rot = 0, tag = null) {     // x,y in px (y = bottom), size in metres
  at(x, y, PPM, () => { parcelRaw(0, 0, w, rot); if (tag) circle(w * .28, -w * .55, w * .1, tag); });
}
// Lo at real scale (1.75 m). pose as lo().
function loM(x, gy, pose = {}) { lo(x, gy, 1.75 * PPM / LO_PX, pose); }

// PIDGE: the Logistown pigeon. A tiny recurring easter egg hidden in one shot per episode (rewards rewatching).
// x,y = feet in px; s = scale (1 = ~60 px tall); facing 1|-1; peck 0..1
function pidge(x, y, s = 1, t = 0, o = {}) {
  const {facing = 1, peck = 0} = o;
  at(x, y, s, () => {
    ctx.scale(facing, 1);
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e88a9a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(-6, 0); ctx.moveTo(5, -10); ctx.lineTo(4, 0); ctx.stroke();
    ctx.fillStyle = '#8f99a6'; ctx.beginPath(); ctx.ellipse(0, -22, 22, 15, -.15, 0, 7); ctx.fill();          // body
    ctx.fillStyle = '#6f7a87'; ctx.beginPath(); ctx.ellipse(-6, -22, 14, 9, -.3, 0, 7); ctx.fill();           // wing
    ctx.fillStyle = '#4c5560'; ctx.beginPath(); ctx.moveTo(-18, -26); ctx.lineTo(-32, -22); ctx.lineTo(-18, -18); ctx.fill(); // tail
    const bob = Math.sin(t * 9) * 2 + peck * 10;
    ctx.save(); ctx.translate(14, -34 + bob); ctx.rotate(peck * .6);
    ctx.fillStyle = '#5aa48f'; ctx.beginPath(); ctx.arc(-2, 6, 9, 0, 7); ctx.fill();                          // shiny neck
    ctx.fillStyle = '#8f99a6'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();                           // head
    ctx.fillStyle = '#f2a33a'; ctx.beginPath(); ctx.arc(4, -2, 3, 0, 7); ctx.fill(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(4.5, -2, 1.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9a35a'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(16, 2); ctx.lineTo(9, 4); ctx.fill();
    ctx.restore();
  });
}

// ---------- warehouse interior (metres) ----------
function bgInterior(t = 0, o = {}) {
  ctx.fillStyle = C.wall; ctx.fillRect(-400, -400, W + 800, GROUND_Y + 400);
  ctx.fillStyle = C.wall2; for (let x = -400; x < W + 400; x += 90) ctx.fillRect(x, 0, 6, GROUND_Y);
  ctx.fillStyle = '#d2c5ad'; ctx.fillRect(-400, 120, W + 800, 30);
  for (let k = 0; k < 4; k++) { const x = 120 + k * 280; ctx.fillStyle = C.metalDark; ctx.fillRect(x - 2, 150, 4, 90);         // hanging lights
    ctx.fillStyle = '#4a525a'; ctx.beginPath(); ctx.moveTo(x - 50, 260); ctx.lineTo(x + 50, 260); ctx.lineTo(x + 26, 236); ctx.lineTo(x - 26, 236); ctx.fill();
    withAlpha(.18, () => { ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.moveTo(x - 46, 262); ctx.lineTo(x + 46, 262); ctx.lineTo(x + 170, 700); ctx.lineTo(x - 170, 700); ctx.fill(); }); }
  ctx.fillStyle = C.floor; ctx.fillRect(-400, GROUND_Y, W + 800, H - GROUND_Y + 400);
  ctx.fillStyle = '#e2c84a'; ctx.fillRect(-400, GROUND_Y + 34, W + 800, 10);
  ctx.fillStyle = 'rgba(0,0,0,.05)'; for (let x = -400; x < W + 400; x += 160) ctx.fillRect(x, GROUND_Y, 4, 200);
}
function rackM(x, gy, w = 2.6, fill = .7, k0 = 0) {
  metres(x, gy, () => {
    ctx.fillStyle = '#3d6ea8'; ctx.fillRect(-w / 2, -3.0, .1, 3.0); ctx.fillRect(w / 2 - .1, -3.0, .1, 3.0);
    [.15, 1.1, 2.05, 2.95].forEach(h => { ctx.fillStyle = C.orange; ctx.fillRect(-w / 2, -h - .08, w, .08); });
    [.15, 1.1, 2.05].forEach((h, r) => { for (let k = 0; k < Math.floor(w / .5); k++) if (rand(k + r * 9 + k0) < fill) parcelRaw(-w / 2 + .3 + k * .5, -h - .08, .42); });
  });
}
function loadingDoorM(x, gy, open = 1) {
  metres(x, gy, () => {
    ctx.fillStyle = '#bfe6ff'; ctx.fillRect(-1.75, -3.6, 3.5, 3.6);
    ctx.fillStyle = C.grass; ctx.fillRect(-1.75, -.6, 3.5, .6);
    ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-1.75, -3.6, 3.5, 3.6 * (1 - open));
    for (let y = -3.6; y < -3.6 * open; y += .25) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(-1.75, y, 3.5, .04); }
    ctx.fillStyle = '#c8bba2'; ctx.fillRect(-1.95, -3.8, .2, 3.8); ctx.fillRect(1.75, -3.8, .2, 3.8); ctx.fillRect(-1.95, -3.8, 3.9, .2);
  });
}
// conveyor: belt surface 0.85 m above floor (waist height for Lo)
function conveyorM(x0, x1, gy, t, speed = 1) {
  metres(0, gy, () => {
    const a = x0 / PPM, b = x1 / PPM;
    ctx.fillStyle = C.metal; for (let x = a + .3; x < b; x += 1.4) ctx.fillRect(x, -.75, .1, .75);
    ctx.fillStyle = C.metalDark; rr(a, -.95, b - a, .2, .08); ctx.fill();
    ctx.fillStyle = '#3d444a'; for (let x = a; x < b + .3; x += .3) { const xx = x - ((t * speed) % .3); if (xx > a && xx < b - .05) ctx.fillRect(xx, -.92, .05, .14); }
  });
}
function binM(x, gy, color, fill = 0, label = '') {
  metres(x, gy, () => {
    const n = Math.round(fill * 6); for (let k = 0; k < n; k++) parcelRaw(-.3 + (k % 3) * .3, -.62 - Math.floor(k / 3) * .25, .3);
    ctx.fillStyle = color; rr(-.55, -.9, 1.1, .9, .08); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; rr(-.55, -.9, 1.1, .12, .06); ctx.fill();
    circle(-.38, -.04, .06, '#333'); circle(.38, -.04, .06, '#333');
    if (label) { ctx.fillStyle = C.white; ctx.font = '900 .26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, 0, -.4); }
  });
}
function bunting(y, t, x0 = -60, x1 = W + 60) {
  ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(W / 2, y + 40, x1, y); ctx.stroke();
  for (let k = 0; (x0 + 20 + k * 80) < x1; k++) { const x = x0 + 20 + k * 80, yy = y + 40 * (1 - Math.pow((x - W / 2) / ((x1 - x0) / 2), 2)) - 2, sw = Math.sin(t * 4 + k) * 4;
    ctx.fillStyle = C.roofs[k % 5]; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 56, yy); ctx.lineTo(x + 28 + sw, yy + 58); ctx.fill(); }
}

// ---------- top-down map ----------
function bgTopDown(o = {}) {
  ctx.fillStyle = C.grass; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.fillStyle = C.grassDark; ctx.globalAlpha = .22;
  for (let i = -3; i < 14; i++) ctx.fillRect(-400, i * 180, W + 800, 90);
  ctx.globalAlpha = 1;
  // flower specks
  for (let k = 0; k < 60; k++) circle(rand(k) * W, 300 + rand(k + 40) * 1300, 4, ['#fff', C.yellow, C.pink][k % 3]);
}
function tree(x, y, r) {
  ctx.fillStyle = C.shadow; ctx.beginPath(); ctx.ellipse(x + 8, y + r * .5, r * .9, r * .45, 0, 0, 7); ctx.fill();
  circle(x, y, r, '#45a64e'); circle(x - r * .3, y - r * .3, r * .55, '#5cbf62');
}
function treesTopDown(list) { (list || [[70, 300], [1010, 330], [60, 1420], [1020, 1400], [300, 1480], [780, 1500], [520, 330], [190, 380], [880, 1460]]).forEach(([x, y], i) => tree(x, y, 26 + (i % 3) * 6)); }
function pond(x, y, rx, ry) { ctx.fillStyle = C.waterDark; ctx.beginPath(); ctx.ellipse(x, y, rx + 6, ry + 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.water; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
function river(x, t) {
  ctx.fillStyle = C.waterDark; ctx.beginPath();
  for (let y = -400; y <= H + 400; y += 40) ctx.lineTo(x - 52 + Math.sin(y / 160) * 30, y);
  for (let y = H + 400; y >= -400; y -= 40) ctx.lineTo(x + 52 + Math.sin(y / 160) * 30, y);
  ctx.fill(); ctx.fillStyle = C.water; ctx.beginPath();
  for (let y = -400; y <= H + 400; y += 40) ctx.lineTo(x - 44 + Math.sin(y / 160) * 30, y);
  for (let y = H + 400; y >= -400; y -= 40) ctx.lineTo(x + 44 + Math.sin(y / 160) * 30, y);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3;
  for (let k = 0; k < 12; k++) { const y = ((k * 170 + t * 40) % (H + 200)) - 100, xx = x + Math.sin(y / 160) * 30 + (rand(k) - .5) * 40; ctx.beginPath(); ctx.moveTo(xx - 10, y); ctx.lineTo(xx + 10, y); ctx.stroke(); }
}
function shop(x, y, i, s = 1) {
  at(x, y, s, () => {
    ctx.fillStyle = C.shadow; rr(-42, -24, 100, 66, 10); ctx.fill();
    ctx.fillStyle = C.walls[i % 5]; rr(-50, -32, 100, 62, 10); ctx.fill();
    ctx.fillStyle = C.roofs[i % 5]; rr(-54, -38, 108, 22, 8); ctx.fill();
    ctx.fillStyle = C.white; for (let k = 0; k < 5; k++) ctx.fillRect(-50 + k * 22, -16, 11, 7);
    ctx.fillStyle = '#7fb6e8'; rr(-36, -4, 34, 24, 4); ctx.fill();
    ctx.fillStyle = '#8a5a35'; rr(8, -4, 24, 34, 4); ctx.fill();
  });
}
function house(x, y, i, s = 1) {
  at(x, y, s, () => {
    ctx.fillStyle = C.shadow; rr(-30, -12, 78, 52, 8); ctx.fill();
    ctx.fillStyle = C.walls[(i + 2) % 5]; rr(-38, -16, 76, 48, 8); ctx.fill();
    ctx.fillStyle = C.roofs[(i + 1) % 5]; ctx.beginPath(); ctx.moveTo(-48, -12); ctx.lineTo(0, -52); ctx.lineTo(48, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a35'; rr(-9, 6, 18, 26, 3); ctx.fill();
    ctx.fillStyle = '#7fb6e8'; rr(17, -2, 14, 12, 2); ctx.fill(); rr(-31, -2, 14, 12, 2); ctx.fill();
  });
}
function hub(x, y, s, label = 'HUB') {
  if (s <= 0) return;
  at(x, y, s, () => {
    ctx.fillStyle = C.shadow; rr(-118, -64, 252, 150, 18); ctx.fill();
    ctx.fillStyle = C.orange; rr(-130, -78, 260, 150, 18); ctx.fill();
    ctx.fillStyle = C.orangeDark; rr(-130, -78, 260, 34, 18); ctx.fill();
    ctx.fillStyle = '#f7b26b'; for (let k = 0; k < 4; k++) { rr(-108 + k * 56, -2, 44, 56, 6); ctx.fill(); }
    ctx.fillStyle = C.ink; for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) ctx.fillRect(-104 + k * 56, 4 + j * 13, 36, 3);
    ctx.fillStyle = C.white; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(label, 0, -52);
  });
}
function depot(x, y, s) {
  if (s <= 0) return;
  at(x, y, s, () => {
    ctx.fillStyle = C.shadow; rr(-44, -26, 98, 64, 10); ctx.fill();
    ctx.fillStyle = C.orange; rr(-50, -34, 100, 64, 10); ctx.fill();
    ctx.fillStyle = C.orangeDark; rr(-50, -34, 100, 16, 8); ctx.fill();
    ctx.fillStyle = '#f7b26b'; rr(-30, -8, 60, 34, 5); ctx.fill();
  });
}
// map roads are wider than the vehicles on them
function road(a, b, u = 1, w = 34, dashed = true) {
  if (u <= 0) return;
  const x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u);
  ctx.lineCap = 'round';
  ctx.strokeStyle = C.roadEdge; ctx.lineWidth = w + 8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = C.road; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x, y); ctx.stroke();
  if (dashed && w >= 30) { ctx.setLineDash([14, 14]); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); }
}
function vehicleTop(x, y, ang, big, color) {        // truck 46x22, van 32x16 px
  at(x, y, 1, () => {
    const L = big ? 46 : 32, Wd = big ? 22 : 16;
    ctx.fillStyle = C.shadow; rr(-L / 2 + 4, -Wd / 2 + 5, L, Wd, 5); ctx.fill();
    ctx.fillStyle = big ? '#f5f1e8' : color; rr(-L / 2, -Wd / 2, L * .7, Wd, 4); ctx.fill();
    ctx.fillStyle = color; rr(L * .22, -Wd / 2, L * .28, Wd, 4); ctx.fill();
    ctx.fillStyle = '#bfe3ff'; ctx.fillRect(L / 2 - 7, -Wd / 2 + 3, 4, Wd - 6);
  }, ang);
}
function loMini(x, y, s = 1, armsUp = 0) {
  at(x, y, s, () => {
    ctx.fillStyle = C.orange;
    [-1, 1].forEach(d => { ctx.save(); ctx.translate(d * 16, -6); ctx.rotate(d * (0.4 + armsUp * 2.2)); rr(-5, -26, 10, 28, 5); ctx.fill(); ctx.restore(); });
    circle(0, 0, 20, C.orange); circle(0, -24, 14, C.skin);
    ctx.fillStyle = C.navy; ctx.beginPath(); ctx.arc(0, -28, 14, Math.PI, 0); ctx.fill();
  });
}

// ---------- effects ----------
function dust(x, y, t, t0, n = 5, size = 1) {
  const p = seg(t, t0, t0 + .6); if (p <= 0 || p >= 1) return;
  withAlpha(1 - p, () => { for (let k = 0; k < n; k++) circle(x - k * 18 * size - p * 60 * size, y - 10 - rand(k) * 20 * size - p * 30 * size, (12 + k * 3) * Math.abs(size) * (.6 + p), '#e9e1cc'); });
}
function exhaust(x, y, t) { for (let k = 0; k < 4; k++) { const p = (t * 2 + k / 4) % 1; withAlpha((1 - p) * .7, () => circle(x - p * 70, y - p * 30, 8 + p * 16, '#c9ced3')); } }
function speedLines(x, y, len, t, dir = -1) {
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const yy = y - k * 34, o = ((t * 600 + k * 70) % 120); ctx.beginPath(); ctx.moveTo(x + dir * o, yy); ctx.lineTo(x + dir * (o + len), yy); ctx.stroke(); }
}
function stars(x, y, t, t0, r = 60) {
  const p = seg(t, t0, t0 + .5); if (p <= 0 || p >= 1) return;
  withAlpha(1 - p, () => { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, d = r * (.5 + p);
    at(x + Math.cos(a) * d, y + Math.sin(a) * d, 1, () => { ctx.fillStyle = C.yellow; ctx.beginPath();
      for (let j = 0; j < 10; j++) { const rr2 = j % 2 ? 6 : 15, aa = j / 10 * Math.PI * 2; ctx.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } ctx.fill(); }); } });
}
function sweat(x, y, t) { const p = (t * 1.5) % 1; withAlpha(1 - p, () => { ctx.fillStyle = '#7fc8f8'; ctx.beginPath(); ctx.ellipse(x, y + p * 40, 9, 13, 0, 0, 7); ctx.fill(); }); }
function smoke(x, y, t, k = 0, sz = 1) {
  for (let i = 0; i < 6; i++) { const p = ((t * .8 + i / 6 + k) % 1);
    withAlpha(1 - p, () => circle(x + Math.sin(i * 2 + t) * 20 * sz, y - p * 170 * sz, (18 + p * 34) * sz, '#9aa0a6')); }
}
function confetti(t, t0) {
  const p = seg(t, t0, t0 + 1.4); if (p <= 0 || p >= 1) return;
  for (let k = 0; k < 40; k++) { const x = rand(k) * W, y = -40 + p * (500 + rand(k + 7) * 900); ctx.fillStyle = C.roofs[k % 5];
    at(x + Math.sin(p * 10 + k) * 30, y, 1, () => ctx.fillRect(-8, -5, 16, 10), p * 12 + k); }
}

// ---------- HUD (draw after the camera) ----------
function speech(x, y, text, s = 1, color = C.white) {
  if (s <= 0) return;
  at(x, y, s, () => {
    ctx.font = `900 64px ${FONT}`; const w = Math.max(140, ctx.measureText(text).width + 56);
    ctx.fillStyle = 'rgba(0,0,0,.12)'; rr(-w / 2 + 4, -64, w, 100, 30); ctx.fill();
    ctx.fillStyle = color; rr(-w / 2, -70, w, 100, 30); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-20, 28); ctx.lineTo(-44, 66); ctx.lineTo(10, 28); ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(text, 0, 2);
  });
}
function card(cx, cy, big, small, color = C.ink, s = 1) {
  if (s <= 0) return;
  at(cx, cy, s, () => {
    ctx.fillStyle = 'rgba(0,0,0,.10)'; rr(-254, -88, 520, 176, 34); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.96)'; rr(-260, -96, 520, 176, 34); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = color; ctx.font = `900 112px ${FONT}`;
    const fs = Math.min(112, 112 * 460 / ctx.measureText(big).width); ctx.font = `900 ${fs}px ${FONT}`;
    ctx.fillText(big, 0, small ? 20 : 20 + (112 - fs) * .3);
    if (small) { ctx.fillStyle = C.ink; ctx.font = `900 34px ${FONT}`; ctx.fillText(small, 0, 62); }
  });
}
function pill(cx, cy, text, color = C.green, s = 1) {
  if (s <= 0) return;
  at(cx, cy, s, () => { ctx.font = `900 34px ${FONT}`; const w = ctx.measureText(text).width + 48;
    ctx.fillStyle = 'rgba(0,0,0,.12)'; rr(-w / 2 + 4, -26, w, 60, 30); ctx.fill();
    ctx.fillStyle = color; rr(-w / 2, -30, w, 60, 30); ctx.fill();
    ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.fillText(text, 0, 12); });
}
// progress tracker (top-left): e.g. tracker(t, 'FIX', 1, 3)
function tracker(label, n, total, s = 1, color = C.green) {
  if (s <= 0 || window.LOOK === 'real') return;   // no game-style level bar in the realistic look
  at(60, 70, s, () => {
    ctx.font = `900 30px ${FONT}`; const txt = `${label} ${n}/${total}`; const w = ctx.measureText(txt).width + 40 + total * 30;
    ctx.fillStyle = 'rgba(34,49,63,.85)'; rr(0, -28, w, 56, 28); ctx.fill();
    ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.fillText(txt, 20, 11);
    for (let k = 0; k < total; k++) circle(w - total * 30 + k * 30 + 4, 0, 9, k < n ? color : 'rgba(255,255,255,.35)');
  }, 0);
}

// ---------- LO, the courier ----------
// x,y = feet; s = scale (use loM for real size). pose: walk (phase) | null, armL/armR (radians), carry, mouth 'smile'|'o'|'flat'|'grin',
// facing 1|-1, scratch (time, >0 = scratching head), squash, eyes 'open'|'wide'|'closed', press (0..1 pointing arm)
function lo(x, y, s = 1, pose = {}) {
  const {walk = null, armL = .15, armR = -.15, carry = false, mouth = 'smile', facing = 1, squash = 0, scratch = 0, eyes = 'open', jump = 0} = pose;
  at(x, y - jump, s, () => {
    ctx.scale(facing, 1);
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(0, 4 + jump / s, 70 * (1 - jump / 900), 12, 0, 0, 7); ctx.fill();
    const sw = walk === null ? 0 : Math.sin(walk);
    const leg = (dx, ph) => { ctx.save(); ctx.translate(dx, -78); ctx.rotate(ph * .45);
      ctx.fillStyle = C.navy; rr(-15, 0, 30, 66, 10); ctx.fill(); ctx.fillStyle = C.boot; rr(-17, 58, 44, 22, 9); ctx.fill(); ctx.restore(); };
    leg(-16, sw); leg(16, -sw);
    ctx.save(); ctx.translate(0, -Math.abs(sw) * 6 + squash * 10); ctx.scale(1 + squash * .08, 1 - squash * .08);
    const arm = (ang, front) => { ctx.save(); ctx.translate(front ? 40 : -40, -190); ctx.rotate(-ang);
      ctx.fillStyle = C.orange; rr(-14, 0, 28, 50, 12); ctx.fill(); ctx.fillStyle = C.skin; rr(-12, 44, 24, 30, 12); ctx.fill(); ctx.restore(); };
    arm(armL + (walk === null ? 0 : -sw * .4), false);
    ctx.fillStyle = '#3d4a73'; rr(-50, -100, 100, 30, 10); ctx.fill();
    ctx.fillStyle = C.orange; rr(-56, -214, 112, 128, 30); ctx.fill();
    ctx.fillStyle = C.vestStripe; ctx.fillRect(-56, -150, 112, 12); ctx.fillRect(-56, -126, 112, 12);
    ctx.fillStyle = '#5b6b8c'; ctx.fillRect(-10, -214, 20, 46);
    ctx.fillStyle = '#d9dee3'; rr(22, -205, 22, 28, 4); ctx.fill();                        // ID badge
    circle(0, -262, 54, C.skin);
    if (eyes === 'closed') { ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(10, -268); ctx.lineTo(26, -268); ctx.moveTo(-18, -268); ctx.lineTo(-2, -268); ctx.stroke(); }
    else { const r = eyes === 'wide' ? 9 : 6; circle(18, -268, r, C.ink); circle(-10, -268, r, C.ink); if (eyes === 'wide') { circle(20, -271, 3, '#fff'); circle(-8, -271, 3, '#fff'); } }
    circle(34, -248, 9, '#e99a7a');
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    if (mouth === 'o') ctx.arc(8, -238, 9, 0, 7);
    else if (mouth === 'flat') { ctx.moveTo(-6, -238); ctx.lineTo(20, -238); }
    else if (mouth === 'grin') { ctx.stroke(); ctx.fillStyle = '#7a2d2d'; ctx.beginPath(); ctx.arc(6, -244, 18, .15, Math.PI - .25); ctx.fill(); ctx.beginPath(); }
    else ctx.arc(6, -246, 16, .3, Math.PI - .5);
    ctx.stroke();
    ctx.fillStyle = C.navy; ctx.beginPath(); ctx.arc(0, -282, 56, Math.PI, 0); ctx.fill();
    rr(-56, -292, 112, 18, 6); ctx.fill(); rr(10, -286, 74, 14, 7); ctx.fill();
    circle(-6, -316, 9, C.orange);
    if (carry) { at(70, -110, 1, () => { ctx.fillStyle = C.box; rr(-50, -78, 100, 78, 8); ctx.fill(); ctx.fillStyle = C.boxDark; ctx.fillRect(-50, -78, 100, 13); ctx.fillStyle = C.tape; ctx.fillRect(-9, -78, 18, 78); }); arm(1.35, true); }
    else if (scratch > 0) { ctx.save(); ctx.translate(40, -190); ctx.rotate(-2.6 - Math.sin(scratch * 18) * .15);
      ctx.fillStyle = C.orange; rr(-14, 0, 28, 50, 12); ctx.fill(); ctx.fillStyle = C.skin; rr(-12, 44, 24, 30, 12); ctx.fill(); ctx.restore(); }
    else arm(armR + (walk === null ? 0 : sw * .4), true);
    ctx.restore();
  });
}

// ---------- scene + sound-cue registry ----------
const SCENES = {}, CUES = {};
function SCENE(id, natural, draw) { SCENES[id] = {natural, draw}; }
function CUE(id, list) { CUES[id] = list; }           // [[naturalTime, 'pop'|'whoosh'|'thud'|'ding'|'tick'|'honk'|'engine'|'hiss'|'click'|'boing'|'chime', volume]]
function renderShot(id, t, D) {
  const sc = SCENES[id]; if (!sc) throw new Error('No scene ' + id);
  const tt = D ? t * sc.natural / D : t;
  ctx.save(); ctx.clearRect(0, 0, W, H); sc.draw(Math.min(tt, sc.natural)); ctx.restore();
}
function cuesFor(id, D) {                               // cue times stretched to the real duration
  const sc = SCENES[id], list = CUES[id] || [];
  return list.map(([t, name, vol]) => [D ? t * D / sc.natural : t, name, vol === undefined ? 1 : vol]);
}
window.renderShot = renderShot; window.SCENES = SCENES; window.cuesFor = cuesFor;
