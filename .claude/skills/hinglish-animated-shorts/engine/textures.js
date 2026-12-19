// Procedural painted textures (no downloads): marble, sandstone, grass, wood,
// plaster, fabric, soil, cloud puffs. All cached CanvasTextures.
import * as THREE from 'three';

const cache = new Map();
let seed = 99;
const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function make(key, w, h, draw, repeat = [1, 1]) {
  const k = key + repeat.join('x');
  if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); seed = 99 + key.length * 7; draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
  cache.set(k, t); return t;
}
function noise(ctx, w, h, n, alpha, cols) {
  for (let i = 0; i < n; i++) { ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = alpha * r(); const s = 1 + r() * 3; ctx.fillRect(r() * w, r() * h, s, s); }
  ctx.globalAlpha = 1;
}
function blotches(ctx, w, h, n, rad, cols, alpha) {
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, rr = rad * (0.4 + r());
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr); const c = cols[i % cols.length]; g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  ctx.globalAlpha = 1;
}

export const T = {
  marble: (rep = [2, 2]) => make('marble', 1024, 1024, (c, w, h) => {
    c.fillStyle = '#f1ebe0'; c.fillRect(0, 0, w, h);
    blotches(c, w, h, 40, 160, ['#ece4d8', '#f7f3ec', '#eee8de'], 0.25);
    c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(${150 + r() * 40},${145 + r() * 30},${140 + r() * 30},${0.06 + r() * 0.12})`; c.lineWidth = 0.6 + r() * 2.2;
      c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.3) * 120; y += (r() - 0.5) * 90; c.lineTo(x, y); } c.stroke(); }
    noise(c, w, h, 6000, 0.08, ['#bfb4a4', '#ffffff']);
  }, rep),
  sandstone: (rep = [4, 4]) => make('sandstone', 512, 512, (c, w, h) => {
    c.fillStyle = '#a9563f'; c.fillRect(0, 0, w, h);
    blotches(c, w, h, 30, 90, ['#b8654b', '#93462f', '#c27758'], 0.5);
    c.strokeStyle = 'rgba(60,25,15,0.45)'; c.lineWidth = 3;
    for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let y = 0; y < h; y += 64) for (let x = (y / 64 % 2) * 64; x <= w; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); }
    noise(c, w, h, 5000, 0.18, ['#5a2a1a', '#e09a7a']);
  }, rep),
  grass: (rep = [80, 80]) => make('grass', 512, 512, (c, w, h) => {
    c.fillStyle = '#5c8a38'; c.fillRect(0, 0, w, h);
    blotches(c, w, h, 60, 70, ['#6f9d40', '#4c7a2e', '#7aa748', '#557f30'], 0.55);
    for (let i = 0; i < 9000; i++) { c.strokeStyle = ['#3f6a25', '#86b551', '#6c9a3d', '#9cc463'][i % 4]; c.globalAlpha = 0.5; c.lineWidth = 1.2;
      const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 6); c.stroke(); }
    c.globalAlpha = 1;
  }, rep),
  soil: (rep = [20, 20]) => make('soil', 512, 512, (c, w, h) => {
    c.fillStyle = '#8a6a48'; c.fillRect(0, 0, w, h);
    blotches(c, w, h, 50, 60, ['#9a7a55', '#715538', '#a38360'], 0.5); noise(c, w, h, 9000, 0.3, ['#4a3422', '#c4a27a']);
  }, rep),
  wood: (rep = [1, 1]) => make('wood', 512, 512, (c, w, h) => {
    c.fillStyle = '#6b4528'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { c.strokeStyle = `rgba(${40 + r() * 40},${22 + r() * 20},${10 + r() * 10},${0.15 + r() * 0.25})`; c.lineWidth = 1 + r() * 2; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * 0.02 + y * 0.1) * 3); c.stroke(); }
    c.strokeStyle = 'rgba(30,15,5,0.5)'; c.lineWidth = 3; for (let y = 0; y < h; y += 96) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, rep),
  plaster: (col = '#c9a27a', rep = [3, 2]) => make('plaster' + col, 512, 512, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    blotches(c, w, h, 40, 110, ['rgba(255,255,255,0.5)', 'rgba(60,40,20,0.5)'], 0.25); noise(c, w, h, 7000, 0.12, ['#000', '#fff']);
    c.strokeStyle = 'rgba(60,40,20,0.25)'; c.lineWidth = 1; for (let i = 0; i < 8; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 40; y += r() * 30; c.lineTo(x, y); } c.stroke(); }
  }, rep),
  cloth: (col = '#3f6b3a', rep = [6, 6]) => make('cloth' + col, 256, 256, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x, 0, 1, h); }
    noise(c, w, h, 3000, 0.15, ['#000', '#fff']);
  }, rep),
  puff: () => make('puff2', 256, 256, (c, w, h) => {
    for (let i = 0; i < 14; i++) { const x = w * (0.25 + r() * 0.5), y = h * (0.35 + r() * 0.35), rr = w * (0.14 + r() * 0.16);
      const g = c.createRadialGradient(x, y - rr * 0.3, rr * 0.1, x, y, rr); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.7, 'rgba(225,225,235,0.6)'); g.addColorStop(1, 'rgba(200,200,215,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); }
  }),
  ray: () => make('ray', 64, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,200,0.9)'); g.addColorStop(1, 'rgba(255,220,160,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const g2 = c.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)');
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, w, h);
  }),
};

// shading pass on a flat character canvas: soft light from upper-left,
// shadow on the right, rim light, paper/fabric grain.
export function shadeSprite(cv) {
  const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
  ctx.save(); ctx.globalCompositeOperation = 'source-atop';
  const g = ctx.createLinearGradient(w * 0.15, h * 0.1, w * 0.95, h * 0.7);
  g.addColorStop(0, 'rgba(255,240,215,0.22)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,40,0.32)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const v = ctx.createLinearGradient(0, h * 0.55, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,15,10,0.28)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
  seed = 7; noise(ctx, w, h, 60000, 0.05, ['#000000', '#ffffff', '#5a3a20']);
  ctx.restore();
  return cv;
}
