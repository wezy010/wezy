import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const W = 1080, H = 1080;
const BPM = 60, BEAT = 1, END = 48.8;
window.DURATION = END * BEAT;
const B = 0.5; // one block
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
const SS = 2; renderer.setPixelRatio(1); renderer.setSize(W * SS, H * SS, false); renderer.domElement.style.width = W + 'px'; renderer.domElement.style.height = H + 'px';
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.25, 900);
const hash = n => { const x = Math.sin(n * 127.1 + 0.3) * 43758.5453; return x - Math.floor(x); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const add = (m, x = 0, y = 0, z = 0, p = scene) => { m.position.set(x, y, z); p.add(m); return m; };

// ---------- pixel textures (16x16 per block, nearest) ----------
function pix(draw, n = 16) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); draw(g, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapLinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
function noisy(base, vari, seed, n = 16) { return (g) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = 1 + (hash(seed + x * 17 + y * 131) - 0.5) * vari; g.fillStyle = rgb(base[0] * k, base[1] * k, base[2] * k); g.fillRect(x, y, 1, 1); } }; }
const TX = {
  stone: pix((g) => { noisy([92, 88, 84], 0.25, 1)(g); g.fillStyle = 'rgba(20,18,16,.75)'; g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(7, 0, 1, 7); g.fillRect(15, 8, 1, 7); }),
  dark: pix((g) => { noisy([46, 44, 48], 0.3, 2)(g); g.fillStyle = 'rgba(8,8,10,.8)'; g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(3, 0, 1, 7); g.fillRect(11, 8, 1, 7); }),
  green: pix((g) => { noisy([34, 92, 62], 0.22, 3)(g); g.fillStyle = 'rgba(10,40,24,.6)'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16); g.fillStyle = 'rgba(140,220,170,.25)'; g.fillRect(1, 1, 14, 1); }),
  gold: pix((g) => { noisy([236, 178, 52], 0.22, 4)(g); g.fillStyle = 'rgba(255,240,160,.6)'; g.fillRect(1, 1, 14, 2); g.fillStyle = 'rgba(120,70,10,.55)'; g.fillRect(0, 14, 16, 2); g.fillRect(14, 0, 2, 16); }),
  quartz: pix((g) => { noisy([226, 222, 212], 0.07, 5)(g); g.fillStyle = 'rgba(150,140,125,.35)'; g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16); }),
  marbleA: pix(noisy([228, 226, 220], 0.06, 6)), marbleB: pix(noisy([150, 156, 166], 0.08, 7)),
  wood: pix((g) => { noisy([118, 80, 48], 0.25, 8)(g); g.fillStyle = 'rgba(50,30,15,.6)'; for (const y of [3, 7, 11, 15]) g.fillRect(0, y, 16, 1); g.fillRect(5, 0, 1, 3); g.fillRect(12, 4, 1, 3); g.fillRect(2, 8, 1, 3); g.fillRect(9, 12, 1, 3); }),
  darkwood: pix((g) => { noisy([62, 42, 28], 0.25, 9)(g); g.fillStyle = 'rgba(20,12,6,.6)'; for (const y of [3, 7, 11, 15]) g.fillRect(0, y, 16, 1); }),
  red: pix((g) => { noisy([150, 28, 34], 0.2, 10)(g); g.fillStyle = 'rgba(240,190,70,.8)'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); }),
  blue: pix((g) => { noisy([34, 62, 140], 0.18, 11)(g); g.fillStyle = 'rgba(230,180,60,.85)'; g.fillRect(0, 0, 16, 2); g.fillRect(0, 14, 16, 2); }),
  leaf: pix((g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const h = hash(x * 7 + y * 53 + 12); g.fillStyle = h < 0.3 ? rgb(244, 168, 196) : h < 0.55 ? rgb(226, 132, 170) : h < 0.75 ? rgb(250, 206, 222) : h < 0.88 ? rgb(70, 110, 52) : 'rgba(0,0,0,0)'; g.fillRect(x, y, 1, 1); } }),
  vine: pix((g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const h = hash(x * 3 + y * 71 + 40); g.fillStyle = h < 0.45 ? rgb(60 + h * 60, 120 + h * 50, 50) : h < 0.55 ? rgb(250, 190, 210) : 'rgba(0,0,0,0)'; g.fillRect(x, y, 1, 1); } }),
  sand: pix(noisy([214, 196, 150], 0.12, 13)),
  plain: pix(noisy([255, 255, 255], 0.12, 14)),
};
// per-face UV scaling so each block shows one texture tile
function vgeo(w, h, d, s = B) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / s, uv.getY(i) * dims[f][1] / s); }
  return g;
}
const MAT = {}; const mat = (tex, o = {}) => { const key = tex + JSON.stringify(o); if (!MAT[key]) MAT[key] = new THREE.MeshStandardMaterial({ map: TX[tex], roughness: 0.85, ...o }); return MAT[key]; };
function vb(w, h, d, tex, x, y, z, p = scene, o = {}, sh = true) { // y = bottom
  const m = new THREE.Mesh(vgeo(w, h, d), mat(tex, o)); m.position.set(x, y + h / 2, z); m.castShadow = sh; m.receiveShadow = true; p.add(m); return m;
}
// instanced little cubes (petals, flames, foliage)
function cubes(n, size, m, p = scene) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size), m, n); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); p.add(im); return im; }
const _o = new THREE.Object3D(), _c = new THREE.Color();

// ---------- voxel text ----------
const TCV = document.createElement('canvas'); const TG = TCV.getContext('2d', { willReadFrequently: true });
const WORDS = [];
function rasterWord(txt, px, font) {
  TG.font = `bold ${px}px ${font}`; const w = Math.ceil(TG.measureText(txt).width) + 4, h = Math.ceil(px * 1.25);
  TCV.width = w; TCV.height = h; TG.font = `bold ${px}px ${font}`; TG.fillStyle = '#fff'; TG.textBaseline = 'alphabetic'; TG.fillText(txt, 2, Math.round(px * 0.98));
  const d = TG.getImageData(0, 0, w, h).data; const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 110;
  const pts = []; let minY = 1e9, maxY = -1e9;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { const edge = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1); pts.push([x, y, edge]); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  return { pts, w, minY, maxY };
}
// word: txt, size of one voxel, center pos, rotation (Euler), colors, in/out beats
function word(txt, o) {
  const { px = 14, font = 'DejaVu Serif', vs = 0.12, depth = 2, pos, rot = [0, 0, 0], col = 0xf0b43a, edge = 0x8a5212, emi = 0.0, tin, tout = 999, arc = 0, glow = 0, parent = scene, neon = false, board = true, ord = 'XYZ' } = o;
  const r = rasterWord(txt, px, font); const n = r.pts.length * depth; 
  const m = new THREE.MeshStandardMaterial({ map: TX.plain, roughness: 0.45, metalness: 0.35, emissive: new THREE.Color(col), emissiveIntensity: emi });
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(vs, vs, vs), m, n); im.castShadow = true; im.receiveShadow = true;
  const grp = new THREE.Group(); grp.position.copy(pos); grp.rotation.order = ord; grp.rotation.set(...rot); parent.add(grp); grp.add(im);
  const cx = r.w / 2, cy = (r.minY + r.maxY) / 2; const base = [];
  let i = 0;
  for (const [x, y, e] of r.pts) for (let z = 0; z < depth; z++) {
    let X = (x - cx) * vs, Y = (cy - y) * vs, Z = -z * vs;
    if (arc) { const a = X / arc; const r = arc + Y; X = Math.sin(a) * r; Y = Math.cos(a) * r; }
    base.push({ X, Y, Z, d: (x / r.w) * 0.55 + hash(i) * 0.25, sd: hash(i * 3.3) });
    _c.set(e || z > 0 ? edge : col); _c.multiplyScalar(0.85 + hash(i * 7.1) * 0.3); im.setColorAt(i, _c); i++;
  }
  if (neon) { m.color.set(0x222228); m.roughness = 0.3; m.metalness = 0.1; m.map = null;
    if (board) { const bw = r.w * vs + vs * 6, bh = (r.maxY - r.minY + 1) * vs + vs * 6; const bd = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, vs * 1.5), new THREE.MeshStandardMaterial({ color: o.boardCol ?? 0x0b0c10, roughness: 0.6, metalness: 0.3 }));
      bd.position.z = -depth * vs - vs * 0.6; bd.receiveShadow = true; grp.add(bd);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(bw + vs, bh + vs, vs * 1.2), new THREE.MeshStandardMaterial({ color: 0x2a2c34, roughness: 0.4, metalness: 0.8 })); fr.position.z = bd.position.z - vs * 0.4; grp.add(fr); }
    const L = new THREE.PointLight(col, 0, Math.max(8, r.w * vs * 1.2), 1.6); L.position.set(0, 0, 1.5); grp.add(L); o.light = L; }
  const W_ = { txt, im, grp, base, tin, tout, vs, glow, mat: m, emi, neon, col: new THREE.Color(col), L: o.light, lk: o.lk ?? 30 };
  WORDS.push(W_); return W_;
}
function updWords(b) {
  for (const w of WORDS) {
    if (w.neon) { // sign always there; lights flicker on at tin, off at tout
      const fl = (x) => x < 0 ? 0 : x > 0.3 ? 1 : (Math.sin(x * 97) > -0.3 ? 1 : 0.3);
      const on = fl(b - w.tin) * (1 - fl(b - w.tout)); const hum = 0.96 + 0.04 * Math.sin(b * 31);
      w.mat.emissiveIntensity = 0.04 + on * w.emi * hum * (1 + 1.2 * Math.exp(-Math.max(0, b - w.tin) * 3)); if (w.L) w.L.intensity = on * w.lk * hum;
      w.base.forEach((p, i) => { const a = smooth(w.tin + p.d * 0.45, w.tin + p.d * 0.45 + 0.3, b); const sc = Math.max(0.0001, a * (1 + Math.sin(a * Math.PI) * 0.35));
        _o.position.set(p.X, p.Y + (1 - a) * 0.5 * (p.sd - 0.5), p.Z + (1 - a) * 1.2); _o.rotation.set((1 - a) * 1.5 * p.sd, (1 - a) * 1.2, 0); _o.scale.setScalar(sc); _o.updateMatrix(); w.im.setMatrixAt(i, _o.matrix); });
      w.im.instanceMatrix.needsUpdate = true;
      continue; }
    const vis = b > w.tin - 0.1 && b < w.tout + 1.2; w.grp.visible = vis; if (!vis) continue;
    w.base.forEach((p, i) => {
      const a = smooth(w.tin + p.d * 0.25, w.tin + p.d * 0.25 + 0.2, b); const out = smooth(w.tout + p.sd * 0.2, w.tout + p.sd * 0.2 + 0.25, b);
      const s = a * (1 - out); const pop = 1 + Math.sin(a * Math.PI) * 0.35;
      _o.position.set(p.X, p.Y + (1 - a) * 0.6 - out * 1.5 * p.sd, p.Z + (1 - a) * 0.4);
      _o.rotation.set((1 - a) * 2 + out * 3 * p.sd, (1 - a) * 1.5, 0); _o.scale.setScalar(Math.max(0.0001, s * pop)); _o.updateMatrix(); w.im.setMatrixAt(i, _o.matrix);
    });
    w.im.instanceMatrix.needsUpdate = true;
    if (w.glow) w.mat.emissiveIntensity = w.emi + w.glow * Math.exp(-Math.max(0, b - w.tin) * 2.5);
  }
}

// ---------- voxel people ----------
function faceTex(hair, skin, eye, crown) {
  return pix((g) => { g.fillStyle = skin; g.fillRect(0, 0, 16, 16); g.fillStyle = hair; g.fillRect(0, 0, 16, 5); g.fillRect(0, 0, 2, 12); g.fillRect(14, 0, 2, 12);
    if (crown) { g.fillStyle = '#f0b43a'; g.fillRect(0, 2, 16, 2); g.fillStyle = '#3fd0b0'; g.fillRect(7, 2, 2, 2); }
    g.fillStyle = '#fff'; g.fillRect(3, 7, 4, 2); g.fillRect(9, 7, 4, 2); g.fillStyle = eye; g.fillRect(5, 7, 2, 2); g.fillRect(9, 7, 2, 2);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(3, 6, 4, 1); g.fillRect(9, 6, 4, 1);
    g.fillStyle = 'rgba(200,90,80,.9)'; g.fillRect(6, 11, 4, 1); g.fillStyle = 'rgba(220,120,110,.35)'; g.fillRect(2, 10, 2, 1); g.fillRect(12, 10, 2, 1); });
}
function person(o) {
  const { skin = '#e9b48f', hair = '#4a2c1a', eye = '#1d8f7a', crown = false, body = 0x3d6fb0, legs = 0x2a3a5a, robe = false, trim = 0xf0b43a } = o;
  const P = new THREE.Group(); scene.add(P);
  const sk = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.8 });
  const hm = [new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 }), new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 }), new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 }), sk,
    new THREE.MeshStandardMaterial({ map: faceTex(hair, skin, eye, crown), roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 })];
  const bm = new THREE.MeshStandardMaterial({ map: TX.plain, color: body, roughness: 0.8 }); const lm = new THREE.MeshStandardMaterial({ map: TX.plain, color: legs, roughness: 0.8 });
  const tm = new THREE.MeshStandardMaterial({ map: TX.gold, roughness: 0.4, metalness: 0.5, color: trim });
  const box = (w, h, d, m, x, y, z, par) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, -h / 2, 0); const ms = new THREE.Mesh(g, m); ms.position.set(x, y, z); ms.castShadow = true; ms.receiveShadow = true; par.add(ms); return ms; };
  // dims: hips at 0.82, torso 0.62, head 0.46
  const hip = new THREE.Group(); hip.position.y = 0.82; P.add(hip);
  const torso = box(0.46, 0.62, 0.26, bm, 0, 0.62, 0, hip); torso.position.y = 0.62;
  box(0.48, 0.07, 0.28, tm, 0, 0.62, 0, hip); box(0.48, 0.07, 0.28, tm, 0, 0.05, 0, hip);
  const head = new THREE.Group(); head.position.y = 0.62; hip.add(head);
  const hg = new THREE.BoxGeometry(0.46, 0.46, 0.46); hg.translate(0, 0.23, 0); const hd = new THREE.Mesh(hg, hm); hd.castShadow = true; head.add(hd);
  box(0.5, 0.12, 0.5, hm[0], 0, 0.52, 0, head); box(0.5, 0.34, 0.08, hm[0], 0, 0.5, -0.22, head);
  if (crown) { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; for (let j = -1; j <= 1; j++) box(0.08, j ? 0.1 : 0.16, 0.08, tm, Math.sin(a) * 0.26 + Math.cos(a) * j * 0.18, 0.62 + (j ? 0.1 : 0.16), Math.cos(a) * 0.26 - Math.sin(a) * j * 0.18, head); }
    box(0.54, 0.06, 0.54, tm, 0, 0.56, 0, head); }
  const arm = (s) => { const a = new THREE.Group(); a.position.set(s * 0.32, 0.6, 0); hip.add(a); box(0.18, 0.34, 0.18, bm, 0, 0, 0, a); const fo = new THREE.Group(); fo.position.y = -0.34; a.add(fo); box(0.16, 0.3, 0.16, bm, 0, 0, 0, fo); box(0.15, 0.1, 0.15, sk, 0, -0.3, 0, fo); return [a, fo]; };
  const leg = (s) => { const l = new THREE.Group(); l.position.set(s * 0.12, 0, 0); hip.add(l); box(0.21, 0.42, 0.22, robe ? bm : lm, 0, 0, 0, l); const sh = new THREE.Group(); sh.position.y = -0.42; l.add(sh); box(0.2, 0.4, 0.21, robe ? bm : lm, 0, 0, 0, sh); box(0.21, 0.08, 0.27, new THREE.MeshStandardMaterial({ color: 0x3a2418 }), 0, -0.34, 0.03, sh); return [l, sh]; };
  const [aL, fL] = arm(-1), [aR, fR] = arm(1), [lL, sL] = leg(-1), [lR, sR] = leg(1);
  if (robe) { const rg = new THREE.Mesh(vgeo(0.62, 0.9, 0.5), bm); rg.position.set(0, -0.35, 0.02); rg.castShadow = true; hip.add(rg); P.userData.robe = rg; }
  P.userData = { ...P.userData, hip, head, aL, fL, aR, fR, lL, sL, lR, sR, torso };
  return P;
}
// pose: object of angles
function pose(P, q) {
  const u = P.userData;
  u.hip.position.y = q.hy ?? 0.82; u.hip.rotation.x = q.hx ?? 0;
  u.head.rotation.set(q.nx ?? 0, q.ny ?? 0, q.nz ?? 0);
  u.aL.rotation.set(q.lax ?? 0, 0, q.laz ?? 0.06); u.aR.rotation.set(q.rax ?? 0, 0, q.raz ?? -0.06); u.fL.rotation.x = q.lfx ?? 0; u.fR.rotation.x = q.rfx ?? 0;
  u.lL.rotation.x = q.llx ?? 0; u.lR.rotation.x = q.lrx ?? 0; u.sL.rotation.x = q.slx ?? 0; u.sR.rotation.x = q.srx ?? 0;
}
const SIT = { hy: 0.82, llx: -1.57, lrx: -1.57, slx: 1.57, srx: 1.57, lax: -0.3, rax: -0.3, lfx: -0.6, rfx: -0.6 };
