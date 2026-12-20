// Code-rendered visuals for "Taj Mahal ko chhupa diya gaya". One entry per script shot ID.
// Rendered by .claude/skills/hinglish-animated-shorts/engine/render_shots.mjs
// World: Taj at origin, front faces +z, plinth top at y=3.

const lantern = (E, x, y, z, i = 40) => { i *= 0.45; const l = new E.THREE.PointLight('#ffb54a', i, 18, 1.6); l.position.set(x, y, z); E.scene.add(l);
  E.updaters.push((t, s) => l.intensity = i * (0.85 + 0.15 * Math.sin(s * 9 + x))); return l; };

// close-up on one sprite: head in upper-middle of frame, world blurred behind
function closeup(E, o, { dist = 6.2, drift = 0.6, side = 0, dof = 8, up = 0 } = {}) {
  const h = o.h || 6, [x, y, z] = o.pos;
  E.char({ ...o, fg: true, bob: 0.015 });
  const hy = y + h * 0.69;
  return { dof, cam: { from: [x + side, hy - 0.2 + up, z + dist], to: [x + side * 0.6, hy - 0.1 + up, z + dist - drift], look: [x, hy - 0.9, z], fov: 40 } };
}

function birds(ctx, t, n = 7) {
  ctx.save(); ctx.strokeStyle = 'rgba(30,20,30,0.85)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = 1200 - ((t * 500 + i * 150) % 1400), y = 380 + Math.sin(i * 2.3) * 140, f = Math.sin(t * 25 + i) * 12;
    ctx.beginPath(); ctx.moveTo(x - 22, y - f); ctx.quadraticCurveTo(x - 8, y - 6, x, y); ctx.quadraticCurveTo(x + 8, y - 6, x + 22, y - f); ctx.stroke(); }
  ctx.restore();
}
function cockpitHud(ctx, t) {
  ctx.save(); ctx.strokeStyle = '#1e1c1a'; ctx.lineCap = 'round';
  ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-40, 160); ctx.quadraticCurveTo(540, -40, 1120, 160); ctx.stroke();
  ctx.lineWidth = 26; for (const [a, b] of [[[30, 160], [-40, 1300]], [[1050, 160], [1120, 1300]]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
  ctx.fillStyle = 'rgba(200,220,255,0.06)'; ctx.fillRect(0, 0, 1080, 1500);
  const g = ctx.createLinearGradient(0, 1500, 0, 1920); g.addColorStop(0, '#2a2622'); g.addColorStop(1, '#14110e'); ctx.fillStyle = g; ctx.fillRect(0, 1520, 1080, 400);
  ctx.fillStyle = '#3a342c'; ctx.fillRect(0, 1500, 1080, 30);
  for (let i = 0; i < 6; i++) { const x = 110 + i * 170, y = 1660; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fillStyle = '#0e0d0b'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#8a7a5a'; ctx.stroke();
    ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44); ctx.lineTo(x + Math.cos(a) * 54, y + Math.sin(a) * 54); ctx.stroke(); }
    const a = -1 + i * 0.7 + Math.sin(t * 9 + i) * 0.15; ctx.strokeStyle = '#ffb040'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); ctx.stroke(); }
  ctx.restore();
}
function barbed(ctx) {
  ctx.save(); ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 7;
  for (const y0 of [1450, 1580, 1710]) { ctx.beginPath(); for (let x = -20; x <= 1100; x += 40) ctx.lineTo(x, y0 + Math.sin(x * 0.01) * 18); ctx.stroke();
    for (let x = 20; x < 1100; x += 120) { ctx.beginPath(); ctx.moveTo(x - 16, y0 - 16); ctx.lineTo(x + 16, y0 + 16); ctx.moveTo(x + 16, y0 - 16); ctx.lineTo(x - 16, y0 + 16); ctx.stroke(); } }
  ctx.fillStyle = '#2a2018'; ctx.fillRect(140, 1380, 26, 560); ctx.fillRect(900, 1360, 26, 580); ctx.restore();
}

export const shots = {
  // ---- hook ----
  S01: (E) => { E.light('night'); E.garden(); E.taj({ scaffold: 1, glow: 0.12 });
    E.char({ type: 'worker', expr: 'shocked', pose: 'raise', h: 5, pos: [-5, 3, 37], wave: true });
    E.char({ type: 'worker', expr: 'worried', pose: 'down', prop: 'lantern', h: 4.6, pos: [5, 3, 39], flip: true });
    lantern(E, 5.5, 6, 40); lantern(E, -14, 4, 34, 30); lantern(E, 16, 4, 33, 30); E.embers([0, 3, 30], 120, 50, '#ffcf7a', 1.5);
    return { cam: { from: [0, 5.5, 78], to: [0, 8, 60], look: [0, 27, 0], lookTo: [0, 31, 0], fov: 52, punch: true } }; },
  S02: (E) => { E.light('night'); E.garden(); E.taj({ scaffold: 1, glow: 0.1 }); lantern(E, 1.6, 5.6, 42.5, 60);
    return closeup(E, { type: 'worker', expr: 'shocked', pose: 'hold', prop: 'lantern', h: 6, pos: [0, 3, 40], swap: [{ t: 0.5, expr: 'scream' }] }, { dist: 5.6 }); },
  S03: (E) => { E.light('dusk'); E.garden(); E.taj({ scaffold: 1 });
    E.char({ type: 'officer', expr: 'bored', pose: 'down', prop: 'rifle', h: 7, pos: [1.6, 0, 122], fg: true });
    return { dof: 4, cam: { from: [-3, 5, 133], to: [-1, 5.5, 129], look: [0, 16, 0], fov: 40 }, overlay: (ctx) => barbed(ctx) }; },
  S04: (E) => { E.light('golden'); E.garden(); E.taj();
    return { ...closeup(E, { type: 'general', expr: 'smug', pose: 'down', h: 6, pos: [3, 0, 120], swap: [{ t: 0.15, pose: 'salute' }], talk: [0.3, 1] }, { dist: 7.5, side: -1 }), grade: ['#ffb070', 0.25] }; },
  // ---- 1942 setup ----
  S05: (E) => { E.light('war'); E.ground('#8a7b55'); E.town({ cx: 0, cz: 60, n: 70, spread: 140 });
    const tj = E.taj(); tj.position.set(0, 0, -260); tj.scale.setScalar(1.4);
    const trucks = [E.truck(-2, 150, Math.PI), E.truck(2, 120, Math.PI), E.truck(-2, 95, Math.PI)];
    E.updaters.push((t) => trucks.forEach((tr, i) => tr.position.z = [150, 120, 95][i] - t * 18)); E.embers([0, 0, 60], 200, 120, '#e8c08a', 2);
    E.crowd(12, { center: [0, 0, 150], spread: [7, 30], types: ['villager', 'worker', 'woman'], h: 3, pose: ['down', 'hold'], prop: [null, 'bundle', null], expr: ['worried', 'neutral'], move: [0, 0, -10] });
    E.smoke(-40, -40, { h: 40, s: 1.5 }); E.smoke(50, -90, { h: 50, s: 2 });
    return { cam: { from: [-30, 30, 210], to: [10, 22, 200], look: [0, 10, 20], fov: 45 }, grade: ['#c47a4a', 0.3] }; },
  S06: (E) => { E.light('war'); E.ground('#5a4a3a'); E.clouds(16, 120, 600, '#ffb38a', 0.7);
    const planes = []; const V = [[0, 0], [-1, 1], [1, 1], [-2, 2], [2, 2], [-3, 3], [3, 3]];
    V.forEach(([a, r], i) => { const b = E.bomber(); b.rotation.y = Math.PI / 2 + 0.25; b.position.set(-r * 22, 100 + r * 4 + (i % 2) * 3, -60 + a * 20); planes.push([b, b.position.x, b.position.z]); });
    E.updaters.push((t) => planes.forEach(([b, x0, z0]) => { b.position.x = x0 - 50 + t * 110; b.position.z = z0 - t * 28; }));
    E.flak([0, 112, -55], 16, [160, 30, 70]);
    return { cam: { from: [-10, 20, 80], to: [6, 24, 66], look: [-10, 100, -60], lookTo: [10, 104, -60], fov: 55, shake: 0.5 }, grade: ['#c46a3a', 0.15] }; },
  S07: (E) => { E.light('war'); const sea = E.ground('#2f5f83'); sea.material.roughness = 0.2; sea.material.metalness = 0.3;
    const land = new E.THREE.Mesh(new E.THREE.BoxGeometry(2000, 2, 300), E.mat('#6b5a3a')); land.position.set(0, 0, -500); E.scene.add(land);
    E.clouds(12, 90, 600, '#ffc0a0', 0.6);
    const planes = []; for (let i = 0; i < 5; i++) { const b = E.bomber(); b.rotation.y = Math.PI; b.position.set((i - 2) * 30, 66 + (i % 2) * 5, 40 + Math.abs(i - 2) * 26); planes.push([b, b.position.z]); }
    E.updaters.push((t) => planes.forEach(([b, z0]) => b.position.z = z0 - t * 70));
    return { cam: { from: [-17, 72, 22], to: [-17, 72, -40], look: [0, 66, 42], lookTo: [0, 66, -26], fov: 46, shake: 0.3 }, grade: ['#ff9a5a', 0.12] }; },
  S07b: (E) => { E.light('night'); E.ground('#3a3328'); E.town({ cx: 0, cz: 0, n: 55, spread: 110 });
    for (let i = 0; i < 6; i++) E.fire(-30 + i * 12 + (i % 2) * 5, -10 + (i % 3) * 15, 1.6); E.embers([0, 0, 0], 400, 90, '#ff9a3a', 4);
    E.crowd(16, { center: [0, 0, 28], spread: [16, 16], types: ['villager', 'worker', 'woman', 'worker'], h: 3.2, pose: ['hands_head', 'raise', 'down', 'hold'], prop: [null, null, null, 'bundle'], expr: ['scream', 'shocked', 'scream', 'worried'], move: [0, 0, 22], run: true, scatter: 26 });
    const bs = [0, 1, 2].map(i => { const b = E.bomber(); b.position.set(-90 - i * 25, 48 + i * 6, -30 - i * 18); b.rotation.y = Math.PI / 2; return [b, -90 - i * 25]; });
    E.updaters.push((t) => bs.forEach(([b, x0]) => b.position.x = x0 + t * 150));
    E.bombs(bs[0][0], [0.05, 0.12, 0.2], { speed: 1.4 });
    E.explosion(-14, 0, -18, 0.25, 1.4); E.explosion(18, 0, -30, 0.5, 1.8); E.explosion(-4, 0, -45, 0.75, 2);
    E.smoke(-25, -5, { h: 40, s: 1.4 }); E.smoke(20, -20, { h: 45, s: 1.6 });
    return { cam: { from: [8, 8, 70], to: [4, 9, 58], look: [0, 6, 0], fov: 50, shake: 0.4 }, grade: ['#ff6a2a', 0.25] }; },
  S08: (E) => { E.room({ wall: '#7a6a55' }); E.interiorLight('#ffcf8a', 1); E.mapBoard([0, 7, -7.7]); E.desk(0, -2);
    E.char({ type: 'officer', expr: 'worried', pose: 'point_up', h: 6.2, pos: [3.5, 0, -4], flip: true });
    E.char({ type: 'general', expr: 'angry', pose: 'down', h: 6.4, pos: [-3.5, 0, -3], talk: true, swap: [{ t: 0.4, pose: 'point_up' }] });
    E.char({ type: 'officer', expr: 'sweat', pose: 'hold', h: 6, pos: [0.4, 0, 1.5] });
    return { cam: { from: [-6, 7, 14], to: [-2, 6.5, 11], look: [0, 6, -6], fov: 50 } }; },
  S08b: (E) => { E.room({ wall: '#3a4a70', floor: '#4a3428', night: true }); E.interiorLight('#8fa8ff', 1.0);
    const bed = new E.THREE.Mesh(new E.THREE.BoxGeometry(8, 1.6, 6), E.mat('#5b3a22')); bed.position.set(0, 0.8, -3); E.add(bed);
    const blanket = new E.THREE.Mesh(new E.THREE.BoxGeometry(7.6, 2.2, 3.6), E.mat('#7a2a2e')); blanket.position.set(0, 2.2, -1.6); E.add(blanket);
    E.char({ type: 'officer', expr: 'awake', pose: 'down', h: 5.4, pos: [0, 0.6, -3.2] });
    E.wallBoard('clock', 2.4, 2.4, (c, w, h) => { c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 8, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#3a2414'; c.stroke();
      c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + 60, h / 2); c.lineWidth = 14; c.stroke(); c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2, h / 2 - 90); c.lineWidth = 9; c.stroke();
      c.font = 'bold 30px serif'; c.fillStyle = '#3a2414'; c.textAlign = 'center'; c.fillText('12', w / 2, 46); c.fillText('3', w - 30, h / 2 + 10); c.fillText('6', w / 2, h - 22); c.fillText('9', 30, h / 2 + 10); }, [4.5, 8.5, -7.7]);
    return { cam: { from: [0, 4.6, 7.5], to: [0, 4.9, 5.2], look: [0, 4.4, -3], fov: 45 }, grade: ['#3050a0', 0.3] }; },
  // ---- the target ----
  S09: (E) => { E.light('noon'); E.garden(); E.taj({ glow: 0.25 });
    return { cam: { from: [0.1, 260, 40], to: [0.1, 170, 25], look: [0, 0, 0], fov: 40 } }; },
  S10: (E) => { E.light('noon'); E.garden(); E.taj({ glow: 0.25 }); E.clouds(6, 120, 300, '#ffffff', 0.6);
    return { cam: { from: [-30, 230, 140], to: [-10, 210, 110], look: [0, 20, 0], fov: 32, shake: 0.5 },
      overlay: (ctx, t, E2) => { const k = Math.max(0, 1 - t * 2.2); E2.crosshair(ctx, 540, 900, 150 + k * 260, 0.4 + 0.6 * (1 - k)); E2.windowFrame(ctx); } }; },
  S11: (E) => { E.room({ wall: '#8a7660' }); E.interiorLight('#ffd09a', 0.9); E.desk(0, 0); E.fan(); E.mapBoard([-4, 7.5, -7.7], 6, 4);
    E.char({ type: 'officer', expr: 'worried', pose: 'hold', h: 6, pos: [0, 0, -2.2], swap: [{ t: 0.3, expr: 'sweat', pose: 'hands_head' }] });
    return { cam: { from: [0, 7, 11], to: [0, 6.6, 8.5], look: [0, 5, -2], fov: 45 } }; },
  S11b: (E) => { E.light('golden'); E.garden(); E.taj();
    for (let i = 0; i < 7; i++) E.char({ type: i % 2 ? 'guard' : 'officer', expr: 'sweat', pose: 'push', prop: 'rope', h: 5.5, pos: [-9 + i * 3, 3, 40 + (i % 2) * 2], flip: true, bob: 0.02, walk: true, lean: 2.5 });
    return { cam: { from: [0, 5, 60], to: [0, 5.5, 54], look: [0, 16, 10], fov: 52 } }; },
  S12: (E) => { E.light('golden'); E.garden(); E.taj();
    return closeup(E, { type: 'officer', expr: 'sly', pose: 'hold', prop: 'bamboo', h: 6, pos: [-2, 0, 125], swap: [{ t: 0.45, expr: 'grin' }], talk: [0.5, 1] }, { dist: 6.8, side: 0.8 }); },
  // ---- the cover-up ----
  S13: (E) => { E.light('golden'); E.garden(); E.taj();
    E.crowd(12, { center: [-6.2, 0.4, 85], spread: [2.2, 60], types: ['worker', 'worker', 'villager'], h: 4, pose: 'carry', prop: 'bamboo', expr: ['happy', 'neutral', 'sweat'], move: [0, 0, -25] }); E.crowd(12, { center: [6.2, 0.4, 80], spread: [2.2, 60], types: ['worker', 'worker', 'villager'], h: 4, pose: 'carry', prop: 'bamboo', expr: ['happy', 'neutral', 'sweat'], move: [0, 0, -25] });
    E.embers([0, 1, 80], 300, 60, '#ffd590', 0.6);
    return { cam: { from: [0, 5.5, 118], to: [0, 6, 102], look: [0, 4, 70], fov: 48 } }; },
  S14: (E) => { E.light('golden'); E.garden(); E.taj({ scaffold: 0.7 });
    for (let i = 0; i < 12; i++) { const a = 1.2 + i * 0.13, y = 23 + (i % 6) * 3.4; E.char({ type: 'worker', expr: i % 3 ? 'sweat' : 'happy', pose: 'raise', h: 3.2, pos: [Math.cos(a) * 15.2, y, Math.sin(a) * 15.2], wave: true }); }
    return { cam: { from: [10, 8, 56], to: [8, 9, 50], look: [0, 30, 0], lookTo: [0, 42, 0], fov: 45 } }; },
  S14b: (E) => { E.light('golden'); E.garden(); E.taj({ scaffold: 1 });
    for (let i = 0; i < 22; i++) { const a = Math.PI * (0.15 + 0.7 * i / 22), y = 23 + (i * 7 % 26); E.char({ type: 'worker', expr: 'neutral', pose: 'raise', h: 1.8, pos: [Math.cos(a) * 15.5, y, Math.sin(a) * 15.5] }); }
    return { cam: { from: [20, 30, 70], to: [35, 34, 110], look: [0, 36, 0], fov: 40 } }; },
  S15: (E) => { E.light('noon'); E.garden(); E.taj({ scaffold: 1 });
    return { cam: { from: [0.1, 120, 8], to: [0.1, 210, 12], look: [0, 30, 0], fov: 40 } }; },
  S16: (E) => { E.light('noon'); E.ground('#6f9a4a'); E.clouds(14, 20, 260, '#ffffff', 0.9);
    const cockpit = new E.THREE.Mesh(new E.THREE.BoxGeometry(14, 3, 6), E.mat('#3b3f44')); cockpit.position.set(0, 96, 2); E.scene.add(cockpit);
    return { ...closeup(E, { type: 'pilot', expr: 'bored', pose: 'hold', h: 6, pos: [0, 96, 0], swap: [{ t: 0.5, expr: 'smug', pose: 'thumbs' }] }, { dist: 6.5 }), grade: ['#a0c8ff', 0.15], overlay: (ctx, t) => cockpitHud(ctx, t) }; },
  // ---- tension ----
  S17: (E) => { E.light('night'); E.garden(); E.taj({ scaffold: 1, glow: 0.1 }); lantern(E, -3.5, 6, 43, 50);
    E.char({ type: 'guard', expr: 'worried', pose: 'hold', prop: 'lantern', h: 5, pos: [-4, 3, 42], swap: [{ t: 0.4, pose: 'down' }] });
    return { cam: { from: [-6, 4, 52], to: [-5, 4.6, 49], look: [-1, 28, 0], fov: 55 } }; },
  S18: (E) => { E.light('night'); E.garden(); E.taj({ scaffold: 1 }); lantern(E, 1.5, 5.5, 43, 60);
    const bs = [0, 1, 2].map(i => { const b = E.bomber({ trail: false }); b.position.set(-60 + i * 16, 110 + i * 5, -90 - i * 8); b.rotation.y = Math.PI / 2;
      const nav = new E.THREE.Mesh(new E.THREE.SphereGeometry(0.5, 8, 6), new E.THREE.MeshBasicMaterial({ color: '#ff4a3a', fog: false })); nav.position.set(12.5, 0, 1.4); b.add(nav); E.updaters.push((t, s) => nav.visible = Math.sin(s * 9 + i) > 0); return [b, b.position.x]; });
    E.updaters.push((t) => bs.forEach(([b, x0]) => b.position.x = x0 + t * 40));
    const beams = []; for (let i = 0; i < 2; i++) { const g = new E.THREE.ConeGeometry(5, 160, 20, 1, true); g.translate(0, -80, 0); const m = new E.THREE.Mesh(g, new E.THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.1, side: E.THREE.DoubleSide, depthWrite: false })); m.position.set(-40 + i * 70, 150, -90); E.scene.add(m); beams.push(m); }
    E.updaters.push((t, s) => beams.forEach((b, i) => b.rotation.z = Math.sin(s * 1.2 + i * 2) * 0.45));
    const c = closeup(E, { type: 'guard', expr: 'sweat', pose: 'hold', prop: 'lantern', h: 6, pos: [0, 3, 40], swap: [{ t: 0.55, expr: 'shocked' }] }, { dist: 5.4 }); c.cam.shake = 0.25; return c; },
  // ---- payoff ----
  S19: (E) => { E.light('sunrise'); E.garden(); E.taj({ scaffold: 0.35, glow: 0.2 });
    E.crowd(14, { center: [0, 3, 36], spread: [30, 5], types: ['worker', 'villager', 'woman'], h: 4.2, pose: 'raise', expr: ['happy', 'grin'], wave: true });
    return { cam: { from: [0, 6, 90], to: [0, 8, 76], look: [0, 30, 0], fov: 50 }, overlay: (ctx, t, E2) => E2.flash(ctx, Math.max(0, 0.5 - t)) }; },
  S19b: (E) => { E.light('sunrise');
    const tex = E.canvasTex('inlay', 1600, 1600, (c, w, h) => { c.fillStyle = '#f6f1e8'; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 900; k++) { c.strokeStyle = `rgba(160,150,140,${Math.random() * 0.15})`; c.lineWidth = 2; c.beginPath(); const x = Math.random() * w, y = Math.random() * h; c.moveTo(x, y); c.bezierCurveTo(x + 40, y + 20, x + 80, y - 20, x + 140, y + 10); c.stroke(); }
      const flower = (cx, cy, s) => { for (let i = 0; i < 8; i++) { c.save(); c.translate(cx, cy); c.rotate(i * Math.PI / 4); c.fillStyle = i % 2 ? '#b2232a' : '#c9862a'; c.beginPath(); c.ellipse(0, -60 * s, 22 * s, 55 * s, 0, 0, 7); c.fill(); c.restore(); }
        c.fillStyle = '#2d5f3a'; for (const a of [0.8, 2.3]) { c.save(); c.translate(cx, cy); c.rotate(a); c.beginPath(); c.ellipse(0, 130 * s, 22 * s, 70 * s, 0, 0, 7); c.fill(); c.restore(); }
        c.fillStyle = '#e2b04a'; c.beginPath(); c.arc(cx, cy, 20 * s, 0, 7); c.fill(); };
      for (let y = 200; y < h; y += 400) for (let x = 200; x < w; x += 400) flower(x + (y / 400 % 2) * 200, y, 1.1);
      c.strokeStyle = '#2d2a28'; c.lineWidth = 16; c.strokeRect(40, 40, w - 80, h - 80); });
    const wall = new E.THREE.Mesh(new E.THREE.PlaneGeometry(20, 20), new E.THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })); wall.position.set(0, 10, 0); E.scene.add(wall);
    const l = new E.THREE.PointLight('#ffd9a0', 120, 30, 1.5); l.position.set(-6, 14, 6); E.scene.add(l);
    return { cam: { from: [-2, 11, 14], to: [1.5, 9.5, 12], look: [0, 10, 0], lookTo: [1.5, 9.5, 0], fov: 45 } }; },
  S20: (E) => { E.light('golden'); E.garden(); E.taj();
    return closeup(E, { type: 'mascot', expr: 'sly', pose: 'down', h: 6, pos: [0, 0, 130], swap: [{ t: 0.1, pose: 'point_up' }], talk: true }, { dist: 8, up: 0.3 }); },
  S21: (E) => { E.light('night'); E.garden(); E.taj({ glow: 0.05 });
    const beams = []; for (let i = 0; i < 4; i++) { const g = new E.THREE.ConeGeometry(6, 160, 24, 1, true); g.translate(0, -80, 0); const m = new E.THREE.Mesh(g, new E.THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.12, side: E.THREE.DoubleSide, depthWrite: false, fog: false })); m.position.set(-60 + i * 40, 160, -60); E.scene.add(m); beams.push(m); }
    E.updaters.push((t, s) => beams.forEach((b, i) => b.rotation.z = Math.sin(s * 0.9 + i * 1.7) * 0.5));
    const jets = []; for (let i = 0; i < 3; i++) { const b = E.bomber({ col: '#6a6f72', trail: true }); b.scale.setScalar(0.6); b.rotation.y = Math.PI / 2; b.position.set(-150 - i * 15, 110 + i * 6, -40 + i * 10); jets.push(b); }
    E.updaters.push((t) => jets.forEach((b, i) => b.position.x = -150 - i * 15 + t * 320));
    return { cam: { from: [0, 8, 140], to: [0, 9, 128], look: [0, 60, 0], fov: 50 }, grade: ['#3a5aa0', 0.25] }; },
  S21b: (E) => { E.light('night'); E.garden(); E.taj({ cloth: true }); lantern(E, -8, 6, 40, 40); lantern(E, 8, 6, 40, 40);
    for (let i = 0; i < 4; i++) E.char({ type: 'soldier', expr: i % 2 ? 'neutral' : 'bored', pose: 'down', prop: 'rifle', h: 4.6, pos: [-12 + i * 8, 3, 37 + (i % 2)] });
    return { cam: { from: [-20, 6, 80], to: [-8, 8, 66], look: [0, 30, 0], fov: 52 } }; },
  S22: (E) => { E.light('dusk'); E.garden(); E.taj({ glow: 0.2 });
    return closeup(E, { type: 'mascot', expr: 'wise', pose: 'present', h: 6, pos: [2, 0, 128], talk: true }, { dist: 6.6, side: 1 }); },
  S22b: (E) => { E.room({ wall: '#8a6a4a' }); E.interiorLight('#ffd09a', 1.1); E.desk(0, 0);
    const mini = E.taj(); mini.scale.setScalar(0.055); mini.position.set(0, 2.8, 0.6);
    const basket = new E.THREE.Mesh(new E.THREE.CylinderGeometry(1.6, 2.1, 3.4, 16, 6, true), new E.THREE.MeshStandardMaterial({ color: '#c9a35a', wireframe: true }));
    E.scene.add(basket); E.updaters.push((t) => basket.position.set(0, 2.8 + 1.7 + Math.max(0, 1 - t * 1.6) * 5, 0.6));
    E.char({ type: 'mascot', expr: 'happy', pose: 'present', h: 6.5, pos: [0, 0, -2.5], talk: [0, 0.6], swap: [{ t: 0.6, expr: 'wink', pose: 'thumbs' }] });
    return { cam: { from: [0, 6.5, 11], to: [0, 6, 9], look: [0, 4.5, -1], fov: 45 } }; },
  S23: (E) => { E.light('dusk'); E.garden(); E.taj({ scaffold: 0.6, glow: 0.1 });
    return { cam: { from: [-20, 12, 85], to: [-35, 18, 125], look: [0, 30, 0], fov: 45 }, overlay: (ctx, t) => birds(ctx, t) }; },
  S24: (E) => { E.light('night'); E.garden(); E.taj({ scaffold: 1, glow: 0.12 });
    E.char({ type: 'worker', expr: 'worried', pose: 'hold', prop: 'lantern', h: 4.6, pos: [5, 3, 39], flip: true }); lantern(E, 5.5, 6, 40); lantern(E, -14, 4, 34, 30);
    return { cam: { from: [0, 5, 84], to: [0, 5.5, 80], look: [0, 27, 0], fov: 52 } }; },
};
