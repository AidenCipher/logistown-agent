// ---------- Logistown 3D kit (EP030+) ----------
// Loaded after vendor/three.min.js and lib.js. The WebGL canvas #g sits under lib.js's 2D canvas #c,
// so every lib.js HUD helper (card, pill, tracker, speech, back, seg, ease...) still works on top.
// Units are metres. +y is up, Lo faces +z by default. Scenes are registered with SCENE3(id, natural, setup, draw):
//   setup(root) builds the set once and returns refs; draw(t, refs) poses everything for time t (pure function of t).
// Keep HUD between y=250 and y=1260 and leave y=1270-1520 for the burned-in captions.

THREE.ColorManagement.legacyMode = false;   // hex colours are sRGB; without this everything renders washed out
const G3 = document.getElementById('g');
const R3 = new THREE.WebGLRenderer({canvas: G3, antialias: true, preserveDrawingBuffer: true});
R3.setPixelRatio(1); R3.setSize(W, H, false);
R3.outputEncoding = THREE.sRGBEncoding;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const S3 = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(38, W / H, .1, 800);
const HEMI = new THREE.HemisphereLight(0xdff2ff, 0x8a7a5a, .75); S3.add(HEMI);
const SUN = new THREE.DirectionalLight(0xfff1d6, 1.05); SUN.position.set(14, 26, 18); SUN.castShadow = true;
SUN.shadow.mapSize.set(2048, 2048); Object.assign(SUN.shadow.camera, {left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90}); SUN.shadow.bias = -.0005;
S3.add(SUN); S3.add(SUN.target);
let ROOT3 = new THREE.Group(); S3.add(ROOT3);

// ---------- realistic look (settings.json "look": "real", from 28 Dec 2026) ----------
// Physically based materials with fine surface texture, filmic tone mapping, sky-lit environment,
// soft long shadows, atmospheric haze, and a film layer (grain + vignette) under the HUD. No outlines.
const REAL = window.LOOK === 'real';
let NOISE = null, FILM = null;
if (REAL) {
  R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = .95;
  HEMI.intensity = 0; HEMI.color.set(0xcfe6ff); HEMI.groundColor.set(0x6b5a40);
  SUN.intensity = 1.6; SUN.color.set(0xffe2b8); SUN.position.set(18, 22, 12);
  SUN.shadow.mapSize.set(4096, 4096); SUN.shadow.bias = -.0003; SUN.shadow.normalBias = .02;
  // fine, tileable value-noise: multiplies albedo (subtle wear) and drives bump (surface grain)
  NOISE = (() => { const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d');
    const im = g.createImageData(n, n); let s = 1234567; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const layer = (cells, amp, buf) => { const v = []; for (let i = 0; i < cells * cells; i++) v.push(r());
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / n * cells, fy = y / n * cells, x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0;
        const q = (a, b) => v[((b % cells) * cells) + (a % cells)], sm = k => k * k * (3 - 2 * k);
        const a = q(x0, y0) + (q(x0 + 1, y0) - q(x0, y0)) * sm(tx), b = q(x0, y0 + 1) + (q(x0 + 1, y0 + 1) - q(x0, y0 + 1)) * sm(tx);
        buf[y * n + x] += (a + (b - a) * sm(ty)) * amp; } };
    const buf = new Float32Array(n * n); layer(4, .55, buf); layer(16, .3, buf); layer(64, .15, buf);
    for (let i = 0; i < n * n; i++) { const v = 228 + buf[i] * 27; im.data.set([v, v, v, 255], i * 4); }
    g.putImageData(im, 0, 0); const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; return tx; })();
  // sky-lit environment so every surface picks up soft sky and ground bounce light
  const pm = new THREE.PMREMGenerator(R3), es = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 p; void main(){ float h = p.y; vec3 sky = mix(vec3(0.85,0.9,0.95), vec3(0.35,0.55,0.85), clamp(h,0.,1.)); vec3 gnd = vec3(0.32,0.27,0.2); gl_FragColor = vec4(h > 0. ? sky : mix(vec3(0.6,0.58,0.52), gnd, clamp(-h*3.,0.,1.)), 1.0); }'}));
  es.add(dome); S3.environment = pm.fromScene(es, .04).texture;
  // static lens vignette between the 3D canvas and the HUD canvas (no grain: it eats bitrate and smears after recompression)
  FILM = document.createElement('div');
  Object.assign(FILM.style, {position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', pointerEvents: 'none',
    background: 'radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(12,9,5,.30) 100%)'});
  G3.after(FILM);
}
function drawFilm(t) {}

// toon shading: 3 hard bands + a thin dark outline (inverted hull) = clean "cartoon 3D" look
const TOON = (() => { const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  const tx = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.needsUpdate = true; return tx; })();
const _mats = {};
function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!_mats[k]) _mats[k] = o.flat ? new THREE.MeshBasicMaterial({color, transparent: o.opacity !== undefined, opacity: o.opacity ?? 1})
    : REAL ? new THREE.MeshStandardMaterial({color, map: NOISE, bumpMap: NOISE, bumpScale: o.bump ?? .006,
        roughness: o.rough ?? .82, metalness: o.metal ?? 0, emissive: o.glow || 0x000000, emissiveIntensity: o.glow ? (o.gi || .8) : 0,
        transparent: o.opacity !== undefined, opacity: o.opacity ?? 1, envMapIntensity: .45})
    : new THREE.MeshToonMaterial({color, gradientMap: TOON, emissive: o.glow || 0x000000, emissiveIntensity: o.glow ? (o.gi || .8) : 0,
      transparent: o.opacity !== undefined, opacity: o.opacity ?? 1});
  return _mats[k];
}
const OUTLINE = new THREE.MeshBasicMaterial({color: 0x1d2733, side: THREE.BackSide});
function mesh(geo, color, o = {}) {
  const m3 = new THREE.Mesh(geo, mat(color, o)); m3.castShadow = o.shadow !== false; m3.receiveShadow = true;
  if (o.outline && !REAL) { const ol = new THREE.Mesh(geo, OUTLINE); ol.scale.setScalar(1 + o.outline); m3.add(ol); }
  return m3;
}
function put(obj, x = 0, y = 0, z = 0, parent = null) { obj.position.set(x, y, z); if (parent) parent.add(obj); return obj; }
const box3 = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const cyl3 = (rt, rb, h, c, o = {}) => mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 24), c, o);
const ball3 = (r, c, o = {}) => mesh(new THREE.SphereGeometry(r, o.seg || 24, Math.max(8, (o.seg || 24) * .66 | 0)), c, o);
const cone3 = (r, h, c, o = {}) => mesh(new THREE.ConeGeometry(r, h, o.seg || 20), c, o);
function group3(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, p) => new THREE.Vector3(lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p));

// ---------- camera ----------
// cam([x,y,z] position, [x,y,z] target, fov?, shake?) - call once per frame
function cam(pos, tgt, fov = 38, shake = 0, t = 0) {
  CAM.fov = fov; CAM.updateProjectionMatrix();
  const sx = shake ? Math.sin(t * 91) * shake : 0, sy = shake ? Math.cos(t * 77) * shake : 0;
  CAM.position.set(pos[0] + sx, pos[1] + sy, pos[2]); CAM.lookAt(tgt[0], tgt[1], tgt[2]);
}
// camera move between two framings, eased: camMove(p, [pos0, tgt0], [pos1, tgt1], fov0, fov1)
function camMove(p, a, b, fov0 = 38, fov1 = fov0, shake = 0, t = 0) {
  const e = ease(clamp(p)); const P = lerpV(a[0], b[0], e), T = lerpV(a[1], b[1], e);
  cam([P.x, P.y, P.z], [T.x, T.y, T.z], lerp(fov0, fov1, e), shake, t);
}
// orbit around a point: angle in radians (0 = in front, +z), radius, height
function camOrbit(c, r, ang, h, fov = 38, shake = 0, t = 0) { cam([c[0] + Math.sin(ang) * r, c[1] + h, c[2] + Math.cos(ang) * r], c, fov, shake, t); }

// ---------- sky / ground / nature ----------
function sky3(top = '#8fd3ff', bottom = '#e8f7ff', fog = true) {
  const cv2 = document.createElement('canvas'); cv2.width = 4; cv2.height = 256; const g2 = cv2.getContext('2d');
  const gr = g2.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g2.fillStyle = gr; g2.fillRect(0, 0, 4, 256);
  const tx = new THREE.CanvasTexture(cv2); tx.encoding = THREE.sRGBEncoding; S3.background = tx;
  S3.fog = fog ? (REAL ? new THREE.FogExp2(bottom, .0035) : new THREE.Fog(bottom, 60, 220)) : null;
}
function ground3(parent, color = '#8fd16a', size = 400) {
  const g = mesh(new THREE.CircleGeometry(size, 48), color, {shadow: false}); g.rotation.x = -Math.PI / 2;
  if (REAL) { const m = g.material.clone(); m.map = m.bumpMap = NOISE.clone(); m.map.repeat.set(size / 3, size / 3); m.map.needsUpdate = true; m.bumpScale = .02; m.roughness = .95; g.material = m; }
  parent.add(g); return g;
}
function road3(parent, len = 200, w = 7, x = 0, z = 0, rotY = 0) {
  const g = group3(parent, x, 0, z); g.rotation.y = rotY;
  const r = mesh(new THREE.PlaneGeometry(w, len), '#59636e', {shadow: false}); r.rotation.x = -Math.PI / 2; r.position.y = .01; g.add(r);
  for (let k = -len / 2; k < len / 2; k += 6) { const d = mesh(new THREE.PlaneGeometry(.25, 3), '#f4f1e6', {shadow: false}); d.rotation.x = -Math.PI / 2; d.position.set(0, .02, k); g.add(d); }
  return g;
}
function tree3(parent, x, z, s = 1, col = '#4fb257') {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(cyl3(.18, .25, 1.4, '#7a5a3c'), 0, .7, 0, g);
  put(cone3(1.1, 1.8, col, {outline: .03}), 0, 2.1, 0, g); put(cone3(.85, 1.5, col), 0, 2.9, 0, g);
  return g;
}
function palm3(parent, x, z, s = 1) {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(cyl3(.14, .22, 4, '#9b7448'), 0, 2, 0, g);
  for (let k = 0; k < 6; k++) { const l = box3(2.2, .06, .5, '#45a64e'); l.position.set(Math.cos(k) * .9, 4.0, Math.sin(k) * .9); l.rotation.y = -k; l.rotation.z = -.35; g.add(l); }
  return g;
}
function rock3(parent, x, z, s = 1, col = '#9aa1a8') { const r = mesh(new THREE.DodecahedronGeometry(s, 0), col, {outline: .03}); r.position.set(x, s * .6, z); r.rotation.set(x, z, 0); parent.add(r); return r; }
function cloud3(parent, x, y, z, s = 1) {
  const g = group3(parent, x, y, z); g.scale.setScalar(s);
  [[0, 0, 1.4], [1.3, -.2, 1.0], [-1.3, -.25, 1.0], [.6, .6, .9]].forEach(([a, b, r]) => put(ball3(r, '#ffffff', {shadow: false}), a, b, 0, g));
  return g;
}
function volcano3(parent, x, z, s = 1) {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(cyl3(1.6, 7, 7, '#7d6b5d', {seg: 9, outline: .01}), 0, 3.5, 0, g); put(cyl3(1.5, 1.7, .5, '#f26b2e', {glow: '#f26b2e', seg: 9}), 0, 7.0, 0, g);
  return g;
}

// ---------- props ----------
// wheels roll along x (axle along z). spinWheel(w, distance / radius)
function wheel3(r = .45, w = .3, tire = '#2a2a2a', hub = '#c6ccd2') {
  const g = new THREE.Group(), s = new THREE.Group(); g.add(s); g.userData.spin = s;
  const t = cyl3(r, r, w, tire, {seg: 28, outline: .02}); t.rotation.x = Math.PI / 2; s.add(t);
  const h = cyl3(r * .55, r * .55, w + .02, hub, {seg: 20}); h.rotation.x = Math.PI / 2; s.add(h);
  const b = box3(r * .9, r * .12, w + .04, '#7d868e'); s.add(b); const b2 = b.clone(); b2.rotation.z = Math.PI / 2; s.add(b2);
  return g;
}
function stoneWheel3(r = .55, w = .3) {
  const g = new THREE.Group(), s = new THREE.Group(); g.add(s); g.userData.spin = s;
  const t = cyl3(r, r, w, '#9aa1a8', {seg: 10, outline: .03}); t.rotation.x = Math.PI / 2; s.add(t);
  const h = cyl3(r * .2, r * .2, w + .06, '#6b5a4a', {seg: 8}); h.rotation.x = Math.PI / 2; s.add(h);
  return g;
}
const spinWheel = (wh, a) => { wh.userData.spin.rotation.z = -a; };
function crate3(w = .8, c = '#d9a56a') { const g = new THREE.Group(); put(box3(w, w * .8, w, c, {outline: .02}), 0, w * .4, 0, g);
  put(box3(w * .2, w * .81, w * 1.01, '#f3dfb8'), 0, w * .4, 0, g); return g; }
function smokePuff(parent) { return put(ball3(.35, '#d8dde2', {shadow: false, opacity: .85}), 0, 0, 0, parent); }
// animated puffs from (x,y,z) drifting up/back; call each frame with a pool from makePuffs
function makePuffs(parent, n = 6, col = '#d8dde2') { const a = []; for (let k = 0; k < n; k++) a.push(put(ball3(.3, col, {shadow: false}), 0, -99, 0, parent)); return a; }
function drivePuffs(pool, t, x, y, z, dir = [-1, 0], on = 1, size = 1) {
  pool.forEach((p, k) => { const q = (t * 1.6 + k / pool.length) % 1;
    p.position.set(x + dir[0] * q * 2.2, y + q * 1.6, z + dir[1] * q * 2.2); p.scale.setScalar(on > 0 ? (.4 + q * 1.4) * size * (1 - q * .5) : .0001); });
}
// rain: thin streaks over an area
function makeRain(parent, n = 220, area = 24, h = 14) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 6);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({color: 0x9fd0ff, transparent: true, opacity: .8})); parent.add(l);
  l.userData = {n, area, h}; return l;
}
function driveRain(l, t, cx = 0, cz = 0, on = 1) {
  const {n, area, h} = l.userData, a = l.geometry.attributes.position.array;
  for (let k = 0; k < n; k++) { const x = cx + (rand(k) - .5) * area, z = cz + (rand(k + 500) - .5) * area, y = h - ((t * 16 + rand(k + 900) * h) % h);
    a.set([x, y, z, x - .05, y + .7, z], k * 6); }
  l.geometry.attributes.position.needsUpdate = true; l.visible = on > 0;
}
// cols: pass MARIGOLD for an Indian festive shower of orange/yellow petals
const MARIGOLD = ['#f28a2e', '#f2c14e', '#ff9f1c', '#e2483d', '#ffd166'];
function makeConfetti(parent, n = 80, cols = ['#e2483d', '#4f8fd9', '#f2c14e', '#8e6bd1', '#2fb39a']) { const a = [];
  for (let k = 0; k < n; k++) a.push(put(box3(.16, .02, .1, cols[k % 5], {shadow: false}), 0, -99, 0, parent)); return a; }
function driveConfetti(pool, t, t0, c = [0, 6, 0], spread = 8) {
  const p = seg(t, t0, t0 + 2.2);
  pool.forEach((b, k) => { if (p <= 0 || p >= 1) { b.position.y = -99; return; }
    b.position.set(c[0] + (rand(k) - .5) * spread, c[1] - p * (4 + rand(k + 3) * 5), c[2] + (rand(k + 7) - .5) * spread);
    b.rotation.set(p * 9 + k, p * 7, k); });
}

// ---------- LO in 3D ----------
// lo3d({outfit: 'courier'|'caveman'|'hazmat'}) -> group with .userData.rig; pose it each frame with lo3dPose(lo, mode, t, opts)
function lo3d(o = {}) {
  const outfit = o.outfit || 'courier';
  const L = new THREE.Group(), body = group3(L, 0, 0, 0); const rig = {L, body};
  // o.suit / o.pants recolour the outfit; o.hair: dark hair + bun instead of the cap (EP036: Lo's sister, the aunties)
  const suit = o.suit || (outfit === 'hazmat' ? '#f2c14e' : outfit === 'caveman' ? '#a86d3a' : outfit === 'kurta' ? '#7fc8f8' : '#f28a2e');
  const pants = o.pants || (outfit === 'hazmat' ? '#f2c14e' : outfit === 'caveman' ? '#7a4e2d' : outfit === 'kurta' ? '#f4f1ea' : '#2b3a67');
  const leg = (x) => { const p = group3(body, x, .86, 0); put(cyl3(.1, .09, .78, pants, {outline: .04}), 0, -.39, 0, p);
    put(box3(.2, .14, .32, outfit === 'caveman' ? '#f2c18d' : '#7a4e2d', {outline: .04}), 0, -.8, .05, p); return p; };
  rig.legL = leg(-.13); rig.legR = leg(.13);
  rig.torso = group3(body, 0, .86, 0);
  put(cyl3(.3, .27, .6, suit, {outline: .03}), 0, .3, 0, rig.torso);
  if (outfit === 'courier') { put(cyl3(.305, .305, .06, '#e8eef2', {shadow: false}), 0, .25, 0, rig.torso); put(cyl3(.303, .303, .06, '#e8eef2', {shadow: false}), 0, .4, 0, rig.torso); }
  if (outfit === 'caveman') for (let k = 0; k < 5; k++) put(ball3(.06, '#5a3a1f', {shadow: false}), Math.cos(k * 1.3) * .29, .15 + (k % 3) * .14, Math.sin(k * 1.3) * .29, rig.torso);
  if (outfit === 'hazmat') put(box3(.22, .22, .02, '#22313f'), 0, .35, .29, rig.torso);
  rig.head = group3(rig.torso, 0, .86, 0);
  put(ball3(.3, '#f2c18d', {outline: .03}), 0, 0, 0, rig.head);
  [-.1, .11].forEach(x => { put(ball3(.05, '#22313f', {shadow: false}), x, .04, .27, rig.head); put(ball3(.017, '#ffffff', {shadow: false}), x + .015, .06, .315, rig.head); });
  [-.2, .21].forEach(x => put(ball3(.05, '#e99a7a', {shadow: false}), x, -.05, .23, rig.head));
  rig.mouth = put(mesh(new THREE.TorusGeometry(.07, .018, 8, 16, Math.PI), '#7a2d2d', {shadow: false}), 0, -.08, .27, rig.head); rig.mouth.rotation.z = Math.PI;
  if (outfit === 'kurta') { put(cyl3(.3, .36, .42, suit, {outline: .03}), 0, -.08, 0, rig.torso); [.12, .26, .4].forEach(y => put(ball3(.025, '#f2c14e', {shadow: false}), 0, y + .12, .3, rig.torso)); }
  // o.hairCol (EP037): hair colour with o.hair, e.g. '#e8e4dc' for Nani's white hair
  if (o.hair) { const hc = o.hairCol || '#2a1d17'; put(mesh(new THREE.SphereGeometry(.315, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hc, {outline: .03}), 0, .04, -.02, rig.head); put(ball3(.13, hc, {outline: .04}), 0, .12, -.3, rig.head); }
  if (!o.hair && (outfit === 'courier' || outfit === 'kurta')) { put(mesh(new THREE.SphereGeometry(.31, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#2b3a67', {outline: .03}), 0, .05, 0, rig.head);
    put(box3(.3, .04, .28, '#2b3a67'), 0, .07, .3, rig.head); put(ball3(.05, '#f28a2e'), 0, .36, 0, rig.head); }
  if (outfit === 'caveman') for (let k = 0; k < 9; k++) { const c = cone3(.08, .26, '#3b2a1c'); c.position.set(Math.cos(k * .8) * .2, .24, Math.sin(k * .8) * .18 - .04); c.rotation.set(Math.sin(k) * .5, 0, Math.cos(k) * .5); rig.head.add(c); }
  if (outfit === 'hazmat') { put(mesh(new THREE.SphereGeometry(.38, 24, 16), '#bfe3ff', {opacity: .35, shadow: false}), 0, 0, 0, rig.head); }
  const arm = (x) => { const p = group3(rig.torso, x, .55, 0); put(cyl3(.085, .075, .56, suit, {outline: .04}), 0, -.28, 0, p);
    put(ball3(.1, outfit === 'hazmat' ? '#2fb39a' : '#f2c18d', {outline: .04}), 0, -.6, 0, p); return p; };
  rig.armL = arm(-.37); rig.armR = arm(.37);
  if (o.club) { const c = put(cyl3(.07, .13, .9, '#8a5a32'), 0, -.75, .3, rig.armR); c.rotation.x = Math.PI / 2; }
  L.traverse(m3 => { if (m3.isMesh && m3.material !== OUTLINE) m3.castShadow = true; });
  L.userData.rig = rig; return L;
}
// modes: idle, walk, run, push, cheer, dance_floss, dance_robot, dance_spin, dance_hips, flex, panic, sit, point
function lo3dPose(L, mode = 'idle', t = 0, o = {}) {
  const r = L.userData.rig; const s = Math.sin;
  [r.legL, r.legR, r.armL, r.armR, r.torso, r.head, r.body].forEach(p => p.rotation.set(0, 0, 0)); r.body.position.set(0, 0, 0);
  r.armL.rotation.z = -.12; r.armR.rotation.z = .12;
  const sw = (f, a) => s(t * f) * a;
  if (mode === 'idle') { r.body.position.y = Math.abs(sw(2, .02)); r.head.rotation.z = sw(1.5, .06); }
  if (mode === 'walk' || mode === 'run' || mode === 'push') {
    const f = mode === 'run' ? 16 : 10, a = mode === 'run' ? .9 : .55, q = s(t * f);
    r.legL.rotation.x = q * a; r.legR.rotation.x = -q * a; r.body.position.y = Math.abs(q) * .06;
    if (mode === 'push') { r.torso.rotation.x = .35; r.armL.rotation.x = r.armR.rotation.x = -1.25; r.head.rotation.x = -.3; }
    else { r.armL.rotation.x = -q * a * .9; r.armR.rotation.x = q * a * .9; r.torso.rotation.x = mode === 'run' ? .2 : .05; }
  }
  if (mode === 'cheer') { const j = Math.abs(sw(7, 1)); r.body.position.y = j * .35; r.armL.rotation.z = -2.6 - sw(14, .2); r.armR.rotation.z = 2.6 + sw(14, .2); r.legL.rotation.x = -j * .4; r.legR.rotation.x = -j * .4; }
  if (mode === 'dance_floss') { const q = s(t * 9); r.body.position.x = q * .08; r.torso.rotation.z = -q * .18;
    r.armL.rotation.z = -.5 + q * .9; r.armR.rotation.z = .5 + q * .9; r.armL.rotation.x = q * .5; r.armR.rotation.x = -q * .5; r.legL.rotation.z = q * .1; r.legR.rotation.z = q * .1; }
  if (mode === 'dance_robot') { const k = Math.floor(t * 4) % 4, A = [[1.5, 0, 0, 1.5], [0, -1.5, 1.5, 0], [-1.57, .3, -.3, 1.57], [0, 0, 0, 0]][k];
    r.armL.rotation.x = -A[0]; r.armR.rotation.x = -A[3]; r.armL.rotation.z = -A[1] * .6 - .1; r.armR.rotation.z = A[2] * .6 + .1; r.head.rotation.y = (k - 1.5) * .35; r.torso.rotation.y = (k % 2 - .5) * .3; }
  if (mode === 'dance_spin') { r.body.rotation.y = t * 9; r.armL.rotation.z = -1.45; r.armR.rotation.z = 1.45; r.body.position.y = Math.abs(sw(9, .12)); }
  if (mode === 'dance_hips') { const q = s(t * 10); r.body.position.x = q * .1; r.torso.rotation.z = q * .15; r.head.rotation.z = -q * .2;
    r.armL.rotation.z = -2.2; r.armR.rotation.z = 2.2; r.armL.rotation.x = -.6 + q * .4; r.armR.rotation.x = -.6 - q * .4; }
  if (mode === 'flex') { r.armL.rotation.z = -1.5; r.armR.rotation.z = 1.5; r.armL.rotation.y = r.armR.rotation.y = 0; r.body.position.y = Math.abs(sw(3, .04)); }
  if (mode === 'panic') { r.armL.rotation.z = -2.4 + sw(30, .4); r.armR.rotation.z = 2.4 - sw(30, .4); r.body.position.x = sw(40, .03); r.legL.rotation.x = sw(20, .3); r.legR.rotation.x = -sw(20, .3); }
  if (mode === 'sit') { r.legL.rotation.x = r.legR.rotation.x = -1.4; r.body.position.y = -.42; r.armL.rotation.x = r.armR.rotation.x = -1.0; }
  if (mode === 'bhangra') { const q = s(t * 8), up = Math.abs(q); r.body.position.y = up * .22; r.armL.rotation.z = -2.7 + q * .25; r.armR.rotation.z = 2.7 + q * .25;
    r.torso.rotation.z = q * .12; r.head.rotation.z = -q * .15; r.legL.rotation.x = q > 0 ? -q * .9 : 0; r.legR.rotation.x = q < 0 ? q * .9 : 0; }
  if (mode === 'point') { r.armR.rotation.x = -1.5; r.armR.rotation.z = .3; r.head.rotation.y = .3; }
  if (o.mouth !== undefined) r.mouth.scale.set(1, o.mouth, 1);
}

// PIDGE in 3D: the hidden pigeon (one shot per episode)
function pidge3d(parent, x, y, z, s = 1) {
  const g = group3(parent, x, y, z); g.scale.setScalar(s);
  const b = put(ball3(.18, '#8f99a6', {outline: .05}), 0, .18, 0, g); b.scale.set(1, .8, 1.3);
  put(ball3(.1, '#5aa48f'), 0, .3, .13, g); put(ball3(.09, '#8f99a6', {outline: .05}), 0, .38, .17, g);
  const bk = put(cone3(.03, .09, '#d9a35a'), 0, .37, .28, g); bk.rotation.x = Math.PI / 2;
  put(ball3(.02, '#22313f', {shadow: false}), .05, .4, .23, g); put(ball3(.02, '#22313f', {shadow: false}), -.05, .4, .23, g);
  [-.06, .06].forEach(xx => put(cyl3(.012, .012, .12, '#e88a9a'), xx, .05, 0, g));
  return g;
}

// ---------- logistics set pieces ----------
// semi truck: cab + trailer. o.axles (trailer axles, default 2), o.wheels18 shows the classic 18-wheel layout. Faces +x, length ~ 16 m
function semi3(o = {}) {
  const g = new THREE.Group(), cabCol = o.cab || '#e2483d', wheels = [];
  const cab = group3(g, 6.2, 0, 0);
  put(box3(2.4, 2.4, 2.5, cabCol, {outline: .015}), 0, 2.1, 0, cab); put(box3(1.2, 1.3, 2.4, cabCol, {outline: .015}), 1.6, 1.55, 0, cab);
  put(box3(.05, 1.0, 2.1, '#bfe3ff'), 1.21, 2.6, 0, cab); put(box3(.2, .5, 2.5, '#c6ccd2'), 2.25, .95, 0, cab);
  [-1, 1].forEach(sd => { put(cyl3(.09, .09, 2.6, '#c6ccd2'), -1.3, 2.6, sd * 1.15, cab); });
  const trailer = group3(g, -1.6, 0, 0);
  put(box3(12.5, 3.1, 2.55, o.trailer || '#f4f6f8', {outline: .01}), 0, 2.75, 0, trailer);
  put(box3(12.5, .25, 2.4, '#4a525a'), 0, 1.1, 0, trailer);
  if (o.label) { const tx = textTexture(o.label, o.labelCol || '#e2483d'); const p = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.6), new THREE.MeshBasicMaterial({map: tx, transparent: true}));
    p.position.set(0, 2.9, 1.285); trailer.add(p); const p2 = p.clone(); p2.position.z = -1.285; p2.rotation.y = Math.PI; trailer.add(p2); }
  const addAxle = (x, dual) => [-1, 1].forEach(sd => { const w = wheel3(.5, dual ? .55 : .3); w.position.set(x, .5, sd * (dual ? 1.0 : 1.1)); g.add(w); wheels.push(w); });
  addAxle(7.6, false); addAxle(5.4, true); addAxle(4.1, true);
  const ta = o.axles ?? 2; for (let k = 0; k < ta; k++) addAxle(-6.2 + k * 1.3, true);
  g.userData.wheels = wheels; g.userData.cab = cab; g.userData.trailer = trailer; return g;
}
function textTexture(text, color = '#22313f', bg = null, w = 1024, h = 200) {
  const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const x = c2.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.fillStyle = color; x.font = `900 ${h * .62}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4);
  const tx = new THREE.CanvasTexture(c2); tx.encoding = THREE.sRGBEncoding; return tx;
}
// cooling tower (the classic hourglass), glowing top
function coolingTower3(parent, x, z, s = 1) {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s); const pts = [];
  for (let k = 0; k <= 12; k++) { const y = k / 12 * 8, r = 2.2 + Math.pow((y - 5.5) / 5.5, 2) * 1.6; pts.push(new THREE.Vector2(r, y)); }
  put(mesh(new THREE.LatheGeometry(pts, 32), '#d8dde2', {outline: .01}), 0, 0, 0, g);
  put(cyl3(2.25, 2.25, .2, '#7dff8a', {glow: '#7dff8a', gi: 1.2}), 0, 7.95, 0, g);
  [-1, 1].forEach(sd => put(box3(5, .3, .1, '#e2483d'), 0, 6.6, sd * .01, g));
  return g;
}
function derrick3(parent, x, z, s = 1) {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = cyl3(.06, .06, 7.2, '#5b636b'); l.position.set(a * .8, 3.5, b * .8); l.rotation.set(b * .11, 0, -a * .11); g.add(l); });
  for (let k = 1; k < 6; k++) put(box3(1.9 - k * .25, .06, 1.9 - k * .25, '#5b636b'), 0, k * 1.15, 0, g);
  const beam = group3(g, 2.6, 1.9, 0); put(box3(3.4, .3, .3, '#2b3a67', {outline: .03}), 0, 0, 0, beam); put(box3(.5, .8, .4, '#2b3a67'), 1.7, -.3, 0, beam);
  put(box3(.4, 1.9, .4, '#f2c14e'), 2.6, .95, 0, g); g.userData.beam = beam; return g;
}
function refinery3(parent, x, z, s = 1) {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  [[-2, 0, 1.4, 2.8], [1.2, -.6, 1.0, 3.6], [2.6, 1.4, .7, 5.0]].forEach(([a, b, r, h]) => put(cyl3(r, r, h, '#c6ccd2', {outline: .015}), a, h / 2, b, g));
  put(cyl3(.12, .12, 7, '#5b636b'), -3.6, 3.5, 1.2, g); const fl = put(cone3(.35, 1.2, '#f28a2e', {glow: '#f28a2e', gi: 1.2}), -3.6, 7.5, 1.2, g); g.userData.flame = fl;
  [[-.4, 2.4], [1.9, 3.0]].forEach(([a, y]) => { const p = cyl3(.12, .12, 2.6, '#e2483d'); p.rotation.z = Math.PI / 2; p.position.set(a, y, 0); g.add(p); });
  return g;
}
function steelMill3(parent, x, z, s = 1) {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(box3(6, 3.4, 4, '#4f8fd9', {outline: .01}), 0, 1.7, 0, g); put(box3(6.2, .3, 4.2, '#2b3a67'), 0, 3.5, 0, g);
  [-1.8, 0, 1.8].forEach(a => put(cyl3(.35, .45, 3.2, '#8b939b', {outline: .02}), a, 5.1, -1.2, g));
  const r1 = cyl3(.5, .5, 3.2, '#5b636b'); r1.rotation.x = Math.PI / 2; r1.position.set(3.4, 1.1, 0); g.add(r1);
  const r2 = r1.clone(); r2.position.y = 2.1; g.add(r2); g.userData.rollers = [r1, r2];
  return g;
}
// bridge: two deck halves hinged at the middle so it can sag (sag in radians), span ~ 18 m along x
function bridge3(parent, x, z, o = {}) {
  const g = group3(parent, x, 0, z); const halves = [];
  [-1, 1].forEach(sd => { const h = group3(g, 0, 4, 0); put(box3(9, .5, 4.5, '#c9b99a', {outline: .01}), sd * 4.5, 0, 0, h);
    put(box3(9, .6, .15, '#8b939b'), sd * 4.5, .55, 2.2, h); put(box3(9, .6, .15, '#8b939b'), sd * 4.5, .55, -2.2, h); halves.push([h, sd]); });
  [-8.5, 8.5].forEach(a => put(box3(1.2, 4, 4.2, '#a89f92', {outline: .02}), a, 2, 0, g));
  g.userData.sag = (a) => halves.forEach(([h, sd]) => h.rotation.z = sd * a);
  return g;
}


// ---------- INDIA kit (from EP031): Indian roads, vehicles and street life ----------
// palette for hand-painted Indian truck art
const TRUCK_ART = ['#f28a2e', '#e2483d', '#f2c14e', '#2fb39a', '#4f8fd9', '#8e6bd1', '#1f9d55'];
function artTexture(base = '#f2c14e', seed = 1, w = 512, h = 256, words = null) {
  const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const x = c2.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let k = 0; k < 6; k++) { x.fillStyle = TRUCK_ART[(k + seed) % 7]; x.fillRect(0, k * h / 6 + h / 14, w, h / 30); }
  for (let k = 0; k < 9; k++) { const cx = (k + .5) * w / 9, cy = h * (.28 + .44 * ((k + seed) % 2));
    for (let j = 0; j < 8; j++) { x.fillStyle = TRUCK_ART[(j + k + seed) % 7]; x.beginPath(); x.ellipse(cx + Math.cos(j * .785) * h * .07, cy + Math.sin(j * .785) * h * .07, h * .05, h * .025, j * .785, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, h * .03, 0, 7); x.fill(); }
  if (words) { x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(w * .06, h * .3, w * .88, h * .4); x.fillStyle = '#e2483d'; x.font = `900 ${h * .2}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(words, w / 2, h / 2 + 3); }
  const tx = new THREE.CanvasTexture(c2); tx.encoding = THREE.sRGBEncoding; return tx;
}
function texMat(tx) { return REAL ? new THREE.MeshStandardMaterial({map: tx, roughness: .7, bumpMap: NOISE, bumpScale: .004}) : new THREE.MeshToonMaterial({map: tx, gradientMap: TOON}); }
function texBox(w, h, d, tx, side = '#f2c14e') { const m = mat(side); const t = texMat(tx);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, m, m, t, t]); b.castShadow = b.receiveShadow = true; return b; }   // texture on the ±z faces
// Indian highway truck: cab-over-engine, hand-painted body, 'HORN OK PLEASE' on the tail board, tassels and a lemon-chilli charm. Faces +x, ~9 m long
function indiaTruck3(o = {}) {
  const g = new THREE.Group(), wheels = [];
  const cab = group3(g, 3.0, 0, 0);
  const cabTx = artTexture(o.cab || '#f28a2e', 2);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.1, 2.4), [mat('#f28a2e'), mat('#f28a2e'), mat('#f28a2e'), mat('#f28a2e'), texMat(cabTx), texMat(cabTx)]); cb.castShadow = true; cb.position.y = 2.15; cab.add(cb);
  put(box3(.05, .9, 2.0, '#bfe3ff'), .91, 2.65, 0, cab); put(box3(.1, .35, 2.4, '#e2483d'), .92, 3.15, 0, cab);
  put(box3(.3, .45, 2.5, '#c6ccd2'), 1.0, .95, 0, cab);
  [-1, 1].forEach(sd => { put(ball3(.16, '#fff6c8', {glow: '#fff6c8'}), .95, 1.35, sd * .9, cab); for (let k = 0; k < 5; k++) put(cone3(.05, .22, '#22313f'), .95, .78, sd * (.35 + k * .12), cab); });
  const charm = group3(cab, .97, 1.9, 0); put(cyl3(.01, .01, .4, '#22313f'), 0, -.2, 0, charm); put(ball3(.08, '#f2e14e'), 0, -.42, 0, charm); for (let k = 0; k < 3; k++) { const c = cone3(.03, .18, '#1f9d55'); c.position.set(0, -.58 - k * .02, (k - 1) * .05); c.rotation.x = Math.PI; charm.add(c); }
  const body = group3(g, -1.6, 0, 0);
  const sideTx = artTexture('#f2c14e', 0, 1024, 256);
  const bx = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.6, 2.5), [mat('#e2483d'), mat('#e2483d'), mat('#3d6ea8'), mat('#7a5a3c'), texMat(sideTx), texMat(sideTx)]); bx.castShadow = true; bx.position.y = 2.0; body.add(bx);
  put(box3(7.0, .25, 2.45, '#4a525a'), 0, 1.1, 0, body);
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), texMat(artTexture('#f2c14e', 3, 512, 256, 'HORN OK PLEASE'))); tail.position.set(-3.51, 2.0, 0); tail.rotation.y = -Math.PI / 2; body.add(tail);
  if (o.tarp !== false) { const tp = mesh(new THREE.CylinderGeometry(1.25, 1.25, 6.8, 16, 1, false, 0, Math.PI), o.tarp || '#1f9d55', {outline: .01}); tp.rotation.z = Math.PI / 2; tp.rotation.y = 0; tp.position.y = 2.8; tp.scale.set(1, 1, .5); body.add(tp); }
  for (let k = 0; k < 7; k++) put(cone3(.06, .3, TRUCK_ART[k], {shadow: false}), -3.4 + k * 1.1, 1.0, 1.28, body);
  const addAxle = (x, dual) => [-1, 1].forEach(sd => { const w = wheel3(.52, dual ? .5 : .3); w.position.set(x, .52, sd * (dual ? 1.0 : 1.1)); g.add(w); wheels.push(w); });
  addAxle(3.2, false); addAxle(-3.0, true);
  if (o.fastag) g.userData.tag = put(box3(.02, .18, .3, '#ffffff', {glow: '#4f8fd9', gi: 0}), 3.93, 2.9, .6, g);
  g.userData.wheels = wheels; g.userData.charm = charm; return g;
}
// auto-rickshaw: yellow roof, green body, three wheels. Faces +x
function autoRickshaw3(o = {}) {
  const g = new THREE.Group(), body = o.body || '#1f9d55';
  put(box3(2.2, .9, 1.3, body, {outline: .02}), 0, .85, 0, g);
  put(box3(1.9, .16, 1.42, '#f2c14e', {outline: .03}), -.15, 2.1, 0, g); put(box3(1.6, .14, 1.3, '#f2c14e'), -.2, 2.22, 0, g);
  [[.75, .6], [.75, -.6], [-1.0, .6], [-1.0, -.6]].forEach(([a, b]) => put(cyl3(.03, .03, .8, '#22313f'), a, 1.7, b, g));
  put(box3(.05, .7, 1.1, '#bfe3ff'), 1.05, 1.6, 0, g);
  const wheels = [put(wheel3(.25, .16), 1.0, .25, 0, g), put(wheel3(.25, .16), -.7, .25, .6, g), put(wheel3(.25, .16), -.7, .25, -.6, g)];
  g.userData.wheels = wheels; return g;
}
// bull (also a cow with o.cow): white, humped, painted horns. Faces +x
function bull3(o = {}) {
  const g = new THREE.Group(), col = o.color || '#f4f1ea';
  const b = put(ball3(.6, col, {outline: .03}), 0, 1.25, 0, g); b.scale.set(1.6, .85, .8);
  put(ball3(.3, col), -.2, 1.75, 0, g);                                      // hump
  const head = group3(g, 1.0, 1.45, 0); put(box3(.55, .4, .42, col, {outline: .04}), .15, 0, 0, head);
  put(box3(.2, .2, .36, '#e9b9a6'), .45, -.1, 0, head);
  [-1, 1].forEach(sd => { const h = cone3(.06, .4, o.horn || '#f28a2e'); h.position.set(0, .3, sd * .17); h.rotation.x = -sd * .5; head.add(h);
    put(ball3(.035, '#22313f', {shadow: false}), .3, .08, sd * .19, head); });
  g.userData.legs = [[.6, .3], [.6, -.3], [-.6, .3], [-.6, -.3]].map(([x, z]) => { const p = group3(g, x, .95, z); put(cyl3(.1, .08, .95, col, {outline: .04}), 0, -.47, 0, p); put(box3(.16, .1, .16, '#5a4632'), 0, -.95, 0, p); return p; });
  if (o.shades) { const sg = box3(.06, .1, .46, '#22313f'); sg.position.set(.42, .1, 0); head.add(sg); }
  g.userData.head = head; return g;
}
function bullWalk(B, t, speed = 6) { B.userData.legs.forEach((l, k) => l.rotation.z = Math.sin(t * speed + (k % 2 ? Math.PI : 0) + (k > 1 ? Math.PI : 0)) * .35); B.userData.head.rotation.z = Math.sin(t * speed) * .05; }
// bullock cart: wooden bed, two big spoked wheels, shaft. Bull optional (o.bull). Faces +x
function bullockCart3(o = {}) {
  const g = new THREE.Group();
  put(box3(2.4, .14, 1.5, '#a8754a', {outline: .03}), 0, 1.0, 0, g);
  [-1, 1].forEach(sd => put(box3(2.4, .3, .06, '#8a5a32'), 0, 1.2, sd * .74, g));
  const sh = box3(2.2, .1, .1, '#8a5a32'); sh.position.set(1.9, 1.05, 0); g.add(sh);
  const wheels = [-1, 1].map(sd => { const w = new THREE.Group(), s2 = new THREE.Group(); w.add(s2); w.userData.spin = s2;
    const rim = mesh(new THREE.TorusGeometry(.75, .07, 8, 24), '#7a5a3c', {outline: .05}); s2.add(rim);
    for (let k = 0; k < 8; k++) { const sp = box3(.06, 1.5, .06, '#8a5a32'); sp.rotation.z = k * Math.PI / 8; s2.add(sp); }
    w.position.set(0, .8, sd * .9); g.add(w); return w; });
  if (o.sack) { const sk = put(ball3(.4, '#e9dcc0', {outline: .04}), -.3, 1.4, 0, g); sk.scale.set(1.2, .8, .9); }
  if (o.bull) { g.userData.bull = put(bull3({shades: o.shades}), 3.4, 0, 0, g); }
  g.userData.wheels = wheels; return g;
}
function neem3(parent, x, z, s = 1) { const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(cyl3(.2, .3, 2.2, '#6b4f3a'), 0, 1.1, 0, g); [[0, 2.8, 0, 1.3], [.8, 2.5, .3, .9], [-.8, 2.5, -.2, .9], [0, 3.4, .2, .9]].forEach(([a, b, c, r]) => put(ball3(r, '#3f9a4a', {outline: .02, seg: 12}), a, b, c, g)); return g; }
function hut3(parent, x, z, s = 1, wall = '#e8c9a0') { const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(box3(2.6, 1.8, 2.2, wall, {outline: .015}), 0, .9, 0, g); const roof = cone3(2.2, 1.3, '#b5532f', {seg: 4, outline: .015}); roof.position.y = 2.45; roof.rotation.y = Math.PI / 4; g.add(roof);
  put(box3(.05, 1.1, .7, '#7a5a3c'), 1.31, .55, 0, g); return g; }
// colourful city block: shop houses with balconies, plain signboards (no brands) and overhead wires
function cityBlock3(parent, x, z, n = 4, rotY = 0) { const g = group3(parent, x, 0, z); g.rotation.y = rotY;
  const walls = ['#f6c6a8', '#a8d8c8', '#f7e0a3', '#c9b8e8', '#f5a3a3', '#bfe0f5'], signs = ['CHAI', 'KIRANA', 'TAILOR', 'SWEETS', 'MOBILE', 'HARDWARE'];
  for (let k = 0; k < n; k++) { const h = 6 + (k * 7 % 4), bx = (k - (n - 1) / 2) * 4.2;
    put(box3(4.0, h, 3.5, walls[k % 6], {outline: .01}), bx, h / 2, 0, g);
    for (let f = 1; f < h / 3; f++) put(box3(3.0, .12, .8, '#8b939b'), bx, f * 3, 1.9, g);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .8), new THREE.MeshBasicMaterial({map: textTexture(signs[k % 6], '#ffffff', ['#e2483d', '#1f9d55', '#4f8fd9', '#8e6bd1'][k % 4], 680, 160)}));
    sp.position.set(bx, 2.6, 1.77); g.add(sp); }
  return g; }
function wires3(parent, x0, x1, y, z) { for (let k = 0; k < 3; k++) { const w = cyl3(.015, .015, x1 - x0, '#22313f', {shadow: false}); w.rotation.z = Math.PI / 2; w.position.set((x0 + x1) / 2, y + k * .25, z); parent.add(w); } }
// green highway sign (white text), e.g. sign3(root, 'DELHI 120 KM', x, z)
function sign3(parent, text, x, z, rotY = 0, col = '#1f7a4a') { const g = group3(parent, x, 0, z); g.rotation.y = rotY;
  [-1.6, 1.6].forEach(a => put(cyl3(.08, .08, 4.4, '#8b939b'), a, 2.2, 0, g));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.2), new THREE.MeshBasicMaterial({map: textTexture(text, '#ffffff', col, 1024, 260)})); p.position.set(0, 4.0, .05); g.add(p);
  return g; }
// toll plaza: canopy + booths + barrier arms (userData.arms[k].rotation.z lifts them)
function tollPlaza3(parent, x, z, lanes = 3) { const g = group3(parent, x, 0, z), arms = [];
  put(box3(5, .5, lanes * 4.2 + 1, '#f4f6f8', {outline: .01}), 0, 6.2, 0, g);
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(lanes * 4, .5), new THREE.MeshBasicMaterial({map: textTexture('TOLL PLAZA', '#ffffff', '#2b3a67', 1024, 128)})); tp.position.set(2.52, 6.2, 0); tp.rotation.y = Math.PI / 2; g.add(tp);
  for (let k = 0; k <= lanes; k++) { const lz = (k - lanes / 2) * 4.2; put(box3(1.6, 2.6, 1.1, '#e8eef2', {outline: .015}), 0, 1.3, lz, g); put(box3(1.7, .2, 1.2, '#e2483d'), 0, 2.7, lz, g);
    put(cyl3(.12, .12, 6, '#c6ccd2'), 0, 3, lz, g);
    if (k < lanes) { const a = group3(g, .9, 1.1, lz + .6); const bar = box3(.12, .12, 3.2, '#ffffff'); bar.position.z = 1.6; a.add(bar);
      for (let j = 0; j < 4; j++) put(box3(.13, .13, .35, '#e2483d'), 0, 0, .3 + j * .8, a); arms.push(a); } }
  g.userData.arms = arms; return g; }
// ---------- INDIA RAIL kit (from EP032): broad-gauge track, handcart, steam + electric locos, wagons, double-stack, overhead wires ----------
// All rolling stock faces +x and sits on track3 (rails at z = ±GAUGE/2, rail top y = RAIL_Y). userData.wheels for spinWheel; userData.len = length in m.
const GAUGE = 1.676, RAIL_Y = .32;   // Indian broad gauge (1,676 mm)
function track3(parent, len = 200, x = 0, z = 0, o = {}) {
  const g = group3(parent, x, 0, z);
  put(box3(len, .18, 3.4, o.ballast || '#a89f92', {shadow: false}), 0, .09, 0, g);
  for (let k = -len / 2; k < len / 2; k += .9) put(box3(.25, .1, 2.5, '#6b5a4a', {shadow: false}), k, .22, 0, g);
  [-1, 1].forEach(sd => put(box3(len, .1, .1, '#c6ccd2', {shadow: false}), 0, .28, sd * GAUGE / 2, g));
  return g;
}
const _railWheel = (g, x, wheels, r = .45) => [-1, 1].forEach(sd => { const w = wheel3(r, .14, '#5b636b', '#8b939b'); w.position.set(x, RAIL_Y + r, sd * GAUGE / 2); g.add(w); wheels.push(w); });
// wooden handcart (platform trolley) on four small steel wheels, with a sack and a crate
function handcart3(o = {}) {
  const g = new THREE.Group(), wheels = [];
  put(box3(2.4, .16, 2.0, '#a8754a', {outline: .03}), 0, RAIL_Y + .62, 0, g);
  [-1, 1].forEach(sd => put(box3(2.4, .26, .06, '#8a5a32'), 0, RAIL_Y + .82, sd * .97, g));
  const pole = box3(.08, .6, .08, '#8a5a32'); pole.position.set(-1.25, RAIL_Y + .95, 0); g.add(pole); put(box3(.08, .08, 1.4, '#8a5a32'), -1.25, RAIL_Y + 1.25, 0, g);
  [.8, -.8].forEach(x => _railWheel(g, x, wheels, .28));
  if (o.load !== false) { const sk = put(ball3(.38, '#e9dcc0', {outline: .04}), .4, RAIL_Y + 1.0, .2, g); sk.scale.set(1.2, .8, .9); put(crate3(.6), -.4, RAIL_Y + .7, -.3, g); }
  g.userData.wheels = wheels; g.userData.len = 2.4; return g;
}
// steam loco: black boiler, red chimney, cab, cow-catcher, big red driving wheels. userData.chimney = world-ish offset for puffs
function steamLoco3() {
  const g = new THREE.Group(), wheels = [];
  const b = cyl3(.85, .85, 4.2, '#2a2f36', {outline: .02}); b.rotation.z = Math.PI / 2; b.position.set(.6, RAIL_Y + 1.9, 0); g.add(b);
  put(cyl3(.88, .88, .25, '#e2483d'), .6, RAIL_Y + 1.9, 0, g).rotation.z = Math.PI / 2;
  put(cyl3(.25, .35, 1.0, '#e2483d', {outline: .04}), 2.1, RAIL_Y + 3.0, 0, g); put(ball3(.35, '#f2c14e', {outline: .04}), .9, RAIL_Y + 2.8, 0, g);
  put(box3(1.8, 2.3, 2.3, '#e2483d', {outline: .015}), -2.2, RAIL_Y + 2.1, 0, g); put(box3(2.0, .2, 2.5, '#2a2f36'), -2.2, RAIL_Y + 3.3, 0, g);
  put(box3(.05, .7, 1.6, '#bfe3ff'), -1.29, RAIL_Y + 2.5, 0, g);
  put(box3(5.6, .3, 2.2, '#22313f'), 0, RAIL_Y + .85, 0, g);
  const cc = cone3(.9, .9, '#c6ccd2', {seg: 4}); cc.rotation.z = -Math.PI / 2; cc.position.set(3.0, RAIL_Y + .6, 0); g.add(cc);
  [1.6, .1, -1.4].forEach(x => [-1, 1].forEach(sd => { const w = wheel3(.6, .14, '#e2483d', '#f2c14e'); w.position.set(x, RAIL_Y + .6, sd * GAUGE / 2); g.add(w); wheels.push(w); }));
  put(box3(3.4, .1, .1, '#c6ccd2'), .1, RAIL_Y + .6, GAUGE / 2 + .12, g);
  g.userData.wheels = wheels; g.userData.len = 6.2; g.userData.chimney = [2.1, RAIL_Y + 3.6, 0]; return g;
}
// electric loco: boxy red-and-cream body, two cabs, roof pantograph (userData.panto: scale.y 0..1 = lowered..raised)
function elecLoco3(o = {}) {
  const g = new THREE.Group(), wheels = [], col = o.color || '#e2483d';
  put(box3(9, 2.6, 2.9, col, {outline: .012}), 0, RAIL_Y + 2.3, 0, g); put(box3(9.02, .35, 2.92, '#f4f1ea'), 0, RAIL_Y + 1.6, 0, g);
  [-1, 1].forEach(sd => { put(box3(.05, .9, 2.2, '#bfe3ff'), sd * 4.51, RAIL_Y + 2.9, 0, g); put(ball3(.14, '#fff6c8', {glow: '#fff6c8'}), sd * 4.52, RAIL_Y + 1.7, .9, g); put(ball3(.14, '#fff6c8', {glow: '#fff6c8'}), sd * 4.52, RAIL_Y + 1.7, -.9, g); });
  put(box3(8.6, .3, 2.6, '#5b636b'), 0, RAIL_Y + 3.75, 0, g);
  const panto = group3(g, 1.6, RAIL_Y + 3.9, 0); const arm = box3(.08, 1.6, .08, '#22313f'); arm.position.y = .8; arm.rotation.z = .5; panto.add(arm);
  put(box3(.12, .06, 1.6, '#22313f'), .4, 1.55, 0, panto); g.userData.panto = panto;
  put(box3(9, .4, 2.4, '#22313f'), 0, RAIL_Y + .85, 0, g);
  [3.2, 2.1, -2.1, -3.2].forEach(x => _railWheel(g, x, wheels, .5));
  if (o.label) { const p = new THREE.Mesh(new THREE.PlaneGeometry(4, .7), new THREE.MeshBasicMaterial({map: textTexture(o.label, '#ffffff', null, 1024, 180), transparent: true})); p.position.set(0, RAIL_Y + 2.6, 1.46); g.add(p); }
  g.userData.wheels = wheels; g.userData.len = 9; return g;
}
// shipping container (no brands): len 6 (20 ft) or 12 (40 ft) m, ribbed sides
function container3(col = '#4f8fd9', len = 6, ribs = true) {
  const g = new THREE.Group(); put(box3(len, 2.55, 2.44, col, {outline: .012}), 0, 1.28, 0, g);
  if (ribs) for (let k = -len / 2 + .5; k < len / 2; k += .7) [-1, 1].forEach(sd => put(box3(.08, 2.3, .04, '#22313f', {shadow: false, opacity: .18}), k, 1.28, sd * 1.23, g));
  return g;
}
const CONT_COLS = ['#4f8fd9', '#e2483d', '#2fb39a', '#f28a2e', '#8e6bd1', '#f2c14e', '#1f9d55'];
// freight wagon: o.kind 'open' (box wagon with coal/stone), 'flat' (container flat: o.stack 0/1/2 containers high, 12 m)
function wagon3(o = {}) {
  const g = new THREE.Group(), wheels = [], len = o.len || 12, k0 = o.seed || 0;
  put(box3(len, .35, 2.4, '#5b636b', {outline: .015}), 0, RAIL_Y + 1.0, 0, g);
  if (o.kind === 'open') { put(box3(len, 1.8, 2.9, o.color || '#8a5a32', {outline: .012}), 0, RAIL_Y + 2.05, 0, g); put(box3(len - .3, .3, 2.6, '#2a2f36'), 0, RAIL_Y + 2.85, 0, g); }
  const stack = o.stack ?? 0, conts = [];
  for (let s = 0; s < stack; s++) { const c = put(container3(CONT_COLS[(k0 * 2 + s) % 7], len - .4, o.ribs !== false), 0, RAIL_Y + 1.18 + s * 2.6, 0, g); conts.push(c); }
  [len / 2 - 1.4, len / 2 - 2.4, -len / 2 + 2.4, -len / 2 + 1.4].forEach(x => _railWheel(g, x, wheels, .42));
  g.userData.wheels = wheels; g.userData.len = len; g.userData.conts = conts; return g;
}
// blue passenger coach (generic), 12 m
function coach3(col = '#3d6ea8') {
  const g = new THREE.Group(), wheels = [];
  put(box3(12, 2.8, 2.9, col, {outline: .012}), 0, RAIL_Y + 2.4, 0, g); put(box3(12.02, .3, 2.92, '#f4f1ea'), 0, RAIL_Y + 2.9, 0, g);
  for (let k = -5; k <= 5; k += 1.1) [-1, 1].forEach(sd => put(box3(.7, .6, .04, '#bfe3ff', {shadow: false}), k, RAIL_Y + 2.45, sd * 1.46, g));
  put(box3(12, .4, 2.4, '#22313f'), 0, RAIL_Y + .85, 0, g);
  [4.6, 3.6, -3.6, -4.6].forEach(x => _railWheel(g, x, wheels, .42));
  g.userData.wheels = wheels; g.userData.len = 12; return g;
}
// a train: loco + n wagons, couplings 0.6 m. Returns group with userData.cars [{obj, x}], userData.len
function train3(parent, loco, cars, x = 0, z = 0) {
  const g = group3(parent, x, 0, z); let cx = loco.userData.len / 2; const list = [];
  [loco, ...cars].forEach(c => { const L = c.userData.len; c.position.x = cx - L / 2; g.add(c); list.push(c); cx -= L + .6; });
  g.userData.cars = list; g.userData.len = loco.userData.len / 2 - cx; return g;   // front of loco at x = +len0/2
}
const spinTrain = (tr, dist) => tr.userData.cars.forEach(c => c.userData.wheels.forEach(w => spinWheel(w, dist / .45)));
// overhead-wire mast (OHE): pole + cantilever arm + contact wire along x at height h (wire is drawn by wire3 once per scene)
function mast3(parent, x, z, h = 6.2, side = 1) {
  const g = group3(parent, x, 0, z); put(cyl3(.14, .18, h + .8, '#8b939b', {outline: .03}), 0, (h + .8) / 2, 0, g);
  const a = box3(.12, .12, Math.abs(side) * 2.6, '#8b939b'); a.position.set(0, h + .3, -side * 1.3); g.add(a); return g;
}
function wire3(parent, x0, x1, y, z = 0) { const w = cyl3(.025, .025, x1 - x0, '#22313f', {shadow: false}); w.rotation.z = Math.PI / 2; w.position.set((x0 + x1) / 2, y, z); parent.add(w); return w; }
// joke rocket (never a real fact): body + nose + fins + glowing flame (userData.flame scale.y = thrust)
function rocket3(col = '#f4f1ea') {
  const g = new THREE.Group(); const b = cyl3(.55, .55, 3.2, col, {outline: .03}); b.rotation.z = -Math.PI / 2; g.add(b);
  const n = cone3(.55, 1.2, '#e2483d', {outline: .03}); n.rotation.z = -Math.PI / 2; n.position.x = 2.2; g.add(n);
  [0, 1, 2, 3].forEach(k => { const f = box3(.9, .06, .7, '#e2483d'); f.position.set(-1.3, Math.cos(k * Math.PI / 2) * .6, Math.sin(k * Math.PI / 2) * .6); f.rotation.x = k * Math.PI / 2; g.add(f); });
  const fl = cone3(.5, 2.2, '#f28a2e', {glow: '#f28a2e', gi: 1.3, shadow: false}); fl.rotation.z = Math.PI / 2; fl.position.x = -2.7; const fg = group3(g, 0, 0, 0); fg.add(fl); g.userData.flame = fg;
  return g;
}
function envIndia(root, kind = 'village') {
  if (kind === 'village') { sky3('#ffcf8a', '#fff1d6'); ground3(root, '#d9b37a');
    [[-9, -9], [10, -12], [-17, -4], [16, -3], [2, -24]].forEach(([x, z], k) => neem3(root, x, z, 1 + (k % 2) * .3));
    hut3(root, -6, -14, 1.2); hut3(root, 7, -18, 1.1, '#f1d7b0'); cloud3(root, 9, 17, -40, 1.6); }
  if (kind === 'city') { sky3('#9fd8ff', '#fff3dc'); ground3(root, '#c9b48e'); road3(root, 300, 10, 0, 0, Math.PI / 2);
    cityBlock3(root, -2, -10, 6); cityBlock3(root, 4, 12, 5, Math.PI); wires3(root, -14, 14, 6.5, -7.5); }
  if (kind === 'highway') { sky3('#8fd3ff', '#fff3dc'); ground3(root, '#b9c97a'); road3(root, 400, 9, 0, 0, Math.PI / 2);
    for (let k = -8; k < 9; k++) put(box3(1.8, .3, .4, k % 2 ? '#22313f' : '#f2c14e', {shadow: false}), k * 2, .15, 5, root);
    [[-14, -10], [12, -12], [-24, -6], [26, -8], [0, -22]].forEach(([x, z], k) => neem3(root, x, z, 1.1)); }
}

// ---------- INDIA PORT kit (from EP033): Kerala coast, sea, fishing boat, jetty, breakwater, quay crane, container ship, joke sea monster ----------
// Sea surface is y = 0. coast3 puts land behind z = zEdge (top at y = .6) and sea in front (+z). Boats and ships face +x.
function sea3(parent, col = '#2f8fd0', size = 600) {
  const g = mesh(new THREE.PlaneGeometry(size, size), col, {shadow: false}); g.rotation.x = -Math.PI / 2; parent.add(g); const crests = [];
  for (let k = 0; k < 46; k++) { const c = put(box3(1.6 + rand(k) * 1.6, .05, .16, '#d8f1ff', {shadow: false}), (rand(k + 1) - .5) * 90, .03, rand(k + 2) * 70 - 4, parent); crests.push(c); }
  g.userData.crests = crests; return g;
}
function driveSea(sea, t) { sea.userData.crests.forEach((c, k) => { c.scale.x = Math.max(.05, .55 + .45 * Math.sin(t * 2.2 + k * 1.7)); }); }
function coast3(parent, zEdge = -3, kind = 'beach') {
  const b = box3(400, 3, 200, kind === 'quay' ? '#c9c4b8' : '#e3c58f', {shadow: false}); b.position.set(0, -.9, zEdge - 100); parent.add(b);
  if (kind === 'quay') { put(box3(400, .06, .45, '#f2c14e', {shadow: false}), 0, .62, zEdge - .4, parent); put(box3(400, 1.4, .3, '#8b939b', {shadow: false}), 0, -.1, zEdge + .05, parent); }
  return b;
}
// Kerala-style wooden fishing boat: pointed, upturned ends, painted stripe. ~5.6 m
function fishBoat3(o = {}) {
  const g = new THREE.Group(), col = o.color || '#2fb39a', body = group3(g, 0, .35, 0);
  put(box3(4.0, .8, 1.4, col, {outline: .02}), 0, .2, 0, body); put(box3(4.02, .16, 1.42, '#f2c14e', {shadow: false}), 0, .48, 0, body);
  put(box3(3.6, .08, 1.1, '#8a5a32'), 0, .57, 0, body);
  [-1, 1].forEach(sd => { const tip = cone3(.72, 1.5, col, {seg: 4, outline: .02}); tip.rotation.z = -sd * Math.PI / 2 + sd * .25; tip.rotation.x = Math.PI / 4; tip.scale.set(1, 1, .7); tip.position.set(sd * 2.6, .42, 0); body.add(tip); });
  g.userData.body = body; return g;
}
// wooden jetty running along z (from z0 out to z1) at x, deck top ~ y + .09
function jetty3(parent, x, z0, z1, w = 2.4, y = 1.1) {
  const g = group3(parent, x, 0, 0), L = z1 - z0, zc = (z0 + z1) / 2;
  put(box3(w, .18, L, '#a8754a', {outline: .02}), 0, y, zc, g);
  for (let z = z0 + .5; z < z1; z += 2.2) [-1, 1].forEach(sd => put(cyl3(.12, .12, y + 2, '#7a5a3c'), sd * (w / 2 - .1), y / 2 - 1, z, g));
  for (let z = z0; z < z1; z += .7) put(box3(w + .02, .19, .04, '#8a5a32', {shadow: false}), 0, y + .005, z, g);
  return g;
}
// breakwater: a line of big rocks along x at z (userData.rocks for drop-in animation)
function breakwater3(parent, x0, x1, z, n = 18, s = 1) { const g = group3(parent, 0, 0, 0), rocks = [];
  for (let k = 0; k < n; k++) rocks.push(rock3(g, lerp(x0, x1, k / (n - 1)), z + (rand(k) - .5) * 1.2, (1.1 + rand(k + 4) * .5) * s, k % 3 ? '#9aa1a8' : '#868d95'));
  g.userData.rocks = rocks; return g; }
// ship-to-shore quay crane: legs on the quay, boom out over the water along +z. craneHang(c, z, drop) moves trolley + spreader
function quayCrane3(parent, x, z, s = 1, col = '#e2483d') {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  [[-2.6, -3], [2.6, -3], [-2.6, 3], [2.6, 3]].forEach(([a, b]) => put(box3(.5, 14, .5, col, {outline: .02}), a, 7, b, g));
  [-3, 3].forEach(b => put(box3(5.7, .6, .6, col), 0, 3, b, g)); [-2.6, 2.6].forEach(a => put(box3(.6, .7, 7, col), a, 14, 0, g));
  const boom = group3(g, 0, 15, 0); put(box3(1.6, .8, 32, col, {outline: .015}), 0, 0, 7, boom);
  put(box3(2.4, 1.6, 2.4, '#f4f1ea', {outline: .02}), 0, -1.2, -3, boom); put(box3(.5, 6, .5, col), 0, 3, -1.5, boom);
  [-1, 1].forEach(sd => { const st = cyl3(.06, .06, 13, '#22313f', {shadow: false}); st.position.set(sd * .6, 3, 5); st.rotation.x = 1.1; boom.add(st); });
  const trolley = group3(boom, 0, -.6, 12); put(box3(1.4, .5, 1.4, '#22313f'), 0, 0, 0, trolley);
  const cable = put(cyl3(.04, .04, 1, '#22313f', {shadow: false}), 0, -.5, 0, trolley);
  const spreader = group3(trolley, 0, -6, 0); put(box3(6.2, .25, .5, '#f2c14e', {outline: .04}), 0, 0, 0, spreader);
  g.userData = {boom, trolley, cable, spreader}; craneHang(g, 12, 6); return g;
}
function craneHang(c, z, drop) { const u = c.userData; u.trolley.position.z = z; u.spreader.position.y = -drop; u.cable.scale.y = Math.max(.01, drop); u.cable.position.y = -drop / 2; }
function hullGeo(L, B, h) { const s = new THREE.Shape(); s.moveTo(-L / 2, -B / 2); s.lineTo(L / 2 - B, -B / 2); s.quadraticCurveTo(L / 2, -B / 2, L / 2 + B * .35, 0);
  s.quadraticCurveTo(L / 2, B / 2, L / 2 - B, B / 2); s.lineTo(-L / 2, B / 2); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: false}); geo.rotateX(-Math.PI / 2); return geo; }
// container ship (no brands): hull with red bottom paint, rows of 6 m containers, white bridge at the stern. y = 0 is the waterline; o.draft below it
function containerShip3(o = {}) {
  const g = new THREE.Group(), L = o.len || 40, B = o.beam || 7, h = o.h || 6, dr = o.draft || 2.5, st = o.stack ?? 2, conts = [];
  const hull = mesh(hullGeo(L, B, h), o.color || '#2b3a67', {outline: .008}); hull.position.y = -dr; g.add(hull);
  const red = mesh(hullGeo(L + .04, B + .04, dr * .8), '#c0392b', {shadow: false}); red.position.y = -dr - .01; g.add(red);
  const top = h - dr, across = Math.max(1, Math.floor(B / 2.6));
  for (let x = -L / 2 + 8.5, k = 0; x < L / 2 - B * .8; x += 6.4) for (let j = 0; j < across; j++) for (let s = 0; s < st; s++, k++)
    conts.push(put(container3(CONT_COLS[(k * 3 + j) % 7], 6, false), x, top + s * 2.55, (j - (across - 1) / 2) * 2.5, g));
  put(box3(4, 6, B - 1, '#f4f1ea', {outline: .015}), -L / 2 + 3, top + 3, 0, g); put(box3(4.4, .3, B + .6, '#f4f1ea'), -L / 2 + 3.4, top + 5.4, 0, g);
  for (let k = -1; k <= 1; k++) put(box3(.05, .6, 1.2, '#bfe3ff', {shadow: false}), -L / 2 + 5.03, top + 4.6, k * 1.6, g);
  put(cyl3(.6, .7, 2.2, '#e2483d', {outline: .03}), -L / 2 + 2, top + 7, 0, g);
  g.userData = {conts, top, len: L}; return g;
}
// joke sea monster (never a real fact): three humps, a long neck, a friendly head. userData.neck (bend with rotation.z/x), userData.head
function seaMonster3(o = {}) {
  const g = new THREE.Group(), col = o.color || '#3fbf7f';
  for (let k = 0; k < 3; k++) put(mesh(new THREE.TorusGeometry(1.2 - k * .15, .55 - k * .06, 10, 20, Math.PI), col, {outline: .02}), -3.2 - k * 2.8, 0, 0, g);
  const neck = group3(g, 0, -1, 0); put(cyl3(.6, .85, 7, col, {outline: .02}), 0, 3.5, 0, neck);
  const head = group3(neck, 0, 7.4, .2); put(ball3(1.15, col, {outline: .03}), 0, 0, 0, head); const sn = put(ball3(.8, col), 0, -.35, 1.0, head); sn.scale.set(1.15, .7, 1);
  [-1, 1].forEach(sd => { put(ball3(.34, '#ffffff', {outline: .05}), sd * .5, .5, .85, head); put(ball3(.16, '#22313f', {shadow: false}), sd * .5, .52, 1.17, head);
    put(ball3(.07, '#1d2733', {shadow: false}), sd * .25, -.3, 1.78, head); const sp = cone3(.22, .7, '#f2c14e'); sp.position.set(sd * .45, 1.15, -.2); head.add(sp); });
  for (let k = 0; k < 4; k++) { const sp = cone3(.25, .6, '#f2c14e'); sp.position.set(0, 1.5 + k * 1.4, -.65); sp.rotation.x = -.6; neck.add(sp); }
  g.userData = {neck, head}; return g;
}
function envPort(root, kind = 'village') {
  sky3('#8fd3ff', '#fff3dc'); const sea = sea3(root); coast3(root, -3, kind === 'port' ? 'quay' : 'beach');
  [[-14, -8], [-8, -13], [11, -9], [18, -14], [3, -19], [-23, -16], [26, -10]].forEach(([x, z], k) => palm3(root, x, z, 1.3 + (k % 2) * .3));
  if (kind === 'village') { hut3(root, -4.5, -10, 1.1, '#f1d7b0'); hut3(root, 6.5, -15, 1.0); }
  return sea;
}

// ---------- INDIA AIRPORT kit (from EP034): kite, cargo plane, runway with approach lights, fog, joke giant fan, landing radio beams ----------
// Runways run along x; planes face +x and land toward +x (threshold at the runway's -x end).
// fog3(near, far, col): thick winter fog. Call every frame in draw() to animate it (sky3 sets a light default).
function fog3(near, far, col = '#d5dbe0') { S3.fog = new THREE.Fog(col, Math.max(.1, near), Math.max(near + 1, far)); }
// diamond kite with a tail of bows; userData.string end is at the kite's bottom (0,-1.1,0)
function kite3(col = '#e2483d') {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(0, 1.1); s.lineTo(.75, .2); s.lineTo(0, -1.1); s.lineTo(-.75, .2); s.closePath();
  const k = mesh(new THREE.ShapeGeometry(s), col, {shadow: false}); k.material.side = THREE.DoubleSide; g.add(k);
  const k2 = mesh(new THREE.ShapeGeometry(s), '#f2c14e', {shadow: false}); k2.material = k2.material.clone(); k2.material.side = THREE.DoubleSide; k2.scale.setScalar(.45); k2.position.set(0, .05, .01); g.add(k2);
  put(box3(.04, 2.2, .04, '#7a5a3c', {shadow: false}), 0, 0, -.02, g); put(box3(1.5, .04, .04, '#7a5a3c', {shadow: false}), 0, .2, -.02, g);
  const tail = group3(g, 0, -1.1, 0); g.userData.tail = tail;
  for (let k3 = 0; k3 < 5; k3++) put(box3(.22, .12, .05, ['#4f8fd9', '#f2c14e', '#2fb39a'][k3 % 3], {shadow: false}), 0, -.35 - k3 * .35, 0, tail);
  return g;
}
// a thin line from a to b (world coords), re-aimed each frame with aimLine(l, a, b)
function line3(parent, col = '#22313f') { const l = cyl3(.02, .02, 1, col, {shadow: false, seg: 6}); parent.add(l); return l; }
function aimLine(l, a, b) { const A = v3(...a), B = v3(...b), d = B.clone().sub(A), L = d.length();
  l.position.copy(A).add(B).multiplyScalar(.5); l.scale.set(1, Math.max(.001, L), 1); l.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); }
// parcel (cardboard box with tape), w metres
function parcel3(w = .6) { return crate3(w, '#d9a56a'); }
// generic cargo plane (no airline, no brand): white body, blue belly stripe, swept wings, 2 engines, T-tail-free classic tail.
// ~16 m long, faces +x. userData.gear (scale.y 0..1 = up..down), userData.fans (engine fans, spin rotation.x), userData.top = roof height
function cargoPlane3(o = {}) {
  const g = new THREE.Group(), col = o.color || '#f4f6f8', fans = [], Y = 2.2;
  const body = cyl3(1.15, 1.15, 12, col, {outline: .012, seg: 28}); body.rotation.z = Math.PI / 2; body.position.y = Y; g.add(body);
  const nose = ball3(1.15, col, {outline: .02, seg: 28}); nose.scale.set(1.7, 1, 1); nose.position.set(6, Y, 0); g.add(nose);
  const tailc = cone3(1.15, 3.6, col, {outline: .02, seg: 28}); tailc.rotation.z = Math.PI / 2; tailc.position.set(-7.8, Y + .35, 0); tailc.scale.set(1, 1, .9); g.add(tailc);
  put(box3(12, .32, 2.34, o.stripe || '#4f8fd9', {shadow: false}), 0, Y - .45, 0, g);
  put(box3(.9, .45, 1.6, '#22313f', {shadow: false}), 7.0, Y + .45, 0, g);                      // cockpit windows
  for (let k = -4; k <= 3; k++) [-1, 1].forEach(sd => put(box3(.35, .35, .05, '#bfe3ff', {shadow: false}), k * 1.2, Y + .35, sd * 1.13, g));
  const wingS = new THREE.Shape(); wingS.moveTo(1.6, 0); wingS.lineTo(-1.6, 0); wingS.lineTo(-3.4, 8); wingS.lineTo(-2.2, 8); wingS.closePath();
  [-1, 1].forEach(sd => { const w = mesh(new THREE.ExtrudeGeometry(wingS, {depth: .22, bevelEnabled: false}), col, {outline: .02}); w.rotation.x = sd * Math.PI / 2; w.position.set(.6, Y - .5, 0); if (sd > 0) w.position.y += .22; g.add(w);
    const eng = group3(g, .6, Y - 1.3, sd * 3.6); const c = cyl3(.62, .55, 2.2, '#c6ccd2', {outline: .03}); c.rotation.z = Math.PI / 2; eng.add(c);
    const f = group3(eng, 1.12, 0, 0); put(cyl3(.5, .5, .05, '#22313f', {shadow: false}), 0, 0, 0, f).rotation.z = Math.PI / 2;
    for (let b = 0; b < 3; b++) { const bl = box3(.04, .9, .14, '#e8eef2', {shadow: false}); bl.rotation.x = b * Math.PI / 3; f.add(bl); } fans.push(f);
    const stab = box3(1.6, .14, 3.4, col, {outline: .03}); stab.position.set(-8.2, Y + .6, sd * 1.9); stab.rotation.y = -sd * .3; g.add(stab); });
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(-2.6, 0); fin.lineTo(-3.4, 3.2); fin.lineTo(-2.3, 3.2); fin.closePath();
  const fm = mesh(new THREE.ExtrudeGeometry(fin, {depth: .2, bevelEnabled: false}), o.fin || '#e2483d', {outline: .03}); fm.position.set(-6.6, Y + .6, -.1); g.add(fm);
  const gear = group3(g, 0, Y - 1.1, 0);
  [[5, 0], [-.6, 1.3], [-.6, -1.3]].forEach(([x, z]) => { put(box3(.14, 1.0, .14, '#8b939b'), x, -.5, z, gear); const w = wheel3(.32, .22); w.position.set(x, -.85, z); gear.add(w); });
  g.userData = {gear, fans, top: Y + 1.15, finTop: [-9.6, Y + 3.8, 0]}; return g;
}
// runway along x: asphalt, centre line, threshold piano keys at x0, edge lights, approach-light bars before x0 (userData.lights, userData.approach)
function runway3(parent, x0 = -40, len = 120, w = 9, z = 0) {
  const g = group3(parent, 0, 0, z), lights = [], approach = [];
  put(mesh(new THREE.PlaneGeometry(len, w), '#4a525a', {shadow: false}), x0 + len / 2, .02, 0, g).rotation.x = -Math.PI / 2;
  for (let x = x0 + 8; x < x0 + len - 2; x += 6) put(mesh(new THREE.PlaneGeometry(3, .25), '#f4f1e6', {shadow: false}), x, .03, 0, g).rotation.x = -Math.PI / 2;
  for (let k = -3; k <= 3; k++) put(mesh(new THREE.PlaneGeometry(3.2, .6), '#f4f1e6', {shadow: false}), x0 + 2.2, .03, k * 1.15, g).rotation.x = -Math.PI / 2;
  for (let x = x0; x <= x0 + len; x += 5) [-1, 1].forEach(sd => lights.push(put(ball3(.16, '#fff3c4', {glow: '#fff3c4', gi: 1.4, shadow: false}), x, .2, sd * (w / 2 + .3), g)));
  for (let k = 1; k <= 7; k++) { const bar = group3(g, x0 - k * 4, 0, 0); put(box3(.12, .5, 4, '#5b636b'), 0, .25, 0, bar);
    for (let j = -2; j <= 2; j++) put(ball3(.18, '#ffffff', {glow: '#ffffff', gi: 1.6, shadow: false}), 0, .6, j * .8, bar); approach.push(bar); }
  g.userData = {lights, approach, x0, len}; return g;
}
// joke giant fan (never a real fact): ring + 3 blades on a tower. userData.blades (spin rotation.x). Faces +x, hub at height 11*s
function giantFan3(parent, x, z, s = 1) {
  const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(box3(1.4, 11, 1.4, '#8b939b', {outline: .02}), 0, 5.5, 0, g); put(box3(5, .6, 5, '#5b636b'), 0, .3, 0, g);
  const head = group3(g, .4, 11, 0); const ring = mesh(new THREE.TorusGeometry(6, .35, 10, 40), '#e2483d', {outline: .03}); ring.rotation.y = Math.PI / 2; head.add(ring);
  const blades = group3(head, .3, 0, 0); put(ball3(.9, '#f2c14e', {outline: .04}), 0, 0, 0, blades);
  for (let k = 0; k < 3; k++) { const b = box3(.2, 5.4, 1.8, '#e8eef2', {outline: .03}); b.position.y = 2.8; const arm = group3(blades, 0, 0, 0); arm.rotation.x = k * Math.PI * 2 / 3; b.rotation.y = .35; arm.add(b); }
  g.userData.blades = blades; return g;
}
// landing radio beams (schematic): localiser = vertical green sheet along the runway centre line (left/right),
// glide path = sloping orange sheet rising back from the touchdown point (up/down). Both extend toward -x from xT.
// userData.loc / userData.gp scale.y 0..1 to grow them; angle exaggerated for clarity
function ilsBeams3(parent, xT, len = 70, slope = .16, z = 0) {
  const g = group3(parent, 0, 0, z);
  const mk = col => new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false, fog: false});
  const loc = group3(g, xT, 0, 0); const lp = new THREE.Mesh(new THREE.PlaneGeometry(len, 16), mk('#2fd37a')); lp.position.set(-len / 2, 8, 0); loc.add(lp);
  const gp = group3(g, xT, 0, 0); const gpp = new THREE.Mesh(new THREE.PlaneGeometry(len, 14), mk('#f28a2e')); gpp.rotation.x = -Math.PI / 2; gpp.position.set(-len / 2, 0, 0); gp.add(gpp); gp.rotation.z = -slope;
  [[xT + 60, 0], [xT + 4, 7]].forEach(([x, zz], k) => { const a = group3(g, x, 0, zz); put(box3(.6, 1.4, k ? .6 : 6, k ? '#f28a2e' : '#2fd37a', {outline: .03}), 0, .7, 0, a);
    put(box3(.2, 2.6, .2, '#8b939b'), 0, 2.1, 0, a); });
  g.userData = {loc, gp, slope, xT}; return g;
}
// height of the glide path above the ground at x (matches ilsBeams3's slope)
const gpY = (B, x) => Math.max(0, (B.userData.xT - x) * Math.tan(B.userData.slope));
function envAirport(root, kind = 'fog') {
  if (kind === 'fog') sky3('#c9d0d6', '#e3e7ea'); else sky3('#9fd8ff', '#fff3dc');
  ground3(root, kind === 'fog' ? '#a9b48a' : '#b9c97a');
  const rw = runway3(root, -40, 140, 10, 0);
  [[-30, -22], [-8, -26], [16, -22], [40, -28], [62, -21], [-52, -24]].forEach(([x, z], k) => neem3(root, x, z, 1.2 + (k % 2) * .3));
  sign3(root, 'DELHI', 8, -10);
  const tw = group3(root, 30, 0, -16); put(cyl3(1.2, 1.6, 14, '#e8e2d6', {outline: .012}), 0, 7, 0, tw); put(cyl3(2.6, 2.2, 2.2, '#8fc8e8', {outline: .02}), 0, 15, 0, tw); put(cyl3(2.8, 2.8, .4, '#5b636b'), 0, 16.3, 0, tw);
  return rw;
}

// ---------- INDIA DAIRY kit (from EP035, milk train): cow, brass pot, milk can, bulk milk cooler, milk tanker truck,
// rail milk tanker wagon, kadhai (big wok) and a joke glacier. No brands. Vehicles face +x like the rest of the kit.
// cow: a bull3 in white with brown patches and short curved horns
function cow3(o = {}) {
  const g = bull3({color: o.color || '#f7f3ea', horn: '#d9c7a0'});
  [[.25, 1.35, .42, .28], [-.45, 1.2, -.42, .32], [-.6, 1.4, .3, .22]].forEach(([x, y, z, r]) => { const p = put(ball3(r, '#8a5a32', {shadow: false}), x, y, z, g); p.scale.set(1, .7, .35); });
  put(ball3(.16, '#f2a7b5', {outline: .04}), -.55, .72, 0, g);   // udder
  return g;
}
// shiny brass lota/pot (round belly, narrow neck, lip). ~.4 m tall. userData.milk = white disc at the mouth
function brassPot3(s = 1) {
  const pts = [[0, 0], [.12, 0], [.2, .06], [.24, .16], [.22, .26], [.12, .32], [.1, .36], [.15, .4], [.15, .42]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.Group(); const m = mesh(new THREE.LatheGeometry(pts, 28), '#e0a93a', {outline: .03}); m.material = mat('#e0a93a', {glow: '#7a5212', gi: .25}); m.material.side = THREE.DoubleSide; g.add(m);
  g.userData.milk = put(cyl3(.13, .13, .02, '#ffffff', {shadow: false}), 0, .39, 0, g); g.scale.setScalar(s); return g;
}
// aluminium milk can (village churn): body, shoulder, neck, lid. ~.75 m
function milkCan3(col = '#c6ccd2') {
  const g = new THREE.Group(); put(cyl3(.24, .24, .5, col, {outline: .03}), 0, .25, 0, g); put(cyl3(.12, .24, .15, col, {outline: .03}), 0, .57, 0, g);
  put(cyl3(.12, .12, .1, col), 0, .69, 0, g); put(cyl3(.15, .15, .05, '#8b939b', {outline: .04}), 0, .76, 0, g);
  put(cyl3(.245, .245, .04, '#8b939b', {shadow: false}), 0, .15, 0, g); return g;
}
// bulk milk cooler: horizontal stainless tank on legs + compressor box + glowing temperature panel (userData.panel: re-texture with setPanel)
function bmc3() {
  const g = new THREE.Group(); const t = cyl3(1.1, 1.1, 3.4, '#dfe6ec', {outline: .015, seg: 32}); t.rotation.z = Math.PI / 2; t.position.y = 1.6; t.material = mat('#dfe6ec', {glow: '#7f9fb5', gi: .15}); g.add(t);
  [-1, 1].forEach(sd => { const c = cyl3(1.12, 1.12, .12, '#b8c2ca', {seg: 32}); c.rotation.z = Math.PI / 2; c.position.set(sd * 1.0, 1.6, 0); g.add(c); });
  [[-1.2, .7], [-1.2, -.7], [1.2, .7], [1.2, -.7]].forEach(([x, z]) => put(cyl3(.07, .07, .6, '#8b939b'), x, .3, z, g));
  put(cyl3(.3, .3, .3, '#c6ccd2', {outline: .04}), 0, 2.8, 0, g);   // manhole lid
  put(box3(1.0, 1.0, .8, '#4f8fd9', {outline: .02}), 2.3, .5, 0, g);   // compressor
  for (let k = 0; k < 4; k++) put(box3(.02, .7, .6, '#22313f', {shadow: false, opacity: .35}), 2.81, .5, -.25 + k * .17, g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .5), new THREE.MeshBasicMaterial({map: textTexture('+30°C', '#e2483d', '#101820', 512, 200)})); p.position.set(0, 1.6, 1.13); g.add(p);
  g.userData.panel = p; return g;
}
function setPanel(p, text, col) { const k = text + col; if (p.userData.k === k) return; p.userData.k = k; p.material.map = textTexture(text, col, '#101820', 512, 200); p.material.needsUpdate = true; }
// road milk tanker: cab-over truck + insulated stainless tank with 'MILK' on the side. ~9 m, faces +x
function milkTruck3(o = {}) {
  const g = new THREE.Group(), wheels = [], cabCol = o.cab || '#f4f1ea';
  const cab = group3(g, 3.0, 0, 0); put(box3(1.8, 2.1, 2.4, cabCol, {outline: .015}), 0, 2.15, 0, cab); put(box3(.05, .9, 2.0, '#bfe3ff'), .91, 2.65, 0, cab);
  put(box3(.1, .3, 2.42, '#4f8fd9'), .92, 1.55, 0, cab); put(box3(.3, .45, 2.5, '#c6ccd2'), 1.0, .95, 0, cab);
  [-1, 1].forEach(sd => put(ball3(.16, '#fff6c8', {glow: '#fff6c8', gi: o.lights ? 1.6 : .8}), .95, 1.35, sd * .9, cab));
  const tk = cyl3(1.15, 1.15, 6.6, '#dfe6ec', {outline: .015, seg: 28}); tk.rotation.z = Math.PI / 2; tk.position.set(-1.6, 2.3, 0); tk.material = mat('#dfe6ec', {glow: '#7f9fb5', gi: .15}); g.add(tk);
  [-1, 1].forEach(sd => { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .9), new THREE.MeshBasicMaterial({map: textTexture('MILK', '#4f8fd9', null, 1024, 260), transparent: true}));
    p.position.set(-1.6, 2.3, sd * 1.16); if (sd < 0) p.rotation.y = Math.PI; g.add(p); });
  put(box3(6.8, .25, 2.2, '#4a525a'), -1.6, 1.1, 0, g);
  const addAxle = (x, dual) => [-1, 1].forEach(sd => { const w = wheel3(.52, dual ? .5 : .3); w.position.set(x, .52, sd * (dual ? 1.0 : 1.1)); g.add(w); wheels.push(w); });
  addAxle(3.2, false); addAxle(-3.0, true); addAxle(-4.2, true);
  g.userData.wheels = wheels; return g;
}
// rail milk tanker wagon (stainless, 'MILK'), sits on track3 like wagon3. len 12
function milkWagon3(o = {}) {
  const g = new THREE.Group(), wheels = [], len = o.len || 12;
  put(box3(len, .35, 2.4, '#5b636b', {outline: .015}), 0, RAIL_Y + 1.0, 0, g);
  const tk = cyl3(1.35, 1.35, len - .6, '#dfe6ec', {outline: .012, seg: 28}); tk.rotation.z = Math.PI / 2; tk.position.y = RAIL_Y + 2.5; tk.material = mat('#dfe6ec', {glow: '#7f9fb5', gi: .15}); g.add(tk);
  put(cyl3(.35, .35, .3, '#b8c2ca'), 0, RAIL_Y + 3.9, 0, g);
  [-1, 1].forEach(sd => { const p = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.0), new THREE.MeshBasicMaterial({map: textTexture('MILK', '#4f8fd9', null, 1024, 260), transparent: true}));
    p.position.set(0, RAIL_Y + 2.5, sd * 1.36); if (sd < 0) p.rotation.y = Math.PI; g.add(p); });
  [len / 2 - 1.4, len / 2 - 2.4, -len / 2 + 2.4, -len / 2 + 1.4].forEach(x => _railWheel(g, x, wheels, .42));
  g.userData.wheels = wheels; g.userData.len = len; return g;
}
// kadhai: big black wok on a brick stove, cream kheer inside
function kadhai3() {
  const g = new THREE.Group(); put(box3(2.2, .8, 2.2, '#b5532f', {outline: .02}), 0, .4, 0, g);
  const pts = [[0, 0], [.6, .02], [1.0, .2], [1.2, .5], [1.25, .55]].map(([x, y]) => new THREE.Vector2(x, y));
  const w = mesh(new THREE.LatheGeometry(pts, 32), '#2a2f36', {outline: .02}); w.material = w.material.clone(); w.material.side = THREE.DoubleSide; w.position.y = .8; g.add(w);
  put(cyl3(1.12, 1.12, .04, '#fbeed2', {shadow: false}), 0, 1.22, 0, g); put(box3(.12, .1, .9, '#2a2f36'), 1.35, 1.3, 0, g); put(box3(.12, .1, .9, '#2a2f36'), -1.35, 1.3, 0, g);
  return g;
}
// joke glacier (never a real fact): stacked icy blocks; scale.y it down to melt
function glacier3(s = 1) {
  const g = new THREE.Group();
  [[0, 1.6, 0, 2.2], [1.6, 1.0, .6, 1.4], [-1.5, 1.1, -.4, 1.5], [.4, 2.9, -.2, 1.3], [-.6, .7, 1.2, 1.0]].forEach(([x, y, z, r], k) => {
    const b = mesh(new THREE.DodecahedronGeometry(r, 0), k % 2 ? '#d6f1ff' : '#b8e4fb', {outline: .02}); b.material = mat(k % 2 ? '#d6f1ff' : '#b8e4fb', {glow: '#9fd8ff', gi: .35}); b.position.set(x, y, z); b.rotation.set(k, k * 2, 0); g.add(b); });
  put(cone3(.5, 1.0, '#ffffff', {outline: .03}), .4, 4.3, -.2, g);   // snow cap
  g.scale.setScalar(s); return g;
}

// ---------- INDIA DABBA kit (EP036): Mumbai lunch relay. Steel tiffin, bicycle, joke catapult, 40-tiffin crate, station platform, fish ----------
// steel tiffin (dabba): 3 stacked tiers + lid + carry handle, ~0.36 m tall. o.code = {col, num, mark} paints the lid code (colour band, number on the lid, mark below it)
function tiffin3(o = {}) {
  const g = new THREE.Group(), steel = '#c9d0d6';
  for (let k = 0; k < 3; k++) { put(cyl3(.13, .12, .1, steel, {outline: .05, seg: 20}), 0, .06 + k * .105, 0, g); put(cyl3(.135, .135, .015, '#9aa3ab', {shadow: false, seg: 20}), 0, .11 + k * .105, 0, g); }
  const lid = group3(g, 0, .33, 0); put(cyl3(.1, .135, .05, steel, {outline: .05, seg: 20}), 0, 0, 0, lid);
  const h = mesh(new THREE.TorusGeometry(.09, .014, 6, 16, Math.PI), '#8b939b'); h.position.y = .03; lid.add(h);
  [-1, 1].forEach(sd => put(box3(.02, .3, .03, '#8b939b', {shadow: false}), sd * .14, .2, 0, g));
  if (o.code) { put(cyl3(.137, .137, .04, o.code.col, {shadow: false, seg: 20}), 0, .27, 0, g);
    if (o.code.num) { const c2 = document.createElement('canvas'); c2.width = c2.height = 256; const x = c2.getContext('2d');
      x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#22313f'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `900 120px ${FONT}`; x.fillText(o.code.num, 128, 96); x.font = `900 64px ${FONT}`; x.fillText(o.code.mark || '', 128, 196);
      const tx = new THREE.CanvasTexture(c2); tx.encoding = THREE.sRGBEncoding;
      const p = new THREE.Mesh(new THREE.CircleGeometry(.1, 24), new THREE.MeshBasicMaterial({map: tx})); p.rotation.x = -Math.PI / 2; p.position.y = .026; lid.add(p); } }
  g.userData.lid = lid; return g;
}
// cheap tiffin for crowds (hundreds on screen): 2 meshes. col = lid-band colour (null = plain steel)
function tiffinLite(col = null) { const g = new THREE.Group(); put(cyl3(.13, .12, .32, '#c9d0d6', {seg: 10}), 0, .16, 0, g);
  put(cyl3(.135, .135, .05, col || '#9aa3ab', {seg: 10, shadow: false}), 0, .28, 0, g); return g; }
// bicycle facing +x, rider seat at ~1.0 m. userData.wheels for spinWheel(w, dist / .33)
function bicycle3(col = '#2b3a67') {
  const g = new THREE.Group(), wheels = [];
  [.55, -.55].forEach(x => { const w = wheel3(.33, .05, '#22313f', '#c6ccd2'); w.position.set(x, .33, 0); g.add(w); wheels.push(w); });
  const bar = (x, y, len, rz) => { const b = box3(len, .05, .05, col, {outline: .04}); b.position.set(x, y, 0); b.rotation.z = rz; g.add(b); };
  bar(0, .55, 1.0, .1); bar(-.3, .5, .6, 1.1); bar(.35, .55, .5, -1.1); bar(-.42, .4, .3, 0);
  put(box3(.26, .05, .12, '#22313f'), -.15, .86, 0, g); put(box3(.05, .05, .55, '#5b636b'), .5, .95, 0, g);
  g.userData.wheels = wheels; return g;
}
// JOKE prop (never a real fact): wooden catapult; userData.arm rotation.z from -1.0 (cocked) to +.6 (fired); cup at arm tip
function catapult3() {
  const g = new THREE.Group(); put(box3(2.4, .25, 1.2, '#8a5a32', {outline: .03}), 0, .2, 0, g);
  [-1, 1].forEach(sd => { const u = box3(.18, 1.4, .18, '#a8754a', {outline: .03}); u.position.set(-.2, 1.0, sd * .45); g.add(u); });
  put(box3(.2, .2, 1.1, '#7a5a3c'), -.2, 1.6, 0, g);
  const arm = group3(g, .2, .5, 0); put(box3(2.4, .14, .16, '#a8754a', {outline: .03}), -1.1, 0, 0, arm);
  const cup = put(cyl3(.25, .15, .18, '#7a5a3c', {outline: .04}), -2.3, .12, 0, arm);
  [0, 1, 2].forEach(k => put(ball3(.22, '#3a3f45', {seg: 10}), .7 + k * .1, .25 + (k % 2) * .2, (k - 1) * .3, g));   // counterweight stones
  g.userData.arm = arm; g.userData.cup = cup; return g;
}
// long wooden crate (tray) holding 40 tiffins (4 x 10), 1.7 x 0.6 m. cols = lid colours to cycle
function dabbaCrate3(cols = ['#e2483d'], lite = true) {
  const g = new THREE.Group(); put(box3(1.72, .12, .64, '#a8754a', {outline: .03}), 0, .06, 0, g);
  [-1, 1].forEach(sd => put(box3(1.72, .18, .04, '#8a5a32'), 0, .15, sd * .31, g));
  for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) put(tiffinLite(cols[(i + j) % cols.length]), -.77 + i * .171, .12, -.225 + j * .15, g).scale.setScalar(.55);
  return g;
}
// suburban station platform along x at z, 1 m high, canopy + yellow station board (o.name). Edge faces +z
function platform3(parent, x, z, len = 40, o = {}) {
  const g = group3(parent, x, 0, z);
  put(box3(len, 1.0, 6, '#cfc6b4', {outline: .005}), 0, .5, 0, g); put(box3(len, .03, .35, '#f2c14e', {shadow: false}), 0, 1.01, 2.7, g);
  for (let k = -len / 2 + 3; k < len / 2; k += 7) { put(cyl3(.12, .12, 4, '#2fb39a'), k, 3, -1.5, g); }
  put(box3(len, .25, 4.6, '#2fb39a', {outline: .005}), 0, 5.1, -.6, g);
  if (o.name) { const b = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshBasicMaterial({map: textTexture(o.name, '#22313f', '#f2c14e', 1024, 220)}));
    b.position.set(o.nameX || 0, 4.2, 1.6); g.add(b); }
  return g;
}
// Mumbai-style local train coach colours (generic, no operator branding)
const LOCAL_COLS = ['#8e3b46', '#f2e6c8'];
// cartoon fish (faces +x)
function fish3(col = '#f28a2e') { const g = new THREE.Group(); const b = put(ball3(.4, col, {outline: .04}), 0, 0, 0, g); b.scale.set(1.4, 1, .7);
  const tl = cone3(.3, .5, col, {outline: .04, seg: 4}); tl.rotation.z = Math.PI / 2; tl.position.x = -.7; g.add(tl); g.userData.tail = tl;
  put(ball3(.09, '#ffffff', {shadow: false}), .35, .12, .22, g); put(ball3(.05, '#22313f', {shadow: false}), .39, .13, .27, g); return g; }
// 3D point -> canvas px (call after cam()); for HUD elements that follow an object
// ---------- INDIA SUGAR kit (EP037): cut sugarcane, cane bundles and piles, standing cane field, tractor + trolley, sugar mill ----------
// cane stalks are thin jointed canes (~2.6 m) lying along x unless stood up. Colours: fresh '#9cc84a', dry '#c9b46a'.
// one cane stalk standing along +y: jointed shaft + a tuft of leaves (o.leaves=false for a cut, trimmed stalk)
function caneStalk3(len = 2.6, o = {}) { const g = new THREE.Group(), col = o.col || '#9cc84a';
  put(cyl3(.035, .04, len, col, {outline: .06, seg: 10}), 0, len / 2, 0, g);
  for (let y = .3; y < len - .1; y += .32) put(cyl3(.045, .045, .03, '#6f8f2e', {seg: 10, shadow: false}), 0, y, 0, g);
  if (o.leaves !== false) for (let k = 0; k < 5; k++) { const l = box3(.06, .9, .012, '#5fae3e', {shadow: false}); l.position.set(0, len + .25, 0); l.rotation.set(Math.sin(k * 2.1) * .7, k * 1.26, Math.cos(k * 1.3) * .7); g.add(l); }
  return g; }
// instanced pile of cut cane lying along x: w (along x), d (along z), layers. userData.mat lets a scene recolour it (wilting);
// userData.setCount(n) shows only the first n stalks (a pile that shrinks or grows)
function canePile3(parent, x, z, d = 3, layers = 5, len = 2.6) {
  const per = Math.floor(d / .09), n = per * layers; const geo = new THREE.CylinderGeometry(.04, .045, len, 8); geo.rotateZ(Math.PI / 2);
  const m = new THREE.MeshToonMaterial({color: '#9cc84a', gradientMap: TOON}); const im = new THREE.InstancedMesh(geo, m, n); const q = new THREE.Object3D();
  const slope = per / (2 * layers + 2); let k = 0; for (let l = 0; l < layers; l++) { for (let i = 0; i < per; i++) { const inRow = i >= l * slope && i < per - l * slope;
    q.position.set((rand(k + 7) - .5) * .5, .05 + l * .075, -d / 2 + i * .09); q.rotation.set(0, (rand(k + 3) - .5) * .12, 0); q.scale.setScalar(inRow ? 1 : .0001); q.updateMatrix(); im.setMatrixAt(k++, q.matrix); } }
  im.castShadow = im.receiveShadow = true; const g = group3(parent, x, 0, z); g.add(im);
  g.userData.mat = m; g.userData.setCount = c => { im.count = Math.max(0, Math.min(n, Math.round(c))); }; g.userData.n = n; return g; }
// bundle of trimmed cane tied with two rope rings, ~2.4 m along x
function caneBundle3(len = 2.4) { const g = new THREE.Group();
  for (let k = 0; k < 9; k++) { const s = cyl3(.035, .04, len, '#9cc84a', {seg: 8, outline: .05}); s.rotation.z = Math.PI / 2; s.position.set((rand(k) - .5) * .2, .1 + Math.floor(k / 3) * .07, (k % 3 - 1) * .075); g.add(s); }
  [-.6, .6].forEach(x => { const r = cyl3(.14, .14, .06, '#c99a5a', {seg: 12}); r.rotation.z = Math.PI / 2; r.position.set(x, .17, 0); g.add(r); }); return g; }
// standing cane field: instanced green canes in rows (w along x, d along z), height h. Cheap enough for a background.
function caneField3(parent, x, z, w = 20, d = 12, h = 3.0) {
  const nx = Math.floor(w / .55), nz = Math.floor(d / .7), n = nx * nz; const geo = new THREE.CylinderGeometry(.03, .04, h, 6); geo.translate(0, h / 2, 0);
  const im = new THREE.InstancedMesh(geo, mat('#7fb23e'), n); const lv = new THREE.InstancedMesh(new THREE.ConeGeometry(.35, 1.2, 5), mat('#4f9a3a'), n); const q = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const xx = -w / 2 + i * .55 + (rand(k) - .5) * .2, zz = -d / 2 + j * .7 + (rand(k + 9) - .5) * .2, sc = .85 + rand(k + 4) * .3;
    q.position.set(xx, 0, zz); q.rotation.set((rand(k + 2) - .5) * .12, 0, (rand(k + 5) - .5) * .12); q.scale.set(1, sc, 1); q.updateMatrix(); im.setMatrixAt(k, q.matrix);
    q.position.set(xx, h * sc + .2, zz); q.rotation.set(Math.PI, rand(k) * 3, 0); q.scale.set(1, 1, 1); q.updateMatrix(); lv.setMatrixAt(k, q.matrix); k++; }
  const g = group3(parent, x, 0, z); g.add(im); g.add(lv); im.castShadow = true; return g; }
// Indian farm tractor: red hood, big rear wheels, small front wheels, seat, exhaust stack. Faces +x, ~3.4 m. userData.rear / front wheel lists, userData.seat
function tractor3(o = {}) { const g = new THREE.Group(), col = o.color || '#d9302c';
  put(box3(1.9, .75, .8, col, {outline: .02}), .7, 1.15, 0, g); put(box3(.12, .55, .7, '#3a3f45'), 1.66, 1.1, 0, g);
  put(box3(.9, .5, 1.1, '#3a3f45', {outline: .02}), -.5, .95, 0, g);
  put(box3(.5, .12, .5, '#22313f'), -.6, 1.55, 0, g); put(box3(.12, .5, .5, '#22313f'), -.85, 1.8, 0, g);   // seat
  const sw = cyl3(.2, .2, .04, '#22313f'); sw.rotation.z = .9; sw.position.set(-.15, 1.85, 0); g.add(sw); put(cyl3(.03, .03, .4, '#22313f'), -.05, 1.65, 0, g);
  put(cyl3(.06, .06, 1.0, '#5b636b', {outline: .06}), 1.1, 1.95, .25, g);   // exhaust
  [-1, 1].forEach(sd => put(box3(.9, .08, .5, col), -.5, 1.62, sd * .85, g));   // mudguards
  const rear = [-1, 1].map(sd => put(wheel3(.78, .45, '#2a2a2a', '#f2c14e'), -.5, .78, sd * .85, g));
  const front = [-1, 1].map(sd => put(wheel3(.42, .25, '#2a2a2a', '#f2c14e'), 1.35, .42, sd * .55, g));
  [-1, 1].forEach(sd => put(ball3(.1, '#fff6c8', {glow: '#fff6c8', gi: .6}), 1.62, 1.35, sd * .28, g));
  g.userData.rear = rear; g.userData.front = front; g.userData.seat = [-.6, 1.62, 0]; return g; }
function spinTractor(T, dist) { T.userData.rear.forEach(w => spinWheel(w, dist / .78)); T.userData.front.forEach(w => spinWheel(w, dist / .42)); }
// two-wheel farm trolley (hitched behind a tractor at x = +2.1). o.cane: a load of cut cane stacked high over the sides
function trolley3(o = {}) { const g = new THREE.Group(), col = o.color || '#2f7fbf';
  put(box3(3.6, .2, 2.0, '#4a525a', {outline: .02}), 0, .95, 0, g);
  [-1, 1].forEach(sd => put(box3(3.6, .7, .08, col, {outline: .02}), 0, 1.4, sd * .98, g)); [-1, 1].forEach(sd => put(box3(.08, .7, 2.0, col, {outline: .02}), sd * 1.78, 1.4, 0, g));
  const hitch = box3(1.0, .1, .1, '#3a3f45'); hitch.position.set(2.2, .95, 0); g.add(hitch);
  const wheels = [-1, 1].map(sd => put(wheel3(.55, .35), 0, .55, sd * 1.1, g));
  if (o.cane) { const ld = group3(g, 0, 1.05, 0), geo = new THREE.CylinderGeometry(.045, .05, 4.0, 6); geo.rotateZ(Math.PI / 2);
    const im = new THREE.InstancedMesh(geo, mat(o.dry ? '#c9b46a' : '#9cc84a'), 7 * 18); const q = new THREE.Object3D(); let k = 0;
    for (let l = 0; l < 7; l++) for (let i = 0; i < 18 - l; i++) { q.position.set((rand(l * 20 + i) - .5) * .3, l * .09, -.8 + i * .095 + l * .045); q.updateMatrix(); im.setMatrixAt(k++, q.matrix); }
    im.count = k; im.castShadow = true; ld.add(im); g.userData.load = ld; }
  g.userData.wheels = wheels; return g; }
// sugar mill: big shed, smaller boiler house, tall chimney on a pivot at its base (userData.chimney: rotate .z to topple it),
// 'SUGAR MILL' board, gate posts. o.wheels: joke giant wagon wheels (userData.giantWheels). ~16 m wide
function sugarMill3(parent, x, z, s = 1, o = {}) { const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(box3(10, 6, 7, '#f1e6cf', {outline: .008}), 0, 3, 0, g); const rf = box3(10.4, .5, 7.4, '#8b939b'); rf.position.set(0, 6.2, 0); g.add(rf);
  for (let k = -3; k <= 3; k += 2) put(box3(1.2, 1.2, .05, '#6f8fa8'), k, 4, 3.52, g);
  put(box3(5, 4, 5, '#d9c8a8', {outline: .01}), 7.2, 2, -.5, g);
  const ch = group3(g, 7.2, 4, -.5); put(cyl3(.55, .8, 9, '#b5532f', {outline: .02}), 0, 4.5, 0, ch); [2, 5, 8].forEach(y => put(cyl3(.6 - y * .01, .6 - y * .01, .25, '#f4f1ea', {shadow: false}), 0, y, 0, ch));
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2), new THREE.MeshBasicMaterial({map: textTexture('SUGAR MILL', '#ffffff', '#1f7a4a', 1024, 180)})); sb.position.set(0, 5.2, 3.53); g.add(sb);
  [-2.5, 2.5].forEach(a => put(box3(.5, 2.4, .5, '#c9c4b8', {outline: .02}), a, 1.2, 6.5, g));
  if (o.wheels) g.userData.giantWheels = [[-4, 3.8], [4, 3.8], [-4, -3.8], [4, -3.8]].map(([a, b]) => { const w = wheel3(2.2, 1.0, '#5a3d24', '#a8754a'); w.position.set(a, 2.2, b); g.add(w); return w; });
  g.userData.chimney = ch; return g; }
// chai: steel tumbler on a saucer with a little milky tea; ~.12 m (scale up for close-ups)
function chai3() { const g = new THREE.Group(); put(cyl3(.12, .1, .02, '#c6ccd2'), 0, .01, 0, g); put(cyl3(.06, .045, .14, '#dfe6ec', {outline: .05}), 0, .09, 0, g);
  put(cyl3(.055, .055, .01, '#c98d55', {shadow: false}), 0, .15, 0, g); return g; }

// ---------- INDIA MOUNTAIN kit (from EP038): Himalayan peaks, snow, a mule, hairpin road on a slope, tunnel portal + bore, cars, giant joke hairdryer ----------
// snowy peak: rock cone + snow cap. userData.cap (snow cone, scale up to "bury" the peak)
function mountain3(parent, x, z, s = 1, o = {}) { const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(cone3(10, 14, o.rock || '#8a8f99', {seg: 7, outline: .006}), 0, 7, 0, g);
  const cap = put(cone3(4.4, 6.2, '#f7fbff', {seg: 7}), 0, 11.0, 0, g); cap.rotation.y = .2; g.userData.cap = cap; return g; }
// snowfall: n white flakes drifting down over an area; driveSnow(l, t, cx, cz, on)
function makeSnow(parent, n = 260, area = 26, h = 16) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({color: 0xffffff, size: .16, transparent: true, opacity: .95})); parent.add(p); p.userData = {n, area, h}; return p; }
function driveSnow(p, t, cx = 0, cz = 0, on = 1, cy = 0) { const {n, area, h} = p.userData, a = p.geometry.attributes.position.array;
  for (let k = 0; k < n; k++) a.set([cx + (rand(k) - .5) * area + Math.sin(t * .9 + k) * .4, cy + h - ((t * 1.6 + rand(k + 900) * h) % h), cz + (rand(k + 500) - .5) * area], k * 3);
  p.geometry.attributes.position.needsUpdate = true; p.visible = on > 0; }
// mule: brown, long ears, short mane, no hump. Faces +x. Same userData.legs/head as bull3, so bullWalk() works
function mule3(o = {}) { const g = new THREE.Group(), col = o.color || '#8a6a4f';
  const b = put(ball3(.55, col, {outline: .03}), 0, 1.2, 0, g); b.scale.set(1.5, .8, .7);
  const neck = put(cyl3(.18, .26, .8, col, {outline: .04}), .72, 1.55, 0, g); neck.rotation.z = -.6;
  const head = group3(g, 1.05, 1.85, 0); put(box3(.55, .3, .3, col, {outline: .04}), .18, 0, 0, head); put(box3(.18, .22, .28, '#5a4632'), .45, -.04, 0, head);
  [-1, 1].forEach(sd => { const e = cone3(.07, .42, col); e.position.set(-.05, .32, sd * .1); e.rotation.x = -sd * .25; head.add(e); put(ball3(.035, '#22313f', {shadow: false}), .2, .06, sd * .16, head); });
  put(box3(.6, .12, .06, '#3b2a1c'), .55, 1.75, 0, g).rotation.z = -.6;   // mane
  const tail = put(cyl3(.04, .08, .6, '#3b2a1c'), -.85, 1.1, 0, g); tail.rotation.z = .5;
  if (o.saddle) put(box3(.7, .3, .9, '#b5532f', {outline: .03}), -.05, 1.62, 0, g);
  g.userData.legs = [[.5, .25], [.5, -.25], [-.5, .25], [-.5, -.25]].map(([x, z]) => { const p = group3(g, x, .9, z); put(cyl3(.08, .07, .9, col, {outline: .04}), 0, -.45, 0, p); put(box3(.14, .1, .14, '#22313f'), 0, -.9, 0, p); return p; });
  g.userData.head = head; return g; }
// hairpin road on a mountain slope rising away from camera (slope angle a, radians). levels zig-zag segments of half-width span.
// Returns group with userData.segs (road boxes, in build order) and userData.pt(k, f) = world point f (0..1) along segment k (for driving along it)
function hairpinRoad3(parent, x, z, o = {}) { const g = group3(parent, x, 0, z), a = o.a || .55, c = 1 / Math.tan(a), lv = o.levels || 6, sp = o.span || 7, dy = o.rise || 2.2, w = o.w || 1.8;
  const slope = mesh(new THREE.PlaneGeometry(sp * 2 + 14, (lv * dy + 6) / Math.sin(a)), o.rock || '#9a8f80', {shadow: false}); slope.rotation.x = -(Math.PI / 2 - a);
  slope.position.set(0, (lv * dy + 6) / 2, -(lv * dy + 6) / 2 * c); g.add(slope);
  const P = k => { const y = k * dy, xx = (k % 2 ? 1 : -1) * sp; return v3(xx, y + .12, -y * c + .12); }, segs = [];
  for (let k = 0; k < lv; k++) { const A = P(k), B = P(k + 1), L = A.distanceTo(B); const s3 = box3(w, .14, L, '#59636e', {shadow: false});
    s3.position.copy(A.clone().add(B).multiplyScalar(.5)); s3.quaternion.setFromUnitVectors(v3(0, 0, 1), B.clone().sub(A).normalize()); g.add(s3); segs.push(s3);   // box length (z) runs A -> B
    const bend = put(cyl3(w * .62, w * .62, .14, '#59636e', {shadow: false, seg: 16}), B.x, B.y, B.z, g); bend.rotation.x = a * .0; segs.push(bend); }
  g.userData = {segs, a, c, pt: (k, f) => { const A = P(k), B = P(k + 1); return g.localToWorld(A.clone().lerp(B, clamp(f))); }}; return g; }
// tunnel portal in a rock face: concrete frame, dark horseshoe mouth, a row of lights inside. Mouth faces +z, centred at x, road level y=0
function tunnelPortal3(parent, x, z, s = 1, label = 'TUNNEL') { const g = group3(parent, x, 0, z); g.scale.setScalar(s);
  put(box3(26, 14, 6, '#8a8f99', {outline: .006}), 0, 7, -3.2, g);                      // rock face
  put(box3(11, 8.4, .8, '#d6d9dc', {outline: .01}), 0, 4.2, .1, g);                       // concrete portal
  const hole = put(cyl3(3.6, 3.6, .9, '#121820', {seg: 32, shadow: false}), 0, 3.4, .2, g); hole.rotation.x = Math.PI / 2; hole.scale.z = 1;
  put(box3(7.2, 3.4, .92, '#121820', {shadow: false}), 0, 1.7, .2, g);
  for (let k = 0; k < 6; k++) put(ball3(.16, '#ffd27a', {glow: '#ffb84a', gi: 1.6, shadow: false}), 0, 6.2, -.4 - k * 1.2, g);
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.0), new THREE.MeshBasicMaterial({map: textTexture(label, '#ffffff', '#1f7a4a', 1024, 160)})); sp.position.set(0, 7.6, .56); g.add(sp);
  return g; }
// tunnel bore seen from inside, running along -z from z0: horseshoe walls, road, ceiling lights, orange SOS phone boxes every `gap` m on the left wall.
// userData.phones = phone boxes (scale them in), userData.fans = ceiling fan rotors
function tunnelBore3(parent, len = 120, gap = 15) { const g = group3(parent, 0, 0, 0);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, len, 32, 1, true, Math.PI / 2, Math.PI), mat('#cfd3d6')); tube.material = tube.material.clone(); tube.material.side = THREE.BackSide;
  tube.rotation.x = Math.PI / 2; tube.rotation.y = Math.PI / 2 * 0; tube.position.set(0, 1.2, -len / 2); tube.rotation.z = 0; g.add(tube);
  [-1, 1].forEach(sd => put(box3(.4, 1.4, len, '#bfc4c8'), sd * 4.8, .7, -len / 2, g));
  const rd = mesh(new THREE.PlaneGeometry(8, len), '#4a525b', {shadow: false}); rd.rotation.x = -Math.PI / 2; rd.position.set(0, .02, -len / 2); g.add(rd);
  for (let k = 0; k < len; k += 4) { put(box3(.2, .03, 2, '#f4f1e6', {shadow: false}), 0, .04, -k, g); put(ball3(.14, '#fff2c8', {glow: '#ffe08a', gi: 1.8, shadow: false}), 0, 6.1, -k, g); }
  const phones = [], fans = [];
  for (let k = 6; k < len; k += gap) { const p = group3(g, -4.5, 0, -k); put(box3(.5, 2.0, 1.2, '#f28a2e', {outline: .03}), 0, 1.0, 0, p);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .45), new THREE.MeshBasicMaterial({map: textTexture('SOS', '#ffffff', '#e2483d', 400, 180)})); lbl.position.set(.27, 1.55, 0); lbl.rotation.y = Math.PI / 2; p.add(lbl); phones.push(p); }
  for (let k = 20; k < len; k += 40) { const f = group3(g, 0, 5.4, -k); put(cyl3(.9, .9, 2.6, '#8b939b', {outline: .02}), 0, 0, 0, f).rotation.x = Math.PI / 2;
    const rot = group3(f, 0, 0, 1.35); for (let j = 0; j < 4; j++) { const b = box3(.2, .8, .05, '#22313f'); b.position.y = .4; const arm = group3(rot, 0, 0, 0); arm.rotation.z = j * Math.PI / 2; arm.add(b); } fans.push(rot); }
  g.userData = {phones, fans}; return g; }
// small hatchback, faces +x, ~3.8 m. userData.wheels
function car3(col = '#e2483d') { const g = new THREE.Group(); put(box3(3.8, .8, 1.7, col, {outline: .02}), 0, .75, 0, g); put(box3(2.0, .7, 1.5, '#cfe8f7', {outline: .02}), -.3, 1.5, 0, g);
  put(box3(2.04, .12, 1.56, col), -.3, 1.88, 0, g); const wheels = []; [[1.2, .8], [1.2, -.8], [-1.2, .8], [-1.2, -.8]].forEach(([x, zz]) => { const w = wheel3(.36, .22); w.position.set(x, .36, zz); g.add(w); wheels.push(w); });
  put(box3(.05, .2, .4, '#ffe08a', {glow: '#ffe08a'}), 1.91, .85, .55, g); put(box3(.05, .2, .4, '#ffe08a', {glow: '#ffe08a'}), 1.91, .85, -.55, g); g.userData.wheels = wheels; return g; }
// room heater (box with glowing bars); userData.bars glow
function heater3() { const g = new THREE.Group(); put(box3(.6, .7, .3, '#f4f1ea', {outline: .04}), 0, .35, 0, g); const bars = [];
  for (let k = 0; k < 3; k++) bars.push(put(box3(.46, .05, .04, '#ff7a3a', {glow: '#ff6a2a', gi: 1.4, shadow: false}), 0, .2 + k * .15, .16, g)); put(box3(.6, .06, .36, '#8b939b'), 0, .03, 0, g); g.userData.bars = bars; return g; }
// joke: giant hairdryer (nozzle along +x). ~ 9 m long at s=1. userData.heat = glowing nozzle disc
function hairdryer3(parent, x, y, z, s = 1, col = '#f06aa6') { const g = group3(parent, x, y, z); g.scale.setScalar(s);
  const body = put(cyl3(2.2, 2.2, 5.5, col, {outline: .02, seg: 28}), 0, 0, 0, g); body.rotation.z = Math.PI / 2;
  const noz = put(cyl3(1.3, 1.8, 3.4, col, {outline: .02, seg: 28}), 4.2, 0, 0, g); noz.rotation.z = Math.PI / 2;
  const heat = put(cyl3(1.25, 1.25, .1, '#ff7a3a', {glow: '#ff5a1a', gi: 1.6, seg: 28, shadow: false}), 5.95, 0, 0, g); heat.rotation.z = Math.PI / 2;
  const back = put(cyl3(2.0, 2.0, .3, '#22313f', {seg: 28}), -2.9, 0, 0, g); back.rotation.z = Math.PI / 2;
  const handle = put(cyl3(.9, 1.1, 6, col, {outline: .02}), -.6, -3.6, 0, g); handle.rotation.z = -.25;
  put(box3(.6, .9, .4, '#f2c14e'), -.2, -1.9, 1.0, g); g.userData.heat = heat; return g; }

// ---------- INDIA RIVER kit (from EP039): Ganga ghats, rice sacks, log raft, joke robot legs, sandbank, dredger, channel buoys, river barge ----------
// River surface is y = 0 and flows toward +x. Use sea3(root, RIVER) for the water and coast3(root, zEdge) for the bank behind (-z).
const RIVER = '#5f9e96';
// ghat: wide stone steps from the bank top (y = .6 at z = zEdge) down into the water toward +z,, with plain domed pavilions behind and a row of big umbrellas
function ghats3(parent, x, zEdge = -3, w = 40, n = 6) { const g = group3(parent, x, 0, 0);
  for (let k = 0; k < n; k++) put(box3(w, .3, 1.0, k % 2 ? '#d9b98f' : '#cfae84', {shadow: false}), 0, .6 - k * .3 - .15, zEdge + .5 + k * 1.0, g);
  [[-14, '#e2483d'], [-6, '#f2c14e'], [5, '#e2483d'], [13, '#4f8fd9']].forEach(([a, c]) => { put(cyl3(.05, .05, 2.2, '#7a5a3c'), a, 1.7, zEdge - 1.2, g);
    put(cone3(1.3, .6, c, {seg: 10, outline: .03}), a, 2.9, zEdge - 1.2, g); });
  [[-24, 5], [-15, 7], [16, 6], [25, 5]].forEach(([a, h]) => { put(box3(6, h, 5, '#e8c9a0', {outline: .01}), a, h / 2 + .6, zEdge - 10, g); put(box3(6.6, .4, 5.6, '#c98d55'), a, h + .8, zEdge - 10, g);
    put(mesh(new THREE.SphereGeometry(1.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#f1d7b0', {outline: .02}), a, h + 1.0, zEdge - 10, g); });
  return g; }
// jute rice sack (~.9 m wide), plain, no brand: slightly puffy box with a tied top
function riceSack3(col = '#e9dcc0') { const g = new THREE.Group(); const b = put(ball3(.42, col, {outline: .04, seg: 12}), 0, .3, 0, g); b.scale.set(1.1, .7, .8);
  put(cyl3(.08, .12, .14, '#cdbb94'), 0, .58, 0, g); return g; }
// a pile of rice sacks in a stepped pyramid (layers from wide to narrow). Returns group, userData.sacks in build order
function sackPile3(parent, x, y, z, base = 6, layers = 5, col) { const g = group3(parent, x, y, z), sacks = [];
  for (let L = 0; L < layers; L++) { const n = base - L; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
    sacks.push(put(riceSack3(col || (rand(L * 31 + i * 7 + j) > .7 ? '#ddcfae' : '#e9dcc0')), (i - (n - 1) / 2) * .95, L * .55, (j - (n - 1) / 2) * .85, g)); }
  g.userData.sacks = sacks; return g; }
// raft of 4 logs lashed with rope, along x, ~4 m. Deck top ~ y .45. userData.deck = group to put cargo on
function raft3() { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const l = cyl3(.24, .24, 4.2, k % 2 ? '#8a5a32' : '#9b6a3e', {outline: .03, seg: 12}); l.rotation.z = Math.PI / 2; l.position.set(0, .18, (k - 1.5) * .48); g.add(l); }
  [-1.5, 0, 1.5].forEach(x => put(cyl3(.27, .27, 1.95, '#d9c48f', {seg: 10}), x, .18, 0, g).rotation.x = Math.PI / 2);
  g.userData.deck = group3(g, 0, .42, 0); return g; }
// joke: giant robot legs (two jointed legs with big feet). userData.L/R = [hip, knee] groups; legsWalk(legs, phase) animates a stride
function robotLegs3(parent, s = 1) { const g = group3(parent, 0, 0, 0); g.scale.setScalar(s); const mk = z => { const hip = group3(g, 0, 0, z);
    put(cyl3(.35, .35, .7, '#8b939b', {outline: .03}), 0, 0, 0, hip).rotation.x = Math.PI / 2; put(box3(.45, 2.4, .45, '#c6ccd2', {outline: .03}), 0, -1.2, 0, hip);
    const knee = group3(hip, 0, -2.4, 0); put(ball3(.34, '#f2c14e', {outline: .04}), 0, 0, 0, knee); put(box3(.4, 2.4, .4, '#c6ccd2', {outline: .03}), 0, -1.2, 0, knee);
    put(box3(1.3, .35, .8, '#5b636b', {outline: .03}), .3, -2.5, 0, knee); return [hip, knee]; };
  g.userData = {L: mk(-.8), R: mk(.8)}; return g; }
function legsWalk(legs, ph, a = .45) { const {L, R} = legs.userData, q = Math.sin(ph);
  L[0].rotation.z = q * a; L[1].rotation.z = Math.max(0, -q) * a * 1.2; R[0].rotation.z = -q * a; R[1].rotation.z = Math.max(0, q) * a * 1.2; }
// sandbank just under / poking out of the water: flattened pale mound
function sandbank3(parent, x, z, sx = 8, sz = 4, h = .35) { const b = put(ball3(1, '#e6d3a3', {seg: 20, shadow: false}), x, -1 + h, z, parent); b.scale.set(sx, 1, sz); return b; }
// channel marker buoy: red (left) or green (right) can with a light. userData.bob for animation
function buoy3(col = '#e2483d') { const g = new THREE.Group(); put(cyl3(.35, .45, .9, col, {outline: .04}), 0, .3, 0, g); put(cyl3(.08, .08, .6, '#22313f'), 0, 1.0, 0, g);
  put(ball3(.12, '#fff2b0', {glow: '#ffe08a', gi: 1.4, shadow: false}), 0, 1.35, 0, g); return g; }
// cutter-suction style dredger (plain): pontoon, cabin, gantry and a ladder arm with a spinning cutter head (userData.arm rotation.z, userData.cutter)
function dredger3() { const g = new THREE.Group(); put(box3(9, 1.2, 4, '#f2c14e', {outline: .015}), 0, .2, 0, g); put(box3(3, 2.4, 3, '#f4f1ea', {outline: .02}), -2.5, 2.0, 0, g);
  for (let k = -1; k <= 1; k++) put(box3(.05, .5, .7, '#bfe3ff', {shadow: false}), -.98, 2.5, k * .9, g);
  put(box3(.4, 4.5, .4, '#e2483d'), 2.0, 3.0, 0, g); const arm = group3(g, 3.2, .6, 0); put(box3(6, .5, .6, '#e2483d', {outline: .02}), 3, 0, 0, arm);
  const cutter = group3(arm, 6.1, 0, 0); for (let k = 0; k < 5; k++) { const b = box3(.15, 1.1, .5, '#5b636b'); b.rotation.x = k * Math.PI / 5; cutter.add(b); } put(ball3(.45, '#8b939b'), 0, 0, 0, cutter);
  const pipe = cyl3(.22, .22, 10, '#22313f', {shadow: false}); pipe.rotation.z = Math.PI / 2; pipe.position.set(-9, .5, 1.6); g.add(pipe);
  g.userData = {arm, cutter}; return g; }
// flat river barge (open hold) faces +x, ~22 m. y = 0 waterline. userData.hold = group at the hold floor for cargo
function barge3(o = {}) { const g = new THREE.Group(), L = o.len || 22, B = o.beam || 6;
  const hull = mesh(hullGeo(L, B, 2.2), o.color || '#2b3a67', {outline: .008}); hull.position.y = -1.2; g.add(hull);
  put(box3(L - 1, .2, B - .6, '#5b636b', {shadow: false}), -.5, .85, 0, g); put(box3(3, 2.8, B - .4, '#f4f1ea', {outline: .015}), -L / 2 + 2, 2.4, 0, g);
  for (let k = -1; k <= 1; k++) put(box3(.05, .5, 1.1, '#bfe3ff', {shadow: false}), -L / 2 + 3.53, 3.1, k * 1.5, g);
  put(cyl3(.25, .3, 1.4, '#e2483d'), -L / 2 + 1.2, 4.4, 0, g);
  g.userData.hold = group3(g, 0, .95, 0); g.userData.len = L; return g; }

// ---------- INDIA GRAIN STORE kit (from EP040): crocodile (joke moat guard), rat, moat ring, brick plinth, tarpaulin, co-op godown ----------
// cartoon crocodile, ~3 m, faces +x, belly near y=0. userData.jaw (rotation.z < 0 opens), userData.tail (rotation.y swishes), userData.head (rotation.z > 0 lifts)
function croc3(s = 1) { const g = new THREE.Group(), C3 = '#4f7a3a', B3 = '#a9c46b';
  const body = put(ball3(.6, C3, {outline: .03, seg: 16}), 0, .3, 0, g); body.scale.set(1.9, .55, .8);
  for (let k = 0; k < 5; k++) put(cone3(.1, .2, '#3d6230', {seg: 4}), -.8 + k * .4, .62, 0, g);
  const tail = group3(g, -1.0, .28, 0); const tl = put(cone3(.32, 1.8, C3, {outline: .03, seg: 10}), -.9, 0, 0, tail); tl.rotation.z = Math.PI / 2;
  const head = group3(g, 1.05, .32, 0); put(box3(.9, .25, .5, C3, {outline: .03}), .45, 0, 0, head);
  const jaw = group3(head, 0, -.12, 0); put(box3(.95, .14, .46, B3, {outline: .03}), .47, -.02, 0, jaw);
  for (let k = 0; k < 4; k++) [-.2, .2].forEach(z => put(cone3(.04, .1, '#ffffff', {seg: 4, shadow: false}), .2 + k * .2, .1, z, jaw));
  [-.17, .17].forEach(z => { put(ball3(.12, C3, {outline: .04}), .05, .18, z, head); put(ball3(.06, '#f2c14e', {shadow: false}), .12, .22, z, head); put(ball3(.03, '#22313f', {shadow: false}), .17, .23, z, head); });
  [[.6, .45], [.6, -.45], [-.5, .45], [-.5, -.45]].forEach(([x, z]) => put(box3(.2, .3, .16, C3, {outline: .04}), x, .1, z, g));
  g.userData = {jaw, tail, head}; g.scale.setScalar(s); return g; }
// cartoon field rat, ~.8 m long incl. tail (comically big so it reads on a phone), faces +x. userData.tail
function rat3(s = 1) { const g = new THREE.Group(); const b = put(ball3(.22, '#8b939b', {outline: .05, seg: 12}), 0, .18, 0, g); b.scale.set(1.5, .9, 1);
  put(ball3(.13, '#9aa1a8', {outline: .05, seg: 12}), .3, .22, 0, g); put(ball3(.035, '#f2a7b5', {shadow: false}), .43, .22, 0, g);
  [-.08, .08].forEach(z => { put(ball3(.07, '#f2a7b5', {outline: .06, seg: 10}), .26, .36, z, g); put(ball3(.025, '#22313f', {shadow: false}), .38, .27, z * 1.1, g); });
  const tail = put(cyl3(.02, .012, .6, '#f2a7b5', {seg: 6, shadow: false}), -.55, .14, 0, g); tail.rotation.z = Math.PI / 2 - .3;
  g.userData.tail = tail; g.scale.setScalar(s); return g; }
// flat water ring (a moat) around (x, z), inner radius r1, outer r2
function moat3(parent, x, z, r1 = 4, r2 = 6, col = RIVER) { const m = mesh(new THREE.RingGeometry(r1, r2, 48), col, {shadow: false}); m.rotation.x = -Math.PI / 2; m.position.set(x, .03, z); parent.add(m); return m; }
// raised brick plinth (cover-and-plinth storage base): w x d, h tall, brick sides + a concrete top
function plinth3(parent, x, z, w = 6, d = 5, h = .8) { const g = group3(parent, x, 0, z); put(box3(w, h, d, '#b5532f', {outline: .01}), 0, h / 2, 0, g);
  for (let k = 1; k < 3; k++) put(box3(w + .02, .03, d + .02, '#8e3f24', {shadow: false}), 0, k * h / 3, 0, g);
  put(box3(w + .1, .08, d + .1, '#c9c2b4'), 0, h + .04, 0, g); g.userData.top = h + .08; return g; }
// tarpaulin over a stack: blue skirt + hipped top + yellow ropes. userData.flap = loose corner (rotation.x flaps)
function tarp3(w = 5, h = 2.4, d = 4.4, col = '#2f6fd0') { const g = new THREE.Group(); put(box3(w, h, d, col, {outline: .01}), 0, h / 2, 0, g);
  const top = cone3(Math.hypot(w, d) / 2, 1.0, col, {seg: 4, outline: .01}); top.rotation.y = Math.PI / 4; top.scale.set(w / Math.hypot(w, d) * 1.41, 1, d / Math.hypot(w, d) * 1.41); top.position.y = h + .5; g.add(top);
  [-.3, .3].forEach(f => { put(box3(w + .04, .06, .06, '#f2c14e', {shadow: false}), 0, h * (.5 + f), d / 2 + .01, g); put(box3(.06, .06, d + .04, '#f2c14e', {shadow: false}), w / 2 + .01, h * (.5 + f), 0, g); });
  const flap = group3(g, w / 2, h, d / 2); put(box3(1.2, .05, 1.2, col, {outline: .03}), -.6, 0, -.6, flap); g.userData.flap = flap; return g; }
// village co-op godown (plain, no brand), faces +z: raised base, cream walls, grey roof, a row of air vents, roll-up shutter (userData.shutter: scale.y 1 = shut, ~0 = open), sign
function godown3(o = {}) { const g = new THREE.Group(), L = o.len || 14, H = o.h || 5, D = o.depth || 8;
  put(box3(L + 1, .7, D + 1, '#b9b2a4', {outline: .01}), 0, .35, 0, g); put(box3(L, H, D, '#efe6d2', {outline: .01}), 0, .7 + H / 2, 0, g);
  [-1, 1].forEach(sd => { const r = box3(L + .8, .2, D / 2 + .9, '#8b939b', {outline: .01}); r.position.set(0, .7 + H + .9, sd * D / 4); r.rotation.x = sd * .38; g.add(r); });
  for (let k = 0; k < 6; k++) { const vx = -L / 2 + 1.4 + k * (L - 2.8) / 5; if (Math.abs(vx) < 2) continue; put(box3(1.0, .5, .1, '#5b636b', {outline: .04}), vx, .7 + H - .7, D / 2 + .03, g);
    for (let j = 0; j < 3; j++) put(box3(.95, .05, .12, '#c6ccd2', {shadow: false}), vx, .7 + H - .85 + j * .15, D / 2 + .07, g); }
  put(box3(3.4, 3.4, .12, '#22313f'), 0, .7 + 1.7, D / 2 + .02, g);
  const shutter = group3(g, 0, .7 + 3.4, D / 2 + .1); put(box3(3.2, 3.4, .08, '#9aa1a8', {outline: .01}), 0, -1.7, 0, shutter);
  for (let k = 0; k < 8; k++) put(box3(3.2, .03, .1, '#7c848c', {shadow: false}), 0, -.2 - k * .4, .02, shutter);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, .85), new THREE.MeshBasicMaterial({map: textTexture(o.sign || 'CO-OP GODOWN', '#ffffff', '#1f7a4a', 1024, 170)})); sg.position.set(0, .7 + H - .35 + .0, D / 2 + .09); sg.position.y = .7 + 3.4 + .7; g.add(sg);
  g.userData = {shutter, len: L, h: H, depth: D}; return g; }

// ---------- INDIA EGG kit (from EP041): Namakkal egg mountain, eggs, 30-cell paper trays, tray stacks, egg lorry load, omelette splat, pothole, poultry shed, appam + egg roast ----------
// one hen's egg (scaled-up cartoon size by default: s=1 is ~.12 m tall). Slightly pointed top
function egg3(col = '#f6ecd9', s = 1) { const e = ball3(.05, col, {outline: .06, seg: 14}); e.scale.set(s, s * 1.28, s); return e; }
// shared low-poly geometry for big instanced piles
const _eggGeo = new THREE.SphereGeometry(1, 10, 8);
// egg mountain: a cone of eggs (instanced on the surface) over a solid core. r radius, h height, e egg size (m). userData.mesh (InstancedMesh)
function eggMountain3(parent, x, z, r = 6, h = 7, e = .22) { const g = group3(parent, x, 0, z);
  put(cone3(r * .97, h * .97, '#efe2c8', {seg: 40, shadow: false}), 0, h * .97 / 2, 0, g);
  const slant = Math.hypot(r, h), rings = Math.floor(slant / (e * 1.7)); const pts = [];
  for (let i = 0; i <= rings; i++) { const f = i / rings, rr2 = r * (1 - f), y = h * f; const n = Math.max(1, Math.floor(2 * Math.PI * rr2 / (e * 1.75)));
    for (let k = 0; k < n; k++) { const a = (k + (i % 2) * .5) / n * Math.PI * 2 + rand(i * 97 + k) * .05; pts.push([Math.cos(a) * rr2, y + e * .5, Math.sin(a) * rr2, rand(i * 13 + k * 7)]); } }
  const cols = ['#f6ecd9', '#f1dcc0', '#fbf5ea', '#ecd2ae'];
  const im = new THREE.InstancedMesh(_eggGeo, mat('#ffffff'), pts.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), c3 = new THREE.Color();
  pts.forEach(([px, py, pz, rn], k) => { q.setFromEuler(new THREE.Euler(rn * .6 - .3, rn * 6, rn * .5 - .25)); sc.set(e * .5, e * .64, e * .5);
    m4.compose(new THREE.Vector3(px, py, pz), q, sc); im.setMatrixAt(k, m4); im.setColorAt(k, c3.set(cols[(k * 7 + i0(rn)) % 4])); });
  im.castShadow = true; im.receiveShadow = true; g.add(im); g.userData.mesh = im; return g; }
const i0 = (v) => Math.floor(v * 10);
// 30-cell paper-pulp egg tray (6 x 5), ~.3 m square at s=1. o.eggs: how many cells are filled (0..30). userData.eggs (in fill order)
function eggTray3(o = {}) { const g = new THREE.Group(), n = o.eggs ?? 30, col = o.col || '#cbbd9c';
  put(box3(.31, .012, .31, col, {outline: .03}), 0, .006, 0, g); const eggs = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const x = (i - 2.5) * .05, z = (j - 2) * .06;
    put(cyl3(.022, .016, .03, col, {seg: 8, shadow: false}), x, .02, z, g);
    if (i < 5 && j < 4) put(cone3(.012, .05, col, {seg: 6, shadow: false}), x + .025, .035, z + .03, g);
    const k = eggs.length; const e = put(egg3(['#f6ecd9', '#f1dcc0', '#fbf5ea'][(i + j) % 3], .42), x, .052, z, g); e.visible = k < n; eggs.push(e); }
  g.userData.eggs = eggs; return g; }
// a stack of n full trays (only the top tray's eggs shown; the rest read as tray edges). ~.035 m per tray at s=1
function trayStack3(n = 10, col = '#cbbd9c') { const g = new THREE.Group(); const hgt = n * .062;
  put(box3(.31, hgt, .31, col, {outline: .02}), 0, hgt / 2, 0, g);
  for (let k = 1; k < n; k++) put(box3(.315, .006, .315, '#b3a483', {shadow: false}), 0, k * .062, 0, g);
  const top = put(eggTray3({col}), 0, hgt, 0, g); g.userData = {top, h: hgt + .07}; return g; }
// lorry load: columns of 10-tray stacks (cheap textured boxes: tray edges on the sides, a 6x5 egg grid on top), built in order (userData.stacks)
let _trayTx = null;
function trayTextures() { if (_trayTx) return _trayTx;
  const mk = (w, h, f) => { const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; f(c2.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(c2); tx.encoding = THREE.sRGBEncoding; return tx; };
  const side = mk(128, 256, (x, w, h) => { x.fillStyle = '#cbbd9c'; x.fillRect(0, 0, w, h); for (let k = 0; k < 10; k++) { x.fillStyle = '#a99876'; x.fillRect(0, k * h / 10, w, 5);
    for (let j = 0; j < 6; j++) { x.fillStyle = '#f6ecd9'; x.beginPath(); x.ellipse((j + .5) * w / 6, k * h / 10 + 14, 8, 6, 0, 0, 7); x.fill(); } } });
  const top = mk(192, 160, (x, w, h) => { x.fillStyle = '#cbbd9c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    x.fillStyle = '#a99876'; x.beginPath(); x.arc((i + .5) * 32, (j + .5) * 32, 15, 0, 7); x.fill(); x.fillStyle = ['#f6ecd9', '#f1dcc0', '#fbf5ea'][(i + j) % 3]; x.beginPath(); x.arc((i + .5) * 32 - 1, (j + .5) * 32 - 1, 12, 0, 7); x.fill(); } });
  _trayTx = {side: texMat(side), top: texMat(top), plain: mat('#cbbd9c')}; return _trayTx; }
function stackBox3(n = 10) { const T = trayTextures(); const h = n * .062; const b = new THREE.Mesh(new THREE.BoxGeometry(.31, h, .31), [T.side, T.side, T.top, T.plain, T.side, T.side]);
  b.position.y = h / 2; b.castShadow = b.receiveShadow = true; const g = new THREE.Group(); g.add(b); return g; }
function trayLoad3(parent, x, y, z, cols = 20, rows = 7, layers = 2) { const g = group3(parent, x, y, z), stacks = [];
  for (let L = 0; L < layers; L++) for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const st = stackBox3(10);
    st.position.set((i - (cols - 1) / 2) * .33, L * .64, (j - (rows - 1) / 2) * .33); g.add(st); stacks.push(st); }
  g.userData.stacks = stacks; return g; }
// omelette splat: wobbly white puddle with a few yolks. r radius (m). Lies on y=0
function omelette3(parent, x, z, r = 4) { const g = group3(parent, x, .02, z); const sh = new THREE.Shape();
  for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2, rr2 = r * (1 + .18 * Math.sin(a * 5) + .08 * Math.sin(a * 11 + 1)); const px = Math.cos(a) * rr2, pz = Math.sin(a) * rr2; k ? sh.lineTo(px, pz) : sh.moveTo(px, pz); }
  const w = mesh(new THREE.ShapeGeometry(sh), '#fffaf0', {shadow: false}); w.rotation.x = Math.PI / 2; w.scale.z = -1; w.position.y = .01; g.add(w);
  [[0, 0, .9], [-1.6, 1.1, .55], [1.5, -.9, .6], [1.1, 1.6, .45], [-1.2, -1.5, .5]].forEach(([a, b, s]) => { const y = put(ball3(s * r / 4, '#f7b21e', {outline: .04}), a * r / 4, 0, b * r / 4, g); y.scale.y = .35; });
  g.userData.white = w; return g; }
// pothole: dark irregular patch on the road (y=0.015)
function pothole3(parent, x, z, r = .9) { const g = group3(parent, x, .015, z); const p = mesh(new THREE.CircleGeometry(r, 12), '#2f353c', {shadow: false}); p.rotation.x = -Math.PI / 2; p.scale.set(1, .7, 1); g.add(p);
  const rim = mesh(new THREE.RingGeometry(r, r * 1.15, 12), '#7a828a', {shadow: false}); rim.rotation.x = -Math.PI / 2; rim.position.y = .004; rim.scale.set(1, .7, 1); g.add(rim); return g; }
// poultry shed (Namakkal style): long low open-sided shed with a green roof. Along x, ~20 m
function poultryShed3(parent, x, z, len = 20, rotY = 0) { const g = group3(parent, x, 0, z); g.rotation.y = rotY;
  put(box3(len, .6, 4, '#e8e0d0', {outline: .01}), 0, .3, 0, g); put(box3(len, 1.4, 3.6, '#c9d2d8', {opacity: .55, shadow: false}), 0, 1.3, 0, g);
  for (let k = 0; k <= len / 2.5; k++) [-1.8, 1.8].forEach(b => put(box3(.12, 2.2, .12, '#8b939b'), -len / 2 + k * 2.5, 1.1, b, g));
  const roof = put(box3(len + .6, .12, 2.6, '#3e9b6a', {outline: .02}), 0, 2.6, -1.1, g); roof.rotation.x = .3;
  const roof2 = put(box3(len + .6, .12, 2.6, '#3e9b6a', {outline: .02}), 0, 2.6, 1.1, g); roof2.rotation.x = -.3; return g; }
// Kerala breakfast plate: two appams (lacy edge, soft centre) + a bowl of egg roast (red-orange gravy, halved eggs). ~.35 m wide at s=1
function appamPlate3(s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); put(cyl3(.2, .19, .015, '#c6ccd2', {outline: .04}), 0, .008, 0, g);
  [[-.07, -.03], [.06, .05]].forEach(([a, b]) => { put(cyl3(.085, .085, .008, '#f0d9a6', {shadow: false}), a, .02, b, g); put(ball3(.045, '#fbf6ea', {shadow: false}), a, .02, b, g).scale.y = .25; });
  const bowl = group3(g, .1, 0, -.09); put(cyl3(.07, .05, .045, '#dfe6ec', {outline: .05}), 0, .03, 0, bowl); put(cyl3(.064, .064, .01, '#d2552a', {shadow: false}), 0, .05, 0, bowl);
  [[-.02, .01], [.025, -.015]].forEach(([a, b]) => { put(ball3(.022, '#fbf6ea', {shadow: false}), a, .055, b, bowl).scale.y = .6; put(ball3(.011, '#f7b21e', {shadow: false}), a, .067, b, bowl); });
  return g; }
// roadside tea shop (Kerala): open front, red tiled roof, counter with a big steel kettle. Faces +z, ~4 m wide
function teaShop3(parent, x, z, rotY = 0) { const g = group3(parent, x, 0, z); g.rotation.y = rotY;
  put(box3(4.2, 2.8, .2, '#f4e3b8', {outline: .02}), 0, 1.4, -1.5, g); [-2.05, 2.05].forEach(a => put(box3(.2, 2.8, 3, '#f4e3b8', {outline: .02}), a, 1.4, 0, g));
  const rf = put(box3(4.8, .18, 3.8, '#b5482f', {outline: .02}), 0, 3.0, .2, g); rf.rotation.x = .12;
  put(box3(3.6, 1.0, .7, '#7a5a3c', {outline: .02}), 0, .5, .9, g); put(box3(3.7, .08, .8, '#c6ccd2'), 0, 1.02, .9, g);
  const k = group3(g, 1.2, 1.06, .9); put(cyl3(.18, .22, .4, '#dfe6ec', {outline: .04}), 0, .2, 0, k); put(cyl3(.05, .05, .1, '#dfe6ec'), 0, .45, 0, k);
  const sp = put(cyl3(.03, .03, .3, '#dfe6ec'), .25, .25, 0, k); sp.rotation.z = -1.0;
  return g; }

// ---------- INDIA TRACK-BED kit (EP042): ballast stones, smooth river pebbles, concrete sleepers, a sag, a shovel, a tamping machine ----------
// Stones are stylised (~18 cm across; real ballast is ~50 mm) so they read on a phone. Track runs along x, rails at z = ±GAUGE/2.
// ballastBed3(parent, len, x, z, o) -> group; userData {stones: InstancedMesh, base: [[x,y,z,rx,ry,rz,s]...], sleepers: [], rails: []}
//   o.round: smooth tan pebbles instead of sharp grey stones; o.n: stone count; o.width: bed width (m)
const _stoneGeo = REAL ? (() => { let g = new THREE.IcosahedronGeometry(.1, 1); g = g.toNonIndexed(); const p = g.attributes.position, key = (x, y, z) => `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`, off = {};
    for (let i = 0; i < p.count; i++) { const k = key(p.getX(i), p.getY(i), p.getZ(i)); if (!(k in off)) off[k] = .72 + rand(Object.keys(off).length * 5 + 3) * .5; const f = off[k]; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); }
    g.computeVertexNormals(); return g; })() : new THREE.OctahedronGeometry(.1, 0), _pebbleGeo = new THREE.SphereGeometry(.09, 10, 7);
function ballastBed3(parent, len = 24, x = 0, z = 0, o = {}) {
  const g = group3(parent, x, 0, z), W2 = (o.width || 3.6) / 2, n = o.n || Math.round(len * W2 * 2 * 75), round = !!o.round;
  put(box3(len, .2, W2 * 2, round ? '#b59f7f' : '#7f8287', {shadow: false}), 0, .1, 0, g);
  const im = new THREE.InstancedMesh(round ? _pebbleGeo : _stoneGeo, mat('#ffffff'), n); im.receiveShadow = true; im.castShadow = false;
  const base = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  for (let k = 0; k < n; k++) { const bx = (rand(k * 3 + 1) - .5) * len, bz = (rand(k * 3 + 2) - .5) * W2 * 2;
    const edge = Math.max(0, (Math.abs(bz) - (W2 - .6)) / .6); const by = .2 + rand(k * 7 + 5) * .12 - edge * .14;
    const b = [bx, by, bz, rand(k + 11) * 6, rand(k + 13) * 6, rand(k + 17) * 6, (.75 + rand(k + 19) * .6) * (round ? 1.05 : 1)]; base.push(b);
    e.set(b[3], b[4], b[5]); q.setFromEuler(e); sc.set(b[6] * (round ? 1 : 1.15), b[6] * (round ? .7 : .75), b[6] * (round ? 1 : .9)); ps.set(b[0], b[1], b[2]); m4.compose(ps, q, sc); im.setMatrixAt(k, m4);
    im.setColorAt(k, new THREE.Color(round ? ['#d9c29a', '#cdb184', '#e2cfaa'][k % 3] : ['#9a9ea4', '#8a8f96', '#a9adb2', '#7d828a'][k % 4])); }
  g.add(im);
  const sleepers = []; for (let sx = -len / 2 + .3; sx < len / 2; sx += .6) sleepers.push(put(box3(.26, .2, 2.75, '#958e84', {outline: .02}), sx, .36, 0, g));
  const rails = []; for (let rx = -len / 2 + .5; rx < len / 2; rx += 1) [-1, 1].forEach(sd => rails.push(put(box3(1.02, .16, .1, '#c6ccd2', {shadow: false}), rx, .54, sd * GAUGE / 2, g)));
  g.userData = {stones: im, base, sleepers, rails, len, round}; return g;
}
// pose the stones: f(k, base) returns [x,y,z,rx,ry,rz,s] or null to keep the base pose. Call once per frame when stones move.
function poseStones(g, f) { const {stones, base, round} = g.userData, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  base.forEach((b0, k) => { const b = f(k, b0) || b0; e.set(b[3], b[4], b[5]); q.setFromEuler(e); sc.set(b[6] * (round ? 1 : 1.15), b[6] * (round ? .7 : .75), b[6] * (round ? 1 : .9)); ps.set(b[0], b[1], b[2]); m4.compose(ps, q, sc); stones.setMatrixAt(k, m4); });
  stones.instanceMatrix.needsUpdate = true; }
// sag the track: dip(x) -> metres down (>= 0). Moves sleepers, rails and stones together.
function sagTrack(g, dip) { const {sleepers, rails} = g.userData;
  sleepers.forEach(s => s.position.y = .36 - dip(s.position.x)); rails.forEach(r => { r.position.y = .54 - dip(r.position.x); r.rotation.z = -(dip(r.position.x + .5) - dip(r.position.x - .5)); });
  poseStones(g, (k, b) => [b[0], b[1] - dip(b[0]) * .9, b[2], b[3], b[4], b[5], b[6]]); }
// one big hero stone (frame 1): angular grey rock, ~s m across
function heroStone3(s = .5, col = '#9a9ea4') { const g = new THREE.Group(); const r = REAL ? mesh(_stoneGeo.clone().scale(s / .2, s / .2, s / .2), col, {rough: .9}) : mesh(new THREE.OctahedronGeometry(s / 2, 0), col, {outline: .03}); r.scale.set(1.15, .75, .9); r.rotation.set(.4, .7, .2); g.add(r);
  const r2 = mesh(new THREE.TetrahedronGeometry(s * .28, 0), '#8a8f96'); r2.position.set(s * .18, s * .1, s * .14); r2.rotation.set(1, .3, .5); g.add(r2); return g; }
// shovel (attach to Lo's arm): wooden handle + steel blade, ~1.2 m
function shovel3() { const g = new THREE.Group(); put(cyl3(.03, .03, 1.1, '#a8754a'), 0, -.2, 0, g); put(box3(.26, .32, .03, '#8b939b', {outline: .04}), 0, -.86, .03, g); return g; }
// ballast tamping machine (generic, no brand): long yellow body on rail wheels, cabs at both ends, a tamping unit under the middle.
// userData.tines (group): set .position.y between 0 (raised) and -.45 (plunged into the ballast); userData.wheels for spinWheel; len 16 m; faces +x
function tamper3() { const g = new THREE.Group(), wheels = [];
  put(box3(16, .45, 2.6, '#3a4048', {outline: .012}), 0, RAIL_Y + 1.0, 0, g);
  put(box3(10, 2.0, 2.8, '#f2c14e', {outline: .012}), -1, RAIL_Y + 2.3, 0, g); put(box3(10.02, .3, 2.82, '#22313f'), -1, RAIL_Y + 1.5, 0, g);
  [-1, 1].forEach(sd => { const c = put(box3(2.4, 2.6, 2.9, '#f2c14e', {outline: .012}), sd * 6.8, RAIL_Y + 2.6, 0, g);
    put(box3(.05, 1.0, 2.3, '#bfe3ff'), sd * 1.21, .35, 0, c); put(ball3(.14, '#fff6c8', {glow: '#fff6c8'}), sd * 1.22, -.7, .9, c); put(ball3(.14, '#fff6c8', {glow: '#fff6c8'}), sd * 1.22, -.7, -.9, c);
    put(cyl3(.12, .12, .2, '#f28a2e', {glow: '#f28a2e', gi: 1}), 0, 1.45, 0, c); });
  for (let k = -4; k <= 3; k += 1.4) put(box3(.7, .5, .04, '#22313f', {shadow: false, opacity: .3}), k, RAIL_Y + 2.5, 1.42, g);
  const unit = group3(g, 2.6, RAIL_Y + .7, 0); put(box3(1.4, .5, 2.9, '#e2483d', {outline: .02}), 0, .1, 0, unit);
  const tines = group3(unit, 0, 0, 0); [-.35, .35].forEach(x => [-1.1, -.55, .55, 1.1].forEach(zz => put(box3(.08, .7, .12, '#8b939b', {outline: .04}), x, -.3, zz, tines)));
  [6.2, 5.0, -5.0, -6.2].forEach(x => _railWheel(g, x, wheels, .45));
  g.userData = {wheels, tines, len: 16}; return g; }

// ---------- ICE + QUICK-DELIVERY kit (EP043): clear 2 kg bag of ice cubes (meltBag melts it), a heap of bags, a delivery scooter,
// a joke freezer truck with an open back, a small "hidden" store (no signboard) with a deep-freeze room, fairy lights, a flat ring marker ----------
function iceBag3(o = {}) { const g = new THREE.Group(), cubes = [], n = o.lite ? 4 : 12;
  const bag = put(box3(.46, .3, .32, '#eef8ff', {opacity: .38, rough: .15, shadow: false}), 0, .15, 0, g);
  for (let k = 0; k < n; k++) { const c = box3(.1, .1, .1, '#d6efff', {opacity: .88, rough: .08, glow: '#a9dcff', gi: .1, shadow: false});
    const y0 = o.lite ? .1 + (k % 2) * .1 : .06 + Math.floor(k / 4) * .085; c.position.set((o.lite ? ((k % 2) - .5) * .2 : ((k % 4) - 1.5) * .1) + (rand(k) - .5) * .03, y0, (rand(k + 9) - .5) * .14);
    c.rotation.set(rand(k + 1) * .8, rand(k + 2) * 1.5, rand(k + 3) * .8); c.userData.y0 = y0; g.add(c); cubes.push(c); }
  const water = put(box3(.44, .02, .3, '#7fc3ef', {opacity: .72, rough: .05, shadow: false}), 0, .012, 0, g);
  const band = put(box3(.47, .07, .33, o.band || '#4f8fd9'), 0, .23, 0, g); const knot = put(cone3(.045, .12, '#eef8ff', {opacity: .5, shadow: false}), 0, .35, 0, g);
  g.userData = {bag, cubes, water, band, knot}; return g; }
// m = 0 (frozen) .. 1 (a sagging bag of water)
function meltBag(B, m) { const u = B.userData, sq = 1 - m * .45;
  u.cubes.forEach((c, k) => { c.scale.setScalar(Math.max(.001, 1 - m * (.92 + rand(k) * .08))); c.position.y = lerp(c.userData.y0, .03, m); });
  u.water.scale.y = 1 + m * 6.5; u.water.position.y = .012 + m * .065;
  u.bag.scale.set(1 + m * .14, sq, 1 + m * .14); u.bag.position.y = .15 * sq; u.band.position.y = .23 * sq; u.knot.position.y = .35 * sq - m * .02; }
// a heap of lite bags (base bx x bz, shrinking each layer); returns the group; userData.bags in build order
function iceHeap3(parent, x, z, bx = 6, bz = 5) { const g = group3(parent, x, 0, z), bags = []; let L = 0;
  for (let nx = bx, nz = bz; nx > 0 && nz > 0; nx--, nz--, L++) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = bags.length;
    const b = put(iceBag3({lite: true, band: ['#4f8fd9', '#2fb39a', '#4f8fd9'][k % 3]}), (i - (nx - 1) / 2) * .47 + (rand(k) - .5) * .06, L * .27, (j - (nz - 1) / 2) * .33 + (rand(k + 5) - .5) * .05, g);
    b.rotation.y = (rand(k + 2) - .5) * .5; b.rotation.z = (rand(k + 3) - .5) * .12; bags.push(b); }
  g.userData.bags = bags; return g; }
function scooter3(col = '#e2483d', boxCol = '#f2c14e') { const g = new THREE.Group(), wheels = [];
  [.62, -.6].forEach(x => { const w = wheel3(.26, .14); w.position.set(x, .26, 0); g.add(w); wheels.push(w); });
  put(box3(1.05, .16, .4, col), 0, .4, 0, g); put(box3(.55, .4, .46, col), -.36, .62, 0, g); put(box3(.6, .1, .36, '#22313f'), -.34, .87, 0, g);
  const stem = put(box3(.12, .78, .16, col), .56, .76, 0, g); stem.rotation.z = -.28; put(box3(.3, .3, .5, col), .5, .55, 0, g);
  put(box3(.06, .06, .7, '#5b636b'), .7, 1.13, 0, g); put(ball3(.08, '#fff6c8', {glow: '#fff6c8', gi: 1.4, shadow: false}), .74, .98, 0, g);
  const box = put(box3(.5, .46, .5, boxCol), -.66, 1.15, 0, g); g.userData = {wheels, box}; return g; }
// Lo (any lo3d) seated on a scooter3, facing +x like the scooter; call lo3dPose(lo, 'sit') each frame, then rideArms(lo)
function rideOn(sc, lo) { put(lo, -.22, .46, 0, sc); lo.rotation.y = Math.PI / 2; return lo; }
function rideArms(lo) { const r = lo.userData.rig; r.armL.rotation.x = r.armR.rotation.x = -1.25; r.legL.rotation.x = r.legR.rotation.x = -1.5; }
// JOKE prop (never a real fact): refrigerated box truck with its back doors flung open; floor top at y = 1.25, inside 2.6 m tall, open end at x = -4.6
function freezerTruck3() { const g = new THREE.Group(), wheels = [], wall = '#f4f7fa', th = .07;
  const cab = group3(g, 2.9, 0, 0); put(box3(1.9, 2.2, 2.4, '#4f8fd9'), 0, 2.2, 0, cab); put(box3(.05, .9, 2.0, '#bfe3ff', {rough: .1}), .96, 2.7, 0, cab);
  [-1, 1].forEach(sd => put(ball3(.15, '#fff6c8', {glow: '#fff6c8', gi: 1.4, shadow: false}), .97, 1.45, sd * .9, cab));
  const bx = -1.3, L = 6.6, Hh = 2.7, Dd = 2.5, y0 = 1.25;
  put(box3(L, th, Dd, wall), bx, y0 - th / 2, 0, g); put(box3(L, th, Dd, wall), bx, y0 + Hh, 0, g);
  [-1, 1].forEach(sd => put(box3(L, Hh, th, wall), bx, y0 + Hh / 2, sd * Dd / 2, g)); put(box3(th, Hh, Dd, wall), bx + L / 2, y0 + Hh / 2, 0, g);
  [-1, 1].forEach(sd => { const p = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.0), new THREE.MeshBasicMaterial({map: textTexture('FREEZER', '#4f8fd9', null, 1024, 240), transparent: true}));
    p.position.set(bx + .4, y0 + 1.6, sd * (Dd / 2 + .04)); if (sd < 0) p.rotation.y = Math.PI; g.add(p); });
  const doors = [-1, 1].map(sd => { const h = group3(g, bx - L / 2, y0 + Hh / 2, sd * Dd / 2); put(box3(th, Hh, Dd / 2, wall), 0, 0, -sd * Dd / 4, h); h.rotation.y = sd * 1.9; return h; });
  put(box3(L + 1.6, .25, 2.2, '#4a525a'), -.6, 1.0, 0, g);
  const glow = new THREE.PointLight('#bfe3ff', 1.4, 9); glow.position.set(bx, y0 + 2.2, 0); g.add(glow);
  const addAxle = (x, dual) => [-1, 1].forEach(sd => { const w = wheel3(.5, dual ? .5 : .3); w.position.set(x, .5, sd * (dual ? 1.0 : 1.1)); g.add(w); wheels.push(w); });
  addAxle(3.1, false); addAxle(-2.8, true); addAxle(-3.9, true);
  g.userData = {wheels, doors, floorY: y0, openX: bx - L / 2}; return g; }
// string of glowing party bulbs sagging between two points (x0..x1 at height y, depth z)
function fairyLights3(parent, x0, x1, y, z, n = 40, sag = .6) { const g = group3(parent, 0, 0, 0), cols = ['#ffd166', '#ff6b6b', '#6bd6ff', '#9dff8a', '#ff9f1c'];
  for (let k = 0; k < n; k++) { const q = k / (n - 1), x = lerp(x0, x1, q), yy = y - sag * 4 * q * (1 - q);
    put(ball3(.07, cols[k % 5], {glow: cols[k % 5], gi: 2.2, shadow: false, seg: 8}), x, yy, z, g); }
  const w = cyl3(.008, .008, x1 - x0, '#22313f', {shadow: false, seg: 4}); w.rotation.z = Math.PI / 2; w.position.set((x0 + x1) / 2, y - sag * .7, z); g.add(w); return g; }
// small shop with no signboard and a half-raised shutter, cold blue light inside (a "dark store": a warehouse that only serves deliveries)
function darkStore3(parent, x, z, rotY = 0) { const g = group3(parent, x, 0, z); g.rotation.y = rotY;
  put(box3(7, 4.2, 5, '#8d939a'), 0, 2.1, 0, g); put(box3(7.2, .25, 5.2, '#6f757c'), 0, 4.3, 0, g);
  const inside = put(box3(5.2, 2.9, .05, '#9fd4ff', {glow: '#9fd4ff', gi: 1.3, shadow: false}), 0, 1.45, 2.51, g);
  const shutter = put(box3(5.4, 1.4, .08, '#b9bec4'), 0, 2.25, 2.58, g); for (let k = 0; k < 7; k++) put(box3(5.4, .03, .1, '#9aa0a6', {shadow: false}), 0, 1.6 + k * .2, 2.6, g);
  const l = new THREE.PointLight('#9fd4ff', 1.2, 10); l.position.set(0, 1.4, 3.6); g.add(l);
  g.userData = {inside, shutter}; return g; }
// deep-freeze room: frosted walls, three steel racks of ice bags (lite), cold strip lights. Front is open toward +z. Returns {g, racks:[[bags]]}
function freezerRoom3(parent) { const g = group3(parent, 0, 0, 0), racks = [];
  put(box3(12, .1, 9, '#d9e6ee', {rough: .35}), 0, -.05, 0, g); put(box3(12, 4, .1, '#e8f1f6'), 0, 2, -4.5, g);
  [-1, 1].forEach(sd => put(box3(.1, 4, 9, '#e8f1f6'), sd * 6, 2, 0, g)); put(box3(12, .1, 9, '#eef4f8'), 0, 4.05, 0, g);
  [-3.6, 0, 3.6].forEach((rx, ri) => { const bags = []; [0, 1].forEach(sd => put(box3(.06, 3.0, .06, '#9aa3ab'), rx + (sd - .5) * 2.8, 1.5, -3.6, g));
    for (let tier = 0; tier < 4; tier++) { const y = .35 + tier * .75; put(box3(2.9, .05, .9, '#b9c2ca', {metal: .6, rough: .4}), rx, y, -3.6, g);
      for (let k = 0; k < 5; k++) { const b = put(iceBag3({lite: true}), rx + (k - 2) * .52, y + .03, -3.6 + (rand(ri * 40 + tier * 5 + k) - .5) * .2, g); b.rotation.y = (rand(k + tier) - .5) * .3; bags.push(b); } }
    racks.push(bags); });
  [-3, 0, 3].forEach(x => { put(box3(1.6, .06, .2, '#eaf6ff', {glow: '#eaf6ff', gi: 1.6, shadow: false}), x, 3.95, -1, g); const l = new THREE.PointLight('#cfeaff', .9, 12); l.position.set(x, 3.6, -.5); g.add(l); });
  return {g, racks}; }
function ring3(parent, x, z, r, w = .25, col = '#6bd6ff', y = .04) { const m = mesh(new THREE.RingGeometry(r - w, r, 64), col, {shadow: false, glow: col, gi: 1.5, opacity: .9}); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); parent.add(m); return m; }

function toScreen(x, y, z) { CAM.updateMatrixWorld(); const v = v3(x, y, z).project(CAM); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

// ---------- COOKING OIL + TANKER kit (EP044): edible-oil tanker, home kitchen with a gas stove and kadhai, pakoras, oil bottle,
// a jar of mustard oil, white shore storage tanks with a level band, and a joke striped drinking straw ----------
const OILC = '#e8b730';   // golden cooking oil
// product tanker (no brand): long low hull, red bottom paint, deck pipe run + manifold, white accommodation block aft. Faces +x; y = 0 is the waterline
function tanker3(o = {}) { const g = new THREE.Group(), L = o.len || 46, B = o.beam || 8, h = o.h || 4.2, dr = o.draft || 2.4;
  const hull = mesh(hullGeo(L, B, h), o.color || '#7a2f2a', {outline: .008}); hull.position.y = -dr; g.add(hull);
  const red = mesh(hullGeo(L + .04, B + .04, dr * .8), '#2b3a67', {shadow: false}); red.position.y = -dr - .01; g.add(red);
  const top = h - dr; put(box3(L - B * .9, .12, B - .5, '#5d7a5a', {shadow: false}), -B * .25, top + .06, 0, g);
  const pipe = cyl3(.16, .16, L - 12, '#c6ccd2', {seg: 10}); pipe.rotation.z = Math.PI / 2; pipe.position.set(-1, top + .5, 0); g.add(pipe);
  for (let x = -L / 2 + 9; x < L / 2 - 6; x += 3.2) put(box3(.12, .5, .12, '#8b939b', {shadow: false}), x, top + .3, 0, g);
  put(box3(1.2, 1.2, B - 1.4, '#c6ccd2'), 1, top + .6, 0, g); [-1, 1].forEach(sd => put(cyl3(.22, .22, .6, '#e2483d', {seg: 10}), 1, top + 1.2, sd * (B / 2 - 1.2), g));
  put(box3(5, 5.4, B - .8, '#f4f1ea', {outline: .015}), -L / 2 + 3.2, top + 2.7, 0, g); put(box3(5.6, .3, B + .4, '#f4f1ea'), -L / 2 + 3.6, top + 5.1, 0, g);
  for (let k = -1; k <= 1; k++) put(box3(.05, .6, 1.3, '#bfe3ff', {shadow: false}), -L / 2 + 5.73, top + 4.3, k * 1.8, g);
  put(cyl3(.7, .8, 2.4, '#22313f', {outline: .03}), -L / 2 + 2, top + 6.6, 0, g);
  g.userData = {top, len: L, beam: B}; return g; }
// one pakora: a lumpy golden-brown fritter (~9 cm)
function pakora3(s = 1) { const g = new THREE.Group(); g.scale.setScalar(s);
  [[0, 0, 0, .045], [.03, .015, .01, .03], [-.03, .01, .02, .03], [0, .02, -.03, .028], [.015, -.01, .03, .025]].forEach(([x, y, z, r], k) => put(ball3(r, k % 2 ? '#c8862e' : '#b5701f', {seg: 10, rough: .95}), x, y, z, g));
  return g; }
// home gas stove on a counter with a steel kadhai of hot oil. Counter top at y = .9; kadhai rim ~y 1.08; userData.oil (surface), userData.bubbles, userData.flame
function stoveKadhai3(parent, x, z) { const g = group3(parent, x, 0, z);
  put(box3(2.6, .9, .7, '#8a6a4f'), 0, .45, 0, g); put(box3(2.7, .05, .75, '#3d4650', {rough: .4}), 0, .925, 0, g);
  put(box3(.62, .07, .45, '#22313f', {rough: .5, metal: .4}), 0, .985, 0, g);
  const flame = put(cyl3(.1, .12, .03, '#4f8fd9', {glow: '#4f8fd9', gi: 2, shadow: false}), 0, 1.03, 0, g);
  const pts = [[0, 0], [.09, .005], [.17, .04], [.22, .1], [.23, .12]].map(([a, b]) => new THREE.Vector2(a, b));
  const w = mesh(new THREE.LatheGeometry(pts, 32), '#5b636b', {rough: .35, metal: .7}); w.material = w.material.clone(); w.material.side = THREE.DoubleSide; w.position.y = 1.03; g.add(w);
  [-1, 1].forEach(sd => { const hd = mesh(new THREE.TorusGeometry(.04, .01, 6, 12, Math.PI), '#5b636b', {rough: .4, metal: .6}); hd.position.set(sd * .245, 1.15, 0); hd.rotation.y = Math.PI / 2; g.add(hd); });
  const oil = put(cyl3(.2, .2, .01, OILC, {rough: .15, glow: '#b07a10', gi: .25, shadow: false}), 0, 1.12, 0, g);
  const bubbles = []; for (let k = 0; k < 14; k++) bubbles.push(put(ball3(.012, '#fff3c4', {seg: 6, shadow: false, opacity: .9}), Math.cos(k * 2.4) * .14 * rand(k), 1.125, Math.sin(k * 2.4) * .14 * rand(k + 1), g));
  g.userData = {oil, bubbles, flame, rimY: 1.15}; return g; }
// sizzle: on = 0..1 (0 = cold oil, no bubbles)
function sizzle(K, t, on = 1) { K.userData.bubbles.forEach((b, k) => { const q = (t * 3 + rand(k)) % 1; b.visible = on > 0 && rand(k + 9) < on + .1; b.scale.setScalar(.4 + q * 1.2); b.position.y = 1.125 + q * .012; }); }
// 1-litre plastic oil bottle with a gold cap; fill 0..1 via oilLevel(b, f). ~28 cm tall
function oilBottle3() { const g = new THREE.Group(); put(cyl3(.045, .045, .24, '#f2f6f8', {opacity: .35, rough: .1, shadow: false}), 0, .12, 0, g);
  put(cyl3(.022, .04, .04, '#f2f6f8', {opacity: .35, rough: .1, shadow: false}), 0, .26, 0, g); put(cyl3(.024, .024, .025, '#f2c14e'), 0, .29, 0, g);
  const oil = put(cyl3(.042, .042, .22, OILC, {opacity: .85, rough: .1, shadow: false}), 0, .115, 0, g); put(box3(.092, .08, .092, '#e2483d', {shadow: false}), 0, .13, 0, g).scale.set(1, 1, 1);
  g.userData.oil = oil; return g; }
function oilLevel(b, f) { const o = b.userData.oil; o.visible = f > .01; o.scale.y = Math.max(.01, f); o.position.y = .005 + .11 * f; }
// glass jar of mustard oil with a cloth tied over the lid (~22 cm)
function mustardJar3() { const g = new THREE.Group(); put(cyl3(.08, .08, .2, '#eef4f6', {opacity: .3, rough: .1, shadow: false}), 0, .1, 0, g);
  put(cyl3(.075, .075, .17, '#c9a21e', {opacity: .9, rough: .1, glow: '#8a6a00', gi: .2, shadow: false}), 0, .09, 0, g);
  put(cyl3(.09, .085, .04, '#e2483d', {rough: .95}), 0, .215, 0, g); return g; }
// white shore storage tank (r x h) with a ladder and a level band; tankLevel(T, f) fills the band 0..1
function shoreTank3(parent, x, z, r = 4, h = 7) { const g = group3(parent, x, 0, z); put(cyl3(r, r, h, '#eef0ee', {seg: 32, rough: .6}), 0, h / 2, 0, g);
  put(cyl3(r * 1.01, r * 1.01, .25, '#c6ccd2', {seg: 32}), 0, h, 0, g); const lad = box3(.4, h, .1, '#8b939b', {shadow: false}); lad.position.set(0, h / 2, r + .06); g.add(lad);
  const band = put(box3(.5, h * .9, .06, '#22313f', {shadow: false}), r * .55, h * .5, r * .84, g); band.rotation.y = .58;
  const lvl = put(box3(.42, 1, .07, '#e2483d', {glow: '#e2483d', gi: .6, shadow: false}), r * .55, 0, r * .845, g); lvl.rotation.y = .58;
  g.userData = {lvl, h}; tankLevel(g, .2); return g; }
function tankLevel(T, f) { const {lvl, h} = T.userData, hh = Math.max(.05, h * .88 * f); lvl.scale.y = hh; lvl.position.y = h * .06 + hh / 2; }
// JOKE prop (never a real fact): a striped drinking straw, len metres along +x from its origin, radius r
function straw3(len = 30, r = .12) { const g = new THREE.Group(), n = Math.ceil(len / (r * 6));
  for (let k = 0; k < n; k++) { const s = cyl3(r, r, len / n + .002, k % 2 ? '#ffffff' : '#e2483d', {seg: 14, shadow: false}); s.rotation.z = Math.PI / 2; s.position.x = (k + .5) * len / n; g.add(s); }
  return g; }
// small home kitchen at night: tiled back wall with a window (fairy lights outside), counter + stove + kadhai, a shelf. Front is open toward +z
function kitchen3(root) { const g = group3(root, 0, 0, 0); ground3(g, '#b9a58a', 40);
  put(box3(9, 3.2, .2, '#f1e3c8'), 0, 1.6, -1.0, g); for (let k = 0; k < 9; k++) put(box3(.02, .7, .01, '#d9c7a5', {shadow: false}), -2 + k * .5, 1.3, -.89, g);
  put(box3(1.6, 1.0, .05, '#0d1533', {glow: '#1a2350', gi: .6}), 1.6, 1.9, -.88, g); put(box3(1.7, .06, .1, '#f4f1ea'), 1.6, 1.38, -.86, g);
  fairyLights3(g, .9, 2.3, 2.25, -.84, 12, .12);
  put(box3(9, .2, 4, '#e8dcc4'), 0, 3.3, 1, g); put(box3(.2, 3.2, 4, '#f1e3c8'), -4.4, 1.6, 1, g);
  const K = stoveKadhai3(g, 0, -.5); put(box3(1.2, .04, .25, '#a8754a'), -1.6, 1.85, -.78, g);
  [[-1.95, '#f2c14e'], [-1.75, '#e2483d'], [-1.55, '#2fb39a'], [-1.3, '#c6ccd2']].forEach(([x, c]) => put(cyl3(.05, .05, .14, c, {seg: 10}), x, 1.94, -.76, g));
  const bowl = put(cyl3(.16, .1, .08, '#c6ccd2', {rough: .35, metal: .6}), .62, .99, -.45, g); const batter = []; for (let k = 0; k < 6; k++) batter.push(put(pakora3(.9), .58 + (k % 3) * .05, 1.04, -.47 + (k / 3 | 0) * .05, g));
  const lamp = new THREE.PointLight('#ffd9a0', 1.2, 9); lamp.position.set(0, 2.9, .6); g.add(lamp);
  g.userData = {K, bowl, batter}; return g; }

// ---------- LIFT AXLE kit (EP045): an Indian lorry with a liftable third axle, party balloons, a highway dhaba ----------
// liftTruck3: indiaTruck3 plus a single-tyre lift axle just ahead of the rear duals (x = -1.65). Faces +x.
// userData.lift = axle group (setLift(tr, p): p = 1 fully raised, 0 on the road); userData.liftWheels; userData.roadWheels (front + rear, they spin).
// o.load: put a stack of sacks on the open top of the body (userData.load group; toggle .visible or move sacks yourself).
function liftTruck3(o = {}) { const g = indiaTruck3({tarp: o.load ? false : (o.tarp ?? false), cab: o.cab});
  g.userData.roadWheels = g.userData.wheels.slice(); const ax = group3(g, -1.65, 0, 0), lw = [];
  g.children.forEach(c => c.children.forEach(m3 => { if (m3.geometry && m3.geometry.type === 'ConeGeometry' && Math.abs(c.position.x + m3.position.x + 1.65) < .6 && m3.position.y < 1.2) m3.visible = false; }));   // no tassel over the lift wheels
  put(box3(.18, .18, 2.0, '#3a4148'), 0, .52, 0, ax); put(box3(.5, .12, .25, '#4a525a'), 0, .82, -.7, ax); put(box3(.5, .12, .25, '#4a525a'), 0, .82, .7, ax);
  [-1, 1].forEach(sd => { const w = wheel3(.52, .28); w.position.set(0, .52, sd * 1.1); ax.add(w); lw.push(w); });
  const bag = put(cyl3(.22, .22, .3, '#22313f', {seg: 14}), 0, 1.0, 0, ax);   // air bag that raises the axle
  g.userData.lift = ax; g.userData.liftWheels = lw; g.userData.bag = bag;
  if (o.load) { const L = group3(g, -1.6, 2.8, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++)
    put(riceSack3(rand(i * 5 + j * 3 + k) > .6 ? '#ddcfae' : '#e9dcc0'), (i - 2.5) * 1.1, k * .5, (j - .5) * 1.0, L); g.userData.load = L; }
  return g; }
function setLift(tr, p) { const ax = tr.userData.lift; ax.position.y = .45 * clamp(p); tr.userData.bag.scale.set(1, lerp(.6, 1.5, clamp(p)), 1); }
// spin the road wheels by distance d (m); the lift wheels spin only when they touch the road (p < .05)
function rollTruck(tr, d, p = 1) { tr.userData.roadWheels.forEach(w => spinWheel(w, d / .52)); tr.userData.liftWheels.forEach(w => spinWheel(w, p < .05 ? d / .52 : 1.3)); }
// party balloon on a string: userData.str (line3) from the knot down to `len`
function balloon3(col = '#e2483d', len = 3) { const g = new THREE.Group(); const b = put(ball3(.45, col, {rough: .3, seg: 16}), 0, len, 0, g); b.scale.set(1, 1.18, 1);
  put(cone3(.07, .12, col, {seg: 8}), 0, len - .55, 0, g); const s = line3(g, '#f4f1ea'); aimLine(s, [0, 0, 0], [0, len - .6, 0]); return g; }
// a bunch of n balloons tied to one point (local origin), spread over a dome above it
function balloonBunch3(parent, x, y, z, n = 24, len = 6) { const g = group3(parent, x, y, z), cols = ['#e2483d', '#f2c14e', '#4f8fd9', '#2fb39a', '#f28bb0', '#8e6bd1', '#f28a2e'];
  for (let k = 0; k < n; k++) { const a = k * 2.4, r = 1.2 + (k % 5) * .55, b = balloon3(cols[k % 7], len + (k % 4) * .6); b.rotation.set(Math.sin(a) * r * .07, 0, Math.cos(a) * r * .07); g.add(b); }
  return g; }
// roadside dhaba: tin-roofed stall with a counter, a steel kettle, a bench and two charpai cots; signboard 'DHABA'. Front faces +z
function dhaba3(parent, x, z, rotY = 0) { const g = group3(parent, x, 0, z); g.rotation.y = rotY;
  put(box3(6, .15, 4, '#cdb892', {shadow: false}), 0, .07, 0, g); [[-2.8, -1.8], [2.8, -1.8], [-2.8, 1.8], [2.8, 1.8]].forEach(([a, b]) => put(cyl3(.08, .08, 3, '#7a5a3c'), a, 1.5, b, g));
  const roof = box3(6.4, .08, 4.4, '#9aa6b0', {metal: .4, rough: .5}); roof.position.y = 3.05; roof.rotation.x = .06; g.add(roof);
  put(box3(5.6, 2.6, .12, '#f1d7b0'), 0, 1.35, -1.9, g); put(box3(3, 1, .8, '#b5532f'), -.8, .5, -1.2, g);
  put(cyl3(.16, .2, .35, '#c6ccd2', {metal: .6, rough: .35}), -1.4, 1.17, -1.2, g); for (let k = 0; k < 4; k++) put(chai3(), -.6 + k * .25, 1.0, -1.1, g);
  [[1.6, .6], [1.6, -.6]].forEach(([a, b]) => { put(box3(1.9, .1, .9, '#d9b37a'), a, .5, b, g); [[-.85, -.4], [.85, -.4], [-.85, .4], [.85, .4]].forEach(([c, d]) => put(cyl3(.04, .04, .5, '#7a5a3c'), a + c, .25, b + d, g)); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .7), new THREE.MeshBasicMaterial({map: textTexture('DHABA', '#ffffff', '#e2483d', 700, 160)})); sp.position.set(0, 3.5, 2.05); g.add(sp);
  put(box3(.08, .6, .08, '#7a5a3c'), -1.2, 3.25, 2.05, g); put(box3(.08, .6, .08, '#7a5a3c'), 1.2, 3.25, 2.05, g);
  return g; }

// ---------- scene registry (shares SCENES/CUES with lib.js) ----------
const SETUP3 = {}; let CUR3 = null, REFS3 = null;
// ---------- MECHANISM kit (from EP046, 31 Dec 2026): "one hidden thing, opened up" explainers ----------
// T('English', 'Hinglish') picks the label for the language being rendered (episode.json "lang").
const LANG = window.LANG || 'en';
const T = (en, hi) => LANG === 'hi' ? hi : en;
const M_OUT = '#ff8a1f', M_IN = '#21b6ff';      // colour code: one colour per part, kept through the whole video
// dark, clean studio for cutaways: subject pops, nothing else to look at
function studio3(root, o = {}) {
  sky3(o.top || '#0f1b29', o.bottom || '#34506b', false);
  const f = mesh(new THREE.CircleGeometry(o.size || 60, 64), o.floor || '#22364a', {shadow: false, rough: .95}); f.rotation.x = -Math.PI / 2; f.position.y = o.y || 0; root.add(f);
  if (o.grid !== false) { const g = new THREE.GridHelper(o.gridSize || 40, o.gridN || 40, 0x4a6a88, 0x31495f); g.position.y = (o.y || 0) + .004; root.add(g); }
  SUN.position.set(8, 16, 9); SUN.intensity = REAL ? 2.0 : 1.05; SUN.color.set(0xfff4e2); return f;
}
// point on a curve of radius r (centre at the origin); a vehicle there gets rotation.y = a, moves along its local +x, and its local +z faces OUTWARD
const onArc = (a, r, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r];
function arcBand(r0, r1, a0, a1, h, col, o = {}) {      // flat curved slab, top at y = 0
  const s = new THREE.Shape(), n = o.n || 120;
  for (let k = 0; k <= n; k++) { const a = lerp(a0, a1, k / n), x = Math.sin(a) * r1, y = Math.cos(a) * r1; k ? s.lineTo(x, y) : s.moveTo(x, y); }
  for (let k = n; k >= 0; k--) { const a = lerp(a0, a1, k / n); s.lineTo(Math.sin(a) * r0, Math.cos(a) * r0); }
  const g = new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: false, curveSegments: 1}); g.rotateX(Math.PI / 2); return mesh(g, col, o);
}
const STONE_LITE = (() => { const g = new THREE.IcosahedronGeometry(.1, 0), p = g.attributes.position, off = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(), f = off[k] ??= .75 + rand(Object.keys(off).length * 5 + 3) * .5; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * .85, p.getZ(i) * f); } g.computeVertexNormals(); return g; })();   // 20 faces: thousands of stones stay cheap
const RAIL_H = .2, HGAUGE = .78;      // rail height, half the distance between rail centres
// a curved (or, with a huge radius, nearly straight) track: foot + web + head per rail, sleepers, optional ballast
function trackArc3(parent, R, a0, a1, o = {}) {
  const g = group3(parent), y0 = o.y || 0, cols = o.cols || ['#b9c2ca', '#b9c2ca'], heads = [];
  [-1, 1].forEach((sd, k) => { const r = R + sd * HGAUGE;
    put(arcBand(r - .075, r + .075, a0, a1, .025, '#6d5a4c', {rough: .8}), 0, y0 + .025, 0, g);
    put(arcBand(r - .014, r + .014, a0, a1, .13, '#6d5a4c', {rough: .8}), 0, y0 + .15, 0, g);
    heads.push(put(arcBand(r - .037, r + .037, a0, a1, .05, cols[k], {metal: .55, rough: .32, ...(o.glow ? {glow: cols[k], gi: .35} : {})}), 0, y0 + RAIL_H, 0, g)); });
  const n = Math.round((a1 - a0) * R / (o.pitch || .6));
  if (o.sleepers !== false) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.24, .14, 2.5), mat(o.sleeper || '#a9a59c', {rough: .95}), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let k = 0; k < n; k++) { const a = a0 + (k + .5) * (a1 - a0) / n; e.set(0, a, 0); q.setFromEuler(e); m.compose(v3(...onArc(a, R, y0 - .07)), q, v3(1, 1, 1)); im.setMatrixAt(k, m); }
    im.castShadow = im.receiveShadow = true; g.add(im); }
  if (o.ballast) { put(arcBand(R - 2.1, R + 2.1, a0, a1, .3, '#8d8880', {rough: 1}), 0, y0 - .09, 0, g);
    const N = o.stones || 5000, im = new THREE.InstancedMesh(STONE_LITE, mat('#9b968d', {rough: 1}), N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    for (let k = 0; k < N; k++) { const a = lerp(a0, a1, rand(k * 3 + 1)), r = R + (rand(k * 3 + 2) - .5) * 4.3, s = .45 + rand(k + 7) * .5; e.set(rand(k) * 6, rand(k + 1) * 6, rand(k + 2) * 6); q.setFromEuler(e);
      m.compose(v3(...onArc(a, r, y0 - .085)), q, v3(s, s, s)); im.setMatrixAt(k, m); im.setColorAt(k, c.setHSL(.09, .06, .45 + rand(k + 4) * .3)); }
    im.receiveShadow = true; g.add(im); }
  g.userData.heads = heads; return g;
}
// railway wheelset, axle along local z. o.k = tread slope (0 = flat; .05 is the real 1 in 20; .25 reads clearly on screen), o.cols = [inner(-z), outer(+z)] tread colours
const WR = .46, WW = .17;
function wheelset3(o = {}) {
  const g = new THREE.Group(), spin = group3(g), k = o.k ?? .25, w = WW, fl = o.flange ?? .055, cols = o.cols || ['#9aa3ab', '#9aa3ab'], treads = [], flanges = [];
  const steel = {metal: .5, rough: .42};
  const ax = cyl3(.085, .085, 2 * HGAUGE, o.axle || '#7d868e', {...steel, seg: 28}); ax.rotation.x = Math.PI / 2; spin.add(ax);
  const nub = cyl3(.06, .06, 2 * HGAUGE + .55, '#59626a', {...steel, seg: 20}); nub.rotation.x = Math.PI / 2; spin.add(nub);
  [-1, 1].forEach((sd, i) => { const W3 = group3(spin, 0, 0, sd * HGAUGE); if (sd < 0) W3.rotation.y = Math.PI;
    const lat = (pts, col, op) => { const m = mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), 72), col, op); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; m.rotation.x = Math.PI / 2; W3.add(m); return m; };
    const r = y => WR - k * y, rin = WR - .09;
    treads.push(lat([[r(-w / 2), -w / 2], [r(w / 2), w / 2], [rin, w / 2]], cols[i], {metal: o.paint ? .1 : .6, rough: .35, ...(o.paint ? {glow: cols[i], gi: .25} : {})}));
    lat([[rin, -w / 2 - .05], [r(-w / 2) - .015, -w / 2 - .05]], '#5d666e', steel);
    flanges.push(lat([[r(-w / 2) - .015, -w / 2 - .051], [r(-w / 2) + fl * .8, -w / 2 - .05], [r(-w / 2) + fl, -w / 2 - .03], [r(-w / 2) + fl * .8, -w / 2 - .008], [r(-w / 2), -w / 2]], o.flangeCol || '#7d868e', o.flangeGlow ? {glow: o.flangeCol, gi: .7} : steel));
    lat([[.085, -.075], [.15, -.07], [.17, -.03], [rin, -.045]], '#5d666e', steel); lat([[rin, .03], [.17, .03], [.15, .1], [.06, .105]], '#69737b', steel);
    for (let h = 0; h < 6; h++) { const a = h * Math.PI / 3, d = cyl3(.042, .042, .09, '#1a2027', {seg: 16, shadow: false}); d.rotation.x = Math.PI / 2; d.position.set(Math.cos(a) * .26, Math.sin(a) * .26, 0); W3.add(d); }
    const dash = box3(.17, .035, .012, '#ffffff', {shadow: false, rough: .6}); dash.position.set(.28, 0, .036); W3.add(dash); });
  g.userData = {spin, treads, flanges, k}; return g;
}
// roll a wheelset along the curve: arc angle a, sideways shift s (+ = towards the outer rail), yaw, y of the rail top
function rollSet(ws, a, R, dist, s = 0, yaw = 0, y = RAIL_H) { ws.position.set(...onArc(a, R + s, y + WR)); ws.rotation.set(0, a + yaw, 0);
  const k = ws.userData.k; ws.rotation.order = 'YXZ'; ws.rotation.x = -Math.atan2(2 * k * s, 2 * HGAUGE); ws.userData.spin.rotation.z = -dist / WR; }
// glowing circle a wheel is rolling on (radius r) on side sd of a wheelset
function rollRing(ws, sd, r, col) { const m = mesh(new THREE.TorusGeometry(1, .016 / r, 10, 80), col, {glow: col, gi: 1.4, shadow: false}); m.scale.set(r, r, r); m.position.z = sd * HGAUGE; ws.add(m); return m; }
function sparks3(parent, n = 60, col = '#ffc14a') { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .012, .012), mat(col, {glow: col, gi: 3, shadow: false}), n); im.frustumCulled = false; parent.add(im); return im; }
function driveSparks(im, t, p, dir, on = 1, pow = 1) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), X = v3(1, 0, 0);
  for (let k = 0; k < im.count; k++) { const life = .35 + rand(k) * .3, u = ((t + rand(k + 50) * life) % life), i = Math.floor((t + rand(k + 50) * life) / life), rr3 = j => rand(k * 7 + j + i * 13) - .5;
    const v = v3(dir[0] * 4 + rr3(1) * 2.4, 1.2 + rand(k + i) * 2.4, dir[1] * 4 + rr3(2) * 2.4).multiplyScalar(pow), pos = v3(p[0] + v.x * u, Math.max(.02, p[1] + v.y * u - 4.9 * u * u), p[2] + v.z * u);
    q.setFromUnitVectors(X, v.clone().normalize()); const s = on ? 1 - u / life : 0; m.compose(pos, q, v3(s * 1.6, s, s)); im.setMatrixAt(k, m); } im.instanceMatrix.needsUpdate = true; }
// covered container wagon, 9 m, on proper two-axle bogies with side frames and springs; local +x = travel
function freightCar3(o = {}) { const g = new THREE.Group(), sets = [], L = o.len || 9, y = RAIL_H + WR;
  put(box3(L, .28, 2.3, '#3c444c', {rough: .7}), 0, y + .62, 0, g);
  const cont = put(box3(L - .4, 2.5, 2.4, o.color || '#b5432f', {rough: .6}), 0, y + 2.02, 0, g);
  const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, 2.2, .06), mat(o.color || '#b5432f', {rough: .6}), Math.floor((L - .6) / .28) * 2), m = new THREE.Matrix4(); let i = 0;
  for (let k = 0; k < ribs.count / 2; k++) [-1, 1].forEach(sd => { m.makeTranslation(-L / 2 + .45 + k * .28, y + 2.02, sd * 1.215); ribs.setMatrixAt(i++, m); }); ribs.castShadow = true; g.add(ribs);
  [-1, 1].forEach(e => { const b = group3(g, e * (L / 2 - 1.5), 0, 0); [-.85, .85].forEach(dx => { const ws = wheelset3({k: .05, flange: .035}); ws.position.set(dx, y, 0); b.add(ws); sets.push(ws); });
    [-1, 1].forEach(sd => { put(box3(2.2, .17, .13, '#2b3239', {rough: .6}), 0, y + .2, sd * 1.02, b); [-.85, .85].forEach(dx => put(box3(.3, .3, .16, '#39424a', {rough: .5}), dx, y, sd * 1.02, b));
      [-.18, .18].forEach(dx => { const c = cyl3(.09, .09, .3, '#d9a441', {rough: .5}); put(c, dx, y - .02, sd * 1.02, b); }); put(box3(.8, .1, .2, '#2b3239'), 0, y - .2, sd * 1.02, b); });
    put(box3(.5, .3, 2.0, '#2b3239'), 0, y + .3, 0, b); });
  g.userData = {sets, cont}; return g; }
function freightLoco3(col = '#1f5fa8') { const g = freightCar3({len: 11, color: col}); g.userData.cont.scale.set(.82, 1, .94); g.userData.cont.position.x = -.9; g.children.filter(c => c.isInstancedMesh).forEach(c => c.visible = false);
  const y = RAIL_H + WR; put(box3(2.1, 2.2, 2.4, col, {rough: .5}), 4.2, y + 1.85, 0, g); put(box3(.08, .75, 1.9, '#101820', {rough: .12, metal: .3}), 5.27, y + 2.35, 0, g); put(box3(.1, .5, 2.42, '#f2c14e'), 5.25, y + 1.15, 0, g);
  [-.75, .75].forEach(z => put(ball3(.13, '#fff3cf', {glow: '#fff3cf', gi: 2}), 5.3, y + 1.55, z, g)); [-1, 1].forEach(sd => put(box3(.9, .6, .04, '#101820', {rough: .12}), 4.3, y + 2.4, sd * 1.21, g)); return g; }
// place a car (or loco) on the curve and roll its wheels
function carOnArc(c, a, R, dist) { c.position.set(...onArc(a, R)); c.rotation.y = a; c.userData.sets.forEach(w => w.userData.spin.rotation.z = -dist / WR); }
// ---- HUD for mechanism videos: big hook title, and tags pinned to a 3D point ----
function hookTitle(t, l1, l2, o = {}) { const s = o.hold ? 1 : back(seg(t, -.2, .12)), out = 1 - seg(t, (o.end || 99) - .2, o.end || 99); if (out <= 0) return;
  withAlpha(out, () => at(540, o.y || 400, s, () => { ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    [[l1, -4, '#ffffff'], [l2, 122, o.color || '#ffd21f']].forEach(([tx, y, col]) => { let z = o.size || 124; ctx.font = `900 ${z}px "Poppins"`; while (ctx.measureText(tx).width > 960) { z -= 4; ctx.font = `900 ${z}px "Poppins"`; }
      ctx.strokeStyle = '#0b1118'; ctx.lineWidth = 26; ctx.strokeText(tx, 0, y); ctx.fillStyle = col; ctx.fillText(tx, 0, y); }); })); }
function tag3(text, w, dx, dy, col, a = 1, size = 50) { if (a <= 0) return; const [x, y] = toScreen(...w), lx = clamp(x + dx, 200, 880), ly = clamp(y + dy, 300, 1210);
  withAlpha(a, () => { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, lx, ease(a)), lerp(y, ly, ease(a))); ctx.stroke(); circle(x, y, 13, '#ffffff'); circle(x, y, 8, col);
    ctx.font = `900 ${size}px "Poppins"`; const wd = ctx.measureText(text).width + 56, cx = clamp(lx, wd / 2 + 40, W - 40 - wd / 2); ctx.fillStyle = '#0b1118'; rr(cx - wd / 2 - 5, ly - size * .8 - 5, wd + 10, size * 1.6 + 10, 26); ctx.fill(); ctx.fillStyle = col; rr(cx - wd / 2, ly - size * .8, wd, size * 1.6, 22); ctx.fill();
    ctx.fillStyle = '#0b1118'; ctx.textAlign = 'center'; ctx.fillText(text, cx, ly + size * .36); }); }
function banner(text, y, col, a = 1, size = 66) { if (a <= 0) return; at(540, y, back(a), () => { ctx.font = `900 ${size}px "Poppins"`; const wd = ctx.measureText(text).width + 70; ctx.fillStyle = '#0b1118'; rr(-wd / 2 - 6, -size * .82 - 6, wd + 12, size * 1.62 + 12, 30); ctx.fill(); ctx.fillStyle = col; rr(-wd / 2, -size * .82, wd, size * 1.62, 26); ctx.fill(); ctx.fillStyle = '#0b1118'; ctx.textAlign = 'center'; ctx.fillText(text, 0, size * .35); }); }

// ---- air-brake parts (from EP047, 1 Jan 2027: why trucks hiss when they park) ----
// coil spring along local +x, unit length at scale.x = 1: coil3(radius, turns, wire, colour)
function coil3(r = .3, turns = 6, wire = .035, col = '#ff8a1f', o = {}) {
  const pts = []; const n = turns * 24; for (let k = 0; k <= n; k++) { const a = k / 24 * Math.PI * 2; pts.push(v3(k / n, Math.sin(a) * r, Math.cos(a) * r)); }
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 8, false), col, o); }
// spring brake chamber ("double can"), axis along local +x. Rear can = big spring + piston + air space, front can = service
// chamber, push rod out of the front. setBrake(c, p): p = 0 full of air (spring squeezed, rod in, brake OFF), p = 1 air out
// (spring long, rod out, brake ON). c.userData.tip() = rod tip in local coords. Proportions simplified for the screen.
const SB = {rear: -1.15, part: -.45, front: 0, r: .42, x0: -.8, x1: -.5, rod: 1.35};
function springBrake3(o = {}) { const g = new THREE.Group(), shellCol = o.shell || '#59636d', op = o.xray ? .22 : undefined;
  const shellMat = {rough: .5, metal: .35, ...(op !== undefined ? {opacity: op} : {})};
  const can = (x0, x1, r) => { const c = cyl3(r, r, x1 - x0, shellCol, {...shellMat, seg: 40}); c.rotation.z = Math.PI / 2; c.position.x = (x0 + x1) / 2; c.material = c.material.clone(); if (op !== undefined) c.material.depthWrite = false; g.add(c); return c; };
  const shells = [can(SB.rear, SB.part, SB.r), can(SB.part, SB.front, SB.r * .9)];
  const band = cyl3(SB.r + .03, SB.r + .03, .07, '#3b434b', {metal: .5, rough: .4, seg: 40}); band.rotation.z = Math.PI / 2; band.position.x = SB.part; g.add(band);
  const cap = cyl3(SB.r * .55, SB.r * .55, .06, '#3b434b', {metal: .5, rough: .4}); cap.rotation.z = Math.PI / 2; cap.position.x = SB.rear - .03; g.add(cap);
  const spring = coil3(SB.r * .7, 6, .034, o.springCol || M_OUT, o.glow ? {glow: o.springCol || M_OUT, gi: .35} : {}); spring.position.x = SB.rear + .03; g.add(spring);
  const piston = cyl3(SB.r - .025, SB.r - .025, .05, '#c9d2da', {metal: .5, rough: .35, seg: 40}); piston.rotation.z = Math.PI / 2; g.add(piston);
  const air = cyl3(SB.r - .03, SB.r - .03, 1, o.airCol || M_IN, {glow: o.airCol || M_IN, gi: .9, opacity: .55, shadow: false, seg: 40}); air.rotation.z = Math.PI / 2; air.material = air.material.clone(); air.material.depthWrite = false; g.add(air);
  const rod = cyl3(.045, .045, SB.rod, '#dfe6ec', {metal: .6, rough: .3}); rod.rotation.z = Math.PI / 2; g.add(rod);
  const clevis = box3(.12, .12, .1, '#aab3bb', {metal: .5}); g.add(clevis);
  g.userData = {shells, spring, piston, air, rod, clevis, p: 0, tip: () => v3(lerp(SB.x0, SB.x1, g.userData.p) + SB.rod, 0, 0)};
  if (!o.xray) { spring.visible = piston.visible = air.visible = false; }
  setBrake(g, o.p || 0); return g; }
function setBrake(c, p, airFill = 1 - p) { const u = c.userData; u.p = clamp(p); const xp = lerp(SB.x0, SB.x1, u.p);
  u.spring.scale.set(xp - SB.rear - .03, 1, 1); u.piston.position.x = xp; const al = Math.max(.002, (SB.part - xp - .03) * clamp(airFill * 1.02));
  u.air.scale.set(1, al, 1); u.air.position.x = xp + .025 + al / 2; u.air.visible = u.spring.visible && airFill > .02;
  u.rod.position.x = xp + SB.rod / 2; u.clevis.position.x = xp + SB.rod; }
function shellOpacity(c, a) { c.userData.shells.forEach(m => { m.material.transparent = true; m.material.opacity = a; m.material.depthWrite = a > .95; }); }
// drum brake facing +z: spinning drum with a back plate, two shoes with red linings, S-cam at the top, slack-adjuster lever
// pointing up from the cam. setDrum(d, p, spin): p = 0 shoes clear, 1 shoes pressed on the drum (lever turned); spin = drum angle
function drum3(o = {}) { const g = new THREE.Group(), R = .7;
  const ringGeo = new THREE.LatheGeometry([new THREE.Vector2(R - .06, -.17), new THREE.Vector2(R + .04, -.17), new THREE.Vector2(R + .04, .17), new THREE.Vector2(R - .06, .17), new THREE.Vector2(R - .06, -.17)], 72);
  const spin = group3(g); const ring = mesh(ringGeo, o.drumCol || '#8d969e', {metal: .55, rough: .45}); ring.rotation.x = Math.PI / 2; spin.add(ring);
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, b = box3(.07, .05, .05, '#ffd21f', {glow: '#ffd21f', gi: .4, shadow: false}); b.position.set(Math.cos(a) * (R - .01), Math.sin(a) * (R - .01), .19); b.rotation.z = a; spin.add(b); }
  put(cyl3(R - .05, R - .05, .04, '#2b3239', {seg: 48, rough: .7}), 0, 0, -.15, g).rotation.x = Math.PI / 2;
  const sector = (r0, r1, a0, a1, d, col, op = {}) => { const s = new THREE.Shape(), n = 24; for (let k = 0; k <= n; k++) { const a = lerp(a0, a1, k / n); k ? s.lineTo(Math.cos(a) * r1, Math.sin(a) * r1) : s.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); }
    for (let k = n; k >= 0; k--) { const a = lerp(a0, a1, k / n); s.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); } const geo = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}); geo.translate(0, 0, -d / 2); return mesh(geo, col, op); };
  const shoes = [-1, 1].map(sd => { const sg = group3(g); const a0 = sd > 0 ? -1.25 : Math.PI + 1.25, a1 = sd > 0 ? 1.25 : Math.PI - 1.25;
    sg.add(sector(.46, .56, Math.min(a0, a1), Math.max(a0, a1), .2, '#b9c2ca', {metal: .4, rough: .45}));
    const lin = sector(.56, .62, Math.min(a0, a1), Math.max(a0, a1), .18, '#7a3a2c', {rough: .9}); lin.material = lin.material.clone(); sg.add(lin); sg.userData.lin = lin; sg.userData.sd = sd; return sg; });
  const cam = put(box3(.2, .1, .26, '#dfe6ec', {metal: .6, rough: .3}), 0, .5, 0, g);
  const lever = group3(g, 0, .5, .24); put(box3(.09, .7, .05, o.leverCol || '#ffd21f', {metal: .3, rough: .4}), 0, .35, 0, lever); put(cyl3(.07, .07, .09, '#3b434b', {seg: 20}), 0, 0, 0, lever).rotation.x = Math.PI / 2;
  g.userData = {spin, shoes, cam, lever, R}; return g; }
function setDrum(d, p, spin = 0) { const u = d.userData; u.spin.rotation.z = spin; u.cam.rotation.z = -p * .5; u.lever.rotation.z = -Math.asin(clamp(p) * .3 / .65);
  u.shoes.forEach(s => { s.position.x = s.userData.sd * .045 * clamp(p); s.userData.lin.material.emissive.set(p > .9 ? '#ff4b3a' : '#000000'); s.userData.lin.material.emissiveIntensity = p > .9 ? .8 * (p - .9) * 10 : 0; }); }

function SCENE3(id, natural, setup, draw) { SETUP3[id] = setup; SCENES[id] = {natural, draw}; }
function clearRoot3() {
  S3.remove(ROOT3); ROOT3.traverse(o => { if (o.geometry) o.geometry.dispose(); }); ROOT3 = new THREE.Group(); S3.add(ROOT3);
}
function useScene3(id) { if (CUR3 === id) return REFS3; clearRoot3(); S3.background = null; S3.fog = null; CUR3 = id; REFS3 = SETUP3[id](ROOT3) || {}; return REFS3; }
// loop helper for the last scene: in the final `dur` seconds, cut to scene `id` at t=0 (frame 1) for a seamless rewatch
let LOOP3 = null;
function loopCut(t, N, id = '01', dur = .25) { LOOP3 = t >= N - dur ? id : null; }
function renderShot(id, t, D) {
  const sc = SCENES[id]; if (!sc) throw new Error('No scene ' + id);
  const tt = Math.min(D ? t * sc.natural / D : t, sc.natural);
  ctx.save(); ctx.clearRect(0, 0, W, H);
  // a frame that only clears the HUD canvas is not presented by headless Chromium, so the last labels would linger: always draw one invisible-to-the-eye pixel
  ctx.fillStyle = `rgba(0,0,0,${.01 + (Math.round(t * 30) % 2) * .01})`; ctx.fillRect(0, 0, 2, 2);
  if (SETUP3[id]) { const refs = useScene3(id); LOOP3 = null; sc.draw(tt, refs);
    if (LOOP3) { const lid = LOOP3; ctx.clearRect(0, 0, W, H); const r2 = useScene3(lid); SCENES[lid].draw(0, r2); }
    R3.render(S3, CAM); drawFilm(t); }
  else sc.draw(tt);
  ctx.restore();
}
window.renderShot = renderShot;
// One flattened frame (3D + vignette + HUD) composed in JS. Screenshots of stacked canvases showed labels from the
// previous scene lingering on GitHub's Chromium (1 Jan 2027), so motion.py grabs frames from here instead.
const FLAT = document.createElement('canvas'); FLAT.width = W; FLAT.height = H; const fctx = FLAT.getContext('2d', {alpha: false, willReadFrequently: true});
let VIGN = null; if (REAL) { VIGN = document.createElement('canvas'); VIGN.width = W; VIGN.height = H; const g = VIGN.getContext('2d'); g.save(); g.translate(W * .5, H * .45); g.scale(W * .75, H * .6);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(12,9,5,.30)'); g.fillStyle = gr; g.fillRect(-2, -2, 4, 4); g.restore(); }
window.grabFrame = () => { fctx.drawImage(G3, 0, 0, W, H); if (VIGN) fctx.drawImage(VIGN, 0, 0); fctx.drawImage(cv, 0, 0); return FLAT.toDataURL('image/jpeg', .92).slice(23); };
