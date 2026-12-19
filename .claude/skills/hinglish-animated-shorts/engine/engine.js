// Tiny diorama engine: 3D stylised worlds + 2D cartoon sprites + 2D overlays.
// A project's scenes.js exports `shots`: { S01: (E) => shotSpec, ... }
// shotSpec = { cam: {from, to, look, lookTo, fov, ease, shake}, dof, update(t, E), overlay(ctx, t, E), grade }
import * as THREE from 'three';
import { drawCharacter, CW, CH } from './chars.js';
import { T as TX, shadeSprite } from './textures.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

// final colour pass: contrast, saturation, warmth, vignette, grain
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1.04 }, con: { value: 1.08 }, warm: { value: 0.012 }, vig: { value: 0.35 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, con, warm, vig, time; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb;
      float l = dot(col, vec3(0.299,0.587,0.114)); col = mix(vec3(l), col, sat);
      col = (col - 0.5) * con + 0.5; col += vec3(warm, warm*0.35, -warm);
      vec2 d = vUv - 0.5; d.x *= 0.62; col *= 1.0 - vig * smoothstep(0.25, 0.75, length(d)*1.4);
      col += (h(vUv*1000.) - 0.5) * 0.035;
      gl_FragColor = vec4(col, c.a); }`,
};

export const W = 1080, H = 1920;
const rnd = (() => { let s = 1234567; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const lerp = (a, b, t) => a + (b - a) * t;
const ease = {
  linear: t => t,
  inout: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
};

export class Engine {
  constructor(canvas2d) {
    this.out = canvas2d; this.octx = canvas2d.getContext('2d');
    this.gl = document.createElement('canvas'); this.gl.width = W; this.gl.height = H;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.gl, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(+(new URLSearchParams(location.search).get('scale') || 1));
    this.renderer.setSize(W, H, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.THREE = THREE; this.ease = ease; this.lerp = lerp; this.rnd = rnd;
    this.texCache = new Map();
  }

  // ---------- lifecycle ----------
  reset() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 3000);
    this.sprites = []; this.updaters = []; this.fg = new Set(); this.composer = null; this.reflectors = [];
  }
  setShot(spec) { this.spec = spec; }

  // ---------- look / light ----------
  sky(top, mid, bottom, { stars = false, fog = null, sun = null } = {}) {
    const g = new THREE.SphereGeometry(1500, 32, 16);
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(top) }, mid: { value: new THREE.Color(mid) }, bot: { value: new THREE.Color(bottom) },
                  sunDir: { value: new THREE.Vector3(...(sun || [0, -1, 0])).normalize() }, sunOn: { value: sun ? 1 : 0 } },
      vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform vec3 top, mid, bot, sunDir; uniform float sunOn; varying vec3 vp;
        void main(){ float h = vp.y; vec3 c = h > 0. ? mix(mid, top, pow(clamp(h,0.,1.),0.6)) : mix(mid, bot, clamp(-h*4.,0.,1.));
        float s = max(dot(vp, sunDir), 0.); c += sunOn * (pow(s, 400.)*vec3(1.,.9,.7)*2. + pow(s, 12.)*vec3(1.,.6,.3)*.35);
        gl_FragColor = vec4(c,1.); }`,
    });
    this.scene.add(new THREE.Mesh(g, m));
    if (stars) {
      const n = 1500, p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const th = rnd() * Math.PI * 2, ph = Math.acos(rnd() * 0.9 + 0.1); p.set([Math.sin(ph) * Math.cos(th) * 1400, Math.cos(ph) * 1400, Math.sin(ph) * Math.sin(th) * 1400], i * 3); }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
      this.scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false })));
    }
    if (fog) this.scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  }

  light(preset) {
    const P = {
      night:   { sky: ['#06102b', '#1d3566', '#0b1630'], amb: ['#6f8fd6', '#1a2238', 0.9], sun: ['#9fb8ff', 1.3, [-60, 120, 40]], fog: ['#14244a', 120, 700], stars: true },
      golden:  { sky: ['#3d6fb0', '#ffb26b', '#e9a76b'], amb: ['#ffe2bd', '#5e4a3a', 1.0], sun: ['#ffc785', 3.0, [-120, 55, 80]], fog: ['#f0b47e', 160, 900], sunDir: [-0.8, 0.25, 0.5] },
      war:     { sky: ['#2b1d24', '#c4502e', '#5b2a1d'], amb: ['#ffb08a', '#2e1d1a', 0.8], sun: ['#ff9a5c', 2.2, [-120, 40, -60]], fog: ['#7a3a27', 90, 600], sunDir: [-0.8, 0.12, -0.4] },
      noon:    { sky: ['#3f86d6', '#bfe0ff', '#d8e8f5'], amb: ['#ffffff', '#6b7a5a', 1.1], sun: ['#fff4e0', 3.2, [60, 200, 60]], fog: ['#cfe3f5', 250, 1400] },
      sunrise: { sky: ['#5a8fd0', '#ffd39a', '#f5b98a'], amb: ['#fff0dc', '#5a4a40', 1.0], sun: ['#ffe0a8', 3.0, [140, 45, 60]], fog: ['#f7caa0', 180, 1000], sunDir: [0.8, 0.2, 0.4] },
      dusk:    { sky: ['#2a2f63', '#e0748a', '#7a4f78'], amb: ['#ffc0c8', '#2b2440', 0.9], sun: ['#ff9f86', 1.8, [-140, 30, -40]], fog: ['#8a5a7e', 140, 800], sunDir: [-0.9, 0.12, -0.3] },
      grey:    { sky: ['#5d6670', '#a7aaa8', '#80847f'], amb: ['#e6e2da', '#4a4a44', 1.0], sun: ['#e8e2d6', 1.6, [-60, 120, 60]], fog: ['#9a9d98', 120, 700] },
    }[preset];
    this.preset = preset;
    this.sky(P.sky[0], P.sky[1], P.sky[2], { stars: P.stars, fog: P.fog, sun: P.sunDir });
    const hemi = new THREE.HemisphereLight(P.amb[0], P.amb[1], P.amb[2]); this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(P.sun[0], P.sun[1]); sun.position.set(...P.sun[2]);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4;
    const sc = sun.shadow.camera; sc.left = -90; sc.right = 90; sc.top = 90; sc.bottom = -90; sc.near = 1; sc.far = 500;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun); this.sun = sun;
    this.renderer.toneMappingExposure = { night: 1.15, golden: 1.0, war: 1.0, noon: 0.95, sunrise: 1.0, dusk: 1.05, grey: 1.0 }[preset] || 1;
    // environment reflections from the sky dome
    const envScene = new THREE.Scene(); envScene.add(this.scene.children[0].clone());
    const pm = new THREE.PMREMGenerator(this.renderer); this.scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose();
    this.scene.environmentIntensity = preset === 'night' ? 0.25 : 0.4;
    if (['golden', 'sunrise', 'dusk', 'war'].includes(preset) && P.sunDir) this.godrays(P.sunDir, preset === 'war' ? '#ff8a5a' : '#ffd8a0');
    return P;
  }

  godrays(dir, col, n = 7) {
    const m = new THREE.MeshBasicMaterial({ map: TX.ray(), color: col, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const d = new THREE.Vector3(...dir).normalize();
    for (let i = 0; i < n; i++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(10 + rnd() * 16, 320), m);
      p.position.set(d.x * 160 + (rnd() - 0.5) * 140, 60 + rnd() * 40, d.z * 160 + (rnd() - 0.5) * 140);
      p.lookAt(0, p.position.y, 0); p.rotation.z = Math.atan2(d.x, d.y) * 0.6 + (rnd() - 0.5) * 0.15; this.scene.add(p);
    }
  }
  interiorLight(col = '#ffd29a', i = 1.0) {
    this.scene.background = new THREE.Color('#1a1210');
    this.scene.add(new THREE.HemisphereLight('#ffe0b8', '#2a1a10', 0.7 * i));
    const l = new THREE.PointLight(col, 60 * i, 40, 1.6); l.position.set(0, 7, 3); l.castShadow = true; this.scene.add(l);
    return l;
  }

  // ---------- materials ----------
  mat(color, opts = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, flatShading: !!opts.flat, ...opts }); }
  add(mesh, { cast = true, recv = true } = {}) { mesh.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = recv; } }); this.scene.add(mesh); return mesh; }
  canvasTex(key, w, h, draw) {
    if (this.texCache.has(key)) return this.texCache.get(key);
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    this.texCache.set(key, t); return t;
  }

  // ---------- ground & garden ----------
  ground(color = '#5f8a3e', size = 3000) {
    const tex = color === '#5f8a3e' || color === '#6f9a4a' ? TX.grass([size / 12, size / 12]) : TX.soil([size / 15, size / 15]);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), this.mat(color === '#5f8a3e' || color === '#6f9a4a' ? '#ffffff' : color, { roughness: 1, map: tex }));
    g.rotation.x = -Math.PI / 2; g.receiveShadow = true; this.scene.add(g); return g;
  }
  cypress(x, z, h = 9) {
    const g = new THREE.Group();
    if (!this._cyGeo) { const prof = []; for (let i = 0; i <= 12; i++) { const t = i / 12; prof.push(new THREE.Vector2(Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 - t * 0.55) * 0.5, t)); }
      this._cyGeo = new THREE.LatheGeometry(prof, 14); const p = this._cyGeo.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getY(i) * 40 + Math.atan2(p.getZ(i), p.getX(i)) * 5) * 0.08); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } this._cyGeo.computeVertexNormals();
      this._cyMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: TX.grass([2, 6]), roughness: 0.95 }); }
    const body = new THREE.Mesh(this._cyGeo, this._cyMat); body.scale.set(h * 0.36, h, h * 0.36); body.position.y = 0.5;
    const tint = new THREE.Color().setHSL(0.27 + rnd() * 0.05, 0.4, 0.22 + rnd() * 0.06); body.material = this._cyMat.clone(); body.material.color = tint; g.add(body);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.2, 6), this.mat('#5a3d26')); tr.position.y = 0.4; g.add(tr);
    g.position.set(x, 0, z); return this.add(g);
  }
  tree(x, z, s = 1, col = '#4f7d33') {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.5 * s, 4 * s, 6), this.mat('#5a3d26')); tr.position.y = 2 * s; g.add(tr);
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry((2.2 + rnd() * 1.2) * s, 2), this.mat('#ffffff', { map: TX.grass([1, 1]), color: new THREE.Color(col).offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.1), roughness: 0.95 }));
      b.position.set((rnd() - 0.5) * 3 * s, (4.5 + rnd() * 2) * s, (rnd() - 0.5) * 3 * s); g.add(b);
    }
    g.position.set(x, 0, z); return this.add(g);
  }
  // instanced grass blades + flowers for close/mid ground detail
  grassField({ x = [-60, 60], z = [20, 160], n = 26000, skip = () => false, h = 0.9, flowers = 2500 } = {}) {
    const g = new THREE.PlaneGeometry(0.16, h, 1, 2); g.translate(0, h / 2, 0);
    const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setX(i, pos.getX(i) * (1 - y / h)); pos.setZ(i, (y / h) * (y / h) * 0.25); }
    const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide });
    const mesh = new THREE.InstancedMesh(g, mat, n); const o = new THREE.Object3D(); const col = new THREE.Color(); let k = 0;
    for (let i = 0; i < n * 1.5 && k < n; i++) { const px = x[0] + rnd() * (x[1] - x[0]), pz = z[0] + rnd() * (z[1] - z[0]); if (skip(px, pz)) continue;
      o.position.set(px, 0, pz); o.rotation.set(0, rnd() * 6.28, (rnd() - 0.5) * 0.4); const s = 0.6 + rnd() * 0.9; o.scale.set(s, s, s); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix);
      col.setHSL(0.23 + rnd() * 0.07, 0.45 + rnd() * 0.2, 0.25 + rnd() * 0.2); mesh.setColorAt(k, col); k++; }
    mesh.count = k; mesh.receiveShadow = true; this.scene.add(mesh);
    if (flowers) { const fg = new THREE.IcosahedronGeometry(0.13, 0); const fm = new THREE.MeshStandardMaterial({ roughness: 0.6 });
      const fl = new THREE.InstancedMesh(fg, fm, flowers); const pal = ['#f2d14b', '#e8603c', '#f5f0e6', '#c43a5a', '#9b6fd0']; let j = 0;
      for (let i = 0; i < flowers * 2 && j < flowers; i++) { const px = x[0] + rnd() * (x[1] - x[0]), pz = z[0] + rnd() * (z[1] - z[0]); if (skip(px, pz)) continue;
        o.position.set(px, 0.5 + rnd() * 0.5, pz); o.rotation.set(0, 0, 0); o.scale.setScalar(0.7 + rnd()); o.updateMatrix(); fl.setMatrixAt(j, o.matrix); fl.setColorAt(j, col.set(pal[j % pal.length])); j++; }
      fl.count = j; this.scene.add(fl); }
    return mesh;
  }
  garden() {
    this.ground('#5f8a3e');
    // red sandstone walkway + pool
    const walk = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 120), this.mat('#ffffff', { map: TX.sandstone([4, 30]) })); walk.position.set(0, 0.2, 95); this.add(walk);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.6, 117), this.mat('#ffffff', { map: TX.marble([1, 12]), roughness: 0.4 })); rim.position.set(0, 0.3, 95); this.add(rim);
    const pool = new Reflector(new THREE.PlaneGeometry(7, 116), { textureWidth: 512, textureHeight: 1024, color: 0x7f97a8 });
    pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.62, 95); this.scene.add(pool); this.reflectors.push(pool);
    this.grassField({ x: [-70, 70], z: [36, 170], skip: (x) => Math.abs(x) < 8.5 });
    for (let z = 40; z < 155; z += 7) { this.cypress(-11, z); this.cypress(11, z); }
    for (let i = 0; i < 40; i++) { const a = rnd() * Math.PI * 2, r = 90 + rnd() * 200; this.tree(Math.cos(a) * r, Math.sin(a) * r - 20, 1 + rnd()); }
    // river behind
    const river = new THREE.Mesh(new THREE.PlaneGeometry(3000, 120), this.mat('#4a7f9c', { roughness: 0.15, metalness: 0.3 }));
    river.rotation.x = -Math.PI / 2; river.position.set(0, 0.05, -110); this.scene.add(river);
  }

  // ---------- Taj Mahal (stylised) ----------
  onionProfile(scale = 1) {
    const p = [[10, 0], [11.6, 2], [12.4, 5], [12.2, 8], [11, 11], [8.8, 14], [5.8, 16.6], [3, 18.6], [1.2, 20], [0.3, 21.2], [0, 21.6]];
    return p.map(([r, y]) => new THREE.Vector2(r * scale, y * scale));
  }
  arch(w, h, color) {
    const s = new THREE.Shape(); const r = w / 2;
    s.moveTo(-r, 0); s.lineTo(-r, h - r * 1.1); s.quadraticCurveTo(-r, h - r * 0.2, 0, h); s.quadraticCurveTo(r, h - r * 0.2, r, h - r * 1.1); s.lineTo(r, 0); s.closePath();
    return new THREE.Mesh(new THREE.ShapeGeometry(s), this.mat(color, { side: THREE.DoubleSide }));
  }
  chattri(x, y, z, s = 1, m) {
    const g = new THREE.Group();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.18 * s, 3 * s, 6), m); c.position.set(Math.cos(a) * 1.6 * s, 1.5 * s, Math.sin(a) * 1.6 * s); g.add(c); }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.3 * s, 2.3 * s, 0.4 * s, 16), m); cap.position.y = 3.1 * s; g.add(cap);
    const d = new THREE.Mesh(new THREE.LatheGeometry(this.onionProfile(0.17 * s), 20), m); d.position.y = 3.3 * s; g.add(d);
    g.position.set(x, y, z); return g;
  }
  // Taj Mahal, modelled on the real layout: chamfered square mausoleum,
  // pishtaq (great iwan) on each face with a dark calligraphy border, stacked
  // side alcoves, chamfer alcoves, parapet + guldasta pinnacles, tall drum,
  // onion dome with lotus crown + crescent finial, 4 chattris, plinth blind
  // arcade, 3-balcony minarets leaning outward, red-sandstone mosque + jawab.
  taj({ scaffold = 0, cloth = false, glow = 0, jawab = true } = {}) {
    const T = new THREE.Group();
    const marble = this.mat('#ffffff', { map: TX.marble([2, 2]), roughness: 0.6, metalness: 0, emissive: new THREE.Color('#9fb6ff'), emissiveIntensity: glow });
    // ShapeGeometry/ExtrudeGeometry UVs are in world units -> tiny repeat
    const marbleW = this.mat('#ffffff', { map: TX.marble([0.045, 0.045]), roughness: 0.6, emissive: new THREE.Color('#9fb6ff'), emissiveIntensity: glow });
    const shadeM = this.mat('#ffffff', { map: TX.marble([0.08, 0.08]), color: '#e3dacd', roughness: 0.7 });
    const deepM = this.mat('#8a7a66', { roughness: 0.9 });
    const inlay = this.mat('#2f2a26', { roughness: 0.5 });
    const gold = this.mat('#d9a641', { metalness: 0.75, roughness: 0.3 });
    const box = (w, h, d, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; T.add(o); return o; };
    const archAt = (w, h, m, x, y, z, ry) => { const o = this.arch(w, h, m.color.getStyle()); o.material = m; o.position.set(x, y, z); o.rotation.y = ry; T.add(o); return o; };
    // put a local (u along face, y, depth out of face) point on face with angle a and distance d
    const onFace = (a, d, u) => [Math.sin(a) * d + Math.cos(a) * u, Math.cos(a) * d - Math.sin(a) * u];
    const frameRect = (a, d, cu, cy, w, h, t = 0.35) => { // dark calligraphy band around a rectangle
      for (const [du, dy, ww, hh] of [[0, h / 2, w, t], [0, -h / 2, w, t], [-w / 2, 0, t, h], [w / 2, 0, t, h]]) { const [x, z] = onFace(a, d, cu + du); box(ww, hh, 0.12, inlay, x, cy + dy, z, a); }
    };

    // plinth with blind arcade
    box(64, 3, 64, marble, 0, 1.5, 0);
    box(65, 0.35, 65, shadeM, 0, 3.05, 0);
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2;
      for (let u = -29; u <= 29.1; u += 3.6) { const [x, z] = onFace(a, 32.02, u); archAt(2.1, 2.2, deepM, x, 0.3, z, a); } }

    // mausoleum body: chamfered square (half 19, chamfer 5), 21 tall
    const half = 19, ch = 5, bodyH = 21;
    const sh = new THREE.Shape([[half - ch, -half], [half, -half + ch], [half, half - ch], [half - ch, half], [-half + ch, half], [-half, half - ch], [-half, -half + ch], [-half + ch, -half]].map(([x, y]) => new THREE.Vector2(x, y)));
    const bg = new THREE.ExtrudeGeometry(sh, { depth: bodyH, bevelEnabled: false }); bg.rotateX(-Math.PI / 2);
    const body = new THREE.Mesh(bg, marbleW); body.position.y = 3.2; T.add(body);
    const top = 3.2 + bodyH;
    for (let f = 0; f < 4; f++) {
      const a = f * Math.PI / 2;
      // pishtaq: projecting frame rising above the parapet
      const pw = 15, ph = bodyH + 3.2, [px, pz] = onFace(a, half + 0.4, 0);
      box(pw, ph, 0.8, marble, px, 3.2 + ph / 2, pz, a);
      frameRect(a, half + 0.82, 0, 3.2 + ph / 2 - 0.4, pw - 1.6, ph - 2.2, 0.45);
      frameRect(a, half + 0.82, 0, 3.2 + ph / 2 - 0.4, pw - 3.0, ph - 3.6, 0.15);
      const [ax, az] = onFace(a, half + 0.86, 0); archAt(10, 17.5, shadeM, ax, 3.2, az, a);
      const [bx, bz] = onFace(a, half + 0.9, 0); archAt(7.4, 13.5, deepM, bx, 3.2, bz, a);
      const [cx, cz] = onFace(a, half + 0.95, 0); archAt(3.2, 6, inlay, cx, 3.2, cz, a);
      // guldastas on pishtaq corners
      for (const u of [-pw / 2, pw / 2]) { const [gx, gz] = onFace(a, half + 0.4, u); const g = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 5, 8), marble); g.position.set(gx, 3.2 + ph + 2.2, gz); T.add(g);
        const gd = new THREE.Mesh(new THREE.LatheGeometry(this.onionProfile(0.05), 12), marble); gd.position.set(gx, 3.2 + ph + 4.7, gz); T.add(gd); }
      // side alcoves: two stacked on each side of the pishtaq
      for (const u of [-10.7, 10.7]) for (const [y0, hh] of [[3.6, 8], [12.8, 7.6]]) {
        const [x1, z1] = onFace(a, half + 0.03, u); archAt(4.4, hh, shadeM, x1, y0, z1, a);
        const [x2, z2] = onFace(a, half + 0.06, u); archAt(3.2, hh - 1.4, deepM, x2, y0, z2, a);
        frameRect(a, half + 0.04, u, y0 + hh / 2, 5.4, hh + 1, 0.18);
      }
      // chamfer face alcoves (two stacked) + corner guldasta
      const b = a + Math.PI / 4, cd = (half - ch / 2) * Math.SQRT2 * 0.5 + (half) * 0.5 * Math.SQRT2 * 0 + 0.02;
      const chd = (2 * half - ch) / Math.SQRT2 + 0.03;
      for (const [y0, hh] of [[3.6, 8], [12.8, 7.6]]) { const [x1, z1] = onFace(b, chd, 0); archAt(4.4, hh, shadeM, x1, y0, z1, b);
        const [x2, z2] = onFace(b, chd + 0.03, 0); archAt(3.2, hh - 1.4, deepM, x2, y0, z2, b); }
      for (const u of [-ch * 0.7, ch * 0.7]) { const [gx, gz] = onFace(b, chd - 0.3, u); const g = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 4, 8), marble); g.position.set(gx, top + 2, gz); T.add(g); }
      // roof chattri on the diagonal
      T.add(this.chattri(Math.sin(b) * 13.5, top, Math.cos(b) * 13.5, 1.05, marble));
      // minaret: 3 tiers, balconies, inlay bands, outward lean
      const mg = new THREE.Group(); const mr = 1.9;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(mr * 0.72, mr, 41, 16), marble); shaft.position.y = 20.5; mg.add(shaft);
      for (const yy of [6, 12, 19.5, 25, 31.5, 36]) { const band = new THREE.Mesh(new THREE.CylinderGeometry(mr * (1 - yy / 41 * 0.28) + 0.04, mr * (1 - yy / 41 * 0.28) + 0.04, 0.25, 16), inlay); band.position.y = yy; mg.add(band); }
      for (const yy of [14, 27, 39.5]) { const rr = mr * (1 - yy / 41 * 0.28);
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(rr + 1.1, rr + 0.5, 0.7, 20), marble); bal.position.y = yy; mg.add(bal);
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(rr + 1.1, rr + 1.1, 0.8, 20, 1, true), shadeM); rail.position.y = yy + 0.75; mg.add(rail);
        for (let k = 0; k < 10; k++) { const ka = k / 10 * 6.283; const br = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1, 0.5), marble); br.position.set(Math.sin(ka) * (rr + 0.4), yy - 0.7, Math.cos(ka) * (rr + 0.4)); br.rotation.y = ka; mg.add(br); } }
      mg.add(this.chattri(0, 40.3, 0, 0.75, marble));
      const mx = Math.sin(b) * 41, mz = Math.cos(b) * 41; mg.position.set(mx, 3.2, mz);
      mg.rotation.set(Math.cos(b) * 0.025, 0, -Math.sin(b) * 0.025); T.add(mg);
    }
    // parapet with merlons
    const pr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2), shadeM); pr.position.y = top; T.add(pr);
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2; for (let u = -13; u <= 13; u += 1.6) { if (Math.abs(u) < 7.6) continue; const [x, z] = onFace(a, half - 0.2, u); box(0.7, 0.8, 0.5, marble, x, top + 1.4, z, a); } }
    // drum + dome + lotus + finial
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(10, 10.3, 6.5, 40), marble); drum.position.y = top + 1 + 3.25; T.add(drum);
    for (const yy of [top + 1.6, top + 7.2]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(10.45, 10.45, 0.35, 40), inlay); r.position.y = yy; T.add(r); }
    for (let k = 0; k < 16; k++) { const ka = k / 16 * 6.283; const n = this.arch(1.6, 3.2, '#8a7a66'); n.material = deepM; n.position.set(Math.sin(ka) * 10.32, top + 2.3, Math.cos(ka) * 10.32); n.rotation.y = ka; T.add(n); }
    const domeY = top + 7.5;
    const dome = new THREE.Mesh(new THREE.LatheGeometry(this.onionProfile(1), 64), marble); dome.position.y = domeY; T.add(dome);
    for (let k = 0; k < 16; k++) { const ka = k / 16 * 6.283; const pet = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), marble); pet.scale.set(1.3, 0.5, 2.6); pet.position.set(Math.sin(ka) * 2.6, domeY + 19.3, Math.cos(ka) * 2.6); pet.rotation.set(-0.9, ka, 0, 'YXZ'); T.add(pet); }
    const fy = domeY + 21.4;
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.35, 5.5, 10), gold); fin.position.y = fy + 2.6; T.add(fin);
    for (const [yy, rr] of [[fy + 1, 0.55], [fy + 2.2, 0.45], [fy + 3.3, 0.38]]) { const sp = new THREE.Mesh(new THREE.SphereGeometry(rr, 12, 10), gold); sp.position.y = yy; T.add(sp); }
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.12, 8, 24, Math.PI * 1.3), gold); cres.position.y = fy + 5.9; cres.rotation.z = -Math.PI * 0.15 + Math.PI; T.add(cres);
    this.domeY = domeY;
    // mosque (west) + jawab (east): red sandstone, three white domes
    if (jawab) for (const sx of [-1, 1]) {
      const J = new THREE.Group(); const red = this.mat('#ffffff', { map: TX.sandstone([3, 1]) });
      const jb = new THREE.Mesh(new THREE.BoxGeometry(18, 11, 44), red); jb.position.y = 5.5; J.add(jb);
      for (const zz of [-13, 0, 13]) { const d = new THREE.Mesh(new THREE.LatheGeometry(this.onionProfile(zz === 0 ? 0.42 : 0.32), 24), marble); d.position.set(0, 11, zz); J.add(d);
        const ar = this.arch(zz === 0 ? 7 : 5, zz === 0 ? 9 : 7, '#5a2a1c'); ar.position.set(-sx * 9.05, 0.5, zz); ar.rotation.y = -sx * Math.PI / 2; J.add(ar); }
      for (const zz of [-22, 22]) { const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 15, 10), red); t2.position.set(0, 7.5, zz); J.add(t2); J.add(this.chattri(0, 15, zz, 0.45, marble)); }
      J.position.set(sx * 72, 0, 0); T.add(J);
    }
    this.add(T);
    this.tajGroup = T;
    if (cloth) this.cloth();
    if (scaffold > 0) this.scaffold(scaffold);
    return T;
  }
  cloth(color = '#3f6b3a') {
    const prof = this.onionProfile(1.08).map((v, i) => new THREE.Vector2(v.x + (i === 0 ? 1.5 : 0), v.y));
    prof.unshift(new THREE.Vector2(12, -6));
    const g = new THREE.LatheGeometry(prof, 64); const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i); const a = Math.atan2(z, x); const k = 1 + 0.04 * Math.sin(a * 18) * Math.min(1, (22 - y) / 22); pos.setX(i, x * k); pos.setZ(i, z * k); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, this.mat('#ffffff', { map: TX.cloth(color, [10, 6]), roughness: 0.95, side: THREE.DoubleSide })); m.position.y = this.domeY || 28; this.add(m); return m;
  }
  // bamboo cage around the dome; p = 0..1 build progress, pile = extra chaos
  scaffold(p = 1, { pile = p >= 1 } = {}) {
    const segs = [];
    const R = 14, base = (this.domeY || 28) - 6, top = base + 34 * p;
    const nV = 36;
    for (let i = 0; i < nV; i++) {
      const a = i / nV * Math.PI * 2, rr = R + (i % 2) * 1.5;
      const yTop = Math.min(top, base + 31 - Math.pow(Math.abs(Math.sin(a * 0.5)), 3) * 2);
      segs.push([[Math.cos(a) * rr, base, Math.sin(a) * rr], [Math.cos(a) * rr * (yTop > base + 26 ? 0.55 : 1), yTop, Math.sin(a) * rr * (yTop > base + 26 ? 0.55 : 1)]]);
    }
    for (let y = base + 1.5; y < top; y += 2.2) {
      const f = y > base + 24 ? 1 - (y - base - 24) / 12 : 1; const rr = R * Math.max(0.35, f) + 1;
      for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = (i + 1.15) / 24 * Math.PI * 2; segs.push([[Math.cos(a0) * rr, y, Math.sin(a0) * rr], [Math.cos(a1) * rr, y + (rnd() - 0.5) * 0.4, Math.sin(a1) * rr]]); }
    }
    for (let i = 0; i < 50 * p; i++) { const a = rnd() * Math.PI * 2, y = base + rnd() * (top - base - 3), rr = R + 0.8; segs.push([[Math.cos(a) * rr, y, Math.sin(a) * rr], [Math.cos(a + 0.4) * rr, y + 3.5, Math.sin(a + 0.4) * rr]]); }
    if (pile) {
      for (let i = 0; i < 260; i++) {
        const a = rnd() * Math.PI * 2, el = rnd() * 1.3, rr = 15 * Math.cos(el) + 1, y = base + 8 + 22 * Math.sin(el);
        const c = [Math.cos(a) * rr, y, Math.sin(a) * rr]; const d = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]; const L = 5 + rnd() * 6;
        segs.push([[c[0] - d[0] * L, c[1] - d[1] * L, c[2] - d[2] * L], [c[0] + d[0] * L, c[1] + d[1] * L, c[2] + d[2] * L]]);
      }
    }
    const geo = new THREE.CylinderGeometry(0.18, 0.18, 1, 5); geo.translate(0, 0.5, 0); geo.rotateX(Math.PI / 2);
    const mesh = new THREE.InstancedMesh(geo, this.mat('#c9a35a', { roughness: 0.8 }), segs.length);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    segs.forEach(([a, b], i) => {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
      const o = new THREE.Object3D(); o.position.copy(va); o.lookAt(vb); o.scale.set(1, 1, va.distanceTo(vb)); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix); col.setHSL(0.1 + rnd() * 0.03, 0.45, 0.42 + rnd() * 0.2); mesh.setColorAt(i, col);
    });
    mesh.castShadow = true; mesh.receiveShadow = true; this.scene.add(mesh); return mesh;
  }

  // ---------- characters ----------
  // h = height in world units; anchor at feet. flip mirrors. swap = [{t, expr, pose}]
  char(o) {
    const { pos = [0, 0, 0], h = 4, flip = false, bob = 0.03, face = true } = o;
    const key = (oo) => JSON.stringify([o.type, oo.expr, oo.pose, oo.prop, o.headOnly]);
    const mk = (oo) => { const k = key(oo); if (!this.texCache.has(k)) { const c = shadeSprite(drawCharacter({ ...o, ...oo })); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.texCache.set(k, t); } return this.texCache.get(k); };
    const w = h * CW / CH;
    const tx0 = mk(o);
    const mat = new THREE.MeshStandardMaterial({ map: tx0, emissiveMap: tx0, emissive: new THREE.Color('#ffffff'), emissiveIntensity: o.glow ?? 0.22, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, color: '#eee4dc' });
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
    const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (flip) m.scale.x = -1;
    m.castShadow = true; m.receiveShadow = false; this.scene.add(m);
    const phase = rnd() * 6.28;
    const swaps = (o.swap || []).map(s => ({ ...s, tex: mk({ expr: s.expr ?? o.expr, pose: s.pose ?? o.pose, prop: s.prop ?? o.prop }) }));
    const spr = { mesh: m, update: (t, sec) => {
      if (face) { const c = this.camera.position; m.rotation.y = Math.atan2(c.x - m.position.x, c.z - m.position.z); }
      const s = 1 + Math.sin(sec * 5 + phase) * bob; m.scale.y = s; m.scale.x = (flip ? -1 : 1) * (2 - s);
      let tx = mat.map; for (const sw of swaps) if (t >= sw.t) tx = sw.tex; if (swaps.length && !(t >= swaps[0].t)) tx = mk(o);
      if (mat.map !== tx) { mat.map = tx; mat.emissiveMap = tx; mat.needsUpdate = true; }
      if (o.move) { const [a, b] = o.move; const e = ease.inout(t); m.position.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)); }
    } };
    this.sprites.push(spr); if (o.fg) this.fg.add(m); return m;
  }
  crowd(n, { center = [0, 0, 0], spread = [20, 10], types = ['worker'], h = 3, prop = null, pose = 'down', expr = 'neutral', move = null } = {}) {
    for (let i = 0; i < n; i++) {
      const p = [center[0] + (rnd() - 0.5) * spread[0], center[1], center[2] + (rnd() - 0.5) * spread[1]];
      const type = types[i % types.length];
      const ex = Array.isArray(expr) ? expr[i % expr.length] : expr;
      this.char({ type, expr: ex, pose, prop, h: h * (0.9 + rnd() * 0.2), pos: p, bob: 0.05, flip: rnd() > 0.5,
        move: move ? [p, [p[0] + move[0], p[1] + move[1], p[2] + move[2]]] : null });
    }
  }

  // ---------- props / sets ----------
  bomber() {
    const g = new THREE.Group(); const m = this.mat('#3b3f44', { metalness: 0.3, roughness: 0.5 });
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.5, 14, 10), m); f.rotation.x = Math.PI / 2; g.add(f);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), this.mat('#7fa4b8', { roughness: 0.1 })); nose.position.z = 7; g.add(nose);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(22, 0.3, 3), m); wing.position.z = 1.5; g.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(7, 0.25, 1.6), m); tail.position.z = -6.2; g.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.6, 1.8), m); fin.position.set(0, 1.2, -6.2); g.add(fin);
    for (const x of [-5, 5]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 3, 8), m); e.rotation.x = Math.PI / 2; e.position.set(x, -0.2, 2.6); g.add(e);
      const pr = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 0.05), this.mat('#222')); pr.position.set(x, -0.2, 4.15); g.add(pr); this.updaters.push((t, s) => pr.rotation.z = s * 40); }
    return this.add(g, { recv: false });
  }
  house(x, z, w, d, h, col) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.mat(col, { flat: true })); b.position.y = h / 2; g.add(b);
    const par = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.5, d + 0.3), this.mat('#e9d9bf')); par.position.y = h + 0.25; g.add(par);
    const winM = new THREE.MeshBasicMaterial({ color: this.preset === 'night' || this.preset === 'war' ? '#ffb85c' : '#3a2a22', fog: false });
    for (let yy = 1.5; yy < h - 0.8; yy += 2.4) for (let xx = -w / 2 + 1; xx < w / 2 - 0.5; xx += 1.8) {
      if (rnd() < 0.35) continue; const wi = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), winM); wi.position.set(xx + 0.4, yy, d / 2 + 0.02); g.add(wi);
    }
    g.position.set(x, 0, z); return this.add(g);
  }
  town({ cx = 0, cz = 0, n = 60, spread = 120, road = true } = {}) {
    const cols = ['#d9b77f', '#e2c8a0', '#c98e6a', '#e8dcc6', '#b98a5e', '#d7a184'];
    for (let i = 0; i < n; i++) {
      let x = cx + (rnd() - 0.5) * spread, z = cz + (rnd() - 0.5) * spread; if (road && Math.abs(x - cx) < 6) x += 10 * Math.sign(x - cx || 1);
      this.house(x, z, 4 + rnd() * 5, 4 + rnd() * 5, 3 + rnd() * 6, cols[i % cols.length]);
    }
    if (road) { const r = new THREE.Mesh(new THREE.PlaneGeometry(9, spread * 1.4), this.mat('#a58a66', { roughness: 1 })); r.rotation.x = -Math.PI / 2; r.position.set(cx, 0.03, cz); this.scene.add(r); }
  }
  truck(x, z, rot = 0) {
    const g = new THREE.Group(); const m = this.mat('#55602f', { flat: true });
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 5), m); bed.position.set(0, 2, -0.8); g.add(bed);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 1.8), m); cab.position.set(0, 1.8, 2.5); g.add(cab);
    for (const [a, b] of [[-1.2, 2.4], [1.2, 2.4], [-1.2, -1.8], [1.2, -1.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 12), this.mat('#1c1c1c')); w.rotation.z = Math.PI / 2; w.position.set(a, 0.6, b); g.add(w); }
    g.position.set(x, 0, z); g.rotation.y = rot; return this.add(g);
  }
  fire(x, z, s = 1) {
    const g = new THREE.Group();
    const flames = [];
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry((1 - i * 0.25) * s, (3 - i * 0.6) * s, 7), new THREE.MeshBasicMaterial({ color: ['#ff5a1f', '#ff9a2e', '#ffe27a'][i], transparent: true, opacity: 0.9, fog: false })); f.position.y = 1.4 * s; g.add(f); flames.push(f); }
    const l = new THREE.PointLight('#ff7a2a', 80 * s, 30 * s, 1.5); l.position.y = 2.5 * s; g.add(l);
    const ph = rnd() * 9;
    this.updaters.push((t, sec) => { flames.forEach((f, i) => { const k = 1 + 0.18 * Math.sin(sec * (11 + i * 3) + ph); f.scale.set(k, 1 + 0.25 * Math.sin(sec * 9 + i + ph), k); }); l.intensity = 80 * s * (0.8 + 0.3 * Math.sin(sec * 13 + ph)); });
    g.position.set(x, 0, z); this.scene.add(g); return g;
  }
  embers(center = [0, 0, 0], n = 300, spread = 60, color = '#ffb35a', up = 6) {
    const p = new Float32Array(n * 3), base = [];
    for (let i = 0; i < n; i++) { base.push([center[0] + (rnd() - 0.5) * spread, center[1] + rnd() * 20, center[2] + (rnd() - 0.5) * spread, rnd()]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.35, transparent: true, opacity: 0.9, fog: false }));
    this.updaters.push((t, sec) => { base.forEach(([x, y, z, r], i) => { p.set([x + Math.sin(sec + r * 9) * 0.8, (y + sec * up * (0.5 + r)) % 24 + center[1], z], i * 3); }); g.attributes.position.needsUpdate = true; });
    this.scene.add(pts); return pts;
  }
  clouds(n = 12, y = 60, spread = 400, col = '#ffffff', opacity = 0.85) {
    const tex = TX.puff();
    for (let i = 0; i < n; i++) {
      const cx = (rnd() - 0.5) * spread, cz = (rnd() - 0.5) * spread - 100;
      for (let k = 0; k < 7; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity, depthWrite: false })); s.position.set(cx + (rnd() - 0.5) * 40, y + (rnd() - 0.5) * 8, cz + (rnd() - 0.5) * 20); const sc = 25 + rnd() * 30; s.scale.set(sc, sc * 0.6, 1); this.scene.add(s); }
    }
  }
  room({ wall = '#c9a27a', floor = '#6b4a30', window = true, night = false } = {}) {
    const g = new THREE.Group();
    const fl = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 30), this.mat('#ffffff', { map: TX.wood([4, 4]), color: floor === '#6b4a30' ? '#ffffff' : floor })); fl.position.y = -0.2; g.add(fl);
    const wm = this.mat('#ffffff', { map: TX.plaster(wall, [3, 2]) });
    const back = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 0.4), wm); back.position.set(0, 7, -8); g.add(back);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 14, 30), wm); left.position.set(-10, 7, 0); g.add(left);
    const right = left.clone(); right.position.x = 10; g.add(right);
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 30), this.mat('#e8d9c0')); ceil.position.y = 12; g.add(ceil);
    if (window) {
      const wn = new THREE.Mesh(new THREE.PlaneGeometry(4, 5), new THREE.MeshBasicMaterial({ color: night ? '#5c7cc8' : '#ffe2a8', fog: false })); wn.position.set(-9.75, 6.5, -1); wn.rotation.y = Math.PI / 2; g.add(wn);
      for (const yy of [0, 1.25, -1.25]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 4), this.mat('#3a2a1c')); bar.position.set(-9.7, 6.5 + yy, -1); g.add(bar); }
      const l = new THREE.PointLight(night ? '#7f9cff' : '#ffd9a0', night ? 40 : 60, 30, 1.6); l.position.set(-8, 6.5, -1); g.add(l);
    }
    this.add(g); return g;
  }
  desk(x = 0, z = 0) {
    const g = new THREE.Group(); const m = this.mat('#ffffff', { map: TX.wood([1, 1]), roughness: 0.6 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(7, 0.4, 3.2), m); top.position.y = 2.6; g.add(top);
    for (const [a, b] of [[-3.2, -1.4], [3.2, -1.4], [-3.2, 1.4], [3.2, 1.4]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.6, 0.3), m); l.position.set(a, 1.3, b); g.add(l); }
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 1.9), this.mat('#f4ecd8')); p.position.set(-2 + rnd() * 4, 2.82 + i * 0.03, (rnd() - 0.5) * 1.5); p.rotation.y = rnd() - 0.5; g.add(p); }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.4, 1.6, 8), this.mat('#2e5a3a')); lamp.position.set(2.6, 3.6, -0.8); g.add(lamp);
    g.position.set(x, 0, z); return this.add(g);
  }
  fan(y = 11.5) {
    const g = new THREE.Group(); const m = this.mat('#3a2a1c');
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(5, 0.08, 0.8), m); b.position.x = 2.5; const p = new THREE.Group(); p.add(b); p.rotation.y = i * 2.094; g.add(p); }
    g.position.y = y; this.updaters.push((t, s) => g.rotation.y = s * 6); this.scene.add(g); return g;
  }
  wallBoard(key, w, h, draw, pos, rotY = 0) {
    const t = this.canvasTex(key, Math.round(w * 100), Math.round(h * 100), draw);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
    m.position.set(...pos); m.rotation.y = rotY; this.scene.add(m); return m;
  }
  mapBoard(pos, w = 9, h = 6) {
    return this.wallBoard('map', w, h, (c, W2, H2) => {
      c.fillStyle = '#e9d8b0'; c.fillRect(0, 0, W2, H2);
      c.strokeStyle = 'rgba(90,60,30,0.25)'; c.lineWidth = 2; for (let x = 0; x < W2; x += 50) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H2); c.stroke(); } for (let y = 0; y < H2; y += 50) { c.beginPath(); c.moveTo(0, y); c.lineTo(W2, y); c.stroke(); }
      c.strokeStyle = '#4a86b5'; c.lineWidth = 8; c.beginPath(); c.moveTo(60, 120); c.bezierCurveTo(300, 200, 400, 120, 620, 300); c.bezierCurveTo(700, 380, 760, 420, 880, 430); c.stroke();
      const pins = [[520, 260, 'AGRA'], [300, 180, 'DELHI'], [760, 480, ''], [180, 420, ''], [640, 150, '']];
      for (const [x, y, n] of pins) { c.fillStyle = '#c0282d'; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); if (n) { c.fillStyle = '#3a2414'; c.font = 'bold 34px serif'; c.fillText(n, x + 20, y + 10); } }
      c.strokeStyle = '#c0282d'; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); c.moveTo(880, 520); c.lineTo(540, 280); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#3a2414'; c.lineWidth = 10; c.strokeRect(5, 5, W2 - 10, H2 - 10);
    }, pos);
  }

  // ---------- frame ----------
  frame(t, sec) {
    const spec = this.spec; const c = spec.cam || {};
    const e = (ease[c.ease || 'inout'])(t);
    const from = c.from, to = c.to || c.from, look = c.look || [0, 0, 0], lookTo = c.lookTo || look;
    this.camera.fov = lerp(c.fov || 40, c.fovTo || c.fov || 40, e); this.camera.updateProjectionMatrix();
    this.camera.position.set(lerp(from[0], to[0], e), lerp(from[1], to[1], e), lerp(from[2], to[2], e));
    const L = new THREE.Vector3(lerp(look[0], lookTo[0], e), lerp(look[1], lookTo[1], e), lerp(look[2], lookTo[2], e));
    if (c.shake) { const k = c.shake; this.camera.position.x += Math.sin(sec * 37) * k * 0.3; this.camera.position.y += Math.cos(sec * 29) * k * 0.3; L.x += Math.sin(sec * 23) * k; }
    if (c.punch) { const p = Math.max(0, 1 - sec / 0.18); this.camera.fov *= 1 + 0.12 * p; this.camera.updateProjectionMatrix(); }
    this.camera.lookAt(L);
    for (const s of this.sprites) s.update(t, sec);
    for (const u of this.updaters) u(t, sec);
    if (spec.update) spec.update(t, this, sec);

    const ctx = this.octx; ctx.clearRect(0, 0, W, H);
    if (!this.composer) this.buildComposer();
    // focus follows the look target unless the shot sets one
    const fd = spec.focus ?? this.camera.position.distanceTo(L);
    const blur = spec.dof === false ? 0 : (typeof spec.dof === 'number' ? spec.dof / 8 : 1) * (spec.blur ?? 1);
    this.bokeh.uniforms.focus.value = fd;
    this.bokeh.uniforms.aperture.value = (spec.aperture ?? 0.6) * blur / Math.max(8, fd) * 0.02;
    this.bokeh.uniforms.maxblur.value = 0.012 * blur;
    this.bokeh.enabled = blur > 0;
    this.gradePass.uniforms.time.value = sec;
    this.composer.render();
    ctx.drawImage(this.gl, 0, 0, W, H);
    if (spec.overlay) spec.overlay(ctx, t, this, sec);
    this.post(ctx, sec);
  }
  buildComposer() {
    const c = new EffectComposer(this.renderer); c.setPixelRatio(this.renderer.getPixelRatio()); c.setSize(W, H);
    c.addPass(new RenderPass(this.scene, this.camera));
    this.bokeh = new BokehPass(this.scene, this.camera, { focus: 50, aperture: 0.0005, maxblur: 0.01 }); c.addPass(this.bokeh);
    const night = this.preset === 'night';
    c.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), night ? 0.45 : 0.25, 0.5, night ? 0.82 : 0.9));
    this.gradePass = new ShaderPass(GradeShader); c.addPass(this.gradePass);
    c.addPass(new OutputPass());
    this.composer = c;
  }
  post(ctx, sec) {
    const grade = this.spec.grade;
    if (grade) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = grade[1] ?? 0.35; ctx.fillStyle = grade[0]; ctx.fillRect(0, 0, W, H); ctx.restore(); }

  }

  // ---------- overlay helpers ----------
  crosshair(ctx, x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 10; ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 25;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, 7); ctx.stroke();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.moveTo(x + dx * r * 0.6, y + dy * r * 0.6); ctx.lineTo(x + dx * r * 1.4, y + dy * r * 1.4); ctx.stroke(); }
    ctx.restore();
  }
  windowFrame(ctx) {
    ctx.save(); ctx.fillStyle = '#1b1d20'; ctx.beginPath(); ctx.rect(0, 0, W, H);
    const rw = W * 0.42, rh = H * 0.3; ctx.ellipse(W / 2, H * 0.47, rw, rh, 0, 0, Math.PI * 2, true); ctx.fill('evenodd');
    ctx.strokeStyle = '#4a4f55'; ctx.lineWidth = 30; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.47, rw, rh, 0, 0, 7); ctx.stroke();
    for (const [x, y] of [[W * 0.1, H * 0.15], [W * 0.9, H * 0.15], [W * 0.1, H * 0.8], [W * 0.9, H * 0.8]]) { ctx.fillStyle = '#6a6f75'; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  flash(ctx, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
