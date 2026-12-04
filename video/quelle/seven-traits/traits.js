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


import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
// ---------- characters ----------
const LIMBS = [];
function figure(c) {
  const col = new THREE.Color(c.color);
  const phys = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.6, metalness: 0, transparent: true, ...o });
  const suit = rimify(phys({ color: c.suitCol ?? 0x15171e, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(c.sheen ?? 0x5a6a90), roughness: 0.62 }), c.rimCol ?? 0x9fb2d6, c.rimK ?? 0.28);
  const suit2 = rimify(phys({ color: c.suit2Col ?? 0x20232d, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color(0x8090b8), roughness: 0.45 }), c.rimCol ?? 0x9fb2d6, (c.rimK ?? 0.28) * 1.2);
  const skin = rimify(phys({ color: c.skinCol ?? 0xd6d0c4, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }), c.rimCol ?? 0xffffff, c.skinRim ?? 0.05, 2.5);
  const shoeM = phys({ color: c.shoeCol ?? 0x060608, roughness: 0.25, clearcoat: 0.6 });
  const glow = new THREE.MeshStandardMaterial({ color: 0, emissive: col, emissiveIntensity: 1.6, roughness: 1, transparent: true });
  const mats = [suit, suit2, skin, shoeM, glow];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const HIP = 1.1, L = [], A = [];
  for (const s of [-1, 1]) {
    const hip = add(new THREE.Group(), s * 0.1, HIP, 0, body);
    const knee = add(new THREE.Group(), 0, -0.54, 0, hip);
    const ank = add(new THREE.Group(), 0, -0.53, 0, knee);
    add(rbox(0.13, 0.085, 0.31, 0.04, shoeM), 0, -0.02, 0.06, ank);
    L.push({ hip, knee, ank });
  }
  const torso = add(new THREE.Group(), 0, HIP, 0, body);
  const prof = [[0.17, -0.06], [0.205, 0.04], [0.19, 0.3], [0.205, 0.5], [0.245, 0.7], [0.262, 0.79], [0.21, 0.865], [0.09, 0.905], [0.0, 0.91]].map(([r, y]) => new THREE.Vector2(r, y));
  const jacket = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), suit); jacket.scale.z = 0.62; torso.add(jacket);
  // trouser seat (hides where the legs start)
  const seat = add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 16), suit), 0, -0.02, 0, torso); seat.scale.set(1.05, 0.55, 0.72);
  const v = new THREE.Shape(); v.moveTo(-0.1, 0); v.lineTo(0.1, 0); v.lineTo(0.0, -0.44); v.lineTo(-0.1, 0);
  const vg = new THREE.ExtrudeGeometry(v, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
  const shirt = add(new THREE.Mesh(vg, glow), 0, 0.88, 0.118, torso); shirt.rotation.x = -0.12;
  for (const s of [-1, 1]) { const lp = new THREE.Shape(); lp.moveTo(0, 0); lp.lineTo(s * 0.075, 0); lp.lineTo(s * 0.012, -0.47); lp.lineTo(0, 0);
    const lm = add(new THREE.Mesh(new THREE.ExtrudeGeometry(lp, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }), suit2), s * 0.1, 0.88, 0.12, torso); lm.rotation.x = -0.12; }
  add(new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), suit2), 0, 0.36, 0.13, torso);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 20), skin), 0, 0.93, 0, torso);
  const head = add(new THREE.Group(), 0, 1.14, 0, torso);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.265, 56, 40), skin), 0, 0, 0, head);
  for (const s of [-1, 1]) {
    const sh = add(new THREE.Group(), s * 0.255, 0.79, 0, torso);
    const shm = add(new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 14), suit), 0, -0.01, 0, sh);
    const el = add(new THREE.Group(), 0, -0.38, 0, sh);
    const hand = add(new THREE.Group(), 0, -0.37, 0, el);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.074, 24, 16), skin), 0, -0.01, 0, hand);
    const cuff = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.062, 0.03, 16), glow), 0, 0.075, 0, hand); cuff.visible = !!c.cuffs;
    A.push({ sh, el, hand });
  }
  const F = { root, body, torso, head, L, A, glow, mats, col, c, opacity: 1, limbs: [] };
  const limb = (a, b, cc, r0, r1) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), suit); m.castShadow = true; m.frustumCulled = false; scene.add(m); F.limbs.push({ m, a, b, c: cc, r0, r1 }); };
  for (const k of [0, 1]) { limb(A[k].sh, A[k].el, A[k].hand, 0.06, 0.05); limb(L[k].hip, L[k].knee, L[k].ank, 0.092, 0.07); }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  c.acc && c.acc(F);
  scene.add(root);
  return F;
}
// tapered tube through three joints
const _p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function updateLimbs(F) {
  for (const L of F.limbs) {
    L.a.getWorldPosition(_p[0]); L.b.getWorldPosition(_p[1]); L.c.getWorldPosition(_p[2]);
    const curve = new THREE.CatmullRomCurve3([_p[0].clone(), _p[1].clone(), _p[2].clone()], false, 'centripetal', 0.5);
    const g = new THREE.TubeGeometry(curve, 18, 1, 12, false);
    const pos = g.attributes.position, nrm = g.attributes.normal; const seg = 19, rad = 13;
    const pts = curve.getSpacedPoints(18);
    for (let i = 0; i < seg; i++) { const r = lerp(L.r0, L.r1, i / (seg - 1)); const c = pts[i];
      for (let j = 0; j < rad; j++) { const idx = i * rad + j; pos.setXYZ(idx, c.x + nrm.getX(idx) * r, c.y + nrm.getY(idx) * r, c.z + nrm.getZ(idx) * r); } }
    pos.needsUpdate = true; L.m.geometry.dispose(); L.m.geometry = g; L.m.visible = F.root.visible;
  }
}
const setOpacity = (F, o) => { if (F.opacity === o) return; F.opacity = o; F.mats.forEach(m => { m.opacity = o; m.depthWrite = o > 0.98; }); };

// accessories
const ACC = {
  motivation(F) { const b = new THREE.Shape(); b.moveTo(0.02, 0.07); b.lineTo(-0.03, 0.0); b.lineTo(0.0, 0.0); b.lineTo(-0.02, -0.07); b.lineTo(0.035, 0.012); b.lineTo(0.005, 0.012); b.lineTo(0.02, 0.07);
    add(new THREE.Mesh(new THREE.ExtrudeGeometry(b, { depth: 0.01, bevelEnabled: false }), F.glow), 0.15, 0.66, 0.15, F.torso).rotation.x = -0.15;
    F.L.forEach(l => l.ank.children[0].material = new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, roughness: 0.4, transparent: true })); F.mats.push(...F.L.map(l => l.ank.children[0].material)); },
  discipline(F) { const gold = new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.25, transparent: true }); F.mats.push(gold);
    const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 8, 24), gold), 0, 0.06, 0, F.A[0].hand); w.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) add(rbox(0.16, 0.035, 0.2, 0.012, F.mats[1]), s * 0.25, 0.86, 0, F.torso); },
  focus(F) { const hb = new THREE.MeshStandardMaterial({ color: 0x0a2a26, emissive: 0x5eead4, emissiveIntensity: 0.45, roughness: 0.6, transparent: true }); F.mats.push(hb); const b = add(new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.03, 10, 48), hb), 0, 0.08, 0, F.head); b.rotation.x = Math.PI / 2 - 0.1;
    for (const s of [-1, 1]) { const tl = add(rbox(0.05, 0.26, 0.012, 0.005, hb), s * 0.05, -0.02, -0.27, F.head); tl.rotation.set(0.6, 0, s * 0.3); } },
  ego(F) { const gold = new THREE.MeshPhysicalMaterial({ color: 0xe0b040, metalness: 1, roughness: 0.2, transparent: true }); F.mats.push(gold);
    const ch = add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 40, Math.PI), gold), 0, 0.86, 0.06, F.torso); ch.rotation.set(Math.PI / 2 + 0.5, 0, Math.PI);
    const visor = add(new THREE.Mesh(new THREE.SphereGeometry(0.268, 40, 12, -0.9, 1.8, 1.25, 0.38), new THREE.MeshPhysicalMaterial({ color: 0x050508, roughness: 0.05, metalness: 0.4, clearcoat: 1, transparent: true })), 0, 0, 0.0, F.head);
    F.mats.push(visor.material); const hair = add(new THREE.Mesh(new THREE.SphereGeometry(0.272, 40, 16, 0, Math.PI * 2, 0, 1.0), new THREE.MeshPhysicalMaterial({ color: 0x18121e, roughness: 0.2, clearcoat: 1, transparent: true })), 0, 0.012, -0.01, F.head);
    F.mats.push(hair.material); hair.rotation.x = -0.35; },
  fear(F) { const m = new THREE.MeshStandardMaterial({ color: 0x141a16, roughness: 1, transparent: true }); F.mats.push(m);
    const hood = add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 24, Math.PI * 0.7, Math.PI * 1.6, 0, Math.PI * 0.66), m), 0, 0.03, -0.03, F.head);
    const cape = add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.7, 24, 1, true, Math.PI * 0.75, Math.PI * 1.5), m), 0, 0.55, -0.02, F.torso); },
  doubt(F) { const m = new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: 0.3, transparent: true }); F.mats.push(m);
    for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 8, 24), m), s * 0.1, 0.02, 0.252, F.head);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.01), m), 0, 0.03, 0.268, F.head); },
  laziness(F) { const m = new THREE.MeshPhysicalMaterial({ color: 0x6a4a2a, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xa07a4a), transparent: true }); F.mats.push(m);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.285, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m), 0, 0.03, 0, F.head);
    const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 40), m), 0, 0.05, 0, F.head); r.rotation.x = Math.PI / 2;
    const p = add(rbox(0.085, 0.16, 0.014, 0.01, new THREE.MeshPhysicalMaterial({ color: 0x111111, transparent: true })), 0, -0.05, 0.07, F.A[1].hand); p.rotation.x = -1.0;
    const scr = add(new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), E(0xffc890, 1.6)), 0, 0, 0.008, p); F.phone = p; },
};
const SH_ = { suitCol: 0x08090c, suit2Col: 0x101116, sheen: 0x3a2020, rimK: 0.24, skinRim: 0.28 };
const TR = [
  { name: 'MOTIVATION', color: 0xffcc33, kw: '#ffd23f', acc: ACC.motivation, cuffs: true },
  { name: 'DISCIPLINE', color: 0x3b82f6, kw: '#4c8dff', acc: ACC.discipline },
  { name: 'FOCUS', color: 0x5eead4, kw: '#6ff0dc', acc: ACC.focus, cuffs: true },
  { name: 'EGO', color: 0xb15cff, kw: '#bb6dff', acc: ACC.ego, ...SH_, skinCol: 0x3a3442, rimCol: 0xc07aff },
  { name: 'FEAR', color: 0x4ade80, kw: '#56e58c', acc: ACC.fear, ...SH_, skinCol: 0x2d3530, rimCol: 0x6aff9a },
  { name: 'DOUBT', color: 0x9aa7bd, kw: '#b4c0d4', acc: ACC.doubt, ...SH_, skinCol: 0x34373d, rimCol: 0xb8c6dc },
  { name: 'LAZINESS', color: 0xd9822b, kw: '#e8913a', acc: ACC.laziness, ...SH_, skinCol: 0x3a332c, rimCol: 0xe0a060 },
];
const ACT = TR.map(figure);

// ---------- poses ----------
const DEF = { by: 0, bx: 0, bz: 0, tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, lh: 0, lk: 0, rh: 0, rk: 0, lhz: 0, rhz: 0, la: 0, ra: 0,
  s0x: 0.02, s0z: -0.08, e0: -0.15, s1x: 0.02, s1z: 0.08, e1: -0.15, fall: 0, ry: 0 };
const GUARD = { by: -0.06, ty: 0.3, hx: 0.12, s0x: -1.15, s0z: 0.45, e0: -1.9, s1x: -1.05, s1z: -0.45, e1: -1.9, lh: -0.3, lk: 0.35, rh: 0.25, rk: 0.35, la: -0.05, ra: -0.6 };
const P = {
  stand: {},
  guard: GUARD,
  punch1: { ...GUARD, s1x: -1.57, s1z: -0.12, e1: -0.04, ty: -0.35, bx: 0.12, hx: 0.05, rh: 0.35, ra: -0.7 },
  punch0: { ...GUARD, s0x: -1.57, s0z: 0.12, e0: -0.04, ty: 0.65, bx: 0.12, hx: 0.05 },
  upper: { ...GUARD, s1x: -2.6, s1z: -0.2, e1: -0.75, by: 0.02, ty: -0.4, tx: -0.2, hx: -0.25, lk: 0.1, rk: 0.1 },
  kick: { ...GUARD, rh: -1.65, rk: 0.08, ra: 0.3, lh: 0.1, lk: 0.18, tx: -0.38, s0x: -0.5, s0z: 0.6, e0: -1.3, s1x: 0.45, s1z: -0.5, e1: -0.6, ty: -0.2 },
  block: { ...GUARD, s0x: -1.5, s0z: 0.7, e0: -1.65, s1x: -1.5, s1z: -0.7, e1: -1.65, hx: 0.3, by: -0.12, lk: 0.45, rk: 0.45 },
  hit: { tx: -0.5, hx: -0.65, s0x: 0.5, s0z: -0.9, e0: -0.3, s1x: 0.5, s1z: 0.9, e1: -0.3, lk: 0.25, rh: -0.3, rk: 0.4 },
  kneel: { lh: -1.5, lk: 1.55, rh: 0.15, rk: 1.5, ra: 0.9, by: -0.5, tx: 0.4, hx: 0.55, s1x: -0.15, e1: -0.2, s0x: -0.65, s0z: 0.2, e0: -0.9 },
  rise: { s0z: -0.16, s1z: 0.16, e0: -0.25, e1: -0.25, hx: -0.06, tx: -0.04 },
  behind: { s0x: 0.35, s0z: 0.12, e0: -0.55, s1x: 0.35, s1z: -0.12, e1: -0.55, hx: -0.04, tx: -0.03 },
  crossed: { s0x: -0.75, s0z: 0.75, e0: -1.85, s1x: -0.65, s1z: -0.8, e1: -1.85, hx: -0.22, tx: -0.08, lhz: -0.06, rhz: 0.06 },
  hunch: { tx: 0.35, hx: 0.25, by: -0.08, s0x: -0.9, s0z: 0.55, e0: -1.9, s1x: -0.9, s1z: -0.55, e1: -1.9, lk: 0.3, rk: 0.3, lh: -0.15, rh: -0.15 },
  think: { s1x: -1.15, s1z: -0.35, e1: -2.25, s0x: -0.55, s0z: 0.55, e0: -1.6, hz: 0.22, hx: 0.12, ty: -0.15 },
  sit: { by: -0.44, lh: -1.5, lk: 1.4, rh: -1.45, rk: 1.25, lhz: -0.1, rhz: 0.12, tx: -0.12, hx: 0.38, s1x: -0.95, s1z: 0.05, e1: -1.0, s0x: 0.1, s0z: -0.25, e0: -0.4 },
  power: { s0x: 0.4, s0z: -0.4, e0: -0.6, s1x: 0.4, s1z: 0.4, e1: -0.6, hx: -0.45, tx: -0.2, by: -0.04, lk: 0.15, rk: 0.15, lhz: -0.08, rhz: 0.08 },
  tired: { tx: 0.3, hx: 0.4, by: -0.12, s0x: 0.1, s0z: -0.15, e0: -0.3, s1x: 0.1, s1z: 0.15, e1: -0.3, lk: 0.4, rk: 0.4, lh: -0.2, rh: -0.15 },
};
const full = p => ({ ...DEF, ...p });
function applyPose(F, p) {
  F.body.position.set(0, p.by, 0); F.body.rotation.set(p.bx, 0, p.bz);
  F.torso.rotation.set(p.tx, p.ty, p.tz); F.head.rotation.set(p.hx, p.hy, p.hz);
  F.L[0].hip.rotation.set(p.lh, 0, p.lhz); F.L[0].knee.rotation.set(p.lk, 0, 0); F.L[0].ank.rotation.set(p.la, 0, 0);
  F.L[1].hip.rotation.set(p.rh, 0, p.rhz); F.L[1].knee.rotation.set(p.rk, 0, 0); F.L[1].ank.rotation.set(p.ra, 0, 0);
  F.A[0].sh.rotation.set(p.s0x, 0, p.s0z); F.A[0].el.rotation.set(p.e0, 0, 0);
  F.A[1].sh.rotation.set(p.s1x, 0, p.s1z); F.A[1].el.rotation.set(p.e1, 0, 0);
}
const ease = x => x * x * (3 - 2 * x), eOut = x => 1 - Math.pow(1 - x, 3), eBack = x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const angTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);

// ---------- choreography (scene beats) ----------
const MOT = 0, DIS = 1, FOC = 2, EGO = 3, FEA = 4, DOU = 5, LAZ = 6;
const HOME = { [MOT]: [-1.7, -21.9, Math.PI], [DIS]: [0, -21.5, Math.PI], [FOC]: [1.7, -21.9, Math.PI], [EGO]: [0, -28.7, 0], [FEA]: [-1.9, -28.2, 0], [DOU]: [1.9, -28.2, 0], [LAZ]: [3.0, -32.45, -0.25] };
const HOMEY = { [LAZ]: 0.66 };
const K = TR.map(() => []);
const k = (a, b, pose, x, z, yaw, o = {}) => K[a].push({ b, pose, x, z, yaw, o });
const IDLE = { [MOT]: 'guard', [DIS]: 'behind', [FOC]: 'rise', [EGO]: 'crossed', [FEA]: 'hunch', [DOU]: 'think', [LAZ]: 'sit' };
for (let a = 0; a < 7; a++) { const h = HOME[a]; k(a, 0, IDLE[a], h[0], h[1], h[2], { y: HOMEY[a] ?? 0 }); }
// --- fight 1: motivation vs doubt (b40-45)
k(MOT, 39.6, 'guard', -1.7, -21.9, 'face:5');
k(MOT, 41.8, 'guard', 1.25, -27.45, 'face:5', { run: 1 });
k(MOT, 42.0, 'punch0', 1.25, -27.45, 'face:5'); k(MOT, 42.35, 'guard', 1.25, -27.45, 'face:5');
k(MOT, 42.5, 'punch1', 1.25, -27.45, 'face:5'); k(MOT, 42.85, 'guard', 1.25, -27.45, 'face:5');
k(MOT, 43.0, 'punch0', 1.25, -27.45, 'face:5'); k(MOT, 43.6, 'guard', 1.25, -27.45, 'face:5');
k(MOT, 44.0, 'upper', 1.25, -27.45, 'face:5'); k(MOT, 45.0, 'guard', 1.4, -27.6, 'face:6');
k(DOU, 40.2, 'think', 1.9, -28.2, 'face:0'); k(DOU, 41.4, 'guard', 1.9, -28.2, 'face:0');
k(DOU, 42.1, 'hit', 1.95, -28.3, 'face:0', { hx: -0.3 }); k(DOU, 42.4, 'guard', 1.95, -28.3, 'face:0');
k(DOU, 42.6, 'hit', 2.0, -28.4, 'face:0', { hx: -0.3 }); k(DOU, 42.9, 'guard', 2.0, -28.4, 'face:0');
k(DOU, 43.1, 'hit', 2.05, -28.5, 'face:0'); k(DOU, 43.8, 'guard', 2.05, -28.5, 'face:0');
k(DOU, 44.2, 'hit', 2.4, -29.2, 'face:0'); k(DOU, 45.0, 'hit', 2.9, -30.0, 'face:0');
ACT[DOU].dieAt = 44.12;
// --- motivation vs laziness: motivation burns out (b45-50)
k(LAZ, 41.0, 'sit', 3.0, -32.45, -0.25, { y: 0.66 }); k(LAZ, 43.5, 'stand', 2.7, -30.0, 'face:0', { y: 0 });
k(LAZ, 45.0, 'guard', 2.45, -28.55, 'face:0'); k(LAZ, 46.0, 'guard', 2.45, -28.55, 'face:0');
k(LAZ, 46.3, 'block', 2.45, -28.55, 'face:0'); k(LAZ, 47.4, 'block', 2.45, -28.55, 'face:0'); k(LAZ, 48.2, 'guard', 2.45, -28.55, 'face:0');
k(LAZ, 49.0, 'punch1', 2.45, -28.55, 'face:0'); k(LAZ, 49.6, 'guard', 2.45, -28.55, 'face:0');
k(MOT, 46.0, 'punch1', 1.75, -27.85, 'face:6'); k(MOT, 46.5, 'guard', 1.75, -27.85, 'face:6');
k(MOT, 47.0, 'punch0', 1.75, -27.85, 'face:6'); k(MOT, 47.6, 'tired', 1.75, -27.85, 'face:6');
k(MOT, 48.6, 'tired', 1.75, -27.85, 'face:6');
k(MOT, 49.15, 'hit', 1.35, -27.4, 'face:6'); k(MOT, 50.2, 'kneel', 0.9, -26.9, 'face:6'); k(MOT, 66.0, 'kneel', 0.9, -26.9, 'face:6');
// --- discipline walks in (b49.5-53) and beats laziness (b53-55)
k(DIS, 49.5, 'behind', 0, -21.5, 'face:6');
k(DIS, 53.0, 'guard', 1.75, -27.75, 'face:6', { walk: 1 });
k(DIS, 53.6, 'guard', 1.75, -27.75, 'face:6');
k(DIS, 54.0, 'punch1', 1.75, -27.75, 'face:6'); k(DIS, 54.35, 'guard', 1.75, -27.75, 'face:6');
k(DIS, 54.5, 'punch0', 1.75, -27.75, 'face:6'); k(DIS, 54.8, 'guard', 1.75, -27.75, 'face:6');
k(DIS, 55.0, 'upper', 1.75, -27.75, 'face:6'); k(DIS, 55.8, 'guard', 1.75, -27.75, 'face:4');
k(LAZ, 53.0, 'guard', 2.45, -28.55, 'face:1'); k(LAZ, 53.6, 'guard', 2.45, -28.55, 'face:1');
k(LAZ, 54.1, 'hit', 2.5, -28.6, 'face:1', { hx: -0.3 }); k(LAZ, 54.4, 'guard', 2.5, -28.6, 'face:1');
k(LAZ, 54.6, 'hit', 2.55, -28.7, 'face:1', { hx: -0.3 }); k(LAZ, 54.85, 'guard', 2.55, -28.7, 'face:1');
k(LAZ, 55.2, 'hit', 3.0, -29.4, 'face:1'); k(LAZ, 56.0, 'hit', 3.5, -30.2, 'face:1');
ACT[LAZ].dieAt = 55.12;
// --- discipline vs fear (b56-58)
k(FEA, 54.5, 'hunch', -1.9, -28.2, 'face:1'); k(FEA, 56.0, 'guard', 0.95, -27.9, 'face:1', { run: 1 });
k(FEA, 56.4, 'guard', 0.95, -27.9, 'face:1'); k(FEA, 56.7, 'kick', 0.95, -27.9, 'face:1'); k(FEA, 57.5, 'guard', 0.95, -27.9, 'face:1');
k(FEA, 58.15, 'hit', 0.6, -28.0, 'face:1'); k(FEA, 59.0, 'hit', 0.1, -28.2, 'face:1');
k(DIS, 56.5, 'guard', 1.75, -27.75, 'face:4'); k(DIS, 56.8, 'block', 1.75, -27.75, 'face:4'); k(DIS, 57.6, 'guard', 1.75, -27.75, 'face:4');
k(DIS, 58.0, 'kick', 1.75, -27.75, 'face:4'); k(DIS, 59.0, 'guard', 1.75, -27.75, 'face:3');
ACT[FEA].dieAt = 58.12;
// --- ego (b60-71)
k(EGO, 59.0, 'crossed', 0, -28.7, 0); k(EGO, 60.0, 'crossed', 0, -28.7, 'face:2');
k(EGO, 61.6, 'guard', 1.0, -27.0, 'face:2', { walk: 1 }); k(EGO, 62.0, 'punch1', 1.0, -27.0, 'face:2'); k(EGO, 62.6, 'guard', 1.0, -27.0, 'face:1');
k(EGO, 64.0, 'guard', 1.0, -27.0, 'face:1'); k(EGO, 64.3, 'punch1', 1.0, -27.0, 'face:1'); k(EGO, 64.8, 'guard', 1.0, -27.0, 'face:1');
k(EGO, 65.0, 'block', 1.0, -27.0, 'face:1'); k(EGO, 65.6, 'guard', 1.0, -27.0, 'face:1');
k(EGO, 66.0, 'upper', 1.0, -27.0, 'face:1'); k(EGO, 66.8, 'guard', 1.0, -27.0, 'face:1');
k(EGO, 68.1, 'hit', 0.9, -27.15, 'face:1', { hx: -0.3 }); k(EGO, 68.5, 'guard', 0.9, -27.15, 'face:1');
k(EGO, 69.1, 'hit', 0.85, -27.3, 'face:1', { hx: -0.3 }); k(EGO, 69.6, 'guard', 0.85, -27.3, 'face:1');
k(EGO, 70.2, 'hit', 0.5, -27.9, 'face:1'); k(EGO, 71.2, 'hit', 0.1, -28.8, 'face:1');
ACT[EGO].dieAt = 70.12;
k(FOC, 59.0, 'rise', 1.7, -21.9, Math.PI); k(FOC, 61.5, 'guard', 1.35, -25.75, 'face:3', { walk: 1 });
k(FOC, 62.15, 'hit', 1.5, -25.4, 'face:3'); k(FOC, 63.0, 'guard', 1.45, -25.6, 'face:3');
k(FOC, 67.6, 'guard', 1.45, -25.6, 'face:3'); k(FOC, 68.0, 'punch0', 1.45, -25.6, 'face:3'); k(FOC, 68.5, 'guard', 1.45, -25.6, 'face:3');
k(FOC, 69.0, 'kick', 1.45, -25.6, 'face:3'); k(FOC, 69.8, 'guard', 1.45, -25.6, 'face:3'); k(FOC, 72.0, 'rise', 1.45, -25.6, 'face:3');
k(DIS, 62.0, 'guard', 1.75, -27.75, 'face:3'); k(DIS, 63.4, 'guard', 1.55, -26.0, 'face:3');
k(DIS, 64.3, 'block', 1.55, -26.0, 'face:3'); k(DIS, 64.8, 'guard', 1.55, -26.0, 'face:3');
k(DIS, 65.0, 'punch1', 1.55, -26.0, 'face:3'); k(DIS, 65.5, 'guard', 1.55, -26.0, 'face:3');
k(DIS, 66.1, 'hit', 1.75, -25.7, 'face:3'); k(DIS, 66.9, 'guard', 1.65, -25.85, 'face:3');
k(DIS, 67.7, 'guard', 1.65, -25.85, 'face:3'); k(DIS, 68.0, 'punch1', 1.65, -25.85, 'face:3'); k(DIS, 68.5, 'guard', 1.65, -25.85, 'face:3');
k(DIS, 69.7, 'guard', 1.65, -25.85, 'face:3'); k(DIS, 70.0, 'upper', 1.65, -25.85, 'face:3'); k(DIS, 71.0, 'rise', 1.65, -25.85, 'face:3');
// --- finale (b72-88): all three stand together facing camera (+z)
k(MOT, 72.0, 'kneel', 0.9, -26.9, 'face:6'); k(MOT, 73.2, 'rise', 0.9, -26.9, 0.0);
k(MOT, 76.0, 'rise', -0.8, -26.2, 0.15, { walk: 1 }); k(MOT, 80, 'power', -0.8, -26.2, 0.15);
k(DIS, 73.0, 'rise', 1.65, -25.85, 0); k(DIS, 76.0, 'behind', 0.2, -26.0, 0, { walk: 1 }); k(DIS, 80, 'power', 0.2, -26.0, 0);
k(FOC, 73.0, 'rise', 1.45, -25.6, 0); k(FOC, 76.0, 'rise', 1.2, -26.25, -0.15, { walk: 1 }); k(FOC, 80, 'power', 1.2, -26.25, -0.15);
const RAMPS = [44.0, 55.0, 58.0, 70.0];
const HITS = [[42.0, DOU, .5], [42.5, DOU, .5], [43.0, DOU, .6], [44.0, DOU, 1.2], [46.3, LAZ, .3], [47.0, LAZ, .3], [49.1, MOT, .8],
  [54.0, LAZ, .5], [54.5, LAZ, .5], [55.0, LAZ, 1.2], [56.8, DIS, .5], [58.0, FEA, 1.2], [62.05, FOC, .8], [64.3, DIS, .4], [65.0, EGO, .4], [66.05, DIS, .8],
  [68.0, EGO, .7], [69.0, EGO, .7], [70.0, EGO, 1.8]];
for (let a = 0; a < 7; a++) K[a].sort((p, q) => p.b - q.b);

// time remap: slow motion right after big hits, faster just before (net zero drift)
const SIG = 0.22, AMP = 0.72;
const spd = b => 1 + RAMPS.reduce((s, h) => s + AMP * (Math.exp(-(((b - h + 0.5) / SIG) ** 2)) - Math.exp(-(((b - h - 0.3) / SIG) ** 2))), 0);
const REMAP = []; { let sb = 0; for (let i = 0; i <= 100 * 400; i++) { REMAP.push(sb); sb += spd(i / 400) / 400; } }
const sceneBeat = b => { const i = Math.min(REMAP.length - 2, Math.floor(b * 400)); return lerp(REMAP[i], REMAP[i + 1], b * 400 - i); };
window.videoBeatOf = sbt => { let lo = 0, hi = 99; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (sceneBeat(m) < sbt) lo = m; else hi = m; } return lo; };

const posOf = (a, b) => { const ks = K[a]; let i = 0; while (i < ks.length - 1 && ks[i + 1].b <= b) i++; const A0 = ks[i], A1 = ks[Math.min(i + 1, ks.length - 1)];
  const kk = A1 === A0 ? 0 : clamp((b - A0.b) / (A1.b - A0.b)); return [lerp(A0.x, A1.x, eOut(kk)), lerp(A0.z, A1.z, eOut(kk))]; };
function yawOf(a, key, b) { if (typeof key.yaw === 'number') return key.yaw; const o = +key.yaw.split(':')[1]; return angTo(posOf(a, b), posOf(o, b)); }
const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
function gait(F, ph, amp, run) {
  F.L.forEach((l, j) => { const p = ph + j * Math.PI; l.hip.rotation.x += -(run ? 0.75 : 0.42) * Math.sin(p) * amp; l.knee.rotation.x += Math.max(0, Math.sin(p + 1.5)) * (run ? 1.15 : 0.6) * amp; });
  F.A.forEach((A, j) => { const p = ph + j * Math.PI; A.sh.rotation.x += (run ? 0.0 : 0.3) * Math.sin(p) * amp; });
  F.body.position.y += (-Math.abs(Math.cos(ph)) * (run ? 0.06 : 0.03) + 0.015) * amp; F.body.rotation.x += (run ? 0.18 : 0.03) * amp;
}
function animate(a, b, t) {
  const F = ACT[a], ks = K[a]; let i = 0; while (i < ks.length - 1 && ks[i + 1].b <= b) i++;
  const A0 = ks[i], A1 = ks[Math.min(i + 1, ks.length - 1)];
  const span = A1.b - A0.b, kk = A1 === A0 ? 1 : clamp((b - A0.b) / span);
  const fast = span < 0.6, kp = fast ? (A1.pose === 'hit' ? eOut(kk) : eBack(kk)) : ease(kk);
  const p0 = full({ ...P[A0.pose], ...A0.o }), p1 = full({ ...P[A1.pose], ...A1.o }); const p = {};
  for (const key in p0) p[key] = lerp(p0[key], p1[key], kp);
  const bpmHz = BPM / 60;
  // character idles
  const idleP = A1 === A0 || A0.pose === A1.pose ? A0.pose : null;
  if (A0.pose === 'guard') { p.by += Math.abs(Math.sin(t * Math.PI * bpmHz)) * 0.03 - 0.02; p.ty += Math.sin(t * Math.PI * bpmHz) * 0.05; }
  if (idleP === 'hunch') { p.tz += Math.sin(t * 37) * 0.012; p.hz += Math.sin(t * 41) * 0.02; }
  if (idleP === 'think') { p.hz += Math.sin(t * 0.9) * 0.08; }
  if (idleP === 'sit') { p.hx += Math.sin(t * 0.7) * 0.04; }
  if (idleP === 'crossed') { p.hy += Math.sin(t * 0.6) * 0.15; }
  if (idleP === 'tired') { p.tx += Math.sin(t * 5) * 0.04; p.by += Math.sin(t * 5) * 0.015; }
  p.tx += Math.sin(t * 2 + a) * 0.012; p.hx += Math.sin(t * 1.3 + a) * 0.01;
  applyPose(F, p);
  const moving = (A1.o.run || A1.o.walk) && kk < 1 && kk > 0;
  if (moving) gait(F, b * Math.PI * (A1.o.run ? 1.6 : 1.0), 1, !!A1.o.run);
  const lin = A1.o.run || A1.o.walk;
  const x = lerp(A0.x, A1.x, lin ? kk : eOut(kk)), z = lerp(A0.z, A1.z, lin ? kk : eOut(kk));
  const y = lerp(A0.o.y ?? 0, A1.o.y ?? (A0.o.y ?? 0), ease(kk));
  F.yaw = angLerp(yawOf(a, A0, b), yawOf(a, A1, b), lin ? clamp(kk * 4) : kp);
  F.root.position.set(x, y + p.ry, z); F.root.rotation.set(0, F.yaw, 0);
  let op = 1; if (F.dieAt !== undefined && b > F.dieAt) op = clamp(1 - (b - F.dieAt) / 0.4);
  F.root.visible = op > 0.01; setOpacity(F, op < 1 ? op : 1);
}

// ---------- effects ----------
function burst(color, n = 650) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), dir = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = hash(i * 3.1 + color % 97) * 2 - 1, th = hash(i * 7.7 + 1) * Math.PI * 2, s = 0.5 + hash(i * 1.3 + 5) * 2.8, r = Math.sqrt(1 - u * u);
    dir[i * 3] = r * Math.cos(th) * s; dir[i * 3 + 1] = u * s * 0.7 + 0.5; dir[i * 3 + 2] = r * Math.sin(th) * s; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size: 0.04, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return { p, dir, n, pos, g, m };
}
ACT.forEach((F, a) => { if (F.dieAt !== undefined) F.burst = burst(TR[a].color); });
function updBurst(F, b) {
  const B = F.burst; if (!B) return; const dt = (b - F.dieAt) * BEAT;
  if (dt < 0 || dt > 2.4) { B.m.opacity = 0; return; }
  if (!B.origin) { const c = new THREE.Vector3(); F.torso.getWorldPosition(c); c.y += 0.45; B.origin = c; } const o = B.origin;
  for (let i = 0; i < B.n; i++) { const s = Math.min(dt, 0.7) + Math.max(0, dt - 0.7) * 0.12; B.pos[i * 3] = o.x + B.dir[i * 3] * s; B.pos[i * 3 + 1] = o.y + B.dir[i * 3 + 1] * s - 0.3 * dt * dt + (hash(i) - 0.5) * 0.6; B.pos[i * 3 + 2] = o.z + B.dir[i * 3 + 2] * s; }
  B.g.attributes.position.needsUpdate = true; B.m.opacity = clamp(1.3 - dt * 0.6);
}
const flashSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); scene.add(flashSpr);
const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
scene.add(ring);

// ---------- shots (video beats) ----------
const SHOTS = [
  [0, 'wide', { ang: 0.0, d: 13, h: 4.0, orbit: 0.12, tgtY: 1.4, c: [0, -25] }],
  [4, 'wide', { ang: -0.5, d: 6.2, h: 1.2, orbit: 0.15, tgtY: 1.6, c: [0, -25.1] }],
  ...TR.flatMap((_, i) => [[8 + i * 4, 'intro1', { a: i }], [10 + i * 4, 'intro2', { a: i }]]),
  [36, 'wide', { ang: 0.55, d: 7.8, h: 1.6, orbit: -0.1, tgtY: 1.5, c: [0, -25.1] }],
  [38, 'ots', { a: DIS, b: EGO, d: 2.2 }],
  [40, 'track', { a: MOT, side: 1 }],
  [41.5, 'low', { a: DOU, d: 3.2, side: 0.6 }],
  [42, 'side', { a: MOT, b: DOU, d: 2.8, h: 1.5 }],
  [42.5, 'ots', { a: DOU, b: MOT, d: 2 }],
  [43, 'side', { a: MOT, b: DOU, d: 2.5, h: 1.8, rot: -0.4 }],
  [43.5, 'side', { a: MOT, b: DOU, d: 3.2, h: 0.55, ty: 1.4 }],
  [45, 'face', { a: LAZ, d: 2.4, h: 1.9, side: 0.4, ty: 1.85 }],
  [46, 'side', { a: MOT, b: LAZ, d: 2.8, h: 1.6 }],
  [47, 'face', { a: MOT, d: 2.4, h: 1.8, side: -0.4, ty: 1.75 }],
  [48, 'ots', { a: LAZ, b: MOT, d: 2 }],
  [49, 'side', { a: MOT, b: LAZ, d: 3.4, h: 1.1 }],
  [50, 'face', { a: MOT, d: 2.4, h: 1.2, side: 0.5, ty: 1.2 }],
  [51, 'track', { a: DIS, side: -1, walk: 1 }],
  [53, 'side', { a: DIS, b: LAZ, d: 2.8, h: 1.6 }],
  [54, 'ots', { a: LAZ, b: DIS, d: 2 }],
  [54.5, 'side', { a: DIS, b: LAZ, d: 3.2, h: 0.55, ty: 1.4 }],
  [56, 'low', { a: FEA, d: 3.4, side: -0.3 }],
  [57, 'side', { a: DIS, b: FEA, d: 2.8, h: 1.5 }],
  [57.5, 'side', { a: DIS, b: FEA, d: 3.2, h: 0.6, ty: 1.4, rot: -0.3 }],
  [59, 'face', { a: DIS, d: 2.3, h: 1.85, side: 0.3, ty: 1.8 }],
  [60, 'low', { a: EGO, d: 3.4, side: 0.2 }],
  [61.5, 'side', { a: FOC, b: EGO, d: 3.0, h: 1.4 }],
  [63, 'face', { a: EGO, d: 2.4, h: 1.85, side: -0.25, ty: 1.85, dolly: 0.15 }],
  [64, 'side', { a: DIS, b: EGO, d: 2.8, h: 1.6 }],
  [65, 'ots', { a: EGO, b: DIS, d: 2 }],
  [65.5, 'side', { a: DIS, b: EGO, d: 2.8, h: 1.4, rot: -0.35 }],
  [67, 'group', { as: [DIS, FOC, EGO], ang: 2.2, h: 1.4, d: 4.6 }],
  [68, 'ots', { a: FOC, b: EGO, d: 2 }],
  [69, 'side', { a: FOC, b: EGO, d: 3.0, h: 1.0 }],
  [69.5, 'side', { a: DIS, b: EGO, d: 3.3, h: 0.55, ty: 1.45 }],
  [71, 'wide', { ang: 0.7, d: 7, h: 1.8, orbit: 0.12, tgtY: 1.3, c: [1, -26.5] }],
  [72, 'face', { a: MOT, d: 2.4, h: 1.3, side: 0.3, ty: 1.4 }],
  [74, 'orbit', { a: DIS, d: 7, h: 1.3, from: -0.8, to: 0.35, ty: 2.3 }],
  [78, 'low', { a: DIS, d: 5.2, side: 0.0, slow: 1 }],
  [80, 'face', { a: DIS, d: 3.4, h: 1.7, side: 0, ty: 1.8, dolly: 0.25 }],
];
const END = 88, DURATION = END * BEAT + 0.6;
function headPos(a) { const v = new THREE.Vector3(); ACT[a].head.getWorldPosition(v); return v; }
function rootPos(a) { return ACT[a].root.position.clone(); }
function facing(a) { const y = ACT[a].yaw; return V(Math.sin(y), 0, Math.cos(y)); }
const INTRO_SIDE = [0.35, -0.3, 0.4, -0.35, 0.3, -0.4, 0.5];
function shotCam(s, u) {
  const [, type, q] = s; let cam, tgt;
  if (type === 'wide') { const an = q.ang + q.orbit * u; const d = q.d * (1 - 0.05 * u); cam = V(q.c[0] + Math.sin(an) * d, q.h, q.c[1] + Math.cos(an) * d); tgt = V(q.c[0], q.tgtY, q.c[1]); }
  else if (type === 'intro1') { const r = rootPos(q.a), f = facing(q.a), an = Math.atan2(f.x, f.z) + INTRO_SIDE[q.a]; const d = 4.6 * (1 - 0.08 * u);
    const sit = q.a === LAZ; cam = V(r.x + Math.sin(an) * d, sit ? 1.3 : 1.05, r.z + Math.cos(an) * d); tgt = V(r.x, sit ? 1.4 : 1.6, r.z); }
  else if (type === 'intro2') { const hp = headPos(q.a), f = facing(q.a), an = Math.atan2(f.x, f.z) - INTRO_SIDE[q.a] * 0.6; const d = 2.5 * (1 - 0.1 * u);
    cam = V(hp.x + Math.sin(an) * d, hp.y - 0.05, hp.z + Math.cos(an) * d); tgt = V(hp.x, hp.y - 0.28, hp.z); }
  else if (type === 'face') { const f = facing(q.a), hp = headPos(q.a), an = Math.atan2(f.x, f.z) + q.side; const d = q.d * (1 - (q.dolly ?? 0.08) * u);
    cam = V(hp.x + Math.sin(an) * d, q.h, hp.z + Math.cos(an) * d); tgt = V(hp.x, q.ty, hp.z); }
  else if (type === 'low') { const r = rootPos(q.a), f = facing(q.a), an = Math.atan2(f.x, f.z) + q.side; const d = q.d * (1 - 0.1 * u);
    cam = V(r.x + Math.sin(an) * d, 0.35, r.z + Math.cos(an) * d); tgt = V(r.x, q.slow ? 1.9 : 1.75, r.z); }
  else if (type === 'ots') { const pa = headPos(q.a), pb = headPos(q.b); const dir = pb.clone().sub(pa).setY(0).normalize(); const right = V(dir.z, 0, -dir.x);
    cam = pa.clone().add(dir.clone().multiplyScalar(-q.d * (1 + 0.05 * u))).add(right.multiplyScalar(0.6)).add(V(0, 0.2, 0)); tgt = pb.clone().add(V(0, -0.4, 0)); }
  else if (type === 'side') { const pa = rootPos(q.a), pb = rootPos(q.b); const m = pa.clone().add(pb).multiplyScalar(0.5); const dir = pb.clone().sub(pa).setY(0).normalize(); let perp = V(dir.z, 0, -dir.x);
    if (perp.z < 0) perp.negate(); perp.applyAxisAngle(V(0, 1, 0), (q.rot ?? 0.35)); const d = q.d * 1.65 * (1 - 0.07 * u);
    cam = m.clone().add(perp.multiplyScalar(d)).add(dir.clone().multiplyScalar(0.3 * (u - 0.5))); cam.y = q.h; tgt = m.clone(); tgt.y = q.ty ?? 1.45; }
  else if (type === 'track') { const r = rootPos(q.a), f = facing(q.a); const right = V(f.z, 0, -f.x).multiplyScalar(q.side);
    cam = r.clone().add(f.clone().multiplyScalar(q.walk ? 3.2 : 3.6)).add(right.multiplyScalar(1.6)); cam.y = q.walk ? 1.6 : 1.1; tgt = r.clone().add(f.clone().multiplyScalar(0.3)); tgt.y = 1.5; }
  else if (type === 'group') { const ps = q.as.map(rootPos); const m = ps.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / ps.length); const an = q.ang + 0.15 * u;
    cam = V(m.x + Math.sin(an) * q.d * 1.6, q.h, m.z + Math.cos(an) * q.d * 1.6); tgt = V(m.x, 1.45, m.z); }
  else if (type === 'orbit') { const r = rootPos(q.a); const an = lerp(q.from, q.to, ease(u)); cam = V(r.x + Math.sin(an) * q.d, q.h, r.z + Math.cos(an) * q.d); tgt = V(r.x, q.ty, r.z); }
  return [cam, tgt];
}

// ---------- captions (video beats) ----------
const CAPS = [
  [1, 7.8, 'seven live inside ', 'you', '#ffffff'],
  ...[['one to ', 'start the fire'], ['one to ', 'keep it burning'], ['one to see ', 'only the goal'], ['one who needs ', 'the applause'], ['one who whispers ', 'stop'], ['one who always asks ', 'why'], ['one who says ', 'tomorrow']]
    .flatMap(([a, w], i) => [[8 + i * 4 + 0.05, 10 + i * 4 - 0.05, a, w, TR[i].kw], [10 + i * 4, 12 + i * 4 - 0.05, '', TR[i].name, TR[i].kw, 1, 1]]),
  [36, 39.9, 'only one side ', 'wins', '#ffffff'],
  [40.0, 41.9, '', 'GO', TR[MOT].kw, 1, 1],
  [44.0, 45.4, '', 'DOUBT', TR[DOU].kw, 1, 1],
  [45.5, 48.9, 'but motivation ', 'burns fast', TR[MOT].kw],
  [49.0, 50.9, 'and then it’s ', 'GONE', TR[MOT].kw, 1],
  [51, 52.9, 'discipline ', 'shows up', TR[DIS].kw],
  [53, 54.9, '', 'every day', TR[DIS].kw, 1],
  [55.0, 55.95, '', 'LAZINESS', TR[LAZ].kw, 1, 1],
  [56, 57.9, '', 'no excuses', TR[DIS].kw],
  [58.0, 59.9, '', 'FEAR', TR[FEA].kw, 1, 1],
  [60, 62.9, 'the hardest one…', '', null],
  [63, 65.9, '…is your ', 'EGO', TR[EGO].kw, 1],
  [66, 69.9, '', 'stay humble', TR[FOC].kw],
  [70.0, 71.9, '', 'KILL IT', TR[EGO].kw, 1, 1],
  [72, 75.9, 'motivation ', 'starts it', TR[MOT].kw],
  [76, 79.9, 'discipline ', 'finishes it', TR[DIS].kw],
];

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.0022, maxblur: 0.009 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.62, 0.55, 0.8); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 }, uFlash: { value: 0 }, uAb: { value: 0 }, uWarm: { value: 0 }, uTint: { value: new THREE.Color(0, 0, 0) } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uFlash, uAb, uWarm; uniform vec3 uTint; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT*7.13)*43758.5453);}
    void main(){ vec2 d=(vUv-.5)*(uAb*.012+.0016);
      vec3 c=vec3(texture2D(tDiffuse,vUv+d).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-d).b);
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.9);
      c=mix(c, c*vec3(.92,.98,1.08)+vec3(0.,.004,.012), 1.-uWarm); c=mix(c, c*vec3(1.08,.99,.9), uWarm);
      c += uTint*.06*(1.-l);
      c = c/(1.+c*.08); c = pow(c, vec3(1.04));
      vec2 q=vUv-.5; q.x*=.7; float v=smoothstep(.8,.12,length(q)); c*=mix(.32,1.,v);
      c+=(h(vUv*1000.)-.5)*.04; c=mix(c,vec3(1.,.96,.92),uFlash); c*=uFade; gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(grade);

// ---------- render ----------
const cap = document.getElementById('cap'), wm = document.getElementById('wm'), title = document.getElementById('title');
const BLUE_ROSE = new THREE.Color(0x58688a), GOLD_ROSE = new THREE.Color(0xffb04a);
function render(t) {
  const vb = t / BEAT, b = sceneBeat(vb);
  ACT.forEach((F, a) => animate(a, b, t));
  scene.updateMatrixWorld(true);
  ACT.forEach(F => updateLimbs(F));
  ACT.forEach(F => updBurst(F, b));
  // glows
  ACT.forEach((F, a) => { F.glow.emissiveIntensity = a < 3 ? 1.7 : 1.25 + 0.2 * Math.sin(t * 3 + a); });
  let mg = 1.8; if (b > 45.5) mg = lerp(1.8, 0.5, clamp((b - 45.5) / 3)) * (0.75 + 0.25 * Math.sin(t * 31)); if (b > 49.2) mg = 0.12; if (b > 72.2) mg = lerp(0.12, 2.2, clamp((b - 72.2) / 1.2));
  ACT[MOT].glow.emissiveIntensity = mg;
  // candles ignite in the finale
  const ign = clamp((b - 72.5) / 4);
  flames.forEach((o, i) => { const on = (hash(i * 3.3) < 0.25 ? 0.5 : 0) + (hash(i * 5.1 + 2) < ign ? 1 : 0); const kf = 1 + 0.12 * Math.sin(t * 11 + o.seed * 3);
    o.f.visible = on > 0; o.f.scale.y = 1.9 * kf; o.spr.material.opacity = Math.min(1, 0.8 * kf * on); });
  candleLights.forEach(l => l.intensity = 1.5 + 8 * ign);
  // rose window takes the colour of whoever is on screen
  let si = 0; while (si < SHOTS.length - 1 && SHOTS[si + 1][0] <= vb) si++;
  const s = SHOTS[si], sEnd = si < SHOTS.length - 1 ? SHOTS[si + 1][0] : END; const u = clamp((vb - s[0]) / (sEnd - s[0]));
  const focusA = s[2].a ?? DIS;
  let rc = BLUE_ROSE.clone(); if (s[1].startsWith('intro') || vb >= 40) rc = new THREE.Color(TR[focusA].color).lerp(BLUE_ROSE, 0.35);
  if (b > 72) rc = GOLD_ROSE.clone();
  roseMat.color.copy(rc); roseLight.color.copy(rc); roseLight.intensity = b > 72 ? 30 : 16;
  dust.position.y = Math.sin(t * 0.3) * 0.15; dust.rotation.y = t * 0.006;
  const [cam, tgt] = shotCam(s, u);
  let shake = 0, flash = 0, ab = 0; ring.material.opacity = 0; flashSpr.material.opacity = 0;
  for (const [hb, ta, str] of HITS) { const d = (b - hb) * BEAT; if (d >= 0 && d < 0.7) {
    shake += str * Math.exp(-d * 9) * 0.06; flash += str * Math.exp(-d * 20) * 0.3; ab += str * Math.exp(-d * 9);
    if (d < 0.4) { const p = headPos(ta).add(V(0, -0.3, 0)); flashSpr.position.copy(p); const sc = 0.3 + d * 5 * str; flashSpr.scale.set(sc, sc, 1); flashSpr.material.opacity = (1 - d / 0.4) * Math.min(1, str); flashSpr.material.color.set(TR[ta].color).lerp(new THREE.Color(0xffffff), 0.6);
      if (str >= 1) { ring.position.copy(p); ring.lookAt(cam); const rs = 0.2 + d * 7; ring.scale.set(rs, rs, rs); ring.material.opacity = (1 - d / 0.4) * 0.6; ring.material.color.set(TR[ta].color); } } } }
  cam.x += Math.sin(t * 91) * shake; cam.y += Math.sin(t * 77 + 1) * shake; tgt.x += Math.sin(t * 63 + 2) * shake * 0.6;
  camera.position.copy(cam); camera.lookAt(tgt);
  camera.fov = { wide: 44, side: 50, ots: 48, low: 50, orbit: 44, face: 40, intro1: 42, intro2: 38, track: 50, group: 46 }[s[1]]; camera.updateProjectionMatrix();
  // hide bystanders that block the view
  const inv = new Set([s[2].a, s[2].b, ...(s[2].as || [])]);
  ACT.forEach((F, a) => { if (inv.has(a) || !F.root.visible) return; const p = F.root.position.clone().setY(1.5); const sg = tgt.clone().sub(cam); const Ln = sg.length(); sg.normalize();
    const pr = p.clone().sub(cam).dot(sg); if (pr > 0 && pr < Ln * 0.92 && p.clone().sub(cam).sub(sg.clone().multiplyScalar(pr)).setY(0).length() < 0.75) { F.root.visible = false; F.limbs.forEach(l => l.m.visible = false); } });
  // depth of field: focus on the subject
  const fp = s[2].a !== undefined ? headPos(s[2].a).lerp(s[2].b !== undefined ? headPos(s[2].b) : headPos(s[2].a), 0.5) : tgt;
  bokeh.uniforms.focus.value = camera.position.distanceTo(fp); bokeh.uniforms.aperture.value = s[1] === 'wide' ? 0.0006 : 0.0022;
  // lights
  const hp = headPos(focusA); const toCam = cam.clone().sub(hp).setY(0).normalize(); const sd = V(-toCam.z, 0, toCam.x);
  key.position.copy(hp).add(toCam.clone().multiplyScalar(3)).add(sd.multiplyScalar(2.4)).add(V(0, 4.5, 0)); key.target.position.set(hp.x, 0.9, hp.z); key.intensity = 24; key.angle = 0.6; key.color.set(0xe8edff);
  tint.color.copy(ACT[focusA].col); tint.intensity = ACT[focusA].glow.emissiveIntensity * 0.45; tint.position.copy(hp).add(V(0, -0.5, 0)).add(facing(focusA).multiplyScalar(0.6));
  rimL.position.copy(hp).add(toCam.clone().multiplyScalar(-6)).add(V(0, 3, 0)); rimL.target.position.copy(hp); rimL.intensity = 2.2; rimL.color.copy(new THREE.Color(TR[focusA].color).lerp(new THREE.Color(0xffffff), 0.5));
  hemi.intensity = 1.25; moon.intensity = 0.8;
  // captions
  const c = CAPS.find(x => vb >= x[0] && vb < x[1]);
  if (c) { const html = c[3] ? `${c[2]}<b style="color:${c[4]}">${c[3]}</b>` : c[2]; if (cap.innerHTML !== html) cap.innerHTML = html;
    const lt = (vb - c[0]) * BEAT, fo = clamp((c[1] - vb) * BEAT / 0.1); const fi = clamp(lt / (c[5] ? 0.06 : 0.16));
    cap.style.opacity = Math.min(fi, fo); const sc = c[5] ? 1 + 0.3 * Math.exp(-lt * 14) : 1;
    cap.style.transform = `scale(${sc})`; cap.style.filter = c[5] ? 'none' : `blur(${(1 - fi) * 5}px)`;
    cap.style.fontSize = c[6] ? '100px' : '62px'; cap.style.letterSpacing = c[6] ? '6px' : '0.2px';
  } else cap.style.opacity = 0;
  const tb = vb - 80; const to = clamp(tb / 0.5) * clamp((END + 1 - vb) / 1.2);
  title.style.opacity = tb > 0 ? to : 0; title.style.transform = `scale(${1.2 - 0.2 * eOut(clamp(tb / 1.2))})`; title.style.letterSpacing = `${24 - 16 * eOut(clamp(tb / 4))}px`;
  const dim = vb > 80 ? lerp(1, 0.4, clamp(tb / 2)) : 1;
  grade.uniforms.uFade.value = clamp(t / 0.5) * clamp((DURATION - t) / 0.6) * dim;
  grade.uniforms.uFlash.value = Math.min(0.55, flash) + (tb > 0 && tb < 0.4 ? (0.4 - tb) * 1.0 : 0);
  grade.uniforms.uAb.value = Math.min(2.5, ab); grade.uniforms.uWarm.value = clamp((b - 72) / 3) * 0.8; grade.uniforms.uT.value = (t * 30) % 97;
  grade.uniforms.uTint.value.copy(ACT[focusA].col);
  wm.style.opacity = vb > 80 ? 0 : 1;
  composer.render();
}
window.renderAt = t => new Promise(res => { render(t); requestAnimationFrame(() => requestAnimationFrame(res)); });
window.DURATION = DURATION;
document.fonts.ready.then(() => { window.READY = true; });
