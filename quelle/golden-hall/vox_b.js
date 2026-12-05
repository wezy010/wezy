
// ======================= WORLD =======================
// Palace: throne room z -12..2, corridor z 2..34 (x -5.5..5.5), floor y=0, on an island; sea at y = -8
// Gallery: separate dark room far away at x = -300
const fl = [], torches = [];
const PAL = new THREE.Group(); scene.add(PAL);
// floor checker (instanced blocks)
{
  const g = new THREE.BoxGeometry(B, B, B); const mA = new THREE.MeshStandardMaterial({ map: TX.marbleA, roughness: 0.25, metalness: 0.05 });
  const cells = []; for (let x = -8; x < 8; x++) for (let z = -24; z < 70; z++) { if (z > 4 && (x < -11 || x > 10)) continue; cells.push([x, z]); }
  const im = new THREE.InstancedMesh(g, mA, cells.length); im.receiveShadow = true;
  cells.forEach(([x, z], i) => { _o.position.set(x * B * 2 / 2 + B / 2 + (x) * 0, -B / 2, z * B + B / 2); _o.position.x = x * B + B / 2; _o.updateMatrix(); im.setMatrixAt(i, _o.matrix);
    const border = (x === -6 || x === 5) && z > 4; const ch = (x + z) & 1;
    _c.set(border ? 0xe8b040 : ch ? 0xffffff : 0x8f9aae); im.setColorAt(i, _c); });
  PAL.add(im);
  // larger floor beyond (throne area wider)
  vb(28, B, 15, 'marbleA', 0, -B * 2, -5, PAL, { roughness: 0.3 }, false);
}
// throne room
const TZ = -11.5; // back wall
vb(16, 12, 1, 'green', 0, 0, TZ - 0.5, PAL, { roughness: 0.7 });
vb(1, 12, 15, 'quartz', -8.5, 0, -4.5, PAL); vb(1, 12, 15, 'quartz', 8.5, 0, -4.5, PAL);
vb(18, 1, 15, 'darkwood', 0, 11, -4.5, PAL);
// green wall panels on sides
vb(0.2, 7, 12, 'green', -7.95, 1.5, -5, PAL); vb(0.2, 7, 12, 'green', 7.95, 1.5, -5, PAL);
// gold border strips
vb(16, 0.5, 0.3, 'gold', 0, 0, TZ, PAL, { metalness: 0.6, roughness: 0.35 }); vb(16, 0.5, 0.3, 'gold', 0, 9.5, TZ, PAL, { metalness: 0.6, roughness: 0.35 });
vb(2.6, 12, 1, 'quartz', -7.3, 0, 2.5, PAL); vb(2.6, 12, 1, 'quartz', 7.3, 0, 2.5, PAL); vb(17, 3, 1, 'quartz', 0, 9, 2.5, PAL);
// pillars throne room
for (const x of [-6.5, 6.5]) for (const z of [-9, -4, 1]) { vb(1, 0.5, 1, 'gold', x, 0, z, PAL, { metalness: .6, roughness: .35 }); vb(0.8, 9.5, 0.8, 'quartz', x, 0.5, z, PAL); vb(1.1, 0.5, 1.1, 'gold', x, 10, z, PAL, { metalness: .6, roughness: .35 }); }
// halo ring behind throne (voxel torus)
const HALO = new THREE.Vector3(0, 4.6, TZ + 0.2);
{
  const pts = []; const R = 3.0;
  for (let a = 0; a < 360; a += 2.2) for (let r = R - 0.5; r <= R + 0.01; r += 0.25) pts.push([Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.26, 0.5), new THREE.MeshStandardMaterial({ map: TX.gold, metalness: 0.7, roughness: 0.3 }), pts.length); im.castShadow = true;
  pts.forEach(([x, y], i) => { _o.position.set(HALO.x + Math.round(x / 0.25) * 0.25, HALO.y + Math.round(y / 0.25) * 0.25, HALO.z); _o.rotation.set(0, 0, 0); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); }); PAL.add(im);
  // inner disc: deep green mirror-ish
  const d = new THREE.Mesh(new THREE.CircleGeometry(2.55, 48), new THREE.MeshStandardMaterial({ map: TX.green, color: 0x3a6a50, roughness: 0.6, metalness: 0.1 })); d.position.copy(HALO).add(V(0, 0, -0.05)); PAL.add(d);
  // rays
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const r = vb(0.25, 0.9, 0.25, 'gold', 0, 0, 0, PAL, { metalness: .7, roughness: .3 }); r.position.set(HALO.x + Math.cos(a) * 3.6, HALO.y + Math.sin(a) * 3.6, HALO.z); r.rotation.z = a - Math.PI / 2; }
}
// throne
const THR = new THREE.Vector3(0, 0, TZ + 2.2);
{
  vb(4, 0.5, 3, 'red', THR.x, 0, THR.z, PAL); vb(3, 0.5, 2.4, 'gold', THR.x, 0.5, THR.z - 0.2, PAL, { metalness: .6, roughness: .35 });
  vb(1.6, 0.6, 1.1, 'gold', THR.x, 1.0, THR.z - 0.1, PAL, { metalness: .6, roughness: .35 }); // seat block (top y=1.6)
  vb(1.6, 0.1, 1.0, 'red', THR.x, 1.6, THR.z - 0.1, PAL);
  vb(1.8, 2.6, 0.3, 'gold', THR.x, 1.0, THR.z - 0.75, PAL, { metalness: .6, roughness: .35 }); vb(1.2, 2.0, 0.1, 'red', THR.x, 1.5, THR.z - 0.58, PAL);
  vb(0.3, 0.9, 1.1, 'gold', THR.x - 0.95, 1.6, THR.z - 0.1, PAL, { metalness: .6, roughness: .35 }); vb(0.3, 0.9, 1.1, 'gold', THR.x + 0.95, 1.6, THR.z - 0.1, PAL, { metalness: .6, roughness: .35 });
  // red carpet
  vb(2.5, 0.06, 26, 'red', 0, 0, 5, PAL, {}, false);
}
// braziers
const fires = [];
function brazier(x, y, z, p = PAL, s = 1) {
  vb(0.5 * s, 1.2 * s, 0.5 * s, 'darkwood', x, y, z, p); vb(1.0 * s, 0.4 * s, 1.0 * s, 'gold', x, y + 1.2 * s, z, p, { metalness: .6, roughness: .35 });
  const L = new THREE.PointLight(0xff8a3a, 0, 14, 1.6); L.position.set(x, y + 2.1 * s, z); p.add(L); fires.push({ x, y: y + 1.6 * s, z, s, L, p });
}
brazier(-3.6, 0, TZ + 2.5); brazier(3.6, 0, TZ + 2.5);
// fire cubes (shared instanced)
const FIRE_N = 60;
const fireM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
fires.forEach(f => { f.im = cubes(FIRE_N, 0.16 * f.s, fireM, f.p); });
function updFire(t) {
  for (const f of fires) {
    for (let i = 0; i < FIRE_N; i++) { const ph = ((t * 1.3 + hash(i)) % 1); const a = hash(i * 3) * 6.28 + t * 2;
      const r = (0.32 - ph * 0.3) * f.s * (0.4 + hash(i * 5)); _o.position.set(f.x + Math.cos(a) * r, f.y + ph * 1.1 * f.s, f.z + Math.sin(a) * r);
      _o.rotation.set(t * 3 + i, t * 2, 0); _o.scale.setScalar(Math.max(0.01, (1 - ph) * 1.2)); _o.updateMatrix(); f.im.setMatrixAt(i, _o.matrix);
      _c.setHSL(0.02 + (1 - ph) * 0.1, 1, 0.45 + (1 - ph) * 0.25); _c.multiplyScalar(2.5); f.im.setColorAt(i, _c); }
    f.im.instanceMatrix.needsUpdate = true; f.im.instanceColor.needsUpdate = true;
    f.L.intensity = 40 * (0.85 + 0.15 * Math.sin(t * 17 + f.x) * Math.sin(t * 7.3 + f.z));
  }
}
// pool in throne room floor (gold ring, water inside)
const POOL = new THREE.Vector3(0, 0, -3.2);
{
  const pts = []; for (let a = 0; a < 360; a += 3) for (const r of [2.2, 2.45]) pts.push([Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.5, 0.25), new THREE.MeshStandardMaterial({ map: TX.gold, metalness: 0.7, roughness: 0.3 }), pts.length * 2);
  let i = 0; for (const [x, z] of pts) for (const y of [0.25, -0.25]) { _o.position.set(POOL.x + Math.round(x / .25) * .25, y, POOL.z + Math.round(z / .25) * .25); _o.updateMatrix(); im.setMatrixAt(i++, _o.matrix); } PAL.add(im);
  const pm = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.1, 64), new THREE.MeshStandardMaterial({ color: 0x0a3a30, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.75 })); pm.position.set(POOL.x, 0.1, POOL.z); PAL.add(pm);
  // floor of pool deeper
  const pf = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.1, 64), new THREE.MeshStandardMaterial({ map: TX.green, roughness: 0.6 })); pf.position.set(POOL.x, -0.95, POOL.z); PAL.add(pf);
}
// ---- corridor / banquet hall (z 2..34)
const CZ0 = 2, CZ1 = 34;
vb(1, 9, CZ1 - CZ0, 'quartz', -6, 0, (CZ0 + CZ1) / 2, PAL); vb(1, 9, CZ1 - CZ0, 'quartz', 6, 0, (CZ0 + CZ1) / 2, PAL);
// windows (cut by separate segments): emulate by placing dark-blue sky glass panels; we instead leave gaps above wainscot
for (const s of [-1, 1]) for (let z = 4; z < CZ1; z += 4) { const w = vb(0.2, 3.5, 2.2, 'plain', s * 5.45, 3.0, z + 2, PAL, { color: 0xbfd8ff, emissive: 0x9cc0ff, emissiveIntensity: 0.35, roughness: 0.2 }, false); }
vb(13, 0.6, CZ1 - CZ0, 'darkwood', 0, 9, (CZ0 + CZ1) / 2, PAL);
for (let z = CZ0 + 1; z < CZ1; z += 2) vb(12, 0.5, 0.5, 'wood', 0, 8.5, z, PAL); // beams
// columns w/ gold caps along corridor
const COLS = [];
for (let z = 6; z <= 30; z += 6) for (const x of [-4.2, 4.2]) { vb(1, 0.5, 1, 'gold', x, 0, z, PAL, { metalness: .6, roughness: .35 }); vb(0.8, 7.5, 0.8, 'quartz', x, 0.5, z, PAL); vb(1.1, 0.5, 1.1, 'gold', x, 8.0, z, PAL, { metalness: .6, roughness: .35 }); COLS.push([x, z]); }
// banquet tables + seated people
const people = [];
const PCOL = [[0x3d6fb0, 0x2a3a5a, '#4a2c1a', '#e9b48f'], [0xb03d3d, 0x5a2a2a, '#1a1a1a', '#c98a62'], [0xd9c49a, 0x6a5a3a, '#b07030', '#f0c8a0'], [0x3d9070, 0x2a4a3a, '#2a1a10', '#8a5a3a'], [0x8a4ab0, 0x3a2a5a, '#e0c070', '#f2c9a8']];
for (const [tz, side] of [[10, -1], [16, 1], [22, -1], [28, 1]]) {
  const tx = side * 2.6;
  vb(1.2, 0.2, 3.5, 'wood', tx, 1.2, tz, PAL); vb(0.3, 1.2, 0.3, 'darkwood', tx, 0, tz - 1.4, PAL); vb(0.3, 1.2, 0.3, 'darkwood', tx, 0, tz + 1.4, PAL);
  // food blocks
  for (let k = 0; k < 4; k++) vb(0.3, 0.2 + hash(tz + k) * 0.2, 0.3, 'plain', tx + (hash(k + tz) - 0.5) * 0.6, 1.4, tz - 1.2 + k * 0.8, PAL, { color: [0xd9a040, 0xc04040, 0x80c040, 0xe0e0c0][k] });
  for (const bs of [-1, 1]) {
    const bx = tx + bs * 1.15; vb(0.6, 0.15, 3.4, 'darkwood', bx, 0.7, tz, PAL); vb(0.2, 0.7, 0.2, 'darkwood', bx, 0, tz - 1.4, PAL); vb(0.2, 0.7, 0.2, 'darkwood', bx, 0, tz + 1.4, PAL);
    // bench top y=0.85: sitting hip height = 0.85 + 0.1 (thigh half) -> hip y 0.95
    for (const dz of [-0.9, 0.9]) { if (hash(tz * 3 + bs + dz) < 0.25) continue; const c = PCOL[Math.floor(hash(tz + bs * 7 + dz * 3) * 5)];
      const p = person({ body: c[0], legs: c[1], hair: c[2], skin: c[3] }); p.position.set(bx, 0.13, tz + dz); p.rotation.y = bs < 0 ? Math.PI / 2 : -Math.PI / 2; p.userData.ph = hash(tz + dz + bs); people.push(p); }
  }
}
// banner arch "WE SWORE" at z=7
vb(10, 1.6, 0.4, 'blue', 0, 5.6, 7.2, PAL);
vb(10.4, 0.2, 0.5, 'gold', 0, 5.5, 7.2, PAL, { metalness: .6, roughness: .35 }); vb(10.4, 0.2, 0.5, 'gold', 0, 7.2, 7.2, PAL, { metalness: .6, roughness: .35 });
// blossom canopy + vines on pillars
const LEAF = new THREE.MeshStandardMaterial({ map: TX.leaf, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
const VINE = new THREE.MeshStandardMaterial({ map: TX.vine, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
{
  const n = 420; const im = new THREE.InstancedMesh(vgeo(B, B, B), LEAF, n); im.castShadow = true; let i = 0;
  for (let k = 0; k < n; k++) { const z = CZ0 + 1 + hash(k) * (CZ1 - CZ0 - 2); const x = (hash(k * 3) < 0.5 ? -1 : 1) * (3.2 + hash(k * 5) * 2.2); const y = 7.2 + hash(k * 7) * 1.3 - Math.max(0, Math.abs(x) - 4) * 0.4;
    _o.position.set(Math.round(x / B) * B, Math.round(y / B) * B, Math.round(z / B) * B); _o.rotation.set(0, 0, 0); _o.scale.setScalar(1); _o.updateMatrix(); im.setMatrixAt(i++, _o.matrix); }
  PAL.add(im);
  // throne room blossom clusters on pillar tops + green vines hanging
  const n2 = 300; const im2 = new THREE.InstancedMesh(vgeo(B, B, B), VINE, n2); i = 0;
  const anchors = [[-6.5, -9], [6.5, -9], [-6.5, -4], [6.5, -4], [-6.5, 1], [6.5, 1], [-4.2, 6], [4.2, 6], [-4.2, 12], [4.2, 12]];
  for (let k = 0; k < n2; k++) { const [ax, az] = anchors[k % anchors.length]; const y = 9.5 - Math.pow(hash(k * 11), 1.6) * 5; const s = hash(k * 13) < 0.5 ? -1 : 1;
    _o.position.set(ax + Math.round((hash(k * 17) - 0.5) * 2.4 / B) * B, Math.round(y / B) * B, az + s * 0.65); _o.updateMatrix(); im2.setMatrixAt(i++, _o.matrix); }
  PAL.add(im2);
}
// petals (falling, both rooms)
const PET_N = 380; const petM = new THREE.MeshStandardMaterial({ color: 0xf7b8cf, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x402030 });
const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.09), petM, PET_N); PAL.add(petals);
function updPetals(t) {
  for (let i = 0; i < PET_N; i++) { const fall = ((t * 0.12 + hash(i)) % 1); const x = (hash(i * 3) - 0.5) * 11 + Math.sin(t * 0.8 + i) * 0.4; const z = -10 + hash(i * 5) * 44;
    _o.position.set(x, 8.5 - fall * 8.5, z); _o.rotation.set(t * 2 + i, t * 1.3 + i * 2, i); _o.scale.setScalar(1); _o.updateMatrix(); petals.setMatrixAt(i, _o.matrix); }
  petals.instanceMatrix.needsUpdate = true;
}
// big end window/arch at corridor end opening to the sea (z=34): frame only
vb(13, 2, 1, 'quartz', 0, 7, CZ1, PAL); vb(3.5, 7, 1, 'quartz', -4.75, 0, CZ1, PAL); vb(3.5, 7, 1, 'quartz', 4.75, 0, CZ1, PAL);
vb(6.4, 0.4, 1.2, 'gold', 0, 6.8, CZ1, PAL, { metalness: .6, roughness: .35 });
// balcony
vb(10, 0.5, 6, 'quartz', 0, -0.5, CZ1 + 3.5, PAL); for (let x = -4.5; x <= 4.5; x += 1) vb(0.3, 1, 0.3, 'quartz', x, 0, CZ1 + 6.3, PAL);
// palace exterior shell (seen from the sea): island + walls + towers
{
  vb(70, 30, 90, 'stone', 0, -38, 10, PAL, {}, false); // island core (top at -8)
  vb(60, 4, 80, 'sand', 0, -10, 12, PAL, {}, false);
    vb(20, 7.5, 50, 'quartz', 0, -8, 10, PAL, {}, false); vb(18, 1, 46, 'quartz', 0, -0.5 - 1.5, 10, PAL, {}, false);
  for (const [x, z, h] of [[-12, 30, 22], [12, 30, 22], [-12, -10, 26], [12, -10, 26], [0, -16, 34]]) {
    vb(5, h, 5, 'quartz', x, -8, z, PAL, {}, false); vb(6, 1, 6, 'gold', x, h - 8, z, PAL, { metalness: .5 }, false);
    vb(4, 4, 4, 'blue', x, h - 7, z, PAL, {}, false); vb(2.4, 3, 2.4, 'blue', x, h - 3, z, PAL, {}, false); vb(0.6, 2, 0.6, 'gold', x, h, z, PAL, {}, false);
  }
  vb(20, 2.5, 52, 'blue', 0, 12.2, 9, PAL, {}, false); vb(15, 2, 46, 'blue', 0, 14.7, 9, PAL, {}, false); vb(1, 4, 32, 'quartz', -6.6, 8.5, 18, PAL, {}, false); vb(1, 4, 32, 'quartz', 6.6, 8.5, 18, PAL, {}, false);
}
// the queen on the throne: seat top y=1.7 -> hip y = 1.7 + 0.11 (thigh half-thickness)
const QUEEN = person({ crown: true, body: 0x2f6f9a, legs: 0x2f6f9a, robe: true, hair: '#3a2014', skin: '#efc3a0', eye: '#1fb39a', trim: 0xf0b43a });
QUEEN.position.set(THR.x, 1.7 + 0.11 - 0.82, THR.z + 0.05);
// golden bowl she holds (child of world, follows hands)
const BOWL = new THREE.Group(); scene.add(BOWL);
{
  const pts = []; for (let a = 0; a < 360; a += 12) for (const [r, y] of [[0.42, 0.2], [0.36, 0.1], [0.26, 0]]) pts.push([Math.cos(a * Math.PI / 180) * r, y, Math.sin(a * Math.PI / 180) * r]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial({ map: TX.gold, metalness: 0.7, roughness: 0.3 }), pts.length);
  pts.forEach((p, i) => { _o.position.set(...p); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); }); BOWL.add(im);
  const w = new THREE.Mesh(new THREE.CircleGeometry(0.36, 32), new THREE.MeshStandardMaterial({ color: 0x1a9a7a, emissive: 0x0a6a50, emissiveIntensity: 1.2, roughness: 0.1 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.16; BOWL.add(w);
}
// falling figure for the pool shot
const FALLER = person({ body: 0xe8e0d0, legs: 0xb03030, hair: '#2a1a10', skin: '#d9a07a' }); FALLER.visible = false;
// sailor on the ship
const SAILOR = person({ body: 0xb03030, legs: 0x3a2a1a, hair: '#2a1a10', skin: '#d9a07a' });

// ---------- palace lights ----------
const hemi = new THREE.HemisphereLight(0xcfd8ff, 0x403020, 0.5); scene.add(hemi);
const sunL = new THREE.DirectionalLight(0xffe2b0, 2.2); sunL.position.set(30, 40, 60); sunL.target.position.set(0, 0, 10); scene.add(sunL); scene.add(sunL.target);
sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); Object.assign(sunL.shadow.camera, { left: -22, right: 22, top: 30, bottom: -30, near: 1, far: 140 }); sunL.shadow.bias = -0.0004; sunL.shadow.normalBias = 0.03;
const throneL = new THREE.SpotLight(0xfff0d8, 0, 30, 0.55, 0.6, 1.2); throneL.position.set(0, 9.8, -2); throneL.target.position.set(0, 2, TZ + 1); throneL.castShadow = true; throneL.shadow.mapSize.set(1024, 1024); PAL.add(throneL); PAL.add(throneL.target);
const hallFill = new THREE.PointLight(0xfff4e0, 0, 30, 1.2); hallFill.position.set(0, 7, 18); PAL.add(hallFill);
// torches along corridor walls
for (const s of [-1, 1]) for (let z = 8; z < CZ1; z += 8) { vb(0.15, 0.6, 0.15, 'darkwood', s * 5.35, 3.6, z, PAL); const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.2), new THREE.MeshBasicMaterial({ color: 0xffc060 })); f.position.set(s * 5.35, 4.35, z); PAL.add(f); }

// ---------- GALLERY (x = -300) ----------
const GX = -300, GZ = 0;
const GAL = new THREE.Group(); scene.add(GAL);
vb(16, 1, 18, 'darkwood', GX, -1, GZ, GAL);
vb(16, 10, 1, 'dark', GX, 0, GZ - 9, GAL); vb(1, 10, 18, 'dark', GX - 8, 0, GZ, GAL); vb(1, 10, 18, 'dark', GX + 8, 0, GZ, GAL); vb(16, 1, 18, 'darkwood', GX, 10, GZ, GAL);
vb(16, 10, 1, 'dark', GX, 0, GZ + 9, GAL);
for (let z = -8; z < 9; z += 2) vb(16, 0.5, 0.5, 'darkwood', GX, 9.5, GZ + z, GAL);
// painting: frame + render-target canvas showing the palace
const PAINT_W = 3.2, PAINT_C = V(GX, 4.2, GZ - 8.45);
const RT = new THREE.WebGLRenderTarget(1024, 1024, { samples: 4, type: THREE.HalfFloatType }); RT.texture.colorSpace = THREE.LinearSRGBColorSpace;
const paintM = new THREE.MeshBasicMaterial({ map: RT.texture, toneMapped: true });
const paint = new THREE.Mesh(new THREE.PlaneGeometry(PAINT_W, PAINT_W), paintM); paint.position.copy(PAINT_C); GAL.add(paint);
for (const [w, h, x, y] of [[PAINT_W + 0.8, 0.4, 0, PAINT_W / 2 + 0.2], [PAINT_W + 0.8, 0.4, 0, -PAINT_W / 2 - 0.2], [0.4, PAINT_W, -PAINT_W / 2 - 0.2, 0], [0.4, PAINT_W, PAINT_W / 2 + 0.2, 0]])
  vb(w, h, 0.4, 'gold', PAINT_C.x + x, PAINT_C.y + y - h / 2, PAINT_C.z + 0.05, GAL, { metalness: .7, roughness: .3 });
// carpet, candles, side portraits, pots with flowers
vb(3, 0.05, 14, 'red', GX, 0, GZ - 1, GAL, {}, false);
const candles = [];
for (let k = 0; k < 14; k++) { const x = GX + (k % 2 ? 1 : -1) * (1.9 + hash(k) * 0.6), z = GZ - 7.5 + k * 0.55; const h = 0.25 + hash(k * 3) * 0.35; vb(0.12, h, 0.12, 'plain', x, 0, z, GAL, { color: 0xf0e8d0 });
  const f = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.07), new THREE.MeshBasicMaterial({ color: 0xffd080 })); f.position.set(x, h + 0.06, z); GAL.add(f); candles.push(f); }
const galL = []; for (const [x, z] of [[-6.5, -7.6], [6.5, -7.6], [-7.5, -2], [7.5, -2], [-7.5, 4], [7.5, 4]]) {
  vb(0.2, 0.5, 0.2, 'darkwood', GX + x, 3.2, GZ + z, GAL); const f = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), new THREE.MeshBasicMaterial({ color: 0xffb050 })); f.position.set(GX + x, 3.85, GZ + z); GAL.add(f);
  const L = new THREE.PointLight(0xff9a48, 9, 10, 1.6); L.position.set(GX + x * 0.92, 4.0, GZ + z + 0.3); GAL.add(L); galL.push(L); }
const candleL = new THREE.PointLight(0xffb060, 6, 8, 1.5); candleL.position.set(GX, 1.0, GZ - 5); GAL.add(candleL);
const paintL = new THREE.SpotLight(0xffe0b0, 30, 12, 0.5, 0.6, 1.5); paintL.position.set(GX, 8.5, GZ - 4); paintL.target.position.copy(PAINT_C); GAL.add(paintL); GAL.add(paintL.target);
function portrait(x, z, ry, seed) {
  const t = pix((g) => { g.fillStyle = '#2a3a2a'; g.fillRect(0, 0, 16, 16); g.fillStyle = ['#8a5a3a', '#e8c090', '#c06040'][seed % 3]; g.fillRect(5, 3, 6, 6); g.fillStyle = ['#2a1a10', '#d0a040', '#101010'][seed % 3]; g.fillRect(5, 2, 6, 2); g.fillStyle = ['#7a2a2a', '#2a4a8a', '#4a6a2a'][seed % 3]; g.fillRect(3, 9, 10, 7); g.fillStyle = '#111'; g.fillRect(6, 5, 1, 1); g.fillRect(9, 5, 1, 1); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.position.set(x, 3.6, z); m.rotation.y = ry; GAL.add(m);
  const fr = vb(2.0, 2.3, 0.15, 'gold', 0, 0, 0, GAL, { metalness: .6, roughness: .35 }); fr.position.set(x - Math.sin(ry) * 0.09, 3.6, z - Math.cos(ry) * 0.09); fr.rotation.y = ry;
}
portrait(GX - 7.45, GZ - 3, Math.PI / 2, 0); portrait(GX + 7.45, GZ - 3, -Math.PI / 2, 1); portrait(GX - 7.45, GZ + 3, Math.PI / 2, 2); portrait(GX + 7.45, GZ + 3, -Math.PI / 2, 0);
for (const [x, z] of [[-3, -7.6], [3, -7.6], [-6.5, 1], [6.5, 1]]) { vb(0.7, 0.6, 0.7, 'plain', GX + x, 0, GZ + z, GAL, { color: 0xa0603a }); const l = new THREE.Mesh(vgeo(1, 1, 1), LEAF); l.position.set(GX + x, 1.1, GZ + z); GAL.add(l); }
// cobweb pixel planes in corners
const web = pix((g) => { g.strokeStyle = 'rgba(230,230,230,.8)'; g.lineWidth = 1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(16, k * 5); g.stroke(); } g.beginPath(); g.arc(0, 0, 6, 0, 1.6); g.stroke(); g.beginPath(); g.arc(0, 0, 11, 0, 1.6); g.stroke(); });
for (const [x, y, ry] of [[-7.4, 8.8, 0], [7.4, 8.8, Math.PI]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: web, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); w.position.set(GX + x, y, GZ - 8.4); w.rotation.set(0, 0, ry ? -Math.PI / 2 : 0); GAL.add(w); }
// dust motes in gallery
const DUST_N = 120; const dust = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xffd8a0 }), DUST_N); GAL.add(dust);
function updDust(t) { for (let i = 0; i < DUST_N; i++) { _o.position.set(GX + (hash(i) - 0.5) * 10 + Math.sin(t * 0.3 + i) * 0.3, 1 + hash(i * 3) * 7 + Math.sin(t * 0.2 + i * 2) * 0.4, GZ - 8 + hash(i * 5) * 14); _o.updateMatrix(); dust.setMatrixAt(i, _o.matrix); } dust.instanceMatrix.needsUpdate = true; }
