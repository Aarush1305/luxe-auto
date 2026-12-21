// Code-rendered visuals for "Goldsboro 1961". One entry per script shot ID.
// Worlds (metres, characters ~1.8 tall):
//   sky   : B-52 at the origin, nose +X, right wing +Z; clouds ~40 m below, town lights 900 m below. The world flows past (-X).
//   field : farm field centred at the origin (130 x 120 m), treeline at z<-75, dirt road z=66, barn + farmhouse beyond.
//   macro : arming panel at the origin facing +Z (0.32 x 0.20 m); lamps at x = -0.105 + i*0.07, y 0.045; lever at (0.06,-0.045).
//   desk  : walnut desk top at y=0, paper sheets lying flat at the origin.
import * as N from '/nuke.js';
import * as K from '/heist.js';

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const T = (text, o = {}) => (ctx, t) => { const tt = t - (o.at ?? 0); if (tt > 0) K.title(ctx, text, { y: o.y ?? 520, size: o.size ?? 150, t: tt, col: o.col, sub: o.sub }); };

// ---------- worlds ----------
function sky(E, { flow = 70, lights = true } = {}) {
  N.nightSky(E, { moon: [-0.6, 0.35, -0.7] });
  E.scene.fog.density = 0.0011; E.scene.environmentIntensity = 1.0; E.renderer.toneMappingExposure = 1.5;
  E.scene.add(new E.THREE.HemisphereLight('#a8c0ff', '#2a3350', 1.6));
  const rim = new E.THREE.DirectionalLight('#9fb4ff', 2.2); rim.position.set(-80, 40, -120); E.scene.add(rim);
  const key = new E.THREE.DirectionalLight('#ffe2c0', 1.6); key.position.set(60, -30, 80); E.scene.add(key);
  const cl1 = N.moonClouds(E, { y: -45, n: 70, spread: 1400 }), cl2 = N.moonClouds(E, { y: 70, n: 20, spread: 1600, op: 0.25 });
  const gl = lights ? N.groundLights(E) : null;
  E.updaters.push((t, sec) => { const d = (sec * flow) % 1400; cl1.position.x = 700 - d - 700; cl2.position.x = -sec * flow * 0.6; if (gl) gl.position.x = -sec * flow * 0.05; });
  return { cl1, cl2, gl };
}
function plane(E, o = {}) { return N.b52(E, { night: true, ...o }); }
function field(E, preset = 'sunrise', o = {}) {
  E.light(preset); E.scene.fog.density = o.fog ?? (preset === 'night' ? 0.006 : 0.0035);
  if (preset === 'night') { const m = new E.THREE.DirectionalLight('#a9c0ff', 2.6); m.position.set(-60, 80, 40); E.scene.add(m); E.scene.add(new E.THREE.HemisphereLight('#9fb6ff', '#3a3040', 1.4)); E.scene.environmentIntensity = 0.8; E.renderer.toneMappingExposure = 1.6; }
  if (preset === 'grey') { E.renderer.toneMappingExposure = 1.35; E.scene.add(new E.THREE.HemisphereLight('#ffffff', '#6a5a48', 0.8)); }
  return N.farm(E, o);
}
// dark studio for macro / hero inserts (keeps the sky only as an environment map)
function studio(E, { bg = '#0a0c10', preset = 'grey', key = '#ffe0b8', near = 0.01 } = {}) {
  E.light(preset); E.scene.children[0].visible = false; E.scene.background = new E.THREE.Color(bg); E.scene.fog = null;
  E.scene.traverse(o => { if (o.isHemisphereLight) o.intensity = 0.25; if (o.isDirectionalLight) o.intensity = 0.35; });
  E.camera.near = near;
  const k = new E.THREE.SpotLight(key, 9, 0, 0.5, 0.7, 0); k.position.set(-1.2, 1.6, 1.4); k.castShadow = true; if (key === '#ffd49a') k.intensity = 3; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.0002; E.scene.add(k);
  const r = new E.THREE.DirectionalLight('#9fc0ff', 1.4); r.position.set(1.5, 0.6, -1.2); E.scene.add(r);
  return k;
}
// inside of the bomb: curved casing wall, cable runs, the arming panel
function bombInside(E, { lamps = [1, 1, 1, 0], lever = 0.42 } = {}) {
  studio(E, { bg: '#07080a' });
  const T3 = E.THREE;
  const wall = new T3.Mesh(new T3.CylinderGeometry(0.42, 0.42, 1.6, 48, 1, true, Math.PI * 0.55, Math.PI * 0.9), new T3.MeshPhysicalMaterial({ color: '#59605a', metalness: 0.7, roughness: 0.38, side: T3.BackSide }));
  wall.visible = false;
  for (let i = 0; i < 0; i++) { const r = new T3.Mesh(new T3.TorusGeometry(0.415, 0.006, 6, 64, Math.PI * 0.9), new T3.MeshPhysicalMaterial({ color: '#9a9e98', metalness: 1, roughness: 0.25 })); r.rotation.y = Math.PI / 2; r.rotation.z = -Math.PI * 0.05; r.position.set(-0.7 + i * 0.22, 0, 0.36); E.scene.add(r); }
  const cab = (pts, col, r = 0.006) => { const m = new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(p => new T3.Vector3(...p))), 60, r, 8), new T3.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.6 })); m.castShadow = true; E.scene.add(m); };
  cab([[-0.6, 0.16, -0.02], [-0.2, 0.13, -0.012], [-0.14, 0.095, -0.006], [-0.105, 0.075, 0.004]], '#c8202a');
  cab([[-0.6, 0.18, -0.03], [-0.1, 0.15, -0.02], [0.02, 0.11, -0.008], [0.035, 0.075, 0.004]], '#e8c23a');
  cab([[0.7, -0.15, -0.03], [0.3, -0.13, -0.02], [0.12, -0.09, -0.008], [0.06, -0.075, 0.004]], '#2a2a2a', 0.008);
  cab([[0.7, 0.2, -0.04], [0.25, 0.16, -0.03], [0.17, 0.1, -0.01], [0.15, 0.07, 0.004]], '#3a6ac8');
  const back = new T3.Mesh(new T3.BoxGeometry(1.6, 1.0, 0.02), new T3.MeshPhysicalMaterial({ color: '#3d443d', metalness: 0.5, roughness: 0.45, clearcoat: 0.4 })); back.receiveShadow = true;
  for (let i = 0; i < 6; i++) { const rib = new T3.Mesh(new T3.BoxGeometry(0.025, 1.0, 0.03), new T3.MeshPhysicalMaterial({ color: '#8a908a', metalness: 0.9, roughness: 0.3 })); rib.position.set(-0.75 + i * 0.3 + (i > 2 ? 0.0 : 0), 0, -0.005); if (Math.abs(rib.position.x) > 0.2) E.scene.add(rib); }
  for (let i = 0; i < 14; i++) { const rv = new T3.Mesh(new T3.SphereGeometry(0.006, 10, 8), new T3.MeshPhysicalMaterial({ color: '#b0b4b0', metalness: 1, roughness: 0.25 })); rv.position.set(-0.3 + (i % 7) * 0.1, i < 7 ? 0.14 : -0.14, -0.006); E.scene.add(rv); } back.position.z = -0.02; E.scene.add(back);
  const p = N.armPanel(E, {}); lamps.forEach((v, i) => p.userData.setLamp(i, v)); p.userData.setLever(lever);
  return p;
}
function desk(E, { preset = 'grey' } = {}) {
  studio(E, { bg: '#120b06', key: '#ffd49a' });
  N.desk(E);
  const T3 = E.THREE;
  // supporting props, out of focus round the sheet
  const mug = new T3.Mesh(new T3.CylinderGeometry(0.045, 0.04, 0.1, 24), new T3.MeshPhysicalMaterial({ color: '#efe9dc', roughness: 0.2, clearcoat: 1 })); mug.position.set(0.42, 0.05, -0.28); mug.castShadow = true; E.scene.add(mug);
  const cof = new T3.Mesh(new T3.CircleGeometry(0.04, 24), new T3.MeshPhysicalMaterial({ color: '#2a160a', roughness: 0.05, clearcoat: 1 })); cof.rotation.x = -Math.PI / 2; cof.position.set(0.42, 0.095, -0.28); E.scene.add(cof);
  const pen = new T3.Mesh(new T3.CylinderGeometry(0.006, 0.006, 0.16, 12), new T3.MeshPhysicalMaterial({ color: '#1a1a1a', metalness: 0.6, roughness: 0.2, clearcoat: 1 })); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5; pen.position.set(-0.4, 0.006, 0.3); E.scene.add(pen);
  for (let i = 0; i < 3; i++) { const f = new T3.Mesh(new T3.BoxGeometry(0.5, 0.004, 0.68), new T3.MeshStandardMaterial({ color: ['#c9a66b', '#d8b980', '#b8935a'][i], roughness: 0.9 })); f.position.set(-0.5 + i * 0.03, 0.002 + i * 0.004, -0.35 + i * 0.02); f.rotation.y = 0.3 - i * 0.12; f.receiveShadow = true; E.scene.add(f); }
  return E.camera;
}
function mudPuff(E, at, t0, { n = 40, s = 1, col = '#5a3e28', up = 4, spread = 3 } = {}) {
  const T3 = E.THREE, g = new T3.Group(); E.scene.add(g); const parts = [];
  const m = new T3.MeshStandardMaterial({ color: col, roughness: 0.7 });
  for (let i = 0; i < n; i++) { const c = new T3.Mesh(new T3.DodecahedronGeometry((0.06 + E.rnd() * 0.14) * s, 0), m); c.castShadow = true; g.add(c);
    const a = E.rnd() * 6.28, v = (0.4 + E.rnd()) * spread; parts.push([c, Math.cos(a) * v, up * (0.5 + E.rnd()), Math.sin(a) * v]); c.visible = false; }
  E.updaters.push((t, sec) => { const u = sec - t0; parts.forEach(([c, vx, vy, vz]) => { if (u < 0) { c.visible = false; return; } c.visible = true;
    const y = Math.max(0.05, at[1] + vy * u - 4.9 * u * u); c.position.set(at[0] + vx * Math.min(u, (vy + Math.sqrt(vy * vy + 19.6 * at[1])) / 9.8), y, at[2] + vz * Math.min(u, (vy + Math.sqrt(vy * vy + 19.6 * at[1])) / 9.8)); c.rotation.set(u * vx, u * vy, 0); }); });
  const dust = []; const puff = E.softDot();
  for (let i = 0; i < 10; i++) { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: puff, color: '#8a7056', transparent: true, opacity: 0, depthWrite: false })); E.scene.add(sp); dust.push([sp, E.rnd() * 6.28, 0.5 + E.rnd()]); }
  E.updaters.push((t, sec) => { const u = sec - t0; dust.forEach(([sp, a, k]) => { if (u < 0) { sp.material.opacity = 0; return; } const r = 0.5 + u * 2.4 * k * s; sp.position.set(at[0] + Math.cos(a) * r, 0.4 + u * 0.8 * s, at[2] + Math.sin(a) * r); sp.scale.setScalar((1.5 + u * 3) * s); sp.material.opacity = 0.55 * Math.exp(-u * 1.3); }); });
}
// fuel mist streaming back from a point on the wing (moves with the plane frame)
function fuelSpray(E, parent, at, { n = 260, len = 34 } = {}) {
  const T3 = E.THREE, pos = new Float32Array(n * 3), g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3));
  const pts = new T3.Points(g, new T3.PointsMaterial({ size: 0.55, map: E.softDot(), color: '#e9e3ff', transparent: true, opacity: 0.55, depthWrite: false, blending: T3.AdditiveBlending }));
  parent.add(pts); const seed = Array.from({ length: n }, () => [E.rnd(), E.rnd() - 0.5, E.rnd() - 0.5]);
  E.updaters.push((t, sec) => { const on = sm((sec - 0.15) * 2); for (let i = 0; i < n; i++) { const [p, a, b] = seed[i]; const u = (p + sec * 1.3) % 1, k = u * on;
    pos.set([at[0] - k * len, at[1] - k * 1.6 + a * k * 2.2, at[2] + b * k * 3.2], i * 3); } g.attributes.position.needsUpdate = true; pts.material.opacity = 0.55 * on; });
  return pts;
}
function follow(E, fn) { E.updaters.push(fn); }

export const shots = {
  // ================= HOOK =================
  S01: (E) => { field(E, 'sunrise', { crops: false, fog: 0.004 });
    N.bombInGround(E, { pos: [0, 0, 0], lean: 0.32 });
    N.pine(E, -4.2, -3.4, 1.05);
    const ch = N.parachute(E, { r: 2.4 }); ch.position.set(-3.4, 7.2, -2.6); ch.rotation.set(0.5, 0, 0.9); ch.userData.setOpen(0.62);
    E.char({ type: 'farmer', expr: 'shocked', pose: 'hands_head', h: 1.75, pos: [2.6, 0, 2.4], move: [[2.6, 0, 3.0], [3.1, 0, 3.8]], walk: true, swap: [{ t: 0.55, expr: 'scream' }] });
    return { aperture: 1.2, cam: { from: [9, 1.4, 15], to: [5.5, 1.5, 10.5], look: [0.2, 2.2, 0], lookTo: [0.4, 2.3, 0], fov: 42 },
      overlay: T('1961', { y: 470, size: 190, sub: 'NORTH CAROLINA, USA' }) }; },
  S02: (E) => { const p = bombInside(E);
    E.updaters.push((t, sec) => p.userData.setLever(0.42 + 0.03 * Math.sin(sec * 31) * sm((t - 0.55) * 4)));
    return { aperture: 5, cam: { from: [-0.04, 0.08, 0.95], to: [0.03, 0.0, 0.5], look: [0, 0.005, 0], lookTo: [0.04, -0.025, 0.01], fov: 32 },
      overlay: (ctx, t) => { if (t > 0.6) N.hudLabel(ctx, 'EK SWITCH', 540, 1500, { t: t - 0.6, col: '#5dff8a' }); } }; },

  // ================= THE FLIGHT =================
  S03: (E) => { sky(E); const pl = plane(E);
    E.updaters.push((t, sec) => { pl.rotation.x = 0.03 * Math.sin(sec * 0.9); pl.position.y = 0.4 * Math.sin(sec * 1.1); });
    return { aperture: 0.4, cam: { from: [-78, 26, 26], to: [-58, 15, 12], look: [8, 0, 0], lookTo: [10, 1, 2], fov: 42 },
      overlay: T('24 JAN 1961', { y: 470, size: 130, sub: 'B-52 BOMBER' }) }; },
  S04: (E) => { sky(E, { lights: true }); const pl = plane(E);
    const T3 = E.THREE, bombs = [-3.1, 1.3].map(x => N.mk39(E, { pos: [x + 1.8, -0.95, 0], rot: [0, 0, -Math.PI / 2] }));
    const outs = bombs.map(b => N.glowOutline(E, b, { col: '#ffd24a', thresh: 30 }));
    E.updaters.push((t, sec) => { pl.userData.setBay(sm((t - 0.15) * 2.2) * 0.75); outs.forEach((o, i) => o.userData.setOp(sm((t - 0.25 - i * 0.12) * 3) * (0.75 + 0.25 * Math.sin(sec * 6)))); });
    return { aperture: 0.6, cam: { from: [-16, -9, 11], to: [5, -6.5, 8], look: [-2, -1.6, 0], lookTo: [0, -1.4, 0], fov: 40 },
      overlay: (ctx, t) => { if (t > 0.45) N.hudLabel(ctx, '2 x HYDROGEN BOMB', 540, 1480, { t: t - 0.45, size: 60 }); } }; },
  S05: (E) => { studio(E, { bg: '#0b0d12', near: 0.1 });
    const T3 = E.THREE;
    const floor = new T3.Mesh(new T3.CircleGeometry(6, 64), new T3.MeshPhysicalMaterial({ color: '#15181e', roughness: 0.12, metalness: 0.4, clearcoat: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; E.scene.add(floor);
    const ring = new T3.Mesh(new T3.RingGeometry(1.05, 1.12, 96), new T3.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.8 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; E.scene.add(ring);
    const b = N.mk39(E, { pos: [0, 0.06, 0] });
    const k = new T3.SpotLight('#fff4e6', 22, 14, 0.45, 0.6, 1.2); k.position.set(-3, 6, 3.5); k.target.position.set(0, 1.6, 0); k.castShadow = true; E.scene.add(k); E.scene.add(k.target);
    const rim = new T3.SpotLight('#7fb0ff', 30, 14, 0.5, 0.6, 1.2); rim.position.set(3, 4, -3.5); rim.target.position.set(0, 1.8, 0); E.scene.add(rim); E.scene.add(rim.target);
    const flash = new T3.PointLight('#ffb050', 0, 20, 1.5); flash.position.set(0, 2, 2); E.scene.add(flash);
    E.updaters.push((t, sec) => { b.rotation.y = 0.5 + sec * 0.35; flash.intensity = 60 * Math.exp(-Math.max(0, t - 0.75) * 12) * (t > 0.75 ? 1 : 0); });
    E.updaters.push((t) => { const a = -0.7 + t * 1.1, r = 7.2 - t * 2.2; E._orbit = [Math.sin(a) * r * 1.45, 1.2 + t * 0.6, Math.cos(a) * r * 1.45]; });
    return { aperture: 1.0, update: (t, E) => { E.camera.position.set(...E._orbit); E.camera.lookAt(0, 1.5, 0); },
      cam: { from: [0, 2, 7], look: [0, 1.9, 0], fov: 38 },
      overlay: (ctx, t) => { const u = sm((t - 0.15) / 0.55); N.counter(ctx, Math.round(250 * u), 540, 330, { t: t - 0.12, size: 210, suffix: 'x' }); if (t > 0.3) N.hudLabel(ctx, 'HIROSHIMA SE', 540, 440, { t: t - 0.3, size: 52 }); } }; },
  S06: (E) => { sky(E); const pl = plane(E); fuelSpray(E, pl.userData.model, [-11.5, 0.15, 17.5]);
    E.updaters.push((t, sec) => { pl.position.y = 0.3 * Math.sin(sec * 1.1); });
    return { aperture: 0.8, cam: { from: [-26, 7, 8], to: [-22, 5.5, 7], look: [-11, 0.6, 17], lookTo: [-13, 0, 20], fov: 44 },
      overlay: (ctx, t) => { if (t > 0.35) N.hudLabel(ctx, 'FUEL LEAK', 540, 1450, { t: t - 0.35, col: '#ff5a3a' }); } }; },
  S07: (E) => { studio(E, { bg: '#05070c', near: 0.05 });
    const T3 = E.THREE;
    // cockpit: panel (facing the pilot at -z), glare shield, side walls, windows onto the night sky
    const panelTex = E.canvasTex('nk_cockpit', 1024, 384, (c, w, h) => { c.fillStyle = '#20242a'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 12; i++) { const x = 70 + (i % 6) * 170, y = 100 + Math.floor(i / 6) * 170; c.fillStyle = '#0c0e10'; c.beginPath(); c.arc(x, y, 62, 0, 7); c.fill(); c.strokeStyle = '#8a9096'; c.lineWidth = 7; c.stroke();
        c.strokeStyle = '#e8f0e0'; c.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; c.beginPath(); c.moveTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); c.lineTo(x + Math.cos(a) * 56, y + Math.sin(a) * 56); c.stroke(); }
        c.strokeStyle = '#ffd24a'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); const a = (i * 1.7) % 6.28; c.lineTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44); c.stroke(); } });
    const panel = new T3.Mesh(new T3.BoxGeometry(1.5, 0.56, 0.06), [0, 0, 0, 0, new T3.MeshStandardMaterial({ color: '#20242a' }), new T3.MeshStandardMaterial({ map: panelTex, emissiveMap: panelTex, emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.4 })].map(m => m || new T3.MeshStandardMaterial({ color: '#1a1d22', roughness: 0.6 })));
    panel.position.set(0, 0.62, 0.75); panel.rotation.x = 0.25; panel.rotation.y = Math.PI; E.scene.add(panel);
    const glare = new T3.Mesh(new T3.BoxGeometry(1.6, 0.06, 0.3), new T3.MeshStandardMaterial({ color: '#111', roughness: 0.8 })); glare.position.set(0, 0.93, 0.82); E.scene.add(glare);
    const warn = new T3.Mesh(new T3.SphereGeometry(0.035, 16, 12), new T3.MeshStandardMaterial({ color: '#ff2a1a', emissive: '#ff2a1a', emissiveIntensity: 0 })); warn.position.set(0.45, 0.82, 0.66); E.scene.add(warn);
    const wl = new T3.PointLight('#ff2a1a', 0, 3, 1.6); wl.position.set(0.4, 1.2, 0.5); E.scene.add(wl);
    const cab = new T3.PointLight('#7fa8ff', 2.5, 4, 1.5); cab.position.set(-0.5, 1.9, 0.2); E.scene.add(cab);
    const win = new T3.Mesh(new T3.PlaneGeometry(2.4, 1.1), new T3.MeshBasicMaterial({ color: '#1c2f5e' })); win.position.set(0, 1.8, 1.3); win.rotation.y = Math.PI; E.scene.add(win);
    for (const x of [-0.45, 0.45]) { const fr = new T3.Mesh(new T3.BoxGeometry(0.08, 1.2, 0.08), new T3.MeshStandardMaterial({ color: '#2a2e34', metalness: 0.6, roughness: 0.4 })); fr.position.set(x, 1.8, 1.25); E.scene.add(fr); }
    const seat = new T3.Mesh(new T3.BoxGeometry(0.7, 1.1, 0.2), new T3.MeshStandardMaterial({ color: '#3a2a20', roughness: 0.7 })); seat.position.set(0, 1.0, -0.35); E.scene.add(seat);
    E.char({ type: 'airman', expr: 'worried', pose: 'hold', h: 1.8, pos: [0, 0.15, -0.15], talk: [0.55, 0.95], swap: [{ t: 0.45, expr: 'shocked' }], bob: 0.01 });
    E.updaters.push((t, sec) => { const on = Math.sin(sec * 9) > 0 ? 1 : 0.15; warn.material.emissiveIntensity = 4 * on; wl.intensity = 2.2 * on; });
    return { aperture: 2.4, cam: { from: [1.5, 1.55, 2.4], to: [1.1, 1.5, 1.9], look: [0, 1.15, -0.1], fov: 40 },
      overlay: (ctx, t) => { if (t > 0.35) N.hudLabel(ctx, '"RETURN TO BASE"', 540, 1480, { t: t - 0.35, size: 62, sub: 'RADIO ORDER' }); } }; },
  S08: (E) => { sky(E); const pl = plane(E), w = pl.userData.wingR;
    const TT = 0.34; E.explosion(-6, 0.5, 6, TT + 0.02, 0.9);
    E.updaters.push((t, sec) => { const u = Math.max(0, t - TT), k = u * 3.4;
      w.position.set(-k * k * 6, -k * k * 2.2, k * 3.5); w.rotation.set(k * 1.4, -k * 0.3, -k * 0.5);
      pl.rotation.x = sm(u * 2) * 0.35; pl.rotation.z = -sm(u * 2) * 0.12; pl.position.y = -u * u * 18; });
    return { aperture: 0.4, cam: { from: [-70, 12, 62], to: [-80, 6, 70], look: [-6, 0, 8], lookTo: [-12, -4, 12], fov: 42 },
      overlay: (ctx, t) => { if (t > TT + 0.05) N.hudLabel(ctx, 'PANKH TOOTA', 540, 1460, { t: t - TT - 0.05, col: '#ff5a3a' }); } }; },
  S09: (E) => { sky(E, { flow: 25 }); const pl = plane(E); pl.userData.setBay(0.75); pl.userData.wingR.visible = false; pl.position.set(10, 26, 0); pl.rotation.set(0.4, 0, -0.15);
    const bombs = [0, 1].map(i => N.mk39(E, { pos: [i * 3, 22, 0], rot: [0, 0, -Math.PI / 2] }));
    const crew = [0, 1, 2].map(i => { const c = E.char({ type: 'airman', expr: 'scream', pose: 'raise', h: 1.8, pos: [0, 0, 0], shadow: false }); const ch = N.parachute(E, { r: 1.5 }); return [c, ch, i]; });
    E.updaters.push((t, sec) => {
      pl.position.set(10 + sec * 9, 26 + sec * 2, 0);
      bombs.forEach((b, i) => { const u = Math.max(0, sec - 0.35 - i * 0.45); b.position.set(6 + i * 3 + u * 3, 24.5 - 4.9 * u * u, 0); b.rotation.z = -Math.PI / 2 + sm(u * 0.8) * 1.2 + i * 0.2; b.rotation.x = u * 0.6; });
      crew.forEach(([c, ch, i]) => { const u = Math.max(0, sec - 0.1 - i * 0.25), x = -14 - i * 7, z = -10 + i * 5, y = 30 - 4.9 * Math.min(u, 0.8) ** 2 - Math.max(0, u - 0.8) * 4;
        c.position.set(x, y - 1.6, z); const op = sm((u - 0.4) * 3); ch.position.set(x, y + 1.3, z); ch.userData.setOpen(0.05 + 0.95 * op, sec); ch.visible = u > 0.3; });
    });
    return { aperture: 0.4, update: (t, E) => { const b = bombs[0].position; E.camera.position.set(b.x + 14 - t * 4, b.y + 7, 40 - t * 8); E.camera.lookAt(b.x - 2, b.y + 2.5, 0); },
      cam: { from: [18, 30, 52], look: [0, 24, 0], fov: 46 } }; },
  S10: (E) => { sky(E, { flow: 0, lights: true });
    const b = N.mk39(E, { pos: [0, 0, 0], rot: [Math.PI, 0, 0] }); const ch = N.parachute(E, { r: 4.2 });
    E.updaters.push((t, sec) => { const o = sm((t - 0.18) / 0.32), pop = o + 0.08 * Math.sin(Math.min(1, Math.max(0, (t - 0.3) / 0.5)) * Math.PI) * o;
      ch.userData.setOpen(0.04 + 0.96 * Math.min(1.06, pop), sec); ch.position.set(0, 0.6 + 5.4 * Math.min(1, o * 1.3), 0);
      const sw = Math.sin(sec * 1.6) * 0.06 * o; b.rotation.set(Math.PI + sw, 0, sw * 0.6); ch.rotation.set(sw * 0.4, sec * 0.1, sw * 0.3);
      E.scene.userData.clY = sec * (16 - 12 * o); });
    E.updaters.push(() => { E.scene.traverse(o => { if (o.isGroup && o.children[0] && o.children[0].isSprite && o.children.length > 40) o.position.y = (E.scene.userData.clY || 0); }); });
    return { aperture: 0.7, cam: { from: [9, -9, 12], to: [7, -6, 10], look: [0, 1.5, 0], lookTo: [0, 3, 0], fov: 46 },
      overlay: T('BOMB #1', { y: 1460, size: 110, at: 0.05 }) }; },
  S11: (E) => { field(E, 'night', { crops: false });
    N.pine(E, -6.5, -5.5, 1.1); N.pine(E, -11, -3, 0.9); N.oak(E, 9, -9, 1);
    const b = N.mk39(E, { pos: [0, 12, 0], rot: [Math.PI, 0, 0.3] }); const ch = N.parachute(E, { r: 4.2 });
    const LAND = 0.72; mudPuff(E, [0.9, 0.05, 0], 0, { n: 0 });
    E.updaters.push((t, sec) => { const D = Math.max(0.01, E.shotSecs || 3.5), tl = LAND * D;
      const y = sec < tl ? 3.62 + (tl - sec) * 3.2 : 3.62 - 0.55 * sm((sec - tl) * 4);
      b.position.set(Math.sin(0.3) * 3.62 * 0, y, 0); b.rotation.z = 0.3 * (sec < tl ? 0.6 : 0.6 + 0.4 * sm((sec - tl) * 3));
      const col = sm((sec - tl) / 1.2); ch.userData.setOpen(1 - 0.55 * col, sec); ch.position.set(-col * 3.5, y + 5.6 - col * 4.5, -col * 3.2); ch.rotation.set(-col * 0.4, 0, col * 1.1); });
    let puffed = false;
    E.updaters.push((t, sec) => { if (!puffed && E.shotSecs) { puffed = true; mudPuff(E, [0, 0.05, 0], LAND * E.shotSecs, { n: 30, s: 0.9, up: 3, spread: 2.4 }); } });
    return { aperture: 0.9, cam: { from: [7.5, 1.0, 10], to: [5.2, 0.7, 7], look: [0, 5, 0], lookTo: [0, 1.4, 0], fov: 44 } }; },

  // ================= THE FOUR SWITCHES =================
  S12: (E) => { desk(E);
    const boxes = [0, 1, 2, 3].map(i => [170 + i * 190, 1000]);
    const sh = N.sheet(E, { pos: [0, 0.004, 0], draw: (c, w, h, t) => {
      c.fillStyle = '#1f3d6a'; c.font = 'bold 54px TechMono, monospace'; c.fillText('MK 39  —  ARMING', 90, 120);
      const bomb = [[[180, 330], [780, 330], [880, 420], [780, 510], [180, 510], [120, 470], [120, 370], [180, 330]], [[120, 380], [40, 320], [40, 520], [120, 460]]];
      const tip = N.drawStrokes(c, bomb, sm(t / 0.45), { lw: 14 });
      const lines = boxes.map(([x, y]) => [[x + 70, y], [x + 70, 560]]);
      const sq = boxes.map(([x, y]) => [[x, y], [x + 140, y], [x + 140, y + 140], [x, y + 140], [x, y]]);
      const tip2 = t > 0.45 ? N.drawStrokes(c, [...lines.flatMap((l, i) => [l, sq[i]])], sm((t - 0.45) / 0.45), { lw: 12, col: '#a01a1a' }) : null;
      c.fillStyle = '#a01a1a'; c.font = 'bold 90px Poppins, sans-serif'; boxes.forEach(([x, y], i) => { if (t > 0.5 + i * 0.1) c.fillText(String(i + 1), x + 42, y + 105); });
      const tp = tip2 || tip; if (tp && t < 0.93) N.pencilHand(c, tp[0], tp[1], 1.1); } });
    E.updaters.push((t) => sh.userData.redraw(t));
    return { aperture: 1.6, cam: { from: [0.1, 1.85, 0.75], to: [0.03, 1.4, 0.45], look: [0, 0, 0.04], fov: 38 },
      overlay: (ctx, t) => { if (t > 0.6) N.hudLabel(ctx, '4 STEPS', 540, 1560, { t: t - 0.6 }); } }; },
  S13: (E) => { const p = bombInside(E, { lamps: [0, 0, 0, 0] });
    const AT = [0.2, 0.45, 0.7];
    E.updaters.push((t) => { p.userData.resetLight(); AT.forEach((a, i) => p.userData.setLamp(i, sm((t - a) * 14))); });
    return { aperture: 4, cam: { from: [-0.12, 0.1, 0.55], to: [0.04, 0.08, 0.5], look: [-0.08, 0.035, 0], lookTo: [0.03, 0.035, 0], fov: 34 },
      overlay: (ctx, t) => { AT.forEach((a, i) => { if (t > a) N.counter(ctx, i + 1, 300 + i * 240, 520, { t: t - a, size: 190 }); }); } }; },
  S14: (E) => { const p = bombInside(E, { lamps: [1, 1, 1, 0] }); const out = N.glowOutline(E, p.userData.lever, { col: '#5dff8a', thresh: 20 });
    E.updaters.push((t, sec) => { p.userData.setLever(0.42 - 0.08 * Math.sin(Math.min(1, Math.max(0, (t - 0.35) / 0.3)) * Math.PI)); out.userData.setOp(sm((t - 0.45) * 4) * (0.7 + 0.3 * Math.sin(sec * 8))); });
    return { aperture: 6, cam: { from: [-0.05, 0.08, 0.7], to: [0.2, 0.05, 0.24], look: [0.0, 0.0, 0], lookTo: [0.055, -0.04, 0.03], fov: 32 },
      overlay: (ctx, t) => { if (t > 0.5) N.hudLabel(ctx, 'SAFE', 540, 1480, { t: t - 0.5, col: '#5dff8a', size: 120 }); } }; },
  S15: (E) => { field(E, 'noon', { fog: 0.00025 }); E.town({ cx: 260, cz: -120, n: 80, spread: 160 }); E.town({ cx: -320, cz: 200, n: 60, spread: 140 });
    const T3 = E.THREE;
    const dome = new T3.Mesh(new T3.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), new T3.MeshBasicMaterial({ color: '#ff4a1a', transparent: true, opacity: 0.16, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide }));
    const wire = new T3.Mesh(dome.geometry, new T3.MeshBasicMaterial({ color: '#ffb04a', wireframe: true, transparent: true, opacity: 0.25, depthWrite: false })); E.scene.add(dome); E.scene.add(wire);
    const fl = new T3.PointLight('#ff7a3a', 0, 2000, 1.2); fl.position.set(0, 60, 0); E.scene.add(fl);
    E.updaters.push((t) => { const r = 5 + 320 * sm((t - 0.15) / 0.6); dome.scale.setScalar(r); wire.scale.setScalar(r * 1.002); fl.intensity = 1500 * sm((t - 0.15) * 4) * (1 - 0.6 * sm((t - 0.4) * 2)); });
    return { aperture: 0.2, cam: { from: [90, 110, 180], to: [380, 520, 980], look: [0, 0, 0], lookTo: [0, 40, 0], fov: 46, ease: 'out' } }; },

  // ================= BOMB #2 =================
  S16: (E) => { sky(E, { flow: 0, lights: true });
    const b = N.mk39(E, { pos: [0, 0, 0], rot: [Math.PI, 0, 0.12] });
    const T3 = E.THREE, straps = [];
    for (let i = 0; i < 3; i++) { const g = new T3.PlaneGeometry(0.08, 1.6, 1, 12); g.translate(0, 0.8, 0); const m = new T3.Mesh(g, new T3.MeshStandardMaterial({ color: '#56603a', side: T3.DoubleSide, roughness: 0.8 })); m.position.set(Math.cos(i * 2.1) * 0.2, 0.05, Math.sin(i * 2.1) * 0.2); b.add(m); straps.push(m); }
    E.updaters.push((t, sec) => { b.rotation.x = Math.PI + 0.08 * Math.sin(sec * 2.3); b.rotation.y = sec * 0.4;
      straps.forEach((s, i) => { const p = s.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setZ(k, Math.sin(sec * 22 + y * 5 + i) * 0.12 * y); } p.needsUpdate = true; });
      E.scene.traverse(o => { if (o.isGroup && o.children[0] && o.children[0].isSprite && o.children.length > 15) o.position.y = 60 + sec * 70 - 120; }); });
    return { aperture: 0.8, cam: { from: [3.6, -5.5, 6.5], to: [2.8, -4.2, 5.2], look: [0, -1.6, 0], fov: 46 },
      overlay: (ctx, t) => { T('BOMB #2', { y: 470, size: 110 })(ctx, t); if (t > 0.5) N.hudLabel(ctx, 'NO PARACHUTE', 540, 1480, { t: t - 0.5, col: '#ff5a3a' }); } }; },
  S17: (E) => { field(E, 'night', { crops: false, mud: true, buildings: true });
    const HIT = 0.45, b = N.mk39(E, { pos: [0, 0, 0] }), T3 = E.THREE;
    const crater = new T3.Mesh(new T3.CircleGeometry(2.2, 32), new T3.MeshStandardMaterial({ color: '#1c130c', roughness: 0.3 })); crater.rotation.x = -Math.PI / 2; crater.position.y = 0.03; crater.visible = false; E.scene.add(crater);
    const frags = []; for (let i = 0; i < 9; i++) { const f = new T3.Mesh(new T3.CylinderGeometry(0.44, 0.44, 0.4 + E.rnd() * 0.5, 16, 1, true, 0, 0.8 + E.rnd()), new T3.MeshPhysicalMaterial({ color: '#c6c9c6', metalness: 0.4, roughness: 0.4, side: T3.DoubleSide })); f.visible = false; f.castShadow = true; E.scene.add(f); frags.push([f, (E.rnd() - 0.5) * 9, 4 + E.rnd() * 6, (E.rnd() - 0.5) * 9]); }
    const fl = new T3.PointLight('#ffc070', 0, 60, 1.4); fl.position.set(0, 3, 2); E.scene.add(fl);
    E.updaters.push((t, sec) => { const D = E.shotSecs || 3.5, th = HIT * D, u = sec - th;
      if (u < 0) { const s = -u * 45; b.visible = true; b.position.set(-s * 0.55, s * 0.84, 0); b.rotation.set(0, 0, Math.PI - Math.atan2(0.55, 0.84) * -1 + Math.PI); }
      else { b.visible = false; crater.visible = true; }
      fl.intensity = u > 0 ? 400 * Math.exp(-u * 4) : 0;
      frags.forEach(([f, vx, vy, vz]) => { if (u < 0) { f.visible = false; return; } f.visible = true; const tt = Math.min(u, (vy + Math.sqrt(vy * vy)) / 9.8); f.position.set(vx * tt, Math.max(0.2, vy * u - 4.9 * u * u + 0.4), vz * tt); f.rotation.set(u * vx, u * 3, u * vz); }); });
    let puffed = false; E.updaters.push(() => { if (!puffed && E.shotSecs) { puffed = true; mudPuff(E, [0, 0.05, 0], HIT * E.shotSecs, { n: 70, s: 1.4, up: 9, spread: 5 }); } });
    return { aperture: 0.6, cam: { from: [9, 1.4, 11], to: [7.5, 2.2, 9], look: [-2, 3.5, 0], lookTo: [0, 1.2, 0], fov: 46 },
      overlay: (ctx, t) => { if (t > 0.05 && t < HIT) N.hudLabel(ctx, '~1100 KM/H', 540, 470, { t: t - 0.05, col: '#ff5a3a', size: 70 }); } }; },
  S18: (E) => { field(E, 'grey', { crops: false, mud: true, fog: 0.004, hole: 7 }); const d = N.digSite(E, { pos: [0, 0, 0], water: 0.3 });
    const sold = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.4, r = 8.4; sold.push(E.char({ type: 'soldier', expr: i % 2 ? 'sweat' : 'worried', pose: 'work', prop: 'shovel', h: 1.8, pos: [Math.cos(a) * r, 0, Math.sin(a) * r], flip: Math.cos(a) > 0, bob: 0.05 })); }
    E.char({ type: 'officer', expr: 'angry', pose: 'point_up', h: 1.8, pos: [6, 0, 9], talk: true });
    E.updaters.push((t, sec) => { d.userData.water.position.y = -6 + (0.3 + 0.35 * sm(t)) * 5; d.userData.setBucket(0.5 + 0.5 * Math.sin(sec * 1.6)); });
    return { aperture: 0.6, cam: { from: [17, 9, 19], to: [12.5, 6.5, 14.5], look: [0, -1, 0], lookTo: [0, 0, 0], fov: 44 },
      overlay: T('HAFTON KHUDAI', { y: 470, size: 100, at: 0.1 }) }; },
  S19: (E) => { field(E, 'grey', { crops: false, mud: true, fog: 0.004 });
    const T3 = E.THREE;
    const tarp = new T3.Mesh(new T3.PlaneGeometry(7, 3.2), new T3.MeshStandardMaterial({ color: '#6f8256', roughness: 0.85 })); tarp.rotation.x = -Math.PI / 2; tarp.position.y = 0.03; tarp.receiveShadow = true; E.scene.add(tarp);
    const steel = new T3.MeshPhysicalMaterial({ color: '#bfc2bf', metalness: 0.5, roughness: 0.45, clearcoat: 0.5, side: T3.DoubleSide });
    const parts = [[-2.6, 0.6, 1.3, 0.9], [-1.4, -0.7, 1.0, 1.2], [-0.2, 0.7, 0.8, 0.7], [-2.6, -0.8, 0.6, 1.6]];
    parts.forEach(([x, z, len, arc]) => { const m = new T3.Mesh(new T3.CylinderGeometry(0.44, 0.44, len, 20, 1, true, 0, arc), steel); m.rotation.set(0, E.rnd(), Math.PI / 2); m.position.set(x, 0.12, z); m.castShadow = true; E.scene.add(m); });
    const pk = new T3.Mesh(new T3.CylinderGeometry(0.36, 0.36, 0.5, 20), new T3.MeshStandardMaterial({ color: '#56603a', roughness: 0.85 })); pk.rotation.z = Math.PI / 2; pk.position.set(0.8, 0.36, -0.7); pk.castShadow = true; E.scene.add(pk);
    for (let i = 0; i < 4; i++) { const f = new T3.Mesh(new T3.BoxGeometry(0.5, 0.03, 0.4), steel); f.position.set(-1.5 + i * 0.6, 0.06, 1.2); f.rotation.y = E.rnd(); f.castShadow = true; E.scene.add(f); }
    // the empty slot: a glowing outline where the core should lie
    const shape = new T3.Shape(); shape.absarc(1.8, 0, 0.45, Math.PI / 2, -Math.PI / 2, true); shape.lineTo(2.8, -0.45); shape.absarc(2.8, 0, 0.45, -Math.PI / 2, Math.PI / 2, true); shape.lineTo(1.8, 0.45);
    const lg = new T3.BufferGeometry().setFromPoints(shape.getPoints(40).map(p => new T3.Vector3(p.x, 0.06, p.y)));
    const line = new T3.Line(lg, new T3.LineDashedMaterial({ color: '#ffd24a', dashSize: 0.12, gapSize: 0.08, transparent: true })); line.computeLineDistances(); E.scene.add(line);
    const glow = new T3.PointLight('#ffd24a', 0, 2.5, 2); glow.position.set(2.3, 0.4, 0); E.scene.add(glow);
    E.char({ type: 'soldier', expr: 'worried', pose: 'hold', prop: 'clipboard', h: 1.8, pos: [3.9, 0, -1.6], swap: [{ t: 0.55, expr: 'shocked' }] });
    E.updaters.push((t, sec) => { const on = sm((t - 0.45) * 4); line.material.opacity = on * (0.6 + 0.4 * Math.sin(sec * 7)); glow.intensity = 1.5 * on; });
    return { aperture: 1.0, cam: { from: [-3.2, 3.6, 4.4], to: [1.6, 3.0, 4.0], look: [-1.6, 0, 0], lookTo: [1.9, 0.2, 0], fov: 42 },
      overlay: (ctx, t) => { if (t > 0.55) N.hudLabel(ctx, 'NAHI MILA', 540, 1480, { t: t - 0.55, col: '#ffd24a' }); } }; },
  S20: (E) => { E.light('noon'); E.scene.fog.density = 0.0012;
    const sl = N.earthSlice(E, { w: 50, depth: 70, d: 26, pos: [0, 0, 0] });
    for (let i = 0; i < 9; i++) N.oak(E, -22 + E.rnd() * 44, -11 + E.rnd() * 6, 0.8 + E.rnd() * 0.4);
    N.tractor(E, { pos: [8, 0, 4], rotY: 0.4 });
    const core = N.buriedCore(E, { pos: [4, -55, 13.3], s: 1.6 });
    const T3 = E.THREE, pts = [new T3.Vector3(0.5, 0.1, 13.3), new T3.Vector3(2, -20, 13.3), new T3.Vector3(3.6, -54, 13.3)];
    const lg = new T3.BufferGeometry().setFromPoints(new T3.CatmullRomCurve3(pts).getPoints(60)); const ln = new T3.Line(lg, new T3.LineDashedMaterial({ color: '#ffd24a', dashSize: 0.8, gapSize: 0.5 })); ln.computeLineDistances(); E.scene.add(ln);
    const ruler = new T3.Group(); E.scene.add(ruler); ruler.position.set(-10, 0, 13.25);
    for (let m = 0; m <= 60; m += 5) { const tk = new T3.Mesh(new T3.BoxGeometry(m % 10 ? 0.9 : 1.8, 0.12, 0.05), new T3.MeshBasicMaterial({ color: '#ffffff' })); tk.position.y = -m; ruler.add(tk); }
    const bar = new T3.Mesh(new T3.BoxGeometry(0.12, 60, 0.05), new T3.MeshBasicMaterial({ color: '#ffffff' })); bar.position.y = -30; ruler.add(bar);
    E.updaters.push((t, sec) => { lg.setDrawRange(0, Math.floor(61 * sm(t / 0.75))); core.children[2].material.opacity = 0.5 + 0.3 * Math.sin(sec * 4); });
    return { aperture: 0.4, cam: { from: [2, 6, 50], to: [4, -42, 40], look: [1, -4, 13], lookTo: [4, -52, 13], fov: 40 },
      overlay: (ctx, t, E) => { const y = Math.round(55 * sm(t / 0.78)); N.counter(ctx, y, 540, 470, { t: t + 0.1, size: 200, suffix: ' M' }); if (t > 0.78) N.hudLabel(ctx, 'AAJ BHI NEECHE', 540, 1500, { t: t - 0.78 }); } }; },

  // ================= THE FIELD TODAY =================
  S21: (E) => { field(E, 'sunrise', { fog: 0.0012 });
    const T3 = E.THREE, rg = new T3.RingGeometry(59.5, 62.5, 256, 1); const ring = new T3.Mesh(rg, new T3.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.95, side: T3.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.6; E.scene.add(ring);
    const fill = new T3.Mesh(new T3.CircleGeometry(61, 128), new T3.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0, depthWrite: false })); fill.rotation.x = -Math.PI / 2; fill.position.y = 0.5; E.scene.add(fill);
    const dot = new T3.Mesh(new T3.CircleGeometry(2.2, 32), new T3.MeshBasicMaterial({ color: '#ff5a3a' })); dot.rotation.x = -Math.PI / 2; dot.position.y = 0.7; E.scene.add(dot);
    E.updaters.push((t) => { rg.setDrawRange(0, Math.floor(rg.index.count * sm((t - 0.1) / 0.55) / 6) * 6); fill.material.opacity = 0.18 * sm((t - 0.62) * 4); });
    return { aperture: 0.2, cam: { from: [0, 250, 95], to: [0, 205, 60], look: [0, 0, 0], lookTo: [0, 0, 4], fov: 58 },
      overlay: (ctx, t) => { if (t > 0.62) N.hudLabel(ctx, '400 FT KA GOLA', 540, 1560, { t: t - 0.62 }); } }; },
  S22: (E) => { field(E, 'sunrise', { crops: true, fog: 0.004 });
    const f = E.char({ type: 'farmer', expr: 'neutral', pose: 'work', prop: 'shovel', h: 1.75, pos: [-0.9, 0, 0], swap: [{ t: 0.45, expr: 'shocked', pose: 'down' }] });
    E.char({ type: 'official', expr: 'angry', pose: 'hold', prop: 'clipboard', h: 1.8, pos: [1.1, 0, 0.3], flip: true, swap: [{ t: 0.38, pose: 'push', expr: 'angry' }], talk: [0.4, 0.9] });
    return { aperture: 1.4, cam: { from: [0.4, 1.6, 6.6], to: [0.2, 1.45, 4.6], look: [0.1, 1.2, 0], fov: 40 },
      overlay: (ctx, t) => { if (t > 0.45) { ctx.save(); ctx.globalAlpha = sm((t - 0.45) * 5); ctx.translate(540, 520); ctx.lineWidth = 26; ctx.strokeStyle = '#e5402a'; ctx.fillStyle = 'rgba(20,10,10,0.55)'; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.rotate(-0.6); ctx.fillStyle = '#f2f2f2'; ctx.fillRect(-14, -110, 28, 150); ctx.beginPath(); ctx.moveTo(-50, 40); ctx.lineTo(50, 40); ctx.lineTo(40, 100); ctx.quadraticCurveTo(0, 130, -40, 100); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.beginPath(); ctx.moveTo(-106, -106); ctx.lineTo(106, 106); ctx.stroke(); ctx.restore(); N.hudLabel(ctx, 'NO DIGGING', 540, 780, { t: t - 0.5, col: '#e5402a', size: 70, sub: 'BINA PERMISSION' }); } } }; },
  S23: (E) => { field(E, 'noon', { crops: true, fog: 0.0025 });
    const tr = N.tractor(E, { pos: [-30, 0, 2], rotY: 0 });
    E.char({ type: 'farmer', expr: 'happy', pose: 'down', h: 1.6, pos: [0, 2.0, 0], shadow: false, bob: 0.02 }).visible = false;
    E.updaters.push((t, sec) => { const x = -34 + sec * 6; tr.position.x = x; tr.userData.roll(sec * 6); });
    E.smoke(-40, 2, { h: 4, n: 6, col: '#c9b08a', s: 0.4 });
    return { aperture: 0.4, cam: { from: [-52, 16, 26], to: [-26, 12, 24], look: [-32, 0, 2], lookTo: [-12, 0, 2], fov: 44 },
      overlay: T('AAJ', { y: 470, size: 150, sub: 'WAHI KHET' }) }; },
  S24: (E) => { desk(E);
    const lines = ['GOLDSBORO REVISITED', 'SANDIA  —  1969', '', '"ONE SIMPLE, DYNAMO-', 'TECHNOLOGY, LOW VOLTAGE', 'SWITCH STOOD BETWEEN', 'THE UNITED STATES AND', 'A MAJOR CATASTROPHE"'];
    const sh = N.sheet(E, { pos: [0, 0.004, 0], draw: (c, w, h, t) => { N.typed(c, lines, sm(t / 0.75), { x: 50, y: 220, size: 58, lh: 120 }); c.fillStyle = '#1d1d1d'; c.fillRect(70, 245, w - 140, 6); } });
    E.updaters.push((t) => sh.userData.redraw(t));
    return { aperture: 1.6, cam: { from: [0.08, 1.7, 0.7], to: [0.02, 1.15, 0.36], look: [0, 0, 0.02], fov: 40 },
      overlay: (ctx, t) => { if (t > 0.78) K.stamp(ctx, 'SECRET', (t - 0.78) * 4, { y: 1500 }); } }; },
  S25: (E) => { const p = bombInside(E, { lamps: [1, 1, 1, 0] });
    E.updaters.push((t, sec) => { const u = sm((t - 0.2) / 0.6); p.userData.setLever(0.42 - 0.36 * u + 0.01 * Math.sin(sec * 40) * u); p.userData.resetLight(); [1, 1, 1].forEach((v, i) => p.userData.setLamp(i, v)); p.userData.setLamp(3, 0.25 * u * (Math.sin(sec * 23) > 0 ? 1 : 0.3)); });
    return { aperture: 6, cam: { from: [-0.03, 0.07, 0.75], to: [0.2, 0.04, 0.22], look: [0, 0, 0], lookTo: [0.055, -0.04, 0.03], fov: 32 },
      overlay: (ctx, t) => { if (t > 0.72) N.hudLabel(ctx, 'COMMENT KARO', 540, 1500, { t: t - 0.72, size: 64 }); } }; },
};
