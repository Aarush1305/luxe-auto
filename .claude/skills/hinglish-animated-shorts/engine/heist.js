// Heist / museum kit: Louvre courtyard + glass pyramid, palace facades with mansard roofs,
// Seine quay, Apollo Gallery interior, vitrines, crown jewels with sparkles, lift truck,
// scooters, stopwatch, police cars, airport, DNA lab, jail, gold question mark.
// Every builder takes the Engine (E). Units are metres; characters use h ~ 1.8.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const R = () => Math.random();
let seed = 4242; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- textures ----------
function tex(E, key, w, h, draw, rep = [1, 1]) {
  const t = E.canvasTex(key, w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}
const T = {
  limestone: (E) => tex(E, 'limestone', 512, 512, (c, w, h) => {
    c.fillStyle = '#ddd0b6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { const g = c.createRadialGradient(rnd() * w, rnd() * h, 0, rnd() * w, rnd() * h, 80 + rnd() * 120); g.addColorStop(0, `rgba(${rnd() < 0.5 ? '255,250,235' : '150,130,100'},0.18)`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    c.strokeStyle = 'rgba(110,95,70,0.45)'; c.lineWidth = 2;
    for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 48; x <= w; x += 96) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); }
    for (let i = 0; i < 7000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${rnd() * 0.08})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); }
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,70,40,0.12)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  }),
  slate: (E) => tex(E, 'slate', 256, 256, (c, w, h) => {
    c.fillStyle = '#56636f'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { c.fillStyle = `rgba(${rnd() < 0.5 ? '20,30,40' : '140,160,175'},${0.15 + rnd() * 0.2})`; c.fillRect(x, 0, 3, h); }
    for (let y = 0; y < h; y += 12) { c.fillStyle = 'rgba(20,25,30,0.25)'; c.fillRect(0, y, w, 1); }
  }),
  paving: (E, alpha = 0.62) => tex(E, 'paving' + alpha, 1024, 1024, (c, w, h) => {
    const s = 64;
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s * 2) {
      const ox = (y / s % 2) * s, l = 125 + rnd() * 35; c.fillStyle = `rgba(${l},${l - 4},${l - 12},${alpha + rnd() * 0.12})`; c.fillRect(x + ox, y, s * 2 - 3, s - 3);
      c.fillStyle = `rgba(255,255,255,${rnd() * 0.08})`; c.fillRect(x + ox + 4, y + 4, s * 2 - 12, 6); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '40,40,40' : '230,230,230'},${rnd() * 0.25})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); }
  }),
  parquet: (E) => tex(E, 'parquet', 1024, 1024, (c, w, h) => {
    const s = 64;
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
      const vert = ((x + y) / s) % 2 === 0;
      for (let k = 0; k < 4; k++) { const l = 0.5 + rnd() * 0.2; c.fillStyle = `rgba(${120 * l + 40},${70 * l + 20},${30 * l + 10},0.78)`;
        if (vert) c.fillRect(x + k * 16, y, 15, s - 1); else c.fillRect(x, y + k * 16, s - 1, 15); }
    }
    for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(40,20,5,${rnd() * 0.2})`; c.fillRect(rnd() * w, rnd() * h, 12, 1); }
  }),
  lattice: (E) => E.canvasTex('lattice', 1400, 1100, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 7; const n = 18, step = w / n;
    for (let i = -n; i <= n * 2; i++) { c.beginPath(); c.moveTo(i * step, h); c.lineTo(i * step + h * 0.9, 0); c.stroke(); c.beginPath(); c.moveTo(i * step, h); c.lineTo(i * step - h * 0.9, 0); c.stroke(); }
    c.lineWidth = 3; for (let y = 0; y < h; y += h / 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }),
  ceiling: (E) => tex(E, 'apolloCeil', 1024, 2048, (c, w, h) => {
    c.fillStyle = '#6b4a1e'; c.fillRect(0, 0, w, h);
    const panel = (x, y, pw, ph, oval) => {
      const g = c.createLinearGradient(x, y, x + pw, y + ph); g.addColorStop(0, '#f6d77a'); g.addColorStop(0.5, '#c8962e'); g.addColorStop(1, '#8a5e16');
      c.fillStyle = g; c.fillRect(x, y, pw, ph);
      c.fillStyle = '#5a3a10'; c.fillRect(x + 14, y + 14, pw - 28, ph - 28);
      const sky = c.createRadialGradient(x + pw / 2, y + ph / 2, 10, x + pw / 2, y + ph / 2, Math.max(pw, ph) * 0.6);
      sky.addColorStop(0, '#f8e2b0'); sky.addColorStop(0.45, '#9db4d0'); sky.addColorStop(1, '#4a5e7a');
      c.save(); c.beginPath(); if (oval) c.ellipse(x + pw / 2, y + ph / 2, pw / 2 - 24, ph / 2 - 24, 0, 0, 7); else c.rect(x + 22, y + 22, pw - 44, ph - 44); c.clip();
      c.fillStyle = sky; c.fillRect(x, y, pw, ph);
      for (let k = 0; k < 9; k++) { c.fillStyle = `rgba(${200 + rnd() * 55},${150 + rnd() * 80},${110 + rnd() * 60},0.7)`; c.beginPath(); c.ellipse(x + pw * (0.2 + rnd() * 0.6), y + ph * (0.2 + rnd() * 0.6), 20 + rnd() * 60, 12 + rnd() * 30, rnd() * 3, 0, 7); c.fill(); }
      for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(x + pw * rnd(), y + ph * rnd(), 60, 20, 0, 0, 7); c.fill(); }
      c.restore();
      c.strokeStyle = '#ffe9a8'; c.lineWidth = 6; if (oval) { c.beginPath(); c.ellipse(x + pw / 2, y + ph / 2, pw / 2 - 22, ph / 2 - 22, 0, 0, 7); c.stroke(); } else c.strokeRect(x + 20, y + 20, pw - 40, ph - 40);
    };
    // gilded stucco background with scrolls
    for (let i = 0; i < 1600; i++) { c.strokeStyle = `rgba(${230 + rnd() * 25},${180 + rnd() * 50},${80 + rnd() * 50},0.5)`; c.lineWidth = 2 + rnd() * 4; c.beginPath(); const x = rnd() * w, y = rnd() * h; c.arc(x, y, 6 + rnd() * 20, rnd() * 6, rnd() * 6 + 3); c.stroke(); }
    panel(w * 0.2, 60, w * 0.6, 440, true); panel(w * 0.15, 560, w * 0.7, 900, false); panel(w * 0.2, 1520, w * 0.6, 460, true);
    for (const y of [40, 520, 1490, 2010]) { c.fillStyle = '#f2cd6a'; c.fillRect(0, y, w, 16); }
    for (const x of [30, w - 70]) for (let y = 80; y < h; y += 170) { c.fillStyle = '#e8bd55'; c.beginPath(); c.arc(x + 20, y, 26, 0, 7); c.fill(); c.fillStyle = '#7a5018'; c.beginPath(); c.arc(x + 20, y, 12, 0, 7); c.fill(); }
  }),
  damask: (E, col = '#7a1a22') => tex(E, 'damask' + col, 512, 512, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,220,150,0.12)';
    for (let y = 0; y < h; y += 128) for (let x = (y / 128 % 2) * 64; x < w; x += 128) { c.beginPath(); c.ellipse(x, y, 26, 48, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x - 28, y + 30, 14, 26, 0.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 28, y + 30, 14, 26, -0.6, 0, 7); c.fill(); }
  }),
  portrait: (E, k) => E.canvasTex('portrait' + k, 256, 340, (c, w, h) => {
    const bg = c.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h / 2, w); bg.addColorStop(0, ['#6a5030', '#3a4a5a', '#5a3a2a', '#4a4a2a'][k % 4]); bg.addColorStop(1, '#140c06'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.fillStyle = ['#8a1a1a', '#1a2a6a', '#2a4a2a', '#6a1a4a'][k % 4]; c.beginPath(); c.moveTo(w * 0.15, h); c.quadraticCurveTo(w / 2, h * 0.45, w * 0.85, h); c.fill();
    c.fillStyle = '#e8c9a0'; c.beginPath(); c.ellipse(w / 2, h * 0.38, 38, 48, 0, 0, 7); c.fill();
    c.fillStyle = ['#d9d0c0', '#3a2a1a', '#e8e0d0', '#2a1a10'][k % 4]; c.beginPath(); c.ellipse(w / 2, h * 0.3, 52, 40, 0, Math.PI, 0); c.fill();
    c.fillStyle = 'rgba(255,240,200,0.25)'; c.fillRect(0, 0, w, 8);
  }),
  sparkle: (E) => E.canvasTex('sparkle', 128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineCap = 'round';
    for (const [a, l, lw] of [[0, 62, 4], [Math.PI / 2, 62, 4], [Math.PI / 4, 34, 2], [-Math.PI / 4, 34, 2]]) { c.lineWidth = lw; c.beginPath(); c.moveTo(64 - Math.cos(a) * l, 64 - Math.sin(a) * l); c.lineTo(64 + Math.cos(a) * l, 64 + Math.sin(a) * l); c.stroke(); }
  }),
  bokeh: (E) => E.canvasTex('bokehdisc', 128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 40, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.85, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); }),
};

// ---------- materials (cached per engine reset via E._hk) ----------
function M(E) {
  if (E._hk && E._hk.scene === E.scene) return E._hk;
  const env = (o) => ({ envMapIntensity: 1.6, ...o });
  E._hk = {
    scene: E.scene,
    stone: new THREE.MeshStandardMaterial({ map: T.limestone(E), roughness: 0.82 }),
    stoneLight: new THREE.MeshStandardMaterial({ color: '#efe4cc', roughness: 0.7 }),
    slate: new THREE.MeshStandardMaterial({ map: T.slate(E), roughness: 0.45, metalness: 0.35 }),
    glassWin: new THREE.MeshStandardMaterial(env({ color: '#23303c', metalness: 0.95, roughness: 0.06 })),
    glassWarm: new THREE.MeshStandardMaterial({ color: '#3a2a18', emissive: '#ffb860', emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.15 }),
    gold: new THREE.MeshStandardMaterial(env({ color: '#f2c255', metalness: 1, roughness: 0.18, envMapIntensity: 2.2 })),
    goldDark: new THREE.MeshStandardMaterial(env({ color: '#b98a2e', metalness: 1, roughness: 0.3 })),
    chrome: new THREE.MeshStandardMaterial(env({ color: '#e8ecf0', metalness: 1, roughness: 0.08, envMapIntensity: 2 })),
    steel: new THREE.MeshStandardMaterial(env({ color: '#8a9096', metalness: 0.9, roughness: 0.3 })),
    black: new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.4, metalness: 0.3 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#101010', roughness: 0.85 }),
    glass: new THREE.MeshStandardMaterial(env({ color: '#cfe6f2', metalness: 0.9, roughness: 0.02, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 2.5 })),
    velvet: new THREE.MeshStandardMaterial({ color: '#1a2350', roughness: 1 }),
    diamond: new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0, envMapIntensity: 3.5, flatShading: true, emissive: '#c8d8ff', emissiveIntensity: 0.25 }),
    emerald: new THREE.MeshStandardMaterial({ color: '#0f9a5a', metalness: 0.6, roughness: 0.02, envMapIntensity: 3, flatShading: true, emissive: '#0a5a30', emissiveIntensity: 0.5 }),
    sapphire: new THREE.MeshStandardMaterial({ color: '#1838b8', metalness: 0.6, roughness: 0.02, envMapIntensity: 3, flatShading: true, emissive: '#0a1a70', emissiveIntensity: 0.55 }),
    pearl: new THREE.MeshStandardMaterial({ color: '#f4efe6', metalness: 0.2, roughness: 0.15, envMapIntensity: 2 }),
    sparkle: T.sparkle(E),
  };
  return E._hk;
}
export const mats = M;

// wet glossy floor: a Reflector under a semi-transparent paving texture
export function wetFloor(E, { size = [400, 400], pos = [0, 0, 0], tint = 0x8a9098, overlay = 'paving', rep = [40, 40], res = [768, 1365], opacity = 1 } = {}) {
  const ref = new Reflector(new THREE.PlaneGeometry(size[0], size[1]), { textureWidth: res[0], textureHeight: res[1], color: tint });
  ref.rotation.x = -Math.PI / 2; ref.position.set(pos[0], pos[1], pos[2]); E.scene.add(ref); E.reflectors.push(ref);
  if (overlay) {
    const t = (overlay === 'parquet' ? T.parquet(E) : T.paving(E)).clone(); t.needsUpdate = true; t.repeat.set(...rep);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity, roughness: 0.35, metalness: 0.1, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(pos[0], pos[1] + 0.01, pos[2]); m.receiveShadow = true; E.scene.add(m);
  }
  return ref;
}

// ---------- glass pyramid ----------
export function pyramid(E, { base = 35, h = 21.6, pos = [0, 0, 0], glow = 0.6 } = {}) {
  const k = M(E), g = new THREE.Group(), hb = base / 2;
  const apex = new THREE.Vector3(0, h, 0);
  const corners = [[-hb, hb], [hb, hb], [hb, -hb], [-hb, -hb]].map(([x, z]) => new THREE.Vector3(x, 0, z));
  const glass = new THREE.MeshStandardMaterial({ color: '#a9c4d6', metalness: 1, roughness: 0.03, transparent: true, opacity: 0.5, envMapIntensity: 2.8, side: THREE.DoubleSide, depthWrite: false });
  const frame = new THREE.MeshStandardMaterial({ map: T.lattice(E), alphaMap: T.lattice(E), transparent: true, alphaTest: 0.35, color: '#c9d2da', metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide, envMapIntensity: 1.8 });
  for (let i = 0; i < 4; i++) {
    const a = corners[i], b = corners[(i + 1) % 4];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([a.x, a.y, a.z, b.x, b.y, b.z, apex.x, apex.y, apex.z], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, glass)); const f = new THREE.Mesh(geo, frame); f.scale.setScalar(1.002); g.add(f);
  }
  // ridges + base frame
  const bar = (p, q, r = 0.18) => { const d = q.clone().sub(p); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), k.steel); m.position.copy(p).add(q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(m); };
  corners.forEach((c, i) => { bar(c, apex, 0.25); bar(c, corners[(i + 1) % 4], 0.3); });
  // warm interior: hall light + escalator glow seen through glass
  const inner = new THREE.Mesh(new THREE.ConeGeometry(hb * 1.3, h * 0.9, 4), new THREE.MeshBasicMaterial({ color: '#ffcf8a', transparent: true, opacity: 0.18 * glow, depthWrite: false }));
  inner.rotation.y = Math.PI / 4; inner.position.y = h * 0.45; g.add(inner);
  const pl = new THREE.PointLight('#ffd49a', 400 * glow, 60, 1.5); pl.position.set(0, 4, 0); g.add(pl);
  const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(base * 0.9, base * 0.9), new THREE.MeshBasicMaterial({ color: '#ffdca8', transparent: true, opacity: 0.35 * glow })); floorGlow.rotation.x = -Math.PI / 2; floorGlow.position.y = 0.05; g.add(floorGlow);
  g.position.set(...pos); E.scene.add(g); return g;
}

// ---------- palace facade (French classical: rusticated base, pilasters, arched windows, mansard roof) ----------
export function facade(E, { len = 120, floors = 3, depth = 16, pos = [0, 0, 0], rotY = 0, pavilions = [], warm = 0.35, balcony = null } = {}) {
  const k = M(E), g = new THREE.Group(), fh = 6.2, H = floors * fh + 1.5, bay = 5;
  const stoneM = k.stone.clone(); stoneM.map = k.stone.map.clone(); stoneM.map.needsUpdate = true; stoneM.map.repeat.set(len / 10, H / 10);
  const body = new THREE.Mesh(new THREE.BoxGeometry(len, H, depth), stoneM); body.position.y = H / 2; g.add(body);
  const nb = Math.floor(len / bay), x0 = -len / 2 + (len - nb * bay) / 2 + bay / 2;
  const dummy = new THREE.Object3D();
  const inst = (geo, mat, n, fn) => { const m = new THREE.InstancedMesh(geo, mat, n); let i = 0; fn((x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => { dummy.position.set(x, y, z); dummy.scale.set(sx, sy, sz); dummy.rotation.set(0, ry, 0); dummy.updateMatrix(); m.setMatrixAt(i++, dummy.matrix); }); m.count = i; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const winGeo = new THREE.PlaneGeometry(2.1, 3.6); const archTop = new THREE.CircleGeometry(1.05, 16, 0, Math.PI);
  const warmMat = k.glassWarm.clone(); warmMat.emissiveIntensity = warm;
  const nW = nb * floors;
  // windows: mix of reflective glass and warm-lit
  inst(winGeo, k.glassWin, nW, (put) => { for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) if ((b * 7 + f * 3) % 5 !== 0) put(x0 + b * bay, f * fh + 3.3, depth / 2 + 0.02); });
  inst(winGeo, warmMat, nW, (put) => { for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) if ((b * 7 + f * 3) % 5 === 0) put(x0 + b * bay, f * fh + 3.3, depth / 2 + 0.02); });
  inst(archTop, k.glassWin, nW, (put) => { for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) put(x0 + b * bay, f * fh + 5.1, depth / 2 + 0.02); });
  // window surrounds, sills, keystones, mullions
  const frameGeo = new THREE.BoxGeometry(2.7, 0.3, 0.35);
  inst(frameGeo, k.stoneLight, nW * 2, (put) => { for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) { put(x0 + b * bay, f * fh + 1.35, depth / 2 + 0.15); put(x0 + b * bay, f * fh + 6.35, depth / 2 + 0.12, 0.9, 1, 1); } });
  inst(new THREE.BoxGeometry(0.28, 4.9, 0.3), k.stoneLight, nW * 2, (put) => { for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) for (const s of [-1, 1]) put(x0 + b * bay + s * 1.25, f * fh + 3.8, depth / 2 + 0.14); });
  inst(new THREE.BoxGeometry(0.5, 0.7, 0.4), k.stoneLight, nW, (put) => { for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) put(x0 + b * bay, f * fh + 6.25, depth / 2 + 0.2); });
  inst(new THREE.BoxGeometry(0.08, 3.6, 0.06), k.black, nW, (put) => { for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) put(x0 + b * bay, f * fh + 3.3, depth / 2 + 0.06); });
  inst(new THREE.BoxGeometry(2.1, 0.07, 0.06), k.black, nW * 2, (put) => { for (let f = 0; f < floors; f++) for (let b = 0; b < nb; b++) for (const yy of [2.3, 4.0]) put(x0 + b * bay, f * fh + yy, depth / 2 + 0.06); });
  // pilasters with capitals between bays (upper floors), rusticated ground floor bands
  inst(new THREE.BoxGeometry(0.8, fh * (floors - 1), 0.45), k.stoneLight, nb + 1, (put) => { for (let b = 0; b <= nb; b++) put(x0 - bay / 2 + b * bay, fh + fh * (floors - 1) / 2, depth / 2 + 0.22); });
  inst(new THREE.BoxGeometry(1.2, 0.6, 0.7), k.stoneLight, nb + 1, (put) => { for (let b = 0; b <= nb; b++) put(x0 - bay / 2 + b * bay, H - 1.6, depth / 2 + 0.3); });
  for (let y = 0.6; y < fh; y += 0.9) { const band = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.1), k.black); band.material = new THREE.MeshStandardMaterial({ color: '#8a7a5e', roughness: 1 }); band.position.set(0, y, depth / 2 + 0.03); g.add(band); }
  // cornices
  for (const [y, d, hh] of [[fh, 0.8, 0.45], [H - 1, 1.5, 0.9], [H - 0.2, 1.9, 0.4]]) { const cr = new THREE.Mesh(new THREE.BoxGeometry(len + 0.6, hh, depth + d), k.stoneLight); cr.position.y = y; cr.castShadow = true; g.add(cr); }
  // balustrade on the roof line
  inst(new THREE.CylinderGeometry(0.12, 0.16, 0.9, 6), k.stoneLight, Math.floor(len / 0.5), (put) => { for (let x = -len / 2 + 0.3; x < len / 2; x += 0.5) put(x, H + 0.45, depth / 2 + 0.5); });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.25, 0.5), k.stoneLight); rail.position.set(0, H + 1, depth / 2 + 0.5); g.add(rail);
  // mansard roof: steep slate slope + dormers + chimneys
  const rh = 7.5, sh = new THREE.Shape(); sh.moveTo(-depth / 2, 0); sh.lineTo(-depth / 2 + 2.2, rh * 0.85); sh.lineTo(-depth / 2 + 4.5, rh); sh.lineTo(depth / 2 - 4.5, rh); sh.lineTo(depth / 2 - 2.2, rh * 0.85); sh.lineTo(depth / 2, 0); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-len / 2, 0, 0);
  const sl = k.slate.clone(); sl.map = k.slate.map.clone(); sl.map.needsUpdate = true; sl.map.repeat.set(0.08, 0.15);
  const roof = new THREE.Mesh(rg, sl); roof.position.y = H; roof.castShadow = true; g.add(roof);
  inst(new THREE.BoxGeometry(1.6, 2.4, 1.6), k.stoneLight, nb, (put) => { for (let b = 0; b < nb; b++) put(x0 + b * bay, H + 1.8, depth / 2 - 0.8); });
  inst(new THREE.PlaneGeometry(1.0, 1.6), k.glassWin, nb, (put) => { for (let b = 0; b < nb; b++) put(x0 + b * bay, H + 1.8, depth / 2 + 0.02); });
  inst(new THREE.ConeGeometry(1.25, 1.1, 3), k.slate, nb, (put) => { for (let b = 0; b < nb; b++) put(x0 + b * bay, H + 3.5, depth / 2 - 0.8, 1, 1, 0.6, Math.PI / 6); });
  inst(new THREE.BoxGeometry(1.2, 3, 2.4), k.stoneLight, Math.floor(nb / 3), (put) => { for (let b = 1; b < nb; b += 3) put(x0 + b * bay, H + rh + 1.2, 0); });
  // ridge cresting (gold)
  const crest = new THREE.Mesh(new THREE.BoxGeometry(len - 9, 0.25, 0.25), k.goldDark); crest.position.set(0, H + rh + 0.1, 0); g.add(crest);
  // pavilions: taller blocks with square domed roofs, sculpture pediment
  for (const px of pavilions) {
    const pw = 22, ph = H + 4, pv = new THREE.Group(); pv.position.x = px;
    const pm = stoneM.clone(); pm.map = stoneM.map.clone(); pm.map.needsUpdate = true; pm.map.repeat.set(2, 3);
    const pb = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, depth + 3), pm); pb.position.y = ph / 2; pv.add(pb);
    for (let i = -1; i <= 1; i++) for (let f = 0; f < floors; f++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.2), f === 1 ? warmMat : k.glassWin); w.position.set(i * 6, f * fh + 3.6, depth / 2 + 1.52); pv.add(w);
      const a = new THREE.Mesh(new THREE.CircleGeometry(1.2, 16, 0, Math.PI), k.glassWin); a.position.set(i * 6, f * fh + 5.7, depth / 2 + 1.52); pv.add(a); }
    for (const s of [-1, 1]) for (const xx of [3, 9]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, fh * 2, 14), k.stoneLight); col.position.set(s * xx, fh * 2, depth / 2 + 2); col.castShadow = true; pv.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 1.5), k.stoneLight); cap.position.set(s * xx, fh * 3 + 0.1, depth / 2 + 2); pv.add(cap); }
    const ped = new THREE.Shape(); ped.moveTo(-9, 0); ped.lineTo(9, 0); ped.lineTo(0, 4); ped.closePath();
    const pg = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 1.2, bevelEnabled: false }), k.stoneLight); pg.position.set(0, ph, depth / 2 + 1); pv.add(pg);
    const tym = new THREE.Mesh(new THREE.ShapeGeometry(ped), new THREE.MeshStandardMaterial({ color: '#c9b894', roughness: 0.9 })); tym.scale.setScalar(0.8); tym.position.set(0, ph + 0.4, depth / 2 + 2.25); pv.add(tym);
    for (let i = -2; i <= 2; i++) { const fig = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.2 - Math.abs(i) * 0.25, 4, 8), k.stoneLight); fig.position.set(i * 1.6, ph + 1.2 - Math.abs(i) * 0.2, depth / 2 + 2.4); pv.add(fig); }
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(4, pw * 0.62, 11, 4, 1), sl); dome.rotation.y = Math.PI / 4; dome.position.y = ph + 5.5; dome.castShadow = true; pv.add(dome);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 3, 8), k.goldDark); lan.position.y = ph + 12.5; pv.add(lan);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.4, 4, 8), k.stoneLight); st.position.set(s * 10, ph + 1.2, depth / 2 + 1.5); pv.add(st); }
    g.add(pv);
  }
  // balcony (Apollo Gallery style): stone slab + gilded railing at one bay on floor 1
  if (balcony) { const bx = balcony.x ?? 0, by = fh + 0.2;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(balcony.w ?? 14, 0.5, 2.2), k.stoneLight); slab.position.set(bx, by, depth / 2 + 1.1); slab.castShadow = true; g.add(slab);
    for (let x = -(balcony.w ?? 14) / 2 + 0.3; x < (balcony.w ?? 14) / 2; x += 0.4) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 5), k.black); b.position.set(bx + x, by + 0.8, depth / 2 + 2.1); g.add(b); }
    const hr = new THREE.Mesh(new THREE.BoxGeometry(balcony.w ?? 14, 0.1, 0.12), k.goldDark); hr.position.set(bx, by + 1.35, depth / 2 + 2.1); g.add(hr);
    g.userData.balcony = new THREE.Vector3(bx, by, depth / 2 + 1.1);
  }
  g.position.set(...pos); g.rotation.y = rotY; g.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow || false; o.receiveShadow = true; } }); E.scene.add(g); g.userData.H = H; g.userData.fh = fh; return g;
}

// ---------- Louvre courtyard (Cour Napoleon) ----------
export function louvreCourt(E, { wet = true, crowdN = 40, glow = 0.7, extras = true } = {}) {
  if (wet) wetFloor(E, { size: [420, 420], rep: [70, 70], tint: 0x9aa4ae });
  const P = pyramid(E, { glow });
  // three small pyramids
  for (const [x, z] of [[-26, 10], [26, 10], [0, 30]]) pyramid(E, { base: 7, h: 4.4, pos: [x, 0, z], glow: 0.3 });
  // triangular basins edged with granite + fountain jets
  const k = M(E), edge = new THREE.MeshStandardMaterial({ color: '#4a4f55', metalness: 0.4, roughness: 0.25 });
  for (const [a, d] of [[0, 30], [Math.PI / 2, 30], [-Math.PI / 2, 30], [Math.PI, 0]]) { if (d === 0) continue;
    const x = Math.sin(a) * d, z = Math.cos(a) * d; const tri = new THREE.Mesh(new THREE.TorusGeometry(9, 0.25, 4, 3), edge); tri.rotation.x = Math.PI / 2; tri.rotation.z = a + Math.PI / 2; tri.position.set(x, 0.2, z); E.scene.add(tri); }
  if (extras) {
    const jets = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = 28 + (i % 3) * 3; const j = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.8, 6), new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.55 })); j.position.set(Math.sin(a) * r, 0.9, Math.cos(a) * r); E.scene.add(j); jets.push(j); }
    E.updaters.push((t, s) => jets.forEach((j, i) => { j.scale.y = 0.8 + 0.25 * Math.sin(s * 6 + i); }));
    // lamp posts with warm lanterns
    for (let i = 0; i < 10; i++) { const x = -45 + i * 10, z = 52; lampPost(E, x, z); }
  }
  // palace wings forming a U around the court
  facade(E, { len: 190, floors: 3, pos: [0, 0, -95], pavilions: [0, -70, 70] });
  facade(E, { len: 150, floors: 3, pos: [-95, 0, -10], rotY: Math.PI / 2, pavilions: [-40, 40] });
  facade(E, { len: 150, floors: 3, pos: [95, 0, -10], rotY: -Math.PI / 2, pavilions: [-40, 40] });
  if (crowdN) E.crowd(crowdN, { center: [0, 0, 55], spread: [70, 26], types: ['tourist', 'tourist2', 'tourist', 'woman', 'villager'], h: 1.75, expr: ['happy', 'neutral', 'grin', 'happy'], pose: ['down', 'hold', 'point_up', 'down'] });
  return P;
}
export function lampPost(E, x, z, h = 4.5) {
  const k = M(E), g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, h, 8), k.black); p.position.y = h / 2; g.add(p);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.6, 8), k.black); base.position.y = 0.3; g.add(base);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.16, 0.6, 6), new THREE.MeshBasicMaterial({ color: '#ffe2a8' })); lamp.position.y = h + 0.25; g.add(lamp);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.35, 6), k.black); cap.position.y = h + 0.7; g.add(cap);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.softDot(), color: '#ffcf80', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); gl.position.y = h + 0.25; gl.scale.set(2, 2, 1); g.add(gl);
  g.position.set(x, 0, z); E.scene.add(g); return g;
}

// ---------- Paris backdrop: Haussmann blocks, Eiffel tower silhouette, plane trees ----------
export function parisSkyline(E, { z = -260, n = 26, eiffel = [-160, -420] } = {}) {
  const cols = ['#e8dcc2', '#dccfb2', '#efe5cf', '#d4c6a6'];
  for (let i = 0; i < n; i++) {
    const w = 18 + rnd() * 14, h = 18 + rnd() * 8, x = -260 + i * 22 + rnd() * 6;
    const f = facade(E, { len: w, floors: 4, depth: 14, pos: [x, 0, z - rnd() * 30], warm: 0.6 }); f.scale.y = h / (f.userData.H + 6);
  }
  if (eiffel) {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#6a4f3a', metalness: 0.6, roughness: 0.5 });
    const leg = (sx, sz) => { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(sx * (22 * Math.pow(1 - u, 2.2) + 1.2), u * 120, sz * (22 * Math.pow(1 - u, 2.2) + 1.2))); }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 1.4, 6), m); g.add(tube); };
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) leg(sx, sz);
    for (const [y, s] of [[22, 30], [58, 14]]) { const d = new THREE.Mesh(new THREE.BoxGeometry(s, 2.5, s), m); d.position.y = y; g.add(d); }
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.8, 40, 6), m); sp.position.y = 140; g.add(sp);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff4030' })); bl.position.y = 161; g.add(bl);
    g.position.set(eiffel[0], 0, eiffel[1]); E.scene.add(g);
  }
}
export function planeTree(E, x, z, s = 1) {
  const g = new THREE.Group();
  const bark = new THREE.MeshStandardMaterial({ color: '#9a9078', roughness: 0.9 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.45 * s, 6 * s, 8), bark); tr.position.y = 3 * s; g.add(tr);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((2.4 + rnd()) * s, 1), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.18 + rnd() * 0.06, 0.45, 0.32 + rnd() * 0.1), roughness: 0.9, flatShading: true }));
    b.position.set((rnd() - 0.5) * 4 * s, (6.5 + rnd() * 2.5) * s, (rnd() - 0.5) * 4 * s); b.castShadow = true; g.add(b); }
  g.position.set(x, 0, z); E.scene.add(g); return g;
}

// ---------- Seine quay: south facade with the Apollo balcony, road, river ----------
// Facade front faces +z at z=0. Road z 4..16, quay wall, river from z=22.
export function seineQuay(E, { river = true, trees = true, skyline = true } = {}) {
  const fac = facade(E, { len: 260, floors: 3, pos: [0, 0, -8], pavilions: [-60, 60], balcony: { x: 0, w: 16 } });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(600, 14), new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: 0.35, metalness: 0.25, envMapIntensity: 1.4 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, 9); road.receiveShadow = true; E.scene.add(road);
  for (let x = -300; x < 300; x += 6) { const d = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.18), new THREE.MeshBasicMaterial({ color: '#e8e4d8' })); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.03, 9); E.scene.add(d); }
  const walk = new THREE.Mesh(new THREE.BoxGeometry(600, 0.25, 4), new THREE.MeshStandardMaterial({ map: (() => { const t = T.paving(E, 0.95).clone(); t.needsUpdate = true; t.repeat.set(120, 1); return t; })(), roughness: 0.5 })); walk.position.set(0, 0.12, 2); walk.receiveShadow = true; E.scene.add(walk);
  const walk2 = walk.clone(); walk2.position.z = 17.5; E.scene.add(walk2);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(600, 1.1, 0.8), M(E).stoneLight); parapet.position.set(0, 0.55, 19.8); E.scene.add(parapet);
  if (river) { const w = new Reflector(new THREE.PlaneGeometry(600, 200), { textureWidth: 768, textureHeight: 1365, color: 0x5d7480 }); w.rotation.x = -Math.PI / 2; w.position.set(0, -3, 120); E.scene.add(w); E.reflectors.push(w);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(600, 3.2, 1), M(E).stone); wallR.position.set(0, -1.5, 20.3); E.scene.add(wallR); }
  if (trees) for (let x = -140; x < 140; x += 12) planeTree(E, x + rnd() * 2, 18.3, 0.9 + rnd() * 0.2);
  if (skyline) { parisSkyline(E, { z: 250, n: 22, eiffel: [-220, 520] }); }
  for (let x = -100; x < 100; x += 16) lampPost(E, x, 15.8, 5);
  return fac;
}

// ---------- vehicles ----------
// furniture-lift truck: cab + bed + inclined ladder rails with a moving platform (basket)
// Detailed European cab-over truck carrying a furniture lift (aluminium ladder + platform).
// Local axes: +x = front of the truck, y up, z = width. Footprint x -4.1..5.15, width 2.5.
// Interface kept: userData.setLift(u), .platform, .tilt; ladder pivot at local (-2.8, 1.3, 0).
export function liftTruck(E, { pos = [0, 0, 9], rotY = 0, angle = 1.05, len = 13, lift = 0, paint: paintCol = '#f3f3ef' } = {}) {
  const k = M(E), g = new THREE.Group();
  const env = E.scene.environment;
  const P = (o) => new THREE.MeshPhysicalMaterial({ envMap: env, envMapIntensity: 1.6, ...o });
  const paint = P({ color: paintCol, metalness: 0.15, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 });
  const navy = P({ color: '#1f3a78', metalness: 0.2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
  const plastic = new THREE.MeshStandardMaterial({ color: '#202225', roughness: 0.55, metalness: 0.1 });
  const trim = new THREE.MeshStandardMaterial({ color: '#2c2f33', roughness: 0.35, metalness: 0.4 });
  const alu = P({ color: '#c9ced3', metalness: 0.95, roughness: 0.24 });
  const aluDark = P({ color: '#9aa1a8', metalness: 0.9, roughness: 0.32 });
  const glass = P({ color: '#1a252e', metalness: 0.1, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02, reflectivity: 1, envMapIntensity: 2.6 });
  const lensW = new THREE.MeshStandardMaterial({ color: '#fff8e6', emissive: '#fff1cc', emissiveIntensity: 1.4, roughness: 0.1 });
  const amber = new THREE.MeshStandardMaterial({ color: '#ffae2a', emissive: '#ff8a00', emissiveIntensity: 0.6, roughness: 0.15 });
  const red = new THREE.MeshStandardMaterial({ color: '#d0141e', emissive: '#a00008', emissiveIntensity: 0.7, roughness: 0.15 });
  const orange = P({ color: '#f39a12', metalness: 0.3, roughness: 0.3, clearcoat: 0.8 });
  const tire = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.9 });
  const add = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const rbox = (w, h, d, r, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, r);

  // ---- chassis: two C-rails, cross members, underrun guards ----
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(9.0, 0.32, 0.12), k.black, 0.4, 0.78, s * 0.48);
  for (const x of [-3.6, -2.2, -0.6, 1.2, 2.8]) add(new THREE.BoxGeometry(0.14, 0.22, 0.96), k.black, x, 0.78, 0);
  for (const s of [-1, 1]) { for (const y of [0.55, 0.8]) add(rbox(3.0, 0.08, 0.05, 0.02), alu, 0.85, y, s * 1.2);
    for (const x of [-0.5, 0.85, 2.2]) add(new THREE.BoxGeometry(0.05, 0.4, 0.05), k.black, x, 0.7, s * 1.17); }

  // ---- cab (cab-over, flat front, slight rake) ----
  const cab = new THREE.Group(); cab.position.set(3.85, 0, 0); g.add(cab);
  add(rbox(2.3, 2.15, 2.46, 0.16, 4), paint, 0, 2.0, 0, cab);                // main shell
  add(rbox(2.0, 0.55, 2.3, 0.2, 4), paint, -0.1, 3.28, 0, cab);              // roof / sleeper bump
  add(rbox(1.2, 0.18, 2.2, 0.08), navy, -0.25, 3.62, 0, cab);                 // roof deflector base
  add(rbox(0.5, 0.7, 2.46, 0.12), navy, -1.0, 1.25, 0, cab);                  // cab rear lower panel
  const ws = add(rbox(0.06, 1.05, 2.18, 0.025), glass, 1.165, 2.52, 0, cab); ws.rotation.z = 0.08; // windscreen
  const wsr = add(rbox(0.05, 1.16, 2.3, 0.04), trim, 1.145, 2.52, 0, cab); wsr.rotation.z = 0.08;  // rubber surround
  add(rbox(0.05, 0.12, 2.2, 0.03), trim, 1.17, 3.12, 0, cab);                 // sun visor
  for (const z of [-0.45, 0.45]) { const wp = add(new THREE.BoxGeometry(0.03, 0.75, 0.025), k.black, 1.21, 2.25, z, cab); wp.rotation.x = z > 0 ? 0.9 : 0.75; }
  for (const s of [-1, 1]) {
    const side = add(rbox(1.25, 0.9, 0.04, 0.03), glass, 0.3, 2.55, s * 1.235, cab);
    add(rbox(1.33, 0.98, 0.03, 0.04), trim, 0.3, 2.55, s * 1.228, cab);
    add(new THREE.BoxGeometry(0.02, 1.85, 0.01), k.black, -0.42, 1.98, s * 1.236, cab);   // door shut line
    add(new THREE.BoxGeometry(1.5, 0.02, 0.01), k.black, 0.33, 1.05, s * 1.236, cab);
    add(rbox(0.22, 0.05, 0.05, 0.02), k.chrome, -0.2, 1.95, s * 1.255, cab);             // door handle
    for (const y of [0.45, 0.85]) add(rbox(0.55, 0.06, 0.32, 0.02), alu, 0.6, y, s * 1.12, cab); // steps
    // mirrors on arms
    const arm = add(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), k.black, 1.0, 2.85, s * 1.42, cab); arm.rotation.x = Math.PI / 2;
    add(rbox(0.12, 0.62, 0.24, 0.05), plastic, 1.02, 2.62, s * 1.66, cab);
    add(new THREE.BoxGeometry(0.02, 0.54, 0.18), k.chrome, 0.95, 2.62, s * 1.66, cab);
    add(rbox(0.1, 0.22, 0.2, 0.04), plastic, 1.04, 2.12, s * 1.62, cab);
    // amber side repeater + roof marker
    add(rbox(0.12, 0.06, 0.03, 0.015), amber, 0.9, 1.45, s * 1.24, cab);
  }
  for (const z of [-0.7, -0.35, 0.35, 0.7]) add(rbox(0.08, 0.06, 0.14, 0.02), amber, 0.4, 3.73, z, cab);
  // grille, badge, bumper, lights
  add(rbox(0.06, 0.82, 1.7, 0.04), trim, 1.17, 1.45, 0, cab);
  for (let i = 0; i < 6; i++) add(rbox(0.04, 0.05, 1.6, 0.02), k.chrome, 1.2, 1.12 + i * 0.13, 0, cab);
  add(rbox(0.04, 0.16, 0.5, 0.05), k.chrome, 1.21, 1.95, 0, cab);
  add(rbox(0.4, 0.42, 2.5, 0.08), plastic, 1.05, 0.68, 0, cab);              // bumper
  add(rbox(0.04, 0.12, 0.6, 0.02), new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.4 }), 1.26, 0.7, 0, cab); // plate
  add(rbox(0.03, 0.1, 0.58, 0.01), new THREE.MeshStandardMaterial({ color: '#1b3d9c', roughness: 0.4 }), 1.27, 0.7, -0.27, cab).scale.z = 0.1;
  for (const s of [-1, 1]) {
    add(rbox(0.08, 0.3, 0.56, 0.06), k.chrome, 1.19, 1.28, s * 0.98, cab);   // headlight housing
    add(rbox(0.04, 0.2, 0.22, 0.05), lensW, 1.23, 1.3, s * 1.08, cab);
    add(rbox(0.04, 0.2, 0.18, 0.05), lensW, 1.23, 1.3, s * 0.84, cab);
    add(rbox(0.04, 0.08, 0.14, 0.02), amber, 1.23, 1.12, s * 1.1, cab);
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 16), lensW, 1.27, 0.66, s * 0.95, cab).rotation.z = Math.PI / 2;
  }
  // ---- wheels: tyre + steel rim + lug nuts; front single, rear dual ----
  const tyreGeo = new THREE.LatheGeometry([[0.3, -0.16], [0.44, -0.17], [0.5, -0.12], [0.52, -0.05], [0.52, 0.05], [0.5, 0.12], [0.44, 0.17], [0.3, 0.16]].map(([r, y]) => new THREE.Vector2(r, y)), 28);
  const rimGeo = new THREE.LatheGeometry([[0.0, 0.17], [0.12, 0.17], [0.15, 0.12], [0.28, 0.1], [0.31, 0.16], [0.31, -0.1]].map(([r, y]) => new THREE.Vector2(r, y)), 28);
  const nutGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.05, 6);
  const wheelPivots = new Set(), spinners = [], steerers = [];
  const wheel = (x, z, dual) => { const s = Math.sign(z);
    for (const d of dual ? [0, 0.34] : [0]) { const piv = new THREE.Group(); piv.position.set(x, 0.52, z - s * d); g.add(piv); wheelPivots.add(piv);
      const w = new THREE.Group(); w.rotation.x = s * Math.PI / 2; piv.add(w); spinners.push([w, s]); if (!dual) steerers.push(piv);
      add(tyreGeo, tire, 0, 0, 0, w); add(rimGeo, d ? aluDark : alu, 0, 0, 0, w);
      if (!d) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(nutGeo, k.chrome, Math.cos(a) * 0.2, 0.17, Math.sin(a) * 0.2, w); } }
    // mudguard arch
    const arch = add(new THREE.CylinderGeometry(0.62, 0.62, dual ? 0.66 : 0.4, 24, 1, true, Math.PI * 0.5, Math.PI), plastic, x, 0.52, z - s * (dual ? 0.17 : 0)); arch.rotation.x = Math.PI / 2; arch.rotation.y = Math.PI / 2; arch.material = plastic;
    if (dual) add(rbox(0.04, 0.42, 0.62, 0.02), k.black, x - 0.68, 0.38, z - s * 0.17);  // mud flap
  };
  for (const s of [-1, 1]) { wheel(3.75, s * 1.06, false); wheel(-1.75, s * 1.06, true); wheel(-3.0, s * 1.06, true); }
  // fuel tank, battery box, exhaust
  const tank = add(new THREE.CylinderGeometry(0.3, 0.3, 1.2, 24), alu, 1.5, 0.75, 0.82); tank.rotation.z = Math.PI / 2;
  for (const x of [1.05, 1.95]) { const st = add(new THREE.TorusGeometry(0.31, 0.02, 6, 24), k.black, x, 0.75, 0.82); st.rotation.y = Math.PI / 2; }
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 12), k.chrome, 1.0, 1.0, 0.82);
  add(rbox(0.9, 0.5, 0.45, 0.04), k.black, 1.5, 0.72, -0.85);
  add(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 12), k.chrome, 2.6, 2.0, -1.0);

  // ---- body: flatbed with ribbed aluminium dropsides + lift mount ----
  add(rbox(6.4, 0.16, 2.48, 0.03), aluDark, -0.8, 1.06, 0);
  for (const s of [-1, 1]) { add(rbox(6.4, 0.42, 0.06, 0.02), alu, -0.8, 1.34, s * 1.22);
    for (let x = -3.9; x < 2.3; x += 0.42) add(new THREE.BoxGeometry(0.03, 0.4, 0.02), aluDark, x, 1.34, s * 1.255);
    // red/white reflective chevrons along the base
    for (let i = 0; i < 14; i++) add(new THREE.BoxGeometry(0.22, 0.12, 0.01), i % 2 ? red : new THREE.MeshStandardMaterial({ color: '#f6f6f6', emissive: '#555', roughness: 0.2 }), -3.85 + i * 0.23, 1.0, s * 1.25); }
  add(rbox(0.06, 0.42, 2.48, 0.02), alu, -4.0, 1.34, 0);
  for (const s of [-1, 1]) { add(rbox(0.06, 0.16, 0.32, 0.03), red, -4.06, 0.82, s * 0.95); add(rbox(0.06, 0.1, 0.12, 0.03), amber, -4.06, 0.82, s * 0.7); }
  add(rbox(0.04, 0.14, 0.52, 0.02), new THREE.MeshStandardMaterial({ color: '#f4d214', roughness: 0.4 }), -4.06, 0.62, 0);
  // navy livery band on cab
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(2.0, 0.16, 0.01), navy, 3.9, 1.62, s * 1.237);
  // outriggers with pads
  for (const [x, s] of [[-3.55, -1], [-3.55, 1], [1.95, -1], [1.95, 1]]) {
    add(rbox(0.16, 0.16, 0.9, 0.03), orange, x, 0.95, s * 1.4);
    add(rbox(0.12, 0.85, 0.12, 0.02), k.chrome, x, 0.5, s * 1.78);
    add(new THREE.CylinderGeometry(0.22, 0.26, 0.06, 16), k.black, x, 0.03, s * 1.78);
  }
  // turntable + lift base
  add(new THREE.CylinderGeometry(0.55, 0.6, 0.18, 28), orange, -2.8, 1.23, 0);
  add(rbox(0.7, 0.5, 1.2, 0.06), orange, -2.8, 1.5, 0);

  // ---- ladder: two nested aluminium box sections with rungs ----
  const lad = new THREE.Group(); lad.position.set(-2.8, 1.3, 0); g.add(lad);
  const tilt = new THREE.Group(); tilt.rotation.z = angle; lad.add(tilt);
  for (const s of [-1, 1]) {
    add(rbox(len * 0.55, 0.24, 0.12, 0.03), alu, len * 0.275, 0, s * 0.44, tilt);
    add(rbox(len * 0.55, 0.18, 0.09, 0.03), aluDark, len * 0.72, 0.02, s * 0.4, tilt);
    add(new THREE.BoxGeometry(len, 0.03, 0.02), k.black, len / 2, 0.13, s * 0.44, tilt);   // cable
  }
  for (let x = 0.35; x < len - 0.1; x += 0.4) { const r = add(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 8), aluDark, x, 0, 0, tilt); r.rotation.x = Math.PI / 2; }
  // hydraulic ram: barrel on the base, chrome rod to the ladder
  const ram = new THREE.Group(); ram.position.set(-2.1, 1.55, 0); g.add(ram);
  const target = new THREE.Vector3(-2.8 + Math.cos(angle) * 2.2, 1.3 + Math.sin(angle) * 2.2, 0);
  const dv = target.clone().sub(ram.position), L = dv.length(); ram.rotation.z = Math.atan2(dv.y, dv.x) - Math.PI / 2;
  add(new THREE.CylinderGeometry(0.1, 0.1, L * 0.55, 16), orange, 0, L * 0.275, 0, ram);
  add(new THREE.CylinderGeometry(0.05, 0.05, L * 0.5, 16), k.chrome, 0, L * 0.72, 0, ram);
  // ---- platform: 2.1 x 1.9 m cage, checker floor, yellow-orange rails, toe boards, control box ----
  const plat = new THREE.Group(); tilt.add(plat); const PX = 1.05, PZ = 0.95;
  add(rbox(PX * 2, 0.1, PZ * 2, 0.03), aluDark, 0, 0, 0, plat);
  for (let i = -5; i <= 5; i++) add(new THREE.BoxGeometry(PX * 2 - 0.05, 0.012, 0.03), alu, 0, 0.056, i * 0.17, plat);
  for (const [x, z] of [[-PX, PZ], [PX, PZ], [-PX, -PZ], [PX, -PZ]]) add(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 10), orange, x, 0.58, z, plat);
  for (const y of [0.6, 1.1]) { for (const z of [-PZ, PZ]) { const r = add(new THREE.CylinderGeometry(0.028, 0.028, PX * 2, 10), orange, 0, y, z, plat); r.rotation.z = Math.PI / 2; }
    for (const x of [-PX, PX]) { const r2 = add(new THREE.CylinderGeometry(0.028, 0.028, PZ * 2, 10), orange, x, y, 0, plat); r2.rotation.x = Math.PI / 2; } }
  for (const z of [-PZ, PZ]) add(new THREE.BoxGeometry(PX * 2, 0.14, 0.02), orange, 0, 0.12, z, plat);
  for (const x of [-PX, PX]) add(new THREE.BoxGeometry(0.02, 0.14, PZ * 2), orange, x, 0.12, 0, plat);
  add(rbox(0.26, 0.22, 0.16, 0.02), k.black, -PX + 0.05, 0.9, PZ - 0.12, plat);
  add(new THREE.SphereGeometry(0.035, 10, 8), red, -PX + 0.05, 1.03, PZ - 0.12, plat);
  plat.rotation.z = -angle;
  const setLift = (u) => { plat.position.set(1.0 + u * (len - 2.0), 0.2, 0); };
  setLift(lift);
  g.userData.setLift = setLift; g.userData.platform = plat; g.userData.tilt = tilt;
  // body on suspension: everything except the wheels, so it can pitch/roll over planted tyres
  const body = new THREE.Group(); [...g.children].forEach(c => { if (!wheelPivots.has(c)) body.add(c); }); g.add(body);
  // drive(dist m rolled, steer rad, pitch rad (+ = nose up), roll rad (+ = lean right))
  g.userData.drive = (dist, steer = 0, pitch = 0, roll = 0) => {
    spinners.forEach(([w, s]) => { w.rotation.y = -s * dist / 0.52; });
    steerers.forEach(p => { p.rotation.y = steer; });
    body.rotation.set(roll, 0, pitch); };
  g.userData.body = body;
  g.position.set(...pos); g.rotation.y = rotY;
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); E.scene.add(g); return g;
}
export function cone(E, x, z) {
  const g = new THREE.Group(); const or = new THREE.MeshStandardMaterial({ color: '#ff5a14', roughness: 0.35, metalness: 0.1 });
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.7, 14), or); c.position.y = 0.4; g.add(c);
  for (const y of [0.32, 0.52]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16 - (y - 0.3) * 0.2, 0.17 - (y - 0.3) * 0.2, 0.08, 14), new THREE.MeshStandardMaterial({ color: '#f4f4f4', metalness: 0.8, roughness: 0.1, emissive: '#666', emissiveIntensity: 0.3 })); b.position.y = y; g.add(b); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), new THREE.MeshStandardMaterial({ color: '#1a1a1a' })); base.position.y = 0.03; g.add(base);
  g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.scene.add(g); return g;
}
export function scooter(E, { pos = [0, 0, 0], rotY = 0, col = '#16181c' } = {}) {
  const k = M(E), g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: col, metalness: 0.7, roughness: 0.15, envMapIntensity: 2 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.2, 6, 12), paint); body.rotation.z = Math.PI / 2; body.position.set(0, 0.65, 0); body.scale.set(1, 1, 0.8); g.add(body);
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 0.5), paint); front.position.set(0.75, 0.85, 0); front.rotation.z = -0.35; g.add(front);
  const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.7, 4, 8), k.black); seat.rotation.z = Math.PI / 2; seat.position.set(-0.25, 1.02, 0); g.add(seat);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6), k.chrome); bar.rotation.x = Math.PI / 2; bar.position.set(0.9, 1.35, 0); g.add(bar);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#fffbe8' })); hl.position.set(1.0, 1.15, 0); g.add(hl);
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.3), new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); tl.position.set(-0.95, 0.85, 0); g.add(tl);
  const wheels = []; for (const x of [-0.7, 0.8]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 8, 18), k.rubber); w.position.set(x, 0.32, 0); g.add(w); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 10), k.chrome); r.rotation.x = Math.PI / 2; r.position.set(x, 0.32, 0); g.add(r); wheels.push(w, r); }
  E.updaters.push((t, s) => wheels.forEach(w => w.rotation.z = -s * 20));
  g.position.set(...pos); g.rotation.y = rotY; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.scene.add(g); return g;
}
export function policeCar(E, { pos = [0, 0, 0], rotY = 0 } = {}) {
  const k = M(E), g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: '#f4f6f8', metalness: 0.6, roughness: 0.15, envMapIntensity: 2 });
  const blue = new THREE.MeshStandardMaterial({ color: '#1a3a9a', metalness: 0.6, roughness: 0.2 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.8, 1.8), white); b.position.y = 0.75; g.add(b);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 1.6), k.glassWin); top.position.set(-0.2, 1.5, 0); g.add(top);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.2, 1.82), blue); stripe.position.y = 0.8; g.add(stripe);
  for (const [x, z] of [[1.4, 0.9], [1.4, -0.9], [-1.4, 0.9], [-1.4, -0.9]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 14), k.rubber); w.rotation.x = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w); }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 1.2), k.black); bar.position.set(-0.2, 1.92, 0); g.add(bar);
  const lb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.5), new THREE.MeshBasicMaterial({ color: '#2a6aff' })); lb.position.set(-0.2, 1.95, 0.35); g.add(lb);
  const lr = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.5), new THREE.MeshBasicMaterial({ color: '#ff2a3a' })); lr.position.set(-0.2, 1.95, -0.35); g.add(lr);
  const L1 = new THREE.PointLight('#2a6aff', 0, 30, 1.5); L1.position.set(-0.2, 2.3, 0.5); g.add(L1); const L2 = new THREE.PointLight('#ff2a3a', 0, 30, 1.5); L2.position.set(-0.2, 2.3, -0.5); g.add(L2);
  E.updaters.push((t, s) => { const on = Math.sin(s * 14) > 0; L1.intensity = on ? 80 : 0; L2.intensity = on ? 0 : 80; lb.material.color.set(on ? '#6aa0ff' : '#10204a'); lr.material.color.set(on ? '#3a0a0a' : '#ff4a5a'); });
  g.position.set(...pos); g.rotation.y = rotY; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.scene.add(g); return g;
}

// ---------- Apollo Gallery interior ----------
// long hall along z (from z=-60 to z=+6), width 9.5, barrel vault ceiling, gilded everything.
export function apolloGallery(E, { len = 62, w = 9.5 } = {}) {
  const k = M(E), g = new THREE.Group(), H = 7.5;
  E.scene.background = new THREE.Color('#1a1008');
  wetFloor(E, { size: [w, len + 10], pos: [0, 0, -len / 2 + 3], tint: 0x7a6a58, overlay: 'parquet', rep: [w / 2.5, (len + 10) / 2.5], res: [768, 1365], opacity: 0.82 });
  // walls with damask panels, gilded pilasters, portraits in gold frames
  const wallM = new THREE.MeshStandardMaterial({ map: (() => { const t = T.damask(E, '#5a1218').clone(); t.needsUpdate = true; t.repeat.set(len / 3, 2); return t; })(), roughness: 0.8 });
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(len + 10, H), wallM); wall.position.set(s * w / 2, H / 2, -len / 2 + 3); wall.rotation.y = -s * Math.PI / 2; g.add(wall);
    for (let z = 4; z > -len; z -= 4.2) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.3, H, 0.7), k.gold); pil.position.set(s * (w / 2 - 0.15), H / 2, z); g.add(pil);
      const capi = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 1), k.gold); capi.position.set(s * (w / 2 - 0.2), H - 0.3, z); g.add(capi);
      const fz = z - 2.1;
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 1.9), k.gold); fr.position.set(s * (w / 2 - 0.08), 4.2, fz); g.add(fr);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), new THREE.MeshStandardMaterial({ map: T.portrait(E, Math.abs(Math.round(fz)) % 4), roughness: 0.6 })); pic.position.set(s * (w / 2 - 0.17), 4.2, fz); pic.rotation.y = -s * Math.PI / 2; g.add(pic);
      const dado = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 4), k.goldDark); dado.position.set(s * (w / 2 - 0.06), 0.55, z - 2.1); g.add(dado);
      // tall windows on the river side (s = -1) with light shafts
      if (s < 0 && Math.round(-z) % 8 < 4) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.4), new THREE.MeshBasicMaterial({ color: '#c8b896' })); win.position.set(-w / 2 + 0.1, 4.6, fz); win.rotation.y = Math.PI / 2; g.add(win);
        const sg = new THREE.CylinderGeometry(0.9, 2.4, 9, 4, 1, true); sg.translate(0, -4.5, 0);
        const shaft = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); shaft.position.set(-w / 2 + 0.3, 6, fz); shaft.rotation.z = -0.9; g.add(shaft); }
    }
    const cor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, len + 10), k.gold); cor.position.set(s * (w / 2 - 0.25), H, -len / 2 + 3); g.add(cor);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, len + 10), k.goldDark); skirt.position.set(s * (w / 2 - 0.1), 0.12, -len / 2 + 3); g.add(skirt);
  }
  // barrel vault with painted gilded panels + gold ribs
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, len + 10, 32, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: (() => { const t = T.ceiling(E).clone(); t.needsUpdate = true; t.repeat.set(1, 6); return t; })(), side: THREE.BackSide, roughness: 0.45, metalness: 0.35, emissive: '#3a2408', emissiveIntensity: 0.25 }));
  vault.rotation.x = Math.PI / 2; vault.position.set(0, H, -len / 2 + 3); g.add(vault);
  for (let z = 4; z > -len; z -= 4.2) { const rib = new THREE.Mesh(new THREE.TorusGeometry(w / 2 - 0.05, 0.14, 6, 24, Math.PI), k.gold); rib.position.set(0, H, z); g.add(rib); }
  // back wall arch with a mirror-gold glow
  const end = new THREE.Mesh(new THREE.PlaneGeometry(w, H + w / 2), new THREE.MeshStandardMaterial({ color: '#2a1a0a', emissive: '#ffb050', emissiveIntensity: 0.15 })); end.position.set(0, (H + w / 2) / 2, -len + 0.5); g.add(end);
  // lighting: warm hemisphere + spots along the hall
  E.scene.add(new THREE.HemisphereLight('#ffe2b0', '#3a2410', 0.9));
  for (let z = 0; z > -len; z -= 10) { const l = new THREE.PointLight('#ffcf8a', 55, 16, 1.6); l.position.set(0, 6, z); E.scene.add(l); }
  const sun = new THREE.DirectionalLight('#ffe8c0', 1.6); sun.position.set(-30, 25, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 40; sc.bottom = -40; E.scene.add(sun);
  // environment reflections from a warm gallery-ish sky
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#5a3a18');
  const hemiE = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 8), new THREE.MeshBasicMaterial({ color: '#ffd38a', side: THREE.BackSide })); envScene.add(hemiE);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.2), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); b.position.set(Math.sin(i) * 8, 5, Math.cos(i) * 8); b.lookAt(0, 0, 0); envScene.add(b); }
  const pm = new THREE.PMREMGenerator(E.renderer); E.scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose(); E.scene.environmentIntensity = 0.9;
  E.scene.fog = new THREE.FogExp2('#2a1a0c', 0.012);
  E.atmos('dust', 500);
  E.preset = 'interior';
  E.scene.add(g); return g;
}

// display case: plinth + glass box + velvet bed. Returns {group, bed (top y), glass}
export function vitrine(E, { pos = [0, 0, 0], w = 1.6, d = 0.9, h = 0.9, broken = 0 } = {}) {
  const k = M(E), g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.BoxGeometry(w, 1.0, d), new THREE.MeshStandardMaterial({ color: '#1a1410', metalness: 0.4, roughness: 0.25, envMapIntensity: 1.5 })); stand.position.y = 0.5; g.add(stand);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.06, d + 0.06), k.gold); trim.position.y = 1.0; g.add(trim);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.08, d - 0.1), k.velvet); bed.position.y = 1.06; g.add(bed);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), k.glass); gl.position.y = 1.0 + h / 2; gl.visible = broken < 1; g.add(gl);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: '#f2d080' })); edges.position.y = 1.0 + h / 2; g.add(edges);
  const lamp = new THREE.PointLight('#fff4e0', 6, 3, 1.5); lamp.position.set(0, 1.0 + h - 0.05, 0); g.add(lamp);
  g.position.set(...pos); g.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== k.glass; o.receiveShadow = true; } }); E.scene.add(g);
  g.userData.bedY = 1.1; g.userData.glass = gl; return g;
}

// ---------- jewels (v2: faceted brilliant cuts, pavé, bezels, scroll work) ----------
function sparkles(E, parent, pts, { size = 0.06, n = null, speed = 2.2 } = {}) {
  const k = M(E), list = [];
  for (const p of (n ? pts.filter((_, i) => i % Math.ceil(pts.length / n) === 0) : pts)) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.sparkle, color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    s.position.copy(p); parent.add(s); list.push([s, rnd() * 6.28, 0.6 + rnd()]);
  }
  E.updaters.push((t, sec) => list.forEach(([s, ph, sp]) => { const v = Math.pow(Math.max(0, Math.sin(sec * speed * sp + ph)), 10); s.material.opacity = v; s.scale.setScalar(size * (0.3 + v)); s.material.rotation = sec * 0.6 + ph; }));
}
// brilliant cut: table on +z, culet on -z (so it faces the viewer when lying in a setting)
const cut = (seg = 16) => { const g = new THREE.LatheGeometry([[0, -0.62], [0.5, -0.32], [1, -0.02], [1, 0.04], [0.82, 0.22], [0.56, 0.32], [0, 0.32]].map(([r, y]) => new THREE.Vector2(r, y)), seg);
  g.rotateX(Math.PI / 2); const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };
const gemGeo = { diamond: cut(16), round: cut(16), oval: (() => { const g = cut(16); g.scale(0.8, 1.05, 1); return g; })(),
  drop: (() => { const g = cut(16); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (y > 0 ? 0.62 - y * 0.25 : 0.62 + y * 0.05)); p.setY(i, y * 1.25); } g.computeVertexNormals(); return g; })(),
  cushion: (() => { const g = cut(16); g.scale(0.92, 0.92, 1); return g; })() };
const gemMats = {};
function gm(E, kind) {
  if (gemMats[kind]) return gemMats[kind];
  const env = E.scene.environment;
  const base = { diamond: ['#ffffff', '#dfe9ff', 0.12], emerald: ['#0d9a52', '#06532b', 0.35], sapphire: ['#1a3fd0', '#0a1c78', 0.4] }[kind];
  return (gemMats[kind] = new THREE.MeshPhysicalMaterial({ color: base[0], metalness: kind === 'diamond' ? 0.55 : 0.25, roughness: 0.0, envMap: env, envMapIntensity: kind === 'diamond' ? 4.5 : 3.2,
    flatShading: true, clearcoat: 1, clearcoatRoughness: 0, iridescence: kind === 'diamond' ? 0.9 : 0.35, iridescenceIOR: 1.8, emissive: base[1], emissiveIntensity: base[2], specularIntensity: 1, sheen: 0 }));
}
const goldM = (E) => { const k = M(E); return k.gold; };
// stone in a gold bezel, facing +z of its parent; returns the group
function setStone(E, parent, kind, shape, r, x, y, z, { claws = 4, bezel = true } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const st = new THREE.Mesh(gemGeo[shape], gm(E, kind)); st.scale.setScalar(r); st.position.z = r * 0.12; g.add(st);
  if (bezel) { const b = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.12, 6, 24), goldM(E)); b.scale.set(shape === 'oval' ? 0.8 : shape === 'drop' ? 0.62 : 1, shape === 'oval' ? 1.05 : shape === 'drop' ? 1.25 : 1, 1); b.position.z = r * 0.1; g.add(b); }
  for (let i = 0; i < claws; i++) { const a = (i + 0.5) / claws * 6.28; const c = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 6, 4), goldM(E)); c.position.set(Math.cos(a) * r * (shape === 'oval' ? 0.82 : 1), Math.sin(a) * r * (shape === 'oval' ? 1.07 : 1), r * 0.36); g.add(c); }
  return g;
}
// halo of small diamonds around a centre stone
function halo(E, parent, cx, cy, cz, rx, ry, n, d, spark) {
  for (let i = 0; i < n; i++) { const a = i / n * 6.28; const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    const s = new THREE.Mesh(gemGeo.diamond, gm(E, 'diamond')); s.scale.setScalar(d); s.position.set(x, y, cz + d * 0.15); parent.add(s);
    const c = new THREE.Mesh(new THREE.TorusGeometry(d * 1.05, d * 0.14, 4, 10), goldM(E)); c.position.set(x, y, cz); parent.add(c);
    if (i % 3 === 0) spark.push(new THREE.Vector3(x, y, cz + d)); }
}
// Marie-Louise style: graduated oval emeralds in diamond halos, linked by diamond collets, with pear emerald pendants.
// Lies in its local XY plane, facing +z. Width about 0.62*s.
export function necklace(E, { pos = [0, 0, 0], s = 1, stone = 'emerald', rot = [-Math.PI / 2.4, 0, 0], parent = null } = {}) {
  const g = new THREE.Group(), spark = [];
  const pts = []; for (let i = 0; i <= 60; i++) { const a = Math.PI * (0.04 + 0.92 * i / 60); pts.push(new THREE.Vector3(Math.cos(a) * 0.31 * s, -Math.sin(a) * 0.34 * s, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.0035 * s, 6), goldM(E)));
  const N = 17;
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, p = curve.getPoint(u), mid = Math.sin(Math.PI * u), r = (0.015 + 0.01 * mid) * s;
    const set = setStone(E, g, stone, 'oval', r, p.x, p.y, 0); set.rotation.z = Math.atan2(curve.getTangent(u).y, curve.getTangent(u).x) + Math.PI / 2;
    halo(E, g, p.x, p.y, 0.001 * s, r * 1.55, r * 1.7, 12, r * 0.22, spark); spark.push(new THREE.Vector3(p.x, p.y, r));
    // diamond collet link to the next station
    if (i < N - 1) { const q = curve.getPoint((i + 1) / N); const d = new THREE.Mesh(gemGeo.diamond, gm(E, 'diamond')); d.scale.setScalar(0.007 * s); d.position.set(q.x, q.y, 0.002 * s); g.add(d);
      const c = new THREE.Mesh(new THREE.TorusGeometry(0.0075 * s, 0.0012 * s, 4, 12), goldM(E)); c.position.copy(q); g.add(c); }
    // pear pendants hang from every other station (longest in the middle)
    if (i % 2 === 0 && mid > 0.25) { const L = (0.03 + 0.05 * mid) * s, py = p.y - r * 1.8 - L;
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.0015 * s, 0.0015 * s, L, 4), goldM(E)); chain.position.set(p.x, p.y - r * 1.8 - L / 2, 0); g.add(chain);
      const cap = new THREE.Mesh(gemGeo.diamond, gm(E, 'diamond')); cap.scale.setScalar(0.006 * s); cap.position.set(p.x, p.y - r * 1.8 - 0.004 * s, 0.001 * s); g.add(cap);
      const pr = (0.012 + 0.012 * mid) * s; const pd = setStone(E, g, stone, 'drop', pr, p.x, py - pr * 0.6, 0, { claws: 3 }); pd.rotation.z = Math.PI;
      halo(E, g, p.x, py - pr * 0.6, 0.001 * s, pr * 1.0, pr * 1.55, 10, pr * 0.16, spark); spark.push(new THREE.Vector3(p.x, py, pr)); }
  }
  sparkles(E, g, spark, { size: 0.05 * s, n: 60 });
  g.position.set(...pos); g.rotation.set(...rot); (parent || E.scene).add(g); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// Sapphire parure tiara: diamond pavé band, scrolling diamond-set gold tendrils, nine oval sapphires in diamond halos.
// Stands upright in local XY (front faces +z), base at y=0, width about 0.36*s.
export function tiara(E, { pos = [0, 0, 0], s = 1, stone = 'sapphire', parent = null } = {}) {
  const g = new THREE.Group(), spark = [];
  const R = 0.17 * s, ang = (u) => Math.PI * (0.06 + 0.88 * u);
  const arc = (h, u) => new THREE.Vector3(-Math.cos(ang(u)) * R, h, -Math.sin(ang(u)) * R * 0.55 + R * 0.55);
  // band: gold tube + continuous row of small diamonds
  const band = new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => arc(0, i / 29)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(band, 80, 0.006 * s, 8), goldM(E)));
  for (let i = 0; i < 46; i++) { const p = band.getPoint(i / 45); const d = new THREE.Mesh(gemGeo.diamond, gm(E, 'diamond')); d.scale.setScalar(0.0055 * s); d.position.set(p.x, p.y + 0.008 * s, p.z + 0.004 * s); g.add(d); if (i % 4 === 0) spark.push(d.position.clone()); }
  const n = 9;
  for (let i = 0; i < n; i++) { const u = i / (n - 1), m = Math.sin(Math.PI * u), h = (0.045 + 0.075 * m) * s, r = (0.016 + 0.014 * m) * s;
    const c = arc(h, u);
    // two scrolls from the band up to the stone, set with diamonds
    for (const sd of [-1, 1]) { const b0 = arc(0.008 * s, u + sd * 0.045), mid = arc(h * 0.45, u + sd * 0.06);
      const sc = new THREE.CatmullRomCurve3([b0, mid, new THREE.Vector3(c.x + sd * r * 0.6, c.y - r * 1.2, c.z)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(sc, 16, 0.0028 * s, 5), goldM(E)));
      for (let j = 1; j < 5; j++) { const q = sc.getPoint(j / 5); const d = new THREE.Mesh(gemGeo.diamond, gm(E, 'diamond')); d.scale.setScalar(0.0042 * s); d.position.set(q.x, q.y, q.z + 0.003 * s); g.add(d); } }
    const set = setStone(E, g, stone, 'oval', r, c.x, c.y, c.z); set.rotation.y = Math.atan2(c.x, R * 2) * 0.6;
    halo(E, set, 0, 0, 0.001 * s, r * 1.5, r * 1.75, 14, r * 0.2, spark); spark.push(c.clone());
    // small diamond-capped sapphire drop under the outer stones
    if (m < 0.8) { const dr = setStone(E, g, stone, 'drop', r * 0.45, c.x, c.y - r * 2.1, c.z, { claws: 3 }); dr.rotation.z = Math.PI; }
    // top spike diamond on the tallest stones
    if (m > 0.6) { const tip = new THREE.Mesh(gemGeo.diamond, gm(E, 'diamond')); tip.scale.setScalar(0.009 * s); tip.position.set(c.x, c.y + r * 2.0, c.z + 0.003 * s); g.add(tip); spark.push(tip.position.clone()); }
  }
  sparkles(E, g, spark, { size: 0.06 * s, n: 50 });
  g.position.set(...pos); (parent || E.scene).add(g); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
// pair of sapphire drop earrings (only one was taken) — lies flat facing +z
export function earring(E, { pos = [0, 0, 0], s = 1, rot = [0, 0, 0], parent = null } = {}) {
  const g = new THREE.Group(), spark = [];
  const top = setStone(E, g, 'sapphire', 'round', 0.012 * s, 0, 0, 0); halo(E, g, 0, 0, 0.001 * s, 0.018 * s, 0.018 * s, 10, 0.003 * s, spark);
  const drop = setStone(E, g, 'sapphire', 'drop', 0.02 * s, 0, -0.055 * s, 0, { claws: 3 }); drop.rotation.z = Math.PI; halo(E, g, 0, -0.055 * s, 0.001 * s, 0.022 * s, 0.032 * s, 12, 0.0032 * s, spark);
  sparkles(E, g, spark, { size: 0.04 * s, n: 10 });
  g.position.set(...pos); g.rotation.set(...rot); (parent || E.scene).add(g); return g;
}
// museum display: dark velvet easel pad, tilted back, jewel children lie on its face (+z of the returned `face` group)
export function displayPad(E, { pos = [0, 1.1, 0], w = 0.9, h = 0.65, tilt = 0.95, col = '#141a3a', rotY = 0 } = {}) {
  const k = M(E), g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; E.scene.add(g);
  const vel = new THREE.MeshStandardMaterial({ color: col, roughness: 0.95, metalness: 0 });
  const face = new THREE.Group(); face.rotation.x = -(Math.PI / 2 - tilt); face.position.set(0, h * 0.5 * Math.sin(tilt), 0); g.add(face);
  const pad = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.05, 3, 0.02), vel); pad.position.z = -0.025; face.add(pad);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.004, 4, 4), k.gold); rim.rotation.z = Math.PI / 4; rim.scale.set(w * 0.72, h * 0.72, 1); rim.position.z = 0.001; face.add(rim);
  const leg = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.02, h * 0.5), vel); leg.position.set(0, 0.01, -h * 0.2); g.add(leg);
  const lbl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.005), new THREE.MeshStandardMaterial({ color: '#e8e0cc', roughness: 0.5 })); lbl.position.set(w * 0.32, -h * 0.42, 0.004); face.add(lbl);
  pad.receiveShadow = true; return face;
}
// velvet bust (neck form) for a tiara/necklace: returns the group, tiara sits at head top
export function bust(E, { pos = [0, 1.1, 0], s = 1, col = '#141a3a' } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); E.scene.add(g);
  const vel = new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 });
  const prof = [[0, 0], [0.22, 0], [0.22, 0.03], [0.2, 0.05], [0.24, 0.12], [0.2, 0.22], [0.09, 0.3], [0.075, 0.42], [0.08, 0.46], [0, 0.46]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), vel); b.scale.z = 0.55; b.receiveShadow = true; g.add(b);
  return g;
}
export function crown(E, { pos = [0, 0, 0], s = 1, dented = 0 } = {}) {
  const k = M(E), g = new THREE.Group(), spark = [];
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.11 * s, 0.05 * s, 32, 1, true), k.gold); base.material = k.gold; g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.008 * s, 6, 32), k.gold); ring.rotation.x = Math.PI / 2; ring.position.y = -0.025 * s; g.add(ring);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; const gem = new THREE.Mesh(i % 2 ? gemGeo.diamond : gemGeo.cushion, i % 2 ? gm(E, 'diamond') : gm(E, 'emerald')); gem.scale.setScalar((i % 2 ? 0.009 : 0.013) * s); gem.position.set(Math.cos(a) * 0.112 * s, 0, Math.sin(a) * 0.112 * s); g.add(gem); spark.push(gem.position.clone()); }
  // 8 arches meeting at the top, with gold eagle tabs at the base
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + dented * (i === 2 ? 0.3 : 0);
    const pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12; const r = 0.11 * s * Math.cos(u * Math.PI / 2) * (1 - dented * (i === 2 ? 0.4 * u : 0)); pts.push(new THREE.Vector3(Math.cos(a) * r, 0.025 * s + Math.sin(u * Math.PI / 2) * 0.13 * s, Math.sin(a) * r)); }
    const c = new THREE.CatmullRomCurve3(pts); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.006 * s, 5), k.gold));
    for (let j = 1; j < 10; j += 2) { const p = c.getPoint(j / 10); const d = new THREE.Mesh(gemGeo.diamond, gm(E, 'diamond')); d.scale.setScalar(0.006 * s); d.position.copy(p); g.add(d); spark.push(p.clone()); }
    const eagle = new THREE.Mesh(new THREE.ConeGeometry(0.018 * s, 0.04 * s, 3), k.gold); eagle.position.set(Math.cos(a + 0.39) * 0.112 * s, 0.045 * s, Math.sin(a + 0.39) * 0.112 * s); g.add(eagle); }
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.022 * s, 16, 12), k.gold); orb.position.y = 0.17 * s; g.add(orb);
  const cr1 = new THREE.Mesh(new THREE.BoxGeometry(0.006 * s, 0.05 * s, 0.006 * s), k.gold); cr1.position.y = 0.21 * s; g.add(cr1);
  const cr2 = new THREE.Mesh(new THREE.BoxGeometry(0.03 * s, 0.006 * s, 0.006 * s), k.gold); cr2.position.y = 0.215 * s; g.add(cr2);
  const em = new THREE.Mesh(gemGeo.cushion, gm(E, 'emerald')); em.scale.setScalar(0.014 * s); em.position.y = 0.17 * s; em.position.z = 0.02 * s; g.add(em);
  sparkles(E, g, spark, { size: 0.07 * s, n: 34 });
  g.position.set(...pos); E.scene.add(g); return g;
}
// big hero jewel in black space (for macro shots)
export function jewelStage(E, { col = '#ffd9a0' } = {}) {
  E.scene.background = new THREE.Color('#050506');
  const ref = wetFloor(E, { size: [30, 30], overlay: null, tint: 0x40444a });
  E.scene.add(new THREE.HemisphereLight('#ffffff', '#202020', 0.6));
  for (const [x, y, z, c, i] of [[-3, 3.5, 3, col, 22], [3, 2.5, 1.5, '#a8c8ff', 16], [0, 4, -2, '#ffffff', 14]]) { const l = new THREE.PointLight(c, i, 12, 1.4); l.position.set(x, y, z); E.scene.add(l); }
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#101012');
  for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2 + rnd() * 3, 0.6 + rnd()), new THREE.MeshBasicMaterial({ color: i % 3 ? '#ffffff' : col, side: THREE.DoubleSide })); const a = i / 10 * 6.28; b.position.set(Math.cos(a) * 8, -2 + rnd() * 8, Math.sin(a) * 8); b.lookAt(0, 0, 0); envScene.add(b); }
  const pm = new THREE.PMREMGenerator(E.renderer); E.scene.environment = pm.fromScene(envScene, 0.01).texture; pm.dispose(); E.scene.environmentIntensity = 1.4;
  bokehField(E, { col });
  E.preset = 'interior';
  return ref;
}
export function bokehField(E, { n = 26, col = '#ffd9a0', z = -8, spread = [16, 10] } = {}) {
  const t = T.bokeh(E);
  for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: i % 3 ? col : '#9fc0ff', transparent: true, opacity: 0.25 + rnd() * 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sp.position.set((rnd() - 0.5) * spread[0], rnd() * spread[1], z - rnd() * 6); const s = 0.6 + rnd() * 1.6; sp.scale.set(s, s, 1); E.scene.add(sp);
    const ph = rnd() * 6; E.updaters.push((tt, sec) => { sp.position.y += Math.sin(sec + ph) * 0.002; sp.material.opacity = 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(sec * 0.8 + ph)); }); }
}

// gold stopwatch: lathe case + dial texture + hands; returns group with userData.setTime(seconds)
export function stopwatch(E, { pos = [0, 1.2, 0], s = 1, mins = 7 } = {}) {
  const k = M(E), g = new THREE.Group();
  const prof = [[0, -0.12], [0.9, -0.12], [1.0, -0.05], [1.02, 0.05], [0.95, 0.12], [0.88, 0.1]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
  const caseM = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), k.gold); caseM.rotation.x = Math.PI / 2; g.add(caseM);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.88 * s, 64), new THREE.MeshStandardMaterial({ map: E.canvasTex('dial' + mins, 1024, 1024, (c, w, h) => {
    const cx = w / 2; const gr = c.createRadialGradient(cx, cx, 50, cx, cx, cx); gr.addColorStop(0, '#fbf6ea'); gr.addColorStop(1, '#d9ccb0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1a140c'; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283 - Math.PI / 2, l = i % 5 ? 22 : 52; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(cx + Math.cos(a) * (cx - 40), cx + Math.sin(a) * (cx - 40)); c.lineTo(cx + Math.cos(a) * (cx - 40 - l), cx + Math.sin(a) * (cx - 40 - l)); c.stroke(); }
    c.fillStyle = '#1a140c'; c.font = 'bold 80px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - Math.PI / 2; c.fillText(String(i === 0 ? 60 : i * 5), cx + Math.cos(a) * (cx - 160), cx + Math.sin(a) * (cx - 160)); }
    c.fillStyle = '#b01a1a'; c.beginPath(); c.moveTo(cx, cx); c.arc(cx, cx, cx - 100, -Math.PI / 2, -Math.PI / 2 + mins / 60 * 6.283); c.closePath(); c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1;
    c.font = 'bold 54px sans-serif'; c.fillStyle = '#8a1a1a'; c.fillText('LOUVRE', cx, cx + 200);
  }), roughness: 0.3, metalness: 0.1 }));
  dial.position.z = 0.09 * s; g.add(dial);
  const crystal = new THREE.Mesh(new THREE.CircleGeometry(0.9 * s, 64), new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0, transparent: true, opacity: 0.12, envMapIntensity: 3, depthWrite: false }));
  crystal.position.z = 0.16 * s; g.add(crystal);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.1 * s, 0.25 * s, 16), k.gold); stem.position.y = 1.12 * s; g.add(stem);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.16 * s, 0.12 * s, 20), k.gold); btn.position.y = 1.28 * s; g.add(btn);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.28 * s, 0.05 * s, 10, 30), k.gold); bow.position.y = 1.55 * s; g.add(bow);
  for (const sd of [-1, 1]) { const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 0.14 * s, 12), k.gold); b2.rotation.z = Math.PI / 2; b2.position.set(Math.sin(sd * 0.7) * 1.05 * s, Math.cos(0.7) * 1.05 * s, 0); b2.rotation.z = -sd * 0.7; g.add(b2); }
  const hand = (len, wd, col, z) => { const p = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(wd * s, len * s, 0.02 * s), new THREE.MeshStandardMaterial({ color: col, metalness: 0.6, roughness: 0.3 })); m.position.y = len * s / 2 - 0.08 * s; p.add(m); p.position.z = z * s; g.add(p); return p; };
  const sec = hand(0.8, 0.03, '#b01a1a', 0.13), min = hand(0.55, 0.06, '#1a140c', 0.12);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.05 * s, 0.05 * s, 12), k.gold); hub.rotation.x = Math.PI / 2; hub.position.z = 0.14 * s; g.add(hub);
  g.userData.setTime = (seconds) => { sec.rotation.z = -seconds / 60 * Math.PI * 2; min.rotation.z = -seconds / 3600 * Math.PI * 2; };
  g.position.set(...pos); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.scene.add(g); return g;
}

// grinder sparks: particle fountain at a world point, active while on(t) is true
export function sparks(E, at, { n = 260, on = () => true, dir = [0, 0, 1], col = '#ffb23a' } = {}) {
  const pos = new Float32Array(n * 3), seeds = []; for (let i = 0; i < n; i++) seeds.push([rnd(), rnd(), rnd(), rnd()]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: col, size: 0.06, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, map: E.softDot(), fog: false });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; E.scene.add(pts);
  const L = new THREE.PointLight(col, 0, 10, 1.5); L.position.copy(at).add(new THREE.Vector3(0.05, 0.35, 0.12)); E.scene.add(L);
  E.updaters.push((t, sec) => { const active = on(t, sec); pts.visible = active; L.intensity = active ? 6 + 4 * Math.sin(sec * 50) : 0;
    seeds.forEach(([a, b, c, d], i) => { const life = (sec * 1.6 + d) % 1, sp = 3 + b * 5;
      const vx = dir[0] * sp + (a - 0.5) * 4, vy = dir[1] * sp + (c - 0.2) * 3, vz = dir[2] * sp + (b - 0.5) * 4;
      pos[i * 3] = at.x + vx * life * 0.4; pos[i * 3 + 1] = at.y + vy * life * 0.4 - 4.9 * life * life * 0.6; pos[i * 3 + 2] = at.z + vz * life * 0.4; });
    g.attributes.position.needsUpdate = true; });
  return pts;
}
// shattering glass shards flying from a point at shot-progress t0
export function shatter(E, at, t0, { n = 60, s = 1 } = {}) {
  const k = M(E), shards = [];
  for (let i = 0; i < n; i++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(rnd() * 0.12 * s, 0.02); sh.lineTo(rnd() * 0.06 * s, 0.1 * s * (0.5 + rnd())); sh.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: '#e8f6ff', metalness: 1, roughness: 0, envMapIntensity: 3, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    m.visible = false; E.scene.add(m); shards.push([m, (rnd() - 0.5) * 3, rnd() * 2.5, (rnd() - 0.2) * 3, rnd() * 10]); }
  E.updaters.push((t, sec) => { const e = (t - t0) * 2.2; shards.forEach(([m, vx, vy, vz, r]) => { if (e < 0) { m.visible = false; return; } m.visible = true;
    m.position.set(at.x + vx * e, Math.max(0.02, at.y + vy * e - 4.9 * e * e), at.z + vz * e); m.rotation.set(r + e * 9, r * 2 + e * 7, e * 5); }); });
}

// ---------- airport terminal ----------
export function airport(E) {
  const k = M(E);
  E.scene.background = new THREE.Color('#9ab4cc');
  wetFloor(E, { size: [120, 120], overlay: 'paving', rep: [30, 30], tint: 0xb0b8c0 });
  E.scene.add(new THREE.HemisphereLight('#ffffff', '#707880', 1.1));
  const sun = new THREE.DirectionalLight('#fff4e0', 2.2); sun.position.set(-20, 30, -30); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; E.scene.add(sun);
  // glass curtain wall with mullions at z=-14, the apron + airliner behind it
  const gw = new THREE.Mesh(new THREE.PlaneGeometry(120, 14), new THREE.MeshStandardMaterial({ color: '#cfe6f2', metalness: 0.9, roughness: 0.02, transparent: true, opacity: 0.18, envMapIntensity: 2.5 })); gw.position.set(0, 7, -14); E.scene.add(gw);
  for (let x = -60; x <= 60; x += 4) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 14, 0.3), k.steel); m.position.set(x, 7, -14); E.scene.add(m); }
  for (const y of [4.5, 9]) { const m = new THREE.Mesh(new THREE.BoxGeometry(120, 0.15, 0.3), k.steel); m.position.set(0, y, -14); E.scene.add(m); }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(120, 0.6, 40), new THREE.MeshStandardMaterial({ color: '#e8ecf0', roughness: 0.5 })); roof.position.set(0, 14.3, 5); E.scene.add(roof);
  for (let x = -50; x <= 50; x += 10) for (let z = -6; z <= 18; z += 8) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.8, 16), new THREE.MeshBasicMaterial({ color: '#ffffff' })); l.rotation.x = Math.PI / 2; l.position.set(x, 13.95, z); E.scene.add(l); }
  for (let x = -40; x <= 40; x += 16) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 14, 16), k.chrome); c.position.set(x, 7, 4); E.scene.add(c); }
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.MeshStandardMaterial({ color: '#7a7e84', roughness: 0.8 })); apron.rotation.x = -Math.PI / 2; apron.position.set(0, -0.05, -160); E.scene.add(apron);
  const plane = airliner(E); plane.position.set(12, 0, -48); plane.rotation.y = -0.4;
  // departures board
  const board = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), new THREE.MeshBasicMaterial({ map: E.canvasTex('depart', 1200, 400, (c, w, h) => { c.fillStyle = '#0a0c12'; c.fillRect(0, 0, w, h); c.font = 'bold 44px monospace'; c.fillStyle = '#ffd23a';
    c.fillText('DEPARTURES   CDG', 30, 60); const rows = [['10:05', 'ALGER', 'BOARDING'], ['10:20', 'LONDON', 'ON TIME'], ['10:35', 'MADRID', 'ON TIME'], ['10:50', 'DUBAI', 'DELAYED'], ['11:10', 'ROMA', 'ON TIME']];
    rows.forEach((r, i) => { c.fillStyle = i === 0 ? '#ff5a3a' : '#e8e8e8'; c.fillText(r[0] + '   ' + r[1].padEnd(9) + '   ' + r[2], 30, 130 + i * 56); }); }) }));
  board.position.set(-14, 9, 8); board.rotation.y = 0.5; E.scene.add(board);
  for (const z of [6, 14]) for (let x = -30; x < 30; x += 3.5) { const seat = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 0.8), new THREE.MeshStandardMaterial({ color: '#2a4a8a', roughness: 0.5 })); seat.position.set(x, 0.6, z); E.scene.add(seat); }
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#c8d8e8');
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); const a = i / 8 * 6.28; b.position.set(Math.cos(a) * 8, 5, Math.sin(a) * 8); b.lookAt(0, 0, 0); envScene.add(b); }
  const pm = new THREE.PMREMGenerator(E.renderer); E.scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose(); E.scene.environmentIntensity = 0.8;
  E.scene.fog = new THREE.FogExp2('#c8d8e8', 0.006); E.preset = 'interior';
}
export function airliner(E) {
  const k = M(E), g = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: '#f4f6f8', metalness: 0.5, roughness: 0.2, envMapIntensity: 1.6 });
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(2.2, 34, 8, 20), w); fus.rotation.x = Math.PI / 2; fus.position.y = 4.5; g.add(fus);
  for (let z = -14; z < 14; z += 1.2) for (const s of [-1, 1]) { const win = new THREE.Mesh(new THREE.CircleGeometry(0.18, 10), k.black); win.position.set(s * 2.19, 5.2, z); win.rotation.y = s * Math.PI / 2; g.add(win); }
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.22, 30, 20, 1, true, Math.PI * 0.35, Math.PI * 0.3), new THREE.MeshStandardMaterial({ color: '#1a3a9a', side: THREE.DoubleSide })); stripe.rotation.x = Math.PI / 2; stripe.position.y = 4.5; g.add(stripe);
  for (const s of [-1, 1]) { const wing = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 4), w); wing.position.set(s * 9, 3.6, 1); wing.rotation.y = s * 0.35; g.add(wing);
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.0, 3.4, 20), k.steel); eng.rotation.x = Math.PI / 2; eng.position.set(s * 6, 2.4, 3); g.add(eng); }
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7, 4.5), w); fin.position.set(0, 9, -16); fin.rotation.x = -0.35; g.add(fin);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(11, 0.3, 2.5), w); tail.position.set(0, 5.6, -16.5); g.add(tail);
  const nose = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), k.black); nose.position.set(0, 5.6, 19); nose.rotation.x = -0.5; g.add(nose);
  for (const z of [-3, 3, 15]) { const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.6, 12), k.rubber); gear.rotation.z = Math.PI / 2; gear.position.set(z === 15 ? 0 : (z > 0 ? 2 : -2), 0.6, z === 15 ? 15 : 2); g.add(gear); }
  E.scene.add(g); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

// ---------- forensic lab ----------
// ---------- jail cell ----------
export function jail(E) {
  const k = M(E);
  E.scene.background = new THREE.Color('#0a0c10');
  wetFloor(E, { size: [40, 40], overlay: 'paving', rep: [10, 10], tint: 0x505660 });
  const wallM = new THREE.MeshStandardMaterial({ color: '#4a5058', roughness: 0.9, map: T.limestone(E) });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), wallM); back.position.set(0, 4, -4); E.scene.add(back);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), wallM); sw.position.set(s * 8, 4, 1); sw.rotation.y = -s * Math.PI / 2; E.scene.add(sw); }
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshBasicMaterial({ color: '#cfe6ff' })); win.position.set(1.5, 5.6, -3.98); E.scene.add(win);
  for (let x = -0.5; x <= 0.5; x += 0.25) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), k.black); b.position.set(1.5 + x, 5.6, -3.95); E.scene.add(b); }
  const sg = new THREE.CylinderGeometry(0.5, 2.2, 8, 4, 1, true); sg.translate(0, -4, 0);
  const shaft = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); shaft.position.set(1.5, 5.6, -3.6); shaft.rotation.x = 0.55; E.scene.add(shaft);
  // chrome bars in front
  for (let x = -7; x <= 7; x += 0.42) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 8, 10), k.chrome); b.position.set(x, 4, 4); E.scene.add(b); }
  for (const y of [1.2, 6.8]) { const b = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.14, 0.14), k.chrome); b.position.set(0, y, 4); E.scene.add(b); }
  E.scene.add(new THREE.HemisphereLight('#9fb8ff', '#101010', 0.7));
  const L = new THREE.PointLight('#cfe0ff', 40, 16, 1.4); L.position.set(1.5, 5, -2); L.castShadow = true; E.scene.add(L);
  const bulb = new THREE.PointLight('#ffcf8a', 20, 10, 1.6); bulb.position.set(-3, 6.5, 0); E.scene.add(bulb);
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#202630'); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); const a = i / 5 * 6.28; b.position.set(Math.cos(a) * 8, 4, Math.sin(a) * 8); b.lookAt(0, 0, 0); envScene.add(b); }
  const pm = new THREE.PMREMGenerator(E.renderer); E.scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose();
  E.scene.fog = new THREE.FogExp2('#0a0c10', 0.03); E.atmos('dust', 300); E.preset = 'interior';
}

// gold question mark (tube along a hook curve + dot)
export function questionMark(E, { pos = [0, 1.6, 0], s = 1 } = {}) {
  const k = M(E), g = new THREE.Group(); const pts = [];
  for (let i = 0; i <= 30; i++) { const a = Math.PI * (1.1 - 1.5 * i / 30); pts.push(new THREE.Vector3(Math.cos(a) * 0.5 * s, 0.9 * s + Math.sin(a) * 0.5 * s, 0)); }
  pts.push(new THREE.Vector3(0.08 * s, 0.25 * s, 0), new THREE.Vector3(0, 0.05 * s, 0));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.11 * s, 16), k.gold));
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 24, 16), k.gold); dot.position.y = -0.35 * s; g.add(dot);
  E.updaters.push((t, sec) => { g.rotation.y = Math.sin(sec * 0.8) * 0.5; g.position.y = pos[1] + Math.sin(sec * 1.5) * 0.05; });
  g.position.set(...pos); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.scene.add(g); return g;
}

// ---------- overlay text: glossy gold/red title cards ----------
export function title(ctx, text, { y = 560, size = 150, t = 1, col = 'gold', sub = null } = {}) {
  const a = Math.min(1, t * 6), sc = 0.8 + 0.2 * (1 - Math.pow(1 - Math.min(1, t * 5), 3));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Poppins, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  if (col === 'red') { g.addColorStop(0, '#ff8a8a'); g.addColorStop(0.5, '#e81a2a'); g.addColorStop(1, '#8a0a12'); }
  else if (col === 'blue') { g.addColorStop(0, '#bff4ff'); g.addColorStop(0.5, '#2ae0ff'); g.addColorStop(1, '#0a6a9a'); }
  else { g.addColorStop(0, '#fff6c8'); g.addColorStop(0.45, '#f6c64a'); g.addColorStop(0.55, '#c8901e'); g.addColorStop(1, '#fff0a0'); }
  ctx.lineWidth = size * 0.12; ctx.strokeStyle = 'rgba(10,6,2,0.9)'; ctx.lineJoin = 'round'; ctx.strokeText(text, 0, 0);
  ctx.shadowColor = col === 'red' ? 'rgba(255,40,40,0.8)' : col === 'blue' ? 'rgba(40,220,255,0.8)' : 'rgba(255,200,80,0.8)'; ctx.shadowBlur = 40;
  ctx.fillStyle = g; ctx.fillText(text, 0, 0); ctx.shadowBlur = 0;
  // moving shine
  const sx = -600 + ((t * 1.4) % 1) * 1200; const sh = ctx.createLinearGradient(sx - 80, 0, sx + 80, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.75)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = sh; ctx.fillText(text, 0, 0); ctx.globalCompositeOperation = 'source-over';
  if (sub) { ctx.font = `800 ${size * 0.32}px Poppins, sans-serif`; ctx.lineWidth = 10; ctx.strokeText(sub, 0, size * 0.75); ctx.fillStyle = '#ffffff'; ctx.fillText(sub, 0, size * 0.75); }
  ctx.restore();
}
export function stamp(ctx, text, t, { y = 900, rot = -0.18 } = {}) {
  const e = Math.min(1, Math.max(0, t * 4)), sc = 2.2 - 1.2 * (1 - Math.pow(1 - e, 3));
  ctx.save(); ctx.globalAlpha = e; ctx.translate(540, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.strokeStyle = '#e8202e'; ctx.lineWidth = 16; ctx.strokeRect(-380, -110, 760, 220); ctx.lineWidth = 6; ctx.strokeRect(-355, -88, 710, 176);
  ctx.font = "900 150px Poppins, 'Arial Black', sans-serif"; ctx.fillStyle = '#e8202e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 8);
  ctx.restore();
}
export function noCam(ctx, t, x = 540, y = 760) {
  const blink = Math.sin(t * 40) > -0.3 ? 1 : 0.4, a = Math.min(1, t * 5);
  ctx.save(); ctx.globalAlpha = a * blink; ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20,0,0,0.55)'; ctx.beginPath(); ctx.arc(0, 0, 210, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(-120, -60, 170, 110, 18); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(50, -30); ctx.lineTo(130, -70); ctx.lineTo(130, 70); ctx.lineTo(50, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-35, -5, 30, 0, 7); ctx.fillStyle = '#222'; ctx.fill();
  ctx.strokeStyle = '#ff1a2a'; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(0, 0, 200, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-140, -140); ctx.lineTo(140, 140); ctx.stroke();
  ctx.restore();
}
export function scanUI(ctx, t, { label = 'DNA MATCH', pct = null } = {}) {
  ctx.save(); const p = pct ?? Math.min(1, t * 1.3);
  ctx.strokeStyle = 'rgba(42,224,255,0.9)'; ctx.lineWidth = 4; ctx.shadowColor = '#2ae0ff'; ctx.shadowBlur = 20;
  for (const [x, y, sx, sy] of [[120, 300, 1, 1], [960, 300, -1, 1], [120, 1500, 1, -1], [960, 1500, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * 80); ctx.lineTo(x, y); ctx.lineTo(x + sx * 80, y); ctx.stroke(); }
  const ly = 300 + ((t * 1.7) % 1) * 1200; ctx.fillStyle = 'rgba(42,224,255,0.15)'; ctx.fillRect(120, ly - 30, 840, 60); ctx.fillStyle = 'rgba(160,240,255,0.9)'; ctx.fillRect(120, ly, 840, 3);
  ctx.fillStyle = 'rgba(4,20,30,0.75)'; ctx.fillRect(220, 1580, 640, 120); ctx.strokeRect(220, 1580, 640, 120);
  ctx.fillStyle = '#2ae0ff'; ctx.fillRect(240, 1660, 600 * p, 22);
  ctx.font = '800 44px Poppins, monospace'; ctx.fillStyle = p >= 1 ? '#7aff9a' : '#bff4ff'; ctx.textAlign = 'left'; ctx.fillText(p >= 1 ? label + '  ✓' : 'SCANNING ' + Math.round(p * 100) + '%', 240, 1630);
  ctx.restore();
}
// ---------- classy overlays (Louvre v2) ----------
// Engraved serif title: Cinzel caps, wide tracking, gold leaf gradient, thin rules, italic Playfair subline.
export function royal(ctx, text, { y = 520, size = 120, t = 1, sub = null, kicker = null, col = 'gold' } = {}) {
  const e = Math.min(1, t * 4), ease = 1 - Math.pow(1 - e, 3);
  ctx.save(); ctx.translate(540, y); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = ease; const track = size * 0.12;
  ctx.font = `700 ${size}px Cinzel, serif`; try { ctx.letterSpacing = `${track}px`; } catch (_) {}
  const w = Math.min(1000, ctx.measureText(text).width);
  const g = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
  if (col === 'red') { g.addColorStop(0, '#ffd2c8'); g.addColorStop(0.5, '#e0322a'); g.addColorStop(1, '#7a0c0c'); }
  else if (col === 'ice') { g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#bcd6ff'); g.addColorStop(1, '#5a7ab8'); }
  else { g.addColorStop(0, '#fff7d6'); g.addColorStop(0.42, '#f1cf72'); g.addColorStop(0.5, '#b8862a'); g.addColorStop(0.62, '#e8c25e'); g.addColorStop(1, '#fff0b8'); }
  ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
  ctx.fillStyle = g; ctx.fillText(text, track / 2, 0); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,248,220,0.55)'; ctx.strokeText(text, track / 2, 0);
  // light sweep
  const sx = -700 + ((t * 0.9) % 1) * 1400, sh = ctx.createLinearGradient(sx - 90, 0, sx + 90, 0);
  sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.7)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = sh; ctx.fillText(text, track / 2, 0); ctx.globalCompositeOperation = 'source-over';
  // rules with a diamond in the middle
  const rw = w * 0.5 * ease, ry = size * 0.66;
  ctx.strokeStyle = col === 'red' ? '#e0322a' : '#e8c25e'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 26, ry); ctx.lineTo(s * rw, ry); ctx.stroke(); }
  ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(0, ry - 11); ctx.lineTo(11, ry); ctx.lineTo(0, ry + 11); ctx.lineTo(-11, ry); ctx.fill();
  try { ctx.letterSpacing = '0px'; } catch (_) {}
  if (kicker) { ctx.font = `600 ${size * 0.26}px Cinzel, serif`; try { ctx.letterSpacing = `${size * 0.08}px`; } catch (_) {} ctx.fillStyle = 'rgba(255,240,205,0.9)'; ctx.fillText(kicker, 0, -size * 0.85); try { ctx.letterSpacing = '0px'; } catch (_) {} }
  if (sub) { ctx.globalAlpha = Math.min(1, Math.max(0, t * 4 - 0.6)); ctx.font = `italic 600 ${size * 0.36}px Playfair, serif`;
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff3dc'; ctx.fillText(sub, 0, size * 1.08); }
  ctx.restore();
}
// Security-monitor HUD: framed feed, scan lines, static, NO SIGNAL, timestamp.
export function cctvHUD(ctx, t, { cam = 'CAM 00  —  APOLLO BALCONY', time = '19.10.2025  09:31:', y0 = 380, h = 620 } = {}) {
  const x0 = 90, w = 900, a = Math.min(1, t * 5);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(4,8,10,0.55)'; ctx.fillRect(x0, y0, w, h);
  // static noise
  const seed = Math.floor(t * 60);
  for (let i = 0; i < 900; i++) { const r = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1, r2 = Math.abs(Math.sin((i + 7) * 39.3468 + seed * 11.135) * 24634.6345) % 1;
    ctx.fillStyle = `rgba(220,230,235,${0.08 + r * 0.25})`; ctx.fillRect(x0 + r * w, y0 + r2 * h, 3 + r * 5, 2); }
  for (let yy = y0; yy < y0 + h; yy += 6) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x0, yy, w, 2); }
  const band = y0 + ((t * 0.7) % 1) * h; ctx.fillStyle = 'rgba(200,220,230,0.08)'; ctx.fillRect(x0, band, w, 40);
  // frame corners
  ctx.strokeStyle = 'rgba(230,240,240,0.85)'; ctx.lineWidth = 4;
  for (const [x, yy, sx, sy] of [[x0, y0, 1, 1], [x0 + w, y0, -1, 1], [x0, y0 + h, 1, -1], [x0 + w, y0 + h, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, yy + sy * 60); ctx.lineTo(x, yy); ctx.lineTo(x + sx * 60, yy); ctx.stroke(); }
  ctx.font = '34px TechMono, monospace'; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillStyle = '#e6eef0';
  ctx.fillText(cam, x0 + 30, y0 + 26);
  const ss = String(Math.floor(4 + t * 3)).padStart(2, '0'); ctx.textAlign = 'right'; ctx.fillText(time + ss, x0 + w - 30, y0 + h - 60);
  if (Math.sin(t * 18) > 0) { ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(x0 + w - 150, y0 + 44, 12, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#e6eef0'; ctx.fillText('REC', x0 + w - 30, y0 + 26);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '96px TechMono, monospace';
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(540 - 330, y0 + h / 2 - 70, 660, 140);
  ctx.fillStyle = Math.sin(t * 9) > -0.6 ? '#ff3b30' : '#7a1a16'; ctx.fillText('NO SIGNAL', 540, y0 + h / 2);
  ctx.restore();
}

// ---------- realistic fire: teardrop flame cards in three layers, embers, smoke, ground glow ----------
function flameTex(E) { return E.canvasTex('flameTear', 128, 256, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h * 0.72, 2, w / 2, h * 0.62, h * 0.5);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,240,200,0.9)'); g.addColorStop(0.6, 'rgba(255,200,120,0.35)'); g.addColorStop(1, 'rgba(255,160,60,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(w / 2, 4); c.bezierCurveTo(w * 0.9, h * 0.45, w * 0.95, h * 0.85, w / 2, h - 4); c.bezierCurveTo(w * 0.05, h * 0.85, w * 0.1, h * 0.45, w / 2, 4); c.fill(); }); }
function smokeTex(E) { return E.canvasTex('smokePuff', 128, 128, (c, w, h) => {
  for (let i = 0; i < 14; i++) { const x = w * (0.3 + 0.4 * Math.abs(Math.sin(i * 7.1))), y = h * (0.3 + 0.4 * Math.abs(Math.sin(i * 3.7))), r = w * (0.18 + 0.12 * Math.abs(Math.sin(i * 1.9)));
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } }); }
export function flames(E, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); E.scene.add(g);
  const ft = flameTex(E), st = smokeTex(E), dot = E.softDot(), list = [];
  const layers = [[22, '#ff4a12', 1.0, 0.55], [26, '#ff9a2a', 0.75, 0.8], [18, '#ffe7a0', 0.45, 1.0]];
  layers.forEach(([n, col, size, op], li) => { for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); g.add(sp); list.push([sp, rnd(), rnd(), rnd(), size, op, li]); } });
  const embers = []; for (let i = 0; i < 40; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#ffb04a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(sp); embers.push([sp, rnd(), rnd(), rnd()]); }
  const smoke = []; for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, color: '#1c1a19', transparent: true, depthWrite: false })); g.add(sp); smoke.push([sp, rnd(), rnd()]); }
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.6 * s, 32), new THREE.MeshBasicMaterial({ map: dot, color: '#ff7a2a', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.02 - y; g.add(glow);
  const L = new THREE.PointLight('#ff8a3a', 30 * s, 14 * s, 1.5); L.position.set(0, 0.9 * s, 0.5 * s); g.add(L);
  const L2 = new THREE.PointLight('#ff5a1a', 12 * s, 8 * s, 1.6); L2.position.set(0.4 * s, 0.4 * s, -0.4 * s); g.add(L2);
  E.updaters.push((t, sec) => {
    list.forEach(([sp, a, b, c, size, op, li]) => { const sp_ = 1.1 + b * 0.9 + li * 0.25, u = (sec * sp_ + a) % 1;
      const turb = Math.sin(sec * 7 + a * 30) * 0.07 + Math.sin(sec * 13 + c * 20) * 0.03;
      sp.position.set(((c - 0.5) * 0.9 * (1 - u * 0.8) + turb * u * 2) * s, (u * (1.5 - li * 0.35) + 0.05) * s, (b - 0.5) * 0.5 * s);
      const sc = (1 - u * 0.7) * size * s * (0.6 + c * 0.6); sp.scale.set(sc * 0.55, sc * (1.1 + u * 0.6), 1);
      sp.material.opacity = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.2)), 0.8) * op; sp.material.rotation = turb * 2; });
    embers.forEach(([sp, a, b, c]) => { const u = (sec * (0.5 + b * 0.6) + a) % 1; sp.position.set(((c - 0.5) * 0.8 + Math.sin(sec * 3 + a * 9) * 0.25 * u) * s, (0.3 + u * 3.2) * s, (b - 0.5) * 0.6 * s);
      sp.scale.setScalar(0.035 * s * (1 - u)); sp.material.opacity = (1 - u) * (Math.sin(sec * 30 + a * 50) > -0.3 ? 1 : 0.3); });
    smoke.forEach(([sp, a, b]) => { const u = (sec * 0.28 + a) % 1; sp.position.set(((b - 0.5) * 0.5 + u * 0.8) * s, (1.3 + u * 3.6) * s, (b - 0.5) * 0.3 * s); const sc = (0.9 + u * 2.6) * s; sp.scale.set(sc, sc, 1); sp.material.opacity = 0.75 * Math.sin(Math.PI * u); sp.material.rotation = a * 6 + u; });
    const f = 0.8 + 0.25 * Math.sin(sec * 17) * Math.sin(sec * 7.3) + 0.1 * Math.sin(sec * 31); L.intensity = 30 * s * f; L2.intensity = 12 * s * (1.8 - f); glow.material.opacity = 0.4 + 0.2 * f; });
  return g;
}

// ---------- DNA: space-filling molecular model (CPK colours), glossy atoms, instanced ----------
export function dnaHelix(E, { pos = [0, 2.6, 0], h = 3, turns = 2.5, r = 0.42, spin = 0.5 } = {}) {
  const g = new THREE.Group(), N = Math.round(turns * 10.5) * 2, env = E.scene.environment;
  const atom = (col) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 1.3 });
  const kinds = { P: ['#e8891e', 0.075], O: ['#d8282a', 0.06], C: ['#4a4f58', 0.062], N: ['#3a5ad8', 0.058], H: ['#eef0f2', 0.04] };
  const pts = { P: [], O: [], C: [], N: [], H: [] };
  for (let i = 0; i < N; i++) { const u = i / N, y = u * h - h / 2;
    for (const strand of [0, 1]) { const a = u * turns * 6.283 + strand * Math.PI * 0.78; const cx = Math.cos(a), cz = Math.sin(a);
      pts.P.push([cx * r, y, cz * r]); pts.O.push([cx * (r + 0.07), y + 0.05, cz * (r + 0.07)], [cx * (r + 0.05), y - 0.06, cz * (r + 0.07)]);
      pts.C.push([cx * (r - 0.1), y + 0.02, cz * (r - 0.1)], [Math.cos(a + 0.12) * (r - 0.06), y - 0.04, Math.sin(a + 0.12) * (r - 0.06)]);
      pts.H.push([Math.cos(a - 0.12) * (r - 0.02), y + 0.07, Math.sin(a - 0.12) * (r - 0.02)]); }
    // base pair across the middle
    const a0 = u * turns * 6.283, a1 = a0 + Math.PI * 0.78, p0 = new THREE.Vector3(Math.cos(a0) * (r - 0.16), y, Math.sin(a0) * (r - 0.16)), p1 = new THREE.Vector3(Math.cos(a1) * (r - 0.16), y, Math.sin(a1) * (r - 0.16));
    for (let j = 0; j <= 5; j++) { const q = p0.clone().lerp(p1, j / 5); (j % 2 ? pts.N : pts.C).push([q.x, q.y + (j % 3 - 1) * 0.015, q.z]); if (j === 2) pts.H.push([q.x, q.y + 0.055, q.z]); } }
  const sph = new THREE.SphereGeometry(1, 18, 12), dummy = new THREE.Object3D();
  for (const [kname, arr] of Object.entries(pts)) { const [col, rad] = kinds[kname]; const im = new THREE.InstancedMesh(sph, atom(col), arr.length);
    arr.forEach((p, i) => { dummy.position.set(...p); dummy.scale.setScalar(rad * (h / 3)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); im.castShadow = true; g.add(im); }
  E.updaters.push((t, s) => { g.rotation.y = s * spin; });
  g.position.set(...pos); E.scene.add(g); return g;
}

// ---------- forensic lab, more furniture and practical lights ----------
export function lab(E) {
  const k = M(E), S = E.scene;
  S.background = new THREE.Color('#0c121a');
  wetFloor(E, { size: [60, 60], overlay: 'paving', rep: [24, 24], tint: 0x6a7686, opacity: 0.5 });
  S.add(new THREE.HemisphereLight('#cfe0ff', '#1a2028', 0.9));
  const wallM = new THREE.MeshStandardMaterial({ color: '#d8dde2', roughness: 0.6 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 7), wallM); back.position.set(0, 3.5, -6.5); S.add(back);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), wallM); w.position.set(sx * 9, 3.5, 1); w.rotation.y = -sx * Math.PI / 2; S.add(w); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), new THREE.MeshStandardMaterial({ color: '#eef0f2', roughness: 0.8 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 7, 1); S.add(ceil);
  for (let x = -6; x <= 6; x += 4) for (const z of [-3, 1, 5]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), new THREE.MeshBasicMaterial({ color: '#f4f8ff' })); p.rotation.x = Math.PI / 2; p.position.set(x, 6.98, z); S.add(p); }
  const top = new THREE.SpotLight('#eef4ff', 140, 14, 0.6, 0.6, 1.2); top.position.set(0, 6.5, 1.5); top.target.position.set(0, 1, 0); top.castShadow = true; S.add(top); S.add(top.target);
  const fill = new THREE.RectAreaLight ? null : null;
  // centre bench: steel top, cabinet base
  const benchTop = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.08, 2.0, 2, 0.02), k.chrome); benchTop.position.set(0, 1.03, 0); S.add(benchTop);
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 1.8), new THREE.MeshStandardMaterial({ color: '#e6e9ec', roughness: 0.5 })); base.position.set(0, 0.5, 0); S.add(base);
  for (let x = -1.6; x <= 1.6; x += 0.8) { const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.03), k.chrome); hdl.position.set(x, 0.85, 0.91); S.add(hdl); }
  // back wall: cabinets, shelves of sample boxes, sequencer, monitors, fume hood
  const cab = new THREE.MeshStandardMaterial({ color: '#f2f3f4', roughness: 0.45 });
  for (let x = -12; x <= 12; x += 1.2) { const c = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.9, 0.6, 2, 0.02), cab); c.position.set(x, 0.45, -6.1); S.add(c);
    const u = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.8, 0.4, 2, 0.02), cab); u.position.set(x, 5.2, -6.25); S.add(u); }
  const counter = new THREE.Mesh(new THREE.BoxGeometry(25, 0.06, 0.7), new THREE.MeshStandardMaterial({ color: '#2a2e34', roughness: 0.25, metalness: 0.2 })); counter.position.set(0, 0.93, -6.1); S.add(counter);
  const boxCols = ['#3a7ad8', '#e8e8e8', '#d84a3a', '#f2c23a', '#3aa86a'];
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.28 + rnd() * 0.2, 0.2 + rnd() * 0.15, 0.3), new THREE.MeshStandardMaterial({ color: boxCols[i % 5], roughness: 0.5 })); b.position.set(-11 + i * 0.55, 4.0 + (i % 2) * 0.02, -6.3); S.add(b); }
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(25, 0.04, 0.4), k.steel); shelf.position.set(0, 3.88, -6.3); S.add(shelf);
  // sequencer + centrifuge + microscope on the back counter
  const seq = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.9, 0.6, 3, 0.06), cab); seq.position.set(-3.5, 1.42, -6.0); S.add(seq);
  const seqWin = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.4), new THREE.MeshStandardMaterial({ color: '#2a3440', metalness: 0.6, roughness: 0.05, emissive: '#2ae0ff', emissiveIntensity: 0.25 })); seqWin.position.set(-3.5, 1.5, -5.69); S.add(seqWin);
  const cen = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.35, 28), cab); cen.position.set(-1.6, 1.13, -6.0); S.add(cen);
  const micro = new THREE.Group(); micro.position.set(1.4, 0.96, -6.0); S.add(micro);
  for (const [geo, y, rx] of [[new THREE.BoxGeometry(0.4, 0.06, 0.5), 0.03, 0], [new THREE.BoxGeometry(0.08, 0.5, 0.12), 0.3, 0], [new THREE.CylinderGeometry(0.05, 0.05, 0.35, 16), 0.55, 0.6]]) { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#1a1c20', roughness: 0.3, metalness: 0.4 })); m.position.set(0, y, -0.05); m.rotation.x = rx; micro.add(m); }
  for (let x = -8; x <= 8; x += 3.2) { if (Math.abs(x) < 1) continue; const mon = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.95), new THREE.MeshBasicMaterial({ map: E.canvasTex('mon2' + x, 320, 190, (c, w, h) => { c.fillStyle = '#071622'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { const cols = ['#3a8aff', '#3ad86a', '#ffcc3a', '#ff4a4a'][i]; c.strokeStyle = cols; c.lineWidth = 1.5; c.beginPath(); for (let xx = 0; xx < w; xx += 3) { const v = Math.max(0, Math.sin(xx * 0.11 + i * 1.7 + x)) ** 6; c.lineTo(xx, h * 0.8 - v * h * 0.55); } c.stroke(); }
      c.fillStyle = '#9fd8ff'; c.font = '13px monospace'; c.fillText('STR PROFILE  D8S1179  D21S11  TH01', 8, 16); }) }));
    mon.position.set(x, 2.4, -6.35); S.add(mon); const fr = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 0.05), k.black); fr.position.set(x, 2.4, -6.39); S.add(fr); }
  // glassware on the centre bench
  const glass = new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', roughness: 0.02, transmission: 0.9, thickness: 0.02, transparent: true, opacity: 0.5, envMapIntensity: 2 });
  for (const [x, z, hgt] of [[1.7, -0.6, 0.25], [1.9, -0.4, 0.18], [-1.8, -0.6, 0.3]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, hgt, 18, 1, true), glass); b.position.set(x, 1.07 + hgt / 2, z); S.add(b); }
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.2), new THREE.MeshStandardMaterial({ color: '#3a7ad8', roughness: 0.5 })); rack.position.set(-1.5, 1.1, -0.65); S.add(rack);
  for (let i = 0; i < 6; i++) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.14, 8), glass); tb.position.set(-1.7 + i * 0.08, 1.18, -0.65); S.add(tb); }
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#8a96a6'); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.6), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); const a = i / 8 * 6.28; b.position.set(Math.cos(a) * 8, 5, Math.sin(a) * 8); b.lookAt(0, 0, 0); envScene.add(b); }
  const pm = new THREE.PMREMGenerator(E.renderer); S.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose(); S.environmentIntensity = 0.9;
  S.fog = new THREE.FogExp2('#0c121a', 0.015); E.atmos('dust', 200); E.preset = 'interior';
}

// ---------- evidence: hard hat with suspension, crumpled hi-vis, work gloves, gas blowtorch, bags, tent markers, scale ----------
export function evidence(E, { pos = [0, 1.06, 0], tags = true, light = 0 } = {}) {
  const k = M(E), g = new THREE.Group(), env = E.scene.environment;
  if (light) { const l = new THREE.SpotLight('#fff4e4', light * 0.7, 6, 0.7, 0.6, 1.3); l.position.set(0.3, 2.2, 1.0); l.target.position.set(0, 0, 0); g.add(l); g.add(l.target); }
  // hard hat
  const shellM = new THREE.MeshPhysicalMaterial({ color: '#efeee8', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, envMap: env, envMapIntensity: 1.2 });
  const hat = new THREE.Group(); hat.position.set(-0.85, 0, 0.1); hat.rotation.set(0, 0.6, 0.12); g.add(hat);
  const shell = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.24], [0.08, 0.235], [0.16, 0.205], [0.2, 0.15], [0.215, 0.07], [0.22, 0.03], [0.225, 0.02]].map(([r, y]) => new THREE.Vector2(r, y)), 36), shellM); shell.scale.set(1, 1, 1.18); hat.add(shell);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.014, 36, 1, false), shellM); brim.scale.set(1, 1, 1.25); brim.position.set(0, 0.02, 0.03); hat.add(brim);
  for (const x of [-0.05, 0, 0.05]) { const rb = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.02, 0.44), shellM); rb.position.set(x, 0.235 - Math.abs(x) * 0.15, 0); hat.add(rb); }
  const strapM = new THREE.MeshStandardMaterial({ color: '#2a2b2e', roughness: 0.8 });
  for (let i = 0; i < 2; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 4, 24, Math.PI), strapM); s.rotation.y = i * Math.PI / 2; s.position.y = 0.03; hat.add(s); }
  const chin = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.006, 4, 24, Math.PI), strapM); chin.rotation.set(Math.PI / 2, 0, 0); chin.position.set(0.02, 0.012, 0.05); hat.add(chin);
  // crumpled hi-vis vest: displaced plane + reflective strips following the folds
  const crumple = (geo, seed) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.018 * Math.sin(x * 6.3 + y * 4.1 + seed) + 0.012 * Math.sin(x * 13.7 - y * 9.3 + seed * 2) + 0.008 * Math.sin(x * 29 + y * 21 + seed * 3) + 0.03 * Math.exp(-((x - 0.1) ** 2 + (y + 0.05) ** 2) * 30)); } geo.computeVertexNormals(); return geo; };
  const vestM = new THREE.MeshStandardMaterial({ color: '#cfd42a', roughness: 0.7, emissive: '#4a4c08', emissiveIntensity: 0.15, side: THREE.DoubleSide });
  const vest = new THREE.Mesh(crumple(new THREE.PlaneGeometry(0.85, 0.6, 40, 30), 1.3), vestM); vest.rotation.set(-Math.PI / 2, 0, 0.25); vest.position.set(0.15, 0.03, -0.25); g.add(vest);
  const refl = new THREE.MeshStandardMaterial({ color: '#dfe4ea', metalness: 1, roughness: 0.15, envMap: env, envMapIntensity: 2.5, side: THREE.DoubleSide });
  for (const yy of [-0.1, 0.08]) { const sg = new THREE.PlaneGeometry(0.85, 0.05, 40, 2); sg.translate(0, yy, 0); const st = new THREE.Mesh(crumple(sg, 1.3), refl); st.position.z = 0.004; vest.add(st); }
  const neckCut = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 1 })); neckCut.position.set(0, 0.25, 0.04); neckCut.scale.y = 0.6; vest.add(neckCut);
  // gloves: palm, curled fingers with knuckles, cuff, grip dots
  const gloveM = new THREE.MeshStandardMaterial({ color: '#26272a', roughness: 0.75 }), cuffM = new THREE.MeshStandardMaterial({ color: '#c83a2a', roughness: 0.7 });
  const glove = (x, z, ry) => { const gl = new THREE.Group(); gl.position.set(x, 0.035, z); gl.rotation.y = ry; g.add(gl);
    const palm = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.05, 0.17, 3, 0.022), gloveM); gl.add(palm);
    for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-0.052 + i * 0.035, 0, -0.085); gl.add(f);
      const p1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.045, 4, 8), gloveM); p1.rotation.x = Math.PI / 2 - 0.2; p1.position.z = -0.03; f.add(p1);
      const p2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.035, 4, 8), gloveM); p2.rotation.x = Math.PI / 2 - 0.9; p2.position.set(0, -0.012, -0.07 - (i === 0 || i === 3 ? -0.008 : 0)); f.add(p2); }
    const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.05, 4, 8), gloveM); th.rotation.set(Math.PI / 2, 0, 0.9); th.position.set(0.085, 0, -0.02); gl.add(th);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.07, 18, 1, true), cuffM); cuff.rotation.x = Math.PI / 2; cuff.scale.set(1, 1, 0.55); cuff.position.z = 0.11; gl.add(cuff); return gl; };
  glove(0.78, 0.35, -0.4); glove(0.95, 0.12, 0.5).rotation.z = Math.PI;
  // blowtorch: gas cartridge with label, brass valve, burner tube
  const torch = new THREE.Group(); torch.position.set(-0.2, 0.065, 0.48); torch.rotation.y = 0.5; g.add(torch);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 24), new THREE.MeshPhysicalMaterial({ color: '#c41e26', roughness: 0.3, clearcoat: 1, envMap: env })); can.rotation.z = Math.PI / 2; torch.add(can);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.12, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#f2f2f2', roughness: 0.6 })); label.rotation.z = Math.PI / 2; torch.add(label);
  const brass = new THREE.MeshStandardMaterial({ color: '#c89a3a', metalness: 1, roughness: 0.25, envMap: env });
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.06, 16), brass); valve.rotation.z = Math.PI / 2; valve.position.x = 0.18; torch.add(valve);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 12), new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.5 })); knob.position.set(0.18, 0.045, 0); torch.add(knob);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 12), k.steel); tube.rotation.z = Math.PI / 2; tube.position.x = 0.32; torch.add(tube);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.06, 14), brass); nozzle.rotation.z = Math.PI / 2; nozzle.position.x = 0.45; torch.add(nozzle);
  // evidence bag with red seal, and a photo scale
  const bag = new THREE.Mesh(crumple(new THREE.PlaneGeometry(0.3, 0.4, 16, 16), 4), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.1, transmission: 0.8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })); bag.rotation.set(-Math.PI / 2, 0, -0.3); bag.position.set(0.5, 0.012, 0.75); g.add(bag);
  const seal = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.04), new THREE.MeshStandardMaterial({ color: '#d02020', roughness: 0.5 })); seal.position.set(0, 0.18, 0.003); bag.add(seal);
  const scale = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.004, 0.04), new THREE.MeshBasicMaterial({ map: E.canvasTex('ruler', 300, 40, (c, w, h) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let i = 0; i < 30; i++) { c.fillRect(i * 10, 0, i % 2 ? 10 : 0, h / 2); c.fillRect(i * 10, 0, 1, i % 5 ? 12 : 22); } }) })); scale.position.set(-0.75, 0.003, 0.45); scale.rotation.y = 0.6; g.add(scale);
  if (tags) for (const [x, z, n] of [[-0.85, 0.45, 1], [0.1, 0.12, 2], [0.75, 0.62, 3], [-0.2, 0.72, 4]]) {
    const tm = new THREE.MeshStandardMaterial({ map: E.canvasTex('tent' + n, 128, 100, (c, w, h) => { c.fillStyle = '#ffd21a'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = 'bold 72px sans-serif'; c.textAlign = 'center'; c.fillText(String(n), w / 2, 80); }), roughness: 0.4 });
    const tent = new THREE.Group(); tent.position.set(x, 0, z); tent.rotation.y = rnd() * 0.6 - 0.3; g.add(tent);
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.08), tm); f.position.set(0, 0.036, s * 0.018); f.rotation.x = s * 0.42; f.rotation.y = s > 0 ? 0 : Math.PI; tent.add(f); } }
  g.position.set(...pos); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); E.scene.add(g); return g;
}

// realistic fingerprint (ridge flow with minutiae) on a scanner, plus match markers
export function fingerprint(ctx, t, x = 540, y = 820, r = 210) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = Math.min(1, t * 3);
  ctx.fillStyle = 'rgba(10,16,22,0.78)'; ctx.beginPath(); ctx.roundRect(-r * 1.1, -r * 1.35, r * 2.2, r * 2.7, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(160,200,220,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.78, r * 1.05, 0, 0, 7); ctx.clip();
  ctx.fillStyle = '#d8dcd8'; ctx.fillRect(-r, -r * 1.2, r * 2, r * 2.4);
  ctx.strokeStyle = '#2a2c2e'; ctx.lineCap = 'round';
  for (let i = 1; i < 34; i++) { const rr = i * r * 0.034; ctx.lineWidth = r * 0.016; ctx.beginPath(); let started = false;
    for (let a = 0; a <= 6.3; a += 0.04) { const n = Math.sin(a * 3 + i * 0.7) * 0.06 + Math.sin(a * 7 + i * 1.3) * 0.025, loop = a > 4.2 && a < 5.3 ? (1 + (a - 4.2) * 0.7) : 1;
      const px = Math.cos(a) * rr * (1 + n) * 0.85 * loop, py = Math.sin(a) * rr * (1 + n) * 1.15 - (a > 3.4 && a < 6 ? 0 : 0) + (i > 22 ? (Math.sin(a) > 0.2 ? r * 0.08 : 0) : 0);
      const gap = Math.sin(a * 11 + i * 5.1) > 0.93; if (gap) { started = false; continue; }
      if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py); }
    ctx.stroke(); }
  const sweep = -r * 1.1 + ((t * 0.8) % 1) * r * 2.2; const sg = ctx.createLinearGradient(0, sweep - 30, 0, sweep + 30); sg.addColorStop(0, 'rgba(90,255,160,0)'); sg.addColorStop(0.5, 'rgba(90,255,160,0.45)'); sg.addColorStop(1, 'rgba(90,255,160,0)'); ctx.fillStyle = sg; ctx.fillRect(-r, sweep - 30, r * 2, 60);
  ctx.restore();
  const pts = [[-0.3, -0.4], [0.25, -0.2], [-0.1, 0.15], [0.35, 0.35], [-0.4, 0.45], [0.05, -0.65], [0.15, 0.7]];
  const shown = Math.floor(pts.length * Math.min(1, t * 1.6));
  ctx.strokeStyle = '#4aff8a'; ctx.lineWidth = 3;
  for (let i = 0; i < shown; i++) { const [px, py] = pts[i]; ctx.beginPath(); ctx.arc(px * r, py * r, 13, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px * r + 13, py * r); ctx.lineTo(r * 1.0, py * r); ctx.stroke(); }
  ctx.font = '26px TechMono, monospace'; ctx.fillStyle = '#9fffc0'; ctx.textAlign = 'left'; ctx.fillText(`MINUTIAE  ${shown * 3 + 2}`, -r, r * 1.22);
  ctx.restore();
}

// ---------- airport extras: ceiling slats, gate signs, check-in counters, trolleys, plants, ad lightboxes ----------
export function airportDetail(E) {
  const k = M(E), S = E.scene;
  const slat = new THREE.MeshStandardMaterial({ color: '#cfc6b8', roughness: 0.5 });
  for (let x = -56; x <= 56; x += 1.2) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.4, 40), slat); s.position.set(x, 13.6, 5); S.add(s); }
  const sign = (txt, x, y, z, ry = 0, w = 6) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, 0.18), new THREE.MeshBasicMaterial({ map: E.canvasTex('sg' + txt, 600, 90, (c, W, H) => { c.fillStyle = '#ffcf1a'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.font = 'bold 54px sans-serif'; c.fillText(txt, 24, 66); }) }));
    m.position.set(x, y, z); m.rotation.y = ry; S.add(m); const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 13.6 - y - 0.45, 6), k.steel); rod.position.set(x, (13.6 + y + 0.45) / 2, z); S.add(rod); };
  sign('➜  GATES K30 - K52', -6, 8.5, 2, 0, 7); sign('✈  DEPARTURES', 10, 8.5, 9, -0.2, 6);
  const desk = new THREE.MeshStandardMaterial({ color: '#e8e4dc', roughness: 0.35 }), dark = new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: 0.4 });
  for (let x = -34; x <= -12; x += 3.2) { const d = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.1, 0.9, 2, 0.05), desk); d.position.set(x, 0.55, 12); S.add(d);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.35), new THREE.MeshBasicMaterial({ color: '#2a6aff' })); sc.position.set(x, 1.7, 11.54); S.add(sc);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.9), dark); belt.position.set(x + 1.5, 0.18, 12); S.add(belt); }
  for (const [x, z] of [[8, 9], [-9, 7], [16, 3], [-18, 4]]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.8, 20), dark); pot.position.set(x, 0.4, z); S.add(pot);
    for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), new THREE.MeshStandardMaterial({ color: '#3a6a2a', roughness: 0.8 })); l.position.set(x + Math.cos(i) * 0.35, 1.2 + (i % 3) * 0.35, z + Math.sin(i * 1.7) * 0.35); l.scale.set(1, 1.3, 1); S.add(l); } }
  for (const [x, z, r] of [[4, 8, 0.4], [5.2, 8.6, 0.2], [-3, 10, -0.3]]) { const tr = new THREE.Group(); tr.position.set(x, 0, z); tr.rotation.y = r; S.add(tr);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 1.0), k.chrome); fr.position.y = 0.3; tr.add(fr);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.9, 0.05), k.chrome); hd.position.set(0, 0.75, -0.5); tr.add(hd);
    for (const [bx, by, bz, c] of [[0, 0.6, 0, '#1a2a4a'], [0.05, 0.95, 0.1, '#8a2a2a']]) { const b = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.36, 0.7, 2, 0.05), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 })); b.position.set(bx, by, bz); tr.add(b); }
    for (const sx of [-0.25, 0.25]) for (const sz of [-0.4, 0.4]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12), k.rubber); w.rotation.z = Math.PI / 2; w.position.set(sx, 0.07, sz); tr.add(w); } }
  for (const x of [-24, -8, 8, 24]) { const ad = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.4, 0.3), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveMap: E.canvasTex('ad' + x, 220, 340, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, x > 0 ? '#1a2a5a' : '#5a1a2a'); g.addColorStop(1, '#0a0a14'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8c25e'; c.font = 'bold 30px serif'; c.textAlign = 'center'; c.fillText(x > 0 ? 'PARIS' : 'LUXE', W / 2, H * 0.8); c.beginPath(); c.arc(W / 2, H * 0.4, 50, 0, 7); c.fill(); }), emissiveIntensity: 0.9 })); ad.position.set(x, 2.2, 3.6); S.add(ad); }
  E.crowd(12, { center: [-20, 0, 12], spread: [18, 3], types: ['tourist', 'tourist2', 'woman', 'villager'], h: 1.75, pose: ['down', 'hold'], expr: 'neutral' });
}

// jewel macro shots: a real gallery behind the hero (no black void), pedestal, spot + rim lights
export function jewelRoom(E, { col = '#ffd9a0', pedestal = true, ped = 0.95 } = {}) {
  const S = E.scene, before = new Set(S.children);
  apolloGallery(E);
  for (const c of [...S.children]) if (!before.has(c)) c.position.z += 26;
  const k = M(E);
  if (pedestal) { const marble = new THREE.MeshPhysicalMaterial({ color: '#141416', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, envMap: S.environment });
    const col1 = new THREE.Mesh(new RoundedBoxGeometry(0.9, ped, 0.9, 3, 0.03), marble); col1.position.y = ped / 2; S.add(col1);
    const capT = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.06, 1.0, 3, 0.02), k.gold); capT.position.y = ped + 0.03; S.add(capT);
    const vel = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.05, 0.86, 3, 0.02), new THREE.MeshStandardMaterial({ color: '#141a3a', roughness: 1 })); vel.position.y = ped + 0.085; S.add(vel); }
  for (const [x, y, z, c, i] of [[-2.2, 3.2, 2.6, col, 9], [2.4, 2.2, 1.6, '#cfe0ff', 6], [0, 3.6, -1.8, '#ffffff', 8]]) { const l = new THREE.PointLight(c, i, 9, 1.5); l.position.set(x, y, z); S.add(l); }
  const spot = new THREE.SpotLight('#fff6e8', 22, 8, 0.32, 0.5, 1.2); spot.position.set(0.4, 5, 1.2); spot.target.position.set(0, 1.2, 0); spot.castShadow = true; S.add(spot); S.add(spot.target);
  bokehField(E, { col, z: -10 });
  E.renderer.toneMappingExposure = 0.85;
  E.preset = 'interior';
}

// a single loose cut stone (for jewels knocked off a piece)
export function looseGem(E, { r = 0.012, kind = 'diamond' } = {}) {
  const m = new THREE.Mesh(gemGeo.diamond, gm(E, kind)); m.scale.setScalar(r); m.castShadow = true; E.scene.add(m); return m;
}
