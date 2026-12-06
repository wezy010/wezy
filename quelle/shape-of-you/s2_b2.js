
// =====================================================================
// NIGHT WORLD at NO: wet street + taxi, rooftop, river, bridges, cherry tunnel, silhouette field
// =====================================================================
const NO = V(0, 0, 800); const NW = grp(scene, NO.x, NO.y, NO.z); const np = (x, y, z) => V(NO.x + x, NO.y + y, NO.z + z);
// night window texture (64px = 4 windows), dark map + emissive map
function winTex(seed, cool) {
  const mk = (emi) => pix((g) => { for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 4; wx++) { const X = wx * 16, Y = wy * 16; const h = hash(seed + wx * 7 + wy * 13);
    g.fillStyle = emi ? '#000' : rgb(52, 50, 56); g.fillRect(X, Y, 16, 16);
    const lit = h > 0.45; const c = cool && h > 0.8 ? [150, 200, 255] : [255, 176 + h * 50, 96 + h * 40];
    g.fillStyle = lit ? rgb(...c.map(v => v * (emi ? 1 : 0.6))) : (emi ? '#000' : rgb(24, 30, 44)); g.fillRect(X + 3, Y + 3, 10, 10);
    if (lit) { g.fillStyle = emi ? rgb(c[0] * 0.6, c[1] * 0.5, c[2] * 0.4) : rgb(90, 60, 40); g.fillRect(X + 3, Y + 9, 10, 4); } } }, 64);
  return [mk(false), mk(true)];
}
const WINM = [0, 1, 2, 3].map(i => { const [m, e] = winTex(i * 31 + 3, i % 2); return new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: 0.55, color: [0xffffff, 0xd8c8c0, 0xc0c8d8, 0xe8d8c8][i] }); });
// --- street ---
const REFL = new Reflector(new THREE.PlaneGeometry(170, 10), { textureWidth: 1024, textureHeight: 512, color: 0x6a6a74 });
REFL.rotation.x = -Math.PI / 2; REFL.position.set(10, 0.02, 0); NW.add(REFL);
mb(170, 0.02, 10, 'asphalt', 10, -0.02, 0, NW);
for (let x = -70; x < 95; x += 4) mb(2, 0.02, 0.18, EMI(0xd8d8d8, 0.55), x, 0.03, 0, NW);
for (const s of [-1, 1]) { mb(170, 0.22, 2, 'conc', 10, 0, s * 6, NW); mb(170, 0.24, 0.25, 'stone', 10, 0, s * 5.1, NW); }
// buildings
function tower(x, z, w, d, h, mi, sign) {
  mb(w, h, d, WINM[mi], x, 0, z, NW, 4);
  mb(w + 0.3, 0.5, d + 0.3, 'conc', x, h, z, NW); mb(w - 2, 1.5, d - 2, 'iron', x, h + 0.5, z, NW);
  const fz = z + (z < 0 ? d / 2 : -d / 2); const fs = z < 0 ? 1 : -1;
  mb(w - 0.4, 3, 0.2, MC(0x161418), x, 0, fz + fs * 0.1, NW); // shop front
  if (sign) { mb(Math.min(w - 1.5, 6), 0.9, 0.2, EMI(sign, 2.2), x, 3.3, fz + fs * 0.25, NW); mb(w - 0.6, 0.15, 1.2, MC(0x2a2a30), x, 3.0, fz + fs * 0.6, NW);
    mb(w - 1.2, 2.2, 0.06, EMI(sign, 0.35), x, 0.4, fz + fs * 0.22, NW); }
}
const SIGNS = [0xff3a7a, 0x3ad0ff, 0xffb040, 0x9a6aff, 0x40ff9a, 0xff5040];
let ii = 0;
for (let x = -64; x < 92; x += 0) { const w = 9 + hash(ii) * 6; tower(x + w / 2, -7.2 - 6, w - 0.4, 12, 10 + hash(ii * 3) * 20, ii % 4, SIGNS[ii % 6]); x += w; ii++; }
for (let x = -60; x < 92; x += 0) { const w = 9 + hash(ii) * 6; tower(x + w / 2, 7.2 + 6, w - 0.4, 12, 10 + hash(ii * 3) * 22, ii % 4, SIGNS[(ii + 3) % 6]); x += w; ii++; }
// far skyline
for (let i = 0; i < 40; i++) { const x = -120 + i * 9, z = 40 + hash(i) * 30; mb(8, 20 + hash(i * 5) * 40, 8, WINM[i % 4], x, 0, z, NW, 4); }
for (let i = 0; i < 30; i++) { const x = -40 + i * 8, z = -150 - hash(i) * 40; mb(8, 20 + hash(i * 7) * 45, 8, WINM[(i + 1) % 4], x, 0, z, NW, 4); }
// street lamps
for (let x = -50; x < 90; x += 12) for (const s of [-1, 1]) { mb(0.2, 5, 0.2, 'iron', x, 0.2, s * 5.6, NW); mb(1.2, 0.15, 0.2, 'iron', x, 5.1, s * 5.0, NW); mb(0.5, 0.2, 0.35, EMI(0xfff0d0, 3), x, 4.95, s * 4.5, NW); }
const STL = [-14, 6, 26].map(x => { const L = new THREE.PointLight(0xffd8a8, 22, 16, 1.5); L.position.set(x, 4.6, 0); NW.add(L); return L; });

// --- TAXI (local +x forward) ---
const TAXI = grp(NW);
const YEL = MC(0xf2c418, { roughness: 0.35, metalness: 0.25 }), BLK = MC(0x18181c, { roughness: 0.5 }), SEAT = MC(0x4a2e22, { roughness: 0.7 }), INT = MC(0x2a2a2e, { roughness: 0.8 });
const CHK = new THREE.MeshStandardMaterial({ map: px2((x, y) => (((x >> 2) + (y >> 2)) % 2 ? '#111' : '#eee')), roughness: 0.5 });
{ const T = TAXI;
  mb(5.4, 0.15, 2.3, INT, 0, 0.4, 0, T);
  for (const s of [-1, 1]) { mb(5.6, 0.85, 0.12, YEL, 0, 0.35, s * 1.16, T); mb(5.6, 0.16, 0.13, CHK, 0, 1.02, s * 1.165, T, 0.32); }
  mb(1.3, 0.85, 2.44, YEL, 2.15, 0.35, 0, T); mb(1.0, 0.9, 2.44, YEL, -2.3, 0.35, 0, T);
  mb(0.12, 0.9, 2.3, YEL, -2.75, 0.35, 0, T); mb(0.12, 0.9, 2.3, YEL, 2.75, 0.35, 0, T);
  for (const s of [-1, 1]) for (const x of [1.5, -0.25, -1.85]) mb(0.12, 1.12, 0.12, YEL, x, 1.2, s * 1.14, T);
  mb(3.6, 0.12, 2.4, YEL, -0.17, 2.32, 0, T); mb(3.5, 0.03, 2.25, MC(0x8a8478), -0.17, 2.29, 0, T);
  mb(0.9, 0.08, 0.3, BLK, 0, 2.44, 0, T);
  mb(0.85, 0.42, 2.1, SEAT, -1.2, 0.5, 0, T); mb(0.18, 0.9, 2.1, SEAT, -1.68, 0.85, 0, T);
  for (const s of [-1, 1]) { mb(0.7, 0.42, 0.8, SEAT, 0.6, 0.5, s * 0.6, T); mb(0.16, 0.85, 0.8, SEAT, 0.17, 0.85, s * 0.6, T); mb(0.12, 0.25, 0.5, SEAT, 0.17, 1.72, s * 0.6, T); }
  mb(0.4, 0.9, 2.2, INT, 1.6, 0.5, 0, T); mb(0.5, 0.12, 2.25, MC(0x3a3a40), 1.62, 1.38, 0, T); mb(0.06, 0.32, 0.6, MC(0x111114), 1.38, 0.92, 0, T);
  for (const s of [-1, 1]) { mb(0.06, 0.2, 0.36, EMI(0xfff4d0, 3), 2.8, 0.85, s * 0.8, T); mb(0.06, 0.18, 0.34, EMI(0xff2020, 2.2), -2.81, 0.9, s * 0.8, T); }
  // windshield + rear glass (thin, transparent)
  const GL = new THREE.MeshStandardMaterial({ color: 0x9ab8d0, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.3 }); GL.userData.noSh = true;
  { const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 1.0), GL); ws.rotation.y = Math.PI / 2; ws.rotation.x = 0; ws.position.set(1.52, 1.78, 0); T.add(ws); }
}
const WHEELS = [];
for (const [x, z] of [[1.75, -1], [-1.75, -1], [1.75, 1], [-1.75, 1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 18), BLK); w.rotation.x = Math.PI / 2; w.position.set(x, 0.46, z * 1.12); TAXI.add(w); WHEELS.push(w);
  const hcap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 12), MC(0xb8b8c0, { metalness: 0.8, roughness: 0.3 })); hcap.rotation.x = Math.PI / 2; hcap.position.copy(w.position); TAXI.add(hcap); }
const SW = grp(TAXI, 1.2, 1.3, 0.6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mb(0.04, 0.08, 0.08, BLK, 0, Math.sin(a) * 0.2 - 0.04, Math.cos(a) * 0.2, SW); } SW.rotation.z = 0.35;
// radio: amber dot-matrix LCD
const RCV = document.createElement('canvas'); RCV.width = 320; RCV.height = 120; const RCG = RCV.getContext('2d'); const RADIO_T = new THREE.CanvasTexture(RCV); RADIO_T.colorSpace = THREE.SRGBColorSpace;
const DOT = document.createElement('canvas'); DOT.width = 40; DOT.height = 12; const DG = DOT.getContext('2d', { willReadFrequently: true });
function RADIO_S(play) { DG.fillStyle = '#000'; DG.fillRect(0, 0, 40, 12); DG.fillStyle = '#fff'; DG.font = 'bold 10px monospace'; DG.textBaseline = 'top';
  if (play) { DG.beginPath(); DG.moveTo(3, 2); DG.lineTo(3, 10); DG.lineTo(9, 6); DG.fill(); DG.fillText('PLAY', 12, 1); } else DG.fillText('FM96.0', 2, 1);
  const d = DG.getImageData(0, 0, 40, 12).data; RCG.fillStyle = '#140a02'; RCG.fillRect(0, 0, 320, 120);
  for (let y = 0; y < 12; y++) for (let x = 0; x < 40; x++) { const on = d[(y * 40 + x) * 4] > 120; RCG.fillStyle = on ? '#ffb040' : '#3a2208'; RCG.fillRect(x * 8 + 1, y * 10 + 1, 6, 8); }
  RADIO_T.needsUpdate = true; }
RADIO_S(false);
{ const d = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshBasicMaterial({ map: RADIO_T })); d.rotation.y = -Math.PI / 2; d.position.set(1.345, 1.12, 0); TAXI.add(d); }
const TAXL = new THREE.PointLight(0xffc890, 0, 6, 1.5); TAXL.position.set(0.5, 2.05, 0); TAXI.add(TAXL);
const taxiX = (t) => -24 + 12.5 * (t - 14.86);

// --- ROOFTOP building RB (x 50..70, z -50..-30), deck at y 18 ---
const RBX = 60, RBZ = -40, RBH = 18;
mb(20, RBH, 20, WINM[2], RBX, 0, RBZ, NW, 4);
mb(20.4, 0.4, 20.4, 'conc', RBX, RBH, RBZ, NW); mb(19.6, 0.12, 19.6, 'wood', RBX, RBH + 0.4, RBZ, NW);
for (const s of [-1, 1]) { mb(20.4, 0.7, 0.3, 'conc', RBX, RBH + 0.4, RBZ + s * 10.05, NW); mb(0.3, 0.7, 20.4, 'conc', RBX + s * 10.05, RBH + 0.4, RBZ, NW); }
const DECK = RBH + 0.52;
// penthouse (z -34..-30) with window grid facing -z
const PH_M = (() => { const [m, e] = (() => { const mk = (emi) => pix((g) => { for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 4; wx++) { const X = wx * 16, Y = wy * 16; g.fillStyle = emi ? '#000' : '#2a2620'; g.fillRect(X, Y, 16, 16); g.fillStyle = emi ? '#ffb040' : '#a06020'; g.fillRect(X + 2, Y + 2, 12, 12); } }, 64); return [mk(false), mk(true)]; })();
  return new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 1.5, roughness: 0.5 }); })();
mb(12, 4.4, 4, PH_M, RBX, DECK, -32, NW, 1.1); mb(12.6, 0.4, 4.6, 'conc', RBX, DECK + 4.4, -32, NW);
// string lights
const BULB = EMI(0xffd890, 2.2);
const POLES = [[51, -49], [69, -49], [51, -37], [69, -37]];
for (const [x, z] of POLES) mb(0.18, 3.6, 0.18, 'iron', x, DECK, z, NW);
for (const [[x0, z0], [x1, z1]] of [[POLES[0], POLES[3]], [POLES[1], POLES[2]], [POLES[0], POLES[1]], [POLES[2], POLES[3]]])
  for (let k = 0; k <= 30; k++) { const u = k / 30; const x = lerp(x0, x1, u), z = lerp(z0, z1, u), y = DECK + 3.5 - Math.sin(u * Math.PI) * 0.9; mb(0.12, 0.14, 0.12, BULB, x, y, z, NW); }
for (const [x, z] of [[52, -42], [68, -42], [52, -46], [68, -46]]) { mb(1, 0.6, 1, 'darkwood', x, DECK, z, NW); mb(1, 1, 1, LEAFG, x, DECK + 0.6, z, NW); }
mb(3, 0.45, 1, MC(0xe8e0d0), 54, DECK, -35.5, NW); mb(3, 0.7, 0.3, MC(0xe8e0d0), 54, DECK, -35.1, NW);
const RFL = [V(56, DECK + 3, -43), V(64, DECK + 3, -43)].map(p => { const L = new THREE.PointLight(0xffc888, 16, 14, 1.5); L.position.copy(p); NW.add(L); return L; });

// --- river (x along), banks, water ---
const RZ0 = -52, RZ1 = -68, RZC = -60, WY = 0.35;
const WN_T = (() => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); const id = g.createImageData(n, n);
  const waves = []; for (let k = 0; k < 14; k++) waves.push([Math.round((hash(k) - 0.5) * 16), Math.round((hash(k * 3) - 0.5) * 16), hash(k * 7) * 6.28, 1 / (1 + k * 0.4)]);
  const hgt = (x, y) => waves.reduce((s, [a, b, p, w]) => s + Math.sin(2 * Math.PI * (a * x + b * y) / n + p) * w, 0);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1); const v = V(-dx * 2, -dy * 2, 1).normalize(); const i = (y * n + x) * 4;
    id.data[i] = (v.x * .5 + .5) * 255; id.data[i + 1] = (v.y * .5 + .5) * 255; id.data[i + 2] = (v.z * .5 + .5) * 255; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const WATER = new Water(new THREE.PlaneGeometry(560, 16.2), { textureWidth: 1024, textureHeight: 1024, waterNormals: WN_T, sunDirection: MOON_DIR.clone(), sunColor: 0x8090c0, waterColor: 0x061420, distortionScale: 1.4, fog: true, alpha: 1.0 });
WATER.rotation.x = -Math.PI / 2; WATER.position.set(160, WY, RZC); NW.add(WATER);
mb(560, 0.2, 16.4, MC(0x05080c), 160, -0.4, RZC, NW);
for (const z of [RZ0, RZ1]) { mb(560, 1.5, 0.6, 'stone', 160, -0.4, z + (z === RZ0 ? 0.3 : -0.3), NW); }
mb(20, 1.1, 2, 'conc', RBX, 0, -51, NW); // promenade under RB
mb(80, 1.1, 30, 'grass', 125, 0, -37, NW, 1.0); mb(260, 1.1, 50, 'grass', 290, 0, -27, NW, 1.0); // south bank park beyond city
mb(560, 1.1, 70, 'grass', 160, 0, -103.6, NW, 1.0); // north bank
for (let i = 0; i < 46; i++) { const x = -90 + i * 12; mb(0.2, 3, 0.2, 'iron', x, 1.1, RZ1 - 0.8, NW); mb(0.36, 0.45, 0.36, LANT, x, 4.0, RZ1 - 0.8, NW); if (x > 80) { mb(0.2, 3, 0.2, 'iron', x + 6, 1.1, RZ0 + 0.8, NW); mb(0.36, 0.45, 0.36, LANT, x + 6, 4.0, RZ0 + 0.8, NW); } }

// --- boat path (integrated speed profile) ---
const BV = (t) => lerp(lerp(0.8, 2.0, smooth(29.5, 31, t)), 11.5, smooth(35.0, 36.8, t)) * (1 - smooth(44.5, 46.3, t) * 0.85);
const BXT = []; { let x = 54, t = 25; for (let i = 0; i <= 2600; i++) { BXT.push(x); x += BV(t) * 0.01; t += 0.01; } }
const boatX = (t) => { const f = clamp((t - 25) / 0.01, 0, 2599.99); const i = Math.floor(f); return lerp(BXT[i], BXT[i + 1], f - i); };
const BOAT = grp(NW, 0, WY, RZC - 1.0);
{ const G = BOAT;
  for (let i = 0; i < 3; i++) mb(8 - i * 0.8, 0.35, 3.2 - i * 0.5, 'darkwood', 0, -0.25 - i * 0.35, 0, G);
  mb(8.4, 0.3, 3.4, 'darkwood', 0, -0.25, 0, G); mb(8, 0.12, 3.0, 'wood', 0, 0.05, 0, G);
  mb(1.2, 0.3, 2.0, 'darkwood', 4.4, -0.2, 0, G); mb(0.8, 0.3, 1.2, 'darkwood', 5.2, -0.1, 0, G);
  for (const s of [-1, 1]) mb(8.2, 0.12, 0.12, mat('gold', { metalness: .6, roughness: .35 }), 0, 0.6, s * 1.55, G);
  for (const [x, z] of [[-3.8, -1.5], [3.8, -1.5], [-3.8, 1.5], [3.8, 1.5]]) { mb(0.12, 1.4, 0.12, 'darkwood', x, 0.17, z, G); mb(0.34, 0.42, 0.34, PAPER, x, 1.55, z, G); }
  for (let x = -3.6; x <= 3.6; x += 0.9) mb(0.08, 0.5, 0.08, 'darkwood', x, 0.17, -1.55, G), mb(0.08, 0.5, 0.08, 'darkwood', x, 0.17, 1.55, G);
}
const BOATL = new THREE.PointLight(0xffb070, 10, 12, 1.4); BOATL.position.set(0, 2.6, 0); BOAT.add(BOATL);
// bridges
const BR = [boatX(37.45), boatX(39.25)];
for (const bx of BR) { const G = grp(NW, bx, 0, RZC);
  mb(4, 1.0, 26, 'stone', 0, 5.0, 0, G);
  for (const s of [-1, 1]) { mb(0.4, 0.8, 26, 'stone', s * 1.8, 6.0, 0, G); mb(4, 5.4, 4, 'stone', 0, -0.4, s * 10, G);
    for (let k = 0; k < 4; k++) { const hk = 2.6 - k * 0.75; mb(4, hk, 1.0, 'stone', 0, 5 - hk, s * (7.5 - k), G); } }
  for (const s of [-1, 1]) for (const z of [-9, -3, 3, 9]) { mb(0.2, 1.6, 0.2, 'iron', s * 1.8, 6.8, z, G); mb(0.36, 0.45, 0.36, LANT, s * 1.8, 8.4, z, G); }
  mb(0.12, 1.4, 9.6, 'bluecloth', -2.06, 3.6, 0, G, 1.4);
}
// cherry tunnel along both banks
const CT0 = boatX(39.0) - 6, CT1 = boatX(41.4) + 10;
for (let x = CT0, k = 0; x < CT1; x += 4.2, k++) for (const s of [-1, 1]) { const z = s > 0 ? RZ0 + 1.0 : RZ1 - 1.0; const G = grp(NW, x, 1.1, z);
  mb(0.6, 4.2, 0.6, 'darkwood', 0, 0, 0, G); mb(0.5, 0.5, 2.6, 'darkwood', 0, 4.0, -s * 1.3, G);
  for (let j = 0; j < 8; j++) { const sz = 1.6 + hash(k * 9 + j + s) * 1.2; mb(sz, sz * 0.7, sz, LEAFP, (hash(k * 5 + j) - 0.5) * 3.2, 4.2 + hash(k * 7 + j * 3) * 1.6, -s * (1 + hash(j * 11 + k) * 4.2), G); }
  for (let j = 0; j < 5; j++) mb(0.2, 0.26, 0.2, PAPER, (j - 2) * 0.8, 3.7 - Math.abs(j - 2) * 0.1, -s * 3.6, G); }
// silhouette field on the north bank
const SFX = boatX(42.6), SFZ = -92, SFN = 44;
const SIL = (() => { const c = document.createElement('canvas'); c.width = c.height = SFN; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff';
  const S = SFN / 24; g.save(); g.scale(S, S);
  g.beginPath(); g.ellipse(12, 5.2, 2.3, 2.6, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(9.6, 4); g.quadraticCurveTo(9, 10, 10.2, 11); g.lineTo(13.8, 11); g.quadraticCurveTo(15, 10, 14.4, 4); g.fill();
  g.beginPath(); g.moveTo(10.3, 8.4); g.lineTo(13.7, 8.4); g.lineTo(14.3, 13.4); g.lineTo(17.2, 21.5); g.lineTo(6.8, 21.5); g.lineTo(9.7, 13.4); g.closePath(); g.fill();
  g.lineWidth = 1.2; g.lineCap = 'round'; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(10.4, 9); g.lineTo(7.4, 6.4); g.lineTo(6.2, 2.4); g.stroke(); g.beginPath(); g.moveTo(13.6, 9); g.lineTo(16.6, 6.4); g.lineTo(17.6, 2.4); g.stroke();
  g.restore(); return g.getImageData(0, 0, SFN, SFN).data; })();
const SILM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.86, 0.3, 0.86), new THREE.MeshBasicMaterial({ color: 0xffffff }), SFN * SFN); NW.add(SILM);
const SIL_ON = [];
for (let i = 0; i < SFN * SFN; i++) { const gx = i % SFN, gy = Math.floor(i / SFN); const on = SIL[i * 4 + 3] > 100; SIL_ON.push(on);
  _o.position.set(SFX + (gx - SFN / 2 + 0.5), 1.15, SFZ + (gy - SFN / 2 + 0.5)); _o.rotation.set(0, 0, 0); _o.scale.set(1, on ? 1 : 0.6, 1); _o.updateMatrix(); SILM.setMatrixAt(i, _o.matrix);
  SILM.setColorAt(i, _c.set(on ? 0x2a0a14 : (hash(i) > 0.8 ? 0x1a3a2a : 0x0c1a10))); }
// floating lanterns on the water
const FL_N = 160; const FLAN = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.34, 0.3), PAPER, FL_N); NW.add(FLAN);
// fireworks
const FW_N = 420; const FWM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), new THREE.MeshBasicMaterial({ color: 0xffffff }), FW_N); FWM.frustumCulled = false; NW.add(FWM);
const FW = [[20.6, V(30, 38, -110), 0xff6aa0], [21.5, V(85, 44, -120), 0xffd060], [22.3, V(55, 40, -130), 0x6ad0ff], [23.4, V(100, 46, -115), 0xff8040], [24.3, V(20, 42, -125), 0xc070ff], [25.2, V(70, 48, -120), 0xfff0d0], [32.2, V(140, 40, -130), 0xff6aa0]];
FW.forEach((f, k) => { for (let i = 0; i < 60; i++) FWM.setColorAt(k * 60 + i, _c.set(f[2]).multiplyScalar(2.5)); });
// voxel heart (made on the roof, later falls)
const HV = []; { const P = ['..XXX...XXX..', '.XXXXX.XXXXX.', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX', 'XXXXXXXXXXXXX', '.XXXXXXXXXXX.', '..XXXXXXXXX..', '...XXXXXXX...', '....XXXXX....', '.....XXX.....', '......X......'];
  P.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') for (const z of [-1, 0, 1]) if (z === 0 || (x > 0 && x < 12 && y > 0 && y < 9)) HV.push([(x - 6) * 0.25, (5 - y) * 0.25, z * 0.25]); })); }
const HEARTM = new THREE.MeshStandardMaterial({ color: 0xff2a4a, emissive: 0xff1030, emissiveIntensity: 1.4, roughness: 0.4, map: TX.plain });
const HEART = new THREE.InstancedMesh(new THREE.BoxGeometry(0.235, 0.235, 0.235), HEARTM, HV.length); HEART.castShadow = true; const HEARTG = grp(NW); HEARTG.add(HEART);
HV.forEach((p, i) => HEART.setColorAt(i, _c.setScalar(0.8 + hash(i) * 0.3)));
const HEARTL = new THREE.PointLight(0xff4060, 0, 10, 1.4); HEARTG.add(HEARTL);
