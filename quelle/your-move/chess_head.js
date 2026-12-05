import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
await document.fonts.load("bold 100px Mono"); await document.fonts.load("28px Mono");

const W = 1080, H = 1920;
const BPM = 128, BAR = 240 / BPM, BEAT = 60 / BPM;
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const FOG = new THREE.Color(0x050608);
scene.background = FOG.clone(); scene.fog = new THREE.FogExp2(FOG.clone(), 0.045);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.02, 200);
const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
const E = (c, i = 1) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i, roughness: 1 });
const add = (m, x = 0, y = 0, z = 0, p = scene) => { m.position.set(x, y, z); p.add(m); return m; };
const rbox = (w, h, d, r, m) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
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
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,240,220,1)'); gr.addColorStop(.22, 'rgba(255,220,180,.45)'); gr.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8090b0, 0x101014, 0.25); scene.add(hemi);
const moon = new THREE.DirectionalLight(0x9db0d8, 0.0); moon.position.set(8, 16, 4); scene.add(moon);
const key = new THREE.SpotLight(0xdfe6ff, 0, 0, 0.42, 0.85, 1.6);
key.castShadow = false; scene.add(key); scene.add(key.target);
const tint = new THREE.PointLight(0xffffff, 0, 3, 1.5); scene.add(tint);
const rimL = new THREE.DirectionalLight(0xaabbdd, 0); scene.add(rimL); scene.add(rimL.target);
// the pendant lamp: the one real light of the scene
const TABLE_Y = 1.22;
const lampL = new THREE.SpotLight(0xfff1dc, 0, 9, 0.62, 0.55, 1.4); lampL.position.set(0, 3.55, 0); lampL.target.position.set(0, 0, 0);
lampL.castShadow = true; lampL.shadow.mapSize.set(2048, 2048); lampL.shadow.bias = -0.0003; lampL.shadow.radius = 3; lampL.shadow.camera.near = 0.5; scene.add(lampL); scene.add(lampL.target);
const lampG = add(new THREE.Group(), 0, 3.6, 0);
const shadeM = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: 0.35, metalness: 0.8, side: THREE.DoubleSide });
add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.42, 0.36, 48, 1, true), shadeM), 0, 0, 0, lampG);
add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 32), shadeM), 0, 0.18, 0, lampG);
add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 6, 6), shadeM), 0, 3.2, 0, lampG);
const bulbM = E(0xfff1dc, 0); const bulb = add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), bulbM), 0, -0.08, 0, lampG);
const ringM = E(0xfff1dc, 0); const lampRing = add(new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.006, 8, 64), ringM), 0, -0.175, 0, lampG); lampRing.rotation.x = Math.PI / 2;
// soft visible light cone
const coneTex = canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); });
const coneM = new THREE.MeshBasicMaterial({ map: coneTex, color: 0xfff1dc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const cone = add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 2.3, 3.4, 64, 1, true), coneM), 0, 3.42 - 1.7, 0);
// ---------- mirror floor ----------
const mirror = new Reflector(new THREE.CircleGeometry(40, 64), { clipBias: 0.003, textureWidth: 540, textureHeight: 960, color: 0x3a3a3e });
mirror.rotation.x = -Math.PI / 2; add(mirror, 0, 0, 0);
const floorTex = canvasTex(1024, 1024, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(18,18,22,.55)'); gr.addColorStop(0.5, 'rgba(8,8,10,.82)'); gr.addColorStop(1, 'rgba(5,6,8,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const floorTop = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ map: floorTex, transparent: true, roughness: 0.4, metalness: 0, color: 0xffffff }));
floorTop.rotation.x = -Math.PI / 2; floorTop.receiveShadow = true; add(floorTop, 0, 0.003, 0);
// ---------- table + chairs ----------
const marbleTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#121214'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(200,200,210,${0.03 + hash(k) * 0.07})`; g.lineWidth = 1 + hash(k * 3) * 2.5; g.beginPath(); let x = hash(k * 7) * w, y = 0; g.moveTo(x, y);
    for (let s = 0; s < 40; s++) { x += (hash(k * 11 + s) - 0.5) * 60; y += h / 40; g.lineTo(x, y); } g.stroke(); } });
const tableM = new THREE.MeshPhysicalMaterial({ map: marbleTex, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
const tableTop = add(new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.05, 96), tableM), 0, TABLE_Y - 0.025, 0); tableTop.castShadow = tableTop.receiveShadow = true;
const metalM = new THREE.MeshPhysicalMaterial({ color: 0x18181b, roughness: 0.3, metalness: 1 });
add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, TABLE_Y - 0.05, 24), metalM), 0, (TABLE_Y - 0.05) / 2, 0).castShadow = true;
add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.04, 64), metalM), 0, 0.02, 0).castShadow = true;
const SEAT_Y = 0.66, SIT_X = 1.28;
const chairM = new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.5, sheen: 1, sheenColor: new THREE.Color(0x40404a), sheenRoughness: 0.5 });
for (const s of [-1, 1]) { const g = add(new THREE.Group(), s * (SIT_X + 0.08), 0, 0); g.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
  add(rbox(0.62, 0.1, 0.58, 0.04, chairM), 0, SEAT_Y - 0.05, -0.02, g); add(rbox(0.62, 0.72, 0.08, 0.04, chairM), 0, SEAT_Y + 0.38, -0.3, g).rotation.x = -0.08;
  for (const lx of [-0.26, 0.26]) for (const lz of [-0.24, 0.2]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, SEAT_Y - 0.1, 8), metalM), lx, (SEAT_Y - 0.1) / 2, lz, g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); }
// ---------- distant tables (revealed at the end) ----------
const poolTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(.5, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const farT = [];
{ const topG = new THREE.CylinderGeometry(0.82, 0.82, 0.05, 48), legG = new THREE.CylinderGeometry(0.06, 0.09, TABLE_Y, 12);
  const silM = new THREE.MeshStandardMaterial({ color: 0x0e0e12, roughness: 0.6 }); const headG = new THREE.SphereGeometry(0.26, 20, 14), bodyG = new THREE.CapsuleGeometry(0.24, 0.6, 4, 12);
  for (let i = 0; i < 26; i++) { const ring = i < 8 ? 1 : i < 18 ? 2 : 3, ang = hash(i * 3.7) * Math.PI * 2, r = ring * 7.5 + hash(i * 1.3) * 2.5;
    const x = Math.cos(ang) * r, z = Math.sin(ang) * r; const g = add(new THREE.Group(), x, 0, z);
    add(new THREE.Mesh(topG, tableM), 0, TABLE_Y - 0.025, 0, g); add(new THREE.Mesh(legG, silM), 0, TABLE_Y / 2, 0, g);
    const yaw = hash(i) * 6; for (const s of [-1, 1]) { if (s > 0 && hash(i * 9) < 0.35) continue; const fx = Math.cos(yaw) * s * 1.28, fz = Math.sin(yaw) * s * 1.28;
      add(new THREE.Mesh(bodyG, silM), fx, 1.25, fz, g); add(new THREE.Mesh(headG, silM), fx, 1.98, fz, g); }
    const pm = new THREE.MeshBasicMaterial({ map: poolTex, color: 0xfff1dc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); const pool = add(new THREE.Mesh(new THREE.CircleGeometry(2.4, 48), pm), 0, 0.012, 0, g); pool.rotation.x = -Math.PI / 2;
    const pool2 = add(new THREE.Mesh(new THREE.CircleGeometry(0.8, 48), pm), 0, TABLE_Y + 0.002, 0, g); pool2.rotation.x = -Math.PI / 2; const l = { intensity: 0 };
    const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.42, 0.36, 24, 1, true), shadeM), 0, 3.6, 0, g);
    const bm = E(0xfff1dc, 0); add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), bm), 0, 3.52, 0, g);
    const cm = coneM.clone(); add(new THREE.Mesh(cone.geometry, cm), 0, 1.72, 0, g);
    farT.push({ g, l, pm, bm, cm, d: r, delay: hash(i * 5.5) }); } }
