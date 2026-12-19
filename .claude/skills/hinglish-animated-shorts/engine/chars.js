// Flat 2D cartoon characters drawn on a canvas, used as sprites inside the
// 3D world (the "2D characters in a 3D diorama" look). Original house style:
// warm brown skin, big round heads, thick outlines, huge eyebrows.
//
// drawCharacter({type, expr, pose, prop, flip}) -> HTMLCanvasElement
// Canvas is 1200 x 1800; the head centre sits at (600, 560), radius 330.

export const CW = 1200, CH = 1800;
const OUT = '#2b1a10';
const SKIN = '#b8754c';
const SKIN_SH = '#9c5f3b';

const OUTFITS = {
  worker:   { body: '#f3ece0', trim: '#d9cdb8', hat: 'pagdi', hatCol: '#e8862a', legs: '#efe6d6', shoes: '#5b3a22' },
  officer:  { body: '#b59a64', trim: '#8a7144', hat: 'cap', hatCol: '#a88d58', band: '#5a3b20', legs: '#9c8352', shoes: '#3a2414', belt: '#5a3b20', tache: 'thin' },
  general:  { body: '#b3262b', trim: '#f2c24b', hat: 'cap', hatCol: '#2d2a33', band: '#b3262b', legs: '#2d2a33', shoes: '#1d1410', belt: '#f5f0e6', tache: 'big', buttons: true },
  guard:    { body: '#a98f5c', trim: '#7d6a40', hat: 'pagdi', hatCol: '#c9b27a', legs: '#9a8150', shoes: '#3a2414', belt: '#4d3420', tache: 'curl' },
  pilot:    { body: '#6b4a2e', trim: '#4a321e', hat: 'helmet', hatCol: '#5a3a22', legs: '#4f4436', shoes: '#231a12', goggles: true },
  mascot:   { body: '#f3ece0', trim: '#d9cdb8', vest: '#d9a520', hat: 'none', legs: '#e9dfcf', shoes: '#5b3a22', tache: 'thick', glasses: true, hair: true },
  soldier:  { body: '#5d6b3a', trim: '#46512b', hat: 'helmet', hatCol: '#4c5a2e', legs: '#55623a', shoes: '#1f1a12', belt: '#3a3320' },
  villager: { body: '#4f7fa8', trim: '#3c6386', hat: 'none', legs: '#e6dcc8', shoes: '#5b3a22', hair: true },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fillStroke(ctx, fill, lw = 14) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw * 0.8; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.stroke();
}
function line(ctx, pts, lw = 14, col = OUT) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
function curve(ctx, a, c, b, lw = 14, col = OUT) {
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
  ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
}

// ---------- body ----------
function drawLegs(ctx, o) {
  ctx.save();
  for (const x of [520, 680]) {
    rr(ctx, x - 48, 1340, 96, 300, 40); fillStroke(ctx, o.legs);
    ctx.beginPath(); ctx.ellipse(x + (x < 600 ? -18 : 18), 1660, 82, 46, 0, 0, Math.PI * 2);
    fillStroke(ctx, o.shoes);
  }
  ctx.restore();
}
function drawTorso(ctx, o) {
  ctx.beginPath();
  ctx.moveTo(430, 900); ctx.quadraticCurveTo(600, 860, 770, 900);
  ctx.lineTo(820, 1390); ctx.quadraticCurveTo(600, 1430, 380, 1390); ctx.closePath();
  fillStroke(ctx, o.body, 12);
  ctx.save(); ctx.clip();
  const tg = ctx.createLinearGradient(380, 0, 820, 0); tg.addColorStop(0, 'rgba(255,240,220,0.25)'); tg.addColorStop(0.55, 'rgba(0,0,0,0)'); tg.addColorStop(1, 'rgba(40,20,30,0.35)');
  ctx.fillStyle = tg; ctx.fillRect(370, 860, 460, 560);
  ctx.strokeStyle = 'rgba(40,25,15,0.28)'; ctx.lineWidth = 6;
  for (const [x1, y1, x2, y2] of [[470, 1000, 500, 1360], [720, 1010, 700, 1360], [600, 1250, 640, 1380], [540, 1120, 560, 1260]]) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2 + 15, (y1 + y2) / 2, x2, y2); ctx.stroke(); }
  ctx.restore();
  // neck shadow
  ctx.fillStyle = 'rgba(60,30,20,0.35)'; ctx.beginPath(); ctx.ellipse(600, 905, 90, 26, 0, 0, Math.PI); ctx.fill();
  if (o.vest) {
    ctx.beginPath();
    ctx.moveTo(445, 910); ctx.lineTo(560, 905); ctx.lineTo(585, 1300); ctx.lineTo(400, 1330); ctx.closePath();
    fillStroke(ctx, o.vest, 12);
    ctx.beginPath();
    ctx.moveTo(755, 910); ctx.lineTo(640, 905); ctx.lineTo(615, 1300); ctx.lineTo(800, 1330); ctx.closePath();
    fillStroke(ctx, o.vest, 12);
  }
  if (o.belt) { rr(ctx, 395, 1180, 410, 56, 10); fillStroke(ctx, o.belt, 10); }
  if (o.buttons) {
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(600, 960 + i * 62, 14, 0, 7); fillStroke(ctx, o.trim, 6); }
  }
  // collar
  curve(ctx, [520, 900], [600, 975], [680, 900], 12);
}
// arm from shoulder to hand
function arm(ctx, o, sx, sy, hx, hy) {
  line(ctx, [[sx, sy], [hx, hy]], 96, OUT);
  line(ctx, [[sx, sy], [hx, hy]], 72, o.body);
  ctx.beginPath(); ctx.arc(hx, hy, 46, 0, 7); fillStroke(ctx, SKIN, 12);
}
const POSES = {
  down:       [[455, 950, 380, 1260], [745, 950, 820, 1260]],
  point_up:   [[455, 950, 380, 1260], [745, 950, 900, 700]],
  hold:       [[455, 950, 470, 1180], [745, 950, 730, 1180]],
  hands_head: [[455, 950, 330, 560], [745, 950, 870, 560]],
  thumbs:     [[455, 950, 380, 1260], [745, 950, 880, 980]],
  raise:      [[455, 950, 300, 780], [745, 950, 900, 780]],
  carry:      [[455, 950, 360, 760], [745, 950, 840, 760]],
  salute:     [[455, 950, 380, 1260], [745, 950, 760, 470]],
  push:       [[455, 950, 250, 1000], [745, 950, 270, 1060]],
};

// ---------- head ----------
function drawHead(ctx, o, expr) {
  const cx = 600, cy = 560, R = 330;
  // ears
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 325, cy + 30, 55, 75, 0, 0, 7); fillStroke(ctx, SKIN); }
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); fillStroke(ctx, SKIN, 12);
  // painted volume: warm key light top-left, cool shadow bottom-right, rim
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 6, 0, 7); ctx.clip();
  const g = ctx.createRadialGradient(cx - 120, cy - 150, 20, cx, cy, R * 1.25);
  g.addColorStop(0, 'rgba(255,220,180,0.55)'); g.addColorStop(0.45, 'rgba(255,200,150,0)'); g.addColorStop(1, 'rgba(70,30,30,0.55)');
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.strokeStyle = 'rgba(255,230,200,0.45)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(cx, cy, R - 14, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
  ctx.fillStyle = 'rgba(90,40,25,0.25)'; ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.95, R * 0.8, 70, 0, 0, 7); ctx.fill();
  ctx.restore();
  if (o.hair) {
    ctx.beginPath(); ctx.arc(cx, cy - 40, R + 4, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(cx + 120, cy - 230, cx, cy - 220); ctx.quadraticCurveTo(cx - 150, cy - 230, cx - R + 20, cy - 120);
    fillStroke(ctx, '#2a1d17', 12);
  }
  drawFace(ctx, o, expr, cx, cy);
  drawHat(ctx, o, cx, cy, R);
}

function eye(ctx, x, y, rx, ry, px, py, pr, lid) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); fillStroke(ctx, '#fffaf2', 12);
  ctx.beginPath(); ctx.arc(x + px, y + py, pr, 0, 7); ctx.fillStyle = OUT; ctx.fill();
  ctx.beginPath(); ctx.arc(x + px - pr * 0.35, y + py - pr * 0.4, pr * 0.3, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  if (lid) { // half-closed lid
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.clip();
    ctx.fillStyle = SKIN; ctx.fillRect(x - rx - 5, y - ry - 5, rx * 2 + 10, ry * lid + 5);
    ctx.restore();
    line(ctx, [[x - rx, y - ry + ry * lid], [x + rx, y - ry + ry * lid]], 14);
  }
}
function brow(ctx, x, y, ang, w = 95, lw = 30) {
  const dx = Math.cos(ang) * w / 2, dy = Math.sin(ang) * w / 2;
  line(ctx, [[x - dx, y - dy], [x + dx, y + dy]], lw);
}
function sweat(ctx, x, y, s = 1) {
  ctx.beginPath(); ctx.moveTo(x, y - 40 * s);
  ctx.quadraticCurveTo(x + 28 * s, y, x, y + 24 * s); ctx.quadraticCurveTo(x - 28 * s, y, x, y - 40 * s);
  fillStroke(ctx, '#8fd3ff', 8);
}

function drawFace(ctx, o, expr, cx, cy) {
  const ey = cy - 10, ex = 125;
  let L = { rx: 62, ry: 78, px: 6, py: 10, pr: 20, lid: 0 }, Rr = { ...L };
  let browL = [cx - ex, ey - 120, 0.15], browR = [cx + ex, ey - 120, -0.15];
  let mouth = 'flat';
  switch (expr) {
    case 'shocked': L = { rx: 78, ry: 92, px: 0, py: 0, pr: 13 }; Rr = { ...L };
      browL = [cx - ex, ey - 160, -0.25]; browR = [cx + ex, ey - 160, 0.25]; mouth = 'O'; break;
    case 'smug': L.lid = 0.55; Rr.lid = 0.55; L.px = 18; Rr.px = 18;
      browL = [cx - ex, ey - 105, 0.05]; browR = [cx + ex, ey - 140, -0.35]; mouth = 'smirk'; break;
    case 'worried': L.py = 14; Rr.py = 14; browL = [cx - ex, ey - 125, -0.4]; browR = [cx + ex, ey - 125, 0.4]; mouth = 'wavy'; break;
    case 'sweat': L.py = 14; Rr.py = 14; L.pr = 15; Rr.pr = 15; browL = [cx - ex, ey - 130, -0.45]; browR = [cx + ex, ey - 130, 0.45]; mouth = 'grit'; break;
    case 'grin': L.lid = 0.25; Rr.lid = 0.25; browL = [cx - ex, ey - 135, -0.1]; browR = [cx + ex, ey - 135, 0.1]; mouth = 'grin'; break;
    case 'sly': L.lid = 0.5; Rr.lid = 0.5; L.px = -16; Rr.px = -16; browL = [cx - ex, ey - 100, 0.3]; browR = [cx + ex, ey - 150, -0.3]; mouth = 'smirk'; break;
    case 'angry': browL = [cx - ex, ey - 95, 0.45]; browR = [cx + ex, ey - 95, -0.45]; L.pr = 17; Rr.pr = 17; mouth = 'frown'; break;
    case 'awake': L = { rx: 70, ry: 88, px: 0, py: -6, pr: 11 }; Rr = { ...L }; browL = [cx - ex, ey - 150, -0.1]; browR = [cx + ex, ey - 150, 0.1]; mouth = 'flat'; break;
    case 'happy': L.lid = 0.3; Rr.lid = 0.3; mouth = 'smile'; browL = [cx - ex, ey - 130, -0.05]; browR = [cx + ex, ey - 130, 0.05]; break;
    case 'bored': L.lid = 0.6; Rr.lid = 0.6; L.px = 0; Rr.px = 0; browL = [cx - ex, ey - 95, 0]; browR = [cx + ex, ey - 95, 0]; mouth = 'flat'; break;
    case 'wink': Rr.lid = 0.95; L.lid = 0.15; mouth = 'smile'; browR = [cx + ex, ey - 100, 0.1]; break;
    case 'wise': L.lid = 0.45; Rr.lid = 0.45; mouth = 'smile'; break;
  }
  eye(ctx, cx - ex, ey, L.rx, L.ry, L.px, L.py, L.pr, L.lid);
  eye(ctx, cx + ex, ey, Rr.rx, Rr.ry, Rr.px, Rr.py, Rr.pr, Rr.lid);
  if (o.glasses) {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * ex, ey, 100, 0, 7); ctx.lineWidth = 14; ctx.strokeStyle = OUT; ctx.stroke(); }
    line(ctx, [[cx - ex + 100, ey], [cx + ex - 100, ey]], 12);
  }
  brow(ctx, ...browL); brow(ctx, ...browR);
  // nose
  curve(ctx, [cx - 10, cy + 70], [cx - 50, cy + 120], [cx + 10, cy + 125], 12);
  // moustache
  const my = cy + 165;
  if (o.tache === 'thin') line(ctx, [[cx - 70, my], [cx + 70, my]], 18, '#2a1d17');
  if (o.tache === 'big' || o.tache === 'thick' || o.tache === 'curl') {
    const col = o.tache === 'big' ? '#f1ece2' : '#2a1d17';
    ctx.beginPath();
    ctx.moveTo(cx, my - 18);
    ctx.quadraticCurveTo(cx - 90, my - 45, cx - (o.tache === 'curl' ? 170 : 140), my + 10);
    if (o.tache === 'curl') ctx.quadraticCurveTo(cx - 200, my - 40, cx - 165, my - 55);
    ctx.quadraticCurveTo(cx - 80, my + 30, cx, my + 8);
    ctx.quadraticCurveTo(cx + 80, my + 30, cx + (o.tache === 'curl' ? 165 : 140), my + 10);
    if (o.tache === 'curl') ctx.quadraticCurveTo(cx + 200, my - 40, cx + 165, my - 55);
    ctx.quadraticCurveTo(cx + 90, my - 45, cx, my - 18);
    fillStroke(ctx, col, 10);
  }
  // mouth
  const mx = cx, mY = cy + 215;
  switch (mouth) {
    case 'O': ctx.beginPath(); ctx.ellipse(mx, mY + 10, 48, 62, 0, 0, 7); fillStroke(ctx, '#5a1f1a', 12);
      ctx.beginPath(); ctx.ellipse(mx, mY + 40, 26, 18, 0, 0, 7); ctx.fillStyle = '#d0605a'; ctx.fill(); break;
    case 'smirk': curve(ctx, [mx - 60, mY + 10], [mx + 20, mY + 30], [mx + 80, mY - 20], 14); break;
    case 'wavy': ctx.beginPath(); ctx.moveTo(mx - 70, mY);
      for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(mx - 70 + (i - 0.5) * 35, mY + (i % 2 ? -18 : 18), mx - 70 + i * 35, mY);
      ctx.lineWidth = 14; ctx.strokeStyle = OUT; ctx.stroke(); break;
    case 'grit': rr(ctx, mx - 80, mY - 25, 160, 60, 20); fillStroke(ctx, '#fffaf2', 12);
      for (const k of [-40, 0, 40]) line(ctx, [[mx + k, mY - 25], [mx + k, mY + 35]], 8);
      line(ctx, [[mx - 80, mY + 5], [mx + 80, mY + 5]], 8); break;
    case 'grin': ctx.beginPath(); ctx.moveTo(mx - 110, mY - 20); ctx.quadraticCurveTo(mx, mY + 140, mx + 110, mY - 20); ctx.closePath();
      fillStroke(ctx, '#5a1f1a', 12);
      ctx.save(); ctx.clip(); ctx.fillStyle = '#fffaf2'; ctx.fillRect(mx - 120, mY - 25, 240, 36); ctx.restore();
      ctx.beginPath(); ctx.moveTo(mx - 110, mY - 20); ctx.quadraticCurveTo(mx, mY + 140, mx + 110, mY - 20); ctx.closePath();
      ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.stroke(); break;
    case 'smile': curve(ctx, [mx - 75, mY - 5], [mx, mY + 60], [mx + 75, mY - 5], 14); break;
    case 'frown': curve(ctx, [mx - 65, mY + 25], [mx, mY - 25], [mx + 65, mY + 25], 14); break;
    default: line(ctx, [[mx - 50, mY + 5], [mx + 50, mY + 5]], 14);
  }
  if (expr === 'sweat' || expr === 'worried') { sweat(ctx, cx + 300, cy - 150, 1.2); if (expr === 'sweat') sweat(ctx, cx - 290, cy - 90, 0.9); }
  if (['shocked', 'grin', 'happy', 'smug'].includes(expr)) {
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#e0584a';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 210, cy + 120, 55, 30, 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}

function drawHat(ctx, o, cx, cy, R) {
  if (o.hat === 'pagdi') {
    ctx.beginPath(); ctx.ellipse(cx, cy - R + 60, R * 0.98, 150, 0, Math.PI, 0); ctx.lineTo(cx + R * 0.98, cy - R + 110);
    ctx.quadraticCurveTo(cx, cy - R + 190, cx - R * 0.98, cy - R + 110); ctx.closePath();
    fillStroke(ctx, o.hatCol, 14);
    for (let i = 0; i < 3; i++) curve(ctx, [cx - R * 0.9, cy - R + 20 + i * 40], [cx, cy - R + 110 + i * 40], [cx + R * 0.9, cy - R + 20 + i * 40], 9);
  } else if (o.hat === 'cap') {
    ctx.beginPath(); ctx.ellipse(cx, cy - R + 70, R * 0.95, 120, 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, o.hatCol, 14);
    rr(ctx, cx - R * 0.95, cy - R + 50, R * 1.9, 70, 20); fillStroke(ctx, o.band, 12);
    ctx.beginPath(); ctx.ellipse(cx + 40, cy - R + 130, 230, 40, 0.05, 0, Math.PI); fillStroke(ctx, '#1d1410', 12);
    ctx.beginPath(); ctx.arc(cx, cy - R + 20, 26, 0, 7); fillStroke(ctx, '#f2c24b', 8);
  } else if (o.hat === 'helmet') {
    ctx.beginPath(); ctx.arc(cx, cy - 40, R + 22, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); fillStroke(ctx, o.hatCol, 14);
    if (o.goggles) {
      rr(ctx, cx - 250, cy - 250, 500, 50, 20); fillStroke(ctx, '#3a2a1c', 10);
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 120, cy - 225, 62, 0, 7); fillStroke(ctx, '#9fd0e0', 12); }
    }
  }
}

// ---------- props ----------
function drawProp(ctx, prop, pose) {
  const hand = (POSES[pose] || POSES.down)[1];
  const [hx, hy] = [hand[2], hand[3]];
  if (prop === 'lantern') {
    line(ctx, [[hx, hy], [hx, hy + 70]], 8);
    rr(ctx, hx - 55, hy + 70, 110, 140, 18); fillStroke(ctx, '#ffcf5a', 12);
    const g = ctx.createRadialGradient(hx, hy + 140, 5, hx, hy + 140, 90); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = g; ctx.fillRect(hx - 90, hy + 50, 180, 180);
    rr(ctx, hx - 65, hy + 60, 130, 22, 8); fillStroke(ctx, '#4a3424', 8);
  } else if (prop === 'bamboo') {
    line(ctx, [[hx - 40, hy + 560], [hx + 60, hy - 760]], 56, OUT);
    line(ctx, [[hx - 40, hy + 560], [hx + 60, hy - 760]], 40, '#cfae63');
    for (let k = -3; k <= 2; k++) { const t = 0.5 + k * 0.15; const x = hx - 40 + 100 * t, y = hy + 560 - 1320 * t; line(ctx, [[x - 26, y], [x + 26, y]], 8); }
  } else if (prop === 'coin') {
    ctx.beginPath(); ctx.arc(hx, hy - 60, 48, 0, 7); fillStroke(ctx, '#f2c24b', 10);
    ctx.font = 'bold 50px sans-serif'; ctx.fillStyle = '#9a6b14'; ctx.textAlign = 'center'; ctx.fillText('₹', hx, hy - 42);
  } else if (prop === 'rifle') {
    line(ctx, [[hx - 30, hy + 400], [hx + 40, hy - 620]], 34, OUT);
    line(ctx, [[hx - 30, hy + 400], [hx + 40, hy - 620]], 20, '#6b4a2e');
  } else if (prop === 'rope') {
    const l = (POSES[pose] || POSES.down)[0];
    line(ctx, [[l[2], l[3]], [hx, hy], [-200, hy - 60]], 16, '#c9a86a');
  }
}

export function drawCharacter({ type = 'worker', expr = 'neutral', pose = 'down', prop = null, headOnly = false } = {}) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const ctx = c.getContext('2d');
  const o = OUTFITS[type] || OUTFITS.worker;
  if (!headOnly) {
    // ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(600, 1690, 260, 40, 0, 0, 7); ctx.fill();
    drawLegs(ctx, o);
    const [la, ra] = POSES[pose] || POSES.down;
    const behind = pose === 'hands_head' || pose === 'carry' || pose === 'raise';
    if (behind) { arm(ctx, o, ...la); arm(ctx, o, ...ra); }
    drawTorso(ctx, o);
    if (prop === 'bamboo' || prop === 'rifle') drawProp(ctx, prop, pose);
    if (!behind) { arm(ctx, o, ...la); arm(ctx, o, ...ra); }
  }
  drawHead(ctx, o, expr);
  if (!headOnly && prop && prop !== 'bamboo' && prop !== 'rifle') drawProp(ctx, prop, pose);
  if (pose === 'thumbs') { // thumb up on right hand
    const h = POSES.thumbs[1]; rr(ctx, h[2] - 14, h[3] - 95, 30, 70, 14); fillStroke(ctx, SKIN, 10);
  }
  if (pose === 'point_up') { const h = POSES.point_up[1]; rr(ctx, h[2] - 14, h[3] - 110, 28, 80, 14); fillStroke(ctx, SKIN, 10); }
  return c;
}
