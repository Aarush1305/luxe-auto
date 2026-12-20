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
function ride(E, tr, chars, offs = [[-0.35, 0.3], [0.35, -0.3]]) {
  const v = new E.THREE.Vector3();
  E.updaters.push(() => { tr.userData.platform.getWorldPosition(v); chars.forEach((c, i) => c.position.set(v.x + offs[i][0], v.y + 0.05, v.z + offs[i][1])); });
}
function closeup(E, o, { dist = 2.6, drift = 0.25, side = 0, up = 0, dof = 8, fov = 38 } = {}) {
  const h = o.h || 1.8, [x, y, z] = o.pos; E.char({ ...o, bob: 0.015 });
  const hy = y + h * 0.69;
  return { dof, cam: { from: [x + side, hy + 0.12 + up, z + dist], to: [x + side * 0.6, hy + 0.14 + up, z + dist - drift], look: [x, hy + 0.06 + up, z], fov } };
}
const T = (s) => (ctx, t) => K.title(ctx, s.text, { y: s.y ?? 560, size: s.size ?? 150, t, col: s.col, sub: s.sub });
// thieves on the quay
const thief = (E, pos, o = {}) => E.char({ type: 'thief', expr: 'sly', pose: 'down', h: 1.8, pos, ...o });

export const shots = {
  // ================= HOOK =================
  S01: (E) => { K.jewelStage(E); const w = K.stopwatch(E, { pos: [0, 1.4, 0], s: 0.9, mins: 7 });
    E.updaters.push((t, s) => { w.userData.setTime(s * 9 + 400); w.rotation.y = -0.35 + Math.sin(s * 0.7) * 0.12; });
    return { aperture: 1.2, cams: [{ until: 0.5, from: [0.3, 1.9, 4.6], to: [0.2, 1.75, 4.0], look: [0, 1.55, 0], fov: 38, punch: true }, { from: [-2.4, 0.9, 4.2], to: [-2.0, 1.0, 3.7], look: [0, 1.4, 0], fov: 36 }],
      overlay: T({ text: '7 MINUTE', y: 1450, size: 170 }) }; },
  S02: (E) => { court(E, { crowdN: 50 });
    return { cams: [{ until: 0.5, from: [60, 70, 140], to: [40, 52, 115], look: [0, 6, 0], fov: 42 }, { from: [-6, 2.2, 62], to: [-3, 3.5, 52], look: [0, 10, 0], fov: 45 }] }; },
  S03: (E) => { K.jewelStage(E, { col: '#ffcf70' });
    const n = K.necklace(E, { pos: [-0.55, 1.45, 0], s: 1.6, rot: [0, 0.3, 0] }), ti = K.tiara(E, { pos: [0.6, 1.2, 0.1], s: 1.6 }), cr = K.crown(E, { pos: [0, 0.95, 0.5], s: 1.4 });
    E.updaters.push((t) => { const k = Math.max(0.001, 1 - Math.max(0, t - 0.55) * 2.6); [n, ti, cr].forEach(o => o.scale.setScalar(k)); cr.rotation.y = t * 2; ti.rotation.y = -t; });
    return { aperture: 1.4, cams: [{ until: 0.5, from: [0, 1.5, 2.6], to: [0, 1.4, 2.2], look: [0, 1.2, 0], fov: 40 }, { from: [0.8, 1.3, 1.8], to: [0.5, 1.25, 1.6], look: [0, 1.15, 0], fov: 40 }],
      overlay: T({ text: '₹900 CRORE', y: 1480, size: 150, sub: 'SHAHI GEHNE GAYAB' }) }; },
  S04: (E) => { K.jewelStage(E, { col: '#ff6a4a' }); K.evidence(E, { pos: [0, 0.02, 0], tags: false });
    const l = new E.THREE.SpotLight('#ffffff', 14, 8, 0.45, 0.7, 1.2); l.position.set(0, 4, 1); l.target.position.set(0, 0, 0); E.scene.add(l); E.scene.add(l.target);
    return { aperture: 1.2, cams: [{ until: 0.5, from: [-2.4, 1.0, 2.4], to: [-2.0, 0.9, 2.0], look: [-0.6, 0.1, 0.1], fov: 40 }, { from: [2.4, 1.8, 2.8], to: [2.0, 1.5, 2.4], look: [0.2, 0.05, 0.1], fov: 40 }] }; },
  S05: (E) => { quay(E, { skyline: false }); truck(E);
    const c = closeup(E, { type: 'thief', expr: 'sweat', pose: 'down', h: 1.8, pos: [-2, 0.25, 3], swap: [{ t: 0.5, expr: 'shocked' }] }, { dist: 2.6, side: 0.3 });
    c.cam.shake = 0.03; c.overlay = (ctx, t) => { if (t > 0.45) K.title(ctx, 'GALTIYAAN', { y: 1450, size: 140, t: (t - 0.45) * 2, col: 'red' }); }; return c; },

  // ================= SETUP =================
  S06: (E) => { quay(E, { trees: true });
    return { cams: [{ until: 0.55, from: [-60, 22, 120], to: [-70, 24, 135], look: [-220, 70, 520], fov: 34 }, { from: [30, 8, 60], to: [10, 9, 56], look: [0, 10, 0], fov: 42 }],
      overlay: T({ text: '19.10.2025', y: 520, size: 140, sub: 'PARIS' }) }; },
  S07: (E) => { court(E, { crowdN: 60 });
    return { cams: [{ until: 0.5, from: [0, 0.6, 46], to: [0, 1.0, 40], look: [0, 12, 0], fov: 50 }, { from: [30, 14, 60], to: [42, 18, 74], look: [0, 8, 0], fov: 40 }],
      overlay: T({ text: 'LOUVRE', y: 480, size: 170 }) }; },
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
    const base = [...tr.position.toArray()]; E.updaters.push((t) => { const e = E.ease.out(Math.min(1, t * 1.3)); tr.position.set(base[0] - 30 * (1 - e), 0, base[2] + 3 * (1 - e)); tr.rotation.y = Math.PI / 2 - (1 - e) * 1.2; });
    return { cams: [{ until: 0.55, from: [-14, 1.2, 14], to: [-10, 1.4, 13], look: [0, 1.2, 6], fov: 44 }, { from: [10, 3, 16], to: [8, 3.2, 14], look: [2, 1.5, 6], fov: 44 }] }; },
  S12: (E) => { quay(E, { skyline: false }); const tr = truck(E);
    const tilt = tr.userData.tilt;
    E.updaters.push((t) => { tilt.rotation.z = TRUCK.angle * E.ease.inout(Math.min(1, t * 1.4)); tr.userData.platform.rotation.z = -tilt.rotation.z; });
    return { cams: [{ until: 0.5, from: [-9, 1.6, 17], to: [-8, 1.8, 16], look: [3, 3, 6], fov: 44 }, { from: [9, 0.8, 14], to: [8.5, 1.0, 13.5], look: [2, 4, 4], fov: 48 }] }; },
  S13: (E) => { quay(E, { skyline: false }); truck(E);
    for (let i = 0; i < 4; i++) thief(E, [-4.2 + i * 1.4, 0.25, 3.4 + (i % 2) * 0.5], { expr: i % 2 ? 'smug' : 'sly', pose: i === 1 ? 'hold' : 'down', prop: i === 2 ? 'grinder' : null });
    return { cams: [{ until: 0.5, from: [-2, 1.2, 10], to: [-2, 1.3, 9], look: [-2, 1.1, 3.6], fov: 44, punch: true }, { from: [-8, 0.5, 6], to: [-7, 0.6, 5.5], look: [-2, 1.4, 3.6], fov: 46 }],
      overlay: T({ text: '4', y: 520, size: 260 }) }; },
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
    return { cams: [{ until: 0.5, from: [-6, 0.35, 7], to: [-3, 0.4, 7], look: [0, 0.4, 5], fov: 48 }, { from: [4, 4, 12], to: [3, 3.6, 11], look: [0, 0.4, 5], fov: 44 }] }; },
  S17: (E) => { quay(E, { skyline: false }); truck(E); for (let i = 0; i < 6; i++) K.cone(E, -3 + i * 1.6, 4.6 + (i % 2) * 0.6);
    thief(E, [-2.2, 0.25, 3.2], { expr: 'wink', pose: 'thumbs' });
    E.char({ type: 'tourist2', expr: 'neutral', pose: 'down', h: 1.7, pos: [-6, 0.25, 2.2], swap: [{ t: 0.45, pose: 'shrug', expr: 'bored' }] });
    return { cams: [{ until: 0.5, from: [-4.5, 1.5, 5.4], to: [-4.3, 1.5, 5.1], look: [-6, 1.3, 2.2], fov: 40 }, { from: [-1.8, 1.4, 5.2], to: [-1.9, 1.45, 4.9], look: [-2.2, 1.3, 3.2], fov: 40 }] }; },
  S18: (E) => { quay(E, { skyline: false }); const tr = truck(E); const a = thief(E, [0, 0, 0], { pose: 'hold', prop: 'grinder', expr: 'sly' }), b = thief(E, [0, 0, 0], { pose: 'down', prop: 'sack', expr: 'smug' }); ride(E, tr, [a, b]);
    E.updaters.push((t) => tr.userData.setLift(E.ease.inout(Math.min(1, t * 1.05))));
    return { cams: [{ until: 0.5, from: [-1.5, 0.5, 12], to: [-1.4, 0.7, 11.6], look: [3, 2.5, 8], lookTo: [3, 4.5, 5], fov: 52 }, { from: [-6, 5, 12], to: [-5, 6.5, 11], look: [3, 5.5, 3], fov: 44 }],
      overlay: T({ text: '9:30 AM', y: 520, size: 150 }) }; },
  S19: (E) => { quay(E, { skyline: false }); const tr = truck(E); const a = thief(E, [0, 0, 0], { pose: 'hold', prop: 'grinder' }), b = thief(E, [0, 0, 0], { pose: 'down', expr: 'smug' }); ride(E, tr, [a, b]);
    E.updaters.push((t) => tr.userData.setLift(0.55 + 0.45 * E.ease.out(t)));
    return { cams: [{ until: 0.5, from: [-4, 3, 14], to: [-3, 4, 13], look: [3, 5.6, 3], fov: 44 }, { from: [-1, 8.0, 7.5], to: [-0.6, 7.9, 7.0], look: [3, 7.2, 1.8], fov: 42 }] }; },
  S20: (E) => { quay(E, { skyline: false }); const tr = truck(E, { lift: 1 }); const a = thief(E, [0, 0, 0], { pose: 'point_up', prop: null, expr: 'grin' }), b = thief(E, [0, 0, 0], { pose: 'hold', prop: 'grinder' }); ride(E, tr, [a, b]);
    return { cams: [{ until: 0.5, from: [9, 8.5, 9], to: [8, 8.2, 8], look: [3, 7, 1.6], fov: 42 }, { from: [0.6, 7.6, 5.2], to: [1.0, 7.5, 4.7], look: [3, 7.3, 1.6], fov: 40 }],
      overlay: T({ text: 'APOLLO GALLERY', y: 1460, size: 110 }) }; },
  S21: (E) => { quay(E, { skyline: false }); truck(E, { lift: 1 });
    const br = new E.THREE.Mesh(new E.THREE.BoxGeometry(0.3, 0.3, 0.5), K.mats(E).black); br.position.set(-5, 9.6, 0.25); E.scene.add(br);
    return { cams: [{ until: 0.5, from: [-14, 6, 16], to: [-11, 6.5, 14], look: [-5, 8.5, 0.2], fov: 40 }, { from: [-5.2, 8.6, 4.0], to: [-5.1, 8.8, 3.2], look: [-5, 9.6, 0.2], fov: 42 }] }; },
  S22: (E) => { quay(E, { skyline: false }); truck(E, { lift: 1 });
    return { cams: [{ until: 0.5, from: [0, 7.6, 6], to: [0, 7.4, 5.2], look: [0, 7, 1], fov: 42 }, { from: [8, 3, 12], to: [7, 3.5, 11], look: [0, 6.5, 1], fov: 42 }],
      overlay: (ctx, t) => { K.noCam(ctx, t * 3, 540, 720); K.title(ctx, 'NO CCTV', { y: 1450, size: 170, t, col: 'red' }); } }; },
  S23: (E) => { quay(E, { skyline: false }); const tr = truck(E, { lift: 1 }); const a = thief(E, [0, 0, 0], { pose: 'work', prop: 'grinder', expr: 'angry' }), b = thief(E, [0, 0, 0], { pose: 'hold', expr: 'sweat' }); ride(E, tr, [a, b], [[-0.25, -0.35], [0.45, 0.2]]);
    K.sparks(E, new E.THREE.Vector3(2.9, 7.4, 1.0), { dir: [-0.4, 0.4, 1] });
    return { cams: [{ until: 0.5, from: [0.2, 8.2, 6.4], to: [0.5, 8.1, 5.9], look: [3, 7.3, 1.4], fov: 40, shake: 0.03 }, { from: [6.4, 6.6, 6.2], to: [6.1, 6.8, 5.8], look: [3, 7.3, 1.4], fov: 42, shake: 0.04 }] }; },
  // ================= INSIDE =================
  S24: (E) => { K.apolloGallery(E);
    const win = new E.THREE.Mesh(new E.THREE.PlaneGeometry(1.8, 3.4), new E.THREE.MeshBasicMaterial({ color: '#c8b896' })); win.position.set(-4.65, 2.3, -14); win.rotation.y = Math.PI / 2; E.scene.add(win);
    K.shatter(E, new E.THREE.Vector3(-4.5, 2.4, -14), 0.05, { n: 50, s: 2 });
    E.char({ type: 'thief', expr: 'sly', pose: 'hold', prop: 'grinder', h: 1.8, pos: [-4.3, 0, -14], move: [[-4.6, 0, -14], [-2.6, 0, -15]], walk: true });
    E.char({ type: 'thief', expr: 'smug', pose: 'down', prop: 'sack', h: 1.8, pos: [-4.3, 0, -13], move: [[-4.6, 0, -12.6], [-2.8, 0, -13.4]], walk: true });
    return { aperture: 0.8, cams: [{ until: 0.5, from: [1.5, 1.5, -10], to: [1.2, 1.6, -10.6], look: [-4, 2, -14], fov: 46 }, { from: [-0.5, 0.5, -17], to: [-0.6, 0.6, -16.4], look: [-3.5, 1.5, -13.5], fov: 46 }] }; },
  S25: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20] }); K.vitrine(E, { pos: [1.5, 0, -26] }); for (const z of [-34, -42, -50]) K.vitrine(E, { pos: [0, 0, z], w: 1.2 });
    return { aperture: 0.5, cams: [{ until: 0.5, from: [0, 1.6, 2], to: [0, 1.8, -6], look: [0, 3, -40], fov: 52 }, { from: [0, 1.2, -8], to: [0, 1.3, -10], look: [0, 9.5, -22], lookTo: [0, 9.5, -30], fov: 55 }] }; },
  S26: (E) => { K.apolloGallery(E); const v = K.vitrine(E, { pos: [-1.5, 0, -20] }); K.necklace(E, { pos: [-1.5, 1.14, -20], s: 1.5 }); v.userData.glass.visible = true;
    E.char({ type: 'thief', expr: 'angry', pose: 'work', prop: 'grinder', h: 1.8, pos: [-1.6, 0, -18.9] });
    K.sparks(E, new E.THREE.Vector3(-1.2, 1.5, -19.5), { dir: [0.6, 0.6, 0.4], on: (t) => t < 0.7 });
    E.updaters.push((t) => { v.userData.glass.visible = t < 0.7; }); K.shatter(E, new E.THREE.Vector3(-1.5, 1.4, -20), 0.7, { n: 70 });
    return { aperture: 0.9, cams: [{ until: 0.5, from: [0.6, 1.5, -17.6], to: [0.4, 1.5, -17.9], look: [-1.4, 1.4, -19.6], fov: 42, shake: 0.03 }, { from: [-2.8, 1.25, -21.4], to: [-2.6, 1.3, -21.2], look: [-1.4, 1.35, -19.8], fov: 42, shake: 0.04 }] }; },
  S27: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20] }); K.necklace(E, { pos: [-1.5, 1.14, -20], s: 1.5 }); K.vitrine(E, { pos: [1.5, 0, -26] });
    return { aperture: 1.1, cam: { from: [0.8, 1.7, -16.6], to: [-0.6, 1.55, -18.4], look: [-1.5, 1.15, -20], fov: 42 }, overlay: T({ text: 'CASE #1', y: 1460, size: 130 }) }; },
  S28: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 }); const n = K.necklace(E, { pos: [-1.5, 1.4, -20], s: 1.2, rot: [0, 0, 0] });
    E.updaters.push((t, s) => { n.rotation.y = Math.sin(s * 0.8) * 0.4; });
    E.char({ type: 'thief', expr: 'grin', pose: 'hold', h: 1.8, pos: [-1.3, 0, -18.7] });
    return { aperture: 1.3, cams: [{ until: 0.5, from: [-0.2, 1.75, -18.4], to: [-0.5, 1.7, -18.6], look: [-1.5, 1.4, -20], fov: 38 }, { from: [-3.0, 1.75, -18.6], to: [-2.7, 1.7, -18.8], look: [-1.5, 1.4, -20], fov: 38 }],
      overlay: T({ text: 'NAPOLEON', y: 470, size: 150, sub: '→ MARIE-LOUISE' }) }; },
  S29: (E) => { K.jewelStage(E, { col: '#7affb0' }); const n = K.necklace(E, { pos: [0, 1.55, 0], s: 2.2, rot: [0, 0, 0] }); E.updaters.push((t, s) => { n.rotation.y = -0.5 + t * 1.0; });
    return { aperture: 1.6, cams: [{ until: 0.5, from: [0, 1.2, 1.5], to: [0.15, 1.15, 1.3], look: [0, 1.05, 0], fov: 40 }, { from: [0.8, 1.6, 2.2], to: [0.5, 1.5, 2.0], look: [0, 1.2, 0], fov: 40 }],
      overlay: T({ text: 'EMERALD + DIAMOND', y: 1480, size: 90, col: 'gold' }) }; },
  S30: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [1.5, 0, -26] }); K.tiara(E, { pos: [1.5, 1.12, -26], s: 1.7 }); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 });
    E.char({ type: 'thief', expr: 'sly', pose: 'work', prop: 'grinder', h: 1.8, pos: [1.4, 0, -24.9] }); K.sparks(E, new E.THREE.Vector3(1.7, 1.5, -25.5), { dir: [-0.5, 0.6, 0.4] });
    return { aperture: 1.0, cam: { from: [-0.2, 1.8, -23.2], to: [0.5, 1.6, -24.3], look: [1.5, 1.3, -26], fov: 42, shake: 0.02 }, overlay: T({ text: 'CASE #2', y: 1460, size: 130 }) }; },
  S31: (E) => { K.jewelStage(E, { col: '#8aa8ff' }); const t1 = K.tiara(E, { pos: [0, 0.95, 0], s: 2.6 }); E.updaters.push((t, s) => { t1.rotation.y = -0.6 + t * 1.2; });
    return { aperture: 1.5, cams: [{ until: 0.5, from: [0, 1.4, 1.6], to: [0, 1.3, 1.35], look: [0, 1.2, 0], fov: 40 }, { from: [-1.0, 1.0, 1.5], to: [-0.8, 1.05, 1.3], look: [0, 1.15, 0], fov: 40 }],
      overlay: T({ text: 'SAPPHIRE TAAJ', y: 1480, size: 110, sub: 'HORTENSE • MARIE-AMÉLIE' }) }; },
  S32: (E) => { K.jewelStage(E, { col: '#8aa8ff' }); const n = K.necklace(E, { pos: [-0.25, 1.5, 0], s: 1.8, stone: 'sapphire', rot: [0, 0, 0] });
    const ear = K.necklace(E, { pos: [0.75, 1.3, 0.2], s: 0.45, stone: 'sapphire', rot: [0, 0, 0] }); E.updaters.push((t, s) => { n.rotation.y = 0.3 - t * 0.6; ear.rotation.y = s; });
    return { aperture: 1.5, cams: [{ until: 0.5, from: [-0.2, 1.2, 1.7], to: [-0.2, 1.15, 1.5], look: [-0.2, 1.1, 0], fov: 40 }, { from: [0.9, 1.25, 0.9], to: [0.85, 1.2, 0.8], look: [0.75, 1.15, 0.2], fov: 40 }] }; },
  S33: (E) => { K.jewelStage(E, { col: '#ff8a4a' }); const w = K.stopwatch(E, { pos: [0, 1.4, 0], s: 0.9, mins: 4 }); E.updaters.push((t, s) => { w.userData.setTime(232 + t * 8); w.rotation.y = 0.3; });
    return { aperture: 1.2, cams: [{ until: 0.5, from: [0, 1.6, 4.6], to: [0, 1.55, 4.0], look: [0, 1.5, 0], fov: 38, punch: true }, { from: [2.2, 2.4, 4.0], to: [1.9, 2.2, 3.6], look: [0, 1.4, 0], fov: 38 }],
      overlay: T({ text: '4 MIN', y: 1460, size: 200, col: 'red' }) }; },
  // ================= ESCAPE =================
  S34: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 }); K.vitrine(E, { pos: [1.5, 0, -26], broken: 1 });
    E.char({ type: 'thief', expr: 'scream', pose: 'run', prop: 'sack', h: 1.8, pos: [0, 0, -24], move: [[0.5, 0, -25], [-3.5, 0, -15]], run: true });
    E.char({ type: 'thief', expr: 'sweat', pose: 'run', h: 1.8, pos: [0, 0, -22], move: [[-0.8, 0, -23], [-4, 0, -13.6]], run: true });
    return { aperture: 0.8, cams: [{ until: 0.5, from: [-2.5, 1.4, -11], to: [-2.6, 1.4, -11.5], look: [-1, 1.2, -20], fov: 46, shake: 0.05 }, { from: [2.2, 0.4, -18], to: [1.8, 0.5, -17], look: [-2.5, 1.2, -16], fov: 50, shake: 0.06 }] }; },
  S35: (E) => { quay(E, { skyline: false }); const tr = truck(E); const a = thief(E, [0, 0, 0], { pose: 'hold', prop: 'sack', expr: 'scream' }), b = thief(E, [0, 0, 0], { pose: 'hands_head', expr: 'sweat' }); ride(E, tr, [a, b]);
    E.updaters.push((t) => tr.userData.setLift(1 - E.ease.inout(t)));
    return { cams: [{ until: 0.5, from: [-4, 8, 12], to: [-3.5, 6.5, 11.5], look: [3, 6.2, 2.5], lookTo: [3, 4, 4.5], fov: 44, shake: 0.03 }, { from: [10, 1.4, 15], to: [9, 1.5, 14], look: [1, 2.5, 4], fov: 46 }] }; },
  S36: (E) => { quay(E, { skyline: false }); truck(E);
    const sc = [K.scooter(E, { pos: [0, 0, 10.5], rotY: 0 }), K.scooter(E, { pos: [0, 0, 12.5], rotY: 0, col: '#2a2a40' })];
    const riders = sc.map((s, i) => E.char({ type: 'thief', expr: i ? 'scream' : 'grin', pose: 'run', h: 1.6, pos: [0, 0.55, 0], face: true, bob: 0 }));
    E.updaters.push((t) => sc.forEach((s, i) => { const x = -6 + E.ease.in(t) * 70 - i * 2.5; s.position.x = x; riders[i].position.set(x - 0.2, 0.55, s.position.z); }));
    return { blur: 0.6, cams: [{ until: 0.45, from: [8, 0.5, 16], to: [9, 0.6, 16], look: [-2, 0.8, 11], lookTo: [10, 0.8, 11], fov: 48, shake: 0.04 }, { from: [30, 1.2, 15], to: [34, 1.3, 15], look: [20, 1, 11], lookTo: [50, 1, 11], fov: 44, shake: 0.06 }] }; },
  S37: (E) => { quay(E, { skyline: false }); truck(E);
    E.char({ type: 'thief', expr: 'scream', pose: 'run', prop: 'sack', h: 1.8, pos: [-4, 0.02, 13], move: [[-4, 0.02, 13], [5, 0.02, 13.5]], run: true, linear: true });
    return { cams: [{ from: [-2, 0.7, 18.5], to: [3, 0.8, 18.5], look: [-3, 1, 13], lookTo: [5, 1, 13.5], fov: 44, shake: 0.03 }] }; },
  S38: (E) => { quay(E, { skyline: false, trees: true });
    const c = K.crown(E, { pos: [0, 1.6, 13], s: 2.2, dented: 0 }); E.updaters.push((t) => { const e = Math.min(1, t * 1.6); const y = 1.6 - e * e * 1.6; c.position.y = Math.max(0.33, y) + (e >= 1 ? Math.abs(Math.sin((t - 0.62) * 18)) * Math.max(0, 0.12 - (t - 0.62) * 0.3) : 0); c.rotation.set(e * 1.2, e * 2, e * 0.6); });
    E.char({ type: 'thief', expr: 'shocked', pose: 'run', h: 1.8, pos: [2, 0, 12], move: [[0.5, 0.02, 12], [6, 0.02, 12]], run: true });
    return { aperture: 1.2, cams: [{ until: 0.6, from: [-2.2, 0.5, 15.2], to: [-1.9, 0.45, 14.9], look: [0, 0.9, 13], lookTo: [0, 0.35, 13], fov: 42 }, { from: [0.9, 0.3, 14.1], to: [0.8, 0.28, 13.9], look: [0, 0.35, 13], fov: 40 }],
      overlay: (ctx, t) => { if (t > 0.6) K.title(ctx, 'EUGÉNIE KA TAAJ', { y: 1460, size: 100, t: (t - 0.6) * 2.5 }); } }; },
  S39: (E) => { quay(E, { skyline: false }); const tr = truck(E);
    E.char({ type: 'thief', expr: 'angry', pose: 'work', prop: 'torch', h: 1.8, pos: [1.7, 0.02, 11.8] });
    const f = K.flames(E, 3, 0.1, 10.9, 0.8); f.scale.setScalar(0.001); E.updaters.push((t) => f.scale.setScalar(Math.max(0.001, Math.min(1, (t - 0.3) * 3))));
    return { cams: [{ until: 0.5, from: [-1.5, 1.4, 15.5], to: [-1.2, 1.4, 15.1], look: [2.4, 1.1, 11.4], fov: 44, shake: 0.02 }, { from: [5.2, 0.7, 13.8], to: [5.0, 0.8, 13.5], look: [2.6, 0.9, 11.2], fov: 42 }] }; },
  S40: (E) => { quay(E, { skyline: false }); truck(E); K.flames(E, 3, 0.1, 10.9, 1.1); E.embers([3, 0.3, 10.9], 120, 3, '#ffb35a', 1.2);
    return { aperture: 1.1, cam: { from: [1.4, 0.7, 14.2], to: [1.9, 0.8, 13.4], look: [3, 0.8, 10.9], fov: 42 }, grade: ['#ff7a2a', 0.2] }; },
  S41: (E) => { quay(E, { skyline: false }); truck(E); K.flames(E, 3, 0.1, 10.9, 0.6);
    E.char({ type: 'museum', expr: 'angry', pose: 'point_up', h: 1.8, pos: [-5, 0.02, 13], move: [[-7, 0.02, 13], [-3, 0.02, 13]], run: true, swap: [{ t: 0.5, pose: 'raise' }] });
    E.char({ type: 'thief', expr: 'shocked', pose: 'hands_head', h: 1.8, pos: [1.7, 0.02, 11.8], swap: [{ t: 0.5, pose: 'run' }] });
    return { cams: [{ until: 0.5, from: [-2.6, 1.5, 16.6], to: [-2.8, 1.5, 16.2], look: [-4, 1.3, 13], fov: 42, punch: true }, { from: [-0.6, 1.5, 15.6], to: [-0.4, 1.5, 15.2], look: [1.7, 1.2, 11.8], fov: 44 }] }; },
  // ================= EVIDENCE =================
  S42: (E) => { quay(E, { skyline: false }); truck(E); for (let i = 0; i < 4; i++) K.cone(E, -3 + i * 1.6, 4.6 + (i % 2) * 0.6);
    K.evidence(E, { pos: [-1, 0.03, 13], tags: false, light: 25 });
    return { aperture: 1.2, cam: { from: [-1.2, 3.2, 15.8], to: [-1.1, 0.8, 14.6], look: [-1, 0, 13], fov: 44 } }; },
  S43: (E) => { quay(E, { skyline: false }); K.evidence(E, { pos: [-1, 0.03, 13], tags: true, light: 25 });
    const at = (x, z, dx = 0.4, h = 0.35) => ({ from: [-1 + x + dx, h + 0.25, 13 + z + 0.85], to: [-1 + x + dx * 0.8, h + 0.2, 13 + z + 0.7], look: [-1 + x, 0.08, 13 + z], fov: 40 });
    return { aperture: 1.4, cams: [{ until: 0.25, ...at(-0.9, 0.1) }, { until: 0.5, ...at(0.75, 0.35, -0.3, 0.25) }, { until: 0.75, ...at(0.1, -0.25, 0.3, 0.4) }, at(-0.2, 0.45, -0.35, 0.28)] }; },
  S44: (E) => { K.lab(E); K.evidence(E, { pos: [0, 1.07, 0], tags: true }); K.dnaHelix(E, { pos: [0, 2.6, -0.4] });
    const scan = new E.THREE.Mesh(new E.THREE.PlaneGeometry(4.2, 0.02), new E.THREE.MeshBasicMaterial({ color: '#7af0ff' })); scan.rotation.x = -Math.PI / 2; E.scene.add(scan);
    E.updaters.push((t, s) => scan.position.set(0, 1.12, -1 + ((s * 0.8) % 2)));
    return { aperture: 1.0, cams: [{ until: 0.5, from: [1.6, 1.4, 1.2], to: [1.4, 1.35, 1.0], look: [0.75, 1.1, 0.35], fov: 40 }, { from: [0, 1.9, 3.4], to: [0, 2.2, 3.0], look: [0, 2.3, -0.4], fov: 44 }],
      overlay: T({ text: 'DNA', y: 1480, size: 220, col: 'blue' }) }; },
  S45: (E) => { K.lab(E); K.dnaHelix(E, { pos: [-1.2, 2.4, -1], h: 2.4 });
    return { aperture: 0.8, cams: [{ until: 0.5, from: [0, 2.6, 2.2], to: [0, 2.8, 1.6], look: [0, 3, -6], fov: 44 }, { from: [-2.6, 2.2, 1.4], to: [-2.2, 2.3, 1.1], look: [-1.2, 2.4, -1], fov: 44 }],
      overlay: (ctx, t) => { K.fingerprint(ctx, t, 540, 760, 200); K.scanUI(ctx, t, { label: 'POLICE RECORD MATCH' }); } }; },
  S46: (E) => { K.airport(E); K.policeCar(E, { pos: [-18, 0, -20] });
    E.char({ type: 'thief', expr: 'shocked', pose: 'hands_head', prop: null, h: 1.8, pos: [0, 0, 2] });
    E.char({ type: 'police', expr: 'angry', pose: 'push', h: 1.85, pos: [1.1, 0, 2.3], flip: true });
    E.char({ type: 'police', expr: 'smug', pose: 'point_up', h: 1.85, pos: [-1.2, 0, 2.6] });
    E.crowd(14, { center: [0, 0, 10], spread: [30, 6], types: ['tourist', 'tourist2', 'woman', 'villager'], h: 1.75, expr: ['shocked', 'worried', 'neutral'] });
    return { cams: [{ until: 0.5, from: [-12, 4, 18], to: [-6, 3.5, 15], look: [0, 1.5, 2], fov: 44 }, { from: [0.3, 1.5, 4.6], to: [0.2, 1.5, 4.2], look: [0, 1.3, 2], fov: 40 }] }; },
  S47: (E) => { K.airport(E);
    E.char({ type: 'thief', expr: 'sweat', pose: 'hold', prop: 'sack', h: 1.8, pos: [-6, 0, 4], move: [[-8, 0, 4], [-4, 0, 3]], walk: true });
    return { cams: [{ until: 0.5, from: [-6, 7, 17], to: [-6.5, 7.6, 16], look: [-14, 9, 8], fov: 44 }, { from: [0, 2, 12], to: [3, 2.5, 10], look: [12, 4, -48], fov: 40 }],
      overlay: (ctx, t) => { if (E.camIndex === 1) K.title(ctx, '✈  DESH CHHODNE WALA THA', { y: 1460, size: 74, t: (t - 0.5) * 2 }); } }; },
  S48: (E) => { K.jail(E);
    for (let i = 0; i < 4; i++) E.char({ type: 'thief', expr: ['angry', 'bored', 'sweat', 'worried'][i], pose: i % 2 ? 'hands_head' : 'down', h: 1.8, pos: [-3 + i * 2, 0, -0.5 + (i % 2) * 0.6] });
    return { cams: [{ until: 0.5, from: [0, 2, 9], to: [0, 2, 7.5], look: [0, 1.4, 0], fov: 46, punch: true }, { from: [2.4, 1.6, 3.6], to: [2.1, 1.6, 3.3], look: [1, 1.4, -0.5], fov: 40 }],
      overlay: T({ text: '10 DIN', y: 520, size: 180, sub: 'CHAARON ANDAR' }) }; },
  // ================= TWIST =================
  S49: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 }); K.vitrine(E, { pos: [1.5, 0, -26], broken: 1 });
    return { aperture: 1.0, cam: { from: [0.8, 2.0, -15], to: [-0.2, 1.7, -17.4], look: [-1.5, 1.1, -20], fov: 44 }, grade: ['#3050a0', 0.25] }; },
  S50: (E) => { K.jewelStage(E, { col: '#9fb8ff' }); const w = K.stopwatch(E, { pos: [0, 1.4, 0], s: 0.9, mins: 0 }); E.updaters.push((t, s) => { w.userData.setTime(s * 900); w.rotation.y = Math.sin(s) * 0.2; });
    return { aperture: 1.2, cam: { from: [0, 1.55, 3.4], to: [0, 1.6, 4.8], look: [0, 1.45, 0], fov: 40 },
      overlay: (ctx, t) => { K.title(ctx, t < 0.5 ? '2025' : '2026', { y: 1470, size: 200, t: (t % 0.5) * 2 }); K.title(ctx, '1+ SAAL', { y: 470, size: 120, t, col: 'red' }); } }; },
  S51: (E) => { K.jail(E);
    const c = closeup(E, { type: 'thief', expr: 'bored', pose: 'down', h: 1.8, pos: [0, 0, 1.0], swap: [{ t: 0.55, expr: 'sly' }] }, { dist: 2.4, side: 0.4 });
    return c; },
  S52: (E) => { K.apolloGallery(E); K.vitrine(E, { pos: [-1.5, 0, -20], broken: 1 });
    return { aperture: 1.3, cam: { from: [0.3, 1.9, -17.6], to: [-0.4, 1.7, -18.3], look: [-1.5, 1.1, -20], fov: 40 }, grade: ['#2040a0', 0.3],
      overlay: (ctx, t) => K.stamp(ctx, 'MISSING', Math.max(0, t - 0.3), { y: 860 }) }; },
  S53: (E) => { K.jewelStage(E, { col: '#ffcf70' }); K.questionMark(E, { pos: [0, 1.2, 0], s: 1 });
    const orbit = [K.necklace(E, { pos: [0, 0, 0], s: 0.9, rot: [0, 0, 0] }), K.tiara(E, { pos: [0, 0, 0], s: 0.9 }), K.crown(E, { pos: [0, 0, 0], s: 0.8 })];
    E.updaters.push((t, s) => orbit.forEach((o, i) => { const a = s * 0.8 + i * 2.09; o.position.set(Math.cos(a) * 1.3, 1.5 + Math.sin(a * 2) * 0.15, Math.sin(a) * 1.3); }));
    return { aperture: 1.0, cams: [{ until: 0.5, from: [0, 1.8, 4.2], to: [0, 1.7, 3.6], look: [0, 1.5, 0], fov: 44 }, { from: [1.6, 1.2, 2.6], to: [1.2, 1.3, 2.3], look: [0, 1.6, 0], fov: 42 }],
      overlay: T({ text: '₹900 CRORE', y: 1480, size: 140, sub: 'KAHAN HAI?' }) }; },
  S54: (E) => { K.jewelStage(E, { col: '#ffcf70' }); K.questionMark(E, { pos: [0, 1.2, 0], s: 1.1 });
    const w = K.stopwatch(E, { pos: [1.6, 1.4, -1.5], s: 0.6, mins: 7 }); E.updaters.push((t, s) => w.userData.setTime(s * 9));
    return { aperture: 1.0, cam: { from: [-0.4, 1.6, 3.2], to: [0.4, 1.6, 2.6], look: [0, 1.5, 0], fov: 44, punch: true },
      overlay: T({ text: 'COMMENT KARO 👇', y: 1480, size: 100 }) }; },
};
