// Code-rendered visuals for "Louvre ki 7 minute wali chori". One entry per script shot ID.
// Rendered by .claude/skills/hinglish-animated-shorts/engine/render_shots.mjs
// Worlds (metres, characters ~1.8 tall):
//   court  : glass pyramid at origin, palace wings at z=-95 and x=+-95, camera usually at +z
//   quay   : south facade front face at z=0, Apollo balcony at (0, 6.4, 1.1), road z 2..16, river beyond z=20
//   gallery: Apollo Gallery hall along -z (z 3 .. -59), x +-4.75, vitrines at z=-20 / -26
import * as K from '/heist.js';

const sun = (E, preset = 'sunrise', fog = 0.0022) => { E.light(preset); E.scene.fog.density = fog; };
const court = (E, o = {}) => { sun(E, 'sunrise', 0.0028); return K.louvreCourt(E, o); };
const quay = (E, o = {}) => { sun(E, 'sunrise', 0.0022);
  const fill = new E.THREE.DirectionalLight('#ffe6c4', 1.9); fill.position.set(-30, 25, 70); E.scene.add(fill);
  E.scene.add(new E.THREE.HemisphereLight('#cfe0ff', '#6a5a48', 0.9)); E.renderer.toneMappingExposure = 1.2;
  return K.seineQuay(E, o); };
const TRUCK = { pos: [3, 0, 6.2], rotY: Math.PI / 2, angle: 0.62, len: 9.8 };
const truck = (E, o = {}) => K.liftTruck(E, { ...TRUCK, ...o });
// keep characters standing on the lift platform
function ride(E, tr, chars, offs = [[-0.3, 0.25], [0.3, -0.25]]) {
  const v = new E.THREE.Vector3();
  E.updaters.push(() => { tr.userData.platform.getWorldPosition(v); chars.forEach((c, i) => c.position.set(v.x + offs[i][0], v.y + 0.05, v.z + offs[i][1])); });
}
function closeup(E, o, { dist = 2.6, drift = 0.25, side = 0, up = 0, dof = 8, fov = 38 } = {}) {
  const h = o.h || 1.8, [x, y, z] = o.pos; E.char({ ...o, bob: 0.015 });
  const hy = y + h * 0.69;
  return { dof, cam: { from: [x + side, hy + 0.12 + up, z + dist], to: [x + side * 0.6, hy + 0.14 + up, z + dist - drift], look: [x, hy + 0.06 + up, z], fov } };
}
const T = (s) => (ctx, t) => K.title(ctx, s.text, { y: s.y ?? 560, size: s.size ?? 150, t, col: s.col, sub: s.sub });
const R = (s) => (ctx, t) => K.royal(ctx, s.text, { y: s.y ?? 520, size: s.size ?? 120, t, sub: s.sub, kicker: s.kicker, col: s.col });
// thieves on the quay
const thief = (E, pos, o = {}) => E.char({ type: 'thief', expr: 'sly', pose: 'down', h: 1.8, pos, ...o });

export const shots = {
  // ================= HOOK =================
  S01: (E) => { K.jewelRoom(E, { pedestal: false }); const w = K.stopwatch(E, { pos: [0, 1.4, 0], s: 0.9, mins: 7 });
    E.updaters.push((t, s) => { w.userData.setTime(s * 9 + 400); w.rotation.y = -0.35 + Math.sin(s * 0.7) * 0.12; });
    return { aperture: 1.6, cam: { from: [0.6, 1.7, 4.6], to: [0.2, 1.55, 3.7], look: [0, 1.45, 0], fov: 38 },
      overlay: T({ text: '7 MINUTE', y: 1450, size: 170 }) }; },
  S02: (E) => { court(E, { crowdN: 50 });
    return { cams: [{ until: 0.5, from: [60, 70, 140], to: [40, 52, 115], look: [0, 6, 0], fov: 42 }, { from: [-6, 2.2, 62], to: [-3, 3.5, 52], look: [0, 10, 0], fov: 45 }] }; },
  S03: (E) => { K.jewelRoom(E, { col: '#ffcf70', ped: 0.95 });
    const n = K.necklace(E, { pos: [-0.05, 1.32, -0.05], s: 1.25, rot: [-0.35, 0, 0] }), ti = K.tiara(E, { pos: [0.28, 1.04, 0.12], s: 1.1 }), cr = K.crown(E, { pos: [-0.3, 1.12, 0.22], s: 1.1 });
    E.updaters.push((t) => { const k = Math.max(0.001, 1 - Math.max(0, t - 0.7) * 3.3); [n, ti, cr].forEach(o => o.scale.setScalar(k)); cr.rotation.y = t * 1.4; });
    return { aperture: 1.6, cam: { from: [0.2, 1.55, 2.4], to: [0.05, 1.4, 1.8], look: [0, 1.18, 0], fov: 40 },
      overlay: T({ text: '₹900 CRORE', y: 1480, size: 150, sub: 'SHAHI GEHNE GAYAB' }) }; },
  S04: (E) => { K.jewelStage(E, { col: '#ff6a4a' }); K.evidence(E, { pos: [0, 0.02, 0], tags: false });
    const l = new E.THREE.SpotLight('#ffffff', 14, 8, 0.45, 0.7, 1.2); l.position.set(0, 4, 1); l.target.position.set(0, 0, 0); E.scene.add(l); E.scene.add(l.target);
    return { aperture: 1.2, cams: [{ until: 0.5, from: [-2.4, 1.0, 2.4], to: [-2.0, 0.9, 2.0], look: [-0.6, 0.1, 0.1], fov: 40 }, { from: [2.4, 1.8, 2.8], to: [2.0, 1.5, 2.4], look: [0.2, 0.05, 0.1], fov: 40 }] }; },
  S05: (E) => { quay(E, { skyline: false }); truck(E);
    const c = closeup(E, { type: 'thief', expr: 'sweat', pose: 'down', h: 1.8, pos: [-2, 0.25, 3], swap: [{ t: 0.5, expr: 'shocked' }] }, { dist: 2.6, side: 0.3 });
    c.overlay = (ctx, t) => { if (t > 0.45) K.title(ctx, 'GALTIYAAN', { y: 1450, size: 140, t: (t - 0.45) * 2, col: 'red' }); }; return c; },

  // ================= SETUP =================
  S06: (E) => { quay(E, { trees: true });
    return { cams: [{ until: 0.55, from: [-60, 22, 120], to: [-70, 24, 135], look: [-220, 70, 520], fov: 34 }, { from: [30, 8, 60], to: [10, 9, 56], look: [0, 10, 0], fov: 42 }],
      overlay: T({ text: '19.10.2025', y: 520, size: 140, sub: 'PARIS' }) }; },
  S07: (E) => { court(E, { crowdN: 60 });
    return { cam: { from: [30, 14, 60], to: [42, 18, 74], look: [0, 8, 0], fov: 40 }, overlay: R({ text: 'LOUVRE', y: 470, size: 170, kicker: 'PARIS', sub: '19 October 2025' }) }; },
  S08: (E) => { court(E, { crowdN: 0 });
    E.crowd(40, { center: [0, 0, 62], spread: [40, 20], types: ['tourist', 'tourist2', 'woman', 'tourist', 'villager'], h: 1.75, expr: ['happy', 'neutral', 'grin'], move: [0, 0, -18], pose: ['down', 'hold'] });
    return { cams: [{ until: 0.5, from: [8, 1.7, 78], to: [6, 1.8, 72], look: [0, 4, 30], fov: 46 }, { from: [-20, 6, 40], to: [-14, 5, 36], look: [0, 6, 0], fov: 40 }],
      overlay: T({ text: '9:00 AM', y: 520, size: 150 }) }; },
  S09: (E) => { court(E, { crowdN: 70 });
    for (let i = 0; i < 4; i++) E.char({ type: i % 2 ? 'tourist2' : 'tourist', expr: i % 2 ? 'grin' : 'happy', pose: i === 1 ? 'point_up' : 'hold', h: 1.75, pos: [-2.5 + i * 1.7, 0, 46 + (i % 2) * 0.8] });
    return { cams: [{ until: 0.5, from: [-4, 1.6, 52], to: [3, 1.7, 52], look: [0, 1.6, 44], fov: 44 }, { from: [12, 3, 58], to: [6, 2.5, 55], look: [0, 6, 20], fov: 46 }] }; },
  S10: (E) => { quay(E);
    return { cams: [{ until: 0.5, from: [-40, 12, 70], to: [-20, 10, 64], look: [0, 6, 0], fov: 42 }, { from: [20, 2.5, 30], to: [10, 2.8, 26], look: [0, 4, 4], fov: 46 }] }; },
  S11: (E) => { quay(E); const tr = truck(E, { angle: 0, lift: 0 });
    // real drive: cruise along the road (heading +x), left turn of radius R into the kerb, brake, settle.
    const [ex, , ez] = TRUCK.pos, R = 7, L = 1.5, ARC = Math.PI * R / 2, S = L + ARC;
    const V = 6.5, DEC = 5, BR = V * V / (2 * DEC), TC = (S - BR) / V, TB = V / DEC;   // cruise then brake
    const at = (d) => { if (d < L) return [ex - R - L + d, ez + R, 0];                // straight, heading +x
      const a = (d - L) / R; return [ex - R + R * Math.sin(a), ez + R * Math.cos(a), a]; };   // arc, centre (ex-R, ez)
    E.updaters.push((t, sec) => {
      let d, v, acc = 0;
      if (sec < TC) { d = sec * V; v = V; } else if (sec < TC + TB) { const u = sec - TC; d = V * TC + V * u - DEC * u * u / 2; v = V - DEC * u; acc = -DEC; } else { d = S; v = 0; }
      const [x, z, a] = at(Math.min(d, S)); tr.position.set(x, 0, z); tr.rotation.y = a;
      const inArc = d > L ? Math.min(1, (d - L) / 1.5) * Math.min(1, (S - d) / 2.5) : 0;
      const after = sec - TC - TB;   // nose dives while braking, then rocks back and settles
      const pitch = acc ? -0.014 * Math.min(1, (sec - TC) * 4) : (after > 0 ? -0.014 * Math.exp(-after * 3.5) * Math.cos(after * 11) : 0);
      tr.userData.drive(d, 0.55 * inArc, pitch, 0.012 * inArc * (v / V) ** 2);
    });
    return { cam: { from: [13, 1.6, 16.8], to: [11.5, 1.9, 16], look: [-5, 1.4, 12.8], lookTo: [2.2, 1.6, 6.5], fov: 50 } }; },
  S12: (E) => { quay(E, { skyline: false }); const tr = truck(E);
    const tilt = tr.userData.tilt;
    E.updaters.push((t) => { tilt.rotation.z = TRUCK.angle * E.ease.inout(Math.min(1, t * 1.4)); tr.userData.platform.rotation.z = -tilt.rotation.z; });
    return { cams: [{ until: 0.5, from: [-9, 1.6, 17], to: [-8, 1.8, 16], look: [3, 3, 6], fov: 44 }, { from: [9, 0.8, 14], to: [8.5, 1.0, 13.5], look: [2, 4, 4], fov: 48 }] }; },
  S13: (E) => { quay(E, { skyline: false }); truck(E);
    for (let i = 0; i < 4; i++) thief(E, [-4.2 + i * 1.4, 0.25, 3.4 + (i % 2) * 0.5], { expr: i % 2 ? 'smug' : 'sly', pose: i === 1 ? 'hold' : 'down', prop: i === 2 ? 'grinder' : null });
    return { cams: [{ until: 0.5, from: [-2, 1.2, 10], to: [-2, 1.3, 9], look: [-2, 1.1, 3.6], fov: 44, punch: true }, { from: [-8, 0.5, 6], to: [-7, 0.6, 5.5], look: [-2, 1.4, 3.6], fov: 46 }],
      keep: 0, overlay: T({ text: '4', y: 520, size: 260, sub: 'PEELI JACKET • HELMET' }) }; },
  S14: (E) => { quay(E, { skyline: false }); truck(E);
    const c = closeup(E, { type: 'thief', expr: 'sly', pose: 'hold', h: 1.8, pos: [-2, 0.25, 3.2] }, { dist: 1.9, side: -0.3 });
    return { ...c, cams: [{ until: 0.5, ...c.cam, from: [-1.6, 1.0, 4.4], to: [-1.7, 1.15, 4.3], look: [-2, 1.05, 3.2] }, { ...c.cam }] }; },
  S15: (E) => { quay(E, { skyline: false }); truck(E);
    thief(E, [-1.5, 0.25, 3.2], { pose: 'work', prop: 'grinder', expr: 'neutral' }); thief(E, [-3, 0.25, 3.6], { pose: 'carry', expr: 'happy' });
    E.char({ type: 'tourist', expr: 'happy', pose: 'down', h: 1.75, pos: [-8, 0.25, 2.2], move: [[-9, 0.25, 2.2], [-4, 0.25, 2.2]], walk: true });
    return { cams: [{ until: 0.5, from: [-6, 1.6, 9], to: [-5, 1.7, 8.4], look: [-2.5, 1.2, 3], fov: 44 }, { from: [1, 1.3, 6], to: [0.6, 1.4, 5.6], look: [-2.5, 1.2, 3], fov: 42 }] }; },
  S16: (E) => { quay(E, { skyline: false }); truck(E);
    const cs = []; for (let i = 0; i < 6; i++) cs.push(K.cone(E, -3 + i * 1.6, 4.6 + (i % 2) * 0.6));
    E.updaters.push((t) => cs.forEach((c, i) => { const u = Math.min(1, Math.max(0, (t - i * 0.1) * 6)); c.scale.setScalar(Math.max(0.001, E.ease.out(u))); }));
    thief(E, [-3.6, 0.25, 3.8], { pose: 'present', expr: 'smug' });
    return { cams: [{ until: 0.5, from: [-6, 0.35, 7], to: [-3, 0.4, 7], look: [0, 0.4, 5], fov: 48 }, { from: [4, 4, 12], to: [3, 3.6, 11], look: [0, 0.4, 5], fov: 44 }], keep: 0 }; },
  S17: (E) => { quay(E, { skyline: false }); truck(E); for (let i = 0; i < 6; i++) K.cone(E, -3 + i * 1.6, 4.6 + (i % 2) * 0.6);
    thief(E, [-2.2, 0.25, 3.2], { expr: 'wink', pose: 'thumbs' });
    E.char({ type: 'tourist2', expr: 'neutral', pose: 'down', h: 1.7, pos: [-6, 0.25, 2.2], swap: [{ t: 0.45, pose: 'shrug', expr: 'bored' }] });
    return { cams: [{ until: 0.5, from: [-4.5, 1.5, 5.4], to: [-4.3, 1.5, 5.1], look: [-6, 1.3, 2.2], fov: 40 }, { from: [-1.8, 1.4, 5.2], to: [-1.9, 1.45, 4.9], look: [-2.2, 1.3, 3.2], fov: 40 }] }; },
  S18: (E) => { quay(E, { skyline: false }); const tr = truck(E); const a = thief(E, [0, 0, 0], { pose: 'hold', prop: 'grinder', expr: 'sly' }), b = thief(E, [0, 0, 0], { pose: 'down', prop: 'sack', expr: 'smug' }); ride(E, tr, [a, b]);
    E.updaters.push((t) => tr.userData.setLift(E.ease.inout(Math.min(1, t * 1.05))));
    return { cams: [{ until: 0.5, from: [-1.5, 0.5, 12], to: [-1.4, 0.7, 11.6], look: [3, 2.5, 8], lookTo: [3, 4.5, 5], fov: 52 }, { from: [-6, 5, 12], to: [-5, 6.5, 11], look: [3, 5.5, 3], fov: 44 }], keep: 0,
      overlay: T({ text: '9:30 AM', y: 520, size: 150 }) }; },
  S19: (E) => { quay(E, { skyline: false }); const tr = truck(E); const a = thief(E, [0, 0, 0], { pose: 'hold', prop: 'grinder' }), b = thief(E, [0, 0, 0], { pose: 'down', expr: 'smug' }); ride(E, tr, [a, b]);
    E.updaters.push((t) => tr.userData.setLift(0.55 + 0.45 * E.ease.out(t)));
    return { cams: [{ until: 0.5, from: [-4, 3, 14], to: [-3, 4, 13], look: [3, 5.6, 3], fov: 44 }, { from: [-1, 8.0, 7.5], to: [-0.6, 7.9, 7.0], look: [3, 7.2, 1.8], fov: 42 }] }; },
  S20: (E) => { quay(E, { skyline: false }); const tr = truck(E, { lift: 1 }); const a = thief(E, [0, 0, 0], { pose: 'point_up', prop: null, expr: 'grin' }), b = thief(E, [0, 0, 0], { pose: 'hold', prop: 'grinder' }); ride(E, tr, [a, b]);
    return { cam: { from: [0.2, 7.9, 6.4], to: [0.8, 7.8, 5.6], look: [3, 7.4, 1.6], fov: 42 },
      overlay: R({ text: 'APOLLO GALLERY', y: 1460, size: 92, sub: 'Napoleon ke gehne yahin the' }) }; },
  S21: (E) => { quay(E, { skyline: false }); truck(E, { lift: 1 });
    const br = new E.THREE.Mesh(new E.THREE.BoxGeometry(0.3, 0.3, 0.5), K.mats(E).black); br.position.set(-5, 9.6, 0.25); E.scene.add(br);
    return { cams: [{ until: 0.5, from: [-14, 6, 16], to: [-11, 6.5, 14], look: [-5, 8.5, 0.2], fov: 40 }, { from: [-5.2, 8.6, 4.0], to: [-5.1, 8.8, 3.2], look: [-5, 9.6, 0.2], fov: 42 }] }; },
  S22: (E) => { quay(E, { skyline: false }); truck(E, { lift: 1 });
    return { cam: { from: [-1.2, 7.9, 7.2], to: [-0.6, 7.6, 6.2], look: [0.5, 6.9, 1], fov: 44 }, grade: ['#2a3a4a', 0.25],
      overlay: (ctx, t) => { K.cctvHUD(ctx, t, { cam: 'CAM 00  —  APOLLO BALCONY', y0: 360, h: 640 }); K.royal(ctx, 'NO CCTV', { y: 1460, size: 140, t, col: 'red', sub: 'Balcony pe ek bhi camera nahi' }); } }; },
  S23: (E) => { quay(E, { skyline: false }); const tr = truck(E, { lift: 1 }); const a = thief(E, [0, 0, 0], { pose: 'work', prop: 'grinder', expr: 'angry' }), b = thief(E, [0, 0, 0], { pose: 'hold', expr: 'sweat' }); ride(E, tr, [a, b], [[-0.25, -0.35], [0.45, 0.2]]);
    K.sparks(E, new E.THREE.Vector3(2.9, 7.4, 1.0), { dir: [-0.4, 0.4, 1] });
    return { cams: [{ until: 0.5, from: [0.2, 8.2, 6.4], to: [0.5, 8.1, 5.9], look: [3, 7.3, 1.4], fov: 40 }, { from: [6.4, 6.6, 6.2], to: [6.1, 6.8, 5.8], look: [3, 7.3, 1.4], fov: 42 }] }; },
  // ================= INSIDE =================
  S24: (E) => { K.apolloGallery(E);
    const win = new E.THREE.Mesh(new E.THREE.PlaneGeometry(1.8, 3.4), new E.THREE.MeshBasicMaterial({ color: '#c8b896' })); win.position.set(-4.65, 2.3, -14); win.rotation.y = Math.PI / 2; E.scene.add(win);
    K.shatter(E, new E.THREE.Vector3(-4.5, 2.4, -14), 0.05, { n: 50, s: 2 });
    E.char({ type: 'thief', expr: 'sly', pose: 'hold', prop: 'grinder', h: 1.8, pos: [-4.3, 0, -14], move: [[-4.6, 0, -14], [-2.6, 0, -15]], walk: true });
    E.char({ type: 'thief', expr: 'smug', pose: 'down', prop: 'sack', h: 1.8, pos: [-4.3, 0, -13], move: [[-4.6, 0, -12.6], [-2.8, 0, -13.4]], walk: true });
    return { aperture: 0.8, cams: [{ until: 0.5, from: [1.5, 1.5, -10], to: [1.2, 1.6, -10.6], look: [-4, 2, -14], fov: 46 }, { from: [-0.5, 0.5, -17], to: [-0.6, 0.6, -16.4], look: [-3.5, 1.5, -13.5], fov: 46 }] }; },
  S25: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20] }); K.vitrine(E, { pos: [1.5, 0, -26] });
    const p1 = K.displayPad(E, { pos: [-1.5, 1.1, -20.05] }); K.necklace(E, { pos: [0, 0.12, 0.012], s: 0.95, rot: [0, 0, 0], parent: p1 });
    const b2 = K.bust(E, { pos: [1.5, 1.1, -26.05], s: 1.1 }); K.tiara(E, { pos: [0, 0.5, 0.0], s: 0.85, parent: b2 });
    for (const z of [-34, -42, -50]) { K.vitrine(E, { pos: [0, 0, z], w: 1.2 }); const pp = K.displayPad(E, { pos: [0, 1.1, z], w: 0.7, h: 0.5 }); K.necklace(E, { pos: [0, 0.1, 0.01], s: 0.6, rot: [0, 0, 0], stone: z === -42 ? 'sapphire' : 'emerald', parent: pp }); }
    return { aperture: 0.6, cam: { from: [0, 1.7, -2], to: [0, 1.6, -9], look: [0, 2.2, -40], fov: 52 } }; },
  S26: (E) => { K.apolloGallery(E); const v = K.vitrine(E, { pos: [-1.5, 0, -20] }); v.userData.glass.visible = true;
    const pad = K.displayPad(E, { pos: [-1.5, 1.1, -20.05] }); K.necklace(E, { pos: [0, 0.12, 0.012], s: 0.95, rot: [0, 0, 0], parent: pad });
    E.char({ type: 'thief', expr: 'angry', pose: 'work', prop: 'grinder', h: 1.8, pos: [-2.75, 0, -19.55], swap: [{ t: 0.72, pose: 'present', prop: null }] });
    const cut = new E.THREE.Vector3(-2.3, 1.45, -19.6);
    K.sparks(E, cut, { dir: [0.35, 0.5, 0.9], on: (t) => t > 0.08 && t < 0.66 });
    E.updaters.push((t) => { v.userData.glass.visible = t < 0.68; }); K.shatter(E, new E.THREE.Vector3(-1.5, 1.5, -19.6), 0.68, { n: 70 });
    return { aperture: 1.0, cam: { from: [0.6, 1.8, -16.4], to: [0.3, 1.7, -16.8], look: [-2.0, 1.3, -19.6], fov: 44 } }; },
  S27: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20] }); K.necklace(E, { pos: [-1.5, 1.14, -20], s: 1.5 }); K.vitrine(E, { pos: [1.5, 0, -26] });
    return { aperture: 1.1, cam: { from: [0.8, 1.7, -16.6], to: [-0.6, 1.55, -18.4], look: [-1.5, 1.15, -20], fov: 42 }, overlay: T({ text: 'CASE #1', y: 1460, size: 130 }) }; },
  S28: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 });
    const pad = K.displayPad(E, { pos: [-1.5, 1.1, -20.05] }); const n = K.necklace(E, { pos: [0, 0.23, 0.012], s: 0.88, rot: [0, 0, 0], parent: pad });   // centred on the velvet (necklace centre sits 0.26*s below its origin)
    E.updaters.push((t) => { const u = Math.max(0, (t - 0.65) / 0.35); n.position.z = 0.012 + u * 0.55; n.position.y = 0.23 + u * 0.08; });
    E.char({ type: 'thief', expr: 'grin', pose: 'present', h: 1.8, pos: [-2.6, 0, -19.4] });
    return { aperture: 1.6, cam: { from: [-1.5, 1.62, -17.5], to: [-1.5, 1.56, -17.85], look: [-1.5, 1.34, -20.0], fov: 36 },
      overlay: R({ text: 'NAPOLEON', y: 450, size: 130, kicker: 'EMPEROR', sub: 'ka apni biwi Marie-Louise ko tohfa' }) }; },
  S29: (E) => { K.jewelStage(E, { col: '#7affb0' }); const n = K.necklace(E, { pos: [0, 1.55, 0], s: 2.2, rot: [0, 0, 0] }); E.updaters.push((t, s) => { n.rotation.y = -0.5 + t * 1.0; });
    return { aperture: 1.6, cams: [{ until: 0.5, from: [0, 1.2, 1.5], to: [0.15, 1.15, 1.3], look: [0, 1.05, 0], fov: 40 }, { from: [0.8, 1.6, 2.2], to: [0.5, 1.5, 2.0], look: [0, 1.2, 0], fov: 40 }],
      overlay: T({ text: 'EMERALD + DIAMOND', y: 1480, size: 90, col: 'gold' }) }; },
  S30: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [1.5, 0, -26] }); K.tiara(E, { pos: [1.5, 1.12, -26], s: 1.7 }); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 });
    E.char({ type: 'thief', expr: 'sly', pose: 'work', prop: 'grinder', h: 1.8, pos: [1.4, 0, -24.9] }); K.sparks(E, new E.THREE.Vector3(1.7, 1.5, -25.5), { dir: [-0.5, 0.6, 0.4] });
    return { aperture: 1.0, cam: { from: [-0.2, 1.8, -23.2], to: [0.5, 1.6, -24.3], look: [1.5, 1.3, -26], fov: 42 }, overlay: T({ text: 'CASE #2', y: 1460, size: 130 }) }; },
  S31: (E) => { K.apolloGallery(E); const v = K.vitrine(E, { pos: [1.5, 0, -26] }); v.userData.glass.visible = true;
    const b = K.bust(E, { pos: [1.5, 1.1, -26.1], s: 1.1 }); const ti = K.tiara(E, { pos: [0, 0.5, 0.0], s: 0.85, parent: b });
    const pad = K.displayPad(E, { pos: [1.95, 1.1, -25.95], w: 0.5, h: 0.42, rotY: -0.25 }); K.earring(E, { pos: [-0.08, 0.06, 0.012], s: 1.5, parent: pad }); K.earring(E, { pos: [0.08, 0.06, 0.012], s: 1.5, parent: pad });
    const p2 = K.displayPad(E, { pos: [1.05, 1.1, -25.95], w: 0.5, h: 0.42, rotY: 0.25 }); K.necklace(E, { pos: [0, 0.1, 0.012], s: 0.55, rot: [0, 0, 0], stone: 'sapphire', parent: p2 });
    E.char({ type: 'thief', expr: 'sly', pose: 'work', prop: 'grinder', h: 1.8, pos: [0.4, 0, -25.6], yaw: Math.PI / 2 + 0.3 });
    E.updaters.push((t) => { v.userData.glass.visible = t < 0.4; });
    return { aperture: 1.5, cam: { from: [2.2, 1.75, -24.4], to: [1.9, 1.65, -24.75], look: [1.5, 1.55, -26.05], fov: 36 },
      overlay: R({ text: 'SAPPHIRE TAAJ', y: 1470, size: 104, kicker: 'CASE II', sub: 'Rani Hortense & Marie-Amélie' }) }; },
  S32: (E) => { K.jewelStage(E, { col: '#8aa8ff' }); const n = K.necklace(E, { pos: [-0.25, 1.5, 0], s: 1.8, stone: 'sapphire', rot: [0, 0, 0] });
    const ear = K.necklace(E, { pos: [0.75, 1.3, 0.2], s: 0.45, stone: 'sapphire', rot: [0, 0, 0] }); E.updaters.push((t, s) => { n.rotation.y = 0.3 - t * 0.6; ear.rotation.y = s; });
    return { aperture: 1.5, cams: [{ until: 0.5, from: [-0.2, 1.2, 1.7], to: [-0.2, 1.15, 1.5], look: [-0.2, 1.1, 0], fov: 40 }, { from: [0.9, 1.25, 0.9], to: [0.85, 1.2, 0.8], look: [0.75, 1.15, 0.2], fov: 40 }] }; },
  S33: (E) => { K.jewelRoom(E, { col: '#ff8a4a', pedestal: false }); const w = K.stopwatch(E, { pos: [0, 1.4, 0], s: 0.9, mins: 4 }); E.updaters.push((t, s) => { w.userData.setTime(232 + t * 8); w.rotation.y = 0.3; });
    return { aperture: 1.6, cam: { from: [1.6, 2.0, 4.2], to: [1.2, 1.8, 3.6], look: [0, 1.4, 0], fov: 38 },
      overlay: (ctx, t) => { K.title(ctx, '4 MIN', { y: 1460, size: 200, t, col: 'red' }); if (t > 0.55) K.title(ctx, 'AB BHAAGO', { y: 470, size: 120, t: (t - 0.55) * 2.5 }); } }; },
  // ================= ESCAPE =================
  S34: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 }); K.vitrine(E, { pos: [1.5, 0, -26], broken: 1 });
    E.char({ type: 'thief', expr: 'scream', pose: 'run', prop: 'sack', h: 1.8, pos: [0, 0, -24], move: [[0.5, 0, -25], [-3.5, 0, -15]], run: true });
    E.char({ type: 'thief', expr: 'sweat', pose: 'run', h: 1.8, pos: [0, 0, -22], move: [[-0.8, 0, -23], [-4, 0, -13.6]], run: true });
    return { aperture: 0.8, cams: [{ until: 0.5, from: [-2.5, 1.4, -11], to: [-2.6, 1.4, -11.5], look: [-1, 1.2, -20], fov: 46 }, { from: [2.2, 0.4, -18], to: [1.8, 0.5, -17], look: [-2.5, 1.2, -16], fov: 50 }] }; },
  S35: (E) => { quay(E, { skyline: false }); const tr = truck(E); const a = thief(E, [0, 0, 0], { pose: 'hold', prop: 'sack', expr: 'scream' }), b = thief(E, [0, 0, 0], { pose: 'hands_head', expr: 'sweat' }); ride(E, tr, [a, b]);
    E.updaters.push((t) => tr.userData.setLift(1 - E.ease.inout(t)));
    return { cams: [{ until: 0.5, from: [-4, 8, 12], to: [-3.5, 6.5, 11.5], look: [3, 6.2, 2.5], lookTo: [3, 4, 4.5], fov: 44 }, { from: [10, 1.4, 15], to: [9, 1.5, 14], look: [1, 2.5, 4], fov: 46 }] }; },
  S36: (E) => { quay(E, { skyline: false }); truck(E);
    const sc = [K.scooter(E, { pos: [0, 0, 11.2], rotY: 0 }), K.scooter(E, { pos: [0, 0, 13.0], rotY: 0, col: '#2a2a40' })];
    const riders = sc.map((s, i) => E.char({ type: 'thief', expr: i ? 'scream' : 'grin', pose: 'hold', h: 1.5, pos: [0, 0, 0], shadow: false }));
    E.updaters.push((t) => sc.forEach((s, i) => { const x = -8 + E.ease.inout(t) * 30 - i * 2.6; s.position.x = x; riders[i].position.set(x - 0.2, 0.55, s.position.z); }));
    return { blur: 0.4, cam: { from: [-9, 1.3, 19], to: [21, 1.3, 19], look: [-9, 0.9, 12], lookTo: [21, 0.9, 12], fov: 46 } }; },
  S37: (E) => { quay(E, { skyline: false }); truck(E);
    E.char({ type: 'thief', expr: 'scream', pose: 'run', prop: 'sack', h: 1.8, pos: [-4, 0.02, 13], move: [[-4, 0.02, 13], [5, 0.02, 13.5]], run: true, linear: true });
    return { cams: [{ from: [-2, 0.7, 18.5], to: [3, 0.8, 18.5], look: [-3, 1, 13], lookTo: [5, 1, 13.5], fov: 44 }] }; },
  S38: (E) => { quay(E, { skyline: false, trees: true });
    // The runner carries the crown in the sack. It works loose, slips out mid-stride and falls with real physics:
    // projectile + tumble, bounces (restitution), sheds a few stones, then rocks onto its side and settles.
    const S = 1.1, CR = 0.11 * S, G = 0.02, REL = 2.15;        // crown scale, rim radius, ground y, release second
    const c = K.crown(E, { pos: [0, 1.4, 12.7], s: S, dented: 0.5 });
    const run = E.char({ type: 'thief', expr: 'scream', pose: 'run', prop: 'sack', h: 1.8, pos: [-3.5, 0.02, 12.6], move: [[-3.5, 0.02, 12.6], [6.5, 0.02, 12.6]], run: true, linear: true });
    const gems = [0, 1, 2, 3, 4].map(i => K.looseGem(E, { r: i % 2 ? 0.011 : 0.014, kind: i === 2 ? 'emerald' : 'diamond' })); gems.forEach(g => g.visible = false);
    const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const low = (th) => CR * Math.abs(Math.sin(th)) + 0.032 * S * Math.abs(Math.cos(th));   // origin height above ground when tipped by th
    const hp = new E.THREE.Vector3(); let off = null;
    // crown sits in the sack's mouth (the sack hangs from the runner's hand), jiggling with each stride, then works loose
    const hold = (sec, tf) => { run.userData.hand.getWorldPosition(hp); const o = [hp.x - run.position.x, hp.y, hp.z - run.position.z];
      if (sec <= REL || !off) off = o; const slip = Math.max(0, Math.min(1, (sec - 1.3) / (REL - 1.3)));
      const rx = tf === undefined ? run.position.x : -3.5 + 10 * tf;
      return { x: rx + off[0] + 0.02, y: off[1] + 0.02 + slip * 0.07 + 0.02 * Math.sin(sec * 18), z: run.position.z + off[2] + 0.05, th: -0.15 - slip * 0.55 + 0.1 * Math.sin(sec * 9.4) }; };
    let rel = null;
    E.updaters.push((t, sec) => {
      const D = sec / Math.max(t, 1e-4);
      if (sec < REL) { const h = hold(sec); c.position.set(h.x, h.y, h.z); c.rotation.set(0.1, 0, h.th); gems.forEach(g => g.visible = false); return; }
      if (!rel) { const h = hold(REL, REL / D);   // release: the runner's speed carries it forward, the stride kicks it up a little
        rel = { p: [h.x, h.y, h.z], v: [2.5, 1.2, 0.35], th: h.th, w: -7.5, yaw: 0, wy: 2.6 }; }
      // integrate from release to now at a fixed step (deterministic for any frame order)
      let [x, y, z] = rel.p, [vx, vy, vz] = rel.v, th = rel.th, w = rel.w, yaw = rel.yaw, wy = rel.wy, hits = 0, settle = false, hitT = -1, hitP = null;
      const dt = 1 / 480, n = Math.floor((sec - REL) / dt);
      for (let k = 0; k < n; k++) {
        if (!settle) { vy -= 9.81 * dt; x += vx * dt; y += vy * dt; z += vz * dt; th += w * dt; yaw += wy * dt;
          const fl = G + low(th);
          if (y < fl) { y = fl; if (vy < 0) { hits++; if (hits === 1) { hitT = REL + k * dt; hitP = [x, G, z]; }
            vy = -vy * (hits === 1 ? 0.34 : 0.22); vx *= 0.62; vz *= 0.5; w = w * 0.45 - vx * 2; wy *= 0.6;
            if (hits >= 2 && Math.abs(vy) < 0.6) settle = true; } } }
        else { // on the ground: slide with friction, tip over onto its side with a damped rock, spin dies out
          const fr = 3.2 * dt; vx = Math.sign(vx) * Math.max(0, Math.abs(vx) - fr); vz = Math.sign(vz) * Math.max(0, Math.abs(vz) - fr);
          x += vx * dt; z += vz * dt; const a = -110 * (th - (-1.32)) - 7 * w; w += a * dt; th += w * dt; wy *= 1 - 3 * dt; yaw += wy * dt; y = G + low(th); }
      }
      c.position.set(x, y, z); c.rotation.set(0.1, yaw, th);
      // stones knocked loose on the first impact
      gems.forEach((g, i) => { if (hitT < 0) { g.visible = false; return; } g.visible = true; const s = sec - hitT;
        const v0 = [0.6 + rnd(i) * 1.6, 0.9 + rnd(i + 9) * 1.3, (rnd(i + 3) - 0.5) * 1.8]; let gx = hitP[0], gy = G + 0.05, gz = hitP[2], gvx = v0[0], gvy = v0[1], gvz = v0[2];
        for (let k = 0; k < Math.floor(s / dt); k++) { gvy -= 9.81 * dt; gx += gvx * dt; gy += gvy * dt; gz += gvz * dt;
          if (gy < G + 0.008) { gy = G + 0.008; gvy = Math.abs(gvy) * 0.3; gvx *= 0.7; gvz *= 0.7; if (gvy < 0.15) gvy = 0; } }
        g.position.set(gx, gy, gz); g.rotation.set(s * 9 * (1 + rnd(i)), s * 6, 0); });
    });
    return { aperture: 1.1, cam: { from: [-1.8, 1.05, 17.3], to: [2.7, 0.45, 14.9], look: [-1.2, 0.95, 12.7], lookTo: [4.0, 0.15, 12.9], fov: 42 },
      overlay: (ctx, t) => { if (t > 0.8) K.royal(ctx, 'EUGÉNIE KA TAAJ', { y: 1460, size: 92, t: (t - 0.8) * 3, sub: 'Bhaagte hue gir gaya' }); } }; },
  S39: (E) => { quay(E, { skyline: false }); const tr = truck(E);
    E.char({ type: 'thief', expr: 'angry', pose: 'work', prop: 'torch', h: 1.8, pos: [1.1, 0.02, 11.6], yaw: 1.75 });
    const f = K.flames(E, 3, 0.1, 10.9, 1.25); f.scale.setScalar(0.001); E.updaters.push((t) => f.scale.setScalar(Math.max(0.001, Math.min(1, (t - 0.25) * 2.2))));
    return { aperture: 0.9, cam: { from: [-1.4, 1.6, 16.2], to: [-0.8, 1.5, 15.4], look: [2.2, 1.3, 11.2], fov: 46 }, overlay: (ctx, t) => { if (t > 0.5) K.royal(ctx, 'SABOOT JALAO', { y: 470, size: 100, t: (t - 0.5) * 2, col: 'red' }); } }; },
  S40: (E) => { quay(E, { skyline: false }); truck(E); K.flames(E, 3, 0.1, 10.9, 1.1); E.embers([3, 0.3, 10.9], 120, 3, '#ffb35a', 1.2);
    return { aperture: 1.1, cam: { from: [1.4, 0.7, 14.2], to: [1.9, 0.8, 13.4], look: [3, 0.8, 10.9], fov: 42 }, grade: ['#ff7a2a', 0.2] }; },
  S41: (E) => { quay(E, { skyline: false }); truck(E); K.flames(E, 3, 0.1, 10.9, 0.6);
    E.char({ type: 'museum', expr: 'angry', pose: 'present', h: 1.8, pos: [-6, 0.02, 13], move: [[-3.6, 0.02, 13], [-0.9, 0.02, 12.8]], run: true, swap: [{ t: 0.6, pose: 'present' }] });
    E.char({ type: 'thief', expr: 'shocked', pose: 'hands_head', h: 1.8, pos: [0.4, 0.02, 13.2], yaw: -1.2 });
    return { cam: { from: [-1.3, 2.4, 19.4], to: [-1.1, 2.3, 18.8], look: [-1.0, 1.0, 12.4], fov: 60 } }; },
  // ================= EVIDENCE =================
  S42: (E) => { quay(E, { skyline: false }); truck(E); for (let i = 0; i < 4; i++) K.cone(E, -3 + i * 1.6, 4.6 + (i % 2) * 0.6);
    K.evidence(E, { pos: [-1, 0.03, 13], tags: false, light: 25 });
    return { aperture: 1.2, cam: { from: [-1.2, 3.2, 15.8], to: [-1.1, 0.8, 14.6], look: [-1, 0, 13], fov: 44 } }; },
  S43: (E) => { quay(E, { skyline: false }); truck(E); K.evidence(E, { pos: [-1, 0.03, 13], tags: true, light: 25 });
    return { aperture: 1.4, cam: { from: [-0.7, 1.15, 15.9], to: [-0.9, 0.95, 15.2], look: [-1.0, 0.35, 12.4], fov: 50 }, overlay: (ctx, t) => { if (t > 0.4) K.royal(ctx, 'SABOOT', { y: 470, size: 120, t: (t - 0.4) * 2, sub: 'Helmet • Gloves • Jacket • Blowtorch' }); } }; },
  S44: (E) => { K.lab(E); K.evidence(E, { pos: [0, 1.08, 0.1], tags: true, light: 12 }); K.dnaHelix(E, { pos: [0, 2.55, -1.2], h: 2.4, r: 0.4 });
    return { aperture: 1.0, cam: { from: [0.3, 2.1, 3.6], to: [0.1, 2.25, 3.1], look: [0, 2.2, -0.8], fov: 46 },
      overlay: (ctx, t) => { if (t < 0.52) K.royal(ctx, 'DNA', { y: 1470, size: 170, t, col: 'ice', sub: 'Saboot pe chor ka DNA' });
        else { K.fingerprint(ctx, (t - 0.52) * 2.2, 540, 840, 190); K.scanUI(ctx, (t - 0.52) * 2.2, { label: 'POLICE RECORD MATCH' }); } } }; },
  S45: (E) => { K.lab(E); K.dnaHelix(E, { pos: [-1.2, 2.4, -1], h: 2.4 });
    return { aperture: 0.8, cams: [{ until: 0.5, from: [0, 2.6, 2.2], to: [0, 2.8, 1.6], look: [0, 3, -6], fov: 44 }, { from: [-2.6, 2.2, 1.4], to: [-2.2, 2.3, 1.1], look: [-1.2, 2.4, -1], fov: 44 }],
      overlay: (ctx, t) => { K.fingerprint(ctx, t, 540, 760, 200); K.scanUI(ctx, t, { label: 'POLICE RECORD MATCH' }); } }; },
  S46: (E) => { K.airport(E); K.airportDetail(E); K.policeCar(E, { pos: [-18, 0, -20] });
    E.char({ type: 'thief', expr: 'shocked', pose: 'hands_head', prop: null, h: 1.8, pos: [0, 0, 2], yaw: 0.2 });
    E.char({ type: 'police', expr: 'angry', pose: 'push', h: 1.85, pos: [0.75, 0, 1.6], flip: true });
    E.char({ type: 'police', expr: 'smug', pose: 'present', h: 1.85, pos: [-0.9, 0, 2.6], yaw: 0.9 });
    E.char({ type: 'tourist', pose: 'hold', h: 1.75, pos: [-6, 0, 6], move: [[-7, 0, 7], [-3, 0, 6]], walk: true });
    E.char({ type: 'tourist2', pose: 'down', h: 1.68, pos: [5, 0, 7], move: [[6, 0, 8], [3, 0, 6.5]], walk: true });
    return { cam: { from: [2.4, 1.9, 7.4], to: [1.6, 1.75, 6.2], look: [0, 1.3, 2], fov: 42 }, overlay: (ctx, t) => { if (t > 0.3) K.royal(ctx, 'CDG AIRPORT', { y: 470, size: 100, t: (t - 0.3) * 2, sub: 'Desh chhodne hi wala tha' }); } }; },
  S47: (E) => { K.airport(E);
    E.char({ type: 'thief', expr: 'sweat', pose: 'hold', prop: 'sack', h: 1.8, pos: [-6, 0, 4], move: [[-8, 0, 4], [-4, 0, 3]], walk: true });
    return { cams: [{ until: 0.5, from: [-6, 7, 17], to: [-6.5, 7.6, 16], look: [-14, 9, 8], fov: 44 }, { from: [0, 2, 12], to: [3, 2.5, 10], look: [12, 4, -48], fov: 40 }],
      overlay: (ctx, t) => { if (E.camIndex === 1) K.title(ctx, '✈  DESH CHHODNE WALA THA', { y: 1460, size: 74, t: (t - 0.5) * 2 }); } }; },
  S48: (E) => { K.jail(E);
    for (let i = 0; i < 4; i++) E.char({ type: 'thief', expr: ['angry', 'bored', 'sweat', 'worried'][i], pose: i % 2 ? 'hands_head' : 'down', h: 1.8, pos: [-2.1 + i * 1.4, 0, -0.6 + (i % 2) * 0.5] });
    return { cam: { from: [0.6, 1.7, 3.6], to: [0.4, 1.6, 3.2], look: [0, 1.2, -0.2], fov: 62 }, overlay: T({ text: '10 DIN', y: 520, size: 180, sub: 'CHAARON ANDAR' }) }; },
  // ================= TWIST =================
  S49: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 }); K.vitrine(E, { pos: [1.5, 0, -26], broken: 1 });
    return { aperture: 1.0, cam: { from: [0.8, 2.0, -15], to: [-0.2, 1.7, -17.4], look: [-1.5, 1.1, -20], fov: 44 }, grade: ['#3050a0', 0.25] }; },
  S50: (E) => { K.jewelRoom(E, { col: '#9fb8ff', pedestal: false }); const w = K.stopwatch(E, { pos: [0, 1.4, 0], s: 0.9, mins: 0 }); E.updaters.push((t, s) => { w.userData.setTime(s * 900); w.rotation.y = Math.sin(s) * 0.2; });
    return { aperture: 1.6, cam: { from: [0, 1.55, 3.4], to: [0, 1.6, 4.6], look: [0, 1.45, 0], fov: 40 },
      overlay: (ctx, t) => { K.title(ctx, t < 0.5 ? '2025' : '2026', { y: 1470, size: 200, t: (t % 0.5) * 2 }); K.royal(ctx, 'EK SAAL BAAD', { y: 460, size: 100, t, col: 'red' }); } }; },
  S51: (E) => { K.jail(E);
    const c = closeup(E, { type: 'thief', expr: 'bored', pose: 'down', h: 1.8, pos: [0, 0, 1.0], swap: [{ t: 0.55, expr: 'sly' }] }, { dist: 2.4, side: 0.4 });
    return c; },
  S52: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 }); K.displayPad(E, { pos: [-1.5, 1.1, -20.05] });
    return { aperture: 1.4, cam: { from: [-1.5, 1.66, -17.3], to: [-1.5, 1.6, -17.75], look: [-1.5, 1.34, -20], fov: 40 }, grade: ['#2040a0', 0.25],
      overlay: (ctx, t) => K.stamp(ctx, 'MISSING', Math.max(0, t - 0.45), { y: 860 }) }; },
  S53: (E) => { K.jewelRoom(E, { col: '#ffcf70', ped: 0.9 });
    // the empty plinth: only the outline in the velvet is left, loose stones scatter into the dark
    const pad = K.displayPad(E, { pos: [0, 0.98, -0.05], w: 0.8, h: 0.6 });
    const n = K.necklace(E, { pos: [0, 0.22, 0.012], s: 0.85, rot: [0, 0, 0], parent: pad });
    const stones = []; n.traverse(o => { if (o.isMesh && o.geometry.type !== 'TubeGeometry') stones.push([o, o.position.clone(), (stones.length * 2.399) % 6.28, 0.3 + ((stones.length * 0.618) % 1)]); });
    E.updaters.push((t) => { const u = Math.max(0, (t - 0.25) / 0.75); stones.forEach(([o, p0, a, sp]) => { o.position.set(p0.x + Math.cos(a) * u * u * 0.35 * sp, p0.y + Math.sin(a) * u * u * 0.35 * sp - u * u * 0.2, p0.z + u * 0.2 * sp); o.rotation.set(u * 6 * sp, u * 4, 0); }); });
    return { aperture: 1.4, cam: { from: [0, 1.5, 2.2], to: [0, 1.45, 1.6], look: [0, 1.22, 0], fov: 40 },
      overlay: (ctx, t) => { K.royal(ctx, '₹900 CRORE', { y: 470, size: 120, t, sub: 'Toot ke bik gaye... ya kahin chhupe hain?' }); if (t > 0.6) K.title(ctx, 'COMMENT KARO', { y: 1500, size: 90, t: (t - 0.6) * 2.5 }); } }; },
  S54: (E) => { K.jewelStage(E, { col: '#ffcf70' }); K.questionMark(E, { pos: [0, 1.2, 0], s: 1.1 });
    const w = K.stopwatch(E, { pos: [1.6, 1.4, -1.5], s: 0.6, mins: 7 }); E.updaters.push((t, s) => w.userData.setTime(s * 9));
    return { aperture: 1.0, cam: { from: [-0.4, 1.6, 3.2], to: [0.4, 1.6, 2.6], look: [0, 1.5, 0], fov: 44, punch: true },
      overlay: T({ text: 'COMMENT KARO 👇', y: 1480, size: 100 }) }; },
};

// Pacing: one continuous camera per shot (no in-shot hard cuts), so each picture stays up long enough to read.
// A shot can pick which of its framings to keep with `keep: index`; default is the last (the main framing).
for (const id of Object.keys(shots)) {
  const build = shots[id];
  shots[id] = (E) => {
    const spec = build(E);
    if (spec.cams) {
      const c = { ...spec.cams[spec.keep ?? spec.cams.length - 1] }; delete c.until;
      spec.cam = c; delete spec.cams;
    }
    return spec;
  };
}
