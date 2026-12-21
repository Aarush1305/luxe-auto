// Goldsboro 1961, v2 (segmentzero pipeline). One entry per script shot ID, 26 beats (see SHOTLIST.md).
// No floating UI: every number lives in the world (chalkboard, calendar, survey pole, deed, typed report, stamp).
// Every shot: Sculta props with PBR, three depth layers (FG out of focus / hero + 2D character / hazy BG),
// physical DOF (lens mm + f-stop), AgX grade with lifted blacks, a moving camera.
// Worlds (metres, characters ~1.8 tall):
//   sky   : B-52 at the origin, nose +X, right wing +Z; clouds ~40 m below, town lights 900 m below.
//   field : farm2() field centred at the origin (130 x 120 m), furrows run along X, treeline z<-72, road z=66, farmhouse + barn beyond.
//   macro : arming panel at the origin facing +Z (0.32 x 0.20 m); lamps at x = -0.105 + i*0.07, y 0.045; lever at (0.06,-0.045).
//   desk  : desk top at y=0, floor at y=-0.78; paper sheet 0.62 x 0.86 m at the origin.
import * as N from '/nuke.js';
globalThis.NO_GODRAYS = true;   // no additive ray planes: they read as radial polygon glitches

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const lens = (mm) => 2 * Math.atan(18 / mm) * 180 / Math.PI;           // vertical FOV of a full-frame lens held upright
// sharpness table: kind 'char' = character medium/close-up, f/4-5.6 locked on the eyes; every other kind (wide, sky, text, panel) = DOF off, tack sharp.
// grain off, soft bloom only above 1.3, MSAA in the composer; whip-pans keep their short directional blur.
const CINE = (o) => { const k = o.kind || 'wide', out = { agx: true, bloom: [0.1, 0.35, 1.3], msaa: 4, gradeU: { sat: 1.08, con: 1.14, warm: 0.018, vig: 0.32, lift: 0.025, grain: 0 }, ...o };
  if (k === 'char') { out.fstop = Math.min(5.6, Math.max(4, o.fstop ?? 4.8)); out.dofGain = 1; out.maxblur = 0.03; } else { delete out.fstop; delete out.focusOn; out.dof = false; }
  return out; };
// look sheet: every person gets their own skin, hair and clothes (no repeated faces)
const LOOK = {
  farmer1: { skin: '#c98e62', body: '#3f6e4a', fold: '#2d5236', vest: '#7a5a34', vestDark: '#5a4024', hatCol: '#d9c9a0', band: '#7a5a34', legs: '#4a5a78' },
  farmer2: { skin: '#f1cfae', body: '#b8862e', fold: '#8a6420', vest: null, hat: 'none', hair: '#6a4a2a', legs: '#3c4a62', tache: 'big', grey: true },
  pilot:   { skin: '#e6b994', hair: '#2b1b12' },
  copilot: { skin: '#8a5a3a', hair: '#141010', scarf: '#c9d6e0' },
  crew1:   { skin: '#d9a77c', hair: '#5a3a1a' }, crew2: { skin: '#6e4630', hair: '#121010' }, crew3: { skin: '#f3d3b4', hair: '#c8962a' },
  officer: { skin: '#b07a52' }, official: { skin: '#e8c4a0', hair: '#3a2a20', body: '#4a3a2e', fold: '#33271e', legs: '#3a2e24' },
  scientist: { skin: '#9a6a48', hair: '#1a1410' }, typist: { skin: '#f0cfa8', hair: '#8a4a22' },
  sold1: { skin: '#e9c29e' }, sold2: { skin: '#7a4c32' }, sold3: { skin: '#c58c5e' }, sold4: { skin: '#f2d6b8' }, sold5: { skin: '#a0704c' }, sold6: { skin: '#d8a57a' },
};

// ---------------------------------------------------------------- shared pieces
function sky(E, { flow = 70 } = {}) {
  // blue hour: deep blue zenith, warm amber band on the horizon, a low moon; sculpted cumulus below and beside the flight path
  E.light('dusk'); N.clearLights(E);
  const dome = E.scene.children[0].material.uniforms; dome.top.value.set('#1c3570'); dome.mid.value.set('#7d93cc'); dome.bot.value.set('#e9b48a');
  E.scene.traverse(o => { if (o.isPoints) o.visible = false; });
  E.scene.fog = new E.THREE.FogExp2('#a8b4d8', 0.00045); E.scene.environmentIntensity = 1.4; E.renderer.toneMappingExposure = 1.4;
  N.rig3(E, { key: '#ffc890', keyI: 3.4, keyPos: [-120, 40, 80], fill: '#a9bcec', fillI: 1.8, rim: '#d6e4ff', rimI: 2.4, rimPos: [90, 60, -120], hemi: 1.6, shadow: 40 });
  // a deck of cumulus far below (fills the lower frame), a few towers at flight level
  const deck = N.cumulus(E, { y: -140, n: 260, spread: 3200, size: 60, col: '#e6ebf6' }), cl1 = N.cumulus(E, { y: -55, n: 50, spread: 1600, size: 30, col: '#eef1f8' }), cl2 = N.cumulus(E, { y: 25, n: 12, spread: 1400, size: 24, col: '#f2f3f8' });
  E.updaters.push((t, sec) => { const d = (sec * flow) % 800; cl1.position.x = -d; cl2.position.x = -sec * flow * 0.7; deck.position.x = -sec * flow * 0.5; });
  return { cl1, cl2 };
}
function plane(E, o = {}) { return N.b52(E, { night: true, ...o }); }
// cloud wisps that stream past the lens (foreground layer for the air shots); dir [-1,0] = right-to-left, [0,1] = upward
function lensWisps(E, { n = 6, speed = 1, col = '#aebbe0', op = 0.22, dir = [-1, 0] } = {}) {
  const T3 = E.THREE, tx = E.softDot(), ws = [];
  for (let i = 0; i < n; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: tx, color: col, transparent: true, opacity: op, depthWrite: false, fog: false })); E.scene.add(s); ws.push([s, E.rnd(), E.rnd(), 2.5 + E.rnd() * 5]); }
  const v = new T3.Vector3();
  E.updaters.push((t, sec) => ws.forEach(([s, a, b, d]) => { const u = ((a + sec * speed * (0.6 + b)) % 1) * 2 - 1;
    const x = dir[0] ? -u * dir[0] * d * 0.9 : (b - 0.5) * d * 1.0, y = dir[1] ? u * dir[1] * d * 1.4 : (b - 0.5) * d * 1.2;
    v.set(x, y, -d).applyMatrix4(E.camera.matrixWorld); s.position.copy(v); s.scale.set(d * 1.6, d * 0.7, 1); }));
}
// farmland with a 3-point rig and haze
function fieldWorld(E, preset = 'sunrise', o = {}) {
  E.light(preset); N.clearLights(E);
  const P = {
    sunrise: { key: '#ffc58a', keyI: 3.4, keyPos: [-70, 26, -80], fill: '#a9bddf', fillI: 1.1, rim: '#ffd7a8', rimI: 1.4, rimPos: [70, 30, -40], hemi: 0.75, fog: 0.0042, haze: '#f6caa0', exp: 1.15 },
    night: { key: '#ffd3a0', keyI: 0.9, keyPos: [40, 18, 90], fill: '#7f98d0', fillI: 1.6, rim: '#b8c8ff', rimI: 3.2, rimPos: [-60, 70, -50], hemi: 1.1, fog: 0.0055, haze: '#5a6a9a', exp: 1.9 },
    grey: { key: '#ffe6c8', keyI: 2.2, keyPos: [50, 70, 40], fill: '#c9d2df', fillI: 1.2, rim: '#fff0dc', rimI: 1.2, rimPos: [-40, 40, -60], hemi: 1.1, fog: 0.0045, haze: '#d9cfc0', exp: 1.25 },
    noon: { key: '#ffe9c8', keyI: 3.6, keyPos: [60, 110, 50], fill: '#b9cbe6', fillI: 1.0, rim: '#fff0d8', rimI: 1.2, rimPos: [-60, 50, -80], hemi: 0.9, fog: 0.0016, haze: '#f2dcc0', exp: 1.05 },
    golden: { key: '#ffbf7a', keyI: 3.6, keyPos: [-80, 22, 50], fill: '#a8b8dc', fillI: 1.0, rim: '#ffd09a', rimI: 1.8, rimPos: [60, 26, -70], hemi: 0.8, fog: 0.0035, haze: '#f4c290', exp: 1.1 },
  }[preset];
  N.rig3(E, { ...P, target: o.target || [0, 0, 0], shadow: o.shadow ?? 40 });
  E.scene.fog.density = o.fog ?? P.fog; E.renderer.toneMappingExposure = o.exp ?? P.exp; E.scene.environmentIntensity = preset === 'night' ? 0.5 : 0.7;
  const f = N.farm2(E, { lit: preset === 'night', ...o });
  N.haze(E, { col: P.haze, op: preset === 'night' ? 0.14 : 0.2 });
  return f;
}
// interior: wooden floor, plaster walls with wainscot, a slatted window, filing cabinets, warm practical lamp
function room(E, { w = 7, d = 6, h = 3.2, floorY = 0, wall = '#c8b393', win = true, lamp = [1.4, 1.35, -2.2], cabinets = [[-2.6, -2.5], [-2.05, -2.5], [2.6, -2.5]] } = {}) {
  const T3 = E.THREE; E.light('grey'); N.clearLights(E); E.scene.children[0].visible = false;
  E.scene.fog = new T3.FogExp2('#4a3a2c', 0.035); E.scene.background = new T3.Color('#2a2119');
  const bump = E.canvasTex('rm_bump', 256, 256, (cx, W, H) => { cx.fillStyle = '#808080'; cx.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { const v = (Math.random() * 255) | 0; cx.fillStyle = `rgba(${v},${v},${v},0.25)`; cx.fillRect(Math.random() * W, Math.random() * H, 2, 2); } });
  const grain = (c, sc = 1) => new T3.MeshPhysicalMaterial({ color: c, roughness: 0.85, bumpMap: bump, bumpScale: 1.2 * sc });
  const ftx = E.canvasTex('rm_floor', 1024, 1024, (c, W, H) => { for (let y = 0; y < H; y += 64) { c.fillStyle = `rgb(${110 + Math.random() * 25},${70 + Math.random() * 15},${40 + Math.random() * 10})`; c.fillRect(0, y, W, 62); c.fillStyle = 'rgba(40,20,8,0.7)'; c.fillRect(0, y + 62, W, 2);
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(60,30,10,0.15)'; c.fillRect(Math.random() * W, y + Math.random() * 60, 40 + Math.random() * 200, 1); } const x = Math.random() * W; c.fillStyle = 'rgba(40,20,8,0.7)'; c.fillRect(x, y, 2, 62); } });
  ftx.wrapS = ftx.wrapT = T3.RepeatWrapping; ftx.repeat.set(3, 3);
  const floor = new T3.Mesh(new T3.PlaneGeometry(w * 3, d * 3), new T3.MeshPhysicalMaterial({ map: ftx, roughness: 0.45, clearcoat: 0.3, bumpMap: bump, bumpScale: 0.5 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = floorY; floor.receiveShadow = true; E.scene.add(floor);
  const wm = grain(wall), wains = grain('#6e4a2e', 0.6);
  const back = new T3.Mesh(new T3.BoxGeometry(w, h, 0.12), wm); back.position.set(0, floorY + h / 2, -d / 2); back.receiveShadow = true; E.scene.add(back);
  for (const sx of [-1, 1]) { const s = new T3.Mesh(new T3.BoxGeometry(0.12, h, d), wm); s.position.set(sx * w / 2, floorY + h / 2, 0); s.receiveShadow = true; E.scene.add(s); }
  const wb = new T3.Mesh(new T3.BoxGeometry(w, 0.9, 0.05), wains); wb.position.set(0, floorY + 0.45, -d / 2 + 0.08); E.scene.add(wb);
  const rail = new T3.Mesh(new T3.BoxGeometry(w, 0.05, 0.07), wains); rail.position.set(0, floorY + 0.92, -d / 2 + 0.1); E.scene.add(rail);
  const ceil = new T3.Mesh(new T3.PlaneGeometry(w, d), grain('#d9cdb8')); ceil.rotation.x = Math.PI / 2; ceil.position.y = floorY + h; E.scene.add(ceil);
  if (win) { // window on the left wall with blinds; daylight streams through as slatted shafts
    const glow = new T3.Mesh(new T3.PlaneGeometry(1.6, 1.4), new T3.MeshBasicMaterial({ color: '#ffe2b0', fog: false })); glow.rotation.y = Math.PI / 2; glow.position.set(-w / 2 + 0.07, floorY + 1.75, -0.6); E.scene.add(glow);
    for (let i = 0; i < 14; i++) { const sl = new T3.Mesh(new T3.BoxGeometry(0.06, 0.012, 1.62), new T3.MeshPhysicalMaterial({ color: '#e8dcc4', roughness: 0.5 })); sl.position.set(-w / 2 + 0.12, floorY + 1.1 + i * 0.1, -0.6); sl.rotation.z = 0.5; sl.castShadow = true; E.scene.add(sl); }
    const sun = new T3.SpotLight('#ffd7a0', 60, 14, 0.35, 0.4, 1.2); sun.position.set(-w / 2 - 2.5, floorY + 3.2, -0.6); sun.target.position.set(0.6, floorY, 0.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; E.scene.add(sun); E.scene.add(sun.target);
    const shaft = new T3.Mesh(new T3.CylinderGeometry(0.4, 1.6, 4.5, 24, 1, true), new T3.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.06, depthWrite: false, side: T3.DoubleSide, blending: T3.AdditiveBlending, fog: false }));
    shaft.position.set(-w / 2 + 1.6, floorY + 1.6, -0.4); shaft.rotation.z = -1.0; E.scene.add(shaft); }
  for (const [x, z] of cabinets) N.sprop(E, 'filecab', { pos: [x, floorY, z] });
  if (lamp) { N.sprop(E, 'desklamp', { pos: [lamp[0], lamp[1] + floorY, lamp[2]], rotY: -2.2 }); const pl = new T3.PointLight('#ffb866', 6, 6, 1.6); pl.position.set(lamp[0] - 0.15, lamp[1] + floorY + 0.38, lamp[2] + 0.2); E.scene.add(pl); }
  E.scene.add(new T3.HemisphereLight('#ffe8cc', '#4a3020', 0.6));
  const fill = new T3.DirectionalLight('#9fb4d8', 0.6); fill.position.set(3, 3, 4); E.scene.add(fill);
  E.renderer.toneMappingExposure = 1.25; E.scene.environmentIntensity = 0.35;
  N.motes(E, { at: [-1.5, floorY + 1.6, -0.3], r: 1.4, n: 140, size: 0.012 });
}
// a canvas sheet that lives in the world (paper, board, calendar), optionally re-drawn per frame
function sheet3(E, { w, h, res = 2048, pos = [0, 0, 0], rot = [0, 0, 0], draw, rough = 0.9, transparent = false }) {
  const T3 = E.THREE, cw = res, ch = Math.round(res * h / w), c = document.createElement('canvas'); c.width = cw; c.height = ch; const ctx = c.getContext('2d');
  const tx = new T3.CanvasTexture(c); tx.colorSpace = T3.SRGBColorSpace; tx.anisotropy = 8;
  const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshPhysicalMaterial({ map: tx, roughness: rough, side: T3.DoubleSide, transparent, alphaTest: transparent ? 0.3 : 0 }));
  m.position.set(...pos); m.rotation.set(...rot); m.receiveShadow = true; m.castShadow = !transparent; E.scene.add(m);
  m.userData.redraw = (t) => { ctx.clearRect(0, 0, cw, ch); draw(ctx, cw, ch, t); tx.needsUpdate = true; }; m.userData.redraw(0); return m;
}
const paperBG = (c, w, h, col = '#efe4c8') => { c.fillStyle = col; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(120,100,70,${Math.random() * 0.07})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } };
const chalkText = (c, s, x, y, size, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = `bold ${size}px Poppins, sans-serif`; c.fillStyle = 'rgba(240,236,224,0.92)'; c.fillText(s, x, y); c.globalAlpha = a * 0.35; c.fillText(s, x + 2, y + 2); c.restore(); };
const REPORT = ['GOLDSBORO REVISITED', 'SANDIA  -  1969', '', '"ONE SIMPLE, DYNAMO-', 'TECHNOLOGY, LOW VOLTAGE', 'SWITCH STOOD BETWEEN', 'THE UNITED STATES AND', 'A MAJOR CATASTROPHE"'];
const pbrMat = (E, o) => N.pbrize(E, new E.THREE.Mesh(new E.THREE.BoxGeometry(1, 1, 1), new E.THREE.MeshStandardMaterial(o))).material;
// macro world: inside the bomb casing round the arming panel
function bombInside(E, { lamps = [1, 1, 1, 0], lever = 0.42 } = {}) {
  const T3 = E.THREE; E.light('grey'); N.clearLights(E); E.scene.children[0].visible = false;
  E.scene.background = new T3.Color('#1b1510'); E.scene.fog = new T3.FogExp2('#1b1510', 1.2); E.camera.near = 0.01;
  const k = new T3.SpotLight('#ffd6a6', 7, 0, 0.5, 0.7, 0); k.position.set(-1.0, 1.3, 1.4); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.0002; E.scene.add(k);
  const r = new T3.DirectionalLight('#9fc0ff', 1.6); r.position.set(1.5, 0.7, -1.0); E.scene.add(r);
  E.scene.add(new T3.HemisphereLight('#ffe2c4', '#3a2a1c', 0.5));
  E.renderer.toneMappingExposure = 1.35; E.scene.environmentIntensity = 0.5;
  const cab = (pts, col, rr = 0.006) => { const m = new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(p => new T3.Vector3(...p))), 60, rr, 10), new T3.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.6 })); m.castShadow = true; E.scene.add(m); return m; };
  cab([[-0.6, 0.16, -0.02], [-0.2, 0.13, -0.012], [-0.14, 0.095, -0.006], [-0.105, 0.075, 0.004]], '#a8302a');
  cab([[-0.6, 0.18, -0.03], [-0.1, 0.15, -0.02], [0.02, 0.11, -0.008], [0.035, 0.075, 0.004]], '#d8b23a');
  cab([[0.7, -0.15, -0.03], [0.3, -0.13, -0.02], [0.12, -0.09, -0.008], [0.06, -0.075, 0.004]], '#2e2a26', 0.008);
  cab([[0.7, 0.2, -0.04], [0.25, 0.16, -0.03], [0.17, 0.1, -0.01], [0.15, 0.07, 0.004]], '#3a5a9a');
  // foreground loom: a bundle crossing low in front of the panel (always out of focus)
  for (let i = 0; i < 5; i++) cab([[-0.5, -0.2 + i * 0.006, 0.3], [-0.1, -0.15 + i * 0.006, 0.26], [0.2, -0.17 + i * 0.006, 0.22], [0.5, -0.24 + i * 0.006, 0.2]], ['#a8302a', '#2e2a26', '#d8b23a', '#5a6a4a', '#3a5a9a'][i], 0.009);
  const back = new T3.Mesh(new T3.BoxGeometry(3, 2, 0.02), pbrMat(E, { color: '#4a5048', metalness: 0.5, roughness: 0.5 })); back.position.z = -0.02; back.receiveShadow = true; E.scene.add(back);
  const ribM = pbrMat(E, { color: '#8a8e86', metalness: 0.9, roughness: 0.3 }), rivM = pbrMat(E, { color: '#b4b6ae', metalness: 1, roughness: 0.25 });
  for (let i = 0; i < 9; i++) { const rib = new T3.Mesh(new T3.BoxGeometry(0.03, 2, 0.04), ribM); rib.position.set(-1.2 + i * 0.3, 0, -0.005); rib.castShadow = true; if (Math.abs(rib.position.x) > 0.2) E.scene.add(rib); }
  for (let i = 0; i < 40; i++) { const rv = new T3.Mesh(new T3.SphereGeometry(0.0055, 10, 8), rivM); rv.position.set(-0.9 + (i % 20) * 0.09, i < 20 ? 0.15 : -0.15, -0.006); E.scene.add(rv); }
  const p = N.armPanel(E, {}); lamps.forEach((v, i) => p.userData.setLamp(i, v)); p.userData.setLever(lever);
  return p;
}
function deskWorld(E, { lampAt = [0.55, 0, -0.35] } = {}) {
  room(E, { floorY: -0.78, lamp: null, cabinets: [[-1.4, -1.6], [-0.88, -1.6], [1.5, -1.6]] });
  const T3 = E.THREE; N.desk(E, { lamp: false });
  N.sprop(E, 'desklamp', { pos: lampAt, rotY: -2.5 });
  const l = new T3.SpotLight('#ffcf8a', 2.4, 4, 0.8, 0.6, 1.4); l.position.set(lampAt[0] - 0.22, lampAt[1] + 0.42, lampAt[2] + 0.12); l.target.position.set(0, 0, 0.05); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0002; E.scene.add(l); E.scene.add(l.target);
  const mug = new T3.Mesh(new T3.CylinderGeometry(0.045, 0.04, 0.1, 32), new T3.MeshPhysicalMaterial({ color: '#efe9dc', roughness: 0.2, clearcoat: 1 })); mug.position.set(0.46, 0.05, 0.25); mug.castShadow = true; E.scene.add(mug);
  for (let i = 0; i < 3; i++) { const fo = new T3.Mesh(new T3.BoxGeometry(0.5, 0.004, 0.68), new T3.MeshStandardMaterial({ color: ['#c9a66b', '#d8b980', '#b8935a'][i], roughness: 0.9 })); fo.position.set(-0.78 + i * 0.03, 0.001 + i * 0.002, -0.5 + i * 0.02); fo.rotation.y = 0.3 - i * 0.12; fo.receiveShadow = fo.castShadow = true; E.scene.add(fo); }
  return l;
}
function mudPuff(E, at, t0, { n = 40, s = 1, col = '#5a3e28', up = 4, spread = 3 } = {}) {
  const T3 = E.THREE, g = new T3.Group(); E.scene.add(g); const parts = [];
  const m = pbrMat(E, { color: col, roughness: 0.6 });
  for (let i = 0; i < n; i++) { const geo = new T3.IcosahedronGeometry((0.06 + E.rnd() * 0.14) * s, 1); const p = geo.attributes.position; for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (0.8 + E.rnd() * 0.4), p.getY(k) * (0.7 + E.rnd() * 0.4), p.getZ(k) * (0.8 + E.rnd() * 0.4)); geo.computeVertexNormals();
    const c = new T3.Mesh(geo, m); c.castShadow = true; g.add(c); const a = E.rnd() * 6.28, v = (0.4 + E.rnd()) * spread; parts.push([c, Math.cos(a) * v, up * (0.5 + E.rnd()), Math.sin(a) * v]); c.visible = false; }
  E.updaters.push((t, sec) => { const u = sec - t0; parts.forEach(([c, vx, vy, vz]) => { if (u < 0) { c.visible = false; return; } c.visible = true;
    const tl = (vy + Math.sqrt(vy * vy + 19.6 * at[1])) / 9.8, tt = Math.min(u, tl); c.position.set(at[0] + vx * tt, Math.max(0.05, at[1] + vy * u - 4.9 * u * u), at[2] + vz * tt); c.rotation.set(tt * vx, tt * vy, 0); }); });
  const dust = [], puff = E.softDot();
  for (let i = 0; i < 12; i++) { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: puff, color: '#8a7056', transparent: true, opacity: 0, depthWrite: false })); E.scene.add(sp); dust.push([sp, E.rnd() * 6.28, 0.5 + E.rnd()]); }
  E.updaters.push((t, sec) => { const u = sec - t0; dust.forEach(([sp, a, k]) => { if (u < 0) { sp.material.opacity = 0; return; } const r = 0.5 + u * 2.4 * k * s; sp.position.set(at[0] + Math.cos(a) * r, 0.4 + u * 0.8 * s, at[2] + Math.sin(a) * r); sp.scale.setScalar((1.5 + u * 3) * s); sp.material.opacity = 0.5 * Math.exp(-u * 1.3); }); });
}
function fuelSpray(E, parent, at, { n = 260, len = 34, size = 0.55 } = {}) {
  const T3 = E.THREE, pos = new Float32Array(n * 3), g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3));
  const pts = new T3.Points(g, new T3.PointsMaterial({ size, map: E.softDot(), color: '#f0e6d8', transparent: true, opacity: 0.55, depthWrite: false, blending: T3.AdditiveBlending }));
  parent.add(pts); const seedv = Array.from({ length: n }, () => [E.rnd(), E.rnd() - 0.5, E.rnd() - 0.5]);
  E.updaters.push((t, sec) => { const on = sm((sec - 0.15) * 2); for (let i = 0; i < n; i++) { const [p, a, b] = seedv[i]; const u = (p + sec * 1.3) % 1, k = u * on;
    pos.set([at[0] - k * len, at[1] - k * 1.6 + a * k * 2.2, at[2] + b * k * 3.2], i * 3); } g.attributes.position.needsUpdate = true; pts.material.opacity = 0.55 * on; });
  return pts;
}
// lumpy clods for foreground framing near the lens
function clods(E, items, col = '#6a4a30') {
  const T3 = E.THREE, m = pbrMat(E, { color: col, roughness: 0.9 });
  items.forEach(([x, y, z, r]) => { const geo = new T3.IcosahedronGeometry(r, 2), p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const f = 0.75 + 0.5 * Math.abs(Math.sin(p.getX(k) * 31 + p.getY(k) * 17 + p.getZ(k) * 13)); p.setXYZ(k, p.getX(k) * f, p.getY(k) * f * 0.7, p.getZ(k) * f); } geo.computeVertexNormals();
    const c = new T3.Mesh(geo, m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; E.scene.add(c); });
}
// impact shake that needs the real shot length: pushed once E.shotSecs is known
function impactAt(E, spec, frac, o) { E.updaters.push(() => { if (!spec._imp && E.shotSecs) { spec._imp = true; spec.impacts.push({ at: frac * E.shotSecs, ...o }); } }); }

export const shots = {
  // ================= HOOK =================
  S01: (E) => { fieldWorld(E, 'sunrise', { crops: false });
    N.bombInGround(E, { pos: [0, 0, 0], lean: 0.3 });
    N.sprop(E, 'oak', { pos: [-6.5, 0, -7.5], s: 1.1, rotY: 0.8 }); N.sprop(E, 'oak', { pos: [7.5, 0, -12], s: 0.9, rotY: 2.0 });
    // FG: a fence post and a few corn stalks at the far right edge, never across the face
    N.sprop(E, 'fence', { pos: [4.2, 0, 3.6], rotY: 1.2 }); N.sprop(E, 'corn', { pos: [4.9, 0, 3.4], rotY: 0.6, s: 0.9 });
    clods(E, [[2.6, 0.1, 3.4, 0.14], [2.2, 0.08, 3.0, 0.1], [0.8, 0.1, 1.2, 0.18]]);
    const B = [0.1, 2.4, 0.2];
    E.char({ type: 'farmer', look: LOOK.farmer1, expr: 'tense', pose: 'down', h: 1.75, pos: [1.5, 0.1, 2.0], lookAt: [3.5, 1.6, 5], swap: [{ t: 0.3, lookAt: B }, { t: 0.42, expr: 'panic', pose: 'shield' }] });
    const fa = new E.THREE.Vector3(1.5, 1.62, 2.0), fb = new E.THREE.Vector3(0.9, 1.9, 1.2);
    return CINE({ kind: 'char', fstop: 5.6, focusOn: (t) => t < 0.45 ? fa : fb, hh: 0.008,
      cam: { from: [2.3, 1.62, 3.85], to: [4.0, 1.3, 6.4], look: [1.5, 1.58, 2.0], lookTo: [0.7, 1.95, 0.8], fov: lens(50) } }); },
  S02: (E) => { const p = bombInside(E);
    E.updaters.push((t, sec) => p.userData.setLever(0.42 + 0.03 * Math.sin(sec * 31) * sm((t - 0.55) * 4)));
    return CINE({ whipIn: 'right', fstop: 1.8, focusOn: [0.06, -0.03, 0.02], dofGain: 1.0,
      update: (t, E) => { const ang = -0.35 + 0.35 * sm(t), r = 0.95 - 0.35 * sm(t); E.camera.position.set(0.03 + Math.sin(ang) * r, 0.06 - 0.03 * t, Math.cos(ang) * r); E.camera.lookAt(0.02 + 0.03 * sm(t), -0.012 * sm(t), 0); },
      cam: { from: [0, 0.06, 0.9], look: [0, 0, 0], fov: lens(85) } }); },

  // ================= THE FLIGHT =================
  S03: (E) => { sky(E); const pl = plane(E); 
    E.updaters.push((t, sec) => { pl.rotation.x = 0.03 * Math.sin(sec * 0.9); pl.position.y = 0.4 * Math.sin(sec * 1.1); });
    return CINE({ whipIn: 'right', fstop: 2.8, focusOn: [18, 2, 0],
      cam: { from: [58, 12, 50], to: [44, 9, 58], look: [2, 0, 0], lookTo: [4, 0.5, 2], fov: lens(35) } }); },
  S04: (E) => { sky(E); const pl = plane(E); const T3 = E.THREE;
    // x-ray cutaway: the hull turns to ghosted metal so the two bombs read inside the belly
    const ghost = new T3.MeshPhysicalMaterial({ color: '#9fb4d0', metalness: 0.3, roughness: 0.35, transparent: true, opacity: 0.0, depthWrite: false, side: T3.DoubleSide });
    const solid = []; pl.userData.model.traverse(o => { if (o.isMesh && o.material !== ghost) solid.push([o, o.material]); });
    const bombs = [-3.2, 0.9].map(x => N.mk39(E, { pos: [x, -0.95, 0], rot: [0, 0, -Math.PI / 2] }));
    const bay = new T3.PointLight('#ffb070', 0, 9, 1.6); bay.position.set(-1.2, 0.4, 2.2); E.scene.add(bay);
    E.renderer.toneMappingExposure = 1.35;
    E.updaters.push((t) => { const u = sm((t - 0.18) * 2.5);
      solid.forEach(([o, m]) => { o.material = u > 0.02 ? ghost : m; }); ghost.opacity = 1 - 0.78 * u; bay.intensity = 14 * u;
      bombs.forEach((b, i) => { b.position.y = -0.95 + 0.04 * Math.sin(t * 9 + i); }); });
    return CINE({ whipOut: 'right', fstop: 2.8, focusOn: [-1.2, -1, 0], dofGain: 0.5,
      cam: { from: [-3.5, -2.0, 21], to: [-1.6, -1.3, 11.5], look: [-1.4, -1.0, 0], lookTo: [-1.2, -1.0, 0], fov: lens(35) } }); },
  S05: (E) => { room(E, { cabinets: [[-2.6, -2.5], [-2.05, -2.5], [2.65, -2.5]], lamp: [2.65, 1.35, -2.5] });
    N.sprop(E, 'chalkboard', { pos: [0, 0, -2.2] });
    const board = sheet3(E, { w: 2.22, h: 1.32, pos: [0, 1.55, -2.12], rough: 0.95, draw: (c, w, h, t) => {
      c.fillStyle = '#25302a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(230,230,220,0.04)'; c.beginPath(); c.ellipse((i * 137) % w, (i * 251) % h, 60 + (i * 37) % 120, 20 + (i * 13) % 40, i, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(240,236,224,0.9)'; c.lineCap = 'round';
      const mush = (x, y, s, u) => { if (u <= 0) return; c.lineWidth = 6 * Math.max(0.6, s); c.beginPath(); c.moveTo(x - 30 * s, y); c.lineTo(x - 22 * s, y - 120 * s * u); c.moveTo(x + 30 * s, y); c.lineTo(x + 22 * s, y - 120 * s * u); c.stroke();
        if (u > 0.6) { c.beginPath(); c.ellipse(x, y - 150 * s, 95 * s, Math.max(1, 55 * s * sm((u - 0.6) / 0.4)), 0, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x - 120 * s, y); c.lineTo(x + 120 * s, y); c.stroke(); };
      mush(160, 460, 0.45, 1); chalkText(c, 'HIROSHIMA', 70, 530, 30);
      mush(560, 500, 2.2, sm((t - 0.05) / 0.5)); chalkText(c, 'MK 39', 500, 545, 34, sm((t - 0.4) * 4));
      chalkText(c, '250x', 720, 200, 150, sm((t - 0.35) / 0.25));
      if (t > 0.6) { c.lineWidth = 9; c.beginPath(); c.moveTo(720, 225); c.lineTo(720 + 330 * sm((t - 0.6) / 0.2), 228); c.stroke(); } } });
    E.updaters.push((t) => board.userData.redraw(t));
    N.sprop(E, 'filecab', { pos: [-1.5, 0, -1.9] }); N.mk39(E, { s: 0.1, pos: [-1.5, 1.36, -1.9], rot: [0, 0.6, 0] });
    E.char({ type: 'officer', look: LOOK.officer, expr: 'back', pose: 'point', h: 1.8, pos: [0.7, 0, -0.7], swap: [{ t: 0.55, pose: 'tap' }] });
    E.renderer.toneMappingExposure = 1.7;
    return CINE({ whipIn: 'left', fstop: 2.4, focusOn: [0.5, 1.75, -2.1], hh: 0.01,
      cam: { from: [1.9, 2.05, 2.9], to: [1.6, 1.95, 2.15], look: [0.15, 1.5, -2.1], lookTo: [0.4, 1.6, -2.1], fov: lens(50) } }); },
  S06: (E) => { sky(E); const pl = plane(E); fuelSpray(E, pl.userData.model, [-11.5, 0.15, 17.5], { n: 700, size: 1.3 });
    const wk = new E.THREE.DirectionalLight('#ffd2a0', 2.6); wk.position.set(-40, -25, 30); E.scene.add(wk);
    E.updaters.push((t, sec) => { pl.position.y = 0.3 * Math.sin(sec * 1.1); });
    return CINE({ whipIn: 'right', fstop: 2.0, focusOn: [-8, 0, 12], hh: 0.006, dofGain: 0.25,
      cam: { from: [-72, 20, 52], to: [-62, 16, 46], look: [-8, 0, 12], lookTo: [-9, 0, 13], fov: lens(50) } }); },
  S07: (E) => { const T3 = E.THREE; E.light('night'); N.clearLights(E); E.scene.children[0].visible = false;
    E.scene.background = new T3.Color('#1a2444'); E.scene.fog = new T3.FogExp2('#1a2444', 0.04); E.camera.near = 0.05;
    const ck = N.sprop(E, 'cockpit', { pos: [0, -0.32, 0] });   // glare shield sits below the pilot's chin
    const cm = []; ck.traverse(o => { if (!o.isMesh) return; if (/gaugeface/.test(o.material.name)) { o.material.emissive = new T3.Color('#ffb060'); o.material.emissiveIntensity = 0.45; }
      if (/caution/.test(o.material.name)) { o.material = o.material.clone(); o.material.emissive = new T3.Color('#ff3020'); cm.push(o.material); } });
    const glow = new T3.PointLight('#ffb466', 4, 3, 1.5); glow.position.set(0, 1.0, 0.9); E.scene.add(glow);
    const moon = new T3.DirectionalLight('#a9bcff', 1.4); moon.position.set(-2, 4, -3); E.scene.add(moon);
    E.scene.add(new T3.HemisphereLight('#a8b8e8', '#3a2a20', 0.9));
    const warnL = new T3.PointLight('#ff3a1a', 0, 2.5, 1.6); warnL.position.set(0.6, 1.3, 0.6); E.scene.add(warnL);
    // side window on the right: the leaking wing outside lights the pilot's cheek orange
    const wingL = new T3.PointLight('#ff9a4a', 3, 6, 1.4); wingL.position.set(2.4, 1.6, 0.4); E.scene.add(wingL);
    const win = new T3.Mesh(new T3.PlaneGeometry(4, 2), new T3.MeshBasicMaterial({ color: '#33467a', fog: false })); win.position.set(0, 2.1, -1.2); E.scene.add(win);
    const sw = new T3.Mesh(new T3.PlaneGeometry(1.0, 0.7), new T3.MeshBasicMaterial({ color: '#ffb070', fog: false })); sw.position.set(2.05, 1.6, 0.4); sw.rotation.y = -Math.PI / 2; E.scene.add(sw);
    const wallM = pbrMat(E, { color: '#3a3f44', roughness: 0.6, metalness: 0.3 }); for (const x of [-1.3, 2.1]) { const wl = new T3.Mesh(new T3.BoxGeometry(0.08, 2.4, 3.6), wallM); wl.position.set(x, 1.2, 0.6); wl.receiveShadow = true; if (x < 0) E.scene.add(wl); }
    E.char({ type: 'airman', look: LOOK.pilot, expr: 'worried', pose: 'yoke', h: 1.75, pos: [-0.35, 0.0, 0.95], gaze: [0.6, 0], bob: 0.01, swap: [{ t: 0.4, expr: 'panic', gaze: [1, -0.1] }, { t: 0.75, expr: 'gritpanic' }] });
    E.updaters.push((t, sec) => { const on = Math.sin(sec * 9) > 0 ? 1 : 0.1; cm.forEach(m => m.emissiveIntensity = 3 * on); warnL.intensity = 2.2 * on; wingL.intensity = 3 + 1.5 * Math.sin(sec * 17) * Math.sin(sec * 5.3); });
    E.renderer.toneMappingExposure = 1.5;
    return CINE({ kind: 'char', fstop: 4.8, focusOn: [-0.35, 1.5, 0.95], hh: 0.016,
      cam: { from: [0.9, 1.55, 3.0], to: [0.7, 1.52, 2.55], look: [-0.3, 1.38, 0.95], lookTo: [-0.32, 1.42, 0.95], fov: lens(35) } }); },
  S08: (E) => { sky(E); const pl = plane(E), w = pl.userData.wingR;
    const TT = 0.34; E.explosion(-6, 0.5, 6, TT + 0.02, 0.9);
    E.updaters.push((t) => { const u = Math.max(0, t - TT), k = u * 3.4;
      w.position.set(-k * k * 6, -k * k * 2.2, k * 3.5); w.rotation.set(k * 1.4, -k * 0.3, -k * 0.5);
      pl.rotation.x = sm(u * 2) * 0.35; pl.rotation.z = -sm(u * 2) * 0.12; pl.position.y = -u * u * 18; });
    const spec = CINE({ fstop: 2.8, focusOn: [-6, 0, 10], impacts: [],
      cam: { from: [-52, 10, 56], to: [-60, 5, 62], look: [-6, 0, 8], lookTo: [-10, -3, 11], fov: lens(35) } });
    impactAt(E, spec, TT, { amp: 1.6, frames: 11, punch: 0.12 });
    return spec; },
  S09: (E) => { sky(E, { flow: 25 }); const pl = plane(E); pl.userData.setBay(0.75); pl.userData.wingR.visible = false; pl.position.set(10, 26, 0); pl.rotation.set(0.4, 0, -0.15);
    const bombs = [0, 1].map(i => N.mk39(E, { pos: [i * 3, 22, 0], rot: [0, 0, -Math.PI / 2] }));
    const crew = [0, 1, 2].map(i => { const c = E.char({ type: 'airman', look: LOOK['crew' + (i + 1)], expr: ['panic', 'gritpanic', 'panic'][i], pose: ['shield', 'raise', 'cower'][i], h: 1.8, pos: [0, 0, 0], shadow: false }); const ch = N.parachute(E, { r: 1.5 }); return [c, ch, i]; });
    E.updaters.push((t, sec) => {
      pl.position.set(10 + sec * 9, 26 + sec * 2, 0);
      bombs.forEach((b, i) => { const u = Math.max(0, sec - 0.35 - i * 0.45); b.position.set(6 + i * 3 + u * 3, 24.5 - 4.9 * u * u, 0); b.rotation.z = -Math.PI / 2 + sm(u * 0.8) * 1.2 + i * 0.2; b.rotation.x = u * 0.6; });
      crew.forEach(([c, ch, i]) => { const u = Math.max(0, sec - 0.1 - i * 0.25), x = -8 - i * 6, z = -6 + i * 4, y = 30 - 4.9 * Math.min(u, 0.8) ** 2 - Math.max(0, u - 0.8) * 4;
        c.position.set(x, y - 1.6, z); const op = sm((u - 0.4) * 3); ch.position.set(x, y + 1.3, z); ch.userData.setOpen(0.05 + 0.95 * op, sec); ch.visible = u > 0.3; }); });
    return CINE({ fstop: 2.8, focusOn: () => bombs[0].position, hh: 0.006,
      update: (t, E) => { const b = bombs[0].position; E.camera.position.set(b.x + 12 - t * 4, b.y + 6, 30 - t * 6); E.camera.lookAt(b.x - 3, b.y + 3.5, 0); },
      cam: { from: [18, 30, 40], look: [0, 24, 0], fov: lens(35) } }); },
  S10: (E) => { sky(E, { flow: 0 });
    const b = N.mk39(E, { pos: [0, 0, 0], rot: [Math.PI, 0, 0] }); const ch = N.parachute(E, { r: 4.2 });
    const back = new E.THREE.DirectionalLight('#c8d4ff', 3); back.position.set(-10, 40, -20); E.scene.add(back);
    E.updaters.push((t, sec) => { const o = sm((t - 0.18) / 0.32), pop = o + 0.08 * Math.sin(cl((t - 0.3) / 0.5) * Math.PI) * o;
      ch.userData.setOpen(0.04 + 0.96 * Math.min(1.06, pop), sec); ch.position.set(0, 0.6 + 5.4 * Math.min(1, o * 1.3), 0);
      const sw = Math.sin(sec * 1.6) * 0.06 * o; b.rotation.set(Math.PI + sw, 0, sw * 0.6); ch.rotation.set(sw * 0.4, sec * 0.1, sw * 0.3); });
    return CINE({ fstop: 2.0, focusOn: [0, 1.5, 0], hh: 0.006,
      cam: { from: [8, -10, 13], to: [6.5, -7, 10.5], look: [0, 1.5, 0], lookTo: [0, 3, 0], fov: lens(50) } }); },
  S11: (E) => { fieldWorld(E, 'night', { crops: false });
    N.sprop(E, 'oak', { pos: [-6.5, 0, -5.5], s: 1.0 }); N.sprop(E, 'oak', { pos: [-11, 0, -3], s: 0.8, rotY: 2 }); N.sprop(E, 'oak', { pos: [9, 0, -9] });
    clods(E, [[2.2, 0.12, 7.6, 0.16], [3.0, 0.1, 7.2, 0.12], [1.6, 0.1, 8.0, 0.1], [2.6, 0.14, 8.3, 0.2]]);
    const b = N.mk39(E, { pos: [0, 12, 0], rot: [Math.PI, 0, 0.3] }); const ch = N.parachute(E, { r: 4.2 });
    const LAND = 0.68;
    E.updaters.push((t, sec) => { const D = Math.max(0.01, E.shotSecs || 3.5), tl = LAND * D;
      const y = sec < tl ? 3.62 + (tl - sec) * 3.2 : 3.62 - 0.55 * sm((sec - tl) * 4);
      b.position.set(0, y, 0); b.rotation.z = 0.3 * (sec < tl ? 0.6 : 0.6 + 0.4 * sm((sec - tl) * 3));
      const col = sm((sec - tl) / 1.2); ch.userData.setOpen(1 - 0.55 * col, sec); ch.position.set(-col * 3.5, y + 5.6 - col * 4.5, -col * 3.2); ch.rotation.set(-col * 0.4, 0, col * 1.1); });
    const spec = CINE({ whipOut: 'left', fstop: 2.0, focusOn: [0, 1.5, 0], hh: 0.01, impacts: [],
      cam: { from: [4.6, 0.55, 9.6], to: [3.5, 0.42, 8.0], look: [0, 5, 0], lookTo: [0, 1.5, 0], fov: lens(35) } });
    let puffed = false; E.updaters.push(() => { if (!puffed && E.shotSecs) { puffed = true; mudPuff(E, [0, 0.05, 0], LAND * E.shotSecs, { n: 30, s: 0.9, up: 3, spread: 2.4 }); } });
    impactAt(E, spec, LAND, { amp: 0.7, frames: 9, punch: 0.05 });
    return spec; },

  // ================= THE FOUR SWITCHES =================
  S12: (E) => { deskWorld(E);
    const boxes = [0, 1, 2, 3].map(i => [170 + i * 190, 1000]);
    const sh = N.sheet(E, { pos: [0, 0.004, 0], draw: (c, w, h, t) => {
      c.fillStyle = '#1f3d6a'; c.font = 'bold 54px TechMono, monospace'; c.fillText('MK 39  -  ARMING', 90, 120);
      const bomb = [[[180, 330], [780, 330], [880, 420], [780, 510], [180, 510], [120, 470], [120, 370], [180, 330]], [[120, 380], [40, 320], [40, 520], [120, 460]]];
      const tip = N.drawStrokes(c, bomb, sm(t / 0.45), { lw: 14 });
      const lines = boxes.map(([x, y]) => [[x + 70, y], [x + 70, 560]]);
      const sq = boxes.map(([x, y]) => [[x, y], [x + 140, y], [x + 140, y + 140], [x, y + 140], [x, y]]);
      const tip2 = t > 0.45 ? N.drawStrokes(c, [...lines.flatMap((l, i) => [l, sq[i]])], sm((t - 0.45) / 0.45), { lw: 12, col: '#a01a1a' }) : null;
      c.fillStyle = '#a01a1a'; c.font = 'bold 90px Poppins, sans-serif'; boxes.forEach(([x, y], i) => { if (t > 0.5 + i * 0.1) c.fillText(String(i + 1), x + 42, y + 105); });
      const tp = tip2 || tip; if (tp && t < 0.93) N.pencilHand(c, tp[0], tp[1], 1.1); } });
    E.updaters.push((t) => sh.userData.redraw(t));
    E.char({ type: 'scientist', look: LOOK.scientist, expr: 'back', pose: 'hold', h: 1.75, pos: [-0.4, -0.78, 0.52], bob: 0.01 });
    return CINE({ whipIn: 'left', fstop: 2.4, focusOn: [0.05, 0, 0.05], hh: 0.01, dofGain: 0.8,
      cam: { from: [0.12, 1.25, 1.25], to: [0.08, 1.02, 0.95], look: [0.02, 0, 0.05], lookTo: [0.03, 0, 0.08], fov: lens(50) } }); },
  S13: (E) => { const p = bombInside(E, { lamps: [0, 0, 0, 0] });
    const AT = [0.2, 0.45, 0.7]; let tt = 0;
    E.updaters.push((t) => { tt = t; p.userData.resetLight(); AT.forEach((a, i) => p.userData.setLamp(i, sm((t - a) * 14))); });
    const lit = () => { let k = 0; AT.forEach((a, i) => { if (tt > a) k = i; }); return [-0.105 + k * 0.07, 0.045, 0.01]; };
    return CINE({ fstop: 1.8, focusOn: lit, dofGain: 1.0, hh: 0.004,
      cam: { from: [-0.16, 0.09, 0.62], to: [0.06, 0.08, 0.56], look: [-0.1, 0.04, 0], lookTo: [0.03, 0.035, 0], fov: lens(85) } }); },
  S14: (E) => { const p = bombInside(E, { lamps: [1, 1, 1, 0] });
    E.updaters.push((t, sec) => { p.userData.setLever(0.42 - 0.08 * Math.sin(cl((t - 0.35) / 0.3) * Math.PI) + 0.004 * Math.sin(sec * 37) * sm((t - 0.7) * 5)); });
    return CINE({ fstop: 1.8, focusOn: [0.06, -0.05, 0.01], dofGain: 1.0,
      cam: { from: [-0.08, 0.09, 0.75], to: [0.21, 0.04, 0.28], look: [0.0, 0.0, 0], lookTo: [0.055, -0.042, 0.02], fov: lens(85), fovTo: lens(100) } }); },
  S15: (E) => { fieldWorld(E, 'golden', { crops: false, fog: 0.0006, shadow: 120, exp: 0.95 }); E.town({ cx: 260, cz: -120, n: 80, spread: 160 }); E.town({ cx: -320, cz: 200, n: 60, spread: 140 });
    const T3 = E.THREE;
    // the cloud that never happened: layered billows (fire inside, lit smoke outside), a white flash, a dust shockwave racing over the fields
    const geo = new T3.SphereGeometry(1, 26, 18), gp = geo.attributes.position; for (let k = 0; k < gp.count; k++) { const x = gp.getX(k), y = gp.getY(k), z = gp.getZ(k), f = 1 + 0.12 * Math.sin(x * 5 + z * 4) + 0.08 * Math.sin(y * 9); gp.setXYZ(k, x * f, y * f, z * f); } geo.computeVertexNormals();
    const smokeM = new T3.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), fireM = new T3.MeshStandardMaterial({ color: '#ffb050', emissive: '#ff8a2a', emissiveIntensity: 2.4, roughness: 1 });
    const B = []; const add = (kind, n) => { for (let i = 0; i < n; i++) B.push({ kind, a: E.rnd() * 6.283, r: E.rnd(), h: E.rnd(), s: 0.6 + E.rnd() * 0.6, ph: E.rnd() * 6 }); };
    add('cap', 120); add('capfill', 40); add('stem', 60); add('skirt', 90);
    const sm1 = new T3.InstancedMesh(geo, smokeM, B.length), fi = new T3.InstancedMesh(geo, fireM, B.length); sm1.castShadow = true; E.scene.add(sm1); E.scene.add(fi);
    const col = new T3.Color(), M = new T3.Matrix4(), q = new T3.Quaternion(), v = new T3.Vector3(), sc = new T3.Vector3();
    const flash = new T3.Sprite(new T3.SpriteMaterial({ map: E.softDot(), color: '#fff6e0', transparent: true, depthWrite: false, blending: T3.AdditiveBlending, fog: false })); E.scene.add(flash);
    const fl = new T3.PointLight('#ff9a50', 0, 4000, 1.1); fl.position.set(0, 120, 0); E.scene.add(fl);
    E.updaters.push((t, sec) => { const u = sm((t - 0.1) / 0.75), age = Math.max(0, t - 0.1);
      const Hc = 20 + 240 * u, Rc = 18 + 95 * u, Rs = 10 + 26 * u, Rk = 20 + 330 * sm((t - 0.1) / 0.6);
      B.forEach((b, i) => { let x, y, z, S; const sw = Math.sin(sec * 0.8 + b.ph);
        if (b.kind === 'cap') { const ang = b.a + sec * 0.15, tor = b.h * 6.283 + sec * 0.6; const rr = Rc * (0.55 + 0.45 * Math.cos(tor)); x = Math.cos(ang) * rr; z = Math.sin(ang) * rr; y = Hc + Rc * 0.45 * Math.sin(tor); S = Rc * 0.32 * b.s; }
        else if (b.kind === 'capfill') { x = Math.cos(b.a) * Rc * 0.5 * b.r; z = Math.sin(b.a) * Rc * 0.5 * b.r; y = Hc + Rc * 0.25 * (b.h - 0.3); S = Rc * 0.4 * b.s; }
        else if (b.kind === 'stem') { const hh = b.h * Hc * 0.9; x = Math.cos(b.a) * Rs * 0.6 + sw * 2; z = Math.sin(b.a) * Rs * 0.6; y = hh; S = Rs * (0.7 + 0.3 * (1 - b.h)) * b.s; }
        else { const rr = Rk * (0.65 + 0.35 * b.r); x = Math.cos(b.a) * rr; z = Math.sin(b.a) * rr; y = 4 + b.h * 10 * u; S = (8 + 22 * u) * b.s; }
        v.set(x, y, z); sc.set(S, S * (b.kind === 'skirt' ? 0.45 : 0.85), S); q.setFromAxisAngle(new T3.Vector3(0, 1, 0), b.ph + sec * 0.2); M.compose(v, q, sc); sm1.setMatrixAt(i, M);
        const heat = b.kind === 'skirt' ? 0 : Math.max(0, 1 - age * 1.6 - (b.kind === 'cap' ? 0.2 * Math.cos(b.h * 6.283) : 0));
        sc.multiplyScalar(0.82 * Math.min(1, heat * 1.4)); M.compose(v, q, sc); fi.setMatrixAt(i, M);
        if (b.kind === 'skirt') col.set('#c9a982'); else col.setRGB(0.75 + 0.2 * b.h, 0.62 + 0.18 * b.h, 0.52 + 0.16 * b.h); sm1.setColorAt(i, col); });
      sm1.instanceMatrix.needsUpdate = fi.instanceMatrix.needsUpdate = true; if (sm1.instanceColor) sm1.instanceColor.needsUpdate = true;
      sm1.visible = fi.visible = t > 0.1; fireM.emissiveIntensity = 2.4 * Math.max(0.15, 1 - age * 1.2);
      const fk = Math.max(0, 1 - Math.abs(t - 0.13) / 0.08); flash.material.opacity = fk; flash.scale.setScalar(260 + 400 * fk); flash.position.set(0, 40, 0);
      fl.intensity = 2.0e4 * sm((t - 0.1) * 6) * (0.4 + 0.6 * Math.max(0, 1 - age)); });
    return CINE({ whipOut: 'right',
      cam: { from: [90, 50, 260], to: [230, 160, 640], look: [0, 60, 0], lookTo: [0, 170, 0], fov: lens(28), ease: 'out' } }); },
  S16: (E) => { sky(E, { flow: 0 });
    const b = N.mk39(E, { pos: [0, 0, 0], rot: [Math.PI, 0, 0.12] });
    const T3 = E.THREE, straps = [];
    for (let i = 0; i < 3; i++) { const g = new T3.PlaneGeometry(0.08, 1.6, 1, 12); g.translate(0, 0.8, 0); const m = new T3.Mesh(g, new T3.MeshStandardMaterial({ color: '#56603a', side: T3.DoubleSide, roughness: 0.8 })); m.position.set(Math.cos(i * 2.1) * 0.2, 0.05, Math.sin(i * 2.1) * 0.2); b.add(m); straps.push(m); }
    E.updaters.push((t, sec) => { b.rotation.x = Math.PI + 0.08 * Math.sin(sec * 2.3); b.rotation.y = sec * 0.4;
      straps.forEach((s, i) => { const p = s.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setZ(k, Math.sin(sec * 22 + y * 5 + i) * 0.12 * y); } p.needsUpdate = true; }); });
    return CINE({ whipIn: 'left', fstop: 2.0, focusOn: [0, -1.4, 0], hh: 0.01,
      cam: { from: [3.4, -5.8, 6.4], to: [2.6, -4.4, 5.0], look: [0, -1.5, 0], fov: lens(50) } }); },
  S17: (E) => { fieldWorld(E, 'night', { crops: false, mud: true });
    const HIT = 0.42, b = N.mk39(E, { pos: [0, 0, 0] }), T3 = E.THREE;
    N.sprop(E, 'corn', { pos: [6.6, 0, 9.4], s: 0.8, rotY: 1 }); N.sprop(E, 'corn', { pos: [7.4, 0, 8.6], s: 0.7, rotY: 2.2 });
    const crater = new T3.Mesh(new T3.CircleGeometry(2.2, 48), new T3.MeshPhysicalMaterial({ color: '#2a1d12', roughness: 0.25, clearcoat: 0.6 })); crater.rotation.x = -Math.PI / 2; crater.position.y = 0.12; crater.visible = false; E.scene.add(crater);
    const steel = pbrMat(E, { color: '#c6c9c6', metalness: 0.5, roughness: 0.4 }); steel.side = T3.DoubleSide;
    const frags = []; for (let i = 0; i < 9; i++) { const f = new T3.Mesh(new T3.CylinderGeometry(0.44, 0.44, 0.4 + E.rnd() * 0.5, 20, 1, true, 0, 0.8 + E.rnd()), steel); f.visible = false; f.castShadow = true; E.scene.add(f); frags.push([f, (E.rnd() - 0.5) * 9, 4 + E.rnd() * 6, (E.rnd() - 0.5) * 9]); }
    const fl = new T3.PointLight('#ffc070', 0, 60, 1.4); fl.position.set(0, 3, 2); E.scene.add(fl);
    E.updaters.push((t, sec) => { const D = E.shotSecs || 3.5, th = HIT * D, u = sec - th;
      if (u < 0) { const s = -u * 45; b.visible = true; b.position.set(-s * 0.55, s * 0.84, 0); b.rotation.set(0, 0, Math.atan2(0.55, 0.84) + Math.PI); }
      else { b.visible = false; crater.visible = true; }
      fl.intensity = u > 0 ? 400 * Math.exp(-u * 4) : 0;
      frags.forEach(([f, vx, vy, vz]) => { if (u < 0) { f.visible = false; return; } f.visible = true; const tt = Math.min(u, (2 * vy) / 9.8); f.position.set(vx * tt, Math.max(0.2, vy * u - 4.9 * u * u + 0.4), vz * tt); f.rotation.set(tt * vx, tt * 3, tt * vz); }); });
    const spec = CINE({ whipOut: 'left', fstop: 2.8, focusOn: [0, 1, 0], impacts: [],
      cam: { from: [9, 1.3, 11], to: [7.2, 1.9, 8.8], look: [-2, 3.5, 0], lookTo: [0, 1.2, 0], fov: lens(35) } });
    let puffed = false; E.updaters.push(() => { if (!puffed && E.shotSecs) { puffed = true; mudPuff(E, [0, 0.05, 0], HIT * E.shotSecs, { n: 70, s: 1.4, up: 9, spread: 5 }); } });
    impactAt(E, spec, HIT, { amp: 2.2, frames: 12, punch: 0.14 });
    return spec; },
  S18: (E) => { fieldWorld(E, 'grey', { crops: false, mud: true, hole: 7 }); const T3 = E.THREE;
    const d = N.digSite(E, { pos: [0, 0, 0], water: 0.3, crane: false });
    const cr = N.sprop(E, 'crane', { pos: [-4, 0, -16], rotY: 0.2 }); cr.updateMatrixWorld(true);
    const tip = new T3.Vector3(0, 16.3, 10.78).applyMatrix4(cr.matrixWorld);
    const cable = new T3.Mesh(new T3.CylinderGeometry(0.03, 0.03, 1, 6), new T3.MeshStandardMaterial({ color: '#222', roughness: 0.5 })); E.scene.add(cable);
    const bucket = N.pbrize(E, new T3.Mesh(new T3.CylinderGeometry(0.9, 0.7, 1.1, 20), new T3.MeshStandardMaterial({ color: '#5a5a52', metalness: 0.7, roughness: 0.45 }))); E.scene.add(bucket);
    N.sprop(E, 'armytruck', { pos: [14, 0, -8], rotY: -0.9 }); N.sprop(E, 'armytruck', { pos: [19, 0, -1], rotY: -1.3 });
    // site notice board with the calendar: the days crossed out as the weeks pass
    const nbd = N.sprop(E, "chalkboard", { pos: [7.5, 0, 9.5], rotY: -0.5, s: 0.62 }); nbd.updateMatrixWorld(true);
    const cal = sheet3(E, { w: 0.95, h: 0.7, draw: (c, w, h, t) => { paperBG(c, w, h, '#f2ead6');
      c.fillStyle = '#a01a1a'; c.fillRect(0, 0, w, 120); c.fillStyle = '#fff'; c.font = 'bold 78px Poppins, sans-serif'; c.fillText('FEBRUARY 1961', 40, 88);
      const cw = w / 7, ch = (h - 140) / 4; c.strokeStyle = '#5a4a3a'; c.lineWidth = 2; c.font = 'bold 40px Poppins, sans-serif'; c.fillStyle = '#2a2a2a';
      const crossed = Math.floor(4 + 24 * sm(t / 0.85));
      for (let i = 0; i < 28; i++) { const x = (i % 7) * cw, y = 140 + Math.floor(i / 7) * ch; c.strokeRect(x + 4, y + 4, cw - 8, ch - 8); c.fillText(String(i + 1), x + 14, y + 50);
        if (i < crossed) { c.strokeStyle = '#b01818'; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 14, y + 14); c.lineTo(x + cw - 14, y + ch - 14); c.moveTo(x + cw - 14, y + 14); c.lineTo(x + 14, y + ch - 14); c.stroke(); c.strokeStyle = '#5a4a3a'; c.lineWidth = 2; } } } });
    cal.position.copy(new T3.Vector3(0, 1.55, 0.09).applyMatrix4(nbd.matrixWorld)); cal.rotation.y = -0.5;
    E.updaters.push((t) => cal.userData.redraw(t));
    const CREW = [['work', 'tense', 'shovel', 1.78], ['point', 'stern', null, 1.88], ['clipboard', 'deadpan', 'clipboard', 1.7], ['work', 'gritpanic', 'shovel', 1.82], ['scratch', 'tense', null, 1.66], ['shovel', 'worried', 'shovel', 1.75]];
    CREW.forEach(([pose, expr, prop, h], i) => { const a = i / CREW.length * 6.28 + 0.9, r = 8.9; E.char({ type: 'soldier', look: LOOK['sold' + (i + 1)], expr, pose, prop, h, pos: [Math.cos(a) * r, 0.1, Math.sin(a) * r], lookAt: [0, -1, 0], bob: pose === 'work' ? 0.05 : 0.01 }); });
    E.char({ type: 'officer', look: LOOK.officer, expr: 'stern', pose: 'point', h: 1.84, pos: [5.6, 0.1, 9.6], talk: true, lookAt: [0, -1, 0] });
    // sandbag ring, timber shoring down the pit wall, two floodlights on poles
    const bagG = new T3.SphereGeometry(1, 14, 10), bagM = pbrMat(E, { color: '#9a8a62', roughness: 0.95 }), nb = 90, bags = new T3.InstancedMesh(bagG, bagM, nb * 2), Mx = new T3.Matrix4(), qq = new T3.Quaternion();
    for (let i = 0; i < nb * 2; i++) { const a = (i % nb) / nb * 6.283 + (i >= nb ? 0.035 : 0), rr = 7.7; qq.setFromAxisAngle(new T3.Vector3(0, 1, 0), -a); Mx.compose(new T3.Vector3(Math.cos(a) * rr, 0.25 + (i >= nb ? 0.26 : 0), Math.sin(a) * rr), qq, new T3.Vector3(0.18, 0.15, 0.34)); bags.setMatrixAt(i, Mx); }
    bags.castShadow = bags.receiveShadow = true; E.scene.add(bags);
    const shoreM = pbrMat(E, { color: '#7a5a38', roughness: 0.85 });
    for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283, pl = new T3.Mesh(new T3.BoxGeometry(0.28, 3.4, 0.08), shoreM); pl.position.set(Math.cos(a) * 6.75, -1.4, Math.sin(a) * 6.75); pl.rotation.y = -a + Math.PI / 2; pl.castShadow = pl.receiveShadow = true; E.scene.add(pl); }
    for (const [x, z] of [[-8.5, 5], [7.5, -6]]) { const pole = new T3.Mesh(new T3.CylinderGeometry(0.08, 0.1, 6, 10), pbrMat(E, { color: '#4a4a46', metalness: 0.8, roughness: 0.4 })); pole.position.set(x, 3, z); E.scene.add(pole);
      const head = new T3.Mesh(new T3.BoxGeometry(0.6, 0.4, 0.3), new T3.MeshStandardMaterial({ color: '#fff2c8', emissive: '#fff0c0', emissiveIntensity: 2 })); head.position.set(x, 6, z); head.lookAt(0, -1, 0); E.scene.add(head);
      const sp = new T3.SpotLight('#fff0cc', 90, 30, 0.6, 0.5, 1.2); sp.position.set(x, 6, z); sp.target.position.set(0, -2, 0); E.scene.add(sp); E.scene.add(sp.target); }
    E.updaters.push((t, sec) => { d.userData.water.position.y = -6 + (0.3 + 0.35 * sm(t)) * 5; const u = 0.5 + 0.5 * Math.sin(sec * 1.6), by = tip.y - 5 - 8 * u;
      bucket.position.set(tip.x, by, tip.z); cable.position.set(tip.x, (tip.y + by) / 2 + 0.5, tip.z); cable.scale.y = tip.y - by - 0.5; });
    const pit = new T3.Vector3(0, -1, 0);
    return CINE({ whipIn: 'right', fstop: 2.4, focusOn: (t) => t < 0.45 ? cal.position : pit, hh: 0.008,
      cam: { from: [11.5, 4.2, 15.5], to: [10.5, 6.5, 17.5], look: [7.2, 1.0, 9.6], lookTo: [0, -1.2, 0], fov: lens(35) } }); },
  S19: (E) => { fieldWorld(E, 'grey', { crops: false, mud: true }); const T3 = E.THREE;
    // recovered pieces laid out on timber pallets in the mud; one soldier checks the list against what is there
    const wood = pbrMat(E, { color: '#8a6a44', roughness: 0.85 });
    for (let i = 0; i < 9; i++) { const pl = new T3.Mesh(new T3.BoxGeometry(4.2, 0.07, 0.32), wood); pl.position.set(-1.2, 0.16, -1.3 + i * 0.36); pl.rotation.y = (E.rnd() - 0.5) * 0.03; pl.castShadow = pl.receiveShadow = true; E.scene.add(pl); }
    for (const z of [-1.2, 1.5]) { const rl = new T3.Mesh(new T3.BoxGeometry(4.2, 0.12, 0.12), wood); rl.position.set(-1.2, 0.08, z); E.scene.add(rl); }
    const steel = pbrMat(E, { color: '#bfc2bf', metalness: 0.6, roughness: 0.4 }); steel.side = T3.DoubleSide;
    [[-2.6, 0.6, 1.3, 0.9], [-1.4, -0.7, 1.0, 1.2], [-0.2, 0.75, 0.8, 0.7], [0.4, -0.5, 0.6, 1.6]].forEach(([x, z, len, arc]) => { const m = new T3.Mesh(new T3.CylinderGeometry(0.44, 0.44, len, 28, 1, true, 0, arc), steel); m.rotation.set(0, E.rnd(), Math.PI / 2); m.position.set(x, 0.42, z); m.castShadow = true; E.scene.add(m); });
    const tail = N.mk39(E, { pos: [-1.9, 0.72, 0.1], rot: [0, 0.3, Math.PI / 2], s: 0.55 }); tail.traverse(o => { if (o.isMesh && !/fin|band|nosering|chute/.test(o.name)) o.visible = false; });
    const TL = [-1.8, 0.8, 0.1];
    E.char({ type: 'soldier', look: LOOK.sold3, expr: 'tense', pose: 'clipboard', prop: 'clipboard', h: 1.8, pos: [1.35, 0.1, 1.3], lookAt: TL, bob: 0.01, swap: [{ t: 0.5, expr: 'deadpan', pose: 'scratch', prop: null, gaze: [0, 0] }] });
    E.char({ type: 'officer', look: LOOK.officer, expr: 'worried', pose: 'hold', h: 1.85, pos: [-3.6, 0.1, -2.4], lookAt: TL, swap: [{ t: 0.55, expr: 'gulp' }] });
    const fa = new T3.Vector3(1.35, 1.55, 1.3);
    return CINE({ kind: 'char', fstop: 5.6, focusOn: fa, hh: 0.01,
      cam: { from: [3.4, 1.8, 5.6], to: [3.0, 1.65, 4.7], look: [0.2, 1.05, 0.5], lookTo: [0.5, 1.15, 0.7], fov: lens(40) } }); },
  S20: (E) => { fieldWorld(E, 'noon', { crops: false, buildings: false, fog: 0.0012 }); const T3 = E.THREE;
    // the ground cut open in front of us: a slab of strata from the surface down to 70 m, a survey pole driven down beside it
    N.earthSlice(E, { w: 60, depth: 70, d: 26, pos: [0, 0.2, 0] });
    N.sprop(E, 'surveypole', { pos: [-4, 0.2, 13.15] });
    // depth marks are timber boards nailed into the cut face beside the pole; 55 m is a board on a stake driven in next to the core
    const board = (c, w, h, txt, sz) => { c.fillStyle = '#7a5a38'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(40,25,10,${0.1 + (i % 5) * 0.04})`; c.lineWidth = 2; c.beginPath(); const y = (i * 37) % h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 6, w * 0.7, y - 6, w, y + 3); c.stroke(); }
      c.fillStyle = '#3a2a1a'; for (const [x, y] of [[30, 30], [w - 30, 30], [30, h - 30], [w - 30, h - 30]]) { c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); }
      c.fillStyle = '#f4efe2'; c.font = `bold ${sz}px Poppins, sans-serif`; c.fillText(txt, (w - c.measureText(txt).width) / 2, h / 2 + sz * 0.36); };
    for (let m = 10; m <= 50; m += 10) sheet3(E, { w: 1.3, h: 0.6, res: 1024, pos: [-2.9, -m + 0.2, 13.17], draw: (c, w, h) => board(c, w, h, m + ' M', 260) });
    const stake = new T3.Mesh(new T3.BoxGeometry(0.16, 3.2, 0.16), pbrMat(E, { color: '#6a4a2a', roughness: 0.9 })); stake.position.set(-1.0, -56.4, 13.12); E.scene.add(stake);
    sheet3(E, { w: 2.6, h: 1.3, res: 2048, pos: [-1.0, -54.6, 13.22], draw: (c, w, h) => board(c, w, h, '55 M', 560) });
    const core = N.buriedCore(E, { pos: [4, -55, 13.3], s: 1.6 });
    const cg = new T3.PointLight('#ffb050', 40, 30, 1.4); cg.position.set(4, -54, 16); E.scene.add(cg);
    N.sprop(E, 'corn', { pos: [6, 0.2, 13.0], s: 0.7 }); N.sprop(E, 'corn', { pos: [-8, 0.2, 13.0], s: 0.8, rotY: 2 });
    E.updaters.push((t, sec) => { if (core.children[2]) core.children[2].material.opacity = 0.5 + 0.3 * Math.sin(sec * 4); cg.intensity = 30 + 10 * Math.sin(sec * 4); });
    const fv = new T3.Vector3();
    return CINE({ fstop: 2.8, focusOn: (t) => fv.set(0, -55 * sm(t / 0.85), 13), dofGain: 0.6,
      cam: { from: [1, 3, 44], to: [2, -50, 36], look: [0, -2, 13], lookTo: [1.5, -54, 13], fov: lens(35) } }); },

  // ================= THE FIELD TODAY =================
  S21: (E) => { deskWorld(E); const T3 = E.THREE;
    const CX = 600, CY = 470, R = 250, HPX = 1024 * 0.86 / 0.62;
    const map = N.sheet(E, { pos: [0, 0.004, 0], draw: (c, w, h, t) => {
      c.fillStyle = '#e9dcbc'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(90,70,40,0.5)'; c.lineWidth = 3; [[40, 60, 520, 520], [560, 60, 440, 820], [40, 580, 520, 300], [40, 880, 960, 240]].forEach(r => c.strokeRect(...r));
      c.strokeStyle = '#4a7ab0'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 1180); c.bezierCurveTo(300, 1100, 600, 1240, 1024, 1130); c.stroke();
      c.strokeStyle = '#8a6a48'; c.lineWidth = 16; c.beginPath(); c.moveTo(0, 30); c.lineTo(1024, 30); c.stroke();
      c.fillStyle = '#3a2a1a'; c.font = 'bold 44px TechMono, monospace'; c.fillText('PLAT  -  WAYNE COUNTY  N.C.', 60, 1330); c.font = '30px TechMono, monospace'; c.fillText('TRACT 1961-B', 600, 120);
      for (let i = 0; i < 14; i++) { c.strokeStyle = 'rgba(90,70,40,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 120 + i * 30); c.lineTo(540, 120 + i * 30); c.stroke(); }
      const u = sm((t - 0.15) / 0.6); c.strokeStyle = '#a01a1a'; c.lineWidth = 9; c.beginPath(); c.arc(CX, CY, R, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); c.stroke();
      if (u > 0.98) { c.fillStyle = 'rgba(160,26,26,0.12)'; c.beginPath(); c.arc(CX, CY, R, 0, 7); c.fill(); }
      c.fillStyle = '#a01a1a'; c.beginPath(); c.arc(CX, CY, 9, 0, 7); c.fill(); } });
    E.updaters.push((t) => map.userData.redraw(t));
    // the compass stands on the centre point (leg A) and its pencil leg (B) traces the circle
    const px = (x) => (x / 1024 - 0.5) * 0.62, pz = (y) => (y / HPX - 0.5) * 0.86;
    const S = (R / 1024 * 0.62) / 0.091;
    const pivot = new T3.Group(); pivot.position.set(px(CX), 0.004, pz(CY)); E.scene.add(pivot);
    N.sprop(E, 'compass', { pos: [0.045 * S, 0, 0], s: S, parent: pivot });
    E.updaters.push((t) => { const u = sm((t - 0.15) / 0.6); pivot.rotation.y = Math.PI / 2 - u * Math.PI * 2; });
    E.char({ type: 'official', look: LOOK.official, expr: 'back', pose: 'hold', h: 1.8, pos: [-0.35, -0.78, 0.72], bob: 0.01 });
    return CINE({ whipIn: 'left', fstop: 2.4, focusOn: [px(CX), 0, pz(CY)], hh: 0.01, dofGain: 0.8,
      cam: { from: [0.2, 1.15, 1.15], to: [0.16, 0.95, 0.85], look: [px(CX) - 0.03, 0, pz(CY)], fov: lens(50) } }); },
  S22: (E) => { fieldWorld(E, 'golden', { crops: false }); const T3 = E.THREE;
    N.sprop(E, 'fence', { pos: [2.7, 0, 3.3], rotY: 1.4 });
    const deed = sheet3(E, { w: 0.46, h: 0.6, res: 2048, draw: (c, w, h) => { paperBG(c, w, h, '#f3ead2'); const k = w / 768; c.save(); c.scale(k, k);
      c.fillStyle = '#2a2a2a'; c.font = 'bold 38px TechMono, monospace'; c.fillText('U.S. GOVERNMENT', 150, 70); c.fillText('EASEMENT DEED', 175, 118);
      c.fillStyle = '#a01a1a'; c.font = 'bold 86px Poppins, sans-serif'; ['NO', 'EXCAVATION', 'WITHOUT', 'PERMISSION'].forEach((s, i) => c.fillText(s, (768 - c.measureText(s).width) / 2, 290 + i * 118));
      c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(80, 900); c.lineTo(400, 900); c.stroke(); c.font = 'italic 34px serif'; c.fillStyle = '#2a2a2a'; c.fillText('Signed', 80, 950);
      c.strokeStyle = '#a01a1a'; c.lineWidth = 6; c.beginPath(); c.arc(590, 900, 70, 0, 7); c.stroke(); c.font = 'bold 22px TechMono, monospace'; c.fillStyle = '#a01a1a'; c.fillText('SEAL', 560, 908); c.restore(); } });
    const dp = () => deed.position.toArray();
    E.char({ type: 'farmer', look: LOOK.farmer2, expr: 'calm', pose: 'shovel', prop: 'shovel', h: 1.72, pos: [-0.6, 0.1, 0], lookAt: [0.6, 1.5, 0.3], swap: [{ t: 0.3, expr: 'tense', lookAt: dp }, { t: 0.62, expr: 'gulp' }] });
    const o = E.char({ type: 'official', look: LOOK.official, expr: 'stern', pose: 'presentdoc', h: 1.84, pos: [0.62, 0.1, 0.3], flip: true, lookAt: [-0.6, 1.5, 0], talk: [0.3, 0.6], swap: [{ t: 0.32, pose: 'thrust' }, { t: 0.62, pose: 'tap' }] });
    const v = new T3.Vector3();
    E.updaters.push((t, sec) => { o.userData.hand.getWorldPosition(v); deed.position.set(v.x - 0.2, v.y + 0.12, v.z + 0.12); deed.rotation.set(0, Math.atan2(E.camera.position.x - deed.position.x, E.camera.position.z - deed.position.z), 0.04 * Math.sin(sec * 2)); });
    return CINE({ kind: 'char', whipOut: 'right', fstop: 5.6, focusOn: () => deed.position, hh: 0.012,
      cam: { from: [0.4, 1.5, 5.6], to: [0.25, 1.45, 4.6], look: [0.05, 1.3, 0], lookTo: [0.05, 1.35, 0], fov: lens(50) } }); },
  S23: (E) => { fieldWorld(E, 'noon', { crops: true, shadow: 70 });
    const tr = N.sprop(E, 'tractor', { pos: [0, 0.1, 30], rotY: Math.PI });
    E.updaters.push((t, sec) => { tr.position.z = 30 - sec * 5.5; });
    const spec = CINE({ whipIn: 'right', fstop: 2.8, focusOn: () => tr.position, hh: 0.006, dofGain: 1.3,
      update: (t, E) => { const p = tr.position; E.camera.position.set(p.x + 12 - 4 * t, 9 + 2 * t, p.z + 16 - 2 * t); E.camera.lookAt(p.x, 1.2, p.z - 2); },
      cam: { from: [12, 9, 40], look: [0, 0, 30], fov: lens(24) } });
    return spec; },
  S24: (E) => { deskWorld(E);
    N.sprop(E, 'typewriter', { pos: [0, 0, 0] });
    const pg = sheet3(E, { w: 0.215, h: 0.28, res: 768, pos: [0, 0.29, -0.1], rot: [-0.25, 0, 0], draw: (c, w, h, t) => { paperBG(c, w, h, '#f6f0e0'); N.typed(c, REPORT, sm(t / 0.9), { x: 40, y: 120, size: 34, lh: 70 }); } });
    E.updaters.push((t) => pg.userData.redraw(t));
    E.char({ type: 'woman', look: LOOK.typist, expr: 'back', pose: 'hold', h: 1.65, pos: [-0.25, -0.78, 0.55], bob: 0.01 });
    return CINE({ fstop: 2.0, focusOn: [0, 0.2, -0.08], hh: 0.01, dofGain: 0.9,
      cam: { from: [0.08, 0.62, 0.95], to: [0.05, 0.5, 0.72], look: [0, 0.18, -0.05], lookTo: [0, 0.22, -0.08], fov: lens(50) } }); },
  S25: (E) => { deskWorld(E);
    const HIT = 0.62, SZ = 0.285;     // stamp lands on the sheet 0.285 m down from its centre
    const sh = N.sheet(E, { pos: [0, 0.004, 0], draw: (c, w, h, t) => { N.typed(c, REPORT, 1, { x: 50, y: 220, size: 58, lh: 120 }); c.fillStyle = '#1d1d1d'; c.fillRect(70, 245, w - 140, 6);
      if (t >= HIT) { c.save(); c.translate(w / 2, 1180); c.rotate(-0.12); c.globalAlpha = 0.88; c.strokeStyle = '#b01818'; c.lineWidth = 10; c.strokeRect(-150, -48, 300, 96); c.fillStyle = '#b01818'; c.font = 'bold 74px Poppins, sans-serif'; c.fillText('SECRET', -134, 26);
        for (let i = 0; i < 160; i++) c.clearRect(-150 + (i * 97) % 300, -48 + (i * 61) % 96, 3, 3); c.restore(); } } });
    E.updaters.push((t) => sh.userData.redraw(t));
    const st = N.sprop(E, 'stamp', { pos: [0, 0.3, SZ], s: 2.0, rotY: -0.12 });
    E.updaters.push((t) => { const xin = 0.5 * (1 - sm((t - 0.25) / 0.2)); const y = t < HIT ? 0.16 * (1 - sm((t - 0.47) / (HIT - 0.47)) ** 2) : 0.16 * sm((t - HIT - 0.08) / 0.3); st.position.set(xin + (t > HIT ? 0.4 * sm((t - HIT - 0.15) / 0.3) : 0), 0.004 + y, SZ); });
    const spec = CINE({ fstop: 2.0, focusOn: [0, 0, SZ - 0.1], dofGain: 0.8, impacts: [],
      cam: { from: [0.0, 1.2, 0.75], to: [0.0, 0.98, 0.62], look: [0, 0, 0.12], lookTo: [0, 0, 0.18], fov: lens(50) } });
    impactAt(E, spec, HIT, { amp: 0.6, frames: 4, punch: 0.04 });
    return spec; },
  S26: (E) => { const p = bombInside(E, { lamps: [1, 1, 1, 0] });
    E.updaters.push((t, sec) => { const u = sm((t - 0.15) / 0.75); p.userData.setLever(0.42 - 0.34 * u + 0.008 * Math.sin(sec * 40) * u); p.userData.resetLight(); [1, 1, 1].forEach((v, i) => p.userData.setLamp(i, v)); p.userData.setLamp(3, 0.28 * u * (Math.sin(sec * 23) > 0 ? 1 : 0.25)); });
    return CINE({ fstop: 1.8, focusOn: [0.06, -0.045, 0.02], dofGain: 1.0,
      cams: [{ until: 0.48, from: [-0.1, 0.06, 0.7], to: [-0.02, 0.04, 0.55], look: [-0.02, 0, 0], lookTo: [0.0, -0.01, 0], fov: lens(85) },
             { from: [0.24, 0.03, 0.3], to: [0.18, 0.0, 0.2], look: [0.05, -0.04, 0.02], lookTo: [0.058, -0.044, 0.02], fov: lens(100), fovTo: lens(100) * 0.88 }] }); },
};
