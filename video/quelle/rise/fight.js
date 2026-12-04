import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
const BPM = 128, BAR = 240 / BPM, BEAT = 60 / BPM;
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const FOG = new THREE.Color(0x141924);
scene.background = FOG.clone();
scene.fog = new THREE.FogExp2(FOG.clone(), 0.03);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 200);

const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
const E = (c, i = 1) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i, roughness: 1 });
const add = (m, x = 0, y = 0, z = 0, p = scene) => { m.position.set(x, y, z); p.add(m); return m; };
const rbox = (w, h, d, r, m) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// rim (fresnel) light injected into standard materials
function rimify(mat, col, k = 0.35, p = 3.0) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uRim = { value: new THREE.Color(col).multiplyScalar(k) };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fr = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), ${p.toFixed(1)});
        totalEmissiveRadiance += uRim * fr;`);
  };
  return mat;
}

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x7d8cb0, 0x1a1a22, 1.5); scene.add(hemi);
const moon = new THREE.DirectionalLight(0x9db0d8, 1.1); moon.position.set(8, 16, 4); scene.add(moon);
const key = new THREE.SpotLight(0xdfe6ff, 0, 0, 0.42, 0.85, 1.6);
key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; key.shadow.radius = 4;
scene.add(key); scene.add(key.target);
const tint = new THREE.PointLight(0xffffff, 0, 3, 1.5); scene.add(tint);
const rimL = new THREE.DirectionalLight(0xaabbdd, 0); scene.add(rimL); scene.add(rimL.target);

// ---------- textures ----------
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } t.anisotropy = 8; return t; }
const floorTex = canvasTex(512, 512, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 34 + hash(x * 7 + y * 13) * 16; g.fillStyle = `rgb(${v},${v + 1},${v + 4})`; g.fillRect(x * 128, y * 128, 128, 128); }
  g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); } }, [6, 20]);
const glassTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const pal = ['#3b5b9a', '#8a2f3a', '#b38a3a', '#2f6e66', '#5b3f8a', '#4a77b0'];
  for (let y = 0; y < h; y += 40) for (let x = 0; x < w; x += 52) { g.fillStyle = pal[Math.floor(hash(x + y * 3) * pal.length)]; g.fillRect(x + 4, y + 4, 44, 32); }
  g.strokeStyle = '#000'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, 120, 70, 0, 7); g.stroke(); });
const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,225,180,1)'); gr.addColorStop(.22, 'rgba(255,170,90,.45)'); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const shaftTex = canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); });

// ---------- cathedral ----------
const stoneM = S(0x3a3e48, { roughness: 0.95 }), stoneD = S(0x262a33), darkM = S(0x1a1d24);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 64), S(0xffffff, { map: floorTex, roughness: 0.75 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; add(floor, 0, 0, -16);
const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 28), S(0x3a1a1e, { roughness: 1 })); carpet.rotation.x = -Math.PI / 2; carpet.receiveShadow = true; add(carpet, 0, 0.006, -15.5);

function pointed(span, rise) {
  const p = new THREE.CurvePath(), s = span / 2;
  p.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-s, 0, 0), new THREE.Vector3(-s, rise * 0.85, 0), new THREE.Vector3(0, rise, 0)));
  p.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, rise, 0), new THREE.Vector3(s, rise * 0.85, 0), new THREE.Vector3(s, 0, 0)));
  return p;
}
function column(x, z, h = 12.5) {
  const g = new THREE.Group(); add(g, x, 0, z);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, h, 16), stoneM), 0, h / 2, 0, g);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, h, 10), stoneM), Math.cos(a) * 0.36, h / 2, Math.sin(a) * 0.36, g); }
  add(rbox(1.05, 0.5, 1.05, 0.06, stoneD), 0, 0.25, 0, g);
  add(rbox(1.0, 0.3, 1.0, 0.06, stoneM), 0, h, 0, g);
}
for (const sx of [-1, 1]) {
  add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 22, 64), darkM), sx * 8.3, 11, -16);
  for (let z = 0; z >= -35; z -= 5) column(sx * 5.2, z);
  for (let z = 0; z > -35; z -= 5) {
    const a = new THREE.Mesh(new THREE.TubeGeometry(pointed(4.4, 3.2), 40, 0.17, 8), stoneM);
    a.rotation.y = Math.PI / 2; add(a, sx * 5.2, 12.5, z - 2.5);
    // lancet stained glass window
    const sh = new THREE.Shape(); sh.moveTo(-0.6, 0); sh.lineTo(-0.6, 3.8); sh.quadraticCurveTo(-0.6, 4.9, 0, 5.7); sh.quadraticCurveTo(0.6, 4.9, 0.6, 3.8); sh.lineTo(0.6, 0); sh.lineTo(-0.6, 0);
    const geo = new THREE.ShapeGeometry(sh); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 0.6) / 1.2, uv.getY(i) / 5.7);
    const win = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: glassTex, color: 0x8796b8, fog: false }));
    win.rotation.y = -sx * Math.PI / 2; add(win, sx * 8.08, 5.5, z - 2.5);
    const frame = new THREE.Mesh(new THREE.TubeGeometry(pointed(1.25, 5.8), 30, 0.08, 6), stoneD); frame.rotation.y = Math.PI / 2; add(frame, sx * 8.06, 5.5, z - 2.5);
  }
}
for (let z = 0; z >= -35; z -= 5) add(new THREE.Mesh(new THREE.TubeGeometry(pointed(10.4, 6), 60, 0.2, 8), stoneM), 0, 12.5, z);
for (let z = -2.5; z > -35; z -= 5) for (const d of [-1, 1]) { const r = new THREE.Mesh(new THREE.TubeGeometry(pointed(7.3, 5), 40, 0.1, 6), stoneD); r.rotation.y = d * 0.76; add(r, 0, 12.5, z); }
// light shafts from the right windows
const shafts = [];
for (let z = -2.5; z > -35; z -= 5) for (const sx of [1, -1]) {
  const s = new THREE.Vector3(sx * 7.9, 8.2, z), e = new THREE.Vector3(sx * 2.2, 0, z + 1.2); const dir = e.clone().sub(s); const len = dir.length(); dir.normalize();
  for (let k = 0; k < 2; k++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, len), new THREE.MeshBasicMaterial({ map: shaftTex, color: 0x9fb4e0, transparent: true, opacity: sx > 0 ? 0.075 : 0.04, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.geometry.translate(0, -len / 2, 0);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); m.rotateY(k * Math.PI / 2);
    add(m, s.x, s.y, s.z); shafts.push(m);
  }
}
// pews
const pewM = S(0x2a201c, { roughness: 0.7 });
const pewZ = []; for (let z = -3; z >= -19; z -= 1.7) pewZ.push(z);
for (const z of pewZ) for (const sx of [-1, 1]) {
  const g = new THREE.Group(); add(g, sx * 2.7, 0, z);
  const parts = [rbox(3.0, 0.08, 0.5, 0.02, pewM), rbox(3.0, 0.62, 0.07, 0.02, pewM), rbox(3.0, 0.46, 0.05, 0.02, pewM)];
  add(parts[0], 0, 0.5, 0, g); add(parts[1], 0, 0.86, -0.24, g); add(parts[2], 0, 0.25, -0.1, g);
  for (const ex of [-1.5, 1.5]) add(rbox(0.08, 1.18, 0.62, 0.03, pewM), ex, 0.59, -0.05, g);
  g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; } });
}
// end wall, rose window, altar
add(new THREE.Mesh(new THREE.BoxGeometry(17, 22, 0.5), darkM), 0, 11, -38.6);
const roseTex = canvasTex(1024, 1024, (g) => { g.translate(512, 512);
  const disc = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
  disc(0, 0, 510, '#000'); disc(0, 0, 480, '#555');
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; disc(Math.cos(a) * 400, Math.sin(a) * 400, 64, '#000'); disc(Math.cos(a) * 400, Math.sin(a) * 400, 52, i % 2 ? '#d8d8d8' : '#909090'); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; disc(Math.cos(a) * 255, Math.sin(a) * 255, 82, '#000'); disc(Math.cos(a) * 255, Math.sin(a) * 255, 68, '#efefef'); }
  g.strokeStyle = '#000'; g.lineWidth = 14; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * 150, Math.sin(a) * 150); g.lineTo(Math.cos(a) * 480, Math.sin(a) * 480); g.stroke(); }
  disc(0, 0, 160, '#000'); disc(0, 0, 140, '#fff'); disc(0, 0, 78, '#000'); disc(0, 0, 50, '#fff'); });
const roseMat = new THREE.MeshBasicMaterial({ map: roseTex, color: 0x8ea0c8, fog: false, transparent: true });
add(new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), roseMat), 0, 11, -38.3);
add(new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.18, 8, 64), stoneM), 0, 11, -38.25);
const roseLight = new THREE.PointLight(0x8ea0c8, 14, 24, 1.3); add(roseLight, 0, 9, -35);
for (let i = 0; i < 3; i++) { const s = rbox(10, 0.22, 2.4 - i * 0.6, 0.03, stoneM); s.receiveShadow = true; add(s, 0, 0.11 + i * 0.22, -32.6 - i * 0.3); }

// candles
const candleM = S(0xf3eee2, { emissive: 0xffe9c8, emissiveIntensity: 0.5 });
const flameM = E(0xffd9a0, 3.2);
const flames = [], candleLights = [];
function candleRow(x, y, z, n, sp, rotY) {
  const g = new THREE.Group(); g.rotation.y = rotY; add(g, x, y, z);
  add(rbox(n * sp + 0.4, 0.08, 0.5, 0.02, S(0x4a4c55)), 0, -0.04, 0, g);
  add(new THREE.Mesh(new THREE.BoxGeometry(n * sp + 0.2, y - 0.1, 0.4), darkM), 0, -y / 2 - 0.05, 0, g);
  for (let i = 0; i < n; i++) {
    const h = 0.3 + hash(i + x * 3 + z) * 0.35, cx = (i - (n - 1) / 2) * sp;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, h, 12), candleM), cx, h / 2, 0, g);
    const f = add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), flameM), cx, h + 0.06, 0, g); f.scale.set(1, 1.9, 1);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
    spr.scale.set(0.55, 0.55, 1); add(spr, cx, h + 0.07, 0, g); flames.push({ f, spr, seed: i * 1.7 + x + z });
  }
  const l = new THREE.PointLight(0xffb36b, 7, 8, 1.6); add(l, 0, 0.8, 0.35, g); candleLights.push(l);
}
candleRow(0, 1.55, -34.3, 13, 0.36, 0);
candleRow(-7.6, 1.5, -12.5, 7, 0.34, Math.PI / 2);
candleRow(7.6, 1.5, -22.5, 7, 0.34, -Math.PI / 2);
candleRow(-7.6, 1.5, -27.5, 5, 0.34, Math.PI / 2);
candleRow(7.6, 1.5, -7.5, 5, 0.34, -Math.PI / 2);

// dust
const dn = 700, dp = new Float32Array(dn * 3);
for (let i = 0; i < dn; i++) { dp[i * 3] = hash(i) * 15 - 7.5; dp[i * 3 + 1] = hash(i + 99) * 8; dp[i * 3 + 2] = -hash(i + 7) * 38 + 3; }
const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xc0cce6, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false })); scene.add(dust);


// ---------- characters ----------
function capsule(r, len, m) { return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), m); }
function figure(c) {
  const col = new THREE.Color(c.color);
  const suit = rimify(S(c.suitCol ?? 0x14161d, { roughness: 0.55, transparent: true }), c.rimCol ?? 0x9fb2d6, c.rimK ?? 0.32);
  const suit2 = rimify(S(c.suit2Col ?? 0x1d2029, { roughness: 0.5, transparent: true }), c.rimCol ?? 0x9fb2d6, (c.rimK ?? 0.32) * 1.1);
  const skin = rimify(S(c.skinCol ?? 0xcfc9bd, { roughness: 0.8, transparent: true }), c.rimCol ?? 0xffffff, c.skinRim ?? 0.06, 2.5);
  const shoeM = S(0x07070a, { roughness: 0.35, transparent: true });
  const glow = new THREE.MeshStandardMaterial({ color: 0, emissive: col, emissiveIntensity: 1.5, roughness: 1, transparent: true });
  const mats = [suit, suit2, skin, shoeM, glow];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const HIP = 1.1, L = [], A = [];
  for (const s of [-1, 1]) {
    const hip = add(new THREE.Group(), s * 0.1, HIP, 0, body);
    add(capsule(0.085, 0.38, suit), 0, -0.27, 0, hip);
    const knee = add(new THREE.Group(), 0, -0.54, 0, hip);
    add(capsule(0.075, 0.4, suit), 0, -0.27, 0, knee);
    const ank = add(new THREE.Group(), 0, -0.53, 0, knee);
    add(rbox(0.13, 0.08, 0.3, 0.035, shoeM), 0, -0.02, 0.06, ank);
    L.push({ hip, knee, ank });
  }
  const torso = add(new THREE.Group(), 0, HIP, 0, body);
  const prof = [[0.16, -0.02], [0.2, 0.06], [0.19, 0.3], [0.205, 0.5], [0.245, 0.7], [0.255, 0.79], [0.2, 0.86], [0.09, 0.9], [0.0, 0.905]].map(([r, y]) => new THREE.Vector2(r, y));
  const jacket = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), suit); jacket.scale.z = 0.62; torso.add(jacket);
  const v = new THREE.Shape(); v.moveTo(-0.1, 0); v.lineTo(0.1, 0); v.lineTo(0.0, -0.44); v.lineTo(-0.1, 0);
  const vg = new THREE.ExtrudeGeometry(v, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
  const shirt = add(new THREE.Mesh(vg, glow), 0, 0.875, 0.118, torso); shirt.rotation.x = -0.12;
  for (const s of [-1, 1]) { const lp = new THREE.Shape(); lp.moveTo(0, 0); lp.lineTo(s * 0.07, 0); lp.lineTo(s * 0.012, -0.46); lp.lineTo(0, 0);
    const lm = add(new THREE.Mesh(new THREE.ExtrudeGeometry(lp, { depth: 0.015, bevelEnabled: false }), suit2), s * 0.1, 0.875, 0.12, torso); lm.rotation.x = -0.12; }
  add(new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), suit2), 0, 0.36, 0.13, torso);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 16), skin), 0, 0.93, 0, torso);
  const head = add(new THREE.Group(), 0, 1.14, 0, torso);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.265, 48, 32), skin), 0, 0, 0, head);
  if (c.band) { const b = add(new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.028, 10, 48), glow), 0, 0.09, 0, head); b.rotation.x = Math.PI / 2 - 0.12;
    for (const s of [-1, 1]) { const tail = add(rbox(0.05, 0.22, 0.015, 0.006, glow), s * 0.05, 0.0, -0.27, head); tail.rotation.set(0.5, 0, s * 0.35); } }
  for (const s of [-1, 1]) {
    const sh = add(new THREE.Group(), s * 0.265, 0.78, 0, torso);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), suit), 0, -0.01, 0, sh);
    add(capsule(0.058, 0.26, suit), 0, -0.19, 0, sh);
    const el = add(new THREE.Group(), 0, -0.38, 0, sh);
    add(capsule(0.052, 0.24, suit), 0, -0.17, 0, el);
    const hand = add(new THREE.Group(), 0, -0.37, 0, el);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), skin), 0, 0, 0, hand);
    A.push({ sh, el, hand });
  }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const F = { root, body, torso, head, L, A, glow, mats, col, c, opacity: 1 };
  scene.add(root);
  return F;
}
const setOpacity = (F, o) => { if (F.opacity === o) return; F.opacity = o; F.mats.forEach(m => { m.opacity = o; m.depthWrite = o > 0.98; }); };

const SHADOW = { color: 0xff2424, suitCol: 0x07080b, suit2Col: 0x0d0e12, skinCol: 0x2b2d34, rimCol: 0xff4a4a, rimK: 0.22, skinRim: 0.35 };
const ACT = [
  figure({ color: 0xff8a1f, band: true }),            // 0 hero
  figure({ ...SHADOW }),                               // 1 doubt
  figure({ ...SHADOW }),                               // 2 fear
  figure({ ...SHADOW }),                               // 3 excuses
  figure({ ...SHADOW, color: 0xff1a3a }),              // 4 pain
  figure({ ...SHADOW, color: 0xb0400a, band: true, rimCol: 0xff7a2a }),  // 5 mirror
];

// ---------- poses ----------
const DEF = { by: 0, bx: 0, bz: 0, tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, lh: 0, lk: 0, rh: 0, rk: 0, lhz: 0, rhz: 0,
  s0x: 0.02, s0z: -0.07, e0: -0.12, s1x: 0.02, s1z: 0.07, e1: -0.12, fall: 0, ry: 0 };
const GUARD = { by: -0.06, ty: 0.3, hx: 0.12, s0x: -1.15, s0z: 0.45, e0: -1.9, s1x: -1.05, s1z: -0.45, e1: -1.9, lh: -0.3, lk: 0.35, rh: 0.25, rk: 0.35 };
const P = {
  stand: {},
  guard: GUARD,
  stalk: { ...GUARD, ty: 0.15, hx: 0.25, s0x: -0.7, e0: -1.3, s1x: -0.6, e1: -1.3 },
  punch1: { ...GUARD, s1x: -1.57, s1z: -0.12, e1: -0.04, ty: -0.3, bx: 0.1, hx: 0.05 },
  punch0: { ...GUARD, s0x: -1.57, s0z: 0.12, e0: -0.04, ty: 0.6, bx: 0.1, hx: 0.05 },
  upper: { ...GUARD, s1x: -2.55, s1z: -0.2, e1: -0.8, by: 0.0, ty: -0.35, tx: -0.18, hx: -0.2, lk: 0.1, rk: 0.1 },
  kick: { ...GUARD, rh: -1.6, rk: 0.1, lh: 0.1, lk: 0.15, tx: -0.35, s0x: -0.5, s0z: 0.6, e0: -1.3, s1x: 0.4, s1z: -0.5, e1: -0.6, ty: -0.2 },
  block: { ...GUARD, s0x: -1.5, s0z: 0.7, e0: -1.65, s1x: -1.5, s1z: -0.7, e1: -1.65, hx: 0.25, by: -0.12, lk: 0.45, rk: 0.45 },
  dodge: { ...GUARD, bz: 0.38, by: -0.2, lh: -0.35, lk: 0.65, rh: -0.1, rk: 0.6 },
  hit: { tx: -0.5, hx: -0.65, s0x: 0.5, s0z: -0.9, e0: -0.3, s1x: 0.5, s1z: 0.9, e1: -0.3, lk: 0.25, rh: -0.3, rk: 0.4 },
  fallen: { fall: -1.48, ry: 0.13, s0x: 0.2, s0z: -1.3, s1z: 1.2, e1: -0.6, lk: 0.6, lh: -0.4, rk: 0.15, hx: -0.2, hy: 0.4 },
  kneel: { lh: -1.5, lk: 1.55, rh: 0.15, rk: 1.5, by: -0.5, tx: 0.35, hx: 0.5, s1x: -0.15, e1: -0.2, s0x: -0.65, s0z: 0.2, e0: -0.9 },
  rise: { s0z: -0.16, s1z: 0.16, e0: -0.25, e1: -0.25, hx: -0.06, tx: -0.04 },
  power: { s0x: 0.4, s0z: -0.4, e0: -0.6, s1x: 0.4, s1z: 0.4, e1: -0.6, hx: -0.45, tx: -0.2, by: -0.04, lk: 0.15, rk: 0.15, lhz: -0.08, rhz: 0.08 },
  victory: { s0x: -0.2, s0z: -2.6, e0: -0.4, s1x: -0.2, s1z: 2.6, e1: -0.4, hx: -0.35, tx: -0.1 },
};
const full = p => ({ ...DEF, ...p });
function applyPose(F, p) {
  F.body.position.set(0, p.by, 0); F.body.rotation.set(p.bx, 0, p.bz);
  F.torso.rotation.set(p.tx, p.ty, p.tz); F.head.rotation.set(p.hx, p.hy, p.hz);
  F.L[0].hip.rotation.set(p.lh, 0, p.lhz); F.L[0].knee.rotation.set(p.lk, 0, 0);
  F.L[1].hip.rotation.set(p.rh, 0, p.rhz); F.L[1].knee.rotation.set(p.rk, 0, 0);
  F.A[0].sh.rotation.set(p.s0x, 0, p.s0z); F.A[0].el.rotation.set(p.e0, 0, 0);
  F.A[1].sh.rotation.set(p.s1x, 0, p.s1z); F.A[1].el.rotation.set(p.e1, 0, 0);
}
const ease = x => x * x * (3 - 2 * x), eOut = x => 1 - Math.pow(1 - x, 3), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const angTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);

// ---------- choreography (in beats) ----------
// key: [beat, pose, x, z, yaw, extra]   yaw may be a number, or 'face:<actor>'
const C = [0, -25.2];
const K = [[], [], [], [], [], []];
const k = (a, b, pose, x, z, yaw, o = {}) => K[a].push({ b, pose, x, z, yaw, o });
// hero
k(0, 0, 'kneel', 0, -25.2, 0);
k(0, 13.5, 'kneel', 0, -25.2, 0, { s1x: -0.15, e1: -0.2 });
k(0, 15.6, 'kneel', 0, -25.2, 0, { hx: 0.1 });
k(0, 16.25, 'rise', 0, -25.2, 0);
k(0, 17.2, 'power', 0, -25.2, 0);
k(0, 18.6, 'guard', 0, -25.2, 'face:1');
k(0, 20.0, 'guard', 0, -25.2, 'face:1');
k(0, 20.4, 'dodge', 0, -25.2, 'face:1');
k(0, 21.5, 'guard', 0, -25.2, 'face:1');
k(0, 21.75, 'guard', 0, -25.2, 'face:1');
k(0, 22.0, 'upper', 0, -25.2, 'face:1');
k(0, 23.0, 'guard', 0, -25.2, 'face:2');
k(0, 24.0, 'guard', 0, -25.2, 'face:2');
k(0, 24.3, 'block', 0, -25.2, 'face:2');
k(0, 25.6, 'guard', 0, -25.2, 'face:2');
k(0, 26.0, 'kick', 0, -25.2, 'face:2');
k(0, 27.0, 'guard', 0, -25.2, 'face:3');
k(0, 28.0, 'guard', 0, -25.2, 'face:3');
k(0, 28.3, 'block', 0, -25.2, 'face:3');
k(0, 28.8, 'guard', 0, -25.2, 'face:3');
k(0, 29.0, 'punch0', 0, -25.2, 'face:3');
k(0, 29.3, 'guard', 0, -25.2, 'face:3');
k(0, 29.5, 'punch1', 0, -25.2, 'face:3');
k(0, 29.8, 'guard', 0, -25.2, 'face:3');
k(0, 30.0, 'upper', 0, -25.2, 'face:3');
k(0, 31.0, 'guard', 0, -25.2, 'face:4');
k(0, 32.0, 'guard', 0, -25.2, 'face:4');
k(0, 32.25, 'hit', 0.25, -24.75, 'face:4');
k(0, 34.5, 'fallen', 0.75, -24.0, 'face:4');
k(0, 37.6, 'fallen', 0.75, -24.0, 'face:4');
k(0, 38.4, 'fallen', 0.75, -24.0, 'face:4', { e0: -1.8, s0x: -0.4 });
k(0, 39.3, 'kneel', 0.75, -24.0, 'face:4');
k(0, 40.0, 'rise', 0.75, -24.0, 'face:4');
k(0, 40.8, 'power', 0.75, -24.0, 'face:4');
k(0, 41.7, 'guard', 0.3, -24.6, 'face:4');
k(0, 42.0, 'punch1', 0.3, -24.6, 'face:4');
k(0, 42.3, 'guard', 0.3, -24.6, 'face:4');
k(0, 42.5, 'punch0', 0.3, -24.6, 'face:4');
k(0, 42.8, 'guard', 0.3, -24.6, 'face:4');
k(0, 43.0, 'punch1', 0.3, -24.6, 'face:4');
k(0, 43.6, 'guard', 0.3, -24.6, 'face:4');
k(0, 44.0, 'kick', 0.3, -24.6, 'face:4');
k(0, 45.0, 'rise', 0.3, -24.6, 'face:4');
k(0, 46.0, 'rise', 0.3, -24.6, 0.3);
k(0, 47.2, 'guard', 0.3, -24.6, 'face:5');
k(0, 47.7, 'guard', 0.3, -24.6, 'face:5');
k(0, 48.0, 'punch1', 0.3, -24.6, 'face:5');
k(0, 48.6, 'guard', 0.3, -24.6, 'face:5');
k(0, 50.0, 'guard', 0.3, -24.6, 'face:5');
k(0, 50.3, 'block', 0.3, -24.6, 'face:5');
k(0, 50.8, 'guard', 0.3, -24.6, 'face:5');
k(0, 51.0, 'punch0', 0.3, -24.6, 'face:5');
k(0, 51.4, 'guard', 0.3, -24.6, 'face:5');
k(0, 52.6, 'guard', 0.3, -24.6, 'face:5');
k(0, 53.3, 'rise', 0.3, -24.6, 'face:5');
k(0, 53.8, 'guard', 0.3, -24.6, 'face:5');
k(0, 54.0, 'upper', 0.3, -24.6, 'face:5');
k(0, 55.0, 'rise', 0.3, -24.6, 'face:5');
k(0, 56.5, 'rise', 0, -25.2, 0);
k(0, 60.0, 'rise', 0, -25.2, 0);
k(0, 61.0, 'power', 0, -25.2, 0);
k(0, 64.0, 'power', 0, -25.2, 0);
k(0, 66.0, 'rise', 0, -25.2, 0, { hx: -0.15 });
// shadows: [actor, ring position, fight approach position, beats]
function enemy(a, ring, near, tArrive, acts, tHit, knock) {
  k(a, 0, 'stalk', ring[0], ring[1], 'face:0');
  k(a, tArrive - 1.6, 'stalk', ring[0], ring[1], 'face:0');
  k(a, tArrive, 'guard', near[0], near[1], 'face:0', { run: 1 });
  for (const [b, pose] of acts) k(a, b, pose, near[0], near[1], 'face:0');
  const dx = near[0] - C[0], dz = near[1] - C[1], d = Math.hypot(dx, dz);
  k(a, tHit + 0.2, 'hit', near[0] + dx / d * knock * 0.4, near[1] + dz / d * knock * 0.4, 'face:0');
  k(a, tHit + 0.9, 'hit', near[0] + dx / d * knock, near[1] + dz / d * knock, 'face:0');
  ACT[a].dieAt = tHit + 0.15;
}
enemy(1, [3.4, -22.4], [0.78, -24.55], 19.6, [[20.0, 'guard'], [20.35, 'punch1'], [21.0, 'guard']], 22.0, 1.8);
enemy(2, [-3.4, -22.6], [-0.8, -24.55], 23.6, [[24.0, 'guard'], [24.35, 'kick'], [25.2, 'guard']], 26.0, 2.0);
enemy(3, [3.2, -28.4], [0.75, -25.95], 27.6, [[28.0, 'guard'], [28.3, 'punch0'], [28.7, 'guard'], [29.1, 'block'], [29.8, 'guard']], 30.0, 1.8);
// pain
k(4, 0, 'stalk', -3.2, -28.2, 'face:0');
k(4, 30.4, 'stalk', -3.2, -28.2, 'face:0');
k(4, 31.6, 'guard', -0.75, -25.95, 'face:0', { run: 1 });
k(4, 32.0, 'guard', -0.75, -25.95, 'face:0');
k(4, 32.2, 'upper', -0.75, -25.95, 'face:0');
k(4, 33.2, 'guard', -0.55, -25.6, 'face:0');
k(4, 35.0, 'stand', -0.25, -25.1, 'face:0', { hx: 0.45 });
k(4, 39.5, 'stand', -0.25, -25.1, 'face:0', { hx: 0.45 });
k(4, 40.3, 'guard', -0.25, -25.1, 'face:0');
k(4, 41.5, 'guard', -0.25, -25.35, 'face:0');
k(4, 42.1, 'hit', -0.3, -25.5, 'face:0', { hx: -0.3 });
k(4, 42.4, 'guard', -0.3, -25.5, 'face:0');
k(4, 42.6, 'hit', -0.35, -25.65, 'face:0', { hx: -0.3 });
k(4, 42.9, 'guard', -0.35, -25.65, 'face:0');
k(4, 43.1, 'hit', -0.45, -25.8, 'face:0', { hx: -0.3 });
k(4, 43.8, 'guard', -0.45, -25.8, 'face:0');
k(4, 44.2, 'hit', -1.0, -26.6, 'face:0');
k(4, 45.0, 'hit', -1.7, -27.6, 'face:0');
ACT[4].dieAt = 44.15;
// mirror rises from the floor
k(5, 0, 'kneel', 0.1, -26.0, 'face:0', { ry: -2.6 });
k(5, 45.8, 'kneel', 0.1, -26.0, 'face:0', { ry: -2.6 });
k(5, 47.0, 'rise', 0.1, -26.0, 'face:0');
k(5, 47.7, 'guard', 0.1, -26.0, 'face:0');
k(5, 48.0, 'punch1', 0.1, -26.0, 'face:0');
k(5, 48.6, 'guard', 0.1, -26.0, 'face:0');
k(5, 50.0, 'guard', 0.1, -26.0, 'face:0');
k(5, 50.3, 'punch0', 0.1, -26.0, 'face:0');
k(5, 50.8, 'guard', 0.1, -26.0, 'face:0');
k(5, 51.0, 'block', 0.1, -26.0, 'face:0');
k(5, 51.5, 'guard', 0.1, -26.0, 'face:0');
k(5, 53.0, 'guard', 0.1, -26.0, 'face:0');
k(5, 54.2, 'hit', 0.05, -26.6, 'face:0');
k(5, 55.0, 'hit', -0.1, -27.4, 'face:0');
ACT[5].dieAt = 54.15; ACT[5].bornAt = 45.8;

const posOf = (a, b) => { const ks = K[a]; let i = 0; while (i < ks.length - 1 && ks[i + 1].b <= b) i++; const A0 = ks[i], A1 = ks[Math.min(i + 1, ks.length - 1)];
  const kk = A1 === A0 ? 0 : clamp((b - A0.b) / (A1.b - A0.b)); return [lerp(A0.x, A1.x, eOut(kk)), lerp(A0.z, A1.z, eOut(kk))]; };
function yawOf(a, key, b) { if (typeof key.yaw === 'number') return key.yaw; const o = +key.yaw.split(':')[1]; return angTo(posOf(a, b), posOf(o, b)); }
const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
function runCycle(F, ph, amp) {
  F.L.forEach((l, j) => { const p = ph + j * Math.PI; l.hip.rotation.x += -0.7 * Math.sin(p) * amp; l.knee.rotation.x += Math.max(0, Math.sin(p + 1.4)) * 1.1 * amp; });
  F.body.position.y += -Math.abs(Math.cos(ph)) * 0.05 * amp; F.body.rotation.x += 0.18 * amp;
}
function animate(a, b, t) {
  const F = ACT[a], ks = K[a]; let i = 0; while (i < ks.length - 1 && ks[i + 1].b <= b) i++;
  const A0 = ks[i], A1 = ks[Math.min(i + 1, ks.length - 1)];
  const span = A1.b - A0.b, kk = A1 === A0 ? 1 : clamp((b - A0.b) / span);
  const fast = span < 0.6, kp = fast ? eOut(kk) : ease(kk);
  const p0 = full({ ...P[A0.pose], ...A0.o }), p1 = full({ ...P[A1.pose], ...A1.o }); const p = {};
  for (const key in p0) p[key] = lerp(p0[key], p1[key], kp);
  // idle breathing / bounce
  const bounce = Math.sin(t * Math.PI * 2 * (BPM / 60)) * 0.015;
  if (A0.pose === 'guard' || A0.pose === 'stalk') p.by += bounce - 0.015;
  p.tx += Math.sin(t * 2 + a) * 0.01;
  applyPose(F, p);
  if (A1.o.run && kk < 1) runCycle(F, b * Math.PI * 1.6, 1 - kk * 0.3);
  const x = lerp(A0.x, A1.x, A1.o.run ? kk : eOut(kk)), z = lerp(A0.z, A1.z, A1.o.run ? kk : eOut(kk));
  const y0 = yawOf(a, A0, b), y1 = yawOf(a, A1, b);
  F.yaw = angLerp(y0, y1, kp); F.root.position.set(x, p.ry, z); F.root.rotation.set(0, F.yaw, 0);
  // falling: rotate around feet
  F.root.rotateX(p.fall);
  // visibility
  let op = 1;
  if (F.dieAt !== undefined && b > F.dieAt) op = clamp(1 - (b - F.dieAt) / 0.45);
  if (F.bornAt !== undefined) op = Math.min(op, b < F.bornAt ? 0 : 1);
  F.root.visible = op > 0.01; setOpacity(F, op < 1 ? op : 1);
}

// ---------- effects ----------
function burst(color, n = 420) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), dir = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = hash(i * 3.1 + color % 97) * 2 - 1, th = hash(i * 7.7 + 1) * Math.PI * 2, s = 0.6 + hash(i * 1.3 + 5) * 2.6, r = Math.sqrt(1 - u * u);
    dir[i * 3] = r * Math.cos(th) * s; dir[i * 3 + 1] = u * s * 0.7 + 0.6; dir[i * 3 + 2] = r * Math.sin(th) * s; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size: 0.045, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return { p, dir, n, pos, g, m };
}
ACT.forEach((F, a) => { if (a > 0) F.burst = burst(a === 5 ? 0xff9a3a : 0xff4040); });
function updBurst(F, a, b) {
  const B = F.burst; if (!B) return; const dt = (b - F.dieAt) * BEAT;
  if (dt < 0 || dt > 2.2) { B.m.opacity = 0; return; }
  const c = new THREE.Vector3(); F.torso.getWorldPosition(c); c.y += 0.4;
  if (!B.origin) B.origin = c.clone(); const o = B.origin;
  for (let i = 0; i < B.n; i++) { const s = Math.min(dt, 0.9) + Math.max(0, dt - 0.9) * 0.15; B.pos[i * 3] = o.x + B.dir[i * 3] * s; B.pos[i * 3 + 1] = o.y + B.dir[i * 3 + 1] * s - 0.6 * dt * dt * 0.4 + (hash(i) - 0.5) * 0.5; B.pos[i * 3 + 2] = o.z + B.dir[i * 3 + 2] * s; }
  B.g.attributes.position.needsUpdate = true; B.m.opacity = clamp(1.2 - dt * 0.6);
}
const flashSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
scene.add(flashSpr);
// impacts: [beat, target actor, strength]
const HITS = [[20.4, 0, 0.25], [22.0, 1, 1], [24.35, 0, 0.5], [26.0, 2, 1], [28.3, 0, 0.4], [29.0, 3, 0.45], [29.5, 3, 0.5], [30.0, 3, 1], [32.22, 0, 1.3],
  [42.0, 4, 0.5], [42.5, 4, 0.5], [43.0, 4, 0.6], [44.0, 4, 1.2], [48.0, -1, 1.1], [50.3, 0, 0.4], [51.0, 5, 0.4], [54.0, 5, 1.6]];

// ---------- shots ----------
// [beat, type, params]
const SHOTS = [
  [0, 'wide', { ang: 0.15, d: 10, h: 3.2, orbit: 0.25, tgtY: 1.6 }],
  [4, 'face', { a: 0, d: 2.2, h: 1.25, side: 0.7, ty: 1.15 }],
  [8, 'low', { a: 1, d: 2.6, side: 0.4 }],
  [10, 'low', { a: 2, d: 2.6, side: -0.4 }],
  [12, 'ots', { a: 3, b: 0, d: 1.2 }],
  [14, 'face', { a: 0, d: 2.0, h: 1.3, side: -0.5, ty: 1.35 }],
  [15, 'face', { a: 0, d: 1.7, h: 1.25, side: 0.0, ty: 1.2 }],
  [16, 'low', { a: 0, d: 3.2, side: 0.15 }],
  [18, 'wide', { ang: -0.5, d: 7.5, h: 2.6, orbit: -0.15, tgtY: 1.2 }],
  [20, 'side', { a: 0, b: 1, d: 3.0, h: 1.5 }],
  [21, 'face', { a: 1, d: 2.0, h: 1.9, side: 0.3, ty: 1.8 }],
  [22, 'side', { a: 0, b: 1, d: 2.6, h: 0.7, ty: 1.5 }],
  [23, 'wide', { ang: 0.6, d: 6.5, h: 2.4, orbit: 0.2, tgtY: 1.2 }],
  [24, 'ots', { a: 2, b: 0, d: 1.2 }],
  [25, 'side', { a: 0, b: 2, d: 3.0, h: 1.6 }],
  [26, 'side', { a: 0, b: 2, d: 3.2, h: 0.6, ty: 1.3 }],
  [27, 'face', { a: 0, d: 1.9, h: 1.9, side: -0.2, ty: 1.8 }],
  [28, 'side', { a: 0, b: 3, d: 2.8, h: 1.6 }],
  [29, 'ots', { a: 3, b: 0, d: 1.1 }],
  [29.5, 'ots', { a: 0, b: 3, d: 1.1 }],
  [30, 'low', { a: 0, d: 2.6, side: 0.6 }],
  [31, 'wide', { ang: -0.3, d: 7, h: 2.2, orbit: -0.2, tgtY: 1.2 }],
  [32, 'side', { a: 0, b: 4, d: 3.0, h: 1.4 }],
  [33.5, 'top', { a: 0 }],
  [36, 'floor', { a: 0 }],
  [38, 'hand', { a: 0, h: 0 }],
  [39, 'face', { a: 0, d: 2.0, h: 1.6, side: 0.4, ty: 1.4 }],
  [40, 'low', { a: 0, d: 2.8, side: -0.2 }],
  [42, 'side', { a: 0, b: 4, d: 2.8, h: 1.5 }],
  [42.5, 'ots', { a: 4, b: 0, d: 1.1 }],
  [43, 'side', { a: 0, b: 4, d: 2.5, h: 1.8 }],
  [44, 'side', { a: 0, b: 4, d: 3.4, h: 0.6, ty: 1.3 }],
  [45, 'wide', { ang: 0.3, d: 6, h: 1.8, orbit: 0.2, tgtY: 1.2 }],
  [46, 'low', { a: 5, d: 2.6, side: 0.0 }],
  [48, 'side', { a: 0, b: 5, d: 2.5, h: 1.55 }],
  [49, 'face', { a: 5, d: 1.9, h: 1.9, side: 0.25, ty: 1.85 }],
  [50, 'side', { a: 0, b: 5, d: 2.8, h: 1.5 }],
  [51, 'ots', { a: 5, b: 0, d: 1.1 }],
  [52, 'side', { a: 0, b: 5, d: 4.0, h: 1.3 }],
  [53, 'face', { a: 0, d: 1.8, h: 1.9, side: -0.25, ty: 1.85 }],
  [54, 'side', { a: 0, b: 5, d: 3.0, h: 0.6, ty: 1.4 }],
  [55, 'wide', { ang: 0.4, d: 6, h: 2, orbit: 0.1, tgtY: 1.3 }],
  [56, 'orbit', { a: 0, d: 6.5, h: 1.3, from: -0.9, to: 0.5, ty: 2.4 }],
  [60, 'low', { a: 0, d: 3.6, side: 0.0, slow: 1 }],
  [64, 'face', { a: 0, d: 2.3, h: 1.6, side: 0, ty: 1.85, dolly: 0.3 }],
];
const END_BEAT = 72;
const DURATION = END_BEAT * BEAT + 0.6;

function headPos(a) { const v = new THREE.Vector3(); ACT[a].head.getWorldPosition(v); return v; }
function rootPos(a) { return ACT[a].root.position.clone(); }
function facing(a) { const y = ACT[a].yaw; return V(Math.sin(y), 0, Math.cos(y)); }
function shotCam(s, u, b) {
  const [, type, q] = s; let cam, tgt;
  if (type === 'wide') { const an = q.ang + q.orbit * u; cam = V(C[0] + Math.sin(an) * q.d * (1 - 0.06 * u), q.h, C[1] + Math.cos(an) * q.d * (1 - 0.06 * u)); tgt = V(C[0], q.tgtY, C[1]); }
  else if (type === 'face') { const f = facing(q.a), hp = headPos(q.a), an = Math.atan2(f.x, f.z) + q.side; const d = Math.max(2.6, q.d * 1.4) * (1 - (q.dolly ?? 0.08) * u);
    cam = V(hp.x + Math.sin(an) * d, q.h, hp.z + Math.cos(an) * d); tgt = V(hp.x, q.ty, hp.z); }
  else if (type === 'low') { const r = rootPos(q.a), f = facing(q.a), an = Math.atan2(f.x, f.z) + q.side; const d = q.d * 1.35 * (1 - 0.1 * u);
    cam = V(r.x + Math.sin(an) * d, 0.35, r.z + Math.cos(an) * d); tgt = V(r.x, q.slow ? 1.9 : 1.7, r.z); }
  else if (type === 'ots') { const pa = headPos(q.a), pb = headPos(q.b); const dir = pb.clone().sub(pa).setY(0).normalize(); const right = V(dir.z, 0, -dir.x);
    cam = pa.clone().add(dir.clone().multiplyScalar(-1.9 * (1 + 0.05 * u))).add(right.multiplyScalar(0.6)).add(V(0, 0.25, 0)); tgt = pb.clone().add(V(0, -0.35, 0)); }
  else if (type === 'side') { const pa = rootPos(q.a), pb = rootPos(q.b); const m = pa.clone().add(pb).multiplyScalar(0.5); const dir = pb.clone().sub(pa).setY(0).normalize(); let perp = V(dir.z, 0, -dir.x);
    if (perp.z < 0) perp.negate(); perp.applyAxisAngle(V(0, 1, 0), (q.rot ?? 0.35) * Math.sign(perp.x * dir.z - perp.z * dir.x || 1)); const d = q.d * 1.65 * (1 - 0.07 * u); cam = m.clone().add(perp.multiplyScalar(d)).add(dir.clone().multiplyScalar(0.25 * (u - 0.5))); cam.y = q.h; tgt = m.clone(); tgt.y = q.ty ?? 1.45; }
  else if (type === 'hand') { const F = ACT[q.a]; const hp = new THREE.Vector3(); F.A[q.h].hand.getWorldPosition(hp); const f = facing(q.a); const right = V(f.z, 0, -f.x).multiplyScalar(q.h ? 1 : -1);
    cam = hp.clone().add(f.clone().multiplyScalar(0.85)).add(right.multiplyScalar(0.5)).add(V(0, 0.35, 0)); tgt = hp.clone(); }
  else if (type === 'top') { const hp = headPos(q.a); cam = V(hp.x + 0.3, 5.2 + 0.4 * u, hp.z + 0.8); tgt = V(hp.x, 0.2, hp.z - 0.2); }
  else if (type === 'floor') { const hp = headPos(q.a); cam = V(hp.x + 1.2, 2.6 - 0.3 * u, hp.z + 1.6); tgt = V(hp.x - 0.1, 0.2, hp.z - 0.5); }
  else if (type === 'orbit') { const r = rootPos(q.a); const an = lerp(q.from, q.to, ease(u)); cam = V(r.x + Math.sin(an) * q.d, q.h, r.z + Math.cos(an) * q.d); tgt = V(r.x, q.ty, r.z); }
  return [cam, tgt];
}

// ---------- captions ----------
const HERO = '#ff9a2e', RED = '#ff3b3b';
const CAPS = [
  [1, 7.8, 'they told you to ', 'stay down', HERO],
  [8, 11.8, 'they said you were ', 'nothing', RED],
  [12, 15.8, 'and you ', 'believed them', RED],
  [16, 19.8, 'until ', 'NOW', HERO, 1],
  [22, 23.9, '', 'DOUBT', RED, 1],
  [26, 27.9, '', 'FEAR', RED, 1],
  [30, 31.9, '', 'EXCUSES', RED, 1],
  [32.6, 35.9, 'it will ', 'hurt', RED],
  [36, 37.9, 'you will ', 'fall', RED],
  [38, 39.9, 'so ', 'what?', HERO],
  [40, 43.9, 'get ', 'UP', HERO, 1],
  [44, 45.9, '', 'PAIN', RED, 1],
  [46, 47.9, 'but the last enemy…', '', null],
  [48, 53.9, '…is ', 'YOU', HERO, 1],
  [54, 55.9, '', 'WIN.', HERO, 1],
  [56, 63.9, 'be the last one ', 'STANDING', HERO],
];

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.6, 0.5, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 }, uFlash: { value: 0 }, uAb: { value: 0 }, uWarm: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uFlash, uAb, uWarm; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT*7.13)*43758.5453);}
    void main(){ vec2 d=(vUv-.5)*uAb*.012;
      vec3 c=vec3(texture2D(tDiffuse,vUv+d).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-d).b);
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.88); c*=mix(vec3(.94,.98,1.06),vec3(1.08,.98,.9),uWarm);
      vec2 q=vUv-.5; q.x*=.7; float v=smoothstep(.82,.15,length(q)); c*=mix(.38,1.,v);
      c+=(h(vUv*1000.)-.5)*.045; c=mix(c,vec3(1.,.95,.9),uFlash); c*=uFade; gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(grade);

// ---------- render ----------
const cap = document.getElementById('cap'), wm = document.getElementById('wm'), title = document.getElementById('title');
const RED_ROSE = new THREE.Color(0x9a2a2a), ORANGE_ROSE = new THREE.Color(0xff8a3a), BLUE_ROSE = new THREE.Color(0x58688a);
function render(t) {
  const b = t / BEAT;
  ACT.forEach((F, a) => animate(a, b, t));
  ACT.forEach((F, a) => updBurst(F, a, b));
  // hero tie
  let tie = 0.35;
  if (b > 13.5) tie = lerp(0.35, 1.2, clamp((b - 13.5) / 2.3));
  if (b > 16) tie = 2.2;
  if (b > 32.2) tie = lerp(2.2, 0.25, clamp((b - 32.2) / 2)) * (b > 34 ? 0.7 + 0.3 * Math.sin(t * 40) : 1);
  if (b > 38.2) tie = lerp(0.3, 2.6, clamp((b - 38.2) / 1.8));
  if (b > 54) tie = 3.0;
  ACT[0].glow.emissiveIntensity = tie;
  ACT.forEach((F, a) => { if (a > 0) F.glow.emissiveIntensity = 1.2 + 0.25 * Math.sin(t * 3 + a); });
  // candles: off during the fight, ignite in finale
  const ign = clamp((b - 56) / 4);
  flames.forEach((o, i) => { const on = (b < 16 ? 0.35 : 0) + (hash(i * 3.3) < ign ? 1 : 0); const kf = 1 + 0.12 * Math.sin(t * 11 + o.seed * 3);
    o.f.visible = on > 0; o.f.scale.y = 1.9 * kf; o.spr.material.opacity = Math.min(1, 0.8 * kf * on); });
  candleLights.forEach((l, i) => l.intensity = (b < 16 ? 2.2 : 0) + 8 * ign);
  // rose window: cold → red fight → orange finale
  let rc = BLUE_ROSE.clone(); if (b > 16) rc.lerp(RED_ROSE, clamp((b - 16) / 2)); if (b > 54) rc.lerp(ORANGE_ROSE, clamp((b - 54) / 3));
  roseMat.color.copy(rc); roseLight.color.copy(rc); roseLight.intensity = b > 54 ? 30 : 16;
  dust.position.y = Math.sin(t * 0.3) * 0.15; dust.rotation.y = t * 0.006;

  // camera
  let si = 0; while (si < SHOTS.length - 1 && SHOTS[si + 1][0] <= b) si++;
  const s = SHOTS[si], sEnd = si < SHOTS.length - 1 ? SHOTS[si + 1][0] : END_BEAT; const u = clamp((b - s[0]) / (sEnd - s[0]));
  const [cam, tgt] = shotCam(s, u, b);
  // impact shake / flash
  let shake = 0, flash = 0, ab = 0;
  for (const [hb, ta, str] of HITS) { const d = (b - hb) * BEAT; if (d >= 0 && d < 0.6) { shake += str * Math.exp(-d * 9) * 0.07; flash += str * Math.exp(-d * 22) * 0.35; ab += str * Math.exp(-d * 10); } }
  cam.x += Math.sin(t * 91) * shake; cam.y += Math.sin(t * 77 + 1) * shake; tgt.x += Math.sin(t * 63 + 2) * shake * 0.6;
  camera.position.copy(cam); camera.lookAt(tgt); camera.fov = { wide: 46, hand: 42, side: 50, ots: 50, low: 50, top: 50, floor: 46, orbit: 46, face: 42 }[s[1]];
  // hide bystanders that block the view
  const inv = new Set([s[2].a, s[2].b]);
  ACT.forEach((F, a) => { if (inv.has(a) || !F.root.visible) return; const p = F.root.position.clone().setY(1.5); const seg = tgt.clone().sub(cam); const L = seg.length(); seg.normalize();
    const proj = p.clone().sub(cam).dot(seg); if (proj > 0 && proj < L * 0.95 && p.clone().sub(cam).sub(seg.clone().multiplyScalar(proj)).setY(0).length() < 0.7) F.root.visible = false; }); camera.updateProjectionMatrix();
  // flash sprite at the latest hit
  flashSpr.material.opacity = 0;
  for (const [hb, ta, str] of HITS) { const d = (b - hb) * BEAT; if (d >= 0 && d < 0.35) { const p = ta >= 0 ? headPos(ta).add(V(0, -0.35, 0)) : headPos(0).lerp(headPos(5), 0.5).add(V(0, -0.3, 0));
    flashSpr.position.copy(p); const sc = 0.4 + d * 6 * str; flashSpr.scale.set(sc, sc, 1); flashSpr.material.opacity = (1 - d / 0.35) * Math.min(1, str); flashSpr.material.color.set(ta === 0 ? 0xff5040 : 0xffd0a0); } }

  // lighting
  const hp = headPos(0);
  const toCam = cam.clone().sub(hp).setY(0).normalize(); const side = V(-toCam.z, 0, toCam.x);
  key.position.copy(V(C[0], 0, C[1])).add(toCam.clone().multiplyScalar(2.5)).add(side.multiplyScalar(2.0)).add(V(0, 5.5, 0));
  key.target.position.set(hp.x, 0.8, hp.z); key.intensity = 26; key.angle = 0.55; key.color.set(0xe6ecff);
  tint.color.set(0xff8a2a); tint.intensity = tie * 0.5; tint.position.copy(hp).add(V(0, -0.5, 0)).add(facing(0).multiplyScalar(0.6));
  rimL.position.copy(hp).add(toCam.clone().multiplyScalar(-6)).add(V(0, 3, 0)); rimL.target.position.copy(hp); rimL.intensity = 2.0; rimL.color.set(b > 16 && b < 54 ? 0xff7a6a : 0xaabbdd);
  hemi.intensity = b < 16 ? 1.2 : 1.4; moon.intensity = 0.9;

  // captions
  const c = CAPS.find(x => b >= x[0] && b < x[1]);
  if (c) { const html = c[3] ? `${c[2]}<b style="color:${c[4]}">${c[3]}</b>` : c[2]; if (cap.innerHTML !== html) cap.innerHTML = html;
    const lt = (b - c[0]) * BEAT, fo = clamp((c[1] - b) * BEAT / 0.1); const fi = clamp(lt / (c[5] ? 0.06 : 0.18));
    cap.style.opacity = Math.min(fi, fo); const sc = c[5] ? 1 + 0.35 * Math.exp(-lt * 14) : 1;
    cap.style.transform = `scale(${sc})`; cap.style.filter = c[5] ? 'none' : `blur(${(1 - fi) * 5}px)`;
    cap.style.fontSize = c[5] && !c[2] ? '92px' : '64px';
  } else cap.style.opacity = 0;
  // title
  const tb = b - 64; const to = clamp(tb / 0.5) * clamp((END_BEAT + 1 - b) / 1.2);
  title.style.opacity = tb > 0 ? to : 0; title.style.transform = `scale(${1.25 - 0.25 * eOut(clamp(tb / 1.2))})`; title.style.letterSpacing = `${30 - 18 * eOut(clamp(tb / 4))}px`;
  const dim = b > 64 ? lerp(1, 0.35, clamp(tb / 2)) : 1;
  let fade = clamp(t / 0.5) * clamp((DURATION - t) / 0.6) * dim;
  grade.uniforms.uFade.value = fade; grade.uniforms.uFlash.value = Math.min(0.6, flash) + (tb > 0 && tb < 0.4 ? (0.4 - tb) * 1.2 : 0);
  grade.uniforms.uAb.value = Math.min(2.5, ab); grade.uniforms.uWarm.value = clamp((b - 54) / 3) * 0.8; grade.uniforms.uT.value = (t * 30) % 97;
  wm.style.opacity = b > 64 ? 0 : 1;
  composer.render();
}
window.renderAt = t => new Promise(res => { render(t); requestAnimationFrame(() => requestAnimationFrame(res)); });
window.DURATION = DURATION;
document.fonts.ready.then(() => { window.READY = true; });
