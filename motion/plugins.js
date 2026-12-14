// Optional plugins for scenes.js. Turn one on with a comment at the top of scenes.js:
//   // @use rapier     -> real rigid-body physics (Rapier, the engine behind react-three-rapier)
//   // @use pixelfx    -> 244 pixel-art VFX (explosions, sparkles, impacts, weather...) for the HUD layer
// Everything stays deterministic: physics is baked once, then posed from t, so any frame renders the same.

/* ---------- Rapier physics ----------
 physBake({ seconds, gravity:[0,-9.81,0], fps:60,
            ground:{ size:[50,0.5,50], pos:[0,-0.5,0], friction:0.8 },     // optional static floor
            statics:[{ size:[hx,hy,hz], pos:[x,y,z], rot:[x,y,z,w] }],        // half-extents, like Rapier
            bodies:[{ id:'box1', shape:'box'|'ball'|'cylinder', size:[hx,hy,hz] | r | [halfHeight,r],
                      pos:[x,y,z], rot:[x,y,z,w], vel:[x,y,z], angvel:[x,y,z], mass:1, restitution:0.2,
                      friction:0.7, at:0 }] })       // 'at' = second at which the body drops in (held still before)
 -> track; physPose(track, 'box1', t, object3d) copies position+rotation for time t onto a three.js object. */
function physBake(spec) {
  if (!window.RAPIER) throw new Error("physBake needs '// @use rapier' at the top of scenes.js");
  const R = window.RAPIER, fps = spec.fps || 60, n = Math.ceil((spec.seconds || 5) * fps) + 1;
  const world = new R.World(new R.Vector3(...(spec.gravity || [0, -9.81, 0])));
  world.timestep = 1 / fps;
  const addStatic = s => {
    const b = world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(...s.pos).setRotation(q(s.rot)));
    world.createCollider(R.ColliderDesc.cuboid(...s.size).setFriction(s.friction ?? 0.8), b);
  };
  if (spec.ground) addStatic(spec.ground);
  (spec.statics || []).forEach(addStatic);
  const live = (spec.bodies || []).map(d => {
    const desc = (d.at ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.dynamic())
      .setTranslation(...d.pos).setRotation(q(d.rot));
    const body = world.createRigidBody(desc);
    let c = d.shape === 'ball' ? R.ColliderDesc.ball(d.size)
          : d.shape === 'cylinder' ? R.ColliderDesc.cylinder(d.size[0], d.size[1])
          : R.ColliderDesc.cuboid(...d.size);
    c = c.setRestitution(d.restitution ?? 0.2).setFriction(d.friction ?? 0.7).setDensity(d.density ?? 1);
    world.createCollider(c, body);
    return { d, body, frames: new Float32Array(n * 7), woke: !d.at };
  });
  for (let f = 0; f < n; f++) {
    const t = f / fps;
    for (const L of live) {
      if (!L.woke && t >= L.d.at) {
        L.body.setBodyType(R.RigidBodyType.Dynamic, true);
        if (L.d.vel) L.body.setLinvel(new R.Vector3(...L.d.vel), true);
        if (L.d.angvel) L.body.setAngvel(new R.Vector3(...L.d.angvel), true);
        L.woke = true;
      } else if (f === 0 && L.woke) {
        if (L.d.vel) L.body.setLinvel(new R.Vector3(...L.d.vel), true);
        if (L.d.angvel) L.body.setAngvel(new R.Vector3(...L.d.angvel), true);
      }
      const p = L.body.translation(), r = L.body.rotation();
      L.frames.set([p.x, p.y, p.z, r.x, r.y, r.z, r.w], f * 7);
    }
    world.step();
  }
  const track = { fps, n, bodies: {} };
  live.forEach(L => track.bodies[L.d.id] = L.frames);
  world.free();
  return track;
  function q(r) { return r ? { x: r[0], y: r[1], z: r[2], w: r[3] } : { x: 0, y: 0, z: 0, w: 1 }; }
}
function physPose(track, id, t, obj) {
  const F = track.bodies[id]; if (!F) return obj;
  const f = Math.max(0, Math.min(track.n - 1, t * track.fps)), a = Math.floor(f), b = Math.min(track.n - 1, a + 1), k = f - a;
  const g = i => F[a * 7 + i] + (F[b * 7 + i] - F[a * 7 + i]) * k;
  obj.position.set(g(0), g(1), g(2));
  obj.quaternion.set(g(3), g(4), g(5), g(6)).normalize();
  return obj;
}

/* ---------- pixelfx VFX on the 2D HUD canvas ----------
 pxfx(ctx, 'explosions/cartoon-pow', { x:540, y:700, scale:6, t: t - t0, opts:{ palette:[...] } })
 draws the effect as it looks t seconds after it started, pixel-crisp, centred on x,y (canvas px).
 Pick effects with `node tools/list.mjs <words>` in .skills/pixelfx; ids are '<category>/<name>'. */
const __pxfx = {};
function pxfx(ctx, id, o) {
  if (!window.PixelFX) throw new Error("pxfx needs '// @use pixelfx' at the top of scenes.js");
  const P = window.PixelFX, mod = P.REGISTRY.effects[id];
  if (!mod) throw new Error("pixelfx: no effect " + id);
  const W = o.w || 96, H = o.h || 96, key = id + JSON.stringify(o.opts || {}) + W + 'x' + H;
  let c = __pxfx[key];
  if (!c) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    c = __pxfx[key] = { cv, cx: cv.getContext('2d'), frame: P.createFrame(W, H), img: new ImageData(W, H) };
  }
  if (o.t < 0) return;
  // effects are simulated forward from 0, so replay to t at a fixed step for determinism
  const fx = P.createFx(mod, Object.assign({ x: W / 2, y: H / 2 }, o.opts || {}));
  const dt = 1 / 60;
  for (let s = 0; s < o.t; s += dt) fx.update(Math.min(dt, o.t - s));
  P.clearFrame(c.frame); fx.draw(c.frame, 'back'); fx.draw(c.frame, 'front');
  c.img.data.fill(0); P.composite(c.frame, c.img.data, null, o.light ?? 1);
  c.cx.putImageData(c.img, 0, 0);
  const s = o.scale || 6;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c.cv, o.x - W * s / 2, o.y - H * s / 2, W * s, H * s);
  ctx.restore();
}
