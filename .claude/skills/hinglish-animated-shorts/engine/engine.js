// Tiny diorama engine: 3D stylised worlds + 2D cartoon sprites + 2D overlays.
// A project's scenes.js exports `shots`: { S01: (E) => shotSpec, ... }
// shotSpec = { cam: {from, to, look, lookTo, fov, ease, shake}, dof, update(t, E), overlay(ctx, t, E), grade }
import * as THREE from 'three';
import { drawPart, poseAngles, poseBends, RIG, CW, CH } from './chars.js';
import { char3d } from './chars3d.js';
import { T as TX, shadeSprite } from './textures.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

// final colour pass: contrast, saturation, warmth, vignette, grain
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1.04 }, con: { value: 1.08 }, warm: { value: 0.012 }, vig: { value: 0.35 }, lift: { value: 0.0 }, grain: { value: 0.035 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, con, warm, vig, lift, grain, time; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb;
      float l = dot(col, vec3(0.299,0.587,0.114)); col = mix(vec3(l), col, sat);
      col = (col - 0.5) * con + 0.5; col += vec3(warm, warm*0.35, -warm);
      vec2 d = vUv - 0.5; d.x *= 0.62; col *= 1.0 - vig * smoothstep(0.25, 0.75, length(d)*1.4);
      col = col * (1.0 - lift) + lift * vec3(1.0, 0.82, 0.62);
      col += (h(vUv*1000.) - 0.5) * grain;
      gl_FragColor = vec4(col, c.a); }`,
};

// whip-pan / motion blur: average along a screen direction
const DirBlurShader = {
  uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2(0, 0) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 dir; varying vec2 vUv;
    void main(){ vec4 a = vec4(0.); for (int i = 0; i < 24; i++) { float k = float(i) / 23. - 0.5; a += texture2D(tDiffuse, clamp(vUv + dir * k, 0.001, 0.999)); } gl_FragColor = a / 24.; }`,
};
// smooth value noise for handheld drift
const hnoise = (x, s) => Math.sin(x * 1.3 + s) * 0.5 + Math.sin(x * 2.17 + s * 2.3) * 0.3 + Math.sin(x * 3.71 + s * 4.1) * 0.2;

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
    // aerial haze (exponential, so depth reads like the reference) + sun glow + floating particles
    const dens = { night: 0.0065, golden: 0.0052, war: 0.0075, noon: 0.0016, sunrise: 0.0055, dusk: 0.006, grey: 0.007 }[preset];
    this.scene.fog = new THREE.FogExp2(P.fog[0], dens);
    if (P.sunDir && preset !== 'night') this.sunGlow(P.sunDir, preset === 'war' ? '#ff7a40' : '#ffcf8a');
    this.atmos({ night: 'firefly', golden: 'dust', sunrise: 'dust', dusk: 'dust', war: 'ash', noon: 'dust', grey: 'dust' }[preset]);
    return P;
  }
  softDot() {
    return this.canvasTex('softdot', 64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  }
  sunGlow(dir, col) {
    const d = new THREE.Vector3(...dir).normalize();
    for (const [sc, op] of [[260, 0.9], [700, 0.35]]) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.softDot(), color: col, transparent: true, opacity: op, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
      sp.position.copy(d.clone().multiplyScalar(1300)); sp.scale.set(sc, sc, 1); this.scene.add(sp);
    }
  }
  // camera-following particles: dust motes / ash / fireflies / rain
  atmos(kind = 'dust', n = 700) {
    if (!kind) return;
    const cfg = { dust: ['#ffe2b0', 0.18, 0.6, 0.15], ash: ['#ffb070', 0.22, 0.9, -0.35], firefly: ['#ffd76a', 0.3, 0.9, 0.05], rain: ['#cfe0ff', 0.12, 0.5, -8] }[kind];
    const [col, size, op, vy] = cfg, B = [60, 34, 60];
    const pos = new Float32Array(n * 3), base = [];
    for (let i = 0; i < n; i++) base.push([rnd() * B[0], rnd() * B[1], rnd() * B[2], rnd()]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { col: { value: new THREE.Color(col) }, op: { value: op }, size: { value: size }, ph: { value: this.renderer.getPixelRatio() * H } },
      vertexShader: `uniform float size, ph; varying float vFade; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); float d = -mv.z;
        vFade = smoothstep(2.0, 6.0, d) * (1.0 - smoothstep(25.0, 34.0, d)); gl_PointSize = min(40.0, size * ph * 0.5 / max(d, 0.1)); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 col; uniform float op; varying float vFade; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, r); a *= a; if (a < 0.01) discard; gl_FragColor = vec4(col * a * op * vFade, 1.0); }` });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; this.scene.add(pts);
    const wrap = (v, b) => ((v % b) + b) % b - b / 2;
    this.updaters.push((t, sec) => { const c = this.camera.position;
      base.forEach(([x, y, z, r], i) => { pos[i * 3] = c.x + wrap(x + Math.sin(sec * 0.6 + r * 20) * 1.5 + sec * 0.8, B[0]); pos[i * 3 + 1] = c.y + wrap(y + sec * vy * (0.6 + r), B[1]); pos[i * 3 + 2] = c.z + wrap(z + Math.cos(sec * 0.5 + r * 13) * 1.5, B[2]); });
      g.attributes.position.needsUpdate = true; if (kind === 'firefly') m.uniforms.op.value = op * (0.7 + 0.3 * Math.sin(sec * 3)); });
  }

  godrays(dir, col, n = 7) {
    if (globalThis.NO_GODRAYS) return;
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
    if (!this._cyGeo) { const ge = new THREE.IcosahedronGeometry(1, 2); const p = ge.attributes.position;
      for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const k = 1 + 0.12 * Math.sin(v.x * 7 + v.y * 5) * Math.cos(v.z * 6 - v.y * 4) + (rnd() - 0.5) * 0.06; p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
      ge.computeVertexNormals(); this._cyGeo = ge; this._cyMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: TX.grass([1, 1]), roughness: 0.9 }); }
    const mat = this._cyMat.clone(); mat.color = new THREE.Color().setHSL(0.26 + rnd() * 0.05, 0.45, 0.32 + rnd() * 0.06);
    // stacked foliage clumps tapering to a point, slight lean
    const n = 7, lean = (rnd() - 0.5) * 0.06;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), r = h * 0.17 * (1 - u * 0.75) * (0.9 + rnd() * 0.2);
      const m = new THREE.Mesh(this._cyGeo, mat); m.scale.set(r, h * 0.13 * (1 - u * 0.3), r); m.position.set(lean * u * h + (rnd() - 0.5) * 0.3, 1.2 + u * h * 0.82, (rnd() - 0.5) * 0.3); m.rotation.y = rnd() * 6; g.add(m); }
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.6, 6), this.mat('#5a3d26')); tr.position.y = 0.6; g.add(tr);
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
  // ---------- Sculta-built models (engine/models/*.glb, made by ../models/*_gen.py) ----------
  async loadModels(names = ['taj', 'b52', 'mk39', 'switch', 'pine', 'oak', 'corn', 'barn', 'farmhouse', 'fence', 'tractor', 'typewriter', 'desklamp', 'chalkboard', 'compass', 'stamp', 'filecab', 'surveypole', 'crane', 'armytruck', 'cockpit']) {
    this.models = this.models || {};
    const L = new GLTFLoader();
    for (const n of names) { try { this.models[n] = (await L.loadAsync(`/models/${n}.glb`)).scene; } catch (e) { console.warn('model', n, 'not loaded'); } }
  }
  // planar UVs from the dominant normal axis (Sculta GLBs carry no UVs)
  boxUV(geo, s = 0.05) {
    if (geo.userData.boxUV) return; const p = geo.attributes.position, nrm = geo.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(nrm.getX(i)), ay = Math.abs(nrm.getY(i)), az = Math.abs(nrm.getZ(i));
      const [u, v] = ay >= ax && ay >= az ? [p.getX(i), p.getZ(i)] : ax >= az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
      uv[i * 2] = u * s; uv[i * 2 + 1] = v * s; }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.userData.boxUV = true;
  }
  tajModel(glow = 0) {
    const src = this.models && this.models.taj; if (!src) return null;
    const g = src.clone(true);
    const marble = this.mat('#ffffff', { map: TX.marble([1, 1]), roughness: 0.55, emissive: new THREE.Color('#9fb6ff'), emissiveIntensity: glow });
    const plinth = this.mat('#ffffff', { map: TX.marble([1, 1]), color: '#efe8dc', roughness: 0.65 });
    const shade = this.mat('#ffffff', { map: TX.marble([1, 1]), color: '#7d7470', roughness: 0.9 });
    const gold = this.mat('#e8b04a', { metalness: 0.85, roughness: 0.3 });
    g.traverse(o => { if (!o.isMesh) return; const n = (o.material && o.material.name) || '';
      this.boxUV(o.geometry, n === 'shade' ? 0.12 : 0.045);
      o.material = n === 'gold' ? gold : n === 'shade' ? shade : n === 'plinth' ? plinth : marble;
      o.castShadow = true; o.receiveShadow = true; });
    return g;
  }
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
    const mdl = this.tajModel(glow);
    if (mdl) { T.clear(); T.add(mdl); this.domeY = 30.5; this.domeModel = true; } else this.domeModel = false;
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
  // the Sculta dome's profile (same formula as models/taj_gen.py), relative to the dome base
  sculptDomeProfile(k = 1) { const pr = []; for (let i = 0; i <= 32; i++) { const t = i / 32; let r;
      if (t < 0.35) r = 10.2 + 2.4 * Math.sin(t / 0.35 * Math.PI / 2); else { const u = (t - 0.35) / 0.65; r = 12.6 * Math.pow(Math.cos(u * Math.PI / 2), 0.85) * (1 - 0.25 * u); }
      pr.push(new THREE.Vector2(Math.max(0.05, r) * k + (t < 0.95 ? 0.5 : 0), t * 26 * (k > 1 ? 1.02 : 1))); } return pr; }
  cloth(color = '#3f6b3a') {
    const prof = this.domeModel ? this.sculptDomeProfile(1.06) : this.onionProfile(1.08).map((v, i) => new THREE.Vector2(v.x + (i === 0 ? 1.5 : 0), v.y));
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
  // Rigged 2D characters: head, torso, two arms, two legs and a prop are
  // separate lit planes in a camera-facing group, so they can walk, run,
  // gesture, blink and talk.
  // o: {type, expr, pose, prop, h, pos, flip, bob, move:[from,to], walk, run,
  //     wave (arm shake), talk (true | [t0,t1]), swap:[{t, expr, pose, prop}], face}
  partTex(key, fn) {
    if (!this.texCache.has(key)) { const r = fn(); if (!r) { this.texCache.set(key, null); return null; }
      if (key.includes('|torso')) shadeSprite(r.canvas);
      const t = new THREE.CanvasTexture(r.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; r.tex = t; this.texCache.set(key, r); }
    return this.texCache.get(key);
  }
  char(o) {
    if (this.real3d || o.real) return char3d(this, o);
    const { pos = [0, 0, 0], h = 4, flip = false, bob = 0.03, face = true } = o;
    const k = h / CH, me = this;
    const root = new THREE.Group(); root.position.set(...pos); this.scene.add(root);
    const inner = new THREE.Group(); root.add(inner); if (flip) inner.scale.x = -1;
    if (o.shadow !== false) { const sh = new THREE.Mesh(new THREE.CircleGeometry(h * 0.16, 24), new THREE.MeshBasicMaterial({ map: this.softDot(), color: '#000000', transparent: true, opacity: 0.55, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.55; sh.position.y = 0.012; sh.renderOrder = -1; root.add(sh); }
    const mats = [];
    const mkMat = (tex, glow = o.glow ?? 0.2) => { const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color('#ffffff'), emissiveIntensity: glow, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, color: '#efe6de' }); mats.push(m); return m; };
    const part = (r, z) => { // plane positioned so r.pivot is at the group origin
      const [x0, y0, x1, y1] = r.box, g = new THREE.PlaneGeometry((x1 - x0) * k, (y1 - y0) * k);
      g.translate(((x0 + x1) / 2 - r.pivot[0]) * k, (r.pivot[1] - (y0 + y1) / 2) * k, z * h * 0.004);
      const m = new THREE.Mesh(g, mkMat(r.tex)); m.castShadow = true; return m; };
    const grp = (parent, x, y) => { const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g); return g; };
    const lookKey = o.look ? JSON.stringify(o.look) : '';
    const P = (name, extra = {}) => { const oo = { type: o.type, expr: o.expr, pose: o.pose, prop: o.prop, look: o.look, ...extra };
      const key = [oo.type, lookKey, name, name === 'head' ? oo.expr : '', name === 'head' ? !!oo.blink + '' + !!oo.talk + (oo.gaze ? oo.gaze.join(',') : '') : '', name.startsWith('arm') ? oo.pose : '', name === 'prop' ? oo.prop : ''].join('|');
      return this.partTex(key, () => drawPart(name, oo)); };
    const [hx, hy] = RIG.hips;
    const hips = grp(inner, 0, (CH - hy) * k);
    const legs = ['legL', 'legR'].map((n, i) => { const j = i ? RIG.hipR : RIG.hipL; const g = grp(hips, (j[0] - hx) * k, (hy - j[1]) * k); g.add(part(P(n), 0)); return g; });
    const torso = grp(hips, 0, 0); torso.add(part(P('torso'), 1));
    const neck = grp(torso, 0, (hy - RIG.neck[1]) * k);
    const headR = P('head'); const headMesh = part(headR, 3); neck.add(headMesh);
    const FRONT = ['hands_head', 'salute', 'scratch', 'shield', 'cower', 'yoke', 'fists', 'clipboard', 'tap', 'grip', 'shovel'];
    const arms = ['armL', 'armR'].map((n, i) => { const j = i ? RIG.shR : RIG.shL; const g = grp(torso, (j[0] - hx) * k, (hy - j[1]) * k);
      const m = part(P(n + '_up'), 2); const el = grp(g, 0, -RIG.armLen / 2 * k); const lo = part(P(n + '_lo'), 2.2); el.add(lo);
      if (FRONT.includes(o.pose)) { m.position.z = 2 * h * 0.004; el.position.z = 2 * h * 0.004; }
      g.add(m); g.userData.mesh = m; g.userData.lo = lo; g.userData.el = el; return g; });
    const hand = grp(arms[1].userData.el, 0, -RIG.armLen / 2 * k);
    let propMesh = null, propR = null;
    const setProp = (pr) => { if (propMesh) { hand.remove(propMesh); propMesh = null; } if (!pr) return; propR = P('prop', { prop: pr }); if (!propR) return;
      propMesh = part(propR, 5); hand.add(propMesh); if (propR.glow) { propMesh.material.emissiveIntensity = 1.2; } };
    setProp(o.prop);
    // timeline of expression/pose/prop changes
    const tl = [{ t: -1, expr: o.expr, pose: o.pose, prop: o.prop }];
    tl[0].gaze = o.gaze || null; tl[0].lookAt = o.lookAt || null;
    for (const sw of o.swap || []) { const prev = tl[tl.length - 1]; tl.push({ t: sw.t, expr: sw.expr ?? prev.expr, pose: sw.pose ?? prev.pose, prop: sw.prop !== undefined ? sw.prop : prev.prop,
      gaze: sw.gaze !== undefined ? sw.gaze : (sw.lookAt ? null : prev.gaze), lookAt: sw.lookAt !== undefined ? sw.lookAt : (sw.gaze ? null : prev.lookAt) }); }
    const phase = rnd() * 6.28, blinkP = 2.6 + rnd() * 1.6;
    const moving = !!(o.move || o.walk || o.run), fast = !!o.run;
    let curExpr = null, curPose = o.pose, curProp = o.prop, curHead = headR;
    const setTex = (mesh, r) => { if (mesh.material.map !== r.tex) { mesh.material.map = r.tex; mesh.material.emissiveMap = r.tex; mesh.material.needsUpdate = true; } };
    const spr = { mesh: root, update: (t, sec) => {
      if (face) { const c = this.camera.position; root.rotation.y = Math.atan2(c.x - root.position.x, c.z - root.position.z); }
      let gaitDist = sec * (fast ? 3.4 : 1.2) * h / 1.8;
      if (o.move) { const [a, b] = o.move; const e = fast || o.linear ? t : ease.inout(t); root.position.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e));
        const D = Math.hypot(b[0] - a[0], b[2] - a[2]); gaitDist = D * e;
        const cr = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion); const sx = (b[0] - a[0]) * cr.x + (b[2] - a[2]) * cr.z; if (Math.abs(sx) > 0.05) inner.scale.x = sx < 0 ? -1 : 1; }
      let cur = tl[0], prev = tl[0]; for (const e of tl) if (t >= e.t) { prev = cur; cur = e; }
      // head: expression + blink + talk
      const blink = ((sec + phase) % blinkP) < 0.12 && !['shocked', 'panic', 'gritpanic'].includes(cur.expr);
      const talkOn = o.talk === true || (Array.isArray(o.talk) && t >= o.talk[0] && t <= o.talk[1]);
      const talk = talkOn && Math.sin(sec * 21 + phase) * Math.sin(sec * 6.3) > -0.1;
      let gz = cur.gaze;
      if (cur.lookAt) { const la = typeof cur.lookAt === 'function' ? cur.lookAt(t, sec) : cur.lookAt; const tp = new THREE.Vector3(...la).project(this.camera), hp = new THREE.Vector3(); headMesh.getWorldPosition(hp); hp.project(this.camera);
        let dx = (tp.x - hp.x) * (inner.scale.x < 0 ? -1 : 1), dy = tp.y - hp.y; const L = Math.hypot(dx, dy) || 1; const m = Math.min(1, L * 6); gz = [dx / L * m, -dy / L * m]; }
      if (gz) gz = [Math.round(gz[0] * 3) / 3, Math.round(gz[1] * 3) / 3];
      const hr = P('head', { expr: cur.expr, blink, talk, gaze: gz }); setTex(headMesh, hr);
      if (cur.prop !== curProp) { curProp = cur.prop; setProp(curProp); }
      // arms: tween between poses
      const a1 = poseAngles(cur.pose), a0 = poseAngles(cur === tl[0] ? cur.pose : prev.pose);
      const u = cur === tl[0] ? 1 : ease.out(Math.min(1, (t - cur.t) / 0.1));
      if (cur.pose !== curPose) { curPose = cur.pose; arms.forEach((g, i) => { setTex(g.userData.mesh, P((i ? 'armR' : 'armL') + '_up', { pose: cur.pose })); setTex(g.userData.lo, P((i ? 'armR' : 'armL') + '_lo', { pose: cur.pose }));
        const zf = (FRONT.includes(cur.pose) ? 2 : 0) * h * 0.004; g.userData.mesh.position.z = zf; g.userData.el.position.z = zf; }); }
      const b1 = poseBends(cur.pose), b0 = poseBends(cur === tl[0] ? cur.pose : prev.pose);
      arms.forEach((g, i) => { g.userData.el.rotation.z = lerp(b0[i], b1[i], u) + Math.sin(sec * 2.3 + phase + i * 1.7) * 0.04 + (cur.pose === 'tap' && i ? Math.max(0, Math.sin(sec * 9)) * 0.25 : 0) + (cur.pose === 'scratch' && i ? Math.sin(sec * 14) * 0.12 : 0); });
      // planted-foot gait: the stance foot stays fixed on the ground while the hip passes over it
      const legL = 370 * k, gA = fast ? 0.62 : 0.4, stepLen = 2 * legL * Math.sin(gA);
      const steps = gaitDist / stepLen + phase / Math.PI, stepN = Math.floor(steps), stepU = steps - stepN;
      const stanceAng = Math.asin(Math.sin(gA) * (1 - 2 * stepU));
      const swingU = stepU * stepU * (3 - 2 * stepU), swingAng = -Math.asin(Math.sin(gA) * (1 - 2 * swingU));
      const sw = Math.cos(Math.PI * steps), work = cur.pose === 'work';
      arms.forEach((g, i) => {
        let ang = lerp(a0[i], a1[i], u) + Math.sin(sec * 1.9 + phase + i) * 0.05;
        if (moving && (cur.pose === 'down' || cur.pose === 'hold')) ang += (i ? 1 : -1) * sw * (fast ? 0.7 : 0.35);
        if (o.wave) ang += Math.sin(sec * 11 + phase + i * 2.1) * 0.28;
        if (work) ang += Math.sin(sec * 2.2 + i) * 0.1 + Math.sin(sec * 43 + i) * 0.025;
        g.rotation.z = ang;
      });
      if (propMesh && propR && propR.upright) propMesh.rotation.z = -arms[1].rotation.z - torso.rotation.z + Math.sin(sec * 3 + phase) * 0.08;
      if (propMesh && curProp === 'bamboo' && cur.pose === 'carry') propMesh.rotation.z = -arms[1].rotation.z + Math.PI / 2 - 0.1;
      // legs, body bounce, breathing, head sway
      if (moving) { const st = stepN % 2; legs[st].rotation.z = stanceAng; legs[1 - st].rotation.z = swingAng;
        const lift = fast ? Math.sin(Math.PI * stepU) * h * 0.035 : 0;   // flight phase when running
        hips.position.y = (CH - hy) * k - legL * (1 - Math.cos(stanceAng)) + lift;
        hips.rotation.z = (st ? 1 : -1) * Math.sin(Math.PI * stepU) * 0.025;
        torso.rotation.z = -(fast ? 0.16 : 0.05) * (o.lean ?? 1) + Math.cos(Math.PI * 2 * stepU) * 0.012; }
      else if (work) { legs[0].rotation.z = 0.12; legs[1].rotation.z = -0.12; hips.position.y = (CH - hy) * k - h * 0.02; hips.rotation.z = 0; torso.rotation.z = -0.12 + Math.sin(sec * 2.2) * 0.03 + Math.sin(sec * 47) * 0.006; }
      else { const ws = Math.sin(sec * 0.6 + phase); legs[0].rotation.z = 0.04 + Math.max(0, ws) * 0.05; legs[1].rotation.z = -0.04 + Math.min(0, ws) * 0.05; hips.position.y = (CH - hy) * k - Math.abs(ws) * h * 0.004; hips.rotation.z = ws * 0.025; torso.rotation.z = -ws * 0.02 + Math.sin(sec * 1.1 + phase) * 0.012; }
      torso.scale.y = 1 + Math.sin(sec * 2.4 + phase) * 0.012;
      neck.rotation.z = Math.sin(sec * 1.5 + phase) * 0.05 + (talk ? Math.sin(sec * 9) * 0.03 : 0);
      neck.position.y = (hy - RIG.neck[1]) * k + Math.sin(sec * 2.4 + phase) * h * 0.003;
      const s = 1 + Math.sin(sec * 5 + phase) * bob * 0.5; inner.scale.y = s;
    } };
    root.userData.hand = hand; this.sprites.push(spr); return root;
  }
  crowd(n, { center = [0, 0, 0], spread = [20, 10], types = ['worker'], h = 3, prop = null, pose = 'down', expr = 'neutral', move = null, run = false, scatter = 0, talk = false, wave = false } = {}) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = [center[0] + (rnd() - 0.5) * spread[0], center[1], center[2] + (rnd() - 0.5) * spread[1]];
      const type = types[i % types.length];
      const ex = Array.isArray(expr) ? expr[i % expr.length] : expr;
      const po = Array.isArray(pose) ? pose[i % pose.length] : pose;
      const pr = Array.isArray(prop) ? prop[i % prop.length] : prop;
      let mv = null;
      if (move) { const m = [move[0] + (rnd() - 0.5) * scatter, move[1], move[2] + (rnd() - 0.5) * scatter * 0.5]; mv = [p, [p[0] + m[0], p[1] + m[1], p[2] + m[2]]]; }
      out.push(this.char({ type, expr: ex, pose: po, prop: pr, h: h * (0.88 + rnd() * 0.24), pos: p, bob: run ? 0 : 0.04, flip: mv ? mv[1][0] < p[0] : rnd() > 0.5,
        move: mv, run, walk: !!mv && !run, linear: run, talk, wave }));
    }
    return out;
  }

  // ---------- props / sets ----------
  // detailed WW2 twin-engine bomber, nose toward +z. Returns the outer group;
  // an inner group banks and bobs. opts: {col, trail, bombs: true}
  bomber({ col = '#5d6a45', belly = '#a9ad9c', trail = true } = {}) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const panel = this.canvasTex('panel' + col, 512, 512, (c, w, h) => {
      c.fillStyle = col; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,230'},${0.04 + rnd() * 0.06})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 60, 10 + rnd() * 30, rnd() * 3, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(20,20,15,0.45)'; c.lineWidth = 2;
      for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = 0; y < h; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.fillStyle = 'rgba(20,20,15,0.5)'; for (let x = 4; x < w; x += 8) for (let y = 0; y < h; y += 42) c.fillRect(x, y + 4, 2, 2);
      c.fillStyle = 'rgba(200,200,190,0.35)'; for (let i = 0; i < 120; i++) c.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 8, 2); // chipped paint
    }, [2, 2]);
    const m = new THREE.MeshStandardMaterial({ map: panel, metalness: 0.35, roughness: 0.55 });
    const mb = new THREE.MeshStandardMaterial({ color: belly, metalness: 0.3, roughness: 0.6 });
    const glass = new THREE.MeshStandardMaterial({ color: '#9ec4d6', metalness: 0.6, roughness: 0.08, transparent: true, opacity: 0.75, envMapIntensity: 1.5 });
    const dark = this.mat('#1e1e1c', { roughness: 0.6 });
    // fuselage: lathe profile along the length, then turned to +z
    const prof = []; for (let i = 0; i <= 24; i++) { const u = i / 24; const r = 1.05 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.04)), 0.55) * (u > 0.8 ? 1 - (u - 0.8) * 3.2 : 1); prof.push(new THREE.Vector2(Math.max(0.12, r), (u - 0.5) * 17)); }
    const fus = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), m); fus.rotation.x = Math.PI / 2; fus.scale.set(1, 1, 0.92); body.add(fus);
    const under = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 9), mb); under.position.set(0, -0.85, 0.6); body.add(under);
    // glass nose with frame
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass); nose.rotation.x = Math.PI / 2; nose.position.z = 8.2; body.add(nose);
    const nf = new THREE.Mesh(new THREE.SphereGeometry(0.64, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1c1c1a', wireframe: true })); nf.rotation.x = Math.PI / 2; nf.position.z = 8.2; body.add(nf);
    // cockpit canopy + dorsal turret
    const can = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.4, 6, 12), glass); can.rotation.x = Math.PI / 2; can.position.set(0, 0.85, 5.2); can.scale.set(1, 1, 0.75); body.add(can);
    const cf = new THREE.Mesh(new THREE.CapsuleGeometry(0.57, 2.4, 3, 6), new THREE.MeshBasicMaterial({ color: '#1c1c1a', wireframe: true })); cf.rotation.x = Math.PI / 2; cf.position.copy(can.position); cf.scale.copy(can.scale); body.add(cf);
    const tur = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass); tur.position.set(0, 0.85, -1.5); body.add(tur);
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), dark); gun.rotation.x = Math.PI / 2.4; gun.position.set(0, 1.2, -2.3); body.add(gun);
    // tapered wings (extruded planform)
    const wingShape = (span, root, tip, sweep) => { const sh = new THREE.Shape(); sh.moveTo(0, -root / 2); sh.lineTo(span, -tip / 2 + sweep); sh.quadraticCurveTo(span + 0.6, sweep, span, tip / 2 + sweep); sh.lineTo(0, root / 2); sh.closePath(); return sh; };
    for (const sx of [-1, 1]) {
      const wg = new THREE.ExtrudeGeometry(wingShape(12.5, 3.8, 1.5, -0.6), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
      wg.rotateX(Math.PI / 2); const w = new THREE.Mesh(wg, m); w.scale.x = sx; w.position.set(0, -0.15, 1.6); w.rotation.z = sx * 0.05; body.add(w);
      const st = new THREE.ExtrudeGeometry(wingShape(4.2, 1.9, 0.9, -0.3), { depth: 0.14, bevelEnabled: false }); st.rotateX(Math.PI / 2);
      const s2 = new THREE.Mesh(st, m); s2.scale.x = sx; s2.position.set(0, 0.25, -7.2); body.add(s2);
      // roundels: red disc with white ring on wing tops and fuselage
      const rd = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), new THREE.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.7 })); rd.rotation.x = -Math.PI / 2; rd.position.set(sx * 9, 0.2, 1.4); body.add(rd);
      const rr2 = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), new THREE.MeshStandardMaterial({ color: '#c8202a', roughness: 0.6 })); rr2.rotation.x = -Math.PI / 2; rr2.position.set(sx * 9, 0.21, 1.4); body.add(rr2);
      const fr = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshStandardMaterial({ color: '#c8202a', roughness: 0.6 })); fr.rotation.y = sx * Math.PI / 2; fr.position.set(sx * 0.98, 0.1, -3.5); body.add(fr);
      // engine nacelle, cowling, spinner, 3-blade prop + blur disc, exhaust
      const ex = sx * 4.3;
      const nac = new THREE.Mesh(new THREE.LatheGeometry([0.1, 0.55, 0.68, 0.7, 0.62, 0.4, 0.1].map((r, i) => new THREE.Vector2(r, i * 0.9 - 2.7)), 16), m); nac.rotation.x = Math.PI / 2; nac.position.set(ex, -0.2, 2.2); body.add(nac);
      const cowl = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.12, 8, 20), dark); cowl.position.set(ex, -0.2, 4.95); body.add(cowl);
      const spin = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 12), this.mat('#d8d4c8', { metalness: 0.6, roughness: 0.3 })); spin.rotation.x = Math.PI / 2; spin.position.set(ex, -0.2, 5.4); body.add(spin);
      const prop = new THREE.Group(); prop.position.set(ex, -0.2, 5.2); body.add(prop);
      for (let k = 0; k < 3; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.7, 0.05), dark); bl.position.y = 0.85; const piv = new THREE.Group(); piv.rotation.z = k * Math.PI * 2 / 3; piv.add(bl); prop.add(piv); }
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.75, 32), new THREE.MeshBasicMaterial({ color: '#202020', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); disc.position.set(ex, -0.2, 5.25); body.add(disc);
      this.updaters.push((t, s) => { prop.rotation.z = s * 47; });
      if (trail) { const tg = new THREE.CylinderGeometry(0.05, 0.55, 26, 10, 1, true); tg.rotateX(Math.PI / 2);
        const tr = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#8a8478', transparent: true, opacity: 0.16, depthWrite: false, fog: true })); tr.position.set(ex, -0.2, -13); body.add(tr); }
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 1.2), dark); leg.position.set(ex, -0.9, 2.2); body.add(leg);
    }
    // tail fin
    const fs2 = new THREE.Shape(); fs2.moveTo(0, 0); fs2.lineTo(2.6, 0); fs2.quadraticCurveTo(0.8, 1.2, 0.6, 2.8); fs2.lineTo(-0.3, 2.8); fs2.quadraticCurveTo(-0.6, 1.2, 0, 0);
    const fg2 = new THREE.ExtrudeGeometry(fs2, { depth: 0.14, bevelEnabled: false }); fg2.rotateY(Math.PI / 2); fg2.rotateY(Math.PI);
    const fin = new THREE.Mesh(fg2, m); fin.position.set(-0.07, 0.4, -6.4); body.add(fin);
    g.traverse(o2 => { if (o2.isMesh) { o2.castShadow = true; } });
    const ph = rnd() * 9;
    this.updaters.push((t, s) => { body.rotation.z = Math.sin(s * 0.9 + ph) * 0.05; body.position.y = Math.sin(s * 1.3 + ph) * 0.35; body.rotation.x = Math.sin(s * 0.7 + ph) * 0.02; });
    this.scene.add(g); return g;
  }
  // falling bombs from a moving plane: times = shot-progress values when they drop
  bombs(plane, times = [0.2, 0.3, 0.4], { ground = 0, speed = 1 } = {}) {
    const bm = this.mat('#2a2a26', { metalness: 0.5, roughness: 0.4 });
    for (const t0 of times) {
      const b = new THREE.Group(); const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.1, 4, 10), bm); b.add(c);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.4), bm); fin.position.y = 0.75; b.add(fin); const fin2 = fin.clone(); fin2.rotation.y = Math.PI / 2; b.add(fin2);
      b.visible = false; this.scene.add(b); let p0 = null, sec0 = 0;
      this.updaters.push((t, s) => { if (t < t0) { b.visible = false; p0 = null; return; }
        if (!p0) { p0 = new THREE.Vector3(); plane.getWorldPosition(p0); sec0 = s; }
        const dt = (s - sec0) * speed; const y = p0.y - 0.5 - 9.8 * dt * dt * 1.6; if (y < ground) { b.visible = false; return; }
        b.visible = true; b.position.set(p0.x + dt * 10, y, p0.z); b.rotation.z = -0.3 - dt * 0.8; });
    }
  }
  // explosion at shot-progress t0: flash, fireball, smoke column, debris
  explosion(x, y, z, t0, s = 1) {
    const puff = TX.puff();
    const flashL = new THREE.PointLight('#ffb050', 0, 90 * s, 1.4); flashL.position.set(x, y + 4 * s, z); this.scene.add(flashL);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 1, fog: false })); ball.position.set(x, y + 1, z); ball.visible = false; this.scene.add(ball);
    const smoke = []; for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: i < 4 ? '#ff8a3a' : '#3a332e', transparent: true, opacity: 0, depthWrite: false })); this.scene.add(sp); smoke.push([sp, rnd(), rnd(), rnd()]); }
    const deb = []; for (let i = 0; i < 18; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.3 * s, 0.2 * s, 0.25 * s), this.mat(i % 2 ? '#5a4632' : '#2a2420')); d.visible = false; this.scene.add(d); deb.push([d, (rnd() - 0.5) * 2, 0.6 + rnd(), (rnd() - 0.5) * 2]); }
    let sec0 = null;
    this.updaters.push((t, sec) => {
      if (t < t0) { sec0 = null; ball.visible = false; flashL.intensity = 0; smoke.forEach(([sp]) => sp.material.opacity = 0); deb.forEach(([d]) => d.visible = false); return; }
      if (sec0 === null) sec0 = sec; const e = sec - sec0;
      ball.visible = e < 0.5; ball.scale.setScalar((1 + e * 14) * s); ball.material.opacity = Math.max(0, 1 - e * 2); ball.material.color.setHSL(0.1 - e * 0.1, 1, 0.7 - e * 0.5);
      flashL.intensity = Math.max(0, 1 - e * 2.2) * 1500 * s;
      smoke.forEach(([sp, a, b2, c], i) => { const k = Math.min(1, e * 1.5); sp.position.set(x + (a - 0.5) * 8 * s * k, y + (1 + e * (3 + b2 * 6)) * s * (1 + i * 0.15), z + (c - 0.5) * 6 * s * k);
        const sc = (3 + e * 8 + i * 0.6) * s; sp.scale.set(sc, sc, 1); sp.material.opacity = i < 4 ? Math.max(0, 0.95 - e * 1.6) : Math.min(0.85, e * 3) * Math.max(0.3, 1 - e * 0.2); });
      deb.forEach(([d, vx, vy, vz]) => { d.visible = true; d.position.set(x + vx * e * 12 * s, y + Math.max(0, (vy * 14 * e - 9.8 * e * e) * s), z + vz * e * 12 * s); d.rotation.set(e * 9 * vx, e * 7, e * 5 * vz); });
    });
  }
  // anti-aircraft flak bursts popping in the sky
  flak(center, n = 12, spread = [120, 40, 60]) {
    const puff = TX.puff();
    for (let i = 0; i < n; i++) {
      const t0 = rnd() * 0.85, p = [center[0] + (rnd() - 0.5) * spread[0], center[1] + (rnd() - 0.5) * spread[1], center[2] + (rnd() - 0.5) * spread[2]];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#1c1a1a', transparent: true, opacity: 0, depthWrite: false })); sp.position.set(...p); this.scene.add(sp);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#ffcf6a', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); fl.position.set(...p); this.scene.add(fl);
      this.updaters.push((t) => { const e = (t - t0) * 3; if (e < 0) { sp.material.opacity = 0; fl.material.opacity = 0; return; }
        const sc = 4 + Math.min(1, e) * 8; sp.scale.set(sc, sc, 1); sp.material.opacity = Math.min(0.9, e * 6) * Math.max(0.5, 1 - e * 0.15);
        fl.scale.set(sc * 0.9, sc * 0.9, 1); fl.material.opacity = Math.max(0, 1 - e * 4); });
    }
  }
  // rising smoke column (sprites)
  smoke(x, z, { h = 30, n = 12, col = '#2e2926', s = 1 } = {}) {
    const puff = TX.puff(); const sp = [];
    for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: col, transparent: true, opacity: 0.6, depthWrite: false })); this.scene.add(m); sp.push([m, i / n, rnd()]); }
    this.updaters.push((t, sec) => sp.forEach(([m, u0, r]) => { const u = (u0 + sec * 0.12) % 1; m.position.set(x + Math.sin(u * 4 + r * 6) * 2 * s + u * 8 * s, u * h * s + 2, z + (r - 0.5) * 3); const sc = (4 + u * 14) * s; m.scale.set(sc, sc, 1); m.material.opacity = 0.7 * Math.sin(Math.PI * u); }));
  }
  house(x, z, w, d, h, col) {
    const g = new THREE.Group(), lit = this.preset === 'night' || this.preset === 'war';
    this._hm = this._hm || {};
    const M = (k, f) => this._hm[k + this.preset] || (this._hm[k + this.preset] = f());
    const wall = M('w' + col, () => this.mat('#ffffff', { map: TX.plaster(col, [1, 1]) }));
    const trim = M('trim', () => this.mat('#efe2c8')), wood = M('wood', () => this.mat('#ffffff', { map: TX.wood([0.5, 0.5]), color: '#8a5a3a' }));
    const winM = M('win', () => new THREE.MeshBasicMaterial({ color: lit ? '#ffb85c' : '#2a2220', fog: false }));
    const shut = M('shut' + (col.length), () => this.mat(['#3f6b5a', '#2f5a7a', '#7a3a2a', '#5a6a3a'][col.length % 4]));
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wall); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const par = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.5, d + 0.3), trim); par.position.y = h + 0.25; g.add(par);
    const chajja = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.15, 0.8), trim); chajja.position.set(0, Math.min(h - 0.6, 3.2), d / 2 + 0.35); g.add(chajja);
    // front + one side: windows with frames and shutters
    for (const side of [0, 1]) for (let yy = 1.6; yy < h - 0.8; yy += 2.4) for (let xx = -(side ? d : w) / 2 + 1; xx < (side ? d : w) / 2 - 0.5; xx += 1.9) {
      if (rnd() < 0.3) continue;
      const wg = new THREE.Group();
      const wi = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), rnd() < 0.7 ? winM : M('dk', () => new THREE.MeshBasicMaterial({ color: '#2a2220' }))); wg.add(wi);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.12), trim); fr.position.y = -0.6; wg.add(fr); const fr2 = fr.clone(); fr2.position.y = 0.62; wg.add(fr2);
      if (rnd() < 0.5) for (const sx of [-1, 1]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.1, 0.06), shut); sh.position.set(sx * 0.62, 0, 0.03); sh.rotation.y = sx * 0.5; wg.add(sh); }
      if (side) { wg.position.set(w / 2 + 0.02, yy, xx + 0.4); wg.rotation.y = Math.PI / 2; } else wg.position.set(xx + 0.4, yy, d / 2 + 0.02);
      g.add(wg);
    }
    // arched door
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2), wood); door.position.set((rnd() - 0.5) * (w - 2), 1, d / 2 + 0.03); g.add(door);
    // awning or balcony
    if (rnd() < 0.45) { const aw = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w - 0.5, 3), 0.1, 1.4), M('aw' + (col.length % 3), () => this.mat(['#c0392b', '#d9a520', '#2f7a6a'][col.length % 3]))); aw.position.set(door.position.x, 2.4, d / 2 + 0.7); aw.rotation.x = 0.25; g.add(aw); }
    else if (h > 5) { const bal = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 1), trim); bal.position.set(0, 3.6, d / 2 + 0.5); g.add(bal);
      for (let k = -1; k <= 1; k += 0.25) { const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), wood); r2.position.set(k, 4, d / 2 + 0.95); g.add(r2); } }
    // rooftop: water tank, small chattri or clothesline
    const roll = rnd();
    if (roll < 0.3) { const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 10), M('tank', () => this.mat('#2a2a2a'))); tk.position.set(w / 4, h + 1.1, 0); g.add(tk); }
    else if (roll < 0.5) { const dm = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), trim); dm.position.set(-w / 4, h + 2.1, -d / 4); g.add(dm);
      for (const [px, pz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.12), trim); pl.position.set(-w / 4 + px, h + 1.3, -d / 4 + pz); g.add(pl); } }
    else if (roll < 0.7) { const cl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.02, 0.02), wood); cl.position.set(0, h + 1.5, 0); g.add(cl);
      for (let k = 0; k < 3; k++) { const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), M('cl' + k, () => this.mat(['#d94a4a', '#f2c24b', '#4a86b5'][k], { side: THREE.DoubleSide }))); cloth.position.set(-w * 0.3 + k * w * 0.3, h + 1.05, 0); g.add(cloth); } }
    g.position.set(x, 0, z); g.rotation.y = (rnd() - 0.5) * 0.15; return this.add(g);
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
      // curtains + a dusty light shaft from the window
      for (const zz of [-3.6, 1.6]) { const cu = new THREE.Mesh(new THREE.BoxGeometry(0.15, 6.5, 1.3), this.mat(night ? '#3a2a4a' : '#8a2a2a')); cu.position.set(-9.6, 6.6, zz); g.add(cu); }
      const sg = new THREE.CylinderGeometry(2.2, 4.5, 16, 4, 1, true); sg.translate(0, -8, 0);
      const shaft = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: night ? '#8fa8ff' : '#ffe2a8', transparent: true, opacity: night ? 0.05 : 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      shaft.position.set(-9.5, 7.5, -1); shaft.rotation.z = -1.0; shaft.rotation.y = 0.1; g.add(shaft);
    }
    // bookshelf, picture frames, rug, cabinet, skirting, hanging bulb
    const wood = this.mat('#ffffff', { map: TX.wood([1, 1]), color: '#7a4e30' });
    const shelf = new THREE.Group(); shelf.position.set(9.2, 0, -4);
    const sb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 9, 4.5), wood); sb.position.y = 4.5; shelf.add(sb);
    const bookCols = ['#7a2a2a', '#2a4a6a', '#3a5a2a', '#8a6a2a', '#4a2a4a', '#2a2a2a', '#9a4a2a'];
    for (let r2 = 0; r2 < 4; r2++) { let zz = -2; while (zz < 1.9) { const bw = 0.18 + rnd() * 0.22, bh = 1.2 + rnd() * 0.6;
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.9, bh, bw), this.mat(bookCols[Math.floor(rnd() * 7)])); bk.position.set(-0.4, 0.9 + r2 * 2.1 + bh / 2, zz + bw / 2); bk.rotation.x = rnd() < 0.1 ? 0.25 : 0; shelf.add(bk); zz += bw + 0.03; } }
    g.add(shelf);
    for (const [px, py, w2, h2] of [[-5.5, 8.6, 2.2, 1.6], [5.6, 9, 1.6, 2]]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, 0.15), this.mat('#b8862a', { metalness: 0.5, roughness: 0.4 })); fr.position.set(px, py, -7.75); g.add(fr);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(w2 - 0.35, h2 - 0.35), this.mat(rnd() < 0.5 ? '#5a6a4a' : '#7a5a3a')); pic.position.set(px, py, -7.66); g.add(pic); }
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), this.mat('#ffffff', { map: this.canvasTex('rug', 512, 340, (c, w, h) => { c.fillStyle = '#7a1f24'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9a520'; c.lineWidth = 14; c.strokeRect(20, 20, w - 40, h - 40); c.lineWidth = 5; c.strokeRect(45, 45, w - 90, h - 90);
      for (let i = 0; i < 9; i++) { c.save(); c.translate(w / 2, h / 2); c.rotate(i * Math.PI / 4.5); c.fillStyle = i % 2 ? '#1f3a5a' : '#d9a520'; c.beginPath(); c.ellipse(0, -60, 18, 52, 0, 0, 7); c.fill(); c.restore(); }
      for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(0,0,0,${rnd() * 0.12})`; c.fillRect(rnd() * w, rnd() * h, 3, 3); } }) }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.02, 1); g.add(rug);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.4, 1.8), this.mat('#5a6a5a', { metalness: 0.4, roughness: 0.5 })); cab.position.set(-7.5, 2.2, -6.8); g.add(cab);
    for (let k = 0; k < 3; k++) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.1), this.mat('#d8d4c8', { metalness: 0.8, roughness: 0.3 })); hd.position.set(-7.5, 1.2 + k * 1.4, -5.85); g.add(hd); }
    const sk = new THREE.Mesh(new THREE.BoxGeometry(30, 0.6, 0.2), wood); sk.position.set(0, 0.3, -7.75); g.add(sk);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3, 4), this.mat('#222')); cord.position.set(3, 10.5, -1); g.add(cord);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2c8', fog: false })); bulb.position.set(3, 8.9, -1); g.add(bulb);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.7, 14, 1, true), this.mat('#2e5a3a', { side: THREE.DoubleSide })); shade.position.set(3, 9.3, -1); g.add(shade);
    this.add(g); return g;
  }
  desk(x = 0, z = 0) {
    const g = new THREE.Group(); const m = this.mat('#ffffff', { map: TX.wood([1, 1]), roughness: 0.6 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(7, 0.4, 3.2), m); top.position.y = 2.6; g.add(top);
    for (const [a, b] of [[-3.2, -1.4], [3.2, -1.4], [-3.2, 1.4], [3.2, 1.4]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.6, 0.3), m); l.position.set(a, 1.3, b); g.add(l); }
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 1.9), this.mat('#f4ecd8')); p.position.set(-2 + rnd() * 4, 2.82 + i * 0.03, (rnd() - 0.5) * 1.5); p.rotation.y = rnd() - 0.5; g.add(p); }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.4, 1.6, 8), this.mat('#2e5a3a')); lamp.position.set(2.6, 3.6, -0.8); g.add(lamp);
    const lh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.mat('#2e5a3a', { side: THREE.DoubleSide })); lh.position.set(2.4, 4.4, -0.6); lh.rotation.x = 0.4; g.add(lh);
    const ll = new THREE.PointLight('#ffd08a', 12, 8, 1.6); ll.position.set(2.3, 4.0, -0.4); g.add(ll);
    const ph = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.7), this.mat('#1a1a1a', { roughness: 0.3 })); ph.position.set(-2.6, 2.98, 0.6); g.add(ph);
    const rc = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.8, 4, 8), this.mat('#1a1a1a', { roughness: 0.3 })); rc.rotation.z = Math.PI / 2; rc.position.set(-2.6, 3.3, 0.6); g.add(rc);
    const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.35, 10), this.mat('#1a2a4a', { roughness: 0.1 })); ink.position.set(-0.8, 3.0, -0.9); g.add(ink);
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 5), this.mat('#e8d9b0')); pen.position.set(-0.8, 3.4, -0.9); pen.rotation.z = 0.4; g.add(pen);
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
    const spec = this.spec; let c = spec.cam || {}, tc = t;
    // cams: [{until, from, to, ...}, ...] = hard cuts between camera set-ups inside one shot
    if (spec.cams) { let a = 0; for (let i = 0; i < spec.cams.length; i++) { const cc = spec.cams[i], u = cc.until ?? (i + 1) / spec.cams.length;
      if (t <= u || i === spec.cams.length - 1) { c = cc; tc = Math.min(1, Math.max(0, (t - a) / Math.max(1e-4, u - a))); this.camIndex = i; break; } a = u; } }
    this.camT = tc;
    const e = (ease[c.ease || 'inout'])(tc);
    const from = c.from, to = c.to || c.from, look = c.look || [0, 0, 0], lookTo = c.lookTo || look;
    this.camera.fov = lerp(c.fov || 40, c.fovTo || c.fov || 40, e); this.camera.updateProjectionMatrix();
    this.camera.position.set(lerp(from[0], to[0], e), lerp(from[1], to[1], e), lerp(from[2], to[2], e));
    const L = new THREE.Vector3(lerp(look[0], lookTo[0], e), lerp(look[1], lookTo[1], e), lerp(look[2], lookTo[2], e));
    if (c.shake) { const k = c.shake; this.camera.position.x += Math.sin(sec * 37) * k * 0.3; this.camera.position.y += Math.cos(sec * 29) * k * 0.3; L.x += Math.sin(sec * 23) * k; }
    if (c.punch) { const p = Math.max(0, 1 - sec / 0.18); this.camera.fov *= 1 + 0.12 * p; this.camera.updateProjectionMatrix(); }
    // --- cinematic camera layer (opt-in) ---
    let dirBlur = [0, 0]; const shotSecs = this.shotSecs || 3;
    if (c.hh || spec.hh) { const k = c.hh ?? spec.hh, d = this.camera.position.distanceTo(L) * k;
      this.camera.position.x += hnoise(sec * 0.9, 1) * d; this.camera.position.y += hnoise(sec * 0.8, 5) * d * 0.8;
      L.x += hnoise(sec * 0.7, 9) * d * 0.6; L.y += hnoise(sec * 0.75, 13) * d * 0.5; }
    let fovMul = 1;
    for (const im of spec.impacts || []) { const dt = sec - im.at, dur = (im.frames ?? 10) / 30; if (dt < 0 || dt > dur * 1.6) continue;
      const env = Math.exp(-dt / dur * 3.2), a = (im.amp ?? 1) * env * this.camera.position.distanceTo(L) * 0.012;
      this.camera.position.x += Math.sin(dt * 71) * a; this.camera.position.y += Math.cos(dt * 57) * a; L.x += Math.sin(dt * 63 + 1) * a * 0.6;
      fovMul *= 1 - (im.punch ?? 0.1) * Math.min(1, dt / 0.05) * Math.exp(-dt / dur * 1.2); dirBlur[1] += Math.cos(dt * 57) * env * 0.01 * (im.amp ?? 1); }
    if (fovMul !== 1) { this.camera.fov *= fovMul; this.camera.updateProjectionMatrix(); }
    this.camera.lookAt(L);
    const WH = 0.24; // ~7 frames
    const whip = (u, sgn) => { const e2 = u * u; this.camera.rotateY(sgn * e2 * 0.9); dirBlur[0] += sgn * e2 * 0.16; };
    if (spec.whipIn) { const u = 1 - sec / WH; if (u > 0) whip(u, -(spec.whipIn === 'left' ? -1 : 1)); }
    if (spec.whipOut) { const u = 1 - (shotSecs - sec) / WH; if (u > 0) whip(u, spec.whipOut === 'left' ? -1 : 1); }
    this._dirBlur = dirBlur;
    for (const s of this.sprites) s.update(t, sec);
    for (const u of this.updaters) u(t, sec);
    if (spec.update) spec.update(t, this, sec);

    const ctx = this.octx; ctx.clearRect(0, 0, W, H);
    if (!this.composer) this.buildComposer();
    // focus follows the look target unless the shot sets one
    let fd = spec.focus ?? this.camera.position.distanceTo(L);
    if (spec.focusOn) { const fp = typeof spec.focusOn === 'function' ? spec.focusOn(t, sec) : spec.focusOn; const v = Array.isArray(fp) ? new THREE.Vector3(...fp) : fp;
      const cd = new THREE.Vector3(); this.camera.getWorldDirection(cd); fd = Math.max(0.05, v.clone().sub(this.camera.position).dot(cd)); }
    if (spec.fstop) { // thin-lens circle of confusion, 36 mm frame height (full-frame held upright), as a fraction of frame height per metre of depth offset
      const f = 0.018 / Math.tan(this.camera.fov * Math.PI / 360);
      this.bokeh.uniforms.focus.value = fd; this.bokeh.uniforms.aperture.value = 8 * (spec.dofGain ?? 1) * f * f / (spec.fstop * Math.max(0.05, fd - f) * fd * 0.036);
      this.bokeh.uniforms.maxblur.value = spec.maxblur ?? 0.06;   // BokehShader taps reach 0.4 x maxblur this.bokeh.enabled = true;
    } else {
    const blur = spec.dof === false ? 0 : (typeof spec.dof === 'number' ? spec.dof / 8 : 1) * (spec.blur ?? 1);
    this.bokeh.uniforms.focus.value = fd;
    this.bokeh.uniforms.aperture.value = (spec.aperture ?? 0.6) * blur / Math.max(8, fd) * 0.02;
    this.bokeh.uniforms.maxblur.value = 0.012 * blur;
    this.bokeh.enabled = blur > 0; }
    const db = this._dirBlur || [0, 0]; this.dirBlur.uniforms.dir.value.set(db[0], db[1] * 0.5625); this.dirBlur.enabled = Math.abs(db[0]) + Math.abs(db[1]) > 0.002;
    if (spec.gradeU) for (const k in spec.gradeU) this.gradePass.uniforms[k].value = spec.gradeU[k];
    this.gradePass.uniforms.time.value = sec;
    this.composer.render();
    ctx.drawImage(this.gl, 0, 0, W, H);
    if (spec.overlay) spec.overlay(ctx, t, this, sec);
    this.post(ctx, sec);
  }
  buildComposer() {
    const pr0 = this.renderer.getPixelRatio(); const rt0 = new THREE.WebGLRenderTarget(W * pr0, H * pr0, { type: THREE.HalfFloatType, samples: this.spec.msaa ?? 4 });
    const c = new EffectComposer(this.renderer, rt0); c.setPixelRatio(this.renderer.getPixelRatio()); c.setSize(W, H);
    c.addPass(new RenderPass(this.scene, this.camera));
    // guard: a light sitting exactly on a surface can produce NaN/Inf pixels that bloom spreads over the whole frame
    c.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); if (any(isnan(c)) || any(isinf(c))) c = vec4(0.,0.,0.,1.); gl_FragColor = clamp(c, 0., 40.); }' }));
    this.bokeh = new BokehPass(this.scene, this.camera, { focus: 50, aperture: 0.0005, maxblur: 0.01 }); c.addPass(this.bokeh);
    { // the stock depth target is half-float + RGBA packing: near objects lose their depth and never blur. Use full float.
      const o = this.bokeh.renderTargetDepth, w = o.width, h = o.height; o.dispose();
      this.bokeh.renderTargetDepth = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.FloatType });
      this.bokeh.uniforms.tDepth.value = this.bokeh.renderTargetDepth.texture; }
    { // thin-lens blur: circle of confusion grows as |d - s| / d, so things near the lens blur far more than the stock linear model gives
      const m = this.bokeh.materialBokeh; m.fragmentShader = m.fragmentShader.replace('float factor = ( focus + viewZ );', 'float factor = ( focus + viewZ ) * focus / max( -viewZ, 0.001 );'); m.needsUpdate = true; }
    const night = this.preset === 'night';
    { const bl = this.spec.bloom || [night ? 0.45 : 0.25, 0.5, night ? 0.82 : 0.9]; c.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), bl[0], bl[1], bl[2])); }
    this.gradePass = new ShaderPass(GradeShader); c.addPass(this.gradePass);
    this.dirBlur = new ShaderPass(DirBlurShader); this.dirBlur.enabled = false; c.addPass(this.dirBlur);
    if (this.spec.agx) { this.renderer.toneMapping = THREE.AgXToneMapping; }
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
