// Rigged 2D cartoon characters, used as layered sprites inside the 3D world
// (the "2D characters in a 3D diorama" look). Original house style: big
// slightly-oval heads, light warm skin, small dot pupils, thin soft outlines,
// small bodies with detailed period clothing.
//
// Every character is cut into parts (head, torso, two arms, two legs, prop)
// so engine.js can animate them: walk/run cycles, arm gestures, blinking,
// talking, breathing and head sway.
//
// drawPart(part, opts) -> { canvas, box:[x0,y0,x1,y1], pivot:[x,y] }
// All coordinates are in a virtual 1200 x 1800 character canvas, feet near
// y = 1700. RIG gives the joint positions; poseAngles(pose) the arm angles.

export const CW = 1200, CH = 1800;
const OUT = '#1d1611';
let SKIN = '#f0d0ae';
let SKIN_SH = '#d6a582';
const LW = 12;

export const RIG = { hips: [600, 1360], neck: [600, 900], hipL: [540, 1330], hipR: [660, 1330], shL: [450, 950], shR: [750, 950], armLen: 300 };

const OUTFITS = {
  worker:   { body: '#efe5d2', fold: '#cbbb9c', hat: 'pagdi', hatCol: '#e07a2a', hatCol2: '#c45a1c', legs: '#f4ecdc', dhoti: true, shoes: '#7a4a2a', scarf: '#b8322b', rolled: true, tache: 'thin', stubble: true },
  officer:  { body: '#b9a274', fold: '#8f7a50', hat: 'cap', hatCol: '#a68f5e', band: '#4e3420', legs: '#a8915f', shoes: '#3a2414', boots: true, belt: '#5a3b20', sam: true, pockets: true, lapels: true, brass: true, tache: 'thin', cuff: '#a68f5e' },
  general:  { body: '#a8262c', fold: '#7a1a20', hat: 'cap', hatCol: '#262330', band: '#a8262c', legs: '#262330', stripe: '#a8262c', shoes: '#141010', boots: true, belt: '#f3eee4', cross: '#f3eee4', tache: 'big', buttons2: true, epaulettes: true, medals: true, cuff: '#e8b84a', brows: '#e8e2d8' },
  guard:    { body: '#a98f5c', fold: '#7d6a40', hat: 'pagdi', hatCol: '#c9b27a', hatCol2: '#a8925a', legs: '#9a8150', shoes: '#3a2414', boots: true, sash: '#9a2a2a', bandolier: true, tache: 'curl', cuff: '#8a744a' },
  pilot:    { body: '#6b4a2e', fold: '#4a321e', hat: 'helmet', hatCol: '#5a3a22', legs: '#4f4436', shoes: '#231a12', boots: true, goggles: true, fur: '#efe3cc', zip: true, scarf: '#f4efe6' },
  mascot:   { body: '#f1e8d6', fold: '#cfc0a2', vest: '#c8962a', vestDark: '#9c7020', hat: 'none', legs: '#ece2cf', dhoti: true, shoes: '#6b4226', tache: 'thick', glasses: true, hair: '#2a1d17', grey: true },
  soldier:  { body: '#5d6b3a', fold: '#46512b', hat: 'helmet', hatCol: '#4c5a2e', legs: '#55623a', shoes: '#1f1a12', boots: true, belt: '#3a3320', webbing: '#8a8152', pockets: true },
  villager: { body: '#4f7fa8', fold: '#3c6386', hat: 'none', legs: '#ebe1cc', dhoti: true, shoes: '#6b4226', hair: '#2a1d17' },
  thief:    { body: '#2b2d33', fold: '#1c1d22', hat: 'hardhat', hatCol: '#f2f1ea', legs: '#2f3138', shoes: '#151515', boots: true, hiviz: '#e8e23a', mask: '#1d1e22', gloves: '#202022' },
  police:   { body: '#1f2f5a', fold: '#15213f', hat: 'cap', hatCol: '#1a2648', band: '#1a2648', legs: '#1a2442', shoes: '#101010', boots: true, belt: '#151515', pockets: true, badge: true, cuff: '#15213f', tache: 'thin' },
  museum:   { body: '#2a2a32', fold: '#1c1c22', hat: 'none', hair: '#2a1d17', legs: '#24242a', shoes: '#111111', lapels: true, badge: true },
  tourist:  { body: '#3e8ed0', fold: '#2c6ea6', hat: 'none', hair: '#4a3020', legs: '#c9b48a', shoes: '#e8e8e8', camera: true },
  tourist2: { body: '#e86a8a', fold: '#c04a6a', hat: 'none', hair: '#6a3a1a', bun: true, legs: '#3a4a6a', shoes: '#f0f0f0' },
  airman:   { body: '#7f8a5e', fold: '#5e6845', hat: 'none', hair: '#3a2618', legs: '#76815a', shoes: '#1d1a14', boots: true, zip: true, pockets: true, belt: '#2a2a22', scarf: '#d8c27a' },
  farmer:   { body: '#c4473a', fold: '#963228', vest: '#3e5f8e', vestDark: '#2c4568', hat: 'cap', hatCol: '#e9dfbf', band: '#c4473a', legs: '#3e5f8e', shoes: '#5a3a22', boots: true, tache: 'thin', rolled: true },
  official: { body: '#3b4252', fold: '#2a303c', hat: 'none', hair: '#2a1d17', legs: '#323846', shoes: '#111111', lapels: true, glasses: true, tache: 'thin' },
  scientist:{ body: '#f3f2ee', fold: '#cfcdc6', hat: 'none', hair: '#5a4a3a', grey: true, legs: '#3a3f4a', shoes: '#111111', lapels: true, glasses: true, pockets: true },
  woman:    { body: '#c0436a', fold: '#932c4f', hat: 'none', legs: '#c0436a', skirt: true, shoes: '#6b4226', hair: '#24160f', bun: true, dupatta: '#f2b84a', bindi: true },
};

// ---------- drawing helpers ----------
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function fs(ctx, fill, lw = LW) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
}
function line(ctx, pts, lw = LW, col = OUT) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
function curve(ctx, a, c, b, lw = LW, col = OUT) {
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
  ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
}
// soft painted shading inside the current path
function paintVolume(ctx, x0, y0, x1, y1, { light = 0.28, dark = 0.3, lx = 0.25, ly = 0.15 } = {}) {
  const w = x1 - x0, h = y1 - y0;
  const g = ctx.createRadialGradient(x0 + w * lx, y0 + h * ly, 5, x0 + w * 0.5, y0 + h * 0.5, Math.max(w, h) * 0.85);
  g.addColorStop(0, `rgba(255,244,228,${light})`); g.addColorStop(0.5, 'rgba(255,240,220,0)'); g.addColorStop(1, `rgba(50,25,35,${dark})`);
  ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
}
function grain(ctx, x0, y0, w, h, n = 1500, a = 0.06) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`;
    ctx.fillRect(x0 + Math.random() * w, y0 + Math.random() * h, 2 + Math.random() * 3, 1 + Math.random() * 2);
  }
}
function folds(ctx, list, col = 'rgba(40,25,15,0.22)', lw = 5) {
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2, b = 14] of list) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2 + b, (y1 + y2) / 2, x2, y2); ctx.stroke(); }
}
function button(ctx, x, y, r, col) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); fs(ctx, col, 5);
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
}
function mk(box) {
  const c = document.createElement('canvas'); c.width = box[2] - box[0]; c.height = box[3] - box[1];
  const ctx = c.getContext('2d'); ctx.translate(-box[0], -box[1]); return [c, ctx];
}

// ---------- head ----------
const HC = [600, 560], HR = 320;
function drawHead(ctx, o, expr, blink, talk) {
  const [cx, cy] = HC, R = HR;
  if (o.bun) { ctx.beginPath(); ctx.arc(cx, cy - R + 10, 120, 0, 7); fs(ctx, o.hair); }
  // ears
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + s * 312, cy + 40, 48, 66, 0, 0, 7); fs(ctx, SKIN);
    curve(ctx, [cx + s * 300, cy + 10], [cx + s * 330, cy + 40], [cx + s * 305, cy + 75], 6, 'rgba(120,60,40,0.6)');
  }
  // slightly egg-shaped head
  ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 1.04, 0, 0, Math.PI * 2); fs(ctx, SKIN);
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, R - 4, R * 1.04 - 4, 0, 0, 7); ctx.clip();
  const g = ctx.createRadialGradient(cx - 130, cy - 170, 20, cx, cy, R * 1.3);
  g.addColorStop(0, 'rgba(255,240,222,0.55)'); g.addColorStop(0.5, 'rgba(255,225,200,0)'); g.addColorStop(1, 'rgba(170,95,80,0.32)');
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R * 1.1, R * 2, R * 2.2);
  ctx.fillStyle = 'rgba(160,90,70,0.12)'; ctx.beginPath(); ctx.ellipse(cx + 40, cy + R * 0.98, R * 0.85, 90, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,236,0.5)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(cx, cy, R - 16, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke();
  if (o.stubble) { for (let i = 0; i < 260; i++) { const a = Math.PI * (0.15 + Math.random() * 0.7), r = R * (0.72 + Math.random() * 0.26); ctx.fillStyle = 'rgba(70,45,35,0.25)'; ctx.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.04, 4, 4); } }
  grain(ctx, cx - R, cy - R, R * 2, R * 2.1, 900, 0.035);
  ctx.restore();
  // hair (sideburns + top when no hat)
  if (o.hair && o.hat === 'none') {
    ctx.beginPath(); ctx.moveTo(cx - R + 8, cy - 30);
    ctx.bezierCurveTo(cx - R - 10, cy - R * 0.9, cx - 120, cy - R * 1.18, cx + 40, cy - R * 1.08);
    ctx.bezierCurveTo(cx + 220, cy - R * 1.02, cx + R + 10, cy - R * 0.7, cx + R - 8, cy - 30);
    ctx.quadraticCurveTo(cx + R - 40, cy - 150, cx + 180, cy - 210);
    ctx.quadraticCurveTo(cx + 40, cy - 160, cx - 60, cy - 230);
    ctx.quadraticCurveTo(cx - 200, cy - 180, cx - R + 8, cy - 30);
    fs(ctx, o.grey ? '#5a524c' : o.hair);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(cx - 200 + i * 70, cy - 250 + Math.abs(i - 2.5) * 12); ctx.quadraticCurveTo(cx - 170 + i * 70, cy - 300, cx - 120 + i * 70, cy - 290); ctx.stroke(); }
  }
  if (expr === 'back') { // seen from behind (over-the-shoulder shots): hair covers the skull, nape of the neck shows
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, R + 2, R * 1.04 + 2, 0, 0, 7); ctx.clip();
    ctx.beginPath(); ctx.moveTo(cx - R - 20, cy + 150); ctx.quadraticCurveTo(cx - 120, cy + 215, cx, cy + 190); ctx.quadraticCurveTo(cx + 120, cy + 215, cx + R + 20, cy + 150);
    ctx.lineTo(cx + R + 20, cy - R * 1.2); ctx.lineTo(cx - R - 20, cy - R * 1.2); ctx.closePath(); ctx.fillStyle = o.grey ? '#5a524c' : (o.hair || '#2a1d17'); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 7;
    for (let i = 0; i < 9; i++) { const x0 = cx - 240 + i * 60; ctx.beginPath(); ctx.moveTo(x0, cy - 230 + Math.abs(i - 4) * 18); ctx.quadraticCurveTo(x0 + 20, cy - 20, x0 + (i - 4) * 8, cy + 150); ctx.stroke(); }
    const g2 = ctx.createRadialGradient(cx - 120, cy - 160, 20, cx, cy, R * 1.2); g2.addColorStop(0, 'rgba(255,240,222,0.25)'); g2.addColorStop(1, 'rgba(0,0,0,0.25)'); ctx.fillStyle = g2; ctx.fillRect(cx - R, cy - R * 1.1, R * 2, R * 2.2);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 1.04, 0, 0, Math.PI * 2); ctx.lineWidth = 16; ctx.strokeStyle = OUT; ctx.stroke();
  } else drawFace(ctx, o, expr, cx, cy, blink, talk);
  if (o.mask) { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, R + 2, R * 1.04 + 2, 0, 0, 7); ctx.clip();
    ctx.beginPath(); ctx.moveTo(cx - R - 10, cy + 55); ctx.quadraticCurveTo(cx, cy + 20, cx + R + 10, cy + 55); ctx.lineTo(cx + R + 10, cy + R * 1.2); ctx.lineTo(cx - R - 10, cy + R * 1.2); ctx.closePath(); fs(ctx, o.mask);
    paintVolume(ctx, cx - R, cy + 20, cx + R, cy + R * 1.1, { light: 0.25, dark: 0.4 }); for (let i = 0; i < 5; i++) curve(ctx, [cx - 200, cy + 110 + i * 40], [cx, cy + 90 + i * 40], [cx + 200, cy + 110 + i * 40], 4, 'rgba(255,255,255,0.06)');
    ctx.restore(); }
  drawHat(ctx, o, cx, cy, R);
}

function eye(ctx, x, y, rx, ry, px, py, pr, lid, blink) {
  if (blink) { curve(ctx, [x - rx, y + 4], [x, y + ry * 0.55], [x + rx, y + 4], 9); return; }
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); fs(ctx, '#fffdf8', 8);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.clip();
  ctx.fillStyle = 'rgba(120,110,140,0.18)'; ctx.beginPath(); ctx.ellipse(x, y - ry * 0.75, rx, ry * 0.45, 0, 0, 7); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x + px, y + py, pr, 0, 7); ctx.fillStyle = '#1e1410'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + px - pr * 0.35, y + py - pr * 0.4, pr * 0.32, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  if (lid) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx + 2, ry + 2, 0, 0, 7); ctx.clip();
    ctx.fillStyle = SKIN; ctx.fillRect(x - rx - 5, y - ry - 5, rx * 2 + 10, ry * 2 * lid + 5);
    ctx.restore();
    curve(ctx, [x - rx - 4, y - ry + ry * 2 * lid], [x, y - ry + ry * 2 * lid + 6], [x + rx + 4, y - ry + ry * 2 * lid], 9);
  }
}
function brow(ctx, x, y, ang, col, w = 92, lw = 17) {
  const dx = Math.cos(ang) * w / 2, dy = Math.sin(ang) * w / 2;
  curve(ctx, [x - dx, y - dy], [x, y - 10], [x + dx, y + dy], lw, col);
}
function sweat(ctx, x, y, s = 1) {
  ctx.beginPath(); ctx.moveTo(x, y - 40 * s);
  ctx.quadraticCurveTo(x + 26 * s, y, x, y + 22 * s); ctx.quadraticCurveTo(x - 26 * s, y, x, y - 40 * s);
  fs(ctx, '#9fdcff', 6);
  ctx.beginPath(); ctx.arc(x - 6 * s, y - 2 * s, 6 * s, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
}

function drawFace(ctx, o, expr, cx, cy, blink, talk) {
  const ey = cy - 5, ex = 120, bc = o.brows || '#2a1d17';
  let L = { rx: 58, ry: 66, px: 6, py: 8, pr: 15, lid: 0 }, Rr = { ...L };
  let bL = [cx - ex, ey - 105, 0.12], bR = [cx + ex, ey - 105, -0.12];
  let mouth = 'flat';
  switch (expr) {
    case 'shocked': L = { rx: 70, ry: 80, px: 0, py: 0, pr: 10 }; Rr = { ...L }; bL = [cx - ex, ey - 150, -0.25]; bR = [cx + ex, ey - 150, 0.25]; mouth = 'O'; break;
    case 'smug': L.lid = 0.42; Rr.lid = 0.42; L.px = 16; Rr.px = 16; bL = [cx - ex, ey - 95, 0.05]; bR = [cx + ex, ey - 125, -0.3]; mouth = 'smirk'; break;
    case 'worried': L.py = 12; Rr.py = 12; bL = [cx - ex, ey - 115, -0.38]; bR = [cx + ex, ey - 115, 0.38]; mouth = 'wavy'; break;
    case 'sweat': L.py = 12; Rr.py = 12; L.pr = 12; Rr.pr = 12; bL = [cx - ex, ey - 120, -0.42]; bR = [cx + ex, ey - 120, 0.42]; mouth = 'grit'; break;
    case 'grin': L.lid = 0.2; Rr.lid = 0.2; bL = [cx - ex, ey - 125, -0.1]; bR = [cx + ex, ey - 125, 0.1]; mouth = 'grin'; break;
    case 'sly': L.lid = 0.45; Rr.lid = 0.45; L.px = -16; Rr.px = -16; bL = [cx - ex, ey - 92, 0.28]; bR = [cx + ex, ey - 135, -0.28]; mouth = 'smirk'; break;
    case 'angry': bL = [cx - ex, ey - 85, 0.42]; bR = [cx + ex, ey - 85, -0.42]; L.pr = 13; Rr.pr = 13; mouth = 'frown'; break;
    case 'awake': L = { rx: 66, ry: 78, px: 0, py: -6, pr: 9 }; Rr = { ...L }; bL = [cx - ex, ey - 140, -0.1]; bR = [cx + ex, ey - 140, 0.1]; break;
    case 'happy': L.lid = 0.25; Rr.lid = 0.25; mouth = 'smile'; bL = [cx - ex, ey - 120, -0.05]; bR = [cx + ex, ey - 120, 0.05]; break;
    case 'bored': L.lid = 0.5; Rr.lid = 0.5; L.px = 0; Rr.px = 0; bL = [cx - ex, ey - 88, 0]; bR = [cx + ex, ey - 88, 0]; mouth = 'flat'; break;
    case 'wink': Rr.lid = 0.95; L.lid = 0.12; mouth = 'smile'; bR = [cx + ex, ey - 92, 0.1]; break;
    case 'wise': L.lid = 0.4; Rr.lid = 0.4; mouth = 'smile'; break;
    case 'scream': L = { rx: 66, ry: 76, px: 0, py: 0, pr: 9 }; Rr = { ...L }; bL = [cx - ex, ey - 145, -0.4]; bR = [cx + ex, ey - 145, 0.4]; mouth = 'scream'; break;
    // acting set: calm, talking, panic, worried, stern, deadpan
    case 'calm': L.lid = 0.12; Rr.lid = 0.12; bL = [cx - ex, ey - 112, 0.06]; bR = [cx + ex, ey - 112, -0.06]; mouth = talk ? 'talk' : 'smile'; break;
    case 'talking': L.py = -4; Rr.py = -4; bL = [cx - ex, ey - 132, -0.14]; bR = [cx + ex, ey - 138, 0.1]; mouth = talk ? 'talk' : 'smile'; break;
    case 'panic': L = { rx: 74, ry: 84, px: 0, py: 0, pr: 7, lid: 0 }; Rr = { rx: 70, ry: 80, px: 0, py: 0, pr: 7, lid: 0 }; bL = [cx - ex + 10, ey - 158, -0.5]; bR = [cx + ex - 10, ey - 150, 0.44]; mouth = talk ? 'scream' : 'shout'; break;
    case 'gritpanic': L = { rx: 72, ry: 82, px: 0, py: 0, pr: 7, lid: 0 }; Rr = { ...L }; bL = [cx - ex + 10, ey - 150, -0.48]; bR = [cx + ex - 10, ey - 150, 0.48]; mouth = 'grit'; break;
    case 'tense': L.py = 6; Rr.py = 6; L.pr = 13; Rr.pr = 13; bL = [cx - ex, ey - 118, -0.42]; bR = [cx + ex, ey - 118, 0.42]; mouth = 'wavy'; break;
    case 'stern': L.lid = 0.22; Rr.lid = 0.22; L.pr = 13; Rr.pr = 13; bL = [cx - ex + 8, ey - 80, 0.5]; bR = [cx + ex - 8, ey - 80, -0.5]; mouth = talk ? 'talk' : 'frown'; break;
    case 'deadpan': L.lid = 0.52; Rr.lid = 0.52; bL = [cx - ex, ey - 92, 0]; bR = [cx + ex, ey - 92, 0]; mouth = 'flat'; break;
    case 'gulp': L.py = 10; Rr.py = 10; L.pr = 11; Rr.pr = 11; bL = [cx - ex, ey - 125, -0.45]; bR = [cx + ex, ey - 125, 0.45]; mouth = 'gulp'; break;
  }
  if (o.gaze) { const [gx, gy] = o.gaze; for (const E of [L, Rr]) { E.px = (E.px || 0) * 0.3 + gx * E.rx * 0.48; E.py = (E.py || 0) * 0.3 + gy * E.ry * 0.42; } }
  eye(ctx, cx - ex, ey, L.rx, L.ry, L.px, L.py, L.pr, L.lid, blink && !(expr === 'wink'));
  eye(ctx, cx + ex, ey, Rr.rx, Rr.ry, Rr.px, Rr.py, Rr.pr, Rr.lid, blink || Rr.lid > 0.9);
  if (o.glasses) {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * ex, ey, 92, 0, 7); ctx.lineWidth = 10; ctx.strokeStyle = '#4a3020'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx + s * ex, ey, 70, Math.PI * 1.15, Math.PI * 1.4); ctx.stroke(); }
    line(ctx, [[cx - ex + 92, ey - 6], [cx + ex - 92, ey - 6]], 9, '#4a3020');
  }
  brow(ctx, ...bL, bc); brow(ctx, ...bR, bc);
  // nose with a soft shadow
  ctx.fillStyle = 'rgba(170,100,80,0.25)'; ctx.beginPath(); ctx.ellipse(cx + 12, cy + 110, 36, 22, 0, 0, 7); ctx.fill();
  curve(ctx, [cx - 8, cy + 60], [cx - 42, cy + 110], [cx + 12, cy + 116], 8);
  // cheeks
  ctx.globalAlpha = ['shocked', 'panic', 'grin', 'happy', 'smug', 'wink', 'scream'].includes(expr) ? 0.45 : 0.22; ctx.fillStyle = '#ec8f80';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 205, cy + 115, 52, 28, 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  // moustache
  const my = cy + 160, tc = o.grey ? '#6a625a' : (o.tache === 'big' ? '#efe9de' : '#2a1d17');
  if (o.tache === 'thin') { ctx.beginPath(); ctx.moveTo(cx - 75, my + 6); ctx.quadraticCurveTo(cx, my - 22, cx + 75, my + 6); ctx.quadraticCurveTo(cx, my + 4, cx - 75, my + 6); fs(ctx, tc, 6); }
  if (o.tache === 'big' || o.tache === 'thick' || o.tache === 'curl') {
    const wd = o.tache === 'curl' ? 160 : (o.tache === 'big' ? 150 : 120);
    ctx.beginPath(); ctx.moveTo(cx, my - 16);
    ctx.quadraticCurveTo(cx - 80, my - 42, cx - wd, my + 8);
    if (o.tache === 'curl') ctx.quadraticCurveTo(cx - wd - 34, my - 36, cx - wd + 4, my - 50);
    ctx.quadraticCurveTo(cx - 70, my + 30, cx, my + 6);
    ctx.quadraticCurveTo(cx + 70, my + 30, cx + wd, my + 8);
    if (o.tache === 'curl') ctx.quadraticCurveTo(cx + wd + 34, my - 36, cx + wd - 4, my - 50);
    ctx.quadraticCurveTo(cx + 80, my - 42, cx, my - 16);
    fs(ctx, tc, 7);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 20, my - 8); ctx.quadraticCurveTo(cx + s * 60, my - 20, cx + s * 100, my); ctx.stroke(); }
  }
  if (o.bindi) { ctx.beginPath(); ctx.arc(cx, ey - 70, 14, 0, 7); ctx.fillStyle = '#c0182a'; ctx.fill(); }
  // mouth
  const mx = cx, mY = cy + 210;
  if (talk && !['O', 'scream', 'grin'].includes(mouth)) mouth = 'talk';
  switch (mouth) {
    case 'O': ctx.beginPath(); ctx.ellipse(mx, mY + 8, 40, 52, 0, 0, 7); fs(ctx, '#6a2420', 8);
      ctx.beginPath(); ctx.ellipse(mx, mY + 34, 22, 14, 0, 0, 7); ctx.fillStyle = '#d0605a'; ctx.fill(); break;
    case 'scream': ctx.beginPath(); ctx.ellipse(mx, mY + 15, 62, 72, 0, 0, 7); fs(ctx, '#6a2420', 8);
      ctx.save(); ctx.clip(); ctx.fillStyle = '#fffaf2'; ctx.fillRect(mx - 70, mY - 60, 140, 32); ctx.fillStyle = '#d0605a'; ctx.beginPath(); ctx.ellipse(mx, mY + 70, 40, 24, 0, 0, 7); ctx.fill(); ctx.restore(); break;
    case 'talk': ctx.beginPath(); ctx.moveTo(mx - 55, mY - 6); ctx.quadraticCurveTo(mx, mY + 70, mx + 55, mY - 6); ctx.quadraticCurveTo(mx, mY + 6, mx - 55, mY - 6); fs(ctx, '#6a2420', 8);
      ctx.save(); ctx.clip(); ctx.fillStyle = '#d0605a'; ctx.beginPath(); ctx.ellipse(mx, mY + 40, 26, 14, 0, 0, 7); ctx.fill(); ctx.restore(); break;
    case 'shout': ctx.beginPath(); ctx.moveTo(mx - 78, mY - 10); ctx.quadraticCurveTo(mx - 10, mY - 30, mx + 70, mY - 18); ctx.quadraticCurveTo(mx + 60, mY + 95, mx - 8, mY + 100); ctx.quadraticCurveTo(mx - 72, mY + 80, mx - 78, mY - 10); fs(ctx, '#6a2420', 8);
      rr(ctx, mx - 58, mY - 16, 112, 22, 8); ctx.fillStyle = '#fffaf2'; ctx.fill(); ctx.beginPath(); ctx.ellipse(mx - 2, mY + 70, 34, 18, 0, 0, 7); ctx.fillStyle = '#d9636a'; ctx.fill(); break;
    case 'gulp': curve(ctx, [mx - 46, mY + 10], [mx, mY - 6], [mx + 46, mY + 10], 10); ctx.beginPath(); ctx.ellipse(mx, mY + 58, 16, 12, 0, 0, 7); ctx.fillStyle = 'rgba(120,60,40,0.35)'; ctx.fill(); break;
    case 'smirk': curve(ctx, [mx - 55, mY + 8], [mx + 20, mY + 26], [mx + 72, mY - 18], 10); break;
    case 'wavy': ctx.beginPath(); ctx.moveTo(mx - 60, mY);
      for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(mx - 60 + (i - 0.5) * 30, mY + (i % 2 ? -14 : 14), mx - 60 + i * 30, mY);
      ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.stroke(); break;
    case 'grit': rr(ctx, mx - 72, mY - 22, 144, 52, 18); fs(ctx, '#fffaf2', 8);
      for (const k of [-36, 0, 36]) line(ctx, [[mx + k, mY - 22], [mx + k, mY + 30]], 5);
      line(ctx, [[mx - 72, mY + 4], [mx + 72, mY + 4]], 5); break;
    case 'grin': ctx.beginPath(); ctx.moveTo(mx - 100, mY - 18); ctx.quadraticCurveTo(mx, mY + 125, mx + 100, mY - 18); ctx.closePath();
      fs(ctx, '#6a2420', 8);
      ctx.save(); ctx.clip(); ctx.fillStyle = '#fffaf2'; ctx.fillRect(mx - 110, mY - 22, 220, 32);
      ctx.fillStyle = '#d0605a'; ctx.beginPath(); ctx.ellipse(mx, mY + 80, 50, 26, 0, 0, 7); ctx.fill(); ctx.restore(); break;
    case 'smile': curve(ctx, [mx - 66, mY - 4], [mx, mY + 52], [mx + 66, mY - 4], 10); break;
    case 'frown': curve(ctx, [mx - 58, mY + 22], [mx, mY - 22], [mx + 58, mY + 22], 10); break;
    default: curve(ctx, [mx - 44, mY + 4], [mx, mY + 10], [mx + 44, mY + 4], 10);
  }
  if (['panic', 'gritpanic', 'gulp', 'tense'].includes(expr)) { sweat(ctx, cx + 290, cy - 150, 1.15); if (expr !== 'tense') sweat(ctx, cx - 285, cy - 90, 0.9); }
  if (expr === 'sweat' || expr === 'worried' || expr === 'scream') { sweat(ctx, cx + 290, cy - 140, 1.1); if (expr !== 'worried') sweat(ctx, cx - 280, cy - 80, 0.85); }
}

function drawHat(ctx, o, cx, cy, R) {
  if (o.hat === 'pagdi') {
    const top = cy - R - 70;
    ctx.beginPath(); ctx.moveTo(cx - R * 1.02, cy - R * 0.42);
    ctx.bezierCurveTo(cx - R * 1.1, top + 40, cx - R * 0.5, top - 20, cx, top);
    ctx.bezierCurveTo(cx + R * 0.5, top - 20, cx + R * 1.1, top + 40, cx + R * 1.02, cy - R * 0.42);
    ctx.quadraticCurveTo(cx, cy - R * 0.18, cx - R * 1.02, cy - R * 0.42); ctx.closePath();
    fs(ctx, o.hatCol);
    ctx.save(); ctx.clip();
    for (let i = 0; i < 6; i++) { // wrapped cloth bands
      ctx.beginPath(); ctx.moveTo(cx - R * 1.1, cy - R * 0.55 - i * 48);
      ctx.quadraticCurveTo(cx - 60, cy - R * 0.22 - i * 64 + (i % 2) * 30, cx + R * 1.1, cy - R * 0.62 - i * 40);
      ctx.lineWidth = 26; ctx.strokeStyle = i % 2 ? o.hatCol2 : 'rgba(255,255,255,0.12)'; ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,30,20,0.35)'; ctx.stroke();
    }
    paintVolume(ctx, cx - R, top - 20, cx + R, cy - R * 0.2, { light: 0.3, dark: 0.35 });
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx + 40, top + 90, 26, 34, 0.3, 0, 7); fs(ctx, '#f2c24b', 6); // jewel
    ctx.beginPath(); ctx.arc(cx + 40, top + 90, 10, 0, 7); ctx.fillStyle = '#c0282d'; ctx.fill();
  } else if (o.hat === 'hardhat') {
    ctx.beginPath(); ctx.moveTo(cx - R * 0.95, cy - R * 0.38); ctx.bezierCurveTo(cx - R * 1.0, cy - R * 1.45, cx + R * 1.0, cy - R * 1.45, cx + R * 0.95, cy - R * 0.38); ctx.closePath(); fs(ctx, o.hatCol);
    ctx.save(); ctx.clip(); paintVolume(ctx, cx - R, cy - R * 1.3, cx + R, cy - R * 0.38, { light: 0.55, dark: 0.35 });
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(cx - 40, cy - R * 1.3, 80, R); ctx.restore();
    line(ctx, [[cx - 30, cy - R * 1.05], [cx - 30, cy - R * 0.45]], 6, 'rgba(60,50,40,0.35)'); line(ctx, [[cx + 30, cy - R * 1.05], [cx + 30, cy - R * 0.45]], 6, 'rgba(60,50,40,0.35)');
    rr(ctx, cx - R * 1.12, cy - R * 0.44, R * 2.24, 50, 24); fs(ctx, o.hatCol);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(cx - 120, cy - R * 0.95, 60, 22, -0.5, 0, 7); ctx.fill();
  } else if (o.hat === 'cap') {
    ctx.beginPath(); ctx.moveTo(cx - R * 1.0, cy - R + 90);
    ctx.bezierCurveTo(cx - R * 1.15, cy - R - 120, cx + R * 1.15, cy - R - 120, cx + R * 1.0, cy - R + 90); ctx.closePath();
    fs(ctx, o.hatCol);
    ctx.save(); ctx.clip(); paintVolume(ctx, cx - R, cy - R - 120, cx + R, cy - R + 90, { light: 0.35, dark: 0.35 }); ctx.restore();
    rr(ctx, cx - R * 0.98, cy - R + 60, R * 1.96, 62, 18); fs(ctx, o.band);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(cx - R * 0.9, cy - R + 68, R * 1.8, 10);
    ctx.beginPath(); ctx.moveTo(cx - 220, cy - R + 118); ctx.quadraticCurveTo(cx + 40, cy - R + 205, cx + 250, cy - R + 112); ctx.quadraticCurveTo(cx + 20, cy - R + 140, cx - 220, cy - R + 118);
    fs(ctx, '#18120e');
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 120, cy - R + 138); ctx.quadraticCurveTo(cx, cy - R + 160, cx + 120, cy - R + 140); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - R + 20, 34, 40, 0, 0, 7); fs(ctx, '#f2c24b', 6);
    ctx.beginPath(); ctx.arc(cx, cy - R + 20, 14, 0, 7); ctx.fillStyle = '#b8862a'; ctx.fill();
  } else if (o.hat === 'helmet') {
    ctx.beginPath(); ctx.arc(cx, cy - 30, R + 26, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(cx, cy - 10, cx - R - 25, cy - 40); ctx.closePath(); fs(ctx, o.hatCol);
    ctx.save(); ctx.clip(); paintVolume(ctx, cx - R, cy - R - 60, cx + R, cy, { light: 0.35, dark: 0.4 }); ctx.restore();
    if (o.goggles) {
      rr(ctx, cx - 270, cy - 255, 540, 46, 20); fs(ctx, '#3a2a1c');
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 115, cy - 232, 62, 0, 7); fs(ctx, '#8a6a3a', 9);
        ctx.beginPath(); ctx.arc(cx + s * 115, cy - 232, 46, 0, 7); fs(ctx, '#9fd0e0', 6);
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(cx + s * 115 - 14, cy - 248, 16, 10, -0.5, 0, 7); ctx.fill(); }
      // ear flaps
      for (const s of [-1, 1]) { rr(ctx, cx + s * 300 - 50, cy - 60, 100, 190, 40); fs(ctx, o.hatCol); }
    } else {
      line(ctx, [[cx - R + 30, cy - 20], [cx - R + 80, cy + 240]], 8, '#2a2418'); // chin strap
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 30; i++) ctx.fillRect(cx - 200 + Math.random() * 400, cy - R - 10 + Math.random() * 200, 10, 6);
    }
  }
}

// ---------- torso ----------
const TB = [300, 840, 900, 1440];
function drawTorso(ctx, o) {
  // neck
  rr(ctx, 545, 830, 110, 110, 30); fs(ctx, SKIN);
  ctx.fillStyle = 'rgba(150,80,60,0.35)'; ctx.fillRect(549, 834, 102, 40);
  // body shape
  const path = () => { ctx.beginPath(); ctx.moveTo(440, 905); ctx.quadraticCurveTo(600, 870, 760, 905);
    ctx.quadraticCurveTo(800, 1100, o.skirt ? 850 : 805, 1400); ctx.quadraticCurveTo(600, 1435, o.skirt ? 350 : 395, 1400);
    ctx.quadraticCurveTo(400, 1100, 440, 905); ctx.closePath(); };
  path(); fs(ctx, o.body);
  ctx.save(); path(); ctx.clip();
  paintVolume(ctx, 380, 870, 820, 1430, { light: 0.3, dark: 0.35 });
  folds(ctx, [[470, 1010, 495, 1370], [735, 1020, 705, 1370, -14], [600, 1260, 640, 1390], [530, 1150, 560, 1300], [660, 1120, 690, 1300, -10]]);
  grain(ctx, 380, 870, 440, 560, 2500, 0.05);
  if (o.scarf && !o.fur) { ctx.beginPath(); ctx.moveTo(470, 900); ctx.lineTo(560, 900); ctx.lineTo(760, 1240); ctx.lineTo(680, 1270); ctx.closePath(); fs(ctx, o.scarf, 7);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(490 + i * 14, 900 + i * 0); ctx.lineTo(690 + i * 14, 1255); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(40,10,10,0.3)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(505 + i * 40, 960 + i * 55); ctx.lineTo(560 + i * 40, 940 + i * 55); ctx.stroke(); } }
  if (o.dupatta) { ctx.beginPath(); ctx.moveTo(430, 900); ctx.quadraticCurveTo(600, 1080, 780, 920); ctx.lineTo(800, 1000); ctx.quadraticCurveTo(600, 1160, 410, 990); ctx.closePath(); fs(ctx, o.dupatta, 7);
    for (let x = 430; x < 800; x += 40) { ctx.beginPath(); ctx.arc(x, 1000 + Math.sin((x - 430) / 370 * Math.PI) * 120, 6, 0, 7); ctx.fillStyle = '#c0282d'; ctx.fill(); } }
  ctx.restore();
  if (!o.lapels && !o.fur && !o.dupatta) { // kurta placket + buttons
    line(ctx, [[600, 905], [600, 1080]], 6, 'rgba(60,35,20,0.6)');
    for (let i = 0; i < 3; i++) button(ctx, 600, 945 + i * 45, 9, o.brass ? '#e8b84a' : '#efe6d6');
  }
  if (o.vest) {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(600 + s * 150, 905); ctx.lineTo(600 + s * 30, 920); ctx.lineTo(600 + s * 18, 1330); ctx.lineTo(600 + s * 200, 1360); ctx.quadraticCurveTo(600 + s * 185, 1100, 600 + s * 150, 905); ctx.closePath(); fs(ctx, o.vest);
      ctx.save(); ctx.clip(); paintVolume(ctx, 380, 900, 820, 1360, { light: 0.25, dark: 0.3 }); grain(ctx, 380, 900, 440, 460, 900, 0.06); ctx.restore(); }
    for (let i = 0; i < 5; i++) button(ctx, 625, 960 + i * 75, 11, '#e8d9b0');
    ctx.beginPath(); ctx.moveTo(470, 1120); ctx.lineTo(540, 1120); ctx.stroke(); line(ctx, [[470, 1120], [545, 1120]], 6);
  }
  if (o.hiviz) {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(600 + sd * 160, 902); ctx.lineTo(600 + sd * 40, 915); ctx.lineTo(600 + sd * 14, 1390); ctx.lineTo(600 + sd * 205, 1395); ctx.quadraticCurveTo(600 + sd * 195, 1100, 600 + sd * 160, 902); ctx.closePath(); fs(ctx, o.hiviz);
      ctx.save(); ctx.clip(); paintVolume(ctx, 380, 900, 820, 1400, { light: 0.35, dark: 0.25 });
      for (const yy of [1170, 1290]) { ctx.fillStyle = '#d8dde2'; ctx.fillRect(380, yy, 440, 34); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(380, yy + 4, 440, 8); }
      ctx.fillStyle = '#d8dde2'; ctx.fillRect(600 + sd * 95 - 17, 900, 34, 270); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(600 + sd * 95 - 13, 900, 8, 270); ctx.restore(); }
    line(ctx, [[600, 915], [600, 1390]], 6, 'rgba(40,40,20,0.5)');
  }
  if (o.badge) { ctx.beginPath(); ctx.moveTo(690, 1010); ctx.lineTo(720, 1000); ctx.lineTo(750, 1010); ctx.lineTo(745, 1050); ctx.lineTo(720, 1068); ctx.lineTo(695, 1050); ctx.closePath(); fs(ctx, '#e8c25a', 6); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(705, 1012, 10, 20); }
  if (o.camera) { line(ctx, [[470, 905], [690, 1130]], 10, '#1a1a1a'); line(ctx, [[730, 905], [690, 1130]], 10, '#1a1a1a'); rr(ctx, 620, 1110, 150, 100, 16); fs(ctx, '#2a2a2a', 7); ctx.beginPath(); ctx.arc(695, 1160, 34, 0, 7); fs(ctx, '#111', 6); ctx.beginPath(); ctx.arc(685, 1150, 10, 0, 7); ctx.fillStyle = 'rgba(160,200,255,0.8)'; ctx.fill(); }
  if (o.lapels) {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(600 + s * 120, 900); ctx.lineTo(600 + s * 8, 1010); ctx.lineTo(600 + s * 70, 1000); ctx.lineTo(600 + s * 140, 930); ctx.closePath(); fs(ctx, o.fold, 6); }
    ctx.beginPath(); ctx.moveTo(560, 905); ctx.lineTo(600, 990); ctx.lineTo(640, 905); ctx.closePath(); fs(ctx, '#e9e0cc', 5);
    line(ctx, [[600, 950], [600, 1010]], 14, '#5a3b20');
  }
  if (o.pockets) for (const s of [-1, 1]) { rr(ctx, 600 + s * 110 - 50, 1040, 100, 110, 10); fs(ctx, o.body, 6); ctx.beginPath(); ctx.moveTo(600 + s * 110 - 54, 1040); ctx.lineTo(600 + s * 110 + 54, 1040); ctx.lineTo(600 + s * 110, 1080); ctx.closePath(); fs(ctx, o.fold, 5); button(ctx, 600 + s * 110, 1070, 8, o.brass ? '#e8b84a' : o.fold); }
  if (o.brass) for (let i = 0; i < 4; i++) button(ctx, 600, 1030 + i * 75, 11, '#e8b84a');
  if (o.buttons2) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) button(ctx, 600 + s * 55, 960 + i * 70, 11, '#f2c24b');
  if (o.buttons2) { line(ctx, [[600, 905], [600, 1400]], 7, '#e8b84a'); }
  if (o.medals) { rr(ctx, 450, 990, 90, 50, 6); fs(ctx, '#2a5a9a', 5); rr(ctx, 450, 990, 30, 50, 4); ctx.fillStyle = '#f2c24b'; ctx.fill(); for (const x of [470, 505]) { line(ctx, [[x, 1040], [x, 1075]], 10, '#a8262c'); ctx.beginPath(); ctx.arc(x, 1090, 16, 0, 7); fs(ctx, '#f2c24b', 5); } }
  if (o.epaulettes) for (const s of [-1, 1]) { rr(ctx, 600 + s * 150 - 70, 885, 140, 44, 20); fs(ctx, '#e8b84a', 6); for (let k = 0; k < 6; k++) line(ctx, [[600 + s * 150 - 60 + k * 24, 929], [600 + s * 150 - 60 + k * 24, 960]], 6, '#d9a230'); }
  if (o.sam) { line(ctx, [[720, 905], [470, 1200]], 26, OUT); line(ctx, [[720, 905], [470, 1200]], 18, o.belt); }
  if (o.cross) { for (const d of [[460, 905, 760, 1260], [740, 905, 440, 1260]]) { line(ctx, [[d[0], d[1]], [d[2], d[3]]], 34, OUT); line(ctx, [[d[0], d[1]], [d[2], d[3]]], 26, o.cross); } ctx.beginPath(); ctx.arc(600, 1080, 28, 0, 7); fs(ctx, '#f2c24b', 6); }
  if (o.bandolier) { line(ctx, [[460, 905], [760, 1260]], 40, OUT); line(ctx, [[460, 905], [760, 1260]], 32, '#6a4a28'); for (let i = 0; i < 7; i++) { const t = 0.1 + i * 0.12; rr(ctx, 460 + 300 * t - 10, 905 + 355 * t - 18, 22, 30, 5); fs(ctx, '#e8b84a', 4); } }
  if (o.webbing) { for (const s of [-1, 1]) { line(ctx, [[600 + s * 110, 900], [600 + s * 90, 1200]], 30, OUT); line(ctx, [[600 + s * 110, 900], [600 + s * 90, 1200]], 22, o.webbing); } for (const x of [470, 560, 640, 730]) { rr(ctx, x - 35, 1200, 70, 70, 10); fs(ctx, o.webbing, 6); } }
  if (o.fur) { ctx.beginPath(); ctx.moveTo(430, 900); ctx.quadraticCurveTo(600, 1010, 770, 900); ctx.lineTo(720, 990); ctx.quadraticCurveTo(600, 1060, 480, 990); ctx.closePath(); fs(ctx, o.fur);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(120,90,60,0.25)'; ctx.fillRect(450 + Math.random() * 300, 910 + Math.random() * 90, 6, 3); }
    line(ctx, [[600, 1010], [600, 1400]], 10, '#3a2a1c'); for (let y = 1030; y < 1390; y += 22) line(ctx, [[592, y], [608, y]], 4, '#c9b080');
    ctx.beginPath(); ctx.moveTo(560, 1000); ctx.quadraticCurveTo(520, 1100, 560, 1180); ctx.lineTo(600, 1120); ctx.closePath(); fs(ctx, o.scarf, 6); }
  if (o.sash) { rr(ctx, 395, 1190, 410, 80, 14); fs(ctx, o.sash); folds(ctx, [[400, 1215, 800, 1215, 6], [400, 1245, 800, 1245, -6]], 'rgba(0,0,0,0.25)', 4); }
  else if (o.belt) { rr(ctx, 395, 1200, 410, 52, 10); fs(ctx, o.belt); rr(ctx, 570, 1196, 60, 60, 8); fs(ctx, '#e8b84a', 6); rr(ctx, 585, 1211, 30, 30, 4); fs(ctx, o.belt, 4); }
}

// ---------- limbs (drawn in their own local space; pivot at the top) ----------
const AB = [0, 0, 240, 520], AP = [120, 70];
function drawArm(ctx, o, side, pose) {
  const [px, py] = AP, len = RIG.armLen;
  const sleeveCol = o.vest && o.body ? o.body : o.body;
  const sleeveEnd = o.rolled ? len * 0.55 : len - 40;
  // sleeve
  ctx.beginPath(); ctx.moveTo(px - 50, py - 30); ctx.quadraticCurveTo(px, py - 60, px + 50, py - 30);
  ctx.lineTo(px + 40, py + sleeveEnd); ctx.quadraticCurveTo(px, py + sleeveEnd + 14, px - 40, py + sleeveEnd); ctx.closePath();
  fs(ctx, sleeveCol);
  ctx.save(); ctx.clip(); paintVolume(ctx, px - 55, py - 60, px + 55, py + sleeveEnd + 20, { light: 0.25, dark: 0.35, lx: side < 0 ? 0.2 : 0.8 });
  folds(ctx, [[px - 20, py + 60, px + 10, py + 120], [px + 15, py + 150, px - 10, py + 210, -8]], 'rgba(40,25,15,0.28)', 4); grain(ctx, px - 55, py - 60, 110, sleeveEnd + 80, 500, 0.05); ctx.restore();
  if (o.epaulettes) { rr(ctx, px - 50, py - 40, 100, 34, 14); fs(ctx, '#e8b84a', 6); }
  if (o.rolled) { // bare forearm + rolled cuff
    rr(ctx, px - 30, py + sleeveEnd - 8, 60, len - sleeveEnd - 10, 26); fs(ctx, SKIN);
    rr(ctx, px - 46, py + sleeveEnd - 22, 92, 34, 14); fs(ctx, o.fold, 7);
  } else if (o.cuff) { rr(ctx, px - 44, py + sleeveEnd - 30, 88, 34, 10); fs(ctx, o.cuff, 7); }
  // mitten hand with thumb (thumb faces the body)
  const hy = py + len, th = side < 0 ? 1 : -1, HS = o.gloves || SKIN;
  if (pose === 'point_up' && side > 0 || pose === 'thumbs' && side > 0) {
    ctx.beginPath(); ctx.ellipse(px, hy, 40, 44, 0, 0, 7); fs(ctx, HS);
    rr(ctx, px - 14, hy + 20, 28, 90, 14); fs(ctx, HS, 7); // index finger along the arm
  } else {
    ctx.beginPath(); ctx.ellipse(px + th * 30, hy - 14, 18, 26, th * 0.6, 0, 7); fs(ctx, HS, 7);
    ctx.beginPath(); ctx.ellipse(px, hy, 42, 48, 0, 0, 7); fs(ctx, HS);
    for (const k of [-14, 6]) curve(ctx, [px + k, hy + 28], [px + k + 4, hy + 40], [px + k + 10, hy + 44], 4, 'rgba(110,60,40,0.6)');
  }
  ctx.save(); ctx.beginPath(); ctx.ellipse(px, hy, 40, 46, 0, 0, 7); ctx.clip(); paintVolume(ctx, px - 44, hy - 48, px + 44, hy + 48, { light: 0.3, dark: 0.3 }); ctx.restore();
}
const LB = [0, 0, 260, 420], LP = [130, 20];
function drawLeg(ctx, o, side) {
  const [px, py] = LP, len = 300;
  if (o.dhoti) { // loose dhoti / pyjama
    ctx.beginPath(); ctx.moveTo(px - 62, py); ctx.lineTo(px + 62, py); ctx.lineTo(px + 52, py + len - 10); ctx.quadraticCurveTo(px, py + len + 8, px - 52, py + len - 10); ctx.closePath(); fs(ctx, o.legs);
    ctx.save(); ctx.clip(); folds(ctx, [[px - 30, py + 30, px - 20, py + 280, 10], [px + 20, py + 60, px + 30, py + 270, -10], [px, py + 120, px + 6, py + 260]], 'rgba(60,40,20,0.25)', 4); paintVolume(ctx, px - 70, py, px + 70, py + len, { light: 0.2, dark: 0.3 }); ctx.restore();
    rr(ctx, px - 22, py + len - 14, 44, 40, 14); fs(ctx, SKIN, 7);
  } else if (o.skirt) {
    rr(ctx, px - 30, py, 60, len, 20); fs(ctx, SKIN, 7);
  } else {
    rr(ctx, px - 48, py, 96, len, 36); fs(ctx, o.legs);
    ctx.save(); rr(ctx, px - 48, py, 96, len, 36); ctx.clip(); paintVolume(ctx, px - 48, py, px + 48, py + len, { light: 0.2, dark: 0.35 });
    if (o.stripe) { ctx.fillStyle = o.stripe; ctx.fillRect(px + side * 30 - 8, py, 16, len); }
    folds(ctx, [[px - 10, py + 150, px + 20, py + 175, 4], [px - 20, py + 200, px + 15, py + 225, 4]], 'rgba(0,0,0,0.25)', 4); ctx.restore();
    if (o.boots) { rr(ctx, px - 50, py + len - 110, 100, 120, 20); fs(ctx, o.shoes); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(px - 30, py + len - 100, 10, 90); }
  }
  // shoe pointing outward
  const sx = px + side * 22;
  ctx.beginPath(); ctx.ellipse(sx, py + len + 26, 72, 38, 0, 0, 7); fs(ctx, o.shoes);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(sx - 20 + side * 10, py + len + 12, 26, 9, 0, 0, 7); ctx.fill();
  if (o.dhoti && !o.boots) curve(ctx, [sx - 30, py + len + 6], [sx, py + len + 20], [sx + 30, py + len + 6], 5, '#3a2414');
}

// ---------- props (pivot = where the hand grips) ----------
function drawProp(prop) {
  if (prop === 'lantern') {
    const box = [0, 0, 240, 360]; const [c, ctx] = mk(box); const x = 120;
    line(ctx, [[x - 40, 40], [x, 10], [x + 40, 40]], 8); // handle
    rr(ctx, x - 70, 40, 140, 28, 10); fs(ctx, '#4a3424', 7);
    const g = ctx.createRadialGradient(x, 160, 5, x, 160, 110); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd36a'); g.addColorStop(1, '#e08a2a');
    rr(ctx, x - 60, 68, 120, 180, 26); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke();
    for (const k of [-30, 0, 30]) line(ctx, [[x + k, 70], [x + k, 246]], 5, '#4a3424');
    ctx.beginPath(); ctx.ellipse(x, 165, 16, 30, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    rr(ctx, x - 75, 248, 150, 30, 10); fs(ctx, '#4a3424', 7);
    return { canvas: c, box, pivot: [x, 12], upright: true, glow: true };
  }
  if (prop === 'bamboo') {
    const box = [0, 0, 120, 1500]; const [c, ctx] = mk(box); const x = 60;
    rr(ctx, x - 26, 10, 52, 1480, 24); fs(ctx, '#cdb066');
    ctx.save(); rr(ctx, x - 26, 10, 52, 1480, 24); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x - 16, 0, 10, 1500); ctx.fillStyle = 'rgba(90,60,20,0.25)'; ctx.fillRect(x + 8, 0, 18, 1500); ctx.restore();
    for (let y = 120; y < 1480; y += 190) { line(ctx, [[x - 28, y], [x + 28, y]], 9); line(ctx, [[x - 20, y + 8], [x + 20, y + 8]], 4, 'rgba(90,60,20,0.5)'); }
    return { canvas: c, box, pivot: [x, 750] };
  }
  if (prop === 'rifle') {
    const box = [0, 0, 120, 1100]; const [c, ctx] = mk(box); const x = 60;
    rr(ctx, x - 12, 10, 24, 600, 8); fs(ctx, '#2a2a2a', 6);
    ctx.beginPath(); ctx.moveTo(x - 24, 520); ctx.lineTo(x + 24, 520); ctx.lineTo(x + 36, 1080); ctx.lineTo(x - 30, 1080); ctx.closePath(); fs(ctx, '#7a5432', 7);
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x - 10, 540, 8, 520);
    return { canvas: c, box, pivot: [x, 640] };
  }
  if (prop === 'coin') {
    const box = [0, 0, 160, 160]; const [c, ctx] = mk(box);
    ctx.beginPath(); ctx.arc(80, 80, 60, 0, 7); fs(ctx, '#f2c24b', 8); ctx.beginPath(); ctx.arc(80, 80, 44, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = '#b8862a'; ctx.stroke();
    ctx.font = 'bold 56px sans-serif'; ctx.fillStyle = '#9a6b14'; ctx.textAlign = 'center'; ctx.fillText('₹', 80, 100);
    return { canvas: c, box, pivot: [80, 150], upright: true };
  }
  if (prop === 'rope') {
    const box = [0, 0, 1400, 80]; const [c, ctx] = mk(box);
    line(ctx, [[1380, 40], [20, 30]], 22); line(ctx, [[1380, 40], [20, 30]], 14, '#c9a86a');
    ctx.strokeStyle = 'rgba(90,60,20,0.6)'; ctx.lineWidth = 3; for (let x = 30; x < 1380; x += 24) { ctx.beginPath(); ctx.moveTo(x, 26); ctx.lineTo(x + 10, 44); ctx.stroke(); }
    return { canvas: c, box, pivot: [1380, 40], upright: true };
  }
  if (prop === 'bundle') {
    const box = [0, 0, 300, 260]; const [c, ctx] = mk(box);
    ctx.beginPath(); ctx.ellipse(150, 140, 130, 100, 0, 0, 7); fs(ctx, '#c0563a'); ctx.save(); ctx.clip(); for (let i = 0; i < 8; i++) line(ctx, [[0, 40 + i * 30], [300, 40 + i * 30]], 6, 'rgba(255,230,180,0.4)'); ctx.restore();
    ctx.beginPath(); ctx.moveTo(110, 50); ctx.lineTo(150, 10); ctx.lineTo(190, 50); fs(ctx, '#c0563a', 7);
    return { canvas: c, box, pivot: [150, 30], upright: true };
  }
  if (prop === 'grinder') {
    const box = [0, 0, 420, 260]; const [c, ctx] = mk(box);
    rr(ctx, 40, 100, 240, 70, 30); fs(ctx, '#2c6fd0', 8); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(60, 108, 200, 10);
    for (let i = 0; i < 5; i++) line(ctx, [[90 + i * 26, 120], [90 + i * 26, 152]], 5, '#123a7a');
    rr(ctx, 270, 95, 50, 80, 12); fs(ctx, '#3a3a3a', 7); ctx.beginPath(); ctx.arc(330, 135, 95, 0, 7); fs(ctx, '#b9bec4', 8);
    ctx.beginPath(); ctx.arc(330, 135, 22, 0, 7); fs(ctx, '#555', 6); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(330, 135, 70, 3.6, 4.6); ctx.stroke();
    rr(ctx, 120, 160, 40, 90, 14); fs(ctx, '#3a3a3a', 7);
    return { canvas: c, box, pivot: [140, 220], upright: true };
  }
  if (prop === 'torch') {
    const box = [0, 0, 300, 220]; const [c, ctx] = mk(box);
    rr(ctx, 30, 70, 90, 140, 30); fs(ctx, '#c8202a', 8); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(45, 85, 14, 110);
    rr(ctx, 110, 90, 150, 26, 10); fs(ctx, '#d4a73a', 7); ctx.beginPath(); ctx.moveTo(258, 103); ctx.lineTo(298, 88); ctx.lineTo(298, 118); ctx.closePath(); fs(ctx, '#ffd36a', 4);
    return { canvas: c, box, pivot: [75, 190], upright: true, glow: true };
  }
  if (prop === 'shovel') {
    const box = [0, 0, 160, 620]; const [c, ctx] = mk(box);
    rr(ctx, 68, 10, 24, 430, 10); fs(ctx, '#9a6a3a', 7);
    ctx.beginPath(); ctx.moveTo(30, 430); ctx.lineTo(130, 430); ctx.lineTo(120, 560); ctx.quadraticCurveTo(80, 615, 40, 560); ctx.closePath(); fs(ctx, '#9aa0a6', 7);
    return { canvas: c, box, pivot: [80, 120] };
  }
  if (prop === 'clipboard') {
    const box = [0, 0, 260, 330]; const [c, ctx] = mk(box);
    rr(ctx, 20, 30, 220, 290, 14); fs(ctx, '#8a5a32', 7); rr(ctx, 40, 55, 180, 245, 6); fs(ctx, '#f4efe2', 5);
    for (let i = 0; i < 6; i++) line(ctx, [[60, 95 + i * 32], [200 - (i % 2) * 40, 95 + i * 32]], 5, '#7a7a7a');
    rr(ctx, 95, 15, 70, 34, 8); fs(ctx, '#b9bcc0', 6);
    return { canvas: c, box, pivot: [60, 60] };
  }
  if (prop === 'sack') {
    const box = [0, 0, 300, 320]; const [c, ctx] = mk(box);
    ctx.beginPath(); ctx.moveTo(120, 40); ctx.quadraticCurveTo(20, 140, 50, 280); ctx.quadraticCurveTo(150, 320, 250, 280); ctx.quadraticCurveTo(280, 140, 180, 40); ctx.closePath(); fs(ctx, '#1e1e22');
    ctx.save(); ctx.clip(); paintVolume(ctx, 20, 40, 280, 320, { light: 0.25, dark: 0.45 }); ctx.restore(); line(ctx, [[115, 45], [185, 45]], 14, '#3a3a3a');
    return { canvas: c, box, pivot: [150, 30], upright: true };
  }
  return null;
}

// ---------- poses: hand targets (shoulder → hand) in canvas space ----------
const POSES = {
  down:       [[450, 950, 410, 1250], [750, 950, 790, 1250]],
  point_up:   [[450, 950, 410, 1250], [750, 950, 880, 690]],
  hold:       [[450, 950, 500, 1180], [750, 950, 690, 1170]],
  hands_head: [[450, 950, 330, 640], [750, 950, 870, 640]],
  thumbs:     [[450, 950, 410, 1250], [750, 950, 950, 1000]],
  raise:      [[450, 950, 270, 690], [750, 950, 930, 690]],
  carry:      [[450, 950, 380, 660], [750, 950, 820, 660]],
  salute:     [[450, 950, 410, 1250], [750, 950, 930, 690]],
  push:       [[450, 950, 200, 1020], [750, 950, 220, 1060]],
  shrug:      [[450, 950, 280, 1060], [750, 950, 920, 1060]],
  wave:       [[450, 950, 410, 1250], [750, 950, 960, 720]],
  present:    [[450, 950, 290, 1140], [750, 950, 790, 1250]],
  work:       [[450, 950, 560, 1120], [750, 950, 960, 900]],
  run:        [[450, 950, 330, 1150], [750, 950, 900, 1120]],
};
const JOINT = { // explicit [shoulder, elbow] angles (radians) for acting poses; positive swings the hand towards canvas +x
  yoke:     [[0.05, 0.6], [-0.05, -0.6]],
  grip:     [[0.45, 1.0], [-0.2, -0.9]],
  point:    [[0.1, 0.15], [1.55, 0.05]],
  thrust:   [[0.15, 0.4], [1.25, 0.35]],
  tap:      [[0.2, 1.35], [1.0, 0.75]],
  scratch:  [[0.12, 0.35], [2.6, 0.5]],
  shield:   [[-2.3, -0.75], [2.3, 0.75]],
  cower:    [[-0.35, -2.3], [0.35, 2.3]],
  clipboard:[[0.35, 1.55], [0.25, 0.9]],
  fists:    [[-0.25, 1.7], [0.25, -1.7]],
  shovel:   [[0.3, 1.2], [-0.1, -0.6]],
  presentdoc:[[0.2, 0.3], [1.1, 0.6]],
};
export function poseBends(pose) { const j = JOINT[pose]; return j ? [j[0][1], j[1][1]] : [0, 0]; }
export function poseAngles(pose) {
  if (JOINT[pose]) return [JOINT[pose][0][0], JOINT[pose][1][0]];
  const p = POSES[pose] || POSES.down;
  return p.map(([sx, sy, hx, hy]) => Math.atan2(hx - sx, hy - sy));
}
export const POSE_NAMES = [...Object.keys(POSES), ...Object.keys(JOINT)];

export function drawPart(part, { type = 'worker', expr = 'neutral', pose = 'down', prop = null, blink = false, talk = false, look = null, gaze = null } = {}) {
  const o = { ...(OUTFITS[type] || OUTFITS.worker), ...(look || {}) }; if (gaze) o.gaze = gaze;
  SKIN = o.skin || '#f0d0ae'; SKIN_SH = o.skinSh || '#d6a582';
  if (part.endsWith('_up') || part.endsWith('_lo')) { // two-segment arm: same drawing, clipped at the elbow; the forearm carries a round elbow cap
    const side = part.startsWith('armL') ? -1 : 1, up = part.endsWith('_up'), [px, py] = AP, ey = py + RIG.armLen / 2;
    const [c, ctx] = mk(AB); ctx.save(); ctx.beginPath(); if (up) ctx.rect(AB[0] - 10, AB[1] - 10, AB[2] - AB[0] + 20, ey + 10 - AB[1]); else ctx.rect(AB[0] - 10, ey - 2, AB[2] - AB[0] + 20, AB[3] - ey + 12); ctx.clip();
    drawArm(ctx, o, side, pose); ctx.restore();
    if (!up) { const elbowCol = o.rolled && RIG.armLen * 0.55 < RIG.armLen / 2 ? SKIN : o.body; ctx.beginPath(); ctx.arc(px, ey, 45, 0, 7); ctx.fillStyle = elbowCol; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(px, ey, 45, 0, 7); ctx.clip(); paintVolume(ctx, px - 46, ey - 46, px + 46, ey + 46, { light: 0.2, dark: 0.3 }); ctx.restore();
      ctx.beginPath(); ctx.arc(px, ey, 45, Math.PI * 1.02, Math.PI * 1.98); ctx.lineWidth = LW; ctx.strokeStyle = OUT; ctx.stroke(); }
    return { canvas: c, box: AB, pivot: up ? AP : [px, ey] };
  }
  if (part === 'head') { const box = [180, 90, 1020, 960]; const [c, ctx] = mk(box); drawHead(ctx, o, expr, blink, talk); return { canvas: c, box, pivot: RIG.neck }; }
  if (part === 'torso') { const [c, ctx] = mk(TB); drawTorso(ctx, o); return { canvas: c, box: TB, pivot: RIG.hips }; }
  if (part === 'armL' || part === 'armR') { const [c, ctx] = mk(AB); drawArm(ctx, o, part === 'armL' ? -1 : 1, pose); return { canvas: c, box: AB, pivot: AP }; }
  if (part === 'legL' || part === 'legR') { const [c, ctx] = mk(LB); drawLeg(ctx, o, part === 'legL' ? -1 : 1); return { canvas: c, box: LB, pivot: LP }; }
  if (part === 'prop') return drawProp(prop);
  return null;
}
