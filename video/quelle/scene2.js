import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920;
const BPM = 112, BAR = 240 / BPM, BEAT = 60 / BPM;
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
const pewZ = []; for (let z = -3; z >= -27; z -= 1.7) pewZ.push(z);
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
  const suit = rimify(S(0x14161d, { roughness: 0.55, transparent: true }), 0x9fb2d6, 0.32);
  const suit2 = rimify(S(0x1d2029, { roughness: 0.5, transparent: true }), 0x9fb2d6, 0.35);
  const skin = rimify(S(0xcfc9bd, { roughness: 0.8, transparent: true }), 0xffffff, 0.06, 2.5);
  const shoeM = S(0x07070a, { roughness: 0.35, transparent: true });
  const glow = new THREE.MeshStandardMaterial({ color: 0, emissive: col, emissiveIntensity: 1.5, roughness: 1, transparent: true });
  const mats = [suit, suit2, skin, shoeM, glow];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const HIP = 1.1;
  const L = [], A = [];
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
  // glowing shirt V
  const v = new THREE.Shape(); v.moveTo(-0.1, 0); v.lineTo(0.1, 0); v.lineTo(0.0, -0.44); v.lineTo(-0.1, 0);
  const vg = new THREE.ExtrudeGeometry(v, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
  const shirt = add(new THREE.Mesh(vg, glow), 0, 0.875, 0.118, torso); shirt.rotation.x = -0.12;
  // lapels
  for (const s of [-1, 1]) { const lp = new THREE.Shape(); lp.moveTo(0, 0); lp.lineTo(s * 0.07, 0); lp.lineTo(s * 0.012, -0.46); lp.lineTo(0, 0);
    const lm = add(new THREE.Mesh(new THREE.ExtrudeGeometry(lp, { depth: 0.015, bevelEnabled: false }), suit2), s * 0.1, 0.875, 0.12, torso); lm.rotation.x = -0.12; lm.rotation.z = s * -0.02; }
  // buttons + pocket square
  add(new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), suit2), 0, 0.36, 0.13, torso);
  const sq = add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.01), glow), -0.13, 0.68, 0.145, torso); sq.rotation.x = -0.15;
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 16), skin), 0, 0.93, 0, torso);
  const head = add(new THREE.Group(), 0, 1.14, 0, torso);
  const hm = add(new THREE.Mesh(new THREE.SphereGeometry(0.265, 48, 32), skin), 0, 0, 0, head);
  for (const s of [-1, 1]) {
    const sh = add(new THREE.Group(), s * 0.265, 0.78, 0, torso);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), suit), 0, -0.01, 0, sh);
    add(capsule(0.058, 0.26, suit), 0, -0.19, 0, sh);
    const el = add(new THREE.Group(), 0, -0.38, 0, sh);
    add(capsule(0.052, 0.24, suit), 0, -0.17, 0, el);
    const hand = add(new THREE.Group(), 0, -0.37, 0, el);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 14), skin), 0, 0, 0, hand);
    A.push({ sh, el, hand });
  }
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  const F = { root, body, torso, head, L, A, glow, mats, col, c, opacity: 1 };
  c.acc && c.acc(F);
  scene.add(root);
  return F;
}
const setOpacity = (F, o) => { if (F.opacity === o) return; F.opacity = o; F.mats.forEach(m => { m.opacity = o; m.depthWrite = o > 0.98; }); };
const PROP = {
  briefcase(F) { const m = S(0x3a2618, { roughness: 0.5 }); F.mats.push(m); m.transparent = true; const b = add(rbox(0.36, 0.26, 0.1, 0.02, m), 0, -0.17, 0, F.A[1].hand); b.castShadow = true;
    add(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 16, Math.PI), m), 0, -0.02, 0, F.A[1].hand); },
  glasses(F) { const m = S(0x050505); F.mats.push(m); m.transparent = true;
    for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 24), m), s * 0.095, 0.02, 0.255, F.head);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), m), 0, 0.03, 0.27, F.head); },
  crate(F) { const m = S(0x5a3c24, { roughness: 0.85 }); F.mats.push(m); m.transparent = true;
    const c = add(rbox(0.95, 0.5, 0.6, 0.03, m), 0, 1.72, 0.02, F.torso); c.castShadow = true;
    const m2 = S(0x3a2616); F.mats.push(m2); m2.transparent = true;
    for (const y of [-0.12, 0.12]) add(new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.05, 0.62), m2), 0, 1.72 + y, 0.02, F.torso); F.crate = c; },
  watch(F) { const m = S(0xc9a24a, { metalness: 0.8, roughness: 0.3 }); F.mats.push(m); m.transparent = true;
    const w = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 24), m), 0, -0.04, 0.05, F.A[0].hand); w.rotation.x = 1.2;
    const face = add(new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), E(0xfff4d6, 0.9)), 0, 0.0095, 0, w); face.rotation.x = -Math.PI / 2; F.watch = w; },
  flute(F) { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1 });
    const pts = [[0.0, 0], [0.04, 0.0], [0.005, 0.01], [0.005, 0.12], [0.03, 0.16], [0.035, 0.3]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), m), 0, 0.02, 0.02, F.A[1].hand);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.12, 16), E(0xffcc40, 1.6)), 0, 0.23, 0, g); },
  dancer(F) { },
  candle(F) { const g = add(new THREE.Group(), 0, 0.02, 0.06, F.A[1].hand);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.22, 12), candleM), 0, 0.12, 0, g);
    const f = add(new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), flameM.clone()), 0, 0.27, 0, g); f.scale.set(1, 1.9, 1);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }));
    spr.scale.set(0.35, 0.35, 1); add(spr, 0, 0.28, 0, g);
    const l = new THREE.PointLight(0xffb070, 0.9, 2.5, 1.6); add(l, 0, 0.35, 0.05, g); F.candle = { f, spr, l }; },
};
const CH = [
  { day: 'monday', color: 0x3b82f6, kw: '#4c8dff', acc: PROP.briefcase, l1: ['one to be ', 'dreaded'], l2: ['who will never ', 'SLEEP'] },
  { day: 'tuesday', color: 0x2dd4bf, kw: '#3fe0c8', acc: PROP.glasses, l1: ['one to be ', 'forgotten'], l2: ['who no one will ', 'NAME'] },
  { day: 'wednesday', color: 0xfb923c, kw: '#ff9a45', acc: PROP.crate, l1: ['one in the ', 'middle'], l2: ['who will carry the ', 'WEIGHT'] },
  { day: 'thursday', color: 0xa855f7, kw: '#b57bff', acc: PROP.watch, l1: ['one to be ', 'almost'], l2: ['who will never ', 'ARRIVE'] },
  { day: 'friday', color: 0xfacc15, kw: '#f8cc1c', acc: PROP.flute, l1: ['one to be ', 'loved'], l2: ['who will light the ', 'NIGHT'] },
  { day: 'saturday', color: 0xef4444, kw: '#ff4d4d', acc: PROP.dancer, l1: ['one to be ', 'wild'], l2: ['who will never ', 'STOP'] },
  { day: 'sunday', color: 0x8f8778, kw: '#f3e7cf', acc: PROP.candle, l1: ['one to be ', 'still'], l2: ['who will end it ', 'ALL'] },
];
const figs = CH.map(figure);
const HOME = [[0, -5.1, 0], [5.9, -12.5, -Math.PI / 2], [0, -15, 0.2], [-4.75, -18.4, 0.5], [0, -31.9, 0], [0, -23, 0], [1.6, -9.75, 0]];
const HOMEY = [0, 0, 0, 0, 0.66, 0, 0];

// ---------- timeline ----------
const segs = [];
const pushSeg = (bars, o) => { const t0 = segs.length ? segs[segs.length - 1].t1 : 0; segs.push({ t0, t1: t0 + bars * BAR, ...o }); };
pushSeg(2, { type: 'intro', text: ['seven days in every week…', ''] });
CH.forEach((c, i) => { pushSeg(1, { type: 'char', i, shot: 1, text: c.l1 }); pushSeg(1, { type: 'char', i, shot: 2, text: c.l2 }); });
pushSeg(2, { type: 'final', text: ['and so it goes, ', 'forever'] });
pushSeg(2, { type: 'outro', text: ['until monday comes ', 'AGAIN'] });
const DURATION = segs[segs.length - 1].t1 + 0.6;

const ease = x => x * x * (3 - 2 * x), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function rest(F) {
  F.body.position.set(0, 0, 0); F.body.rotation.set(0, 0, 0); F.torso.rotation.set(0, 0, 0); F.head.rotation.set(0, 0, 0);
  F.L.forEach(l => { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); l.ank.rotation.set(0, 0, 0); });
  F.A.forEach((a, k) => { a.sh.rotation.set(0.02, 0, (k ? 1 : -1) * 0.07); a.el.rotation.set(-0.12, 0, 0); a.hand.rotation.set(0, 0, 0); });
}
function walk(F, ph, amp = 1) {
  F.L.forEach((l, k) => { const p = ph + k * Math.PI; l.hip.rotation.x = -0.42 * Math.sin(p) * amp; l.knee.rotation.x = Math.max(0, Math.sin(p + 1.6)) * 0.75 * amp; l.ank.rotation.x = 0.1 * Math.sin(p); });
  F.A.forEach((a, k) => { const p = ph + k * Math.PI; a.sh.rotation.x = 0.3 * Math.sin(p) * amp; });
  F.body.position.y = -Math.abs(Math.cos(ph)) * 0.04 * amp + 0.02; F.torso.rotation.y = 0.05 * Math.sin(ph);
}
function pose(F, i, t, mode, u) {
  rest(F);
  const br = Math.sin(t * 2.0 + i * 1.3); F.torso.position.y = 1.1 + br * 0.008; F.head.rotation.x = br * 0.015;
  const r = F.root;
  if (mode === 'final') { r.position.set((i - 3) * 0.74, 0.44, -32.25); if (F.crate) F.crate.visible = false; r.rotation.y = 0; F.head.rotation.x = -0.12; F.head.rotation.y = Math.sin(t * 0.5 + i) * 0.08; setOpacity(F, 1); applyGlow(F, 1.5); return; }
  const h = HOME[i]; r.position.set(h[0], HOMEY[i], h[1]); r.rotation.y = h[2];
  const beat = t / BEAT;
  switch (i) {
    case 0: if (mode === 'walk') { r.position.z = lerp(-7.2, -5.1, u); walk(F, u * Math.PI * 4.0); F.A[1].sh.rotation.x = 0.06; F.head.rotation.x = 0.08; }
      else { F.head.rotation.x = 0.18; F.head.rotation.z = 0.08; F.A[0].sh.rotation.x = -0.25; F.A[0].el.rotation.x = -1.6; F.A[0].sh.rotation.z = -0.25; } break;
    case 1: F.A.forEach((a, k) => { a.sh.rotation.z = (k ? 1 : -1) * 0.04; a.sh.rotation.x = 0.12; a.el.rotation.x = -0.35; }); F.head.rotation.x = 0.12; F.head.rotation.y = -0.2; break;
    case 2: { const wob = Math.sin(t * 2.2) * 0.04; F.body.position.y = -0.1; F.L.forEach(l => { l.hip.rotation.x = -0.25; l.knee.rotation.x = 0.45; l.ank.rotation.x = -0.2; });
      F.A.forEach((a, k) => { a.sh.rotation.z = (k ? 1 : -1) * 2.82; a.el.rotation.x = 0; a.el.rotation.z = (k ? 1 : -1) * 0.25; }); F.torso.rotation.z = wob; F.torso.rotation.x = 0.06; F.head.rotation.x = 0.25; break; }
    case 3: F.A[0].sh.rotation.x = -0.9; F.A[0].sh.rotation.z = 0.15; F.A[0].el.rotation.x = -1.25; F.head.rotation.x = 0.35; F.head.rotation.y = 0.12;
      F.L[1].ank.rotation.x = -Math.max(0, Math.sin(t * Math.PI * 2 * BPM / 60)) * 0.3; F.A[1].sh.rotation.x = 0.1; break;
    case 4: { const k = mode === 'raise' ? ease(clamp(u * 1.6)) : 0; F.A[1].sh.rotation.x = lerp(-0.6, -2.6, k); F.A[1].el.rotation.x = lerp(-1.0, -0.2, k); F.A[1].sh.rotation.z = 0.15; F.head.rotation.x = lerp(0.05, -0.2, k); break; }
    case 5: { const ph = beat * Math.PI; const s = Math.sin(ph), c = Math.cos(ph * 2);
      F.body.rotation.z = s * 0.08; F.body.position.y = -Math.abs(c) * 0.06; F.torso.rotation.y = s * 0.25; F.torso.rotation.z = -s * 0.06;
      F.A[0].sh.rotation.z = -2.2 - s * 0.4; F.A[0].el.rotation.x = -0.5; F.A[1].sh.rotation.z = 2.2 - s * 0.4; F.A[1].el.rotation.x = -0.5;
      F.L[0].hip.rotation.x = -0.25 * Math.max(0, s); F.L[0].knee.rotation.x = 0.5 * Math.max(0, s); F.L[1].hip.rotation.x = -0.25 * Math.max(0, -s); F.L[1].knee.rotation.x = 0.5 * Math.max(0, -s);
      F.head.rotation.z = -s * 0.15; F.head.rotation.x = -0.15 + Math.abs(c) * 0.1; break; }
    case 6: F.body.position.y = 0.55 - 1.1; F.body.position.z = 0.02;
      F.L.forEach((l, k) => { l.hip.rotation.x = -Math.PI / 2; l.hip.rotation.z = (k ? 1 : -1) * 0.04; l.knee.rotation.x = Math.PI / 2; });
      F.A.forEach((a, k) => { a.sh.rotation.x = -0.75; a.sh.rotation.z = (k ? -1 : 1) * 0.28; a.el.rotation.x = -0.9; }); F.head.rotation.x = 0.3; F.torso.rotation.x = 0.1; break;
  }
}
function applyGlow(F, v) { F.glow.emissiveIntensity = v; }

// camera shots: [pos0, pos1, tgt0, tgt1, fov]
const SH = {
  intro: [V(0.4, 2.5, 6.5), V(0.3, 2.3, 3.5), V(0, 4.8, -30), V(0, 4.6, -30), 44],
  0: [[V(0.7, 1.55, -0.6), V(0.6, 1.55, -1.2), V(0, 1.55, -7), V(0, 1.6, -5.4), 40], [V(1.0, 2.0, -1.6), V(0.85, 1.98, -2.0), V(0, 1.75, -5.1), V(0, 1.75, -5.1), 38]],
  1: [[V(2.0, 1.75, -9.8), V(2.4, 1.75, -10.3), V(5.9, 1.55, -12.6), V(5.9, 1.55, -12.6), 40], [V(3.4, 2.0, -11.1), V(3.6, 1.98, -11.3), V(5.9, 1.75, -12.5), V(5.9, 1.75, -12.5), 38]],
  2: [[V(0.8, 0.7, -10.2), V(0.7, 0.75, -10.8), V(0, 2.3, -15), V(0, 2.3, -15), 42], [V(0.8, 2.3, -11.4), V(0.7, 2.3, -11.8), V(0, 2.1, -15), V(0, 2.15, -15), 40]],
  3: [[V(-1.7, 1.75, -13.4), V(-2.0, 1.75, -13.9), V(-4.75, 1.55, -18.4), V(-4.75, 1.55, -18.4), 40], [V(-3.0, 2.0, -15.6), V(-3.15, 1.98, -15.9), V(-4.75, 1.7, -18.4), V(-4.75, 1.7, -18.4), 38]],
  4: [[V(0.3, 2.1, -26.4), V(0.2, 2.15, -27.2), V(0, 2.9, -32), V(0, 2.9, -32), 42], [V(0.9, 2.5, -28.2), V(0.7, 2.55, -28.6), V(0, 2.55, -32), V(0, 2.65, -32), 40]],
  5: [[V(0.4, 1.4, -16.8), V(0.3, 1.45, -17.8), V(0, 1.55, -23), V(0, 1.55, -23), 42], [V(-0.8, 1.95, -19.6), V(-0.65, 1.9, -19.9), V(0, 1.55, -23), V(0, 1.55, -23), 40]],
  6: [[V(0.25, 1.3, -6.3), V(0.35, 1.3, -6.9), V(1.6, 1.05, -9.75), V(1.6, 1.05, -9.75), 40], [V(0.5, 1.75, -7.0), V(0.6, 1.72, -7.3), V(1.6, 1.3, -9.75), V(1.6, 1.3, -9.75), 38]],
  final: [V(0, 2.1, -19.2), V(0, 2.0, -20.8), V(0, 3.0, -33), V(0, 2.9, -33), 42],
  outro: [V(0.45, 1.95, -1.9), V(0.38, 1.95, -2.3), V(0, 1.85, -5.1), V(0, 1.85, -5.1), 38],
};
function setCam(s, u) { const k = ease(u); camera.position.lerpVectors(s[0], s[1], k); camera.lookAt(new THREE.Vector3().lerpVectors(s[2], s[3], k)); camera.fov = s[4]; camera.updateProjectionMatrix(); }

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.5, 0.86); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT*7.13)*43758.5453);}
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb;
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.9); c*=vec3(.95,.98,1.05);
      vec2 q=vUv-.5; q.x*=.7; float v=smoothstep(.82,.18,length(q)); c*=mix(.45,1.,v);
      c+=(h(vUv*1000.)-.5)*.04; c*=uFade; gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(grade);

// ---------- render ----------
const cap = document.getElementById('cap'), wm = document.getElementById('wm');
const roseBase = new THREE.Color(0x8ea0c8);
function render(t) {
  const seg = segs.find(s => t >= s.t0 && t < s.t1) || segs[segs.length - 1];
  const u = clamp((t - seg.t0) / (seg.t1 - seg.t0));
  const isOutro = seg.type === 'outro';
  figs.forEach((F, i) => {
    let mode = 'home';
    if (seg.type === 'final') mode = 'final';
    if (seg.type === 'char' && seg.i === i) mode = i === 0 && seg.shot === 1 ? 'walk' : i === 4 && seg.shot === 2 ? 'raise' : 'home';
    if (i === 0 && seg.type === 'intro') mode = 'home';
    pose(F, i, t, mode, u);
    F.root.visible = !isOutro || i === 0;
    setOpacity(F, 1); applyGlow(F, 1.5);
  });
  // Tuesday fades away while nobody names it
  if (seg.type === 'char' && seg.i === 1 && seg.shot === 2) setOpacity(figs[1], lerp(1, 0.25, ease(clamp(u * 1.3))));
  // Sunday blows out the candle at the end of its bar
  const sun = figs[6].candle; const out = seg.type === 'char' && seg.i === 6 && seg.shot === 2 ? clamp((u - 0.8) / 0.12) : (seg.type === 'final' || isOutro ? 1 : 0);
  sun.f.visible = out < 1; sun.f.scale.set(1 - out, 1.9 * (1 - out), 1 - out); sun.spr.material.opacity = 0.9 * (1 - out); sun.l.intensity = 0.9 * (1 - out);

  // candles
  let candleK = 1;
  if (seg.type === 'char' && seg.i === 4 && seg.shot === 2) candleK = 1 + 0.6 * ease(clamp(u * 1.5));
  if (seg.type === 'char' && seg.i === 6 && seg.shot === 2) candleK = lerp(1, 0.45, clamp((u - 0.8) / 0.12));
  if (seg.type === 'final') candleK = 0.55 + 0.6 * ease(u);
  if (isOutro) candleK = 0;
  flames.forEach(o => { const k = 1 + 0.12 * Math.sin(t * 11 + o.seed * 3) + 0.06 * Math.sin(t * 23 + o.seed); o.f.scale.y = 1.9 * k; o.f.visible = candleK > 0; o.spr.material.opacity = Math.min(1, 0.75 * k * candleK); });
  candleLights.forEach((l, k) => l.intensity = (7 + Math.sin(t * 9 + k) * 0.7) * candleK);
  dust.position.y = Math.sin(t * 0.3) * 0.15; dust.rotation.y = t * 0.004;

  // rose window colour follows the day
  let rc = roseBase.clone();
  if (seg.type === 'char') rc = new THREE.Color(CH[seg.i].color).lerp(new THREE.Color(0x8ea0c8), 0.2);
  if (seg.type === 'final') { const k = (t - seg.t0) / BAR; const a = Math.floor(k * 3.5) % 7, b = (a + 1) % 7; rc = new THREE.Color(CH[a].color).lerp(new THREE.Color(CH[b].color), (k * 3.5) % 1); }
  roseMat.color.copy(rc); roseLight.color.copy(rc); roseLight.intensity = isOutro ? 0 : 14;

  // global ambience
  const amb = isOutro ? 0.0 : 1;
  hemi.intensity = 1.5 * amb; moon.intensity = 1.1 * amb; roseMat.opacity = amb; shafts.forEach(s => s.visible = !isOutro);
  scene.fog.color.copy(FOG).multiplyScalar(amb); scene.background.copy(FOG).multiplyScalar(amb);
  key.intensity = 0; tint.intensity = 0; rimL.intensity = 0;

  if (seg.type === 'intro') setCam(SH.intro, u);
  else if (seg.type === 'char') {
    setCam(SH[seg.i][seg.shot - 1], u);
    const F = figs[seg.i]; const hp = new THREE.Vector3(); F.head.getWorldPosition(hp);
    const toCam = camera.position.clone().sub(hp).setY(0).normalize();
    const side = new THREE.Vector3(-toCam.z, 0, toCam.x);
    key.position.copy(hp).add(toCam.clone().multiplyScalar(2.2)).add(side.multiplyScalar(1.6)).add(V(0, 2.6, 0));
    key.target.position.copy(hp).add(V(0, -0.8, 0)); key.intensity = 8; key.color.set(0xe6ecff);
    tint.color.copy(F.col); tint.intensity = 0.9; tint.position.copy(hp).add(toCam.clone().multiplyScalar(0.7)).add(V(0, -0.55, 0));
    rimL.position.copy(hp).add(toCam.clone().multiplyScalar(-6)).add(V(0, 3, 0)); rimL.target.position.copy(hp); rimL.intensity = 1.6;
  } else if (seg.type === 'final') {
    setCam(SH.final, u);
    key.position.set(0, 7, -26); key.target.position.set(0, 1, -32.3); key.intensity = 60; key.angle = 0.6;
    tint.color.set(0xffd9a0); tint.intensity = 0;
  } else if (isOutro) {
    setCam(SH.outro, u);
    const F = figs[0]; applyGlow(F, 1.5 * ease(clamp((t - seg.t0 - 0.15) / 0.6)) * (1 + 0.2 * Math.sin(t * 6)));
    const hp = new THREE.Vector3(); F.head.getWorldPosition(hp);
    tint.color.copy(F.col); tint.intensity = 2.0 * ease(clamp((t - seg.t0 - 0.15) / 0.6)); tint.position.copy(hp).add(V(0.1, -0.5, 0.5));
    F.head.rotation.x = lerp(0.25, -0.05, ease(clamp(u * 1.4)));
  }
  if (seg.type !== 'final') key.angle = 0.42;

  // captions
  if (seg.text) {
    const [a, b] = seg.text; const kw = seg.type === 'char' ? CH[seg.i].kw : seg.type === 'outro' ? CH[0].kw : null;
    const html = seg.type === 'final' ? `${a}<b class="g">${b}</b>` : b ? `${a}<b style="color:${kw}">${b}</b>` : a;
    if (cap.innerHTML !== html) cap.innerHTML = html;
    const lt = t - seg.t0;
    const fi = seg.type === 'intro' ? clamp((lt - 0.3) / 0.6) : clamp(lt / 0.16);
    const fo = seg.type === 'outro' ? clamp((DURATION - 0.4 - t) / 0.5) : clamp((seg.t1 - t) / 0.12);
    cap.style.opacity = Math.min(fi, fo); cap.style.filter = `blur(${(1 - fi) * 6}px)`; cap.style.transform = `translateY(${(1 - fi) * 8}px)`;
  } else cap.style.opacity = 0;
  let fade = clamp(t / 0.7) * clamp((DURATION - t) / 0.6);
  grade.uniforms.uFade.value = fade; grade.uniforms.uT.value = (t * 30) % 97;
  wm.style.opacity = fade;
  composer.render();
}
window.renderAt = t => new Promise(res => { render(t); requestAnimationFrame(() => requestAnimationFrame(res)); });
window.DURATION = DURATION;
document.fonts.ready.then(() => { window.READY = true; });
