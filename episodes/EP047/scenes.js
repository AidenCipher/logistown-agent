// EP047 (1 Jan 2027) - Why do big trucks hiss when they park?  (MECHANISM format, second episode)
// Hook: a truck rolls to a stop, PSSHH, air bursts from under it -> x-ray the spring brake chamber -> the problem (a hose can burst) ->
// FAIL: air-only brakes, hose bursts, drum spins free -> reveal: a spring that is always pushing the brakes ON -> air holds it off ->
// parking: a valve lets the air out, the spring clamps -> the hiss is the grab, not the release -> truck parked, loops to 01.
// Colour code all through: BLUE = air, ORANGE = spring, YELLOW = lever/answer, RED = failure / brake lining biting.
// Simplified drawing (labelled): the chamber, lever and drum are placed side by side so all three read in one frame.
const RIG = {drum: [0, 0, 0], ch: [-.55, 1.15, .24]};     // drum centre; chamber axis (rod tip meets the lever top at p = 0)
// floating dust specks in the studio light (keeps the dark studio from compressing to mush, and reads as air)
function dust3(root, n = 1200) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.0055, 6, 4), mat('#a9c4dc', {glow: '#a9c4dc', gi: .5, shadow: false}), n); im.frustumCulled = false; root.add(im); im.userData.n = n; return im; }
function driveDust(im, t) { const m = new THREE.Matrix4(); for (let k = 0; k < im.userData.n; k++) { const x = -4.5 + rand(k) * 7.5, z = -2.5 + rand(k + 1) * 6.5, y = ((rand(k + 2) * 4.2 + t * (.05 + rand(k + 3) * .12)) % 4.2) - .2;
  const s = .5 + rand(k + 4) * 1.3; m.makeScale(s, s, s); m.setPosition(x + Math.sin(t * .7 + k) * .08, y, z + Math.cos(t * .6 + k * 1.3) * .08); im.setMatrixAt(k, m); } im.instanceMatrix.needsUpdate = true; }
function rig3(root, o = {}) { const g = group3(root, 0, .95, 0); const d = drum3(); g.add(d);
  const c = springBrake3({xray: true, glow: true, ...o}); c.position.set(...RIG.ch); g.add(c);
  // air hose from the chamber's port, up and out of frame; valve on it
  const pts = [v3(-1.0, 1.55, .24), v3(-1.02, 2.0, .3), v3(-1.35, 2.5, .35), v3(-2.2, 2.9, .3), v3(-3.6, 3.1, .2)];
  const hose = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, .06, 10, false), M_IN, {glow: M_IN, gi: .25, rough: .6}); hose.material = hose.material.clone(); g.add(hose);
  const valve = group3(g, -1.35, 2.5, .35); put(box3(.26, .2, .2, '#c9d2da', {metal: .5, rough: .35}), 0, 0, 0, valve); put(cyl3(.05, .05, .14, '#3b434b'), 0, .16, 0, valve);
  return {g, d, c, hose, valve, puffs: puffs3(g, 14), dust: dust3(root)}; }
function puffs3(parent, n = 10, col = '#e8f2f8') { const a = []; for (let k = 0; k < n; k++) { const b = put(ball3(.3, col, {shadow: false, opacity: .45, seg: 14}), 0, -99, 0, parent); b.material = b.material.clone(); b.material.depthWrite = false; a.push(b); } return a; }
function valveWorld(r) { r.valve.updateWorldMatrix(true, false); const p = v3(0, -.12, .05).applyMatrix4(r.valve.matrixWorld); return [p.x, p.y, p.z]; }
function chamberWorld(r, x = -.6) { r.c.updateWorldMatrix(true, false); const p = v3(x, 0, 0).applyMatrix4(r.c.matrixWorld); return [p.x, p.y, p.z]; }
// decelerating drum: full speed w until t0, then stops smoothly over d seconds; returns the drum angle
function spinStop(t, w, t0, d) { if (t < t0) return w * t; const u = Math.min(t - t0, d); return w * t0 + w * (u - u * u / (2 * d)); }
function spinStart(t, w, t0, ramp = .6) { const u = Math.max(0, t - t0); return u < ramp ? w * u * u / (2 * ramp) : w * (ramp / 2 + u - ramp); }

// ---- outdoors: an evening truck stop, truck faces +x ----
function lot(root) { sky3('#7fa6cf', '#f1d2a8'); SUN.position.set(-30, 9, 24); SUN.target.position.set(0, 0, 0); SUN.target.updateMatrixWorld(); SUN.intensity = 2.0; SUN.color.set(0xffd2a0);
  const gnd = ground3(root, '#5b5f62'); gnd.position.y = 0;
  { const N = 16000, im = new THREE.InstancedMesh(STONE_LITE, mat('#8c9094', {rough: 1}), N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    for (let k = 0; k < N; k++) { const sc = .07 + rand(k + 5) * .14; e.set(rand(k) * 6, rand(k + 1) * 6, 0); q.setFromEuler(e); m.compose(v3(-22 + rand(k * 3 + 1) * 44, .005, -7 + rand(k * 3 + 2) * 14), q, v3(sc, sc * .4, sc)); im.setMatrixAt(k, m); im.setColorAt(k, c.setHSL(.08, .04, .28 + rand(k + 9) * .35)); }
    im.receiveShadow = true; root.add(im); }
  for (let k = -6; k < 7; k++) put(box3(.15, .012, 5.5, '#e9e4d6', {shadow: false, rough: .8}), k * 4.2 + 2, .006, -4.5, root);
  put(box3(60, .012, .15, '#e9ca4e', {shadow: false}), 0, .006, 2.2, root);
  for (let k = 0; k < 14; k++) { const x = -40 + k * 6.5 + rand(k) * 3, z = -22 - rand(k + 4) * 10; tree3(root, x, z, 1.5 + rand(k + 2) * 1.2, k % 2 ? '#4d6b3a' : '#5a7a44'); }
  put(box3(26, 7, 10, '#b9ada0', {rough: .9}), 14, 3.5, -34, root); put(box3(26.4, .6, 10.4, '#6d5a4c'), 14, 7.2, -34, root);
  for (let k = 0; k < 6; k++) put(box3(3, 4, .1, '#3b434b', {rough: .4}), 4 + k * 4, 2, -28.95, root);
  for (let k = 0; k < 4; k++) { const s = semi3({cab: ['#2f6ea5', '#b5432f', '#e9eef2', '#3f7d58'][k], trailer: '#d9dde0'}); s.position.set(-18 + k * 12, 0, -9.5); s.rotation.y = .02 * k; root.add(s); }
  const tr = semi3({cab: '#c0392b', trailer: '#eef1f3'}); root.add(tr); return tr; }
function rollTruckTo(tr, x) { tr.position.x = x; tr.userData.wheels.forEach(w => spinWheel(w, x / .5)); }
const STOP = 1.3, V0 = 6;                                // truck decelerates to a stop at t = STOP, from V0 m/s
const stopPos = t => { const u = Math.min(t, STOP); return -V0 * STOP / 2 + V0 * (u - u * u / (2 * STOP)); };

// 01 low on the drive wheels as the truck rolls in and stops; PSSHH, air bursts from under it; title from frame 1
SCENE3('01', 3.0, root => { const tr = lot(root); return {tr, puffs: puffs3(root, 16, '#eef4f8')}; }, (t, r) => {
  const x = stopPos(t); rollTruckTo(r.tr, x); const wx = x + 4.75;
  const h = t - STOP; r.puffs.forEach((p, k) => { const q = ((h * 1.2 + k / 12) % 1 + 1) % 1, on = h > 0 && h < 1.6, a = k * 2.4;
    p.position.set(wx - 1.0 + Math.cos(a) * q * 1.4, .35 + q * .9, .9 + q * 1.8 + Math.sin(a) * q * .4); p.scale.setScalar(on ? (.2 + q * .9) * (1 - seg(h, 1.0, 1.6)) : .0001); });
  const c = easeOut(seg(t, 0, 3.0)); cam([wx + lerp(3.4, 1.1, c), lerp(.55, .9, c), lerp(4.6, 5.4, c)], [wx - lerp(.4, 1.2, c), .62, 1.1], 46, t > STOP && t < STOP + .3 ? .012 : 0, t);
  hookTitle(t, T('WHY THE HISS', 'PARK HOTE HI'), T('WHEN IT PARKS?', 'PHUSSS KYUN?'), {hold: true, y: 400, end: 2.2});
});
CUE('01', [[0, 'engine', .7], [.4, 'thud', .3], [1.25, 'thud', .6], [1.3, 'hiss', 1.0], [1.9, 'hiss', .5]]);

// 02 studio x-ray: the chamber's shell fades to glass; the spring and the blue air inside; slow orbit
SCENE3('02', 4.2, root => { studio3(root); const r = rig3(root); shellOpacity(r.c, 1); return r; }, (t, r) => { driveDust(r.dust, t);
  const x = seg(t, .9, 1.7); shellOpacity(r.c, lerp(1, .2, x)); r.c.userData.spring.visible = r.c.userData.piston.visible = x > .05; r.c.userData.air.visible = x > .05; setBrake(r.c, 0);
  setDrum(r.d, 0, -t * 2.2);
  const a = lerp(-.62, -.38, seg(t, 0, 4.2)); camOrbit([-.55, 1.5, .2], lerp(6.4, 5.6, easeOut(seg(t, 0, 4.2))), a, .6, 40);
  tag3(T('AIR CAN', 'HAWA KA DIBBA'), chamberWorld(r, -.9).map((v, i) => i === 1 ? v + .42 : v), 60, -300, M_IN, seg(t, .35, .6), 50);
  tag3(T('BIG SPRING', 'BADI SPRING'), chamberWorld(r, -1.0), -60, 330, M_OUT, seg(t, 2.0, 2.3), 50);
});
CUE('02', [[0, 'whoosh', .5], [.35, 'pop', .6], [.9, 'whoosh', .5], [2.0, 'pop', .6]]);

// 03 the problem: push along the air hose, it throbs; "what if it bursts?"
SCENE3('03', 3.4, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t); setBrake(r.c, 0); setDrum(r.d, 0, -t * 2.2);
  const pulse = .25 + .6 * Math.max(0, Math.sin(t * 7)); r.hose.material.emissiveIntensity = pulse;
  camMove(seg(t, 0, 3.4), [[-3.2, 3.7, 3.4], [-2.0, 3.55, .3]], [[-.8, 2.6, 3.6], [-.9, 2.55, .3]], 40, 42);
  tag3(T('AIR HOSE', 'HAWA KA PIPE'), [-2.2, .95 + 2.9, .3], 80, -330, M_IN, seg(t, .3, .55), 50);
  banner(T('WHAT IF IT BURSTS?', 'PIPE PHAT GAYA TOH?'), 1150, '#ff4b3a', seg(t, 1.5, 1.75), 64);
});
CUE('03', [[0, 'whoosh', .5], [.3, 'pop', .6], [1.5, 'thud', .5]]);

// 04 FAIL: air-only brakes. Air behind the piston pushes the brake on; the hose snaps, the air rushes out, the drum spins free
SCENE3('04', 4.0, root => { studio3(root, {bottom: '#5b3434', floor: '#3a2a2a'}); const r = rig3(root); r.c.userData.spring.visible = false; return {...r, sp: sparks3(r.g, 40, '#ffe7c2')}; }, (t, r) => { driveDust(r.dust, t);
  const snap = 1.25, gone = ease(seg(t, snap, snap + .45)), u = r.c.userData, p = 1 - gone;
  const xp = lerp(SB.x0, SB.x1, p); u.piston.position.x = xp; u.rod.position.x = xp + SB.rod / 2; u.clevis.position.x = xp + SB.rod; u.p = p;
  const al = Math.max(.002, xp - SB.rear - .06) * (1 - gone); u.air.scale.set(1, al, 1); u.air.position.x = SB.rear + .03 + al / 2; u.air.visible = al > .01;
  setDrum(r.d, p, -spinStart(t, 9, snap + .2, 1.2));
  r.hose.material.color.set(t > snap ? '#ff4b3a' : M_IN); r.hose.material.emissive.set(t > snap ? '#ff4b3a' : M_IN);
  const e = [-2.2, .95 + 2.9, .3]; r.puffs.forEach((q, k) => { const w = ((t * 2.2 + k / 10) % 1), on = t > snap && t < snap + 1.6; q.position.set(e[0] - .6 + w * -1.6 + (rand(k) - .5) * w, e[1] - .95 + w * .8, e[2] + .2 + w * 1.4); q.scale.setScalar(on ? (.25 + w * 1.3) * (1 - seg(t, snap + 1.1, snap + 1.6)) : .0001); });
  driveSparks(r.sp, t, [e[0] + .4, e[1] - .95, e[2]], [-.6, .3], t > snap && t < snap + .35, .6);
  camMove(easeOut(seg(t, 0, 4.0)), [[-4.2, 2.8, 4.6], [-.8, 1.7, .2]], [[-1.2, 2.2, 6.0], [-.5, 1.4, .2]], 40, 40, t > snap && t < snap + .5 ? .04 * (1 - (t - snap) / .5) : 0, t);
  banner(T('IF ONLY AIR DID IT', 'AGAR SIRF HAWA HOTI'), 330, '#e9eef2', seg(t, .1, .35), 54);
  banner(T('NO BRAKES!', 'BRAKE GAYAB!'), 1150, '#ff4b3a', seg(t, 2.1, 2.3), 92);
});
CUE('04', [[0, 'whoosh', .5], [.1, 'pop', .5], [1.25, 'crack', 1.0], [1.27, 'hiss', 1.0], [1.9, 'hiss', .6], [2.1, 'thud', .8]]);

// 05 the reveal: no air at all, and the spring shoves the rod, the lever turns, the shoes bite, the drum stops
SCENE3('05', 3.8, root => { studio3(root); const r = rig3(root); return r; }, (t, r) => { driveDust(r.dust, t);
  const p = back(seg(t, .55, .85)); setBrake(r.c, Math.min(1, p), 0); setDrum(r.d, Math.min(1, p), -spinStop(t, 5, .6, .35));
  r.c.userData.spring.material.emissiveIntensity = .35 + .9 * seg(t, .5, .8);
  camMove(seg(t, 0, 3.8), [[-3.6, 2.7, 4.7], [-1.0, 1.95, .24]], [[-2.4, 2.1, 5.7], [-.5, 1.45, .2]], 38, 40, t > .85 && t < 1.1 ? .02 : 0, t);
  tag3(T('THE SPRING', 'SPRING'), chamberWorld(r, -.9), -80, -320, M_OUT, seg(t, .2, .45), 50);
  banner(T('SPRING = BRAKES ON', 'SPRING = BRAKE ON'), 1150, '#ffd21f', seg(t, 1.6, 1.9), 72);
  banner(T('simplified drawing', 'simple drawing'), 1245, '#cfe0ee', seg(t, 2.3, 2.55), 38);
});
CUE('05', [[0, 'whoosh', .5], [.2, 'pop', .5], [.62, 'thud', 1.0], [.66, 'crack', .5], [1.6, 'chime', .8]]);

// 06 driving: air flows in down the hose, squeezes the spring back, the shoes let go, the drum spins up; slow orbit
SCENE3('06', 4.0, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t);
  const f = ease(seg(t, .5, 1.9)); setBrake(r.c, 1 - f, f); setDrum(r.d, 1 - f, -spinStart(t, 5, 1.6, .8));
  r.hose.material.emissiveIntensity = .2 + .9 * seg(t, .2, .5) * (1 - seg(t, 2.2, 3.0)) * (.6 + .4 * Math.sin(t * 14));
  const a = lerp(-.55, -.25, seg(t, 0, 4.0)); camOrbit([-.55, 1.5, .2], 5.8, a, .55, 40);
  tag3(T('AIR IN', 'HAWA ANDAR'), chamberWorld(r, -.55).map((v, i) => i === 1 ? v + .42 : v), 90, -300, M_IN, seg(t, .5, .75), 50);
  banner(T('AIR HOLDS IT OFF', 'HAWA ROKE RAKHTI HAI'), 1150, '#ffd21f', seg(t, 2.4, 2.7), 66);
});
CUE('06', [[0, 'whoosh', .4], [.5, 'hiss', .35], [1.6, 'click', .7], [2.4, 'pop', .6]]);

// 07 parking: the valve opens, air rushes out, the spring stretches, the lever turns, the drum stops dead
SCENE3('07', 4.6, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t);
  const open = 1.0, f = ease(seg(t, open, open + .8)); setBrake(r.c, f, 1 - f); setDrum(r.d, f, -spinStop(t, 5, open + .2, .6));
  const vw = valveWorld(r).map((v, i) => v - [0, .95, 0][i]); r.puffs.forEach((q, k) => { const w = ((t * 2.0 + k / 10) % 1), on = t > open && t < open + 1.9; q.position.set(vw[0] + (rand(k) - .5) * w * .8, vw[1] - .1 - w * .7, vw[2] + .1 + w * 1.5); q.scale.setScalar(on ? (.12 + w * .55) * (1 - seg(t, open + 1.3, open + 1.9)) : .0001); });
  r.hose.material.emissiveIntensity = .25 * (1 - f);
  camMove(seg(t, 0, 4.6), [[-3.5, 3.3, 4.9], [-1.1, 2.5, .3]], [[-2.2, 2.2, 5.8], [-.55, 1.5, .2]], 38, 40);
  tag3(T('VALVE OPENS', 'VALVE KHULA'), [vw[0], vw[1] + .95, vw[2]], 120, -300, '#e9eef2', seg(t, .3, .55) * (1 - seg(t, 2.3, 2.5)), 48);
  banner(T('AIR OUT = BRAKES ON', 'HAWA BAHAR = BRAKE ON'), 1150, '#ffd21f', seg(t, 2.6, 2.9), 64);
});
CUE('07', [[0, 'whoosh', .4], [.3, 'click', .8], [1.0, 'hiss', 1.0], [1.55, 'hiss', .6], [1.8, 'thud', .9]]);

// 08 close on the clamped drum, linings glowing red, last wisps of air; "not letting go" -> "it's grabbing"
SCENE3('08', 3.6, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t); setBrake(r.c, 1, 0); setDrum(r.d, 1, -1.3);
  const vw = valveWorld(r).map((v, i) => v - [0, .95, 0][i]); r.puffs.forEach((q, k) => { const w = ((t * 1.4 + k / 10) % 1); q.position.set(vw[0] + (rand(k) - .5) * w, vw[1] - .1 - w * .5, vw[2] + .1 + w * 1.2); q.scale.setScalar((.1 + w * .45) * (1 - seg(t, .0, 1.8))); });
  const a = lerp(.45, -.15, seg(t, 0, 3.6)); camOrbit([-.2, 1.1, .2], lerp(3.6, 3.0, seg(t, 0, 3.6)), a, .5, 38);
  banner(T('NOT LETTING GO', 'CHHOOTNA NAHI'), 330, '#ff6a5c', seg(t, .2, .45) * (1 - seg(t, 1.6, 1.8)), 60);
  banner(T("IT'S GRABBING", 'PAKADNA HAI'), 1150, '#ffd21f', seg(t, 1.7, 1.95), 80);
  tag3(T('BRAKE SHOES', 'BRAKE SHOE'), [.62, .95 + .05, .1], 60, -260, '#ff6a5c', seg(t, .6, .85), 46);
});
CUE('08', [[0, 'whoosh', .4], [.2, 'pop', .6], [.6, 'pop', .4], [1.7, 'chime', .8]]);

// 09 wide: the truck parked in the lot, last wisp of air, camera cranes up and away; cut back to frame 1 for the loop
SCENE3('09', 3.6, root => { const tr = lot(root); rollTruckTo(tr, stopPos(9)); return {tr, puffs: puffs3(root, 10, '#eef4f8')}; }, (t, r) => {
  const wx = r.tr.position.x + 4.75; r.puffs.forEach((p, k) => { const q = ((t * .9 + k / 8) % 1); p.position.set(wx - 1.0 + q * .6, .35 + q * 1.1, 1.0 + q * 1.6); p.scale.setScalar((.15 + q * .7) * (1 - seg(t, 0, 2.2))); });
  camMove(seg(t, 0, 3.6), [[wx + 4, 1.6, 9], [wx - 2, 1.2, 0]], [[wx + 10, 7.5, 17], [wx - 3, .6, -1]], 44, 48);
  loopCut(t, 3.6, '01', .12);
});
CUE('09', [[0, 'whoosh', .5], [0, 'hiss', .3], [.8, 'engine', .3]]);
