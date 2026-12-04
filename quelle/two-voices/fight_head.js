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

