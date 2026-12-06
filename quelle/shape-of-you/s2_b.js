
// =====================================================================
// s2_b: textures, merged blocks, sky, light, village, restaurant, garden, gallery
// =====================================================================
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Water } from 'three/addons/objects/Water.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.25;

const px2 = (fn, n = 16) => pix((g) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = fn(x, y); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } } }, n);
const nz = (x, y, s) => hash(x * 17.3 + y * 131.7 + s * 7.7);
Object.assign(TX, {
  cobble: px2((x, y) => { const o = ((y >> 2) % 2) * 2; const cx = (x + o) >> 2, cy = y >> 2; const e = (x + o) % 4 === 0 || y % 4 === 0;
    const k = e ? 0.5 : 0.82 + hash(cx * 7 + cy * 31 + 5) * 0.3 + (nz(x, y, 1) - 0.5) * 0.1; return rgb(132 * k, 126 * k, 116 * k); }),
  grass: px2((x, y) => { const h = nz(x, y, 2); const k = 0.85 + h * 0.3; return h > 0.93 ? rgb(150, 200, 90) : rgb(78 * k, 140 * k, 60 * k); }),
  dirt: px2((x, y) => { const k = 0.8 + nz(x, y, 3) * 0.4; return rgb(120 * k, 88 * k, 60 * k); }),
  plaster: px2((x, y) => { const k = 0.94 + nz(x, y, 4) * 0.1; return rgb(236 * k, 224 * k, 200 * k); }),
  brick: px2((x, y) => { const o = ((y >> 2) % 2) * 4; const e = (x + o) % 8 === 0 || y % 4 === 3; const k = e ? 0.62 : 0.85 + hash(((x + o) >> 3) * 5 + (y >> 2) * 17) * 0.25 + (nz(x, y, 5) - .5) * .08;
    return e ? rgb(190 * k, 180 * k, 165 * k) : rgb(168 * k, 70 * k, 52 * k); }),
  roofR: px2((x, y) => { const o = ((y >> 2) % 2) * 2; const e = y % 4 === 3; const k = (e ? 0.6 : 0.85 + hash(((x + o) >> 2) * 3 + (y >> 2) * 11) * 0.25) * (1 - (y % 4) * 0.04); return rgb(186 * k, 84 * k, 52 * k); }),
  roofB: px2((x, y) => { const o = ((y >> 2) % 2) * 2; const e = y % 4 === 3; const k = (e ? 0.6 : 0.85 + hash(((x + o) >> 2) * 3 + (y >> 2) * 13) * 0.25) * (1 - (y % 4) * 0.04); return rgb(70 * k, 84 * k, 110 * k); }),
  glass: px2((x, y) => { if (x === 0 || y === 0 || x === 15 || y === 15 || x === 7 || y === 7) return rgb(70, 48, 30); const d = (x + y) % 9; return d < 2 ? rgb(200, 225, 240) : rgb(90 + y * 3, 130 + y * 3, 170 + y * 2); }),
  asphalt: px2((x, y) => { const k = 0.8 + nz(x, y, 6) * 0.4; return rgb(46 * k, 46 * k, 52 * k); }),
  conc: px2((x, y) => { const e = x === 0 || y === 0; const k = (e ? 0.75 : 0.9) + nz(x, y, 7) * 0.12; return rgb(150 * k, 150 * k, 152 * k); }),
  iron: px2((x, y) => { const k = 0.85 + nz(x, y, 8) * 0.25; return rgb(42 * k, 42 * k, 48 * k); }),
  leafG: px2((x, y) => { const h = nz(x, y, 9); return h < 0.12 ? null : h < 0.4 ? rgb(52, 110, 46) : h < 0.75 ? rgb(70, 140, 56) : h < 0.92 ? rgb(98, 168, 70) : rgb(40, 84, 36); }),
  leafP: px2((x, y) => { const h = nz(x, y, 10); return h < 0.12 ? null : h < 0.4 ? rgb(240, 160, 196) : h < 0.75 ? rgb(250, 196, 218) : h < 0.92 ? rgb(226, 130, 172) : rgb(255, 226, 236); }),
  paper: px2((x, y) => { if (y === 0 || y === 15) return rgb(60, 30, 20); const k = 0.9 + nz(x, y, 11) * 0.15 - (x % 5 === 0 ? 0.25 : 0); return rgb(255 * k, 200 * k, 120 * k); }),
  lantern: px2((x, y) => { if (x === 0 || x === 15 || y === 0 || y === 15) return rgb(40, 30, 24); if (x === 7 || x === 8) return rgb(70, 50, 30); return rgb(255, 214 + nz(x, y, 12) * 30, 130); }),
  bluecloth: px2((x, y) => { if (y < 2 || y > 13) return rgb(230, 180, 60); const k = 0.9 + nz(x, y, 13) * 0.15; return rgb(36 * k, 66 * k, 150 * k); }),
  belt: px2((x, y) => { const e = x % 4 === 0; const k = 0.8 + nz(x, y, 14) * 0.2; return e ? rgb(30, 30, 30) : rgb(70 * k, 70 * k, 76 * k); }),
  path: px2((x, y) => { const e = x % 8 === 0 || y % 8 === 0; const k = (e ? 0.7 : 0.9) + nz(x, y, 15) * 0.15; return rgb(196 * k, 182 * k, 150 * k); }),
});
for (const k of ['leafG', 'leafP']) TX[k].magFilter = THREE.NearestFilter;

// ---------- merged block builder ----------
const BK = new Map();
function mb(w, h, d, m, x, y, z, par, s = B, ry = 0) { // y = bottom
  const M_ = typeof m === 'string' ? mat(m) : m; const key = par.uuid + M_.uuid; let e = BK.get(key);
  if (!e) { e = { par, m: M_, g: [] }; BK.set(key, e); }
  const g = vgeo(w, h, d, s); if (ry) g.rotateY(ry); g.translate(x, y + h / 2, z); e.g.push(g);
}
function flush() { for (const e of BK.values()) { const ms = new THREE.Mesh(mergeGeometries(e.g), e.m); ms.castShadow = !e.m.userData.noSh; ms.receiveShadow = true; e.par.add(ms); } BK.clear(); }
const grp = (p = scene, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const MC = (col, o = {}) => mat('plain', { color: col, ...o });
const EMI = (col, k = 2) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k) }); m.userData.noSh = true; return m; };
const LEAFG = mat('leafG', { alphaTest: 0.5, side: THREE.DoubleSide }), LEAFP = mat('leafP', { alphaTest: 0.5, side: THREE.DoubleSide });
const LANT = new THREE.MeshStandardMaterial({ map: TX.lantern, emissive: 0xffffff, emissiveMap: TX.lantern, emissiveIntensity: 1.6, roughness: 0.6 }); LANT.userData.noSh = true;
const PAPER = new THREE.MeshStandardMaterial({ map: TX.paper, emissive: 0xffffff, emissiveMap: TX.paper, emissiveIntensity: 1.4, roughness: 0.7 }); PAPER.userData.noSh = true;

// ---------- sky ----------
const SUN_DIR = V(-0.62, 0.2, 0.76).normalize();
const MOON_DIR = V(0.35, 0.42, -0.84).normalize();
const SKY = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uSun: { value: SUN_DIR.clone() }, uMoon: { value: MOON_DIR.clone() }, uNight: { value: 0 } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z = gl_Position.w*0.99999; }',
  fragmentShader: `uniform vec3 uSun, uMoon; uniform float uNight; varying vec3 vD;
    float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
    void main(){ vec3 d = normalize(vD); float h = d.y; float s = max(dot(d, uSun), 0.0);
      vec3 top = vec3(0.16,0.32,0.66), mid = vec3(0.86,0.62,0.52), hor = vec3(1.9,1.05,0.5);
      vec3 day = mix(hor, mid, smoothstep(0.0, 0.18, h)); day = mix(day, top, smoothstep(0.12, 0.65, h));
      day += vec3(3.0,1.7,0.7) * pow(s, 20.0) * 1.1 + vec3(10.0,7.0,3.6) * smoothstep(0.9993, 0.9997, s) + vec3(1.0,0.5,0.2) * pow(s, 4.0) * 0.5;
      if (h < 0.0) day = mix(hor*0.6, vec3(0.2,0.22,0.2), smoothstep(0.0,-0.2,h));
      vec3 nt = mix(vec3(0.34,0.16,0.20), vec3(0.06,0.07,0.17), smoothstep(0.0, 0.22, h)); nt = mix(nt, vec3(0.012,0.016,0.05), smoothstep(0.2, 0.8, h));
      vec3 q = floor(d * 260.0); float st = h3(q); if (st > 0.9965 && h > 0.04) nt += vec3(0.9,0.92,1.0) * (st - 0.9965) * 420.0 * smoothstep(0.04, 0.3, h);
      float m = dot(d, uMoon); nt += vec3(1.6,1.6,1.45) * smoothstep(0.9988, 0.9991, m) + vec3(0.15,0.18,0.3) * pow(max(m,0.0), 60.0);
      if (h < 0.0) nt = vec3(0.03,0.03,0.05);
      gl_FragColor = vec4(mix(day, nt, uNight), 1.0); }` }));
scene.add(SKY); SKY.renderOrder = -2;
scene.fog = new THREE.FogExp2(0xc89070, 0.006);

// ---------- lights ----------
const SUNL = new THREE.DirectionalLight(0xffc488, 3.6); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048); SUNL.shadow.bias = -0.0004; SUNL.shadow.normalBias = 0.03;
scene.add(SUNL); scene.add(SUNL.target);
function shadowBox(c, r, dir) { SUNL.target.position.copy(c); SUNL.position.copy(c).addScaledVector(dir, 120); Object.assign(SUNL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 260 }); SUNL.shadow.camera.updateProjectionMatrix(); }
const HEMI = new THREE.HemisphereLight(0xffd8b8, 0x5a4a3a, 0.9); scene.add(HEMI);

// =====================================================================
// VILLAGE (golden hour) at origin
// =====================================================================
const VIL = grp(scene);
{ const gm = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: TX.grass.clone(), roughness: 0.95 }));
  gm.material.map.repeat.set(1000, 1000); gm.material.map.needsUpdate = true; gm.rotation.x = -Math.PI / 2; gm.position.set(20, 0, -40); gm.receiveShadow = true; VIL.add(gm); }
mb(140, 0.1, 6, 'cobble', 10, 0, 0, VIL); for (const s of [-1, 1]) { mb(140, 0.2, 1.5, 'conc', 10, 0, s * 3.75, VIL); mb(140, 0.22, 0.25, 'stone', 10, 0, s * 3.1, VIL); }
// house generator: facade at local z=0 facing +z
function house(par, x, side, o) {
  const { w = 7, D = 7, h = 6, wall = 'plaster', roof = 'roofR', timber = true, doorX = 0, hollowDoor = false, chimney = true, flowers = true, seed = 1 } = o;
  const G = grp(par, x, 0, side * 4.5, side > 0 ? Math.PI : 0);
  mb(w, 0.5, D, 'stone', 0, 0, -D / 2, G);
  mb(w, h - 0.5, D - 0.1, wall, 0, 0.5, -D / 2 - 0.05, G);
  if (timber) { for (let xi = -w / 2 + 0.15; xi <= w / 2; xi += (w - 0.3) / Math.round(w / 2.4)) mb(0.3, h - 0.5, 0.2, 'darkwood', xi, 0.5, 0.02, G);
    mb(w, 0.3, 0.22, 'darkwood', 0, 0.5, 0.02, G); mb(w, 0.3, 0.22, 'darkwood', 0, h / 2 + 0.2, 0.02, G); mb(w, 0.3, 0.22, 'darkwood', 0, h - 0.3, 0.02, G); }
  const win = (xi, y) => { mb(1.0, 1.2, 0.14, 'glass', xi, y, 0.0, G); mb(1.3, 0.16, 0.36, 'stone', xi, y - 0.16, 0.12, G);
    for (const s of [-1, 1]) mb(0.34, 1.2, 0.08, MC(seed % 2 ? 0x2f5a3a : 0x3a4f7a), xi + s * 0.69, y, 0.12, G);
    if (flowers) { mb(1.1, 0.26, 0.3, 'darkwood', xi, y - 0.42, 0.2, G); for (let k = 0; k < 5; k++) mb(0.16, 0.18, 0.16, MC([0xe03a4a, 0xf0c030, 0xf070a0, 0xffffff][(k + seed) % 4]), xi - 0.4 + k * 0.2, y - 0.16, 0.2 + (k % 2) * 0.06, G); } };
  const nW = Math.max(1, Math.round(w / 2.4));
  for (let i = 0; i < nW; i++) { const xi = -w / 2 + (i + 0.5) * w / nW; if (Math.abs(xi - doorX) > 1.0) win(xi, 1.5); win(xi, h / 2 + 0.85); }
  if (!hollowDoor) { mb(1.1, 2.1, 0.12, 'darkwood', doorX, 0.5, 0.0, G); mb(1.5, 0.25, 0.3, 'stone', doorX, 2.6, 0.08, G); mb(0.08, 0.08, 0.1, mat('gold', { metalness: .6, roughness: .3 }), doorX + 0.35, 1.5, 0.1, G); }
  const n = Math.ceil((D + 1) / 1.0);
  for (let i = 0; i < n; i++) { const Ld = D + 1.2 - i * 1.0; if (Ld <= 0.2) break; mb(w + 0.6, 0.5, Ld, roof, 0, h + i * 0.5, -D / 2, G); }
  if (chimney) { mb(0.8, 2.4, 0.8, 'brick', w / 3, h + 0.5, -D / 2 - 1.2, G); }
  return G;
}
const RAND = (i) => hash(i * 9.1 + 2);
// north row
const NROW = [[-34, 8, 'brick', 'roofB'], [-25, 8, 'plaster', 'roofR'], [-16.5, 7, 'brick', 'roofR'], [-8.5, 7, 'plaster', 'roofB'], [0, 8, 'brick', 'roofR'], [16.5, 7, 'brick', 'roofB'], [24.5, 7, 'plaster', 'roofR'], [33, 8, 'brick', 'roofR'], [42, 8, 'plaster', 'roofB']];
NROW.forEach(([x, w, wall, roof], i) => house(VIL, x, -1, { w, D: 7, h: 5.5 + RAND(i) * 2, wall, roof, timber: wall === 'plaster', seed: i }));
const GH = house(VIL, 8.3, -1, { w: 7, D: 7, h: 6.5, wall: 'plaster', roof: 'roofR', hollowDoor: true, seed: 3 });
const ghDoor = grp(GH, -0.55, 0.5, 0.05); mb(1.1, 2.1, 0.1, 'darkwood', 0.55, 0, 0, ghDoor); mb(0.08, 0.08, 0.1, mat('gold', { metalness: .6, roughness: .3 }), 0.9, 1.0, 0.08, ghDoor);
mb(1.5, 0.25, 0.3, 'stone', 0, 2.6, 0.08, GH); mb(1.1, 2.1, 0.1, MC(0x1a1008), 0, 0.5, -0.12, GH);
for (const s of [-1, 1]) { mb(0.6, 0.6, 0.6, 'stone', s * 1.2, 0.2, 0.6, GH); mb(0.5, 0.5, 0.5, LEAFG, s * 1.2, 0.8, 0.6, GH); }
// south row (restaurant gap at 13..25)
const SROW = [[-33, 8, 'plaster', 'roofR'], [-24, 8, 'brick', 'roofB'], [-15.5, 7, 'plaster', 'roofR'], [-7, 8, 'brick', 'roofR'], [1.5, 7, 'plaster', 'roofB'], [8.5, 5, 'brick', 'roofR'], [30.5, 7, 'brick', 'roofB'], [39, 8, 'plaster', 'roofR']];
SROW.forEach(([x, w, wall, roof], i) => house(VIL, x, 1, { w, D: 7, h: 5.5 + RAND(i + 20) * 2, wall, roof, timber: wall === 'plaster', seed: i + 5 }));
// trees + lamps along the sidewalks
function tree(par, x, z, s = 1, pink = false, seed = 0) {
  mb(0.5 * s, 2.6 * s, 0.5 * s, 'darkwood', x, 0, z, par);
  const L = pink ? LEAFP : LEAFG;
  for (let k = 0; k < 9; k++) { const a = hash(seed + k) * 6.28, r = (k ? 0.9 : 0) * s * (0.6 + hash(seed + k * 3) * 0.6); const sz = (1.2 + hash(seed + k * 5) * 0.6) * s;
    mb(sz, sz * 0.8, sz, L, x + Math.cos(a) * r, 2.3 * s + hash(seed + k * 7) * 1.0 * s, z + Math.sin(a) * r, par, B); }
}
function lamp(par, x, z, on = 0.4) { mb(0.18, 3.2, 0.18, 'iron', x, 0.2, z, par); mb(0.45, 0.15, 0.45, 'iron', x, 3.4, z, par); mb(0.36, 0.45, 0.36, LANT, x, 3.55, z, par); mb(0.5, 0.12, 0.5, 'iron', x, 4.0, z, par); }
for (let x = -30; x <= 46; x += 9) { for (const s of [-1, 1]) { if (s > 0 && x > 10 && x < 27) continue; if (s < 0 && x === 6) continue; if (x % 2) tree(VIL, x + 2, s * 4.0, 0.8, (x + s) % 3 === 0, x * 3 + s); else lamp(VIL, x + 2, s * 3.6); } }
// banner across the street (THRIFTY)
const BAN_X = 12.5; for (const s of [-1, 1]) { mb(0.3, 5.6, 0.3, 'darkwood', BAN_X, 0.2, s * 3.6, VIL); mb(0.4, 0.4, 0.4, 'gold', BAN_X, 5.8, s * 3.6, VIL); }
mb(0.15, 0.15, 7.2, 'darkwood', BAN_X, 5.55, 0, VIL); mb(0.1, 1.6, 5.4, 'bluecloth', BAN_X, 3.9, 0, VIL, 1.6);
// distant hills & background houses (behind rows)
for (let i = 0; i < 26; i++) { const x = -70 + i * 8 + hash(i) * 4, z = -30 - hash(i * 3) * 30; const h = 3 + hash(i * 5) * 9; mb(10 + hash(i * 7) * 8, h, 10, 'grass', x, 0, z, VIL, 1.0); if (i % 3 === 0) tree(VIL, x, z + 4, 1.4, i % 2 === 0, i * 11); }
for (let i = 0; i < 20; i++) { const x = -60 + i * 9 + hash(i * 2) * 3; const z = 20 + hash(i * 4) * 22; const h = 3 + hash(i * 6) * 9; mb(12, h, 10, 'grass', x, 0, z, VIL, 1.0); if (i % 2 === 0) tree(VIL, x + 2, z - 4, 1.4, i % 4 === 0, i * 13); }

// ---------- restaurant (hollow, interior) ----------
const R = house; // (alias kept short)
const RG = grp(VIL, 19, 0, 4.5, Math.PI); // local: facade at z=0, interior z in [-10,0]
const RP = (x, y, z) => RG.localToWorld(V(x, y, z));
{ const G = RG;
  mb(12, 0.5, 10, 'darkwood', 0, 0, -5, G);
  mb(4.9, 5, 0.5, 'plaster', -3.55, 0.5, -0.25, G); mb(4.9, 5, 0.5, 'plaster', 3.55, 0.5, -0.25, G); mb(2.2, 1.7, 0.5, 'plaster', 0, 3.8, -0.25, G);
  for (const xi of [-5.85, -1.25, 1.25, 5.85]) mb(0.3, 5, 0.2, 'darkwood', xi, 0.5, 0.05, G);
  mb(12, 0.3, 0.22, 'darkwood', 0, 3.8, 0.05, G); mb(12, 0.3, 0.22, 'darkwood', 0, 5.3, 0.05, G);
  for (const xi of [-3.6, 3.6]) { mb(1.6, 1.4, 0.14, mat('glass', { emissive: 0xffa040, emissiveIntensity: 0.25 }), xi, 1.6, 0.02, G); mb(1.9, 0.16, 0.36, 'stone', xi, 1.44, 0.12, G); }
  mb(12, 5, 0.5, 'plaster', 0, 0.5, -10.25, G); for (const s of [-1, 1]) mb(0.5, 5, 10.5, 'plaster', s * 6.25, 0.5, -5.1, G);
  mb(12.5, 0.5, 10.6, 'darkwood', 0, 5.5, -5.1, G); for (let z = -9; z <= -1; z += 2) mb(12, 0.35, 0.35, 'wood', 0, 5.15, z, G);
  for (let i = 0; i < 7; i++) { const Ld = 11.4 - i * 1.6; if (Ld < 0.4) break; mb(13, 0.5, Ld, 'roofR', 0, 6.0 + i * 0.5, -5, G); }
  // doorway frame + awning
  mb(2.6, 0.3, 0.4, 'darkwood', 0, 3.8, 0.15, G); for (const s of [-1, 1]) mb(0.3, 3.3, 0.4, 'darkwood', s * 1.25, 0.5, 0.15, G);
  for (let i = 0; i < 6; i++) mb(2.0, 0.12, 0.25, MC(i % 2 ? 0xe8e0d0 : 0xb02a2a), 0, 4.15 + 0.0, 0.3 + i * 0.22, G);
  // interior: counter + belt + stools + kitchen shelves
  mb(10.5, 1.0, 1.4, 'darkwood', 0, 0.5, -6.2, G); mb(10.8, 0.1, 1.6, 'wood', 0, 1.5, -6.2, G);
  for (const s of [-1, 1]) mb(10.6, 0.14, 0.08, mat('gold', { metalness: .6, roughness: .35 }), 0, 1.6, -6.2 + s * 0.34, G);
  for (const x of [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0]) { mb(0.12, 0.75, 0.12, 'iron', x, 0.5, -4.7, G); mb(0.55, 0.12, 0.55, MC(0xa02a2a), x, 1.25, -4.7, G); }
  mb(10.5, 0.2, 0.8, 'wood', 0, 2.4, -9.6, G);
  for (let i = 0; i < 18; i++) mb(0.28, 0.36, 0.28, MC([0xc83a2a, 0x2a6a3a, 0xe0c060, 0x3a5aa0, 0xf0f0f0][i % 5]), -4.8 + i * 0.56, 2.6, -9.6, G);
  // kitchen pass window to back + stools of others
  for (const [x, z] of [[-4.6, -2.3], [4.6, -2.3]]) { mb(1.6, 0.9, 1.6, 'darkwood', x, 0.5, z, G); mb(1.7, 0.1, 1.7, 'wood', x, 1.4, z, G); }
  // lanterns inside (paper, glowing)
  for (const [x, z] of [[-3.5, -3], [0, -3], [3.5, -3], [-3.5, -7.8], [3.5, -7.8]]) { mb(0.04, 0.8, 0.04, 'iron', x, 4.6, z, G); mb(0.55, 0.7, 0.55, PAPER, x, 3.9, z, G); }
  // outside red paper lanterns on facade
  for (const x of [-2.2, 2.2]) { mb(0.04, 0.4, 0.04, 'iron', x, 4.0, 0.6, G); mb(0.5, 0.6, 0.5, mat('plain', { color: 0xd02828, emissive: 0xff3020, emissiveIntensity: 1.2 }), x, 3.4, 0.6, G); }
  // sign board for ALL YOU CAN EAT
  mb(7.6, 1.3, 0.25, 'darkwood', 0, 4.55, 0.25, G); mb(7.9, 0.12, 0.3, 'gold', 0, 4.48, 0.27, G); mb(7.9, 0.12, 0.3, 'gold', 0, 5.8, 0.27, G);
}
// back wall windows: sky planes (time-lapse) + clock
const SKYW_M = new THREE.MeshBasicMaterial({ color: 0xffb070 });
for (const x of [-3.6, 3.6]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), SKYW_M); p.position.set(x, 2.9, -9.99); RG.add(p); mb(1.8, 0.16, 0.2, 'darkwood', x, 2.12, -9.95, RG); mb(1.8, 0.16, 0.2, 'darkwood', x, 3.6, -9.95, RG); for (const s of [-1, 0, 1]) mb(0.1, 1.5, 0.12, 'darkwood', x + s * 0.8, 2.15, -9.95, RG); }
const CLOCK = grp(RG, 0, 3.95, -9.9);
{ const face = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 24), mat('quartz')); face.rotation.x = Math.PI / 2; CLOCK.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.07, 6, 24), mat('gold', { metalness: .6, roughness: .3 })); CLOCK.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.04), MC(0x222222)); t.position.set(Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0.06); t.rotation.z = -a; CLOCK.add(t); } }
const HAND_H = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.03).translate(0, 0.14, 0), MC(0x111111)); HAND_H.position.z = 0.08; CLOCK.add(HAND_H);
const HAND_M = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.03).translate(0, 0.21, 0), MC(0x111111)); HAND_M.position.z = 0.1; CLOCK.add(HAND_M);
// belt (moving texture) + plates + bowls
const BELT_T = TX.belt.clone(); BELT_T.needsUpdate = true; BELT_T.repeat.set(21, 1);
{ const m = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.06, 0.6), new THREE.MeshStandardMaterial({ map: BELT_T, roughness: 0.6 })); m.position.set(0, 1.63, -6.2); m.receiveShadow = true; RG.add(m); }
const PLATE_G = new THREE.CylinderGeometry(0.2, 0.16, 0.05, 16), PLATE_M = mat('quartz', { roughness: 0.55, color: 0xd8d4cc });
const SUSHI = [[0xf2f0ea, 0xf07a50], [0xf2f0ea, 0xe04040], [0xf2f0ea, 0x2a2a2a], [0xf2f0ea, 0xf0c040]];
const PLATES = [];
for (let i = 0; i < 18; i++) { const g = grp(RG); const p = new THREE.Mesh(PLATE_G, PLATE_M); p.castShadow = true; g.add(p);
  const [a, c] = SUSHI[i % 4]; for (const dx of [-0.08, 0.08]) { const r = new THREE.Mesh(vgeo(0.13, 0.08, 0.2), MC(a)); r.position.set(dx, 0.065, 0); g.add(r); const tp = new THREE.Mesh(vgeo(0.14, 0.04, 0.22), MC(c, { roughness: 0.4 })); tp.position.set(dx, 0.125, 0); g.add(tp); }
  PLATES.push(g); }
const TOWER = []; for (let i = 0; i < 24; i++) { const p = new THREE.Mesh(PLATE_G, mat('plain', { color: [0xf2f0ea, 0xd04040, 0x3a7ad0, 0xf0c040][i % 4], roughness: 0.35 })); p.castShadow = true; RG.add(p); TOWER.push(p); }
const BOWLS = [[0.45, 0xf06a9a], [-0.45, 0x4ab04a]].map(([x, c]) => { const g = grp(RG, x, 1.58, -5.75); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.11, 0.12, 14), mat('quartz')); b.position.y = 0.06; g.add(b);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 14), MC(c, { roughness: 0.2 })); s.position.y = 0.11; g.add(s); return g; });
const BAGG = grp(RG, -1.3, 1.6, -5.4); mb(0.55, 0.6, 0.3, MC(0xd8c8a0), 0, 0, 0, BAGG); mb(0.05, 0.35, 0.05, MC(0x8a6a40), -0.18, 0.6, 0, BAGG); mb(0.05, 0.35, 0.05, MC(0x8a6a40), 0.18, 0.6, 0, BAGG); mb(0.4, 0.05, 0.05, MC(0x8a6a40), 0, 0.92, 0, BAGG);
const FLY = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(vgeo(0.16, 0.12, 0.2), MC(SUSHI[i % 4][1])); RG.add(m); FLY.push(m); }
const RL1 = new THREE.PointLight(0xffb070, 14, 14, 1.4); RL1.position.set(-2, 4.2, -4); RG.add(RL1);
const RL2 = new THREE.PointLight(0xffb070, 14, 14, 1.4); RL2.position.set(2.5, 4.2, -6.5); RG.add(RL2);

// =====================================================================
// FAMILY GARDEN (far away in the day world)
// =====================================================================
const FG = grp(scene, -60, 0, -220);
{ const G = FG;
  mb(40, 0.3, 30, 'grass', 0, -0.3, -4, G); mb(3, 0.32, 14, 'path', 0, -0.3, 3, G, 1.0);
  for (let x = -12; x <= 12; x += 0.8) if (Math.abs(x) > 1.6) { mb(0.22, 1.1, 0.12, 'quartz', x, 0, 4.5, G); } mb(25, 0.14, 0.1, 'quartz', 0, 0.75, 4.5, G); mb(25, 0.14, 0.1, 'quartz', 0, 0.35, 4.5, G);
  for (const s of [-1, 1]) { mb(0.5, 3.6, 0.5, 'quartz', s * 1.7, 0, 4.5, G); for (let k = 0; k < 7; k++) mb(0.5, 0.5, 0.5, LEAFG, s * 1.7 + (k % 2 ? 0.2 : -0.2) * s, 0.6 + k * 0.45, 4.6, G); }
  mb(3.9, 1.3, 0.25, 'bluecloth', 0, 3.6, 4.5, G, 1.3); mb(4.2, 0.2, 0.4, 'gold', 0, 3.5, 4.5, G); mb(4.2, 0.2, 0.4, 'gold', 0, 4.9, 4.5, G);
  house(G, 0, -1, { w: 9, D: 7, h: 6, wall: 'quartz', roof: 'roofB', timber: false, seed: 7 }).position.z = -4.5;
  for (let i = 0; i < 40; i++) { const x = (i % 2 ? 1 : -1) * (3 + hash(i) * 8), z = -1.5 + hash(i * 3) * 5; mb(0.3, 0.3 + hash(i * 5) * 0.3, 0.3, MC([0xe03a4a, 0xf0c030, 0xf070a0, 0xffffff, 0x9a5ae0][i % 5]), x, 0, z, G); mb(0.3, 0.2, 0.3, LEAFG, x, -0.1, z, G); }
  tree(G, -9, -3, 1.2, true, 3); tree(G, 9, -2, 1.3, false, 5); tree(G, -14, 2, 1.1, false, 8); tree(G, 14, 1, 1.2, true, 9);
}

// =====================================================================
// GALLERY (opening + ending), with a painting that is a window to a world
// =====================================================================
const GO = V(0, 0, -600); const GAL = grp(scene, GO.x, GO.y, GO.z);
{ const G = GAL;
  mb(16, 0.5, 18, 'darkwood', 0, -0.5, 0, G); mb(16, 10, 1, 'dark', 0, 0, -9, G); mb(1, 10, 18, 'dark', -8, 0, 0, G); mb(1, 10, 18, 'dark', 8, 0, 0, G); mb(16, 1, 18, 'darkwood', 0, 10, 0, G); mb(16, 10, 1, 'dark', 0, 0, 9, G);
  for (let z = -8; z < 9; z += 2) mb(16, 0.5, 0.5, 'darkwood', 0, 9.5, z, G);
  for (const x of [-5, 5]) { mb(1.2, 9.5, 1.2, 'quartz', x, 0, -7.9, G); mb(1.5, 0.5, 1.5, 'gold', x, 0, -7.9, G); mb(1.5, 0.5, 1.5, 'gold', x, 9.0, -7.9, G); }
  mb(3, 0.05, 14, 'red', 0, 0, -1, G);
  // banner above painting (WEEK)
  mb(5.6, 1.6, 0.2, 'bluecloth', 0, 7.0, -8.35, G, 1.6);
}
const PAINT_W = 3.6, PAINT_C = V(0, 4.0, -8.4);
const PRT = new THREE.WebGLRenderTarget(1024, 1024, { samples: 4, type: THREE.HalfFloatType });
const PAINT = new THREE.Mesh(new THREE.PlaneGeometry(PAINT_W, PAINT_W), new THREE.MeshBasicMaterial({ map: PRT.texture })); PAINT.position.copy(PAINT_C); GAL.add(PAINT);
for (const [w, h, x, y] of [[PAINT_W + 0.8, 0.4, 0, PAINT_W / 2 + 0.2], [PAINT_W + 0.8, 0.4, 0, -PAINT_W / 2 - 0.2], [0.4, PAINT_W, -PAINT_W / 2 - 0.2, 0], [0.4, PAINT_W, PAINT_W / 2 + 0.2, 0]])
  mb(w, h, 0.4, mat('gold', { metalness: .7, roughness: .3 }), PAINT_C.x + x, PAINT_C.y + y - h / 2, PAINT_C.z + 0.05, GAL);
const galL = [];
for (const [x, z] of [[-6.5, -7.6], [6.5, -7.6], [-7.5, -2], [7.5, -2], [-7.5, 4], [7.5, 4]]) { mb(0.2, 0.5, 0.2, 'darkwood', x, 3.2, z, GAL); mb(0.24, 0.3, 0.24, EMI(0xffb050, 2.5), x, 3.7, z, GAL);
  const L = new THREE.PointLight(0xff9a48, 9, 11, 1.6); L.position.set(x * 0.92, 4.0, z + 0.3); GAL.add(L); galL.push(L); }
const paintL = new THREE.SpotLight(0xffe0b0, 40, 14, 0.55, 0.6, 1.5); paintL.position.set(0, 8.5, -3.5); paintL.target.position.copy(PAINT_C); GAL.add(paintL); GAL.add(paintL.target);
for (let k = 0; k < 14; k++) { const x = (k % 2 ? 1 : -1) * (1.9 + hash(k) * 0.6), z = -7.5 + k * 0.55; const h = 0.25 + hash(k * 3) * 0.35; mb(0.12, h, 0.12, MC(0xf0e8d0), x, 0, z, GAL); mb(0.07, 0.1, 0.07, EMI(0xffd080, 2), x, h, z, GAL); }
for (const [x, z] of [[-3, -7.6], [3, -7.6]]) { mb(0.7, 0.6, 0.7, MC(0xa0603a), x, 0, z, GAL); mb(1, 1, 1, LEAFP, x, 0.6, z, GAL); }
const portalCam = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
