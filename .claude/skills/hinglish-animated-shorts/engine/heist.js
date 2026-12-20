// Heist / museum kit: Louvre courtyard + glass pyramid, palace facades with mansard roofs,
// Seine quay, Apollo Gallery interior, vitrines, crown jewels with sparkles, lift truck,
// scooters, stopwatch, police cars, airport, DNA lab, jail, gold question mark.
// Every builder takes the Engine (E). Units are metres; characters use h ~ 1.8.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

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
export function liftTruck(E, { pos = [0, 0, 9], rotY = 0, angle = 1.05, len = 13, lift = 0 } = {}) {
  const k = M(E), g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: '#f2f2ee', metalness: 0.5, roughness: 0.22, envMapIntensity: 1.8 });
  const blue = new THREE.MeshStandardMaterial({ color: '#2a4a8a', metalness: 0.5, roughness: 0.25 });
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 2.2), paint); cab.position.set(3.8, 1.85, 0); g.add(cab);
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.1), k.glassWin); wind.position.set(4.92, 2.4, 0); wind.rotation.y = Math.PI / 2; g.add(wind);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1), k.glassWin); sw.position.set(3.9, 2.4, s * 1.11); sw.rotation.y = s > 0 ? 0 : Math.PI; g.add(sw); }
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 2), k.chrome); grille.position.set(5.02, 1.1, 0); g.add(grille);
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), new THREE.MeshBasicMaterial({ color: '#fff6dc' })); hl.position.set(5.04, 1.15, s * 0.8); hl.rotation.y = Math.PI / 2; g.add(hl); }
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.25, 2.42), blue); stripe.position.set(0.6, 1.2, 0); g.add(stripe);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.5, 2.4), k.steel); bed.position.set(-0.6, 0.95, 0); g.add(bed);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.4, 1.6), k.black); chassis.position.set(0.5, 0.6, 0); g.add(chassis);
  for (const [x, z] of [[3.8, 1.05], [3.8, -1.05], [-1.8, 1.05], [-1.8, -1.05], [-3, 1.05], [-3, -1.05]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16), k.rubber); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); g.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.37, 10), k.chrome); hub.rotation.x = Math.PI / 2; hub.position.copy(w.position); g.add(hub); }
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1, 0.2), k.steel); st.position.set(-3.2, 0.6, s * 1.4); g.add(st); const ft = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), k.steel); ft.position.set(-3.2, 0.08, s * 1.4); g.add(ft); }
  // ladder: pivot at the rear of the bed, rises toward -z (the facade) when rotY = 0... we tilt in the x-y plane, rotY places it
  const lad = new THREE.Group(); lad.position.set(-2.8, 1.3, 0); g.add(lad);
  const tilt = new THREE.Group(); tilt.rotation.z = angle; lad.add(tilt);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 0.14), k.chrome); r.position.set(len / 2, 0, s * 0.42); tilt.add(r); }
  for (let x = 0.4; x < len; x += 0.45) { const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.84, 5), k.steel); rung.rotation.x = Math.PI / 2; rung.position.set(x, 0, 0); tilt.add(rung); }
  const plat = new THREE.Group(); tilt.add(plat);
  const pb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 1.3), k.steel); plat.add(pb);
  for (const [x, z] of [[-0.7, 0.65], [0.7, 0.65], [-0.7, -0.65], [0.7, -0.65]]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.06), new THREE.MeshStandardMaterial({ color: '#e8a020', metalness: 0.5, roughness: 0.3 })); post.position.set(x, 0.5, z); plat.add(post); }
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 1.35), new THREE.MeshStandardMaterial({ color: '#e8a020', metalness: 0.5, roughness: 0.3 })); top.position.y = 1; plat.add(top);
  plat.rotation.z = -angle; // keep basket level
  const setLift = (u) => { plat.position.set(0.8 + u * (len - 1.6), 0.2, 0); };
  setLift(lift);
  g.userData.setLift = setLift; g.userData.platform = plat; g.userData.tilt = tilt;
  g.position.set(...pos); g.rotation.y = rotY; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); E.scene.add(g); return g;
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

// ---------- jewels ----------
function sparkles(E, parent, pts, { size = 0.06, n = null, speed = 2.2 } = {}) {
  const k = M(E), list = [];
  for (const p of (n ? pts.filter((_, i) => i % Math.ceil(pts.length / n) === 0) : pts)) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.sparkle, color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    s.position.copy(p); parent.add(s); list.push([s, rnd() * 6.28, 0.6 + rnd()]);
  }
  E.updaters.push((t, sec) => list.forEach(([s, ph, sp]) => { const v = Math.pow(Math.max(0, Math.sin(sec * speed * sp + ph)), 8); s.material.opacity = v; s.scale.setScalar(size * (0.4 + v)); s.material.rotation = sec * 0.6 + ph; }));
}
const gemGeo = { diamond: new THREE.OctahedronGeometry(1, 0), cushion: new THREE.IcosahedronGeometry(1, 0), drop: (() => { const g = new THREE.OctahedronGeometry(1, 0); g.scale(0.75, 1.25, 0.6); return g; })() };
export function necklace(E, { pos = [0, 0, 0], s = 1, stone = 'emerald', rot = [-Math.PI / 2.4, 0, 0] } = {}) {
  const k = M(E), g = new THREE.Group(), spark = [];
  const N = 15, pts = []; for (let i = 0; i <= 60; i++) { const a = Math.PI * (0.08 + 0.84 * i / 60); pts.push(new THREE.Vector3(Math.cos(a) * 0.32 * s, -Math.sin(a) * 0.36 * s, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.008 * s, 6), k.gold));
  const sm = k[stone];
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, p = curve.getPoint(u);
    const setting = new THREE.Mesh(new THREE.TorusGeometry(0.024 * s, 0.006 * s, 6, 14), k.gold); setting.position.copy(p); g.add(setting);
    const gem = new THREE.Mesh(gemGeo.cushion, sm); gem.scale.setScalar(0.022 * s); gem.position.copy(p); g.add(gem);
    for (let j = 0; j < 6; j++) { const a = j / 6 * 6.28; const d = new THREE.Mesh(gemGeo.diamond, k.diamond); d.scale.setScalar(0.008 * s); d.position.set(p.x + Math.cos(a) * 0.03 * s, p.y + Math.sin(a) * 0.03 * s, 0.004 * s); g.add(d); spark.push(d.position.clone()); }
    // pendant drops, longest in the middle
    const L = (0.04 + 0.07 * Math.sin(Math.PI * u)) * s; const drop = new THREE.Mesh(gemGeo.drop, sm); drop.scale.setScalar(0.026 * s * (0.7 + Math.sin(Math.PI * u) * 0.6)); drop.position.set(p.x, p.y - L, 0); g.add(drop);
    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.004 * s, 0.004 * s, L, 5), k.gold); link.position.set(p.x, p.y - L / 2, 0); g.add(link);
    spark.push(gem.position.clone(), drop.position.clone());
  }
  sparkles(E, g, spark, { size: 0.09 * s, n: 40 });
  g.position.set(...pos); g.rotation.set(...rot); E.scene.add(g); return g;
}
export function tiara(E, { pos = [0, 0, 0], s = 1, stone = 'sapphire' } = {}) {
  const k = M(E), g = new THREE.Group(), spark = [];
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.16 * s, 0.01 * s, 6, 40, Math.PI * 1.1), k.gold); band.rotation.z = -Math.PI * 0.05; g.add(band);
  const n = 9; for (let i = 0; i < n; i++) { const a = Math.PI * (0.05 + 0.9 * i / (n - 1)), x = Math.cos(a) * 0.16 * s, z = Math.sin(a) * 0.16 * s * 0.25, hh = (0.05 + 0.08 * Math.sin(a)) * s;
    const st = new THREE.Mesh(gemGeo.cushion, k[stone]); st.scale.set(0.022 * s * (1 + Math.sin(a) * 0.6), 0.03 * s * (1 + Math.sin(a) * 0.6), 0.015 * s); st.position.set(x, hh + 0.02 * s, z); g.add(st);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.03 * s * (1 + Math.sin(a) * 0.5), 0.004 * s, 6, 16), k.gold); frame.position.copy(st.position); g.add(frame);
    for (let j = 0; j < 8; j++) { const b = j / 8 * 6.28, r = 0.045 * s * (1 + Math.sin(a) * 0.5); const d = new THREE.Mesh(gemGeo.diamond, k.diamond); d.scale.setScalar(0.007 * s); d.position.set(x + Math.cos(b) * r, st.position.y + Math.sin(b) * r * 1.2, z); g.add(d); spark.push(d.position.clone()); }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004 * s, 0.004 * s, hh, 5), k.gold); stem.position.set(x, hh / 2, z); g.add(stem);
    spark.push(st.position.clone()); }
  sparkles(E, g, spark, { size: 0.08 * s, n: 40 });
  g.position.set(...pos); E.scene.add(g); return g;
}
export function crown(E, { pos = [0, 0, 0], s = 1, dented = 0 } = {}) {
  const k = M(E), g = new THREE.Group(), spark = [];
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.11 * s, 0.05 * s, 32, 1, true), k.gold); base.material = k.gold; g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.008 * s, 6, 32), k.gold); ring.rotation.x = Math.PI / 2; ring.position.y = -0.025 * s; g.add(ring);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; const gem = new THREE.Mesh(i % 2 ? gemGeo.diamond : gemGeo.cushion, i % 2 ? k.diamond : k.emerald); gem.scale.setScalar((i % 2 ? 0.009 : 0.013) * s); gem.position.set(Math.cos(a) * 0.112 * s, 0, Math.sin(a) * 0.112 * s); g.add(gem); spark.push(gem.position.clone()); }
  // 8 arches meeting at the top, with gold eagle tabs at the base
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + dented * (i === 2 ? 0.3 : 0);
    const pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12; const r = 0.11 * s * Math.cos(u * Math.PI / 2) * (1 - dented * (i === 2 ? 0.4 * u : 0)); pts.push(new THREE.Vector3(Math.cos(a) * r, 0.025 * s + Math.sin(u * Math.PI / 2) * 0.13 * s, Math.sin(a) * r)); }
    const c = new THREE.CatmullRomCurve3(pts); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.006 * s, 5), k.gold));
    for (let j = 1; j < 10; j += 2) { const p = c.getPoint(j / 10); const d = new THREE.Mesh(gemGeo.diamond, k.diamond); d.scale.setScalar(0.006 * s); d.position.copy(p); g.add(d); spark.push(p.clone()); }
    const eagle = new THREE.Mesh(new THREE.ConeGeometry(0.018 * s, 0.04 * s, 3), k.gold); eagle.position.set(Math.cos(a + 0.39) * 0.112 * s, 0.045 * s, Math.sin(a + 0.39) * 0.112 * s); g.add(eagle); }
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.022 * s, 16, 12), k.gold); orb.position.y = 0.17 * s; g.add(orb);
  const cr1 = new THREE.Mesh(new THREE.BoxGeometry(0.006 * s, 0.05 * s, 0.006 * s), k.gold); cr1.position.y = 0.21 * s; g.add(cr1);
  const cr2 = new THREE.Mesh(new THREE.BoxGeometry(0.03 * s, 0.006 * s, 0.006 * s), k.gold); cr2.position.y = 0.215 * s; g.add(cr2);
  const em = new THREE.Mesh(gemGeo.cushion, k.emerald); em.scale.setScalar(0.014 * s); em.position.y = 0.17 * s; em.position.z = 0.02 * s; g.add(em);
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
export function lab(E) {
  const k = M(E);
  E.scene.background = new THREE.Color('#04070e');
  wetFloor(E, { size: [60, 60], overlay: null, tint: 0x3a4a60 });
  E.scene.add(new THREE.HemisphereLight('#6a9aff', '#05070a', 0.6));
  const table = new THREE.Mesh(new THREE.BoxGeometry(4, 0.12, 2), k.chrome); table.position.set(0, 1, 0); E.scene.add(table);
  for (const [x, z] of [[-1.8, -0.8], [1.8, -0.8], [-1.8, 0.8], [1.8, 0.8]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 8), k.steel); l.position.set(x, 0.5, z); E.scene.add(l); }
  for (const [x, c] of [[-6, '#2a6aff'], [6, '#00d0ff'], [0, '#7a4aff']]) { const l = new THREE.PointLight(c, 60, 18, 1.5); l.position.set(x, 4, -3); E.scene.add(l); }
  const top = new THREE.SpotLight('#cfe6ff', 120, 14, 0.5, 0.6, 1.2); top.position.set(0, 6, 1); top.target.position.set(0, 1, 0); E.scene.add(top); E.scene.add(top.target);
  // shelves of sample boxes + monitors glowing in the back
  for (let x = -8; x <= 8; x += 4) { const mon = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.8), new THREE.MeshBasicMaterial({ map: E.canvasTex('mon' + x, 300, 180, (c, w, h) => { c.fillStyle = '#04121e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2ae0ff'; c.lineWidth = 2;
    for (let i = 0; i < 12; i++) { c.beginPath(); for (let xx = 0; xx < w; xx += 6) c.lineTo(xx, 20 + i * 13 + Math.sin(xx * 0.08 + i + x) * 5); c.stroke(); } c.fillStyle = '#2ae0ff'; c.font = '16px monospace'; c.fillText('SEQ ' + (4400 + x * 37), 10, h - 10); }) }));
    mon.position.set(x, 3.2, -6); E.scene.add(mon); }
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#0a1424'); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#2a8aff' : '#ffffff', side: THREE.DoubleSide })); const a = i / 6 * 6.28; b.position.set(Math.cos(a) * 8, 4, Math.sin(a) * 8); b.lookAt(0, 0, 0); envScene.add(b); }
  const pm = new THREE.PMREMGenerator(E.renderer); E.scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose();
  E.scene.fog = new THREE.FogExp2('#04070e', 0.04); E.atmos('dust', 400); E.preset = 'interior';
}
export function dnaHelix(E, { pos = [0, 2.6, 0], h = 3, turns = 3, r = 0.45 } = {}) {
  const g = new THREE.Group(), N = 60;
  const mA = new THREE.MeshStandardMaterial({ color: '#2ae0ff', emissive: '#2ae0ff', emissiveIntensity: 1.4, metalness: 0.3, roughness: 0.2 });
  const mB = new THREE.MeshStandardMaterial({ color: '#ff4ad0', emissive: '#ff4ad0', emissiveIntensity: 1.4, metalness: 0.3, roughness: 0.2 });
  const rung = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#9fdcff', emissiveIntensity: 0.6, transparent: true, opacity: 0.6 });
  const sg = new THREE.SphereGeometry(0.07, 10, 8);
  for (let i = 0; i < N; i++) { const u = i / N, a = u * turns * 6.283, y = u * h - h / 2;
    const p1 = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), p2 = new THREE.Vector3(-Math.cos(a) * r, y, -Math.sin(a) * r);
    const s1 = new THREE.Mesh(sg, mA); s1.position.copy(p1); g.add(s1); const s2 = new THREE.Mesh(sg, mB); s2.position.copy(p2); g.add(s2);
    if (i % 2 === 0) { const d = p2.clone().sub(p1); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, d.length(), 5), rung); c.position.copy(p1).add(p2).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(c); } }
  E.updaters.push((t, s) => { g.rotation.y = s * 0.9; });
  g.position.set(...pos); E.scene.add(g); return g;
}
// evidence on a table: helmet, glove, vest, blowtorch
export function evidence(E, { pos = [0, 1.06, 0], tags = true, light = 0 } = {}) {
  const k = M(E), g = new THREE.Group();
  if (light) { const l = new THREE.PointLight('#fff2dc', light, 5, 1.4); l.position.set(0, 1.6, 0.6); g.add(l); }
  const white = new THREE.MeshStandardMaterial({ color: '#d8d6ce', metalness: 0.2, roughness: 0.25, envMapIntensity: 1.2 });
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), white); helmet.position.set(-0.9, 0, 0.1); g.add(helmet);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 24), white); brim.rotation.x = Math.PI / 2; brim.position.set(-0.9, 0.01, 0.1); g.add(brim);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.42), white); ridge.position.set(-0.9, 0.21, 0.1); g.add(ridge);
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.03, 0.55), new THREE.MeshStandardMaterial({ color: '#e8e23a', roughness: 0.5, emissive: '#6a6a10', emissiveIntensity: 0.3 })); vest.position.set(0.1, 0, -0.25); vest.rotation.y = 0.2; g.add(vest);
  for (const z of [-0.1, 0.1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.035, 0.05), new THREE.MeshStandardMaterial({ color: '#dfe4ea', metalness: 1, roughness: 0.05, envMapIntensity: 3 })); st.position.set(0, 0.01, z); vest.add(st); }
  const glove = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({ color: '#202022', roughness: 0.6 });
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.16), gm); glove.add(palm);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.08, 4, 6), gm); f.rotation.x = Math.PI / 2; f.position.set(-0.05 + i * 0.033, 0, -0.13); glove.add(f); }
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.06, 4, 6), gm); th.rotation.set(Math.PI / 2, 0, 0.8); th.position.set(0.09, 0, -0.03); glove.add(th);
  glove.position.set(0.75, 0.02, 0.35); glove.rotation.y = -0.4; g.add(glove);
  const torch = new THREE.Group(); const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 16), new THREE.MeshStandardMaterial({ color: '#c8202a', metalness: 0.6, roughness: 0.2 })); can.rotation.z = Math.PI / 2; torch.add(can);
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.22, 8), k.gold); noz.rotation.z = Math.PI / 2; noz.position.x = 0.26; torch.add(noz);
  torch.position.set(-0.2, 0.06, 0.45); torch.rotation.y = 0.5; g.add(torch);
  if (tags) for (const [x, z, n] of [[-0.9, 0.42, 1], [0.1, 0.12, 2], [0.75, 0.6, 3], [-0.2, 0.7, 4]]) { const tg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), new THREE.MeshBasicMaterial({ map: E.canvasTex('tag' + n, 100, 80, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = 'bold 60px sans-serif'; c.textAlign = 'center'; c.fillText(String(n), w / 2, 64); }) })); tg.position.set(x, 0.04, z); g.add(tg); }
  g.position.set(...pos); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.scene.add(g); return g;
}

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
export function fingerprint(ctx, t, x = 540, y = 820, r = 210) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#2ae0ff'; ctx.shadowColor = '#2ae0ff'; ctx.shadowBlur = 18; ctx.lineWidth = 7; ctx.globalAlpha = Math.min(1, t * 3);
  const n = 14, shown = Math.floor(n * Math.min(1, t * 1.6));
  for (let i = 0; i < shown; i++) { const rr = 20 + i * (r / n); ctx.beginPath(); ctx.ellipse(0, 0, rr * 0.78, rr, 0, Math.PI * (0.05 + (i % 3) * 0.05), Math.PI * (1.95 - (i % 2) * 0.12)); ctx.stroke(); }
  ctx.restore();
}

// sprite fire: layered additive flame puffs + smoke + flicker light
export function flames(E, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); E.scene.add(g);
  const tex = E.softDot(), list = [];
  for (let i = 0; i < 26; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: ['#ffdf7a', '#ff9a2e', '#ff5a1a'][i % 3], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); g.add(sp); list.push([sp, rnd(), rnd(), rnd()]); }
  const smoke = []; for (let i = 0; i < 10; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: '#2a2422', transparent: true, opacity: 0.4, depthWrite: false })); g.add(sp); smoke.push([sp, rnd(), rnd()]); }
  const L = new THREE.PointLight('#ff8a3a', 30 * s, 12 * s, 1.5); L.position.set(0, 1.2 * s, 0.6 * s); g.add(L);
  E.updaters.push((t, sec) => {
    list.forEach(([sp, a, b, c]) => { const u = (sec * (1.4 + b) + a) % 1; sp.position.set((c - 0.5) * 0.5 * s * (1 - u) + Math.sin(sec * 9 + a * 20) * 0.05 * s, u * 1.4 * s, (b - 0.5) * 0.3 * s);
      const sc = (0.7 - u * 0.5) * s * (0.8 + c * 0.6); sp.scale.set(sc, sc * 1.5, 1); sp.material.opacity = Math.sin(Math.PI * u) * 0.9; });
    smoke.forEach(([sp, a, b]) => { const u = (sec * 0.35 + a) % 1; sp.position.set((b - 0.5) * 0.4 * s + u * 0.4 * s, 1.2 * s + u * 2.5 * s, 0); const sc = (0.6 + u * 1.6) * s; sp.scale.set(sc, sc, 1); sp.material.opacity = 0.45 * Math.sin(Math.PI * u); });
    L.intensity = 30 * s * (0.8 + 0.3 * Math.sin(sec * 17) * Math.sin(sec * 7)); });
  return g;
}
