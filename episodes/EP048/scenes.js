// EP048 (2 Jan 2027) - How does the fuel nozzle know your tank is full?  (MECHANISM format, third episode)
// Hook: a nozzle pumping fuel into a car, then CLICK -> x-ray: a tiny hole near the tip, a thin tube back to the handle ->
// the problem (nobody can see inside the tank) -> FAIL: no shut-off, fuel spills -> reveal: suction from the narrow throat ->
// tip in air: air flows, suction weak -> fuel covers the hole: suction jumps, the diaphragm is pulled ->
// latch trips, spring snaps the valve shut, no chip or battery -> back at the car, loops to 01.
// Colour code all through: ORANGE = fuel, BLUE = air / suction tube, GREEN = diaphragm + latch, YELLOW = valve + spring / answer, RED = failure.
// Simplified drawing (labelled): real nozzles hide the tube inside the spout and the diaphragm under the handle; here they sit outside so all read at once.

const FUEL = M_OUT, AIR = M_IN, DIA = '#35d07f', VAL = '#ffd21f';
const NZ = {hole: [.1, .15], venturi: 1.6, seat: 2.05, open: 2.22, shut: 2.07, top: 2.36, dia: [.62, 1.72]};   // nozzle-local, spout tip at the origin
const TIPY = 2.0, NECK = [1.5, 2.6], TANK_TOP = 1.5;                                                          // studio world heights
const HOLEY = TIPY + NZ.hole[1];

// floating dust specks in the studio light (keeps the dark studio from compressing to mush)
function dust3(root, n = 1100) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.0055, 6, 4), mat('#a9c4dc', {glow: '#a9c4dc', gi: .5, shadow: false}), n); im.frustumCulled = false; root.add(im); im.userData.n = n; return im; }
function driveDust(im, t) { const m = new THREE.Matrix4(); for (let k = 0; k < im.userData.n; k++) { const x = -3.5 + rand(k) * 7, z = -2.5 + rand(k + 1) * 6, y = ((rand(k + 2) * 5 + t * (.05 + rand(k + 3) * .12)) % 5) - .2;
  const s = .5 + rand(k + 4) * 1.3; m.makeScale(s, s, s); m.setPosition(x + Math.sin(t * .7 + k) * .08, y, z + Math.cos(t * .6 + k * 1.3) * .08); im.setMatrixAt(k, m); } im.instanceMatrix.needsUpdate = true; }
const glassy = (m, a) => { m.material.transparent = true; m.material.opacity = a; m.material.depthWrite = a > .95; };
const own = m => { m.material = m.material.clone(); return m; };
const tube3 = (pts, r, col, o = {}) => own(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), 48, r, 10, false), col, o));
function balls3(parent, n, r, col, gi = 1.2) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), mat(col, {glow: col, gi, shadow: false}), n); im.frustumCulled = false; parent.add(im); return im; }
function setBall(im, k, p, s) { const m = new THREE.Matrix4(); m.makeScale(s, s, s); m.setPosition(p.x, p.y, p.z); im.setMatrixAt(k, m); }

// ---- new kit part (EP048): fuel nozzle with automatic shut-off, spout pointing down (-y), tip at the local origin ----
// userData: shells (fade to glass), holeDot, tubeA/tubeB (sensing tube: hole -> diaphragm -> throat), throat (venturi ring),
// dia (diaphragm disc), latch, disc + spring (main valve), trigger. setNozzle(n, s) poses it; curves for particles in local coords.
function nozzle3(o = {}) { const g = new THREE.Group(), sh = [];
  const spout = own(cyl3(.1, .1, 1.4, '#b9c2ca', {metal: .6, rough: .3, seg: 32})); spout.position.y = .7; g.add(spout); sh.push(spout);
  const lip = cyl3(.115, .115, .06, '#8d969e', {metal: .6, rough: .35, seg: 32}); lip.position.y = .03; g.add(lip);
  const body = own(box3(1.0, 1.0, .42, o.body || '#1f6b45', {rough: .45, metal: .15})); body.position.set(.05, 1.9, 0); g.add(body); sh.push(body);
  const bodyEdge = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({color: 0x5fbf8a})); bodyEdge.position.copy(body.position); g.add(bodyEdge);
  const boot = own(cyl3(.16, .13, .28, '#2a3038', {rough: .7, seg: 28})); boot.position.y = 1.32; g.add(boot); sh.push(boot);
  const chamber = own(cyl3(.24, .24, .22, '#2a3038', {rough: .5, metal: .2, seg: 32})); chamber.rotation.z = Math.PI / 2; chamber.position.set(NZ.dia[0] + .02, NZ.dia[1], 0); g.add(chamber); sh.push(chamber);
  const hole = put(ball3(.03, '#0b1118', {shadow: false}), NZ.hole[0] + .005, NZ.hole[1], 0, g);
  const A = new THREE.CatmullRomCurve3([v3(.1, .15, 0), v3(.125, .45, 0), v3(.125, 1.25, 0), v3(.32, 1.55, 0), v3(.52, 1.72, 0)]);
  const B = new THREE.CatmullRomCurve3([v3(.52, 1.72, 0), v3(.36, 1.64, 0), v3(.2, 1.6, 0), v3(.06, 1.6, 0)]);
  const tubeA = own(mesh(new THREE.TubeGeometry(A, 64, .024, 8, false), AIR, {glow: AIR, gi: .35, rough: .5})); g.add(tubeA);
  const tubeB = own(mesh(new THREE.TubeGeometry(B, 32, .024, 8, false), AIR, {glow: AIR, gi: .35, rough: .5})); g.add(tubeB);
  const throat = own(mesh(new THREE.TorusGeometry(.085, .035, 12, 40), '#dfe6ec', {metal: .5, rough: .3})); throat.rotation.x = Math.PI / 2; throat.position.y = NZ.venturi; g.add(throat);
  const dia = own(cyl3(.2, .2, .03, DIA, {glow: DIA, gi: .3, rough: .6, seg: 32})); dia.rotation.z = Math.PI / 2; dia.position.set(NZ.dia[0], NZ.dia[1], 0); g.add(dia);
  const latch = group3(g, .3, 1.96, 0); const lb = put(box3(.6, .05, .06, DIA, {glow: DIA, gi: .25}), 0, 0, 0, latch); lb.rotation.z = 2.49;
  put(box3(.08, .2, .05, DIA, {glow: DIA, gi: .25}), .23, -.15, 0, latch);
  const seat = put(new THREE.Mesh(new THREE.TorusGeometry(.13, .025, 10, 40), mat('#8d969e', {metal: .5, rough: .4})), 0, NZ.seat - .03, 0, g); seat.rotation.x = Math.PI / 2;
  const disc = own(cyl3(.14, .14, .05, VAL, {glow: VAL, gi: .3, metal: .3, rough: .4, seg: 32})); g.add(disc);
  const stem = own(cyl3(.022, .022, .3, VAL, {metal: .4})); g.add(stem);
  const spring = own(coil3(.09, 5, .018, VAL, {glow: VAL, gi: .25})); spring.rotation.z = Math.PI / 2; g.add(spring);
  put(box3(.3, .04, .22, '#59636d', {metal: .4}), 0, NZ.top + .02, 0, g);
  const trigger = group3(g, -.42, 1.3, 0); put(box3(.92, .07, .12, '#9aa3ab', {metal: .5, rough: .35}), .46, -.05, 0, trigger);
  put(box3(1.02, .05, .1, '#59636d', {metal: .4}), .06, 1.06, 0, g); put(box3(.05, .26, .1, '#59636d', {metal: .4}), -.43, 1.18, 0, g);
  const stub = cyl3(.13, .13, .3, '#20262d', {rough: .7, seg: 24}); stub.position.set(-.1, 2.52, 0); g.add(stub);
  let hose = null; if (o.hose !== false) { hose = tube3([[-.1, 2.6, 0], [-.1, 3.0, 0], [-.5, 3.6, .05], [-1.6, 4.2, .05], [-3.4, 4.5, 0]], .12, '#20262d', {rough: .75}); g.add(hose); }
  g.userData = {sh, bodyEdge, spout, body, chamber, hole, A, B, tubeA, tubeB, throat, dia, latch, disc, stem, spring, trigger, hose};
  setNozzle(g, {}); return g; }
// s: shell (1 solid .. 0.15 glass), valve (0 open .. 1 shut), latch (0 set .. 1 tripped), dia (0 .. 1 pulled in), trigger (0 held .. 1 dropped), throatGlow, tube ('air' | 'spike' | 'off')
function setNozzle(n, s) { const u = n.userData, sh = s.shell ?? 1, inside = sh < .97;
  u.sh.forEach(m => glassy(m, sh)); [u.tubeA, u.tubeB, u.throat, u.dia, u.latch, u.disc, u.stem, u.spring].forEach(m => m.visible = inside);
  u.bodyEdge.visible = inside; u.tubeA.visible = u.tubeB.visible = inside && s.tube !== 'off';
  [u.tubeA, u.tubeB].forEach(m => { m.material.emissiveIntensity = .35 + (s.tubeGlow || 0) * 1.4; });
  u.throat.material.emissive.set(AIR); u.throat.material.emissiveIntensity = s.throatGlow || 0;
  const d = clamp(s.dia || 0); u.dia.position.x = NZ.dia[0] - .07 * d; u.dia.scale.set(1, 1 + .5 * d, 1); u.dia.material.emissiveIntensity = .3 + 1.2 * d;
  u.latch.rotation.z = .4 * clamp(s.latch || 0);
  const v = s.valve || 0, y = lerp(NZ.open, NZ.shut, v); u.disc.position.y = y; u.stem.position.y = y - .17; u.spring.position.y = y + .025; u.spring.scale.x = NZ.top - y - .025;
  u.disc.material.emissiveIntensity = .3 + (s.valveGlow || 0) * 1.2;
  u.trigger.rotation.z = -.3 * clamp(s.trigger || 0); }

// ---- studio rig: cut-away tank + filler neck, nozzle in the neck, fuel stream, fuel and air particles ----
function rig3(root, o = {}) { const g = group3(root, 0, 0, 0);
  const tank = own(box3(2.6, 1.5, 1.4, '#9fb3c4', {rough: .2, metal: .1})); tank.position.y = .75; g.add(tank); glassy(tank, .16);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.6, 1.5, 1.4)), new THREE.LineBasicMaterial({color: 0x8fb0c8})); edges.position.y = .75; g.add(edges);
  const neck = own(cyl3(.22, .22, NECK[1] - NECK[0], '#9fb3c4', {rough: .2, seg: 40})); neck.position.y = (NECK[0] + NECK[1]) / 2; g.add(neck); glassy(neck, .2);
  const rim = put(new THREE.Mesh(new THREE.TorusGeometry(.22, .025, 10, 40), mat('#c9d2da', {metal: .5, rough: .3})), 0, NECK[1], 0, g); rim.rotation.x = Math.PI / 2;
  const fuel = own(box3(2.52, 1, 1.32, FUEL, {glow: FUEL, gi: .35, rough: .15, opacity: .82})); g.add(fuel);
  const fneck = own(cyl3(.2, .2, 1, FUEL, {glow: FUEL, gi: .4, rough: .15, opacity: .85, seg: 32})); g.add(fneck);
  const stream = own(cyl3(.05, .04, 1, FUEL, {glow: FUEL, gi: .9, shadow: false, seg: 16})); g.add(stream);
  const puddle = own(cyl3(1, 1, .012, FUEL, {glow: FUEL, gi: .4, rough: .1, seg: 48})); puddle.position.set(1.0, .006, .9); puddle.visible = false; g.add(puddle);
  const nz = nozzle3(o); nz.position.set(0, TIPY, 0); g.add(nz);
  return {g, tank, fuel, fneck, stream, puddle, nz, fd: balls3(nz, 48, .034, FUEL, 1.1), ad: balls3(nz, 22, .028, AIR, 1.6), spill: balls3(g, 60, .045, FUEL, .9), dust: dust3(root)}; }
// fuel level (world y): tank then neck
function setLevel(r, L) { const lt = clamp(L, .02, TANK_TOP - .02); r.fuel.scale.y = lt; r.fuel.position.y = lt / 2 + .01;
  const ln = clamp(L - TANK_TOP, 0, NECK[1] - NECK[0]); r.fneck.visible = ln > .01; r.fneck.scale.y = Math.max(ln, .001); r.fneck.position.y = TANK_TOP + ln / 2; }
// fuel falling through the nozzle: drops spawned until tStop; stream from the tip down to the surface while it flows
function driveFuel(r, t, L, tStop = 99, sp = 1.5) { const N = 48;
  for (let k = 0; k < N; k++) { const u = (t * sp + k / N) % 1, born = t - u / sp, y = 2.45 - u * 2.45, a = k * 2.4, rr = .035 + rand(k) * .03;
    const x = y > 1.4 ? Math.cos(a) * rr * 1.6 : Math.cos(a) * rr, z = Math.sin(a) * rr; setBall(r.fd, k, v3(x, y, z), born < tStop && born > -9 ? 1 : .0001); }
  r.fd.instanceMatrix.needsUpdate = true;
  const flowing = t < tStop + .12 && L < TIPY - .02, top = TIPY - (t > tStop ? (t - tStop) * 6 : 0), len = top - L;
  r.stream.visible = flowing && len > .02; if (r.stream.visible) { r.stream.scale.y = len; r.stream.position.y = L + len / 2; r.stream.scale.x = r.stream.scale.z = 1 + .15 * Math.sin(t * 40); } }
// air drawn in at the hole, up the sensing tube to the diaphragm, then across to the throat; q = 0..1 how much flows, tStop = when the hole was covered
function driveAir(r, t, q = 1, tStop = 99) { const N = 22, u0 = r.nz.userData, sp = .8;
  for (let k = 0; k < N; k++) { const u = (t * sp + k / N) % 1, born = t - u / sp, p = u < .72 ? u0.A.getPointAt(u / .72) : u0.B.getPointAt((u - .72) / .28);
    setBall(r.ad, k, p, q > 0 && born < tStop ? q : .0001); } r.ad.instanceMatrix.needsUpdate = true; }
const rigW = (r, x, y) => [r.nz.position.x + x, r.nz.position.y + y, .02];

// ---- outdoors: a fuel station, car facing +x, filler on the car's near (+z) side ----
function station(root) { sky3('#86b4dd', '#eef0ea'); SUN.position.set(-18, 20, 22); SUN.target.position.set(0, 0, 0); SUN.target.updateMatrixWorld(); SUN.intensity = 2.1; SUN.color.set(0xfff0da);
  ground3(root, '#8e9196');
  { const N = 9000, im = new THREE.InstancedMesh(STONE_LITE, mat('#9a9da1', {rough: 1}), N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    for (let k = 0; k < N; k++) { const sc = .05 + rand(k + 5) * .08; e.set(rand(k) * 6, rand(k + 1) * 6, 0); q.setFromEuler(e); m.compose(v3(-14 + rand(k * 3 + 1) * 28, .004, -6 + rand(k * 3 + 2) * 14), q, v3(sc, sc * .3, sc)); im.setMatrixAt(k, m); im.setColorAt(k, c.setHSL(.08, .03, .34 + rand(k + 9) * .3)); }
    im.receiveShadow = true; root.add(im); }
  for (let k = 0; k < 7; k++) put(box3(.12, .012, 4.5, '#ecebe4', {shadow: false, rough: .8}), -9 + k * 3.2, .006, -2.2, root);
  put(box3(16, .7, 11, '#eef1f3', {rough: .5}), -1.5, 5.6, .5, root); put(box3(16.2, .35, 11.2, '#c23b2c', {rough: .5}), -1.5, 6.1, .5, root);
  for (let k = 0; k < 6; k++) put(box3(1.8, .04, .5, '#fffaf0', {glow: '#fffaf0', gi: 1.4, shadow: false}), -7 + k * 2.4, 5.24, 2.0, root);
  [[-7, -4], [4, -4], [-7, 5], [4, 5]].forEach(([x, z]) => put(box3(.4, 5.3, .4, '#d9dde0', {rough: .6}), x, 2.65, z, root));
  put(box3(4.0, .22, 1.3, '#c9cbc4', {rough: .9}), -2.8, .11, 2.7, root);
  const disp = group3(root, -3.0, .22, 2.7); put(box3(1.0, 2.1, .7, '#e9eef2', {rough: .4}), 0, 1.05, 0, disp); put(box3(1.02, .45, .72, '#1f6b45', {rough: .45}), 0, 1.95, 0, disp);
  put(box3(.6, .32, .02, '#13324a', {glow: '#2a6f9e', gi: .6, shadow: false}), 0, 1.45, .36, disp); put(box3(.18, .4, .12, '#2a3038'), .32, .95, .4, disp);
  for (let k = 0; k < 12; k++) { const x = -26 + k * 4.6 + rand(k) * 2, z = -18 - rand(k + 4) * 8; tree3(root, x, z, 1.4 + rand(k + 2) * 1.1, k % 2 ? '#4d6b3a' : '#5a7a44'); }
  put(box3(12, 4.5, 6, '#c9bca9', {rough: .9}), 9, 2.25, -14, root); for (let k = 0; k < 4; k++) put(box3(2.2, 2.4, .1, '#2f3a44', {rough: .2, metal: .3}), 5 + k * 2.8, 2.0, -10.95, root);
  const car = car3('#2f6ea5'); root.add(car);
  const flap = put(cyl3(.1, .1, .02, '#1a2027', {seg: 24}), -1.6, .98, .852, root); flap.rotation.x = Math.PI / 2;
  const door = put(box3(.24, .24, .02, '#2f6ea5'), -1.82, .98, .95, root); door.rotation.y = -1.2;
  const holder = group3(root, -1.6, .98, .86); holder.rotation.y = -Math.PI / 2;      // holder local +x = world +z (out of the car)
  const nz = nozzle3({hose: false}); nz.scale.setScalar(.2); nz.rotation.z = -1.0; holder.add(nz);
  return {car, nz, disp, hose: null}; }
function hoseOut(root, r, t, sway = 1) { if (r.hose) { root.remove(r.hose); r.hose.geometry.dispose(); }
  r.nz.updateWorldMatrix(true, false); const a = v3(-.1, 2.6, 0).applyMatrix4(r.nz.matrixWorld), b = v3(-2.5, 1.4, 3.15), w = Math.sin(t * 2.3) * .05 * sway;
  const pts = [a, v3(a.x - .05, a.y + .25, a.z + .2), v3(lerp(a.x, b.x, .35) + w, .35 + w, lerp(a.z, b.z, .45) + w), v3(lerp(a.x, b.x, .75), .45, lerp(a.z, b.z, .8) - w), v3(b.x + .1, .9, b.z), b];
  r.hose = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .035, 8, false), '#20262d', {rough: .75}); root.add(r.hose); }
const nzWorld = (r, x, y) => { r.nz.updateWorldMatrix(true, false); const p = v3(x, y, 0).applyMatrix4(r.nz.matrixWorld); return [p.x, p.y, p.z]; };

// 01 close on the nozzle in the car's filler, fuel running (hose trembling), push-in; CLICK at 2.35 s; title from frame 1
SCENE3('01', 3.0, root => { const r = station(root); r.root = root; return r; }, (t, r) => {
  const drop = seg(t, 2.35, 2.45); setNozzle(r.nz, {trigger: drop}); hoseOut(r.root, r, t, 1 - drop * .7);
  r.nz.rotation.z = -1.0 + (t < 2.35 ? Math.sin(t * 55) * .004 : 0);
  const c = easeOut(seg(t, 0, 3.0)), f = nzWorld(r, .1, 1.5); cam([f[0] + lerp(1.25, .72, c), f[1] + lerp(.34, .17, c), f[2] + lerp(1.15, .66, c)], [f[0] - .02, f[1] + lerp(.12, .07, c), f[2] - .06], 44, t > 2.35 && t < 2.6 ? .006 : 0, t);
  hookTitle(t, T('HOW DOES IT KNOW', 'TANKI FULL HAI,'), T('THE TANK IS FULL?', 'YE KAISE JAANTA?'), {hold: true, y: 400, end: 2.2});
});
CUE('01', [[0, 'rain', .35], [0, 'engine', .2], [2.35, 'click', 1.0], [2.38, 'thud', .4]]);

// 02 studio x-ray: the shell fades to glass, crane up from the tiny hole at the tip along the thin tube to the handle
SCENE3('02', 4.2, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t);
  const x = seg(t, .6, 1.5); setNozzle(r.nz, {shell: lerp(1, .15, x), tubeGlow: .3 * seg(t, 1.9, 2.3)}); setLevel(r, .85 + t * .04); driveFuel(r, t, .85 + t * .04); driveAir(r, t, x);
  camMove(seg(t, 0, 4.2), [[1.3, 2.35, 2.6], [.05, 2.2, 0]], [[2.0, 3.35, 5.6], [.1, 3.0, 0]], 38, 40);
  tag3(T('TINY HOLE', 'CHHOTA CHHED'), rigW(r, NZ.hole[0] + .03, NZ.hole[1]), 120, 260, AIR, seg(t, .3, .55), 50);
  tag3(T('THIN TUBE', 'PATLI NALI'), rigW(r, .125, 1.0), 140, -200, AIR, seg(t, 2.0, 2.3), 50);
});
CUE('02', [[0, 'whoosh', .5], [0, 'rain', .25], [.3, 'pop', .6], [.6, 'whoosh', .4], [2.0, 'pop', .6]]);

// 03 the problem: push down to the tank, fuel pouring in fast, tank darkened: nobody can see inside
SCENE3('03', 3.4, root => { studio3(root); const r = rig3(root); glassy(r.tank, .55); r.tank.material.color.set('#1b2631'); return r; }, (t, r) => { driveDust(r.dust, t);
  const L = .55 + t * .22; setNozzle(r.nz, {shell: .15}); setLevel(r, L); driveFuel(r, t, L, 99, 1.9); driveAir(r, t, 1);
  camMove(seg(t, 0, 3.4), [[2.6, 2.6, 5.4], [0, 1.5, 0]], [[1.5, 1.35, 4.0], [0, .95, 0]], 40, 40);
  tag3(T('YOUR TANK', 'TANKI'), [.55, 1.15, .7], 80, -330, '#e9eef2', seg(t, .3, .55), 50);
  banner(T("CAN'T SEE INSIDE", 'ANDAR ANDHERA'), 1150, '#e9eef2', seg(t, 1.3, 1.55), 66);
});
CUE('03', [[0, 'whoosh', .5], [0, 'rain', .5], [.3, 'pop', .6], [1.3, 'thud', .5]]);

// 04 FAIL, red floor: no sensing tube, the level climbs up the neck and over the rim, fuel spills down the tank to a puddle
SCENE3('04', 4.0, root => { studio3(root, {bottom: '#5b3434', floor: '#3a2a2a'}); return rig3(root); }, (t, r) => { driveDust(r.dust, t);
  const over = 1.7, L = Math.min(NECK[1] + .01, 1.3 + t * .72); setNozzle(r.nz, {shell: .15, tube: 'off'}); r.nz.userData.hole.visible = false; setLevel(r, L); driveFuel(r, t, L, 99, 1.9);
  const m = new THREE.Matrix4(); for (let k = 0; k < 60; k++) { const life = .9, u = ((t + rand(k) * life) % life), born = t - u, a = rand(k + 3) * 1.4 - .2, v = .5 + rand(k + 5) * .5;
    const x = Math.cos(a) * (.22 + v * u * 1.2), z = Math.sin(a) * (.22 + v * u * 1.2), y = NECK[1] - 4.9 * u * u; const on = born > over && y > .02 ? 1 : .0001; m.makeScale(on, on, on); m.setPosition(x, Math.max(y, .02), z); r.spill.setMatrixAt(k, m); }
  r.spill.instanceMatrix.needsUpdate = true; const pd = seg(t, over + .6, 4.0); r.puddle.visible = pd > 0; r.puddle.scale.set(.2 + pd * 1.3, 1, .2 + pd * 1.0);
  camMove(easeOut(seg(t, 0, 4.0)), [[1.6, 2.5, 3.4], [0, 2.2, 0]], [[2.3, 1.9, 6.2], [.2, 1.4, .2]], 40, 40, t > over && t < over + .45 ? .03 * (1 - (t - over) / .45) : 0, t);
  banner(T('NO SHUT-OFF', 'KOI ROKNE WALA NAHI'), 330, '#e9eef2', seg(t, .1, .35), 56);
  banner(T('SPILL!', 'ZAMEEN PAR!'), 1150, '#ff4b3a', seg(t, 2.2, 2.4), 92);
});
CUE('04', [[0, 'whoosh', .5], [0, 'rain', .6], [.1, 'pop', .5], [1.7, 'rain', .9], [1.75, 'thud', .7], [2.2, 'crack', .6]]);

// 05 the reveal: the narrow throat in the handle glows, fuel rushing through it sucks air in through the hole; pull out to show the tube
SCENE3('05', 3.8, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t);
  const g = seg(t, .4, .8); setNozzle(r.nz, {shell: .15, throatGlow: 1.6 * g, tubeGlow: .5 * g}); setLevel(r, 1.0 + t * .04); driveFuel(r, t, 1.0 + t * .04, 99, 1.9); driveAir(r, t, 1);
  camMove(seg(t, 0, 3.8), [[1.5, 3.75, 2.5], [0, 3.6, 0]], [[2.6, 3.0, 5.6], [.15, 2.75, 0]], 38, 40);
  tag3(T('NARROW THROAT', 'PATLA RAASTA'), rigW(r, -.05, NZ.venturi), -40, -330, AIR, seg(t, .3, .55), 48);
  banner(T("IT'S SUCTION", 'KHEL KHINCHAV KA'), 1150, VAL, seg(t, 1.4, 1.7), 76);
  banner(T('simplified drawing', 'simple drawing'), 1245, '#cfe0ee', seg(t, 2.3, 2.55), 38);
});
CUE('05', [[0, 'whoosh', .5], [0, 'rain', .3], [.3, 'pop', .5], [.45, 'hiss', .6], [1.4, 'chime', .8]]);

// 06 tip in the air: air streams in through the open hole, the diaphragm only flutters; slow orbit round the tip
SCENE3('06', 3.6, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t);
  setNozzle(r.nz, {shell: .15, dia: .06 + .04 * Math.sin(t * 9)}); setLevel(r, 1.25 + t * .05); driveFuel(r, t, 1.25 + t * .05, 99, 1.9); driveAir(r, t, 1.2);
  const a = lerp(.25, .75, seg(t, 0, 3.6)); camOrbit([0, HOLEY + .25, 0], lerp(3.1, 2.6, seg(t, 0, 3.6)), a, .35, 40);
  tag3(T('AIR FLOWS IN', 'HAWA ANDAR'), rigW(r, NZ.hole[0] + .03, NZ.hole[1]), 150, -300, AIR, seg(t, .3, .55), 50);
  banner(T('WEAK SUCTION', 'HALKA KHINCHAV'), 1150, '#e9eef2', seg(t, 1.9, 2.2), 66);
});
CUE('06', [[0, 'whoosh', .4], [0, 'rain', .3], [.3, 'pop', .6], [.4, 'hiss', .3], [1.9, 'pop', .5]]);

// 07 the level rises over the hole: air cut off, the tube flashes, crane up to the diaphragm as it is yanked in
SCENE3('07', 4.4, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t);
  const L = Math.min(HOLEY + .12, 1.78 + t * .34), cover = (HOLEY - 1.78) / .34, pull = back(seg(t, 2.3, 2.7));
  setNozzle(r.nz, {shell: .15, tubeGlow: seg(t, cover + .1, cover + .4) * (.8 + .2 * Math.sin(t * 20)), dia: pull}); setLevel(r, L); driveFuel(r, t, L, 99, 1.9); driveAir(r, t, 1, cover);
  camMove(seg(t, 1.3, 3.3), [[1.5, HOLEY + .2, 2.7], [0, HOLEY, 0]], [[2.2, 3.85, 3.3], [.42, 3.6, 0]], 40, 40);
  if (t < 1.3) { const f = t / 1.3; cam([lerp(1.7, 1.5, f), HOLEY + .2, lerp(3.0, 2.7, f)], [0, HOLEY, 0], 40); }
  tag3(T('HOLE COVERED', 'CHHED BAND'), rigW(r, NZ.hole[0] + .03, NZ.hole[1]), 140, 250, FUEL, seg(t, cover, cover + .25) * (1 - seg(t, 1.5, 1.7)), 48);
  banner(T('SUCTION JUMPS', 'KHINCHAV TAGDA'), 330, AIR, seg(t, 1.6, 1.9), 66);
  tag3(T('DIAPHRAGM', 'JHILLI'), rigW(r, NZ.dia[0] - .05, NZ.dia[1]), 60, 300, DIA, seg(t, 2.5, 2.8), 50);
});
CUE('07', [[0, 'whoosh', .4], [0, 'rain', .35], [1.0, 'pop', .6], [1.6, 'hiss', .7], [2.35, 'thud', .8], [2.5, 'pop', .5]]);

// 08 the latch trips, the spring snaps the valve shut (CLICK), the fuel stops, the trigger drops; no chip, no battery
SCENE3('08', 4.0, root => { studio3(root); return rig3(root); }, (t, r) => { driveDust(r.dust, t);
  const trip = ease(seg(t, .45, .65)), shut = back(seg(t, .7, .85)), L = HOLEY + .12;
  setNozzle(r.nz, {shell: .15, tubeGlow: .6 * (1 - seg(t, .9, 1.6)), dia: 1, latch: trip, valve: Math.min(1, shut), valveGlow: seg(t, .7, .9) * (1 - seg(t, 2.0, 2.6)), trigger: seg(t, .8, .9)});
  setLevel(r, L); driveFuel(r, t, L, .75, 1.9); driveAir(r, t, 0);
  camMove(seg(t, 0, 4.0), [[1.7, 4.05, 2.6], [.15, 3.85, 0]], [[2.7, 3.35, 4.9], [.05, 3.2, 0]], 38, 40, t > .78 && t < 1.0 ? .02 : 0, t);
  tag3(T('LATCH', 'KUNDI'), rigW(r, .3, 1.96), 180, -240, DIA, seg(t, .15, .4) * (1 - seg(t, 1.6, 1.8)), 50);
  banner(T('CLICK!', 'KHAT!'), 330, VAL, seg(t, .8, 1.0) * (1 - seg(t, 2.0, 2.2)), 96);
  tag3(T('SPRING', 'SPRING'), rigW(r, 0, NZ.shut + .15), -200, -200, VAL, seg(t, 1.2, 1.45), 50);
  banner(T('NO CHIP, NO BATTERY', 'NA CHIP, NA BATTERY'), 1150, '#e9eef2', seg(t, 2.2, 2.5), 62);
});
CUE('08', [[0, 'whoosh', .4], [0, 'rain', .3], [.15, 'pop', .5], [.5, 'tick', .7], [.78, 'click', 1.0], [.8, 'thud', .8], [1.2, 'pop', .5], [2.2, 'pop', .6]]);

// 09 back at the car: trigger dropped, fuel stopped; pull back and crane up to the station; cut to frame 1 for the loop
SCENE3('09', 3.6, root => { const r = station(root); r.root = root; return r; }, (t, r) => {
  setNozzle(r.nz, {trigger: 1}); hoseOut(r.root, r, t, .2); const f = nzWorld(r, .1, 1.5);
  camMove(seg(t, 0, 3.6), [[f[0] + .75, f[1] + .2, f[2] + .7], [f[0] - .02, f[1] + .07, f[2] - .06]], [[f[0] + 5.0, 3.6, f[2] + 8.8], [-2.0, 1.2, 1.0]], 44, 46);
  loopCut(t, 3.6, '01', .12);
});
CUE('09', [[0, 'whoosh', .5], [.6, 'engine', .25], [1.4, 'chime', .4]]);
