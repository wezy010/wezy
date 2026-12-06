
// ======================= WORLD HELPERS =======================
scene.fog = new THREE.FogExp2(0x000000, 0.0); scene.background = new THREE.Color(0x000000);
const MC = {}; function M(col, o = {}) { const k = col + JSON.stringify(o); if (!MC[k]) MC[k] = new THREE.MeshStandardMaterial({ map: TX.plain, color: col, roughness: 0.85, ...o }); return MC[k]; }
function vgeoT(w, h, d, tile) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); } return g; }
function bx(w, h, d, m, x, y, z, p = scene, sh = true, tile = B) { const ms = new THREE.Mesh(vgeoT(w, h, d, tile), m); ms.position.set(x, y + h / 2, z); ms.castShadow = sh; ms.receiveShadow = true; p.add(ms); return ms; }
function grp(p = scene, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }
function ctex(w, h, draw, nearest = false) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (nearest) { t.magFilter = THREE.NearestFilter; } t.userData = { c, g, draw }; return t; }
const EM = (col, k = 1) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: col, emissiveIntensity: k, roughness: 0.5 });
const BASIC = (col) => new THREE.MeshBasicMaterial({ color: col });
function cyl(r, h, m, x, y, z, p = scene, seg = 20, axis = 'y') { const g = new THREE.CylinderGeometry(r, r, h, seg); if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(Math.PI / 2); const ms = new THREE.Mesh(g, m); ms.position.set(x, y, z); ms.castShadow = true; ms.receiveShadow = true; p.add(ms); return ms; }
// voxel heart shape test (x,y in -1..1)
const inHeart = (x, y) => { const X = x * 1.15, Y = y * 1.15 + 0.25; return (X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y < 0; };

// ======================= LIGHTS =======================
const DL = new THREE.DirectionalLight(0xffffff, 2.5); DL.castShadow = true; DL.shadow.mapSize.set(2048, 2048); DL.shadow.bias = -0.0004; DL.shadow.normalBias = 0.03;
scene.add(DL); scene.add(DL.target);
const HEMI = new THREE.HemisphereLight(0xffffff, 0x404040, 0.6); scene.add(HEMI);
const setShadowBox = (s, far = 260) => { const c = DL.shadow.camera; c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = 1; c.far = far; c.updateProjectionMatrix(); };
setShadowBox(30);

// =====================================================================
// WORLD A: giant desk, calendar, pop-up book street, restaurant (origin)
// =====================================================================
const WA = grp();
bx(600, 4, 600, new THREE.MeshStandardMaterial({ map: TX.wood, roughness: 0.55, color: 0xc89a70 }), 0, -4, 0, WA, false, 9);
// book
const stripeT = pix((g) => { g.fillStyle = rgb(240, 232, 214); g.fillRect(0, 0, 16, 16); g.fillStyle = 'rgba(150,135,110,.55)'; for (let y = 0; y < 16; y += 2) g.fillRect(0, y, 16, 1); });
const PAPER = new THREE.MeshStandardMaterial({ map: TX.plain, color: 0xf4ecda, roughness: 0.95 });
const EDGE = new THREE.MeshStandardMaterial({ map: stripeT, roughness: 0.95 });
bx(77, 0.6, 57, M(0x7a1f2a, { roughness: 0.6 }), 0, 0, 0, WA);
for (const s of [-1, 1]) { const m = new THREE.Mesh(vgeoT(35.8, 1.0, 53.4, B), [EDGE, EDGE, PAPER, PAPER, EDGE, EDGE]); m.position.set(s * 18.05, 0.6 + 0.5, 0); m.receiveShadow = true; m.castShadow = true; WA.add(m); }
const PY = 1.6; // page surface
bx(0.7, 0.03, 53.4, M(0x9a8a70), 0, PY, 0, WA, false);
bx(1.4, 0.05, 40, M(0xb0202a, { roughness: 0.5 }), 1.6, PY, 6, WA, false); // ribbon bookmark
bx(1.4, 8, 0.05, M(0xb0202a, { roughness: 0.5 }), 1.6, -6.4, 26.7, WA, false);
// printed text lines
{ const ink = M(0x5a5048, { roughness: 1 }); for (const s of [-1, 1]) for (const zs of [-1, 1]) for (let r = 0; r < 6; r++) { const z = zs * (18.8 + r * 1.2); const len = r === 5 ? 14 + hash(r + s * 9) * 8 : 28 + hash(r * 3 + s + zs * 7) * 4;
  bx(len, 0.02, 0.38, ink, s * (2.6 + len / 2), PY, z, WA, false); } }
// road
bx(68, 0.05, 6, M(0x4a4c54, { roughness: 0.9 }), 0, PY, 0, WA, false);
for (let x = -32; x < 33; x += 4) bx(2, 0.06, 0.25, M(0xf0f0e8), x, PY, 0, WA, false);
for (const s of [-1, 1]) bx(68, 0.16, 1.7, M(0xb8b4ac), 0, PY, s * 3.85, WA, false);
// buildings (pop-up: scale y spring)
const POPS = [];
function building(x, side, w, h, d, col, o = {}) { const g = grp(WA, x, PY, side * -4.7); if (side < 0) g.rotation.y = Math.PI; // local +z faces the street
  const sec = grp(g); bx(w, h, d, M(col), 0, 0, -d / 2, sec);
  bx(w + 0.4, 0.45, d + 0.4, M(new THREE.Color(col).multiplyScalar(0.7).getHex()), 0, h, -d / 2, sec);
  const winM = M(0x2a3a5a, { roughness: 0.2, metalness: 0.4 }), frM = M(0xf2efe6);
  for (let fy = (o.door ? 3.4 : 1.3); fy < h - 1.6; fy += 2.6) for (let fx = -w / 2 + 1.4; fx <= w / 2 - 1.2; fx += 2.2) { if (o.door && Math.abs(fx) < 1.4 && fy < 3) continue;
    bx(1.3, 1.7, 0.12, frM, fx, fy - 0.1, 0.02, sec, false); bx(1.0, 1.4, 0.14, winM, fx, fy + 0.05, 0.04, sec, false); }
  if (o.door) { bx(1.9, 3.0, 0.14, frM, 0, 0, 0.03, sec, false); }
  POPS.push({ g: sec, t0: o.t0 ?? (1.55 + Math.abs(x) * 0.018 + hash(x) * 0.15) }); return { g, sec }; }
const BCOL = [0x8a9ab0, 0xb0503a, 0x7ac0a8, 0xe8dcc0, 0xe8c050, 0x3a9a9a, 0xe0844a, 0xa088c8, 0x6a8ab8, 0x6ab06a];
[[-30, 7, 9], [-21, 8, 12], [-12, 7, 8], [-3.5, 8, 10], [19, 7, 11], [27.5, 8, 9]].forEach(([x, w, h], i) => building(x, 1, w, h, 7, BCOL[i], { door: i % 2 === 0 }));
[[-28, 9, 10], [-17, 9, 8], [-6, 9, 11], [28.5, 8, 9]].forEach(([x, w, h], i) => building(x, -1, w, h, 7, BCOL[6 + i], { door: i % 2 === 1 }));
// girl's house (pink), door opens
const GH = building(10, 1, 8, 7, 6, 0xf0a0b8, { t0: 1.75 });
const ghDoor = grp(GH.sec, -0.75, 0, 0.12); bx(1.5, 2.7, 0.12, M(0x8a4a2a), 0.75, 0, 0, ghDoor);
bx(2.2, 0.25, 0.9, M(0xd8d0c8), 0, 0, 0.5, GH.sec);
// trees and lamps on the sidewalks
const leafM = M(0x4a9a4a), trunkM = M(0x6a4a2a);
for (const [x, s] of [[-25.5, 1], [-8, 1], [2.5, 1], [23.5, 1], [-22, -1], [-11.5, -1], [4, -1], [23, -1]]) { const g = grp(WA, x, PY + 0.16, s * -3.9); bx(0.35, 2.2, 0.35, trunkM, 0, 0, 0, g); bx(1.8, 1.6, 1.8, leafM, 0, 2.0, 0, g); bx(1.1, 0.8, 1.1, leafM, 0, 3.5, 0, g); POPS.push({ g, t0: 1.9 + hash(x) * 0.4 }); }
for (const [x, s] of [[-16, 1], [6, -1], [16, 1], [-1, -1]]) { const g = grp(WA, x, PY + 0.16, s * -4.2); bx(0.18, 4.2, 0.18, M(0x2a2c30), 0, 0, 0, g); bx(0.9, 0.12, 0.2, M(0x2a2c30), 0.35 * s, 4.1, 0, g); bx(0.4, 0.2, 0.3, EM(0xffe0a0, 1.5), 0.7 * s, 3.95, 0, g); POPS.push({ g, t0: 2.0 + hash(x) * 0.3 }); }

// ---------- restaurant (local: facade at z=0 facing -z, interior towards +z) ----------
const RG = grp(WA, 15, PY, 4.7); const RP = (x, y, z) => V(15 + x, PY + y, 4.7 + z);
const RS = grp(RG); POPS.push({ g: RS, t0: 1.85 });
{ const wallM = M(0xf0e2c8), facM = M(0xc0342e), trim = M(0xf4ead0), roofM = M(0x5a2a22);
  bx(14, 0.1, 12, new THREE.MeshStandardMaterial({ map: pix((g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = ((x >> 2) + (y >> 2)) % 2 ? 236 : 40; g.fillStyle = rgb(c, c * 0.97, c * 0.92); g.fillRect(x, y, 1, 1); } }), roughness: 0.4 }), 0, -0.05, 6, RS, false, 2);
  // back wall with window
  bx(14, 2.2, 0.3, wallM, 0, 0, 11.85, RS); bx(14, 1.6, 0.3, wallM, 0, 5.4, 11.85, RS); bx(4, 3.2, 0.3, wallM, -5, 2.2, 11.85, RS); bx(4, 3.2, 0.3, wallM, 5, 2.2, 11.85, RS);
  bx(6.2, 0.2, 0.5, trim, 0, 2.1, 11.8, RS); bx(0.2, 3.2, 0.4, trim, 0, 2.2, 11.85, RS);
  for (const s of [-1, 1]) bx(0.3, 7, 12, wallM, s * 6.85, 0, 6, RS);
  bx(14.6, 0.45, 12.6, roofM, 0, 7, 6, RS);
  // facade with door and two windows
  const F = (x0, x1, y0, y1) => bx(x1 - x0, y1 - y0, 0.35, facM, (x0 + x1) / 2, y0, 0, RS);
  F(-7, -5.6, 0, 7); F(5.6, 7, 0, 7); F(-2.1, -1.3, 0, 7); F(1.3, 2.1, 0, 7); F(-1.3, 1.3, 3.4, 7); F(-5.6, -2.1, 0, 1.0); F(2.1, 5.6, 0, 1.0); F(-5.6, -2.1, 3.6, 7); F(2.1, 5.6, 3.6, 7);
  bx(14.4, 0.3, 0.6, trim, 0, 7, -0.1, RS);
  // awnings
  const awT = pix((g) => { for (let x = 0; x < 16; x++) { g.fillStyle = (x >> 2) % 2 ? '#f4ead8' : '#d8302a'; g.fillRect(x, 0, 1, 16); } });
  for (const s of [-1, 1]) { const a = new THREE.Mesh(vgeoT(3.9, 0.08, 1.3, 1), new THREE.MeshStandardMaterial({ map: awT, roughness: 0.8 })); a.position.set(s * 3.85, 3.85, -0.6); a.rotation.x = -0.45; a.castShadow = true; RS.add(a); }
  // ceiling lamps
  for (const x of [-4, 0, 4]) { bx(0.05, 1.3, 0.05, M(0x222222), x, 5.7, 6.5, RS, false); bx(0.7, 0.35, 0.7, EM(0xffd59a, 2.2), x, 5.35, 6.5, RS, false); }
}
const RL1 = new THREE.PointLight(0xffd8a8, 0, 18, 1.4); RL1.position.copy(RP(-2.5, 4.6, 6.5)); WA.add(RL1);
const RL2 = new THREE.PointLight(0xffd8a8, 0, 18, 1.4); RL2.position.copy(RP(3.0, 4.6, 6.5)); WA.add(RL2);
// sky behind back window (time-lapse)
const SKYW = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ color: 0x9ad0ff })); SKYW.position.copy(RP(0, 3.6, 13.0)); SKYW.rotation.y = Math.PI; WA.add(SKYW);
// conveyor belt
const beltT = pix((g) => { g.fillStyle = '#2a2a30'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#4a4a52'; for (let x = 0; x < 16; x += 4) g.fillRect(x, 0, 1, 16); });
const BELT = new THREE.MeshStandardMaterial({ map: beltT, roughness: 0.5 });
bx(12, 0.85, 1.0, M(0xb0a090, { roughness: 0.5 }), 0, 0, 5.0, RS); bx(12, 0.06, 0.9, BELT, 0, 0.85, 5.0, RS, false, 0.5);
const FOODC = [0xff7a5a, 0xf0f0e8, 0x5ab05a, 0xffc040, 0xe04060, 0x7a4a2a];
const PLATES = []; for (let i = 0; i < 16; i++) { const g = grp(RS); cyl(0.26, 0.05, M(0xd8d8d4, { roughness: 0.6 }), 0, 0.025, 0, g, 18); const c = FOODC[i % FOODC.length];
  bx(0.24, 0.12, 0.14, M(0xf4f0e8), 0, 0.05, 0, g); bx(0.26, 0.06, 0.16, M(c, { roughness: 0.4 }), 0, 0.17, 0, g); if (i % 3 === 0) bx(0.12, 0.12, 0.12, M(FOODC[(i + 2) % 6]), 0.12, 0.05, 0.06, g);
  g.position.set(0, 0.91, 5.0); PLATES.push(g); }
// table, chairs
const TBL = V(0, 0, 6.3);
bx(1.9, 0.08, 1.1, M(0x8a5a3a, { roughness: 0.5 }), 0, 0.72, 6.3, RS); bx(0.15, 0.72, 0.15, M(0x3a2a22), 0, 0, 6.3, RS);
for (const s of [-1, 1]) { bx(0.6, 0.08, 0.6, M(0xc0342e), s * 1.25, 0.46, 6.3, RS); bx(0.08, 0.8, 0.6, M(0xc0342e), s * 1.6, 0.5, 6.3, RS); bx(0.1, 0.46, 0.1, M(0x3a2a22), s * 1.25, 0, 6.3, RS); }
// girl's bag
const BAG = grp(RS, -0.62, 0.8, 6.55); bx(0.4, 0.3, 0.2, M(0xe85a8a, { roughness: 0.5 }), 0, 0, 0, BAG); bx(0.06, 0.2, 0.04, M(0x8a2a4a), -0.12, 0.3, 0, BAG); bx(0.06, 0.2, 0.04, M(0x8a2a4a), 0.12, 0.3, 0, BAG); bx(0.3, 0.05, 0.04, M(0x8a2a4a), 0, 0.48, 0, BAG);
// plate tower for the boy
const TOWER = []; for (let i = 0; i < 26; i++) { const g = grp(RS, 0.48 + (hash(i) - 0.5) * 0.04, 0.8 + i * 0.105, 6.25 + (hash(i * 3) - 0.5) * 0.04); cyl(0.24, 0.035, M(0xd8d8d4, { roughness: 0.6 }), 0, 0.02, 0, g, 16);
  bx(0.2, 0.065, 0.16, M(FOODC[i % 6], { roughness: 0.45 }), 0, 0.035, 0, g); g.rotation.y = hash(i * 7) * 3; TOWER.push(g); }
// sauce bowls
for (const [x, c] of [[-0.25, 0xff6a9a], [0.25, 0xd8e040]]) { cyl(0.13, 0.09, M(0xf4f4f4, { roughness: 0.3 }), x, 0.81, 6.05, RS, 16); cyl(0.11, 0.02, M(c, { roughness: 0.2, emissive: c, emissiveIntensity: 0.15 }), x, 0.86, 6.05, RS, 16); }
// wall clock (back wall)
const CLOCK = grp(RS, 4.2, 5.0, 11.65); { const f = cyl(0.75, 0.1, M(0xf8f4ea), 0, 0, 0, CLOCK, 32, 'z'); cyl(0.82, 0.08, M(0x2a2a2a), 0, 0, 0.03, CLOCK, 32, 'z');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bx(0.05, 0.12, 0.03, M(0x222222), Math.sin(a) * 0.62, Math.cos(a) * 0.62 - 0.06, -0.06, CLOCK, false); } }
const HAND_H = grp(CLOCK, 0, 0, -0.08), HAND_M = grp(CLOCK, 0, 0, -0.1); bx(0.07, 0.42, 0.02, M(0x1a1a1a), 0, 0, 0, HAND_H, false); bx(0.05, 0.62, 0.02, M(0x1a1a1a), 0, 0, 0, HAND_M, false);
// phone with a family video call on its screen (screen faces +x)
const callT = ctex(170, 320, (g, w, h) => { g.fillStyle = '#101418'; g.fillRect(0, 0, w, h); const cols = ['#f0c8a0', '#e0b090', '#f4d4b8', '#c89070'], hair = ['#3a2a1a', '#8a5a2a', '#d8d8d8', '#2a1a10'], sh = ['#3a6ab0', '#3a9a5a', '#8a5ab0', '#e08a3a'];
  for (let i = 0; i < 4; i++) { const x = (i % 2) * 85 + 4, y = (i >> 1) * 150 + 14; g.fillStyle = ['#bfe0ff', '#c8f0c8', '#ffe0c0', '#e8d8ff'][i]; g.fillRect(x, y, 77, 140); g.fillStyle = sh[i]; g.fillRect(x + 14, y + 96, 49, 44);
    g.fillStyle = cols[i]; g.fillRect(x + 20, y + 40, 37, 50); g.fillStyle = hair[i]; g.fillRect(x + 18, y + 34, 41, 12); g.fillStyle = '#fff'; g.fillRect(x + 25, y + 58, 9, 6); g.fillRect(x + 43, y + 58, 9, 6); g.fillStyle = '#222'; g.fillRect(x + 29, y + 58, 5, 6); g.fillRect(x + 43, y + 58, 5, 6); g.fillStyle = '#c05050'; g.fillRect(x + 31, y + 76, 15, 4); }
  g.fillStyle = '#e03a3a'; g.beginPath(); g.arc(85, 300, 13, 0, 7); g.fill(); });
const PHONE = grp(WA); { bx(0.025, 0.34, 0.18, M(0x1a1a1e, { roughness: 0.3 }), 0, -0.17, 0, PHONE, false); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.31), new THREE.MeshBasicMaterial({ map: callT })); sc.rotation.y = Math.PI / 2; sc.position.set(0.014, 0, 0); PHONE.add(sc); }

// =====================================================================
// WORLD F: family garden (inside the phone)
// =====================================================================
const FO = V(900, 0, 0); const fp = (x, y, z) => V(FO.x + x, FO.y + y, FO.z + z);
const WF_ = grp(scene, FO.x, FO.y, FO.z);
bx(160, 1, 160, new THREE.MeshStandardMaterial({ map: TX.green, roughness: 0.9 }), 0, -1, 0, WF_, false, 1.2);
{ const g = grp(WF_, 0, 0, -5); bx(11, 5.2, 8, M(0xf2e6cc), 0, 0, 0, g); for (let i = 0; i < 4; i++) bx(12.2 - i * 3, 0.8, 9.2, M(0xc0402e), 0, 5.2 + i * 0.8, 0, g);
  bx(1.5, 2.6, 0.15, M(0x6a3a22), 0, 0, 4.02, g); for (const x of [-3.5, 3.5]) { bx(1.8, 1.6, 0.14, M(0xf8f8f8), x, 2.0, 4.02, g, false); bx(1.4, 1.2, 0.16, M(0x3a5a8a, { roughness: 0.2 }), x, 2.2, 4.03, g, false); } bx(1.2, 2.4, 1.2, M(0x9a4a3a), 3.2, 6.0, -1, g); }
for (let x = -14; x <= 14; x += 0.8) { if (Math.abs(x) < 1.6) continue; bx(0.2, 1.0, 0.12, M(0xfafafa), x, 0, 9, WF_); } bx(30, 0.12, 0.08, M(0xfafafa), 0, 0.75, 9, WF_, false);
for (let i = 0; i < 40; i++) { const x = (hash(i) - 0.5) * 26, z = 5 + hash(i * 3) * 3.5; if (Math.abs(x) < 4) continue; bx(0.06, 0.4, 0.06, M(0x3a8a3a), x, 0, z, WF_, false); bx(0.25, 0.2, 0.25, M([0xff5a7a, 0xffd040, 0xffffff, 0xa070ff][i % 4]), x, 0.4, z, WF_, false); }
for (const [x, z] of [[-11, -1], [12, 2]]) { const g = grp(WF_, x, 0, z); bx(0.6, 3.5, 0.6, trunkM, 0, 0, 0, g); bx(3.6, 2.6, 3.6, leafM, 0, 3.0, 0, g); bx(2.4, 1.4, 2.4, leafM, 0, 5.6, 0, g); }
const SUNF = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.MeshBasicMaterial({ color: 0x8ec8ff, side: THREE.BackSide, fog: false })); WF_.add(SUNF);

// =====================================================================
// WORLD N: night street with the taxi
// =====================================================================
const NO = V(0, 0, 900); const WN = grp(scene, NO.x, NO.y, NO.z);
bx(400, 1, 10, M(0x26272c, { roughness: 0.85 }), 60, -1, 0, WN, false, 1);
for (let x = -120; x < 260; x += 6) bx(3, 0.02, 0.22, M(0xd8d8c8), x, 0, 0, WN, false);
for (const s of [-1, 1]) bx(400, 0.2, 4, M(0x55565c), 60, 0, s * 7, WN, false, 1);
const winT = ctex(64, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const r = Math.random(); g.fillStyle = r < 0.45 ? ['#ffd890', '#ffe8b8', '#a8d0ff', '#ffb070'][Math.floor(r * 9) % 4] : '#000'; g.fillRect(x * 8 + 2, y * 8 + 2, 4, 5); } }, true);
winT.wrapS = winT.wrapT = THREE.RepeatWrapping;
{ let k = 0; for (const s of [-1, 1]) for (let x = -110; x < 250; x += 0) { const w = 8 + hash(k) * 8, h = 10 + hash(k * 7) * 26, d = 10; const m = new THREE.MeshStandardMaterial({ color: [0x2a2c34, 0x34302e, 0x262a30][k % 3], roughness: 0.9, emissive: 0xffffff, emissiveIntensity: 0.9, emissiveMap: winT.clone() });
  m.emissiveMap.repeat.set(w / 8, h / 16); m.emissiveMap.offset.set(hash(k * 3), hash(k * 5)); m.emissiveMap.needsUpdate = true; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x + w / 2, h / 2, s * (9 + d / 2)); WN.add(b); x += w + 0.6; k++; } }
const POOL = new THREE.MeshBasicMaterial({ map: ctex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,190,110,.55)'); r.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
for (let x = -110; x < 250; x += 16) for (const s of [-1, 1]) { const g = grp(WN, x + (s > 0 ? 8 : 0), 0, s * 5.6); bx(0.22, 6.5, 0.22, M(0x1a1a1e), 0, 0, 0, g, false); bx(0.2, 0.15, 1.6, M(0x1a1a1e), 0, 6.4, -s * 0.7, g, false); bx(0.5, 0.18, 0.7, EM(0xffc880, 3), 0, 6.25, -s * 1.3, g, false);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), POOL); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.03, -s * 2.5); g.add(p); }
const NSKY = new THREE.Mesh(new THREE.SphereGeometry(420, 24, 12), new THREE.MeshBasicMaterial({ color: 0x0a1028, side: THREE.BackSide, fog: false })); WN.add(NSKY);
// ---------- taxi (local: +x is forward) ----------
const TAXI = grp(WN); const YEL = M(0xf2c418, { roughness: 0.45, metalness: 0.2 }), BLK = M(0x18181c, { roughness: 0.5 }), SEAT = M(0x4a2e22, { roughness: 0.7 }), INT = M(0x2a2a2e, { roughness: 0.8 });
{ const T = TAXI;
  bx(5.4, 0.15, 2.3, INT, 0, 0.4, 0, T); // floor
  for (const s of [-1, 1]) { bx(5.6, 0.85, 0.12, YEL, 0, 0.35, s * 1.16, T); const ck = new THREE.Mesh(vgeoT(5.6, 0.16, 0.13, 0.32), new THREE.MeshStandardMaterial({ map: pix((g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = ((x >> 3) + (y >> 3)) % 2 ? '#111' : '#eee'; g.fillRect(x, y, 1, 1); } }), roughness: 0.5 })); ck.position.set(0, 0.95, s * 1.17); T.add(ck); }
  bx(1.3, 0.85, 2.44, YEL, 2.15, 0.35, 0, T); bx(1.0, 0.9, 2.44, YEL, -2.3, 0.35, 0, T); // hood + trunk
  bx(0.12, 0.9, 2.3, YEL, -2.75, 0.35, 0, T); bx(0.12, 0.9, 2.3, YEL, 2.75, 0.35, 0, T);
  for (const [x, z] of [[1.75, -1], [-1.75, -1], [1.75, 1], [-1.75, 1]]) { const w = cyl(0.46, 0.34, BLK, x, 0.46, z * 1.12, T, 18, 'z'); w.name = 'wheel'; cyl(0.24, 0.36, M(0xb8b8c0, { metalness: 0.8, roughness: 0.3 }), x, 0.46, z * 1.12, T, 12, 'z'); }
  // cabin pillars + roof (open windows)
  for (const s of [-1, 1]) for (const x of [1.5, -0.25, -1.85]) bx(0.12, 1.12, 0.12, YEL, x, 1.2, s * 1.14, T);
  bx(0.12, 1.12, 0.12, YEL, 1.5, 1.2, 0, T);
  bx(3.6, 0.12, 2.4, YEL, -0.17, 2.32, 0, T); bx(3.5, 0.03, 2.25, M(0x8a8478), -0.17, 2.31, 0, T, false);
  // roof sign base
  bx(0.9, 0.08, 0.3, BLK, 0, 2.44, 0, T, false);
  // seats
  bx(0.85, 0.42, 2.1, SEAT, -1.2, 0.5, 0, T); bx(0.18, 0.9, 2.1, SEAT, -1.68, 0.85, 0, T);
  for (const s of [-1, 1]) { bx(0.7, 0.42, 0.8, SEAT, 0.6, 0.5, s * 0.6, T); bx(0.16, 0.85, 0.8, SEAT, 0.17, 0.85, s * 0.6, T); bx(0.12, 0.25, 0.5, SEAT, 0.17, 1.72, s * 0.6, T); }
  // dashboard
  bx(0.4, 0.9, 2.2, INT, 1.6, 0.5, 0, T); bx(0.5, 0.12, 2.25, M(0x3a3a40), 1.62, 1.38, 0, T);
  bx(0.06, 0.32, 0.6, M(0x111114), 1.38, 0.92, 0, T, false);
  // steering wheel
  const sw = grp(T, 1.2, 1.3, 0.6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bx(0.04, 0.08, 0.08, BLK, 0, Math.sin(a) * 0.2 - 0.04, Math.cos(a) * 0.2, sw, false); } bx(0.25, 0.04, 0.04, BLK, 0.12, -0.1, 0, sw, false); sw.rotation.z = 0.35;
  // lights
  for (const s of [-1, 1]) { bx(0.06, 0.2, 0.36, EM(0xfff4d0, 3), 2.8, 0.85, s * 0.8, T, false); bx(0.06, 0.18, 0.34, EM(0xff2020, 2.2), -2.81, 0.9, s * 0.8, T, false); }
}
const RADIO_T = ctex(256, 96, () => {}); const RADIO_S = (play) => { const g = RADIO_T.userData.g; g.fillStyle = '#04140c'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#3aff9a'; g.font = 'bold 40px monospace'; g.textAlign = 'center';
  if (play) { g.beginPath(); g.moveTo(40, 26); g.lineTo(40, 70); g.lineTo(78, 48); g.fill(); g.fillText('PLAY', 160, 62); } else g.fillText('FM 96.0', 128, 62); RADIO_T.needsUpdate = true; };
RADIO_S(false);
{ const d = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshBasicMaterial({ map: RADIO_T })); d.rotation.y = -Math.PI / 2; d.position.set(1.345, 1.12, 0); TAXI.add(d);
  for (const z of [-0.2, 0.2]) bx(0.04, 0.05, 0.05, M(0xc0c0c8, { metalness: 0.7 }), 1.34, 0.98, z, TAXI, false); }
const grilleT = ctex(128, 128, (g) => { g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#3a3a42'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.fillStyle = '#0a0a0c'; for (let y = 6; y < 128; y += 9) for (let x = 6; x < 128; x += 9) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } });
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshStandardMaterial({ map: grilleT, roughness: 0.6 })); gr.rotation.y = -Math.PI / 2; gr.position.set(1.345, 0.78, 0); TAXI.add(gr); }
const TAXL = new THREE.PointLight(0xffc890, 0, 6, 1.5); TAXL.position.set(0.5, 2.05, 0); TAXI.add(TAXL); const TAXL2 = new THREE.PointLight(0x9ad0ff, 0, 4, 1.5); TAXL2.position.set(0.9, 1.9, 0); TAXI.add(TAXL2);
const taxiX = (t) => -24 + 12.5 * (t - 14.86);

// =====================================================================
// WORLD D: dance floor out of the speaker
// =====================================================================
const DO = V(0, 0, -900); const WD = grp(scene, DO.x, DO.y, DO.z); const dp = (x, y, z) => V(DO.x + x, DO.y + y, DO.z + z);
const TN = 24, TS = 1.5; const TILES = new THREE.InstancedMesh(new THREE.BoxGeometry(TS - 0.07, 0.2, TS - 0.07), new THREE.MeshBasicMaterial({ color: 0xffffff }), TN * TN);
for (let i = 0; i < TN * TN; i++) { const x = (i % TN - TN / 2 + 0.5) * TS, z = (Math.floor(i / TN) - TN / 2 + 0.5) * TS; _o.position.set(x, -0.1, z); _o.rotation.set(0, 0, 0); _o.scale.setScalar(1); _o.updateMatrix(); TILES.setMatrixAt(i, _o.matrix); TILES.setColorAt(i, _c.set(0x111111)); }
WD.add(TILES); bx(TN * TS + 1, 0.4, TN * TS + 1, M(0x08080a, { roughness: 0.4 }), 0, -0.45, 0, WD, false);
bx(400, 0.2, 400, M(0x050508), 0, -0.9, 0, WD, false);
// speakers
const SPK = []; const cone = (r) => { const g = new THREE.CylinderGeometry(r, r * 0.35, r * 0.5, 32, 1, true); g.rotateX(Math.PI / 2); return g; };
for (const s of [-1, 1]) { const g = grp(WD, s * 11.5, 0, -21); bx(8, 14, 4, M(0x141418, { roughness: 0.6 }), 0, 0, 0, g); const parts = [];
  for (const [y, r] of [[5, 3.1], [11, 1.7]]) { const ring = cyl(r + 0.3, 0.3, M(0x2a2a30, { metalness: 0.6, roughness: 0.3 }), 0, y, 2.05, g, 40, 'z'); const c = new THREE.Mesh(cone(r), M(0x1e1e22, { roughness: 0.7 })); c.position.set(0, y, 1.9); g.add(c);
    const cap = cyl(r * 0.35, 0.3, M(0x303036, { roughness: 0.4 }), 0, y, 1.7, g, 24, 'z'); parts.push({ c, cap, y }); }
  // grille bars in front of the big cone
  if (s < 0) { for (let k = -12; k <= 12; k++) { bx(0.06, 7, 0.06, M(0x0c0c0e, { roughness: 0.5 }), k * 0.27, 1.5, 2.35, g, false); bx(7, 0.06, 0.06, M(0x0c0c0e, { roughness: 0.5 }), 0, 5.02 + k * 0.27, 2.35, g, false); } }
  for (let k = 0; k < 5; k++) bx(7.2, 0.12, 0.1, EM([0xff3a8a, 0x3ad0ff][(k + (s > 0)) % 2], 2.5), 0, 0.6 + k * 0.08 + (k > 2 ? 12.4 : 0), 2.02, g, false);
  SPK.push({ g, parts }); }
// equalizer columns around the floor
const EQ_N = 28, EQ_H = 10; const EQ = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.42, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff }), EQ_N * EQ_H); WD.add(EQ);
const EQP = []; for (let i = 0; i < EQ_N; i++) { const a = i / EQ_N * Math.PI * 2; const r = 23 + (i % 2) * 1.5; const X = Math.cos(a) * r, Z = Math.sin(a) * r; if (Z < -14 && Math.abs(X) > 5 && Math.abs(X) < 18) { EQP.push(null); continue; } EQP.push([X, Z]); }
// lasers
const LAS = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 60), new THREE.MeshBasicMaterial({ color: [0xff2a8a, 0x2ad8ff, 0xa04aff][i % 3], transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  const g = grp(WD, (i < 3 ? -1 : 1) * 11.5, 13.4, -19); g.add(m); m.position.z = 30; LAS.push(g); }
// stars / dark sky
{ const n = 500; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xfff4e0, fog: false }), n); for (let i = 0; i < n; i++) { const a = hash(i) * 6.28, e = 0.15 + hash(i * 3) * 1.3, r = 300; _o.position.set(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); _o.scale.setScalar(0.6 + hash(i * 7) * 1.4); _o.rotation.set(0, 0, 0); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); } WD.add(im); }
const DSKY = new THREE.Mesh(new THREE.SphereGeometry(420, 24, 12), new THREE.MeshBasicMaterial({ color: 0x0c0618, side: THREE.BackSide, fog: false })); WD.add(DSKY);
const CAML = new THREE.PointLight(0xfff0f0, 0, 14, 1.5); scene.add(CAML);
const DL1 = new THREE.PointLight(0xff3a9a, 0, 40, 1.2), DL2 = new THREE.PointLight(0x3ab0ff, 0, 40, 1.2); DL1.position.set(-8, 7, 5); DL2.position.set(8, 7, -3); WD.add(DL1); WD.add(DL2);
// the handmade heart (voxels fly in)
const HEARTG = grp(WD, 0, 9, 0); const HV = []; { const R = 2.6, s = 0.34; for (let y = -R; y <= R; y += s) for (let x = -R; x <= R; x += s) for (let z = -0.9; z <= 0.9; z += s) { const q = Math.abs(z) / 0.95; if (inHeart(x / R / (1 - q * q * 0.35 + 0.001), y / R)) HV.push([x, y, z]); } }
const HEARTM = new THREE.MeshStandardMaterial({ color: 0xff3a6a, emissive: 0xff2050, emissiveIntensity: 0.9, roughness: 0.35 });
const HEARTI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), HEARTM, HV.length); HEARTG.add(HEARTI); HEARTI.castShadow = true;
const HEARTL = new THREE.PointLight(0xff4070, 0, 16, 1.4); HEARTG.add(HEARTL);
// silhouette of a girl on the floor (24x24)
const SIL = (() => { const c = document.createElement('canvas'); c.width = c.height = TN; const g = c.getContext('2d'); g.fillStyle = '#fff';
  g.beginPath(); g.arc(12, 4.2, 2.9, 0, 7); g.fill(); g.fillRect(8.6, 3, 1.6, 6.5); g.fillRect(13.8, 3, 1.6, 6.5); g.fillRect(11, 7, 2, 2);
  g.fillRect(9.5, 8.6, 5, 4.6); g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(10, 9.6); g.lineTo(5.5, 5); g.moveTo(14, 9.6); g.lineTo(18.5, 5); g.stroke();
  g.beginPath(); g.moveTo(9.5, 12.8); g.lineTo(14.5, 12.8); g.lineTo(17.6, 19.2); g.lineTo(6.4, 19.2); g.closePath(); g.fill(); g.fillRect(9.6, 19, 1.6, 4.2); g.fillRect(12.8, 19, 1.6, 4.2);
  const d = g.getImageData(0, 0, TN, TN).data; const out = []; for (let i = 0; i < TN * TN; i++) out.push(d[i * 4 + 3] > 100 ? 1 : 0); return out; })();
