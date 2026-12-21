// Cold-war / "broken arrow" kit (Goldsboro 1961 video): Sculta-built B-52, Mark 39 bomb and arming panel
// (engine/models/*.glb from ../models/*_gen.py), North Carolina farmland, night sky, parachute, glowing
// "hologram" outlines, paper schematic being drawn, ground cross-section, dig site, tractor, typed report.
// Every builder takes the Engine (E). Units are metres; characters use h ~ 1.8.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let seed = 1961; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ease = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

function tex(E, key, w, h, draw, rep = [1, 1]) {
  const t = E.canvasTex(key, w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
const P = (E, o) => new THREE.MeshPhysicalMaterial({ envMapIntensity: 1.4, ...o });

// ---------- textures ----------
const TX = {
  soil: (E) => tex(E, 'nk_soil', 1024, 1024, (c, w, h) => {
    c.fillStyle = '#6b4a30'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { const g = c.createLinearGradient(0, y, 0, y + 32); g.addColorStop(0, '#5a3c25'); g.addColorStop(0.45, '#8a6440'); g.addColorStop(0.55, '#94704a'); g.addColorStop(1, '#4a3120'); c.fillStyle = g; c.fillRect(0, y, w, 32); }
    for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '30,18,8' : '190,150,100'},${rnd() * 0.25})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2); }
  }),
  grass: (E) => tex(E, 'nk_grass', 1024, 1024, (c, w, h) => {
    c.fillStyle = '#5d8a3a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const g = c.createRadialGradient(rnd() * w, rnd() * h, 0, rnd() * w, rnd() * h, 60 + rnd() * 160); g.addColorStop(0, `rgba(${rnd() < 0.5 ? '120,160,60' : '60,95,35'},0.5)`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 40000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '40,70,20' : '160,200,90'},${rnd() * 0.35})`; c.fillRect(rnd() * w, rnd() * h, 1, 3 + rnd() * 4); }
  }),
  mud: (E) => tex(E, 'nk_mud', 512, 512, (c, w, h) => {
    c.fillStyle = '#7a5a3e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const g = c.createRadialGradient(rnd() * w, rnd() * h, 0, rnd() * w, rnd() * h, 10 + rnd() * 50); g.addColorStop(0, `rgba(${rnd() < 0.5 ? '45,30,18' : '140,105,72'},0.25)`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,240,220,${rnd() * 0.12})`; c.fillRect(rnd() * w, rnd() * h, 2, 1); }
  }),
  strata: (E) => tex(E, 'nk_strata', 512, 2048, (c, w, h) => {
    const bands = [['#4a6b2c', 0.012], ['#5b3d26', 0.05], ['#7a5636', 0.1], ['#a07a4e', 0.12], ['#8a6a48', 0.1], ['#b5976a', 0.16], ['#6e6152', 0.14], ['#9d8f7a', 0.12], ['#7d7466', 0.198]];
    let y = 0; for (const [col, f] of bands) { const hh = f * h; c.fillStyle = col; c.fillRect(0, y, w, hh + 2);
      for (let i = 0; i < 900 * f * 10; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${rnd() * 0.18})`; c.beginPath(); c.ellipse(rnd() * w, y + rnd() * hh, 2 + rnd() * 9, 1 + rnd() * 5, 0, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, y, w, 3); y += hh; }
    for (let i = 0; i < 70; i++) { const x = rnd() * w, yy = 0.2 * h + rnd() * 0.75 * h, r = 4 + rnd() * 16; c.fillStyle = `rgba(${150 + rnd() * 60},${140 + rnd() * 50},${120 + rnd() * 40},0.9)`; c.beginPath(); c.ellipse(x, yy, r, r * 0.7, rnd(), 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; c.stroke(); }
  }),
  bark: (E) => tex(E, 'nk_bark', 128, 256, (c, w, h) => { c.fillStyle = '#5a4130'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '30,20,12' : '120,95,70'},0.5)`; c.fillRect(rnd() * w, 0, 2 + rnd() * 4, h); } }),
  wood: (E) => tex(E, 'nk_wood', 512, 512, (c, w, h) => {
    c.fillStyle = '#8a3b24'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { c.fillStyle = `rgb(${130 + rnd() * 30},${48 + rnd() * 16},${30 + rnd() * 10})`; c.fillRect(x, 0, 30, h); c.fillStyle = 'rgba(40,10,5,0.6)'; c.fillRect(x + 30, 0, 2, h); }
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '40,10,5' : '220,160,140'},${rnd() * 0.15})`; c.fillRect(rnd() * w, rnd() * h, 1, 6 + rnd() * 12); }
  }),
  clap: (E) => tex(E, 'nk_clap', 512, 512, (c, w, h) => {
    c.fillStyle = '#f1ece0'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 24) { c.fillStyle = 'rgba(90,80,60,0.35)'; c.fillRect(0, y + 20, w, 4); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(0, y, w, 3); }
    for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(120,110,90,${rnd() * 0.12})`; c.fillRect(rnd() * w, rnd() * h, 2, 1); }
  }),
  paper: (E) => tex(E, 'nk_paper', 512, 512, (c, w, h) => {
    c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const g = c.createRadialGradient(rnd() * w, rnd() * h, 0, rnd() * w, rnd() * h, 40 + rnd() * 120); g.addColorStop(0, `rgba(${rnd() < 0.5 ? '200,170,120' : '255,250,235'},0.25)`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 8000; i++) { c.fillStyle = `rgba(120,100,70,${rnd() * 0.08})`; c.fillRect(rnd() * w, rnd() * h, 1, 1); }
  }),
  desk: (E) => tex(E, 'nk_desk', 1024, 512, (c, w, h) => {
    c.fillStyle = '#7a3e1e'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(${rnd() < 0.5 ? '60,25,8' : '170,90,45'},${0.15 + 0.15 * Math.sin(y * 0.09 + Math.sin(y * 0.013) * 6)})`; c.fillRect(0, y, w, 2); }
    for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(50,20,6,0.35)'; c.lineWidth = 1 + rnd() * 2; c.beginPath(); const y = rnd() * h; c.moveTo(0, y); for (let x = 0; x < w; x += 40) c.lineTo(x, y + Math.sin(x * 0.01 + i) * 8); c.stroke(); }
  }),
};

// ---------- sky ----------
export function nightSky(E, { moon = [-0.5, 0.35, -0.8], clouds = true } = {}) {
  E.light('night');
  E.renderer.toneMappingExposure = 1.25;
  const m = new THREE.Mesh(new THREE.SphereGeometry(18, 32, 16), new THREE.MeshBasicMaterial({ color: '#fff6dc', fog: false }));
  const d = new THREE.Vector3(...moon).normalize(); m.position.copy(d.clone().multiplyScalar(900)); E.scene.add(m);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.softDot(), color: '#bcd0ff', transparent: true, opacity: 0.55, depthWrite: false, fog: false })); glow.scale.set(260, 260, 1); glow.position.copy(m.position); E.scene.add(glow);
  const ml = new THREE.DirectionalLight('#b8c8ff', 1.4); ml.position.copy(d.clone().multiplyScalar(300)); E.scene.add(ml);
  if (clouds) moonClouds(E);
  return m;
}
function cloudTex(E) { return E.canvasTex('nk_cloud', 256, 256, (c, w, h) => {
  for (let i = 0; i < 22; i++) { const x = w * (0.2 + rnd() * 0.6), y = h * (0.35 + rnd() * 0.3), r = 30 + rnd() * 60; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } }); }
export function moonClouds(E, { y = -40, n = 40, spread = 900, col = '#7e8fb8', op = 0.55 } = {}) {
  const t = cloudTex(E), g = new THREE.Group();
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: col, transparent: true, opacity: op * (0.6 + rnd() * 0.4), depthWrite: false }));
    const k = 80 + rnd() * 160; s.scale.set(k * 1.8, k, 1); s.position.set((rnd() - 0.5) * spread, y + (rnd() - 0.5) * 20, (rnd() - 0.5) * spread); g.add(s); }
  E.scene.add(g); return g;
}
// town lights scattered far below (night flight)
export function groundLights(E, { y = -900, n = 2600, spread = 3000 } = {}) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const cl = rnd() < 0.7; const cx = cl ? (Math.floor(rnd() * 9) - 4) * 320 : 0, cz = cl ? (Math.floor(rnd() * 9) - 4) * 320 : 0;
    pos[i * 3] = cx + (rnd() - 0.5) * (cl ? 160 : spread); pos[i * 3 + 1] = y; pos[i * 3 + 2] = cz + (rnd() - 0.5) * (cl ? 160 : spread);
    const w = rnd(); col[i * 3] = 1; col[i * 3 + 1] = 0.75 + w * 0.2; col[i * 3 + 2] = 0.45 + w * 0.3; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 5, vertexColors: true, map: E.softDot(), transparent: true, depthWrite: false, sizeAttenuation: true, fog: false }));
  E.scene.add(p); return p;
}

// ---------- Sculta models ----------
function model(E, name) { const src = E.models && E.models[name]; if (!src) { console.warn('missing model', name); return new THREE.Group(); } return src.clone(true); }

export function b52(E, { s = 1, night = true, bay = 0 } = {}) {
  const g = model(E, 'b52');
  const metal = P(E, { color: '#c9ccd0', metalness: 0.92, roughness: 0.26, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: night ? 2.2 : 1.6 });
  const tank = P(E, { color: '#d7d9dc', metalness: 0.9, roughness: 0.22, clearcoat: 0.8 });
  const glass = P(E, { color: '#0b1320', metalness: 0.2, roughness: 0.03, clearcoat: 1, envMapIntensity: 3 });
  const dark = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.55, metalness: 0.4 });
  const intake = new THREE.MeshStandardMaterial({ color: '#0a0a0b', roughness: 0.4, metalness: 0.6 });
  const red = new THREE.MeshStandardMaterial({ color: '#ff2a1a', emissive: '#ff2a1a', emissiveIntensity: 3 });
  const parts = {};
  g.traverse(o => { if (!o.isMesh) return; const n = (o.material && o.material.name) || '';
    o.material = { metal, tank, glass, dark, intake, red, belly: metal }[n] || metal; o.castShadow = o.receiveShadow = true; });
  g.traverse(o => { if (o.name) parts[o.name] = o; });
  // cockpit light glow + nav lights + engine glow
  const wrap = new THREE.Group(); wrap.add(g); wrap.scale.setScalar(s); E.scene.add(wrap);
  const nav = (col, x, y, z, k = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.softDot(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(2.2 * k); sp.position.set(x, y, z); g.add(sp); return sp; };
  const blink = [nav('#3aff6a', -15.6, 1.7, 28.4), nav('#ff3a2a', -15.6, 1.7, -28.4), nav('#ffffff', -24.6, 0.6, 0, 0.8), nav('#ff2a1a', -21.9, 11.2, 0, 1.3)];
  const cock = new THREE.PointLight('#7fb0ff', night ? 6 : 0, 6, 2); cock.position.set(19.2, 1.6, 0); g.add(cock);
  E.updaters.push((t, sec) => { blink[3].material.opacity = 0.25 + 0.75 * (Math.sin(sec * 7) > 0.6 ? 1 : 0); });
  // bomb bay doors (open with u)
  const doorM = metal; const doors = [];
  for (const sd of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(-1, -2.05, sd * 0.95); g.add(piv); const d = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 0.95), doorM); d.position.z = -sd * 0.47; piv.add(d); doors.push([piv, sd]); }
  const setBay = (u) => doors.forEach(([p, sd]) => { p.rotation.x = -sd * u * 1.4; }); setBay(bay);
  // collect right wing parts (span +Z in three) into a group so it can break away
  const wingR = new THREE.Group(); g.add(wingR);
  const rightNames = Object.keys(parts).filter(n => /(^wingR$|_R\d|tankR|tanknR|outrR)/.test(n));
  rightNames.forEach(n => wingR.attach(parts[n]));
  wrap.userData = { setBay, wingR, model: g, metal };
  return wrap;
}

export function mk39(E, { s = 1, pos = [0, 0, 0], rot = [0, 0, 0], decals = true } = {}) {
  const g = model(E, 'mk39');
  const casing = P(E, { color: '#b9bdb8', metalness: 0.35, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  const band = P(E, { color: '#8e9192', metalness: 0.9, roughness: 0.25 });
  const chute = new THREE.MeshStandardMaterial({ color: '#56603a', roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: '#1c1c1c', roughness: 0.5, metalness: 0.4 });
  const lug = P(E, { color: '#8d9194', metalness: 0.9, roughness: 0.3 });
  const sten = new THREE.MeshStandardMaterial({ map: E.canvasTex('nk_stencil', 512, 1024, (c, w, h) => {
    c.fillStyle = '#e9e8e1'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2);
    c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.font = 'bold 120px Impact, Arial Black, sans-serif'; c.fillText('MK 39', 0, -40);
    c.font = 'bold 54px Arial, sans-serif'; c.fillText('MOD 2', 0, 40); c.font = '34px Arial'; c.fillText('U.S. AIR FORCE', 0, 100); c.restore();
    c.strokeStyle = '#c8202a'; c.lineWidth = 18; c.strokeRect(14, 14, w - 28, h - 28); }), roughness: 0.6 });
  g.traverse(o => { if (!o.isMesh) return; const n = (o.material && o.material.name) || '';
    if (n === 'stencil') E.boxUV(o.geometry, 1 / 0.6);
    o.material = { casing, band, chute, dark: /^panel/.test(o.name) ? band : dark, lug, stencil: sten }[n] || casing; o.castShadow = o.receiveShadow = true; });
  const wrap = new THREE.Group(); wrap.add(g); wrap.scale.setScalar(s); wrap.position.set(...pos); wrap.rotation.set(...rot); E.scene.add(wrap);
  wrap.userData = { casing };
  return wrap;
}

// arming panel; panel faces +Z, centred at origin, size 0.32 x 0.20 m
export function armPanel(E, { s = 1, pos = [0, 0, 0], rot = [0, 0, 0] } = {}) {
  const g = model(E, 'switch');
  const plate = P(E, { color: '#6e7a69', metalness: 0.1, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const steel = P(E, { color: '#c4c6ca', metalness: 1, roughness: 0.2 });
  const chrome = P(E, { color: '#f2f3f5', metalness: 1, roughness: 0.08, envMapIntensity: 2.5 });
  const red = P(E, { color: '#b3140e', roughness: 0.3, clearcoat: 1 });
  const ink = new THREE.MeshStandardMaterial({ color: '#efe9d6', roughness: 0.6 });
  const redink = new THREE.MeshStandardMaterial({ color: '#e5402a', roughness: 0.6, emissive: '#3a0500' });
  const dark = P(E, { color: '#3a3c40', metalness: 1, roughness: 0.32 });
  const lamps = [];
  for (let i = 0; i < 4; i++) lamps.push(new THREE.MeshPhysicalMaterial({ color: '#4a0b08', emissive: '#ff2a12', emissiveIntensity: 0, roughness: 0.12, clearcoat: 1, transmission: 0.0 }));
  let lever = null;
  g.traverse(o => { if (!o.isMesh) return; const n = (o.material && o.material.name) || '';
    const lm = n.match(/^lamp(\d)$/); o.material = lm ? lamps[+lm[1] - 1] : ({ plate, steel, chrome, red, ink, redink, dark }[n] || plate);
    o.castShadow = o.receiveShadow = true; if (n === 'chrome') lever = o; });
  const wrap = new THREE.Group(); wrap.add(g); wrap.scale.setScalar(s); wrap.position.set(...pos); wrap.rotation.set(...rot); E.scene.add(wrap);
  // lever pivots at its nut: sculta (0.06, -0.013, -0.045) -> three (0.06, -0.045, 0.013)
  const piv = new THREE.Group(); piv.position.set(0.06, -0.045, 0.013); g.add(piv);
  if (lever) { piv.attach(lever); }
  const glows = lamps.map((m, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.softDot(), color: '#ff3a1a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(0.045); sp.position.set(-0.105 + i * 0.07, 0.045, 0.03); g.add(sp); return sp; });
  const lightP = new THREE.PointLight('#ff3a1a', 0, 0.6, 2); lightP.position.set(0, 0.05, 0.08); g.add(lightP);
  wrap.userData = {
    setLamp(i, v) { lamps[i].emissiveIntensity = 1.1 * v; lamps[i].color.set(v > 0.05 ? '#ff4a2a' : '#4a0b08'); glows[i].material.opacity = 0.2 * v; lightP.intensity = Math.max(lightP.intensity, 0.06 * v); },
    resetLight() { lightP.intensity = 0; },
    lever: piv, setLever(a) { piv.rotation.y = -a; }, // + leans toward SAFE (left), - toward ARM (right)
  };
  wrap.userData.setLever(0.42);
  return wrap;
}

// ---------- parachute (orange/white gores, lines, breathes) ----------
export function parachute(E, { r = 3.2, gores = 16 } = {}) {
  const g = new THREE.Group();
  const tx = E.canvasTex('nk_chute' + gores, 1024, 256, (c, w, h) => { for (let i = 0; i < gores; i++) { c.fillStyle = i % 2 ? '#f2efe6' : '#e2621e'; c.fillRect(i * w / gores, 0, w / gores + 1, h); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(i * w / gores, 0, 3, h); } const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.15)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const canopyGeo = new THREE.SphereGeometry(r, gores * 3, 14, 0, Math.PI * 2, 0, Math.PI * 0.42);
  // scallop the hem between lines
  const pa = canopyGeo.attributes.position; const base = pa.array.slice();
  const canopy = new THREE.Mesh(canopyGeo, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, side: THREE.DoubleSide }));
  canopy.castShadow = true; g.add(canopy);
  const hemY = r * Math.cos(Math.PI * 0.42), hemR = r * Math.sin(Math.PI * 0.42);
  const lines = new THREE.BufferGeometry(); const lp = new Float32Array(gores * 6);
  for (let i = 0; i < gores; i++) { const a = i / gores * Math.PI * 2; lp.set([Math.cos(a) * hemR, hemY, Math.sin(a) * hemR, 0, -r * 1.25, 0], i * 6); }
  lines.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  g.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: '#e8e2d0', transparent: true, opacity: 0.8 })));
  E.scene.add(g);
  g.userData.setOpen = (u, sec = 0) => { // u: 0 packed .. 1 fully open; breathing when open
    const b = 1 + 0.035 * Math.sin(sec * 5.2) * u;
    for (let i = 0; i < pa.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2]; const rr = Math.hypot(x, z), a = Math.atan2(z, x);
      const sc = (0.08 + 0.92 * u) * b * (1 - 0.06 * Math.max(0, Math.cos(a * gores)) * (1 - (y - hemY) / (r - hemY)));
      pa.setXYZ(i, x * sc, y * (0.35 + 0.65 * u) + (1 - u) * 1.5, z * sc); }
    pa.needsUpdate = true; canopyGeo.computeVertexNormals();
    for (let i = 0; i < gores; i++) { const a = i / gores * Math.PI * 2, k = (0.08 + 0.92 * u) * b; lp.set([Math.cos(a) * hemR * k, hemY * (0.35 + 0.65 * u) + (1 - u) * 1.5, Math.sin(a) * hemR * k], i * 6); }
    lines.attributes.position.needsUpdate = true;
  };
  g.userData.setOpen(1);
  return g;
}

// glowing outline ("hologram") around any object, like a design overlay
export function glowOutline(E, obj, { col = '#ffd24a', op = 0.9, thresh = 25 } = {}) {
  const grp = new THREE.Group();
  obj.updateMatrixWorld(true);
  obj.traverse(o => { if (!o.isMesh) return; const eg = new THREE.EdgesGeometry(o.geometry, thresh);
    const l = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: false, blending: THREE.AdditiveBlending }));
    l.matrixAutoUpdate = false; l.matrix.copy(o.matrixWorld); l.renderOrder = 10; grp.add(l); });
  E.scene.add(grp); grp.userData.setOp = (v) => grp.traverse(o => { if (o.material) o.material.opacity = v; });
  return grp;
}

// ---------- North Carolina farmland ----------
function cropRows(E, { x = [-60, 60], z = [-60, 60], row = 1.4, col = '#6f9a3a', h = 0.5, n = 9000, skip = () => false } = {}) {
  const geo = new THREE.ConeGeometry(0.28, h, 5); geo.translate(0, h / 2, 0);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }), n);
  const d = new THREE.Object3D(), c = new THREE.Color(); let k = 0;
  for (let zz = z[0]; zz < z[1] && k < n; zz += row) for (let xx = x[0]; xx < x[1] && k < n; xx += 0.9 + rnd() * 0.4) {
    if (skip(xx, zz)) continue; d.position.set(xx, 0, zz + (rnd() - 0.5) * 0.15); d.rotation.y = rnd() * 6; d.scale.setScalar(0.7 + rnd() * 0.6); d.updateMatrix(); m.setMatrixAt(k, d.matrix);
    c.set(col).offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.12); m.setColorAt(k, c); k++; }
  m.count = k; m.castShadow = true; m.receiveShadow = true; E.scene.add(m); return m;
}
export function pine(E, x, z, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.3 * s, 6 * s, 8), new THREE.MeshStandardMaterial({ map: TX.bark(E), roughness: 0.9 })); trunk.position.y = 3 * s; g.add(trunk);
  const lm = new THREE.MeshStandardMaterial({ color: '#2f5a2a', roughness: 0.85, flatShading: true });
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.4 - i * 0.45) * s, 2.6 * s, 9), lm); c.position.y = (3.6 + i * 1.5) * s; c.rotation.y = rnd() * 3; g.add(c); }
  g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); E.scene.add(g); return g;
}
export function oak(E, x, z, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.5 * s, 4 * s, 8), new THREE.MeshStandardMaterial({ map: TX.bark(E), roughness: 0.9 })); trunk.position.y = 2 * s; g.add(trunk);
  const cols = ['#4d7d34', '#5d9140', '#3f6b2b'];
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.6 + rnd() * 1.1) * s, 1), new THREE.MeshStandardMaterial({ color: cols[i % 3], roughness: 0.85, flatShading: true }));
    b.position.set((rnd() - 0.5) * 3 * s, (4.6 + rnd() * 2) * s, (rnd() - 0.5) * 3 * s); g.add(b); }
  g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); E.scene.add(g); return g;
}
export function barn(E, x, z, rotY = 0, s = 1) {
  const g = new THREE.Group(); const w = 10 * s, d = 14 * s, h = 6 * s;
  const wood = new THREE.MeshStandardMaterial({ map: TX.wood(E), roughness: 0.8 }); wood.map.repeat.set(2, 1);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); body.position.y = h / 2; g.add(body);
  const roofShape = new THREE.Shape([[-w / 2 - 0.4, 0], [-w / 2 + 1.4, 2.4 * s], [0, 3.6 * s], [w / 2 - 1.4, 2.4 * s], [w / 2 + 0.4, 0]].map(([a, b]) => new THREE.Vector2(a, b)));
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: d + 0.8, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#3a3f44', roughness: 0.6, metalness: 0.4 })); roof.position.set(0, h, -d / 2 - 0.4); g.add(roof);
  const gable = new THREE.Mesh(new THREE.ShapeGeometry(roofShape), wood); gable.position.set(0, h, d / 2 + 0.01); g.add(gable);
  const trim = new THREE.MeshStandardMaterial({ color: '#f2ede2', roughness: 0.6 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(4 * s, 4.4 * s, 0.1), wood); door.position.set(0, 2.2 * s, d / 2 + 0.06); g.add(door);
  for (const [a, b, c2, d2] of [[0, 2.2, 4.2, 0.2], [0, 4.4, 4.2, 0.2], [-2, 2.2, 0.2, 4.4], [2, 2.2, 0.2, 4.4]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(c2 * s, d2 * s, 0.14), trim); t.position.set(a * s, b * s, d / 2 + 0.1); g.add(t); }
  const x1 = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 5.6 * s, 0.14), trim); x1.position.set(0, 2.2 * s, d / 2 + 0.12); x1.rotation.z = 0.74; g.add(x1);
  const x2 = x1.clone(); x2.rotation.z = -0.74; g.add(x2);
  const loft = new THREE.Mesh(new THREE.BoxGeometry(1.6 * s, 1.4 * s, 0.1), new THREE.MeshStandardMaterial({ color: '#2a1c12' })); loft.position.set(0, 7.2 * s, d / 2 + 0.05); g.add(loft);
  const silo = new THREE.Mesh(new THREE.CylinderGeometry(2 * s, 2 * s, 11 * s, 20), new THREE.MeshStandardMaterial({ color: '#b9bcbf', metalness: 0.6, roughness: 0.35 })); silo.position.set(w / 2 + 2.6 * s, 5.5 * s, -d / 4); g.add(silo);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(2 * s, 20, 10, 0, 6.3, 0, 1.6), silo.material); cap.position.set(w / 2 + 2.6 * s, 11 * s, -d / 4); g.add(cap);
  g.position.set(x, 0, z); g.rotation.y = rotY; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); E.scene.add(g); return g;
}
export function farmhouse(E, x, z, rotY = 0, s = 1, { lit = false } = {}) {
  const g = new THREE.Group(); const w = 9 * s, d = 7 * s, h = 5.2 * s;
  const clap = new THREE.MeshStandardMaterial({ map: TX.clap(E), roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), clap); body.position.y = h / 2; g.add(body);
  const roofShape = new THREE.Shape([[-w / 2 - 0.5, 0], [0, 3 * s], [w / 2 + 0.5, 0]].map(([a, b]) => new THREE.Vector2(a, b)));
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: d + 1, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#5a2e26', roughness: 0.7 })); roof.position.set(0, h, -d / 2 - 0.5); g.add(roof);
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.8 * s, 3 * s, 0.8 * s), new THREE.MeshStandardMaterial({ color: '#8a3e2a', roughness: 0.9 })); chim.position.set(w / 4, h + 2 * s, 0); g.add(chim);
  const porch = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, 2.2 * s), new THREE.MeshStandardMaterial({ color: '#7a5a3e' })); porch.position.set(0, 0.5 * s, d / 2 + 1.1 * s); g.add(porch);
  const proof = new THREE.Mesh(new THREE.BoxGeometry(w, 0.15, 2.4 * s), new THREE.MeshStandardMaterial({ color: '#5a2e26' })); proof.position.set(0, 3 * s, d / 2 + 1.1 * s); proof.rotation.x = 0.12; g.add(proof);
  for (const px of [-w / 2 + 0.3, -w / 6, w / 6, w / 2 - 0.3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.1 * s, 2.5 * s, 8), new THREE.MeshStandardMaterial({ color: '#f4f0e6' })); p.position.set(px, 1.75 * s, d / 2 + 2.1 * s); g.add(p); }
  const winM = new THREE.MeshStandardMaterial({ color: lit ? '#ffd38a' : '#22303e', emissive: lit ? '#ffb04a' : '#000', emissiveIntensity: lit ? 1.6 : 0, roughness: 0.1, metalness: 0.3 });
  for (const wx of [-2.8, 2.8]) for (const wy of [1.8, 4.0]) { const wn = new THREE.Mesh(new THREE.BoxGeometry(1.2 * s, 1.4 * s, 0.1), winM); wn.position.set(wx * s, wy * s, d / 2 + 0.06); g.add(wn);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.45 * s, 1.65 * s, 0.06), new THREE.MeshStandardMaterial({ color: '#f7f4ec' })); fr.position.set(wx * s, wy * s, d / 2 + 0.03); g.add(fr);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.45 * s, 1.5 * s, 0.08), new THREE.MeshStandardMaterial({ color: '#2d4a3a' })); sh.position.set((wx - 0.95) * s, wy * s, d / 2 + 0.08); g.add(sh); const sh2 = sh.clone(); sh2.position.x = (wx + 0.95) * s; g.add(sh2); }
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1 * s, 2.3 * s, 0.1), new THREE.MeshStandardMaterial({ color: '#2d4a3a' })); door.position.set(0, 1.75 * s, d / 2 + 0.06); g.add(door);
  g.position.set(x, 0, z); g.rotation.y = rotY; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); E.scene.add(g); return g;
}
export function fence(E, a, b, { h = 1.2, step = 2.6, col = '#8a6a48' } = {}) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 });
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / step)), ang = Math.atan2(dz, dx);
  for (let i = 0; i <= n; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.16), m); p.position.set(a[0] + dx * i / n, h / 2, a[1] + dz * i / n); p.rotation.y = rnd() * 0.2; g.add(p); }
  for (const y of [h * 0.45, h * 0.85]) { const r = new THREE.Mesh(new THREE.BoxGeometry(L, 0.1, 0.06), m); r.position.set(a[0] + dx / 2, y, a[1] + dz / 2); r.rotation.y = -ang; g.add(r); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.scene.add(g); return g;
}
export function pole(E, x, z, h = 9) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#5b4632', roughness: 0.9 });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, h, 8), m); p.position.y = h / 2; g.add(p);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), m); arm.position.y = h - 0.5; g.add(arm);
  for (const ix of [-0.9, 0, 0.9]) { const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 8), new THREE.MeshStandardMaterial({ color: '#6ba39a', roughness: 0.2, metalness: 0.1 })); ins.position.set(ix, h - 0.33, 0); g.add(ins); }
  g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.scene.add(g); return g;
}
export function haybale(E, x, z, r = 0.75) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.3, 20), new THREE.MeshStandardMaterial({ color: '#d4b25e', roughness: 0.95 })); m.rotation.z = Math.PI / 2; m.position.set(x, r, z); m.castShadow = true; E.scene.add(m); return m; }

// the field the bomb lands in: plowed rows, grass margins, dirt road, treeline, barn, farmhouse, poles, fence
function holed(w, h, r) { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
  const hp = new THREE.Path(); hp.absarc(0, 0, r, 0, Math.PI * 2, true); s.holes.push(hp); const g = new THREE.ShapeGeometry(s, 48);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h + 0.5); return g; }
export function farm(E, { cx = 0, cz = 0, crops = true, buildings = true, plow = true, mud = false, hole = 0 } = {}) {
  const ground = new THREE.Mesh(hole ? holed(3000, 3000, hole) : new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: TX.grass(E), roughness: 0.95 }));
  ground.material.map.repeat.set(220, 220); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; E.scene.add(ground);
  const field = new THREE.Mesh(hole ? holed(130, 120, hole) : new THREE.PlaneGeometry(130, 120), new THREE.MeshStandardMaterial({ map: (mud ? TX.mud(E) : TX.soil(E)), roughness: mud ? 0.5 : 0.95, metalness: 0 }));
  field.material.map = field.material.map.clone(); field.material.map.needsUpdate = true; field.material.map.repeat.set(mud ? 30 : 6, mud ? 28 : 18);
  field.rotation.x = -Math.PI / 2; field.position.set(cx, 0.02, cz); field.receiveShadow = true; E.scene.add(field);
  if (crops) cropRows(E, { x: [cx - 64, cx + 64], z: [cz - 58, cz - 6], row: 1.6, col: '#7aa43e', h: 0.55, n: 7000 });
  // dirt road along +z edge
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1400, 6), new THREE.MeshStandardMaterial({ color: '#b89a72', roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, cz + 66); road.receiveShadow = true; E.scene.add(road);
  for (let i = -24; i < 25; i++) { pole(E, cx + i * 32, cz + 70, 9); }
  // power line wires
  const wireG = new THREE.BufferGeometry(); const wp = [];
  for (const ix of [-0.9, 0, 0.9]) for (let i = -24; i < 24; i++) { const x0 = cx + i * 32, x1 = x0 + 32; for (let k = 0; k < 8; k++) { const u0 = k / 8, u1 = (k + 1) / 8; const sag = (u) => -1.1 * Math.sin(Math.PI * u); wp.push(x0 + 32 * u0, 8.67 + sag(u0), cz + 70 + ix, x0 + 32 * u1, 8.67 + sag(u1), cz + 70 + ix); } }
  wireG.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); E.scene.add(new THREE.LineSegments(wireG, new THREE.LineBasicMaterial({ color: '#2a2a2a' })));
  fence(E, [cx - 66, cz + 61], [cx + 66, cz + 61]);
  // treeline around the field + scattered oaks
  for (let i = 0; i < 70; i++) pine(E, cx - 340 + i * 10 + rnd() * 6, cz - 75 - rnd() * 30, 1.1 + rnd() * 0.7);
  for (let i = 0; i < 40; i++) pine(E, cx + 75 + rnd() * 40, cz - 70 + i * 4 + rnd() * 3, 1 + rnd() * 0.6);
  for (let i = 0; i < 26; i++) oak(E, cx - 90 - rnd() * 60, cz - 60 + rnd() * 140, 1 + rnd() * 0.5);
  if (buildings) { barn(E, cx + 52, cz + 88, Math.PI, 1); farmhouse(E, cx + 22, cz + 92, Math.PI, 1, { lit: E.preset === 'night' });
    for (let i = 0; i < 5; i++) haybale(E, cx + 30 + i * 3, cz + 80 + (i % 2)); }
  // distant fields (patchwork)
  const cols = ['#7e9a4a', '#a39058', '#6a8a3e', '#8c7a4e', '#5f7e38'];
  for (let i = 0; i < 60; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(60 + rnd() * 80, 60 + rnd() * 80), new THREE.MeshStandardMaterial({ color: cols[i % 5], roughness: 0.95 })); p.rotation.x = -Math.PI / 2; p.rotation.z = rnd() * 0.3;
    const a = rnd() * 6.28, d = 160 + rnd() * 600; p.position.set(cx + Math.cos(a) * d, 0.01, cz + Math.sin(a) * d); p.receiveShadow = true; E.scene.add(p); }
  return field;
}

// bomb #1 as found: nose in the ground, leaning, chute hanging in a tree behind
export function bombInGround(E, { pos = [0, 0, 0], lean = 0.18, depth = 0.5, s = 1 } = {}) {
  const b = mk39(E, { s, pos: [pos[0], pos[1] + 3.62 * s - depth, pos[2]], rot: [Math.PI, 0, lean] });
  // crater lip of churned soil
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.75 * s, 0.22 * s, 8, 24), new THREE.MeshStandardMaterial({ map: TX.mud(E), roughness: 0.8 })); lip.rotation.x = Math.PI / 2; lip.position.set(pos[0], pos[1] + 0.05, pos[2]); lip.scale.y = 1.2; lip.castShadow = true; E.scene.add(lip);
  for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + rnd() * 0.2, 0), lip.material); const a = rnd() * 6.28, d = 0.9 + rnd() * 1.6; c.position.set(pos[0] + Math.cos(a) * d * s, 0.08, pos[2] + Math.sin(a) * d * s); c.castShadow = true; E.scene.add(c); }
  return b;
}

// ---------- ground cross-section (S20): a slab of earth seen from the side, core glowing at depth ----------
export function earthSlice(E, { w = 60, depth = 70, d = 30, pos = [0, 0, 0] } = {}) {
  const g = new THREE.Group(); const st = TX.strata(E); st.repeat.set(1, 1); st.wrapS = THREE.RepeatWrapping;
  const side = new THREE.MeshStandardMaterial({ map: st, roughness: 0.95 });
  const top = new THREE.MeshStandardMaterial({ map: TX.soil(E), roughness: 0.95 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, depth, d), [side, side, top, side, side, side]); box.position.y = -depth / 2; g.add(box);
  box.material[0].map = st; box.receiveShadow = true;
  g.position.set(...pos); E.scene.add(g); return g;
}

// ---------- the dig: pit with ground water, mud piles, crane, pump, boards ----------
export function digSite(E, { pos = [0, 0, 0], water = 0.6, crane: craneOn = true } = {}) {
  const g = new THREE.Group(); const mudM = new THREE.MeshStandardMaterial({ map: TX.mud(E), roughness: 0.55, metalness: 0.05 });
  // pit walls (open cylinder) + floor
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(7, 5.5, 6, 40, 1, true), new THREE.MeshStandardMaterial({ map: TX.strata(E), roughness: 0.9, side: THREE.BackSide })); pit.position.y = -3; g.add(pit);
  const wtr = new THREE.Mesh(new THREE.CircleGeometry(6.3, 40), new THREE.MeshPhysicalMaterial({ color: '#8a6a48', roughness: 0.08, metalness: 0, clearcoat: 1, envMapIntensity: 2 })); wtr.rotation.x = -Math.PI / 2; wtr.position.y = -6 + water * 5; g.add(wtr);
  const rim = new THREE.Mesh(new THREE.RingGeometry(7, 9.5, 40), mudM); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.04; g.add(rim);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.3; const pile = new THREE.Mesh(new THREE.SphereGeometry(3 + rnd() * 1.5, 16, 10, 0, 6.3, 0, 1.4), mudM); pile.scale.set(1.3, 0.55, 1); pile.position.set(Math.cos(a) * 13, -0.3, Math.sin(a) * 13); pile.castShadow = true; pile.receiveShadow = true; g.add(pile); }
  // crane: tracked base, lattice boom, cable + bucket
  const yel = P(E, { color: '#e2a91c', roughness: 0.4, clearcoat: 0.6, metalness: 0.2 }), blk = new THREE.MeshStandardMaterial({ color: '#202020', roughness: 0.6 });
  const crane = new THREE.Group(); crane.position.set(-11, 0, -4); g.add(crane);
  const tr = new THREE.Mesh(new RoundedBoxGeometry(5, 1.2, 4.2, 3, 0.4), blk); tr.position.y = 0.6; crane.add(tr);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(3.6, 2.6, 3, 3, 0.2), yel); cab.position.set(0, 2.5, 0); crane.add(cab);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 3.05), new THREE.MeshPhysicalMaterial({ color: '#203040', roughness: 0.05, clearcoat: 1 })); win.position.set(1.0, 3, 0); crane.add(win);
  const boom = new THREE.Group(); boom.position.set(1.5, 2.8, 0); boom.rotation.z = 0.85; crane.add(boom);
  for (const zz of [-0.5, 0.5]) for (const yy of [-0.35, 0.35]) { const r = new THREE.Mesh(new THREE.BoxGeometry(16, 0.15, 0.15), yel); r.position.set(8, yy, zz); boom.add(r); }
  for (let i = 0; i < 20; i++) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), yel); br.position.set(0.4 + i * 0.8, 0, 0.5); br.rotation.z = i % 2 ? 0.7 : -0.7; boom.add(br); const b2 = br.clone(); b2.position.z = -0.5; boom.add(b2); }
  const tip = new THREE.Object3D(); tip.position.set(16, 0, 0); boom.add(tip);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), blk); g.add(cable);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.1, 12), new THREE.MeshStandardMaterial({ color: '#555', metalness: 0.7, roughness: 0.4 })); g.add(bucket);
  // pump with hose
  const pump = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.1, 1, 3, 0.15), P(E, { color: '#3d6e3a', roughness: 0.4, clearcoat: 0.5 })); pump.position.set(8.5, 0.55, 4); g.add(pump);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(7.7, 0.4, 4), new THREE.Vector3(6.5, 0.6, 3.4), new THREE.Vector3(5, -1, 2.6), new THREE.Vector3(3.5, -4.5, 2)]), 30, 0.12, 8), blk); g.add(hose);
  // planks + pump outflow stream
  for (let i = 0; i < 5; i++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(4, 0.08, 0.35), new THREE.MeshStandardMaterial({ color: '#9a7a52', roughness: 0.8 })); pl.position.set(6 + rnd() * 2, 0.1, -6 + i * 0.5); pl.rotation.y = rnd() * 0.4; g.add(pl); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.set(...pos); E.scene.add(g);
  const tw = new THREE.Vector3();
  g.userData.setBucket = (u) => { tip.getWorldPosition(tw); const by = tw.y - 4 - 6 * u; bucket.position.set(tw.x - g.position.x, by - g.position.y, tw.z - g.position.z); cable.position.set(bucket.position.x, (tw.y - g.position.y + bucket.position.y) / 2 + 0.5, bucket.position.z); cable.scale.y = Math.max(0.1, tw.y - g.position.y - bucket.position.y - 0.5); };
  crane.visible = craneOn; cable.visible = craneOn; bucket.visible = craneOn;
  g.updateMatrixWorld(true); g.userData.setBucket(0.3);
  g.userData.water = wtr;
  return g;
}

// ---------- tractor (present day, red) ----------
export function tractor(E, { pos = [0, 0, 0], rotY = 0 } = {}) {
  const g = new THREE.Group(); const red = P(E, { color: '#b5231c', roughness: 0.32, clearcoat: 0.9, metalness: 0.2 }); const blk = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.8 });
  const hood = new THREE.Mesh(new RoundedBoxGeometry(2.6, 1.2, 1.2, 3, 0.2), red); hood.position.set(0.9, 1.4, 0); g.add(hood);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.8, 1.6, 3, 0.15), new THREE.MeshPhysicalMaterial({ color: '#203040', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55 })); cab.position.set(-0.7, 2.4, 0); g.add(cab);
  const roof = new THREE.Mesh(new RoundedBoxGeometry(1.9, 0.15, 1.9, 2, 0.05), red); roof.position.set(-0.7, 3.35, 0); g.add(roof);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 1), new THREE.MeshStandardMaterial({ color: '#c9c9c9', metalness: 0.9, roughness: 0.3 })); grille.position.set(2.22, 1.4, 0); g.add(grille);
  const wheels = [];
  for (const [x, r, w] of [[-0.9, 1.0, 0.6], [1.6, 0.55, 0.4]]) for (const sz of [-1, 1]) { const wh = new THREE.Group(); wh.position.set(x, r, sz * 0.95); g.add(wh);
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, r * 0.24, 10, 24), blk); wh.add(tyre);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w * 0.7, 16), new THREE.MeshStandardMaterial({ color: '#e5c21c', roughness: 0.5 })); hub.rotation.x = Math.PI / 2; wh.add(hub);
    for (let k = 0; k < 10; k++) { const lug = new THREE.Mesh(new THREE.BoxGeometry(0.14, r * 0.2, w), blk); const a = k / 10 * 6.28; lug.position.set(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, 0); lug.rotation.z = a; wh.add(lug); }
    wheels.push([wh, r]); }
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 8), blk); stack.position.set(1.4, 2.4, 0.35); g.add(stack);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.set(...pos); g.rotation.y = rotY; E.scene.add(g);
  g.userData.roll = (dist) => wheels.forEach(([w, r]) => { w.rotation.z = -dist / r; });
  return g;
}

// ---------- desk + paper with an animated schematic (S12 / S21 / S24) ----------
export function desk(E, { lamp = true } = {}) {
  const top = new THREE.Mesh(new THREE.BoxGeometry(4, 0.1, 2.6), new THREE.MeshStandardMaterial({ map: TX.desk(E), roughness: 0.35, metalness: 0.05 })); top.position.y = -0.05; top.receiveShadow = true; E.scene.add(top);
  if (lamp) { const l = new THREE.SpotLight('#ffd49a', 2, 6, 0.7, 0.6, 1.3); l.position.set(-0.9, 1.4, -0.4); l.target.position.set(0, 0, 0); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); E.scene.add(l); E.scene.add(l.target);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 24, 1, true), P(E, { color: '#1f5a46', metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide })); shade.position.set(-0.9, 1.45, -0.4); shade.rotation.z = 0.5; E.scene.add(shade); }
  return top;
}
// a sheet whose canvas is redrawn each frame by draw(ctx, w, h, t)
export function sheet(E, { w = 0.62, h = 0.86, pos = [0, 0.004, 0], rotZ = 0, res = 1024, draw } = {}) {
  const cv = document.createElement('canvas'); cv.width = res; cv.height = Math.round(res * h / w); const ctx = cv.getContext('2d');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const base = TX.paper(E).image;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); m.rotation.x = -Math.PI / 2; m.rotation.z = rotZ; m.position.set(...pos); m.receiveShadow = true; E.scene.add(m);
  m.userData.redraw = (tt) => { ctx.drawImage(base, 0, 0, cv.width, cv.height); draw(ctx, cv.width, cv.height, tt); t.needsUpdate = true; };
  return m;
}
// pencil line drawn progressively along a list of polylines; u in 0..1
export function drawStrokes(ctx, strokes, u, { col = '#2a3a6a', lw = 5, dash = null } = {}) {
  const lens = strokes.map(s => { let L = 0; for (let i = 1; i < s.length; i++) L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return L; });
  const total = lens.reduce((a, b) => a + b, 0); let left = total * Math.max(0, Math.min(1, u)), tip = null;
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  for (let k = 0; k < strokes.length && left > 0; k++) { const s = strokes[k]; ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); tip = s[0];
    for (let i = 1; i < s.length && left > 0; i++) { const seg = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); const f = Math.min(1, left / seg);
      tip = [s[i - 1][0] + (s[i][0] - s[i - 1][0]) * f, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * f]; ctx.lineTo(tip[0], tip[1]); left -= seg; }
    ctx.stroke(); }
  ctx.setLineDash([]); return tip;
}
// cartoon mitten hand holding a pencil (2D canvas, drawn on the sheet so it casts no separate shadow)
export function pencilHand(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#3b2a20'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  ctx.save(); ctx.rotate(-0.7); ctx.fillStyle = '#f2c23a'; ctx.fillRect(-8, -150, 16, 140); ctx.strokeRect(-8, -150, 16, 140); ctx.fillStyle = '#f0d2a8'; ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(8, -10); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(-3, 4); ctx.lineTo(3, 4); ctx.lineTo(0, 12); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#f0d0ae'; ctx.beginPath(); ctx.ellipse(55, -55, 62, 48, -0.6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(18, -20, 24, 16, -0.6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1f3d6a'; ctx.beginPath(); ctx.moveTo(95, -110); ctx.lineTo(160, -175); ctx.lineTo(195, -140); ctx.lineTo(125, -75); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// typewriter text on a sheet; u in 0..1 reveals characters
export function typed(ctx, lines, u, { x = 80, y = 200, size = 40, lh = 62, col = '#1d1d1d', font = 'Courier New, monospace' } = {}) {
  const all = lines.join('\n'); const n = Math.floor(all.length * Math.max(0, Math.min(1, u))); let k = 0;
  ctx.fillStyle = col; ctx.font = `bold ${size}px ${font}`;
  lines.forEach((ln, i) => { const take = Math.max(0, Math.min(ln.length, n - k)); ctx.fillText(ln.slice(0, take), x, y + i * lh); k += ln.length + 1; });
}

// ---------- the core (secondary) seen deep underground: a glowing capsule outline ----------
export function buriedCore(E, { pos = [0, -55, 0], s = 1 } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.35 * s, 0.7 * s, 8, 20), P(E, { color: '#6d6f6a', metalness: 0.8, roughness: 0.35, emissive: '#2a1a05', emissiveIntensity: 0.6 })); g.add(body);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.37 * s, 0.03 * s, 8, 30), P(E, { color: '#8a8c88', metalness: 0.9, roughness: 0.3 })); ring.rotation.x = Math.PI / 2; g.add(ring);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.softDot(), color: '#ffcf4a', transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(4 * s); g.add(glow);
  g.position.set(...pos); g.rotation.z = 0.7; E.scene.add(g); return g;
}

// ---------- 2D overlays ----------
export function hudLabel(ctx, text, x, y, { t = 1, col = '#ffd24a', size = 54, sub = null } = {}) {
  const a = Math.max(0, Math.min(1, t * 3)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  ctx.font = `800 ${size}px Inter, Arial, sans-serif`; const w = ctx.measureText(text).width + 50;
  ctx.fillStyle = 'rgba(10,12,18,0.72)'; ctx.strokeStyle = col; ctx.lineWidth = 4; const h = size + 34 + (sub ? 44 : 0);
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size - 8, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 8);
  if (sub) { ctx.font = `600 ${Math.round(size * 0.55)}px Inter, Arial`; ctx.fillStyle = '#f2f2f2'; ctx.fillText(sub, x, y + 54); }
  ctx.restore();
}
export function counter(ctx, value, x, y, { t = 1, size = 150, col = '#ffd24a', suffix = '' } = {}) {
  const a = Math.max(0, Math.min(1, t * 4)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
  ctx.font = `900 ${size}px Inter, Arial Black, sans-serif`; ctx.lineWidth = size * 0.12; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round';
  const s = `${value}${suffix}`; ctx.strokeText(s, x, y); const g = ctx.createLinearGradient(0, y - size, 0, y); g.addColorStop(0, '#fff6c8'); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fillText(s, x, y); ctx.restore();
}
export { TX, ease };

// =====================================================================================================
// v2 kit (segmentzero pipeline): Sculta props with PBR upgrade, instanced scatter, organic terrain,
// warm 3-point rig, layered haze. Every prop here comes from engine/models/<name>.glb (models/props_gen.py).
// =====================================================================================================
let _grain = null;
function grainTex(E) { // shared micro-surface map: roughness variation + bump
  if (_grain) return _grain;
  _grain = tex(E, 'nk_grain', 512, 512, (c, w, h) => { c.fillStyle = '#dcdcdc'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h, g = c.createRadialGradient(x, y, 0, x, y, 20 + rnd() * 70); const v = rnd() < 0.5 ? 170 : 255; g.addColorStop(0, `rgba(${v},${v},${v},0.35)`); g.addColorStop(1, 'rgba(220,220,220,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 30000; i++) { const v = 170 + rnd() * 85 | 0; c.fillStyle = `rgba(${v},${v},${v},0.3)`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
    for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(${rnd() < 0.5 ? 40 : 220},${rnd() < 0.5 ? 40 : 220},${rnd() < 0.5 ? 40 : 220},0.12)`; c.lineWidth = 1; c.beginPath(); const x = rnd() * w, y = rnd() * h; c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 60, y + (rnd() - 0.5) * 60); c.stroke(); } });
  return _grain;
}
export function pbrize(E, obj, { uv = 1, bump = 0.6, env = 1.2 } = {}) {
  const gt = grainTex(E), seen = new Map();
  obj.traverse(o => { if (!o.isMesh) return; E.boxUV(o.geometry, uv); o.castShadow = true; o.receiveShadow = true;
    const m0 = o.material; if (seen.has(m0)) { o.material = seen.get(m0); return; }
    const glassy = /glass|bulb|lamp|caution|gaugeface/.test(m0.name || '');
    const m = new THREE.MeshPhysicalMaterial({ name: m0.name, color: m0.color, metalness: m0.metalness, roughness: Math.max(0.08, m0.roughness),
      vertexColors: m0.vertexColors, emissive: m0.emissive, emissiveIntensity: m0.emissiveIntensity ?? 1, transparent: m0.transparent, opacity: m0.opacity,
      roughnessMap: glassy ? null : gt, bumpMap: glassy ? null : gt, bumpScale: bump, envMapIntensity: env,
      clearcoat: /enamel|paint|crane|olive|red|walnut|chrome|brass/.test(m0.name || '') ? 0.5 : 0, clearcoatRoughness: 0.35 });
    // keep the palette away from pure black
    const hsl = {}; m.color.getHSL(hsl); if (hsl.l < 0.06) m.color.setHSL(hsl.h, hsl.s, 0.06);
    if (/^(pine|oakleaf|cornleaf|stalk|husk)$/.test(m0.name || '')) { m.color.multiplyScalar(1.7); m.roughness = 0.8; m.clearcoat = 0; }
    seen.set(m0, m); o.material = m; });
  return obj;
}
export function sprop(E, name, { pos = [0, 0, 0], rotY = 0, rot = null, s = 1, uv = 1, parent = null } = {}) {
  const g = pbrize(E, model(E, name), { uv }); g.position.set(...pos); if (rot) g.rotation.set(...rot); else g.rotation.y = rotY; g.scale.setScalar(s);
  (parent || E.scene).add(g); return g;
}
// many copies of one prop as instanced meshes: items = [[x, z, scale, rotY, y?], ...]
export function scatter(E, name, items, { uv = 1, tint = 0 } = {}) {
  const src = pbrize(E, model(E, name), { uv }); src.updateMatrixWorld(true); const out = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  src.traverse(o => { if (!o.isMesh) return;
    const im = new THREE.InstancedMesh(o.geometry, o.material, items.length); im.castShadow = true; im.receiveShadow = true;
    items.forEach(([x, z, sc = 1, ry = 0, y = 0], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sc, sc, sc)); m4.multiply(o.matrixWorld); im.setMatrixAt(i, m4);
      if (tint) { c.setRGB(1, 1, 1).offsetHSL((rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * tint); im.setColorAt(i, c); } });
    E.scene.add(im); out.push(im); });
  return out;
}
// ground with real relief: plow furrows inside the field rectangle, gentle swells outside, optional pit hole
export function terrain(E, { size = 900, seg = 360, field = [130, 120], cx = 0, cz = 0, furrow = 1.4, depth = 0.14, hole = 0, mat, hills = 6 } = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  const hgt = (x, z) => { const fx = Math.abs(x - cx) / (field[0] / 2), fz = Math.abs(z - cz) / (field[1] / 2), inF = Math.max(fx, fz);
    const swell = (Math.sin(x * 0.011 + 1.3) * Math.cos(z * 0.009) + 0.5 * Math.sin(x * 0.023 - z * 0.017)) * hills * ease((inF - 1.2) / 2.5);
    const fur = inF < 1 ? (Math.sin((z - cz) / furrow * Math.PI * 2) * 0.5 + 0.5) * depth * (1 - ease((inF - 0.9) * 10)) : 0;
    const lump = (Math.sin(x * 1.7 + z * 0.9) * Math.sin(z * 2.3 - x * 0.4)) * 0.03;
    return swell + fur + lump; };
  for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i)));
  if (hole) { const idx = geo.index.array, keep = [];
    for (let i = 0; i < idx.length; i += 3) { let mx = 0, mz = 0; for (let k = 0; k < 3; k++) { mx += p.getX(idx[i + k]) / 3; mz += p.getZ(idx[i + k]) / 3; } if (Math.hypot(mx - cx, mz - cz) > hole) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    geo.setIndex(keep); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; E.scene.add(m); m.userData.height = hgt; return m;
}
// warm key / cool fill / back rim, all casting from the key only
export function rig3(E, { key = '#ffd8a8', keyI = 3, keyPos = [40, 60, 30], fill = '#9fb4d8', fillI = 0.8, rim = '#ffe6c4', rimI = 2.2, rimPos = [-40, 30, -60], target = [0, 0, 0], shadow = 60, hemi = 0.5 } = {}) {
  const k = new THREE.DirectionalLight(key, keyI); k.position.set(...keyPos); k.target.position.set(...target); k.castShadow = true;
  k.shadow.mapSize.set(4096, 4096); const sc = k.shadow.camera; sc.left = sc.bottom = -shadow; sc.right = sc.top = shadow; sc.near = 0.5; sc.far = 600; k.shadow.bias = -0.0004; k.shadow.normalBias = 0.02;
  E.scene.add(k); E.scene.add(k.target);
  const f = new THREE.DirectionalLight(fill, fillI); f.position.set(-keyPos[0], keyPos[1] * 0.5, -keyPos[2] * 0.3 + 20); E.scene.add(f);
  const r = new THREE.DirectionalLight(rim, rimI); r.position.set(...rimPos); E.scene.add(r);
  const h = new THREE.HemisphereLight('#cfdcff', '#6a5040', hemi); E.scene.add(h);
  return { key: k, fill: f, rim: r, hemi: h };
}
// clears the preset's own lights (E.light adds sun + hemi) so a shot can set its own rig
export function clearLights(E) { const rm = []; E.scene.traverse(o => { if (o.isLight) rm.push(o); }); rm.forEach(o => o.parent.remove(o)); }
// layered atmospheric haze: big soft cards at several depths, facing the camera
export function haze(E, { col = '#f3d2a8', at = [0, 0, 0], dists = [60, 120, 220, 360], y = 6, w = 900, op = 0.22 } = {}) {
  const t = E.canvasTex('nk_haze', 256, 256, (c, ww, hh) => { const g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,0.75)'); g.addColorStop(0.8, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0.6)'); c.fillStyle = g; c.fillRect(0, 0, ww, hh); });
  const cards = dists.map((d, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.12 * (1 + i * 0.4)), new THREE.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: op, depthWrite: false, fog: false }));
    E.scene.add(m); m.userData.d = d; m.userData.h = w * 0.12 * (1 + i * 0.4); return m; });
  E.updaters.push(() => { const cp = E.camera.position, dir = new THREE.Vector3(); E.camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
    cards.forEach(m => { m.position.set(cp.x + dir.x * m.userData.d, y + m.userData.h * 0.25, cp.z + dir.z * m.userData.d); m.lookAt(cp.x, m.position.y, cp.z); }); });
  return cards;
}
// floating dust motes in a light beam (foreground life)
export function motes(E, { at = [0, 1, 0], r = 1.5, n = 120, col = '#ffe8c0', size = 0.01 } = {}) {
  const pos = new Float32Array(n * 3), seedv = Array.from({ length: n }, () => [rnd(), rnd(), rnd()]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: E.softDot(), color: col, size, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  E.scene.add(pts);
  E.updaters.push((t, sec) => { seedv.forEach(([a, b, c2], i) => pos.set([at[0] + (a - 0.5) * 2 * r + Math.sin(sec * 0.3 + i) * r * 0.05, at[1] + ((b + sec * 0.02 * (0.5 + c2)) % 1 - 0.5) * r, at[2] + (c2 - 0.5) * 2 * r], i * 3)); g.attributes.position.needsUpdate = true; });
  return pts;
}
// farm world v2: relief terrain with patchwork tint, furrowed field, Sculta treeline / barn / farmhouse / fence, optional corn
export function farm2(E, { cx = 0, cz = 0, crops = false, mud = false, hole = 0, buildings = true, trees = true, lit = false } = {}) {
  const grass = TX.grass(E).clone(); grass.needsUpdate = true; grass.repeat.set(140, 140);
  const big = terrain(E, { size: 1600, seg: 200, field: [140, 130], cx, cz, depth: 0, hills: 9, mat: new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95, vertexColors: true }) });
  { const p = big.geometry.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), pal = ['#c8d49a', '#e6d39a', '#a9c48a', '#d8c08a', '#bcd08e', '#f0e2b0'];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const h = Math.abs(Math.sin(Math.floor(x / 70) * 12.9898 + Math.floor(z / 90) * 78.233) * 43758.5) % 1;
      c.set(Math.hypot(x - cx, z - cz) < 110 ? '#c4d496' : pal[Math.floor(h * pal.length)]); col.set([c.r, c.g, c.b], i * 3); }
    big.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  const soil = (mud ? TX.mud(E) : TX.soil(E)).clone(); soil.needsUpdate = true; soil.repeat.set(mud ? 30 : 5, mud ? 28 : 2.68);
  const fgeo = new THREE.PlaneGeometry(130, 120, 520, 480); fgeo.rotateX(-Math.PI / 2);
  const fp = fgeo.attributes.position;
  const fh = (x, z) => { const ex = Math.min(1, Math.min(65 - Math.abs(x), 60 - Math.abs(z)) / 2.5);
    return 0.04 + ex * ((mud ? 0.03 * Math.sin(x * 0.7) * Math.sin(z * 0.9) : (Math.sin(z / 1.4 * Math.PI * 2) * 0.5 + 0.5) * 0.16) + 0.025 * Math.sin(x * 2.1 + z * 1.3) * Math.sin(z * 3.1 - x)); };
  for (let i = 0; i < fp.count; i++) fp.setY(i, fh(fp.getX(i), fp.getZ(i)));
  if (hole) { const idx = fgeo.index.array, keep = []; for (let i = 0; i < idx.length; i += 3) { let mx = 0, mz = 0; for (let k = 0; k < 3; k++) { mx += fp.getX(idx[i + k]) / 3; mz += fp.getZ(idx[i + k]) / 3; } if (Math.hypot(mx, mz) > hole) keep.push(idx[i], idx[i + 1], idx[i + 2]); } fgeo.setIndex(keep); }
  fgeo.computeVertexNormals();
  const field = new THREE.Mesh(fgeo, new THREE.MeshStandardMaterial({ map: soil, roughness: mud ? 0.5 : 1.0, bumpMap: grainTex(E), bumpScale: 2 }));
  field.position.set(cx, 0, cz); field.receiveShadow = true; E.scene.add(field);
  if (hole) { const g = big.geometry, idx = g.index.array, p = g.attributes.position, keep = []; for (let i = 0; i < idx.length; i += 3) { let mx = 0, mz = 0; for (let k = 0; k < 3; k++) { mx += p.getX(idx[i + k]) / 3; mz += p.getZ(idx[i + k]) / 3; } if (Math.hypot(mx - cx, mz - cz) > hole + 10) keep.push(idx[i], idx[i + 1], idx[i + 2]); } g.setIndex(keep); }
  if (crops) { const items = []; for (let z = cz - 56; z < cz + 30; z += 1.4) for (let x = cx - 62; x < cx + 62; x += 0.75 + rnd() * 0.3) if (Math.abs(x - cx) > 2.8) items.push([x, z + (rnd() - 0.5) * 0.2, 0.75 + rnd() * 0.35, rnd() * 6.28, 0.12]);
    scatter(E, 'corn', items, { tint: 0.12 }); }
  if (trees) { const pines = [], oaks = [];
    for (let i = 0; i < 90; i++) pines.push([cx - 300 + i * 7 + rnd() * 5, cz - 72 - rnd() * 34, 0.9 + rnd() * 0.6, rnd() * 6.28]);
    for (let i = 0; i < 40; i++) pines.push([cx + 74 + rnd() * 40, cz - 70 + i * 4 + rnd() * 3, 0.9 + rnd() * 0.5, rnd() * 6.28]);
    for (let i = 0; i < 30; i++) oaks.push([cx - 80 - rnd() * 70, cz - 60 + rnd() * 140, 0.9 + rnd() * 0.5, rnd() * 6.28]);
    for (let i = 0; i < 14; i++) oaks.push([cx - 40 + rnd() * 140, cz + 105 + rnd() * 40, 0.9 + rnd() * 0.5, rnd() * 6.28]);
    // broadleaf treeline only (no stacked-cone pines): vary scale so the canopy line is uneven
    scatter(E, 'oak', [...pines.map(([x, z, s, r]) => [x, z, s * (0.8 + rnd() * 0.5), r]), ...oaks], { tint: 0.18 });
    // telephone poles + sagging wires along the road
    const poleM = new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 0.9 }), wireM = new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 0.6 });
    const tops = []; for (let x = cx - 150; x <= cx + 150; x += 32) { const pz = cz + 70; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 9, 8), poleM); p.position.set(x, 4.5, pz); p.rotation.z = (rnd() - 0.5) * 0.04; p.castShadow = true; E.scene.add(p);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 2.2), poleM); bar.position.set(x, 8.4, pz); E.scene.add(bar); tops.push([x, pz]); }
    for (let i = 0; i < tops.length - 1; i++) for (const dz of [-0.9, 0.9]) { const a = new THREE.Vector3(tops[i][0], 8.5, tops[i][1] + dz), b = new THREE.Vector3(tops[i + 1][0], 8.5, tops[i + 1][1] + dz), m = a.clone().lerp(b, 0.5); m.y -= 1.1;
      const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 16, 0.02, 4), wireM); E.scene.add(w); } }
  const fence = []; for (let x = cx - 66; x <= cx + 66; x += 3) fence.push([x, cz + 61, 1, 0]); scatter(E, 'fence', fence);
  // dirt road
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1400, 6, 200, 2), new THREE.MeshStandardMaterial({ color: '#b89a72', roughness: 1.0, bumpMap: grainTex(E), bumpScale: 1.5 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.06, cz + 66); road.receiveShadow = true; E.scene.add(road);
  let house = null, barnM = null;
  if (buildings) { barnM = sprop(E, 'barn', { pos: [cx + 50, 0, cz + 88], rotY: Math.PI }); house = sprop(E, 'farmhouse', { pos: [cx + 20, 0, cz + 92], rotY: Math.PI });
    if (lit) house.traverse(o => { if (o.isMesh && /glass/.test(o.material.name)) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffb04a'); o.material.emissiveIntensity = 2.2; } }); }
  field.userData.height = fh; field.userData.house = house; field.userData.barn = barnM;
  return field;
}

// sculpted cumulus: each cloud is a cluster of lumpy spheres, one instanced mesh for the whole layer, lit by the scene
export function cumulus(E, { n = 40, y = -40, spread = 900, size = 30, col = '#dfe6f4', flatBottom = true, seed = 1 } = {}) {
  const geo = new THREE.SphereGeometry(1, 28, 18), p = geo.attributes.position;
  for (let k = 0; k < p.count; k++) { const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), f = 1 + 0.08 * Math.sin(x * 7 + z * 5) + 0.05 * Math.sin(yy * 11 + x * 3); p.setXYZ(k, x * f, yy * f, z * f); } geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 1, metalness: 0, emissive: '#3a4a6a', emissiveIntensity: 0.12 });
  const per = 11, im = new THREE.InstancedMesh(geo, mat, n * per), M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let i = 0; const r = () => rnd();
  for (let c = 0; c < n; c++) { const cxp = (r() - 0.5) * spread, czp = (r() - 0.5) * spread, cy = y + (r() - 0.5) * 8, S = size * (0.6 + r() * 0.8);
    for (let k = 0; k < per; k++) { const a = (k / per) * 6.28 + r(), rr = k === 0 ? 0 : S * (0.35 + r() * 0.6), ss = S * (k === 0 ? 0.75 : 0.32 + r() * 0.3);
      v.set(cxp + Math.cos(a) * rr, cy + (k === 0 ? ss * 0.25 : ss * (0.1 + r() * 0.5)), czp + Math.sin(a) * rr * 0.6);
      sc.set(ss * (1.1 + r() * 0.4), ss * (flatBottom ? 0.7 : 1), ss); q.setFromEuler(new THREE.Euler(0, r() * 6, 0)); M.compose(v, q, sc); im.setMatrixAt(i++, M); } }
  im.count = i; im.castShadow = false; im.receiveShadow = true; E.scene.add(im); return im;
}
