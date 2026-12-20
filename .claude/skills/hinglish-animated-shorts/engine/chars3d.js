// Sculpted 3D characters (figurine-realistic, not flat cartoons).
// Same options as E.char: { type, pos, h, pose, prop, expr, move:[a,b], run, walk, swap, yaw, face }.
// Feet stand on root y. Walk/run cycles are driven by distance travelled, so feet never slide.
import * as THREE from 'three';

const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const lerp = (a, b, u) => a + (b - a) * u;

const LOOK = {
  thief:    { top: '#3a3e46', legs: '#3a4150', shoes: '#1a1a1a', vest: '#d9de2a', hat: 'hardhat', mask: '#18191c', gloves: '#1b1b1d', hair: null },
  police:   { top: '#1d2b52', legs: '#18213e', shoes: '#0e0e0e', hat: 'cap', capCol: '#16203e', badge: true, belt: '#111', hair: '#2a1d17' },
  museum:   { top: '#24252b', legs: '#202126', shoes: '#0f0f0f', shirt: '#e8e8ea', tie: '#7a1a24', hair: '#3a2a20', badge: true },
  tourist:  { top: '#3a82c4', legs: '#b8a47e', shoes: '#e6e6e6', hair: '#4a3020', camera: true, shorts: true },
  tourist2: { top: '#d85e80', legs: '#33415e', shoes: '#efefef', hair: '#5a3418', bun: true },
  woman:    { top: '#7a3a5a', legs: '#2a2a33', shoes: '#3a2a20', hair: '#24160f', bun: true },
  villager: { top: '#4f7fa8', legs: '#3a3a40', shoes: '#4a3020', hair: '#2a1d17' },
  worker:   { top: '#5a5a52', legs: '#3a3a3a', shoes: '#3a2a20', vest: '#ff7a1a', hat: 'hardhat', hair: '#2a1d17' },
};
const SKINS = ['#e9c4a0', '#dcae88', '#f0d2b4', '#e4b896'];

// arm targets per pose: [forward pitch, sideways, elbow] for L and R
const POSE = {
  down: [[0.05, 0.1, 0.18], [0.05, 0.1, 0.18]], hold: [[0.55, 0.08, 1.25], [0.55, 0.08, 1.25]],
  work: [[0.95, -0.05, 0.85], [1.05, 0.05, 0.7]], point_up: [[0.05, 0.1, 0.2], [2.9, 0.12, 0.05]],
  hands_head: [[2.3, 1.0, 2.3], [2.3, 1.0, 2.3]], push: [[1.45, 0.05, 0.15], [1.45, 0.05, 0.15]],
  run: [[0.2, 0.12, 1.5], [0.2, 0.12, 1.5]], salute: [[0.05, 0.1, 0.2], [1.3, 1.2, 2.4]],
  carry: [[0.35, 0.1, 0.6], [0.35, 0.1, 0.6]], point: [[0.05, 0.1, 0.2], [1.5, 0.2, 0.05]], cheer: [[2.6, 0.5, 0.3], [2.6, 0.5, 0.3]],
  present: [[0.05, 0.1, 0.2], [0.9, 0.9, 0.3]], thumbs: [[0.05, 0.1, 0.2], [1.0, 0.2, 1.7]], shrug: [[0.3, 0.55, 1.7], [0.3, 0.55, 1.7]],
  raise: [[2.8, 0.3, 0.1], [2.8, 0.3, 0.1]], ride: [[1.1, 0.25, 0.5], [1.1, 0.25, 0.5]], reach: [[1.3, -0.1, 0.25], [0.9, 0.05, 0.6]],
};
const poseOf = (p) => POSE[p] || POSE.down;

export function char3d(E, o) {
  const T = THREE, h = o.h ?? 1.8, k = h / 1.8;
  const L = { ...(LOOK[o.type] || LOOK.villager) };
  const rnd = E.rand ? E.rand : Math.random;
  const skinC = o.skin || SKINS[Math.floor(Math.abs(Math.sin((o.pos?.[0] ?? 0) * 12.9 + (o.pos?.[2] ?? 0) * 78.2)) * SKINS.length) % SKINS.length];
  const env = E.scene.environment;
  const mat = (c, r = 0.75, m = 0, extra = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: env, envMapIntensity: 0.8, ...extra });
  const skin = new T.MeshPhysicalMaterial({ color: skinC, roughness: 0.55, sheen: 0.4, sheenColor: '#ffd8c0', envMap: env, envMapIntensity: 0.5 });
  const cloth = mat(L.top, 0.85), pants = mat(L.legs, 0.85), shoe = mat(L.shoes, 0.35, 0.1), glove = L.gloves ? mat(L.gloves, 0.6) : skin;
  const root = new T.Group(); root.position.set(...(o.pos || [0, 0, 0])); E.scene.add(root);
  const body = new T.Group(); body.scale.setScalar(k); root.add(body);
  const add = (geo, m, x, y, z, parent) => { const ms = new T.Mesh(geo, m); ms.position.set(x, y, z); ms.castShadow = true; ms.receiveShadow = true; parent.add(ms); return ms; };
  const cap = (r, len) => new T.CapsuleGeometry(r, len, 6, 14);
  const grp = (x, y, z, parent) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // pelvis / spine / chest
  const pelvis = grp(0, 0.97, 0, body);
  add(cap(0.15, 0.08), pants, 0, 0.0, 0, pelvis).scale.set(1.15, 1, 0.8);
  const spine = grp(0, 0.06, 0, pelvis);
  const chest = grp(0, 0.28, 0, spine);
  add(cap(0.165, 0.22), cloth, 0, 0.0, 0, chest).scale.set(1.2, 1, 0.75);
  add(new T.SphereGeometry(0.15, 18, 12), cloth, 0, 0.12, 0, chest).scale.set(1.35, 0.55, 0.78); // shoulders
  if (L.belt) { const bt = add(new T.TorusGeometry(0.155, 0.018, 6, 24), mat(L.belt, 0.4, 0.3), 0, -0.24, 0, chest); bt.scale.set(1.18, 0.72, 1); bt.rotation.x = Math.PI / 2; }
  if (L.vest) { // hi-vis vest with two silver reflective bands
    const vm = mat(L.vest, 0.55, 0, { emissive: L.vest, emissiveIntensity: 0.18 });
    add(cap(0.172, 0.2), vm, 0, -0.01, 0, chest).scale.set(1.22, 1, 0.78);
    const band = mat('#dfe4e8', 0.18, 1, { emissive: '#8a9096', emissiveIntensity: 0.35, envMapIntensity: 2 });
    for (const y of [-0.13, -0.03]) add(new T.CylinderGeometry(0.176, 0.176, 0.03, 24, 1, true), band, 0, y, 0, chest).scale.set(1.22, 1, 0.8);
    for (const s of [-1, 1]) { const st = add(new T.BoxGeometry(0.035, 0.22, 0.01), band, s * 0.08, 0.05, 0.118, chest); st.rotation.z = s * 0.12; }
  }
  if (L.shirt) { add(new T.BoxGeometry(0.09, 0.2, 0.02), mat(L.shirt, 0.6), 0, 0.03, 0.105, chest); add(new T.BoxGeometry(0.035, 0.17, 0.015), mat(L.tie, 0.5), 0, 0.01, 0.118, chest); }
  if (L.badge) add(new T.CircleGeometry(0.022, 12), mat('#e6c25a', 0.2, 1), 0.08, 0.06, 0.112, chest);
  if (L.camera) { const cm = add(new T.BoxGeometry(0.11, 0.07, 0.05), mat('#1a1a1a', 0.3, 0.2), 0, -0.05, 0.125, chest); add(new T.CylinderGeometry(0.025, 0.025, 0.05, 14), mat('#2a2a2a', 0.2, 0.6), 0, 0, 0.04, cm).rotation.x = Math.PI / 2; }

  // neck + head
  const neck = grp(0, 0.2, 0, chest);
  add(new T.CylinderGeometry(0.05, 0.055, 0.09, 12), skin, 0, 0.03, 0, neck);
  const head = grp(0, 0.16, 0.01, neck);
  add(new T.SphereGeometry(0.105, 28, 20), skin, 0, 0, 0, head).scale.set(0.88, 1.08, 0.98);
  add(new T.SphereGeometry(0.06, 16, 10), skin, 0, -0.065, 0.03, head).scale.set(1.15, 0.7, 1.05); // jaw
  for (const s of [-1, 1]) add(new T.SphereGeometry(0.022, 10, 8), skin, s * 0.092, 0, -0.005, head).scale.set(0.45, 1, 0.8); // ears
  add(new T.ConeGeometry(0.016, 0.045, 8), skin, 0, -0.012, 0.105, head).rotation.x = Math.PI / 2 * 0.15;
  const white = mat('#f4f1ea', 0.3), iris = mat('#2a1e16', 0.2, 0, { envMapIntensity: 1.5 });
  const brows = [];
  for (const s of [-1, 1]) { add(new T.SphereGeometry(0.0145, 12, 8), white, s * 0.036, 0.018, 0.088, head).scale.set(1.2, 0.8, 0.5);
    add(new T.SphereGeometry(0.0085, 10, 8), iris, s * 0.036, 0.018, 0.096, head);
    brows.push(add(new T.BoxGeometry(0.036, 0.008, 0.01), mat(L.hair || '#2a1d17', 0.8), s * 0.036, 0.043, 0.097, head)); }
  if (L.mask) { const mm = mat(L.mask, 0.95); const m = add(new T.SphereGeometry(0.11, 28, 16, 0, Math.PI * 2, Math.PI * 0.53, Math.PI * 0.47), mm, 0, 0.0, 0.003, head); m.scale.set(0.9, 1.1, 1.0); add(new T.SphereGeometry(0.064, 16, 10), mm, 0, -0.066, 0.032, head).scale.set(1.16, 0.74, 1.08); }
  else add(new T.BoxGeometry(0.035, 0.006, 0.006), mat('#8a4a40', 0.6), 0, -0.048, 0.1, head); // mouth
  if (L.hair && L.hat !== 'hardhat') { add(new T.SphereGeometry(0.11, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(L.hair, 0.7), 0, 0.012, -0.008, head).scale.set(0.92, 1.05, 1.02);
    if (L.bun) add(new T.SphereGeometry(0.045, 14, 10), mat(L.hair, 0.7), 0, 0.09, -0.07, head); }
  if (L.hat === 'hardhat') { const hm = new T.MeshPhysicalMaterial({ color: '#f3f2ec', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env, envMapIntensity: 1.4 });
    add(new T.SphereGeometry(0.122, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, 0, 0.03, 0, head).scale.set(0.95, 0.95, 1.05);
    add(new T.CylinderGeometry(0.13, 0.135, 0.012, 28), hm, 0, 0.03, 0.012, head).scale.set(0.95, 1, 1.12);
    add(new T.BoxGeometry(0.018, 0.02, 0.24), hm, 0, 0.145, 0, head); }
  if (L.hat === 'cap') { const cm = mat(L.capCol, 0.6); add(new T.CylinderGeometry(0.115, 0.105, 0.06, 24), cm, 0, 0.085, 0, head); add(new T.CylinderGeometry(0.12, 0.12, 0.012, 24, 1, false, -Math.PI * 0.5, Math.PI), mat('#0b0b0b', 0.3, 0.2), 0, 0.058, 0.04, head);
    add(new T.CircleGeometry(0.016, 10), mat('#e6c25a', 0.2, 1), 0, 0.09, 0.112, head); }

  // arms
  const arm = (s) => { const sh = grp(s * 0.22, 0.12, 0, chest); sh.rotation.order = 'ZXY';
    add(cap(0.058, 0.22), cloth, 0, -0.14, 0, sh);
    if (L.vest) add(cap(0.047, 0.04), mat(L.vest, 0.55, 0, { emissive: L.vest, emissiveIntensity: 0.18 }), 0, -0.03, 0, sh);
    const el = grp(0, -0.29, 0, sh); add(cap(0.05, 0.2), L.shorts ? skin : cloth, 0, -0.13, 0, el);
    const hand = grp(0, -0.27, 0, el); add(new T.SphereGeometry(0.045, 14, 10), glove, 0, -0.03, 0.005, hand).scale.set(0.8, 1.15, 0.6);
    add(cap(0.012, 0.03), glove, s * -0.03, -0.02, 0.02, hand).rotation.z = s * 0.6; // thumb
    return { sh, el, hand }; };
  const arms = [arm(1), arm(-1)]; // [left (+x), right (-x)]

  // legs
  const leg = (s) => { const hp = grp(s * 0.1, -0.04, 0, pelvis);
    add(cap(0.085, 0.3), pants, 0, -0.21, 0, hp);
    const kn = grp(0, -0.44, 0, hp); add(cap(0.07, 0.3), L.shorts ? skin : pants, 0, -0.2, 0, kn);
    if (L.shorts) add(cap(0.07, 0.12), pants, 0, -0.1, 0, hp);
    const an = grp(0, -0.43, 0, kn);
    add(new T.BoxGeometry(0.1, 0.07, 0.25, 2, 2, 2), shoe, 0, -0.03, 0.045, an);
    add(new T.SphereGeometry(0.05, 12, 8), shoe, 0, -0.02, 0.13, an).scale.set(1, 0.7, 1);
    return { hp, kn, an }; };
  const legs = [leg(1), leg(-1)];

  // prop in right hand
  let propG = null; const setProp = (p) => { if (propG) { arms[1].hand.remove(propG); propG = null; } if (!p) return;
    propG = new T.Group(); arms[1].hand.add(propG); propG.position.set(0, -0.05, 0.04);
    const metal = mat('#9aa0a6', 0.3, 0.9), dark = mat('#1d1f22', 0.5, 0.2), red = mat('#c8281e', 0.4, 0.1);
    if (p === 'grinder') { add(new T.CylinderGeometry(0.035, 0.035, 0.28, 14), dark, 0, 0, 0.1, propG).rotation.x = Math.PI / 2;
      add(new T.BoxGeometry(0.07, 0.07, 0.08), red, 0, 0, 0.27, propG);
      const disc = add(new T.CylinderGeometry(0.075, 0.075, 0.006, 28), metal, 0.045, 0, 0.29, propG); disc.rotation.z = Math.PI / 2; propG.userData.disc = disc;
      add(new T.CylinderGeometry(0.085, 0.085, 0.03, 20, 1, true, 0, Math.PI), dark, 0.05, 0, 0.29, propG).rotation.z = Math.PI / 2; }
    if (p === 'torch') { add(new T.CylinderGeometry(0.03, 0.03, 0.2, 12), red, 0, 0, 0.08, propG).rotation.x = Math.PI / 2; add(new T.ConeGeometry(0.02, 0.08, 10), metal, 0, 0, 0.22, propG).rotation.x = Math.PI / 2;
      const fl = add(new T.ConeGeometry(0.018, 0.12, 10), new T.MeshBasicMaterial({ color: '#7ad0ff', transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }), 0, 0, 0.32, propG); fl.rotation.x = Math.PI / 2; }
    if (p === 'sack') add(new T.SphereGeometry(0.16, 14, 10), mat('#3a3a3e', 0.9), 0, -0.15, 0.05, propG).scale.set(1, 1.2, 0.8);
    if (p === 'bag') add(new T.BoxGeometry(0.3, 0.2, 0.12), mat('#2a2a2a', 0.5), 0, -0.15, 0, propG);
    propG.traverse(m => { if (m.isMesh) m.castShadow = true; }); };
  setProp(o.prop);

  const tl = [{ t: -1, pose: o.pose || 'down', prop: o.prop, expr: o.expr }];
  for (const sw of o.swap || []) { const p = tl[tl.length - 1]; tl.push({ t: sw.t, pose: sw.pose ?? p.pose, prop: sw.prop !== undefined ? sw.prop : p.prop, expr: sw.expr ?? p.expr }); }
  const phase = (Math.abs(Math.sin((o.pos?.[0] ?? 0) * 3.1 + (o.pos?.[2] ?? 0) * 1.7)) * 6.28) || 0;
  const fast = !!o.run, mv = o.move;
  const stride = (fast ? 2.5 : 1.45) * k; // metres per full gait cycle
  let curProp = o.prop;
  const spr = { mesh: root, update: (t, sec) => {
    let moving = false, dist = 0;
    if (mv) { const [a, b] = mv; const e = fast || o.linear ? t : ease(t);
      root.position.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e));
      const dx = b[0] - a[0], dz = b[2] - a[2], D = Math.hypot(dx, dz); dist = D * e; moving = D > 0.05;
      if (moving) root.rotation.y = Math.atan2(dx, dz); }
    else if (o.walk || (fast && !mv)) { moving = true; dist = sec * (fast ? 4 : 1.3) * k; }
    if (!moving) { if (o.yaw !== undefined) root.rotation.y = o.yaw; else if (o.face !== false) { const c = E.camera.position; const want = Math.atan2(c.x - root.position.x, c.z - root.position.z); root.rotation.y = want * 0.85 + (o.turn ?? 0); } }
    // pose timeline with a short blend between poses
    let ci = 0; for (let i = 0; i < tl.length; i++) if (t >= tl[i].t) ci = i;
    const cur = tl[ci], prev = tl[Math.max(0, ci - 1)];
    if (cur.prop !== curProp) { curProp = cur.prop; setProp(curProp); }
    const bu = ci === 0 ? 1 : ease(Math.min(1, (t - cur.t) / 0.08));
    const P0 = poseOf(prev.pose), P1 = poseOf(cur.pose);
    const pose = cur.pose, work = pose === 'work', seated = pose === 'ride', push = pose === 'push';
    const ph = moving ? dist / stride * Math.PI * 2 + phase : 0, sw = Math.sin(ph);
    const S2 = Math.sin(sec * 0.55 + phase), S3 = Math.sin(sec * 0.9 + phase * 1.7);   // slow idle drifts
    const breath = Math.sin(sec * 2.3 + phase);
    // ---------------- legs ----------------
    legs.forEach((l, i) => {
      const side = i ? -1 : 1;
      if (seated) { l.hp.rotation.set(-1.45, 0, side * 0.12); l.kn.rotation.x = 1.55 + Math.sin(sec * 11 + i) * 0.02; l.an.rotation.x = -0.15; return; }
      if (moving) { const p = ph + (i ? Math.PI : 0), s = Math.sin(p), c = Math.cos(p);
        const A = fast ? 0.85 : 0.45;
        l.hp.rotation.set(-s * A + (fast ? -0.15 : 0), 0, side * 0.03);
        const swing = Math.max(0, c) ** 1.4;                     // knee folds while the leg swings through
        const strike = Math.max(0, s) * Math.max(0, -c) * 0.25;  // small give after heel strike
        l.kn.rotation.x = 0.06 + swing * (fast ? 1.9 : 1.05) + strike;
        l.an.rotation.x = (s > 0 ? -0.18 * s : 0.35 * -s * (c < 0 ? 1 : 0.3)); // heel strike up, toe-off push
      } else {
        const wide = work ? 0.13 : push ? 0.08 : 0.06, bend = work ? 0.28 : push ? (i ? 0.1 : 0.35) : 0.04 + Math.max(0, S2 * side) * 0.12;
        l.hp.rotation.set(work ? -0.18 - bend * 0.3 : push ? (i ? 0.25 : -0.45) : -bend * 0.5, 0, side * wide);
        l.kn.rotation.x = bend; l.an.rotation.x = -bend * 0.4;
      }
    });
    // ---------------- pelvis / torso ----------------
    if (moving) {
      const bob = fast ? 0.05 : 0.022;
      pelvis.position.set(Math.sin(ph) * (fast ? 0.012 : 0.028), 0.95 - (fast ? 0.05 : 0.01) - Math.cos(ph * 2) * bob * (fast ? -1 : 1) * 0.5 - bob * 0.5, 0);
      pelvis.rotation.set(0, sw * (fast ? 0.18 : 0.12), -Math.sin(ph) * 0.05);
      spine.rotation.set((fast ? 0.34 : 0.07) + Math.abs(Math.cos(ph)) * 0.03, 0, Math.sin(ph) * 0.04);
      chest.rotation.set(0, -sw * (fast ? 0.32 : 0.22), 0);
    } else if (seated) {
      pelvis.position.set(0, 0.95 + Math.abs(Math.sin(sec * 11)) * 0.008, 0); pelvis.rotation.set(0, 0, 0);
      spine.rotation.set(0.32, 0, Math.sin(sec * 1.3) * 0.03); chest.rotation.set(0, 0, 0);
    } else {
      const drop = work ? 0.07 : push ? 0.06 : 0.01 + Math.abs(S2) * 0.01;
      pelvis.position.set(S2 * 0.02, 0.97 - drop, 0); pelvis.rotation.set(0, S3 * 0.05, -S2 * 0.04);
      spine.rotation.set((work ? 0.28 : push ? 0.22 : 0.0) + breath * 0.012, 0, S2 * 0.035);
      chest.rotation.set(0, work ? Math.sin(sec * 1.8) * 0.06 : S3 * 0.06, 0);
      if (work) { chest.position.x = Math.sin(sec * 47) * 0.003; chest.rotation.z = Math.sin(sec * 53) * 0.01; }
    }
    chest.scale.set(1 + breath * 0.012, 1 + breath * 0.006, 1 + breath * 0.012);
    // ---------------- arms ----------------
    arms.forEach((a, i) => { const side = i ? -1 : 1;
      let f = lerp(P0[i][0], P1[i][0], bu), s = lerp(P0[i][1], P1[i][1], bu), e = lerp(P0[i][2], P1[i][2], bu);
      if (moving && ['down', 'hold', 'run', 'carry', 'point'].includes(pose)) { const swing = -side * sw;
        if (fast) { f = 0.25 + swing * 0.95; e = 1.45 + Math.max(0, swing) * 0.35; s = 0.14; }
        else { f += swing * 0.42; e += Math.max(0, swing) * 0.35 + 0.1; } }
      else if (!moving) { f += Math.sin(sec * 1.6 + phase + i) * 0.025; e += breath * 0.02;
        if (work) { f += Math.sin(sec * 2.0) * 0.1 + Math.sin(sec * 41 + i) * 0.015; e -= Math.sin(sec * 2.0) * 0.12; }
        if (pose === 'point') f += Math.sin(sec * 5) * 0.04;
        if (pose === 'hands_head') { f += Math.sin(sec * 3 + i) * 0.04; } }
      a.sh.rotation.x = -f; a.sh.rotation.z = side * s + side * (moving ? 0.04 : 0.02 * breath); a.el.rotation.x = -e;
      a.hand.rotation.x = moving ? -0.15 : -0.05 + Math.sin(sec * 1.2 + i) * 0.04; });
    if (propG?.userData.disc) propG.userData.disc.rotation.y = sec * 60;
    // ---------------- head ----------------
    if (moving) { neck.rotation.set(-(fast ? 0.28 : 0.05) + Math.cos(ph * 2) * 0.02, sw * 0.12, Math.sin(ph) * 0.04); }
    else { const look = Math.sin(sec * 0.45 + phase) * 0.28 + Math.sin(sec * 1.7 + phase) * 0.05;
      neck.rotation.set((work ? 0.3 : 0) + Math.sin(sec * 1.3 + phase) * 0.03, work ? 0 : look, -S2 * 0.04); }
    const ex = cur.expr; brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (ex === 'angry' ? 0.35 : ex === 'worried' || ex === 'sweat' ? -0.3 : 0); b.position.y = ex === 'shocked' || ex === 'scream' ? 0.052 : 0.043; });
  } };
  E.sprites.push(spr);
  root.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  return root;
}
