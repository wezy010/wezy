await document.fonts.load("bold 100px Mono"); await document.fonts.load("28px Mono");
// ---------- builders ----------
const ACC4 = {
  shortcut(F) { // backwards cap + gold chain
    const capM = new THREE.MeshPhysicalMaterial({ color: 0xff3b8b, roughness: 0.55, sheen: 1, sheenColor: new THREE.Color(0xff8ab8), transparent: true }); F.mats.push(capM);
    const cap = add(new THREE.Mesh(new THREE.SphereGeometry(0.275, 40, 16, 0, Math.PI * 2, 0, 1.25), capM), 0, 0.02, 0, F.head); cap.rotation.x = -0.15;
    const brim = add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 32, 1, false, 0, Math.PI), capM), 0, 0.05, -0.2, F.head); brim.rotation.set(-0.15, Math.PI / 2, 0); brim.scale.set(1, 1, 1.0);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), capM), 0, 0.29, 0, F.head);
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xe0b040, metalness: 1, roughness: 0.2, transparent: true }); F.mats.push(gold);
    const ch = add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 40, Math.PI), gold), 0, 0.86, 0.06, F.torso); ch.rotation.set(Math.PI / 2 + 0.5, 0, Math.PI);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16), gold), 0, 0.69, 0.17, F.torso).rotation.x = Math.PI / 2 - 0.3;
    F.L.forEach(l => { const m = new THREE.MeshPhysicalMaterial({ color: 0xf4f6fa, roughness: 0.35, clearcoat: 0.5, transparent: true }); l.ank.children[0].material = m; F.mats.push(m); }); },
  patience(F) { // hard hat + tool belt + rolled sleeves (cuffs)
    const hatM = new THREE.MeshPhysicalMaterial({ color: 0xe8ebe6, roughness: 0.35, clearcoat: 0.8, transparent: true }); F.mats.push(hatM);
    const dome = add(new THREE.Mesh(new THREE.SphereGeometry(0.285, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), hatM), 0, 0.03, 0, F.head);
    const brim = add(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.02, 40), hatM), 0, 0.035, 0.03, F.head); brim.scale.z = 1.15;
    const ridge = add(new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.018, 8, 40, Math.PI), F.glow), 0, 0.03, 0, F.head); ridge.rotation.set(0, Math.PI / 2, 0);
    const beltM = new THREE.MeshPhysicalMaterial({ color: 0x3a2a1c, roughness: 0.6, sheen: 1, sheenColor: new THREE.Color(0x806040), transparent: true }); F.mats.push(beltM);
    const belt = add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 40), beltM), 0, 0.05, 0, F.torso); belt.rotation.x = Math.PI / 2; belt.scale.y = 0.66;
    for (const s of [-1, 1]) add(rbox(0.1, 0.12, 0.06, 0.015, beltM), s * 0.17, -0.02, 0.07, F.torso).rotation.y = s * 0.6;
    const ham = add(new THREE.Group(), 0.2, -0.02, -0.05, F.torso); add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), beltM), 0, -0.08, 0, ham);
    add(rbox(0.11, 0.035, 0.035, 0.008, new THREE.MeshPhysicalMaterial({ color: 0x8a8f99, metalness: 1, roughness: 0.3 })), 0, 0.03, 0, ham); },
};
const TR = [
  { name: 'SHORTCUT', color: 0xff3b8b, kw: '#ff5c9d', acc: ACC4.shortcut, rimCol: 0xff8ab8, sheen: 0x7a3050 },
  { name: 'PATIENCE', color: 0x3fe0c8, kw: '#4fe8d2', acc: ACC4.patience, cuffs: true, rimCol: 0x8ff0e0, sheen: 0x2a6a60 },
];
const ACT = TR.map(figure);
const SC = 0, PA = 1;
carpet.visible = true;
// ---------- stone blocks ----------
const BW = 0.54, BH = 0.42;
const stoneTex = [0, 1].map(a => canvasTex(256, 256, (g, w, h) => { g.fillStyle = a ? '#4a4d55' : '#9a8f80'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { const v = hash(i + a * 9) * 60 - 30; g.fillStyle = `rgba(${128 + v},${128 + v},${128 + v},.16)`; g.fillRect(hash(i * 1.3 + a) * w, hash(i * 2.1 + a) * h, 3, 3); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let i = 0; i < (a ? 3 : 14); i++) { g.beginPath(); let x = hash(i * 7 + a) * w, y = hash(i * 3 + a) * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (hash(i * 11 + k) - 0.5) * 50; y += (hash(i * 13 + k) - 0.3) * 40; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = a ? 'rgba(0,0,0,.5)' : 'rgba(40,30,20,.5)'; g.lineWidth = 8; g.strokeRect(0, 0, w, h); }));
const blockGeo = new RoundedBoxGeometry(BW, BH, BW, 2, 0.035);
function blockMat(a, i) { const c = new THREE.Color(a ? 0x9aa0ab : 0xe8d8c0).multiplyScalar(0.85 + hash(i * 3.3 + a) * 0.3);
  return new THREE.MeshPhysicalMaterial({ color: c, map: stoneTex[a], roughness: a ? 0.55 : 0.9, clearcoat: a ? 0.25 : 0, emissive: TR[a].color, emissiveIntensity: 0 }); }
const PILE = [[-2.5, -22.7], [2.6, -22.7]], TOWER = [[-1.05, -25.8], [1.25, -25.8]];
const BLOCKS = [[], []];
// shortcut: one thin crooked column
for (let i = 0; i < 16; i++) { const lean = 0.014 * i * i * 0.12; BLOCKS[SC].push({ x: TOWER[SC][0] + lean * 0.6 + (hash(i * 1.7) - 0.5) * 0.08, z: TOWER[SC][1] - lean * 0.3 + (hash(i * 2.9) - 0.5) * 0.08,
  y: BH / 2 + i * BH, ry: (hash(i * 5.1) - 0.5) * 0.4, rz: (hash(i * 6.1) - 0.5) * 0.05 + 0.006 * i, tp: 4.3 + 0.6 * i }); }
// patience: wide base, narrowing
{ const lay = [3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]; let n = 0;
  lay.forEach((w, L) => { for (let ix = 0; ix < w; ix++) for (let iz = 0; iz < w; iz++) { BLOCKS[PA].push({ x: TOWER[PA][0] + (ix - (w - 1) / 2) * (BW + 0.005), z: TOWER[PA][1] + (iz - (w - 1) / 2) * (BW + 0.005), y: BH / 2 + L * BH, ry: 0, rz: 0, L }); n++; } });
  // schedule: slow and steady, then time-lapse
  BLOCKS[PA].forEach((B, i) => { B.tp = i < 19 ? 8.3 + i * 0.83 : 24.2 + (i - 19) * 0.29; }); }
const blockMeshes = BLOCKS.map((list, a) => list.map((B, i) => { const m = new THREE.Mesh(blockGeo, blockMat(a, i)); m.castShadow = true; m.receiveShadow = true; m.visible = false; scene.add(m); return m; }));
// piles of blocks
PILE.forEach(([px, pz], a) => { for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(blockGeo, blockMat(a, i + 50)); m.castShadow = m.receiveShadow = true;
  const lx = (i % 3 - 1) * 0.56, lz = (Math.floor(i / 3) % 3 - 1) * 0.0, ly = i < 3 ? 0 : i < 6 ? 1 : 2; const r = i < 3 ? 0 : i < 6 ? 0.28 : 0.56;
  if (i >= 3 && i % 3 === 2) continue; add(m, px + lx * 0.9 - (ly ? 0.28 : 0) + (ly === 2 ? 0.28 : 0), BH / 2 + ly * BH, pz + (i < 3 ? 0 : 0) + (hash(i + a) - 0.5) * 0.06); m.rotation.y = (hash(i * 3 + a) - 0.5) * 0.3; } });
// the shortcut tower collapse: rigid tilt, then free fall with simple floor collisions (deterministic, recomputed every frame)
const TILT0 = 36.0, REL = 37.0, FDIR = new THREE.Vector3(-0.22, 0, -1).normalize();
const floorY = z => z < -32.6 ? 0.66 : z < -32.0 ? 0.44 : z < -31.4 ? 0.22 : 0;
const ALPHA = 2 * 0.36 / Math.pow((REL - TILT0) * BEAT, 2);
const pivot = new THREE.Vector3(TOWER[SC][0], 0, TOWER[SC][1]).add(FDIR.clone().multiplyScalar(BW / 2));
const tiltAxis = new THREE.Vector3(0, 1, 0).cross(FDIR).normalize();
function swayOf(a, b, t) { if (a === PA) return b > 32 && b < 37 ? Math.sin(t * 5.3) * 0.004 : 0;
  const h = clamp((b - 4.3) / 9.6); let amp = 0.006 * h + (b > 31.5 ? 0.03 * clamp((b - 31.5) / 4.5) : 0); return Math.sin(t * 4.1) * amp + Math.sin(t * 2.3) * amp * 0.6; }
function rigidPose(B, ang) { // block position/rotation after rotating the tower about the pivot
  const p = new THREE.Vector3(B.x, B.y, B.z).sub(pivot).applyAxisAngle(tiltAxis, ang).add(pivot);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, B.ry, B.rz)); q.premultiply(new THREE.Quaternion().setFromAxisAngle(tiltAxis, ang)); return [p, q]; }
const simCache = { b: -1 };
function simulate(b) { // returns per-block [pos, quat]
  const out = []; const tau = (Math.min(b, REL) - TILT0) * BEAT; const ang = b < TILT0 ? 0 : 0.5 * ALPHA * tau * tau;
  if (b <= REL) { BLOCKS[SC].forEach(B => out.push(rigidPose(B, ang))); return out; }
  const omega = ALPHA * (REL - TILT0) * BEAT, T = (b - REL) * BEAT, dt = 1 / 240;
  BLOCKS[SC].forEach((B, i) => { let [p, q] = rigidPose(B, 0.36); const r = p.clone().sub(pivot); const v = tiltAxis.clone().multiplyScalar(omega).cross(r);
    v.x += (hash(i * 9.1) - 0.5) * 1.2; v.z += (hash(i * 4.4) - 0.5) * 1.2; v.y += hash(i * 2.2) * 0.4;
    const w = new THREE.Vector3((hash(i) - 0.5) * 6, (hash(i + 1) - 0.5) * 4, (hash(i + 2) - 0.5) * 6).add(tiltAxis.clone().multiplyScalar(omega)); const dq = new THREE.Quaternion();
    let rest = false;
    for (let s = 0; s < T; s += dt) { if (rest) break; v.y -= 9.8 * dt; p.addScaledVector(v, dt);
      const fy = floorY(p.z) + BH / 2; if (p.y < fy) { p.y = fy; v.y = -v.y * 0.28; v.x *= 0.6; v.z *= 0.6; w.multiplyScalar(0.5); if (Math.abs(v.y) < 0.4 && v.length() < 0.6) rest = true; }
      if (p.z < -33.7) { p.z = -33.7; v.z = -v.z * 0.3; }
      const wl = w.length(); if (wl > 1e-4) { dq.setFromAxisAngle(w.clone().divideScalar(wl), wl * dt); q.premultiply(dq); } }
    if (rest || p.y <= floorY(p.z) + BH / 2 + 0.01) { // settle flat-ish
      const e = new THREE.Euler().setFromQuaternion(q); const k = clamp((T - 0.0) * 1.0); e.x = lerp(e.x, Math.round(e.x / (Math.PI / 2)) * Math.PI / 2, k); e.z = lerp(e.z, Math.round(e.z / (Math.PI / 2)) * Math.PI / 2, k); q.setFromEuler(e); }
    out.push([p, q]); });
  return out; }
const LAND = 37.75; // scene beat when the top hits the ground (checked visually)
function updBlocks(b, t) {
  const sim = b >= TILT0 ? simulate(b) : null;
  BLOCKS.forEach((list, a) => list.forEach((B, i) => { const m = blockMeshes[a][i], dtp = b - B.tp, fly = a === SC || B.tp < 24 ? 0.45 : 0.22;
    if (dtp < -fly) { m.visible = false; return; } m.visible = true;
    if (dtp < 0) { const u = 1 + dtp / fly, e = ease(u); const p0 = V(PILE[a][0], 1.2, PILE[a][1]), p1 = V(B.x, B.y, B.z); const top = Math.max(p0.y, p1.y) + 1.2;
      const pm = p0.clone().lerp(p1, e); pm.y = lerp(lerp(p0.y, top, e), lerp(top, p1.y, e), e); m.position.copy(pm); m.rotation.set(0, B.ry + (1 - e) * 2.5, B.rz + (1 - e) * 0.8);
      m.material.emissiveIntensity = 1.4; return; }
    m.material.emissiveIntensity = 1.4 * Math.exp(-dtp * 3.5) + (a === PA && b > 41 ? 0.05 + 0.12 * clamp((b - 41) / 4) : 0);
    if (a === SC && sim) { const [p, q] = sim[i]; m.position.copy(p); m.quaternion.copy(q); return; }
    const sw = swayOf(a, b, t), hgt = B.y; const tw = TOWER[a];
    m.position.set(B.x + sw * hgt * 1.0, B.y - Math.abs(sw) * hgt * 0.02, B.z); m.rotation.set(0, B.ry, B.rz - sw); }));
}
// ---------- standing crowd ----------
const crowdSuit = rimify(new THREE.MeshPhysicalMaterial({ color: 0x14161c, roughness: 0.65, sheen: 1, sheenColor: new THREE.Color(0x4a5a80) }), 0x9fb2d6, 0.22);
const crowdSkin = rimify(new THREE.MeshPhysicalMaterial({ color: 0xc8c2b6, roughness: 0.45, clearcoat: 0.3 }), 0xffffff, 0.05, 2.5);
const cProf = [[0.15, -0.05], [0.18, 0.1], [0.17, 0.32], [0.2, 0.48], [0.215, 0.56], [0.17, 0.61], [0.06, 0.64], [0, 0.645]].map(([r, y]) => new THREE.Vector2(r, y));
const cBodyG = new THREE.LatheGeometry(cProf, 24); const cHeadG = new THREE.SphereGeometry(0.19, 28, 20); const cArmG = new THREE.CapsuleGeometry(0.045, 0.42, 4, 10); cArmG.translate(0, -0.25, 0);
const cLegG = new THREE.CapsuleGeometry(0.06, 0.62, 4, 10); cLegG.translate(0, -0.38, 0); const cShoeG = new RoundedBoxGeometry(0.1, 0.07, 0.22, 2, 0.03);
const cHandG = new THREE.SphereGeometry(0.05, 12, 10); const cVG = (() => { const v = new THREE.Shape(); v.moveTo(-0.07, 0); v.lineTo(0.07, 0); v.lineTo(0, -0.3); return new THREE.ShapeGeometry(v); })();
const cGlow = [0, 1].map(a => new THREE.MeshStandardMaterial({ color: 0, emissive: TR[a].color, emissiveIntensity: 1.2 }));
const shoeM2 = new THREE.MeshPhysicalMaterial({ color: 0x060608, roughness: 0.3, clearcoat: 0.5 });
const crowd = [];
for (const sx of [-1, 1]) for (let r = 0; r < 2; r++) for (let j = 0; j < 7; j++) { const id = (sx + 1) * 50 + r * 10 + j;
  const x = sx * (3.25 + r * 0.7 + (hash(id) - 0.5) * 0.15), z = -21.0 - j * 0.95 - r * 0.45 + (hash(id * 2) - 0.5) * 0.2;
  const g = add(new THREE.Group(), x, 0.82, z); const yaw0 = sx > 0 ? -Math.PI / 2 + 0.35 : Math.PI / 2 - 0.35; g.rotation.y = yaw0;
  const sc = 0.92 + hash(id * 7) * 0.16; g.scale.setScalar(sc);
  for (const s of [-1, 1]) { add(new THREE.Mesh(cLegG, crowdSuit), s * 0.08, 0.02, 0, g); add(new THREE.Mesh(cShoeG, shoeM2), s * 0.08, -0.79, 0.05, g); }
  const body = add(new THREE.Mesh(cBodyG, crowdSuit), 0, 0, 0, g); body.scale.z = 0.66;
  const team = hash(id * 1.9) < 0.5 ? SC : PA;
  const v = add(new THREE.Mesh(cVG, cGlow[team]), 0, 0.62, 0.118, g); v.rotation.x = -0.1;
  const head = add(new THREE.Group(), 0, 0.84, 0, g); add(new THREE.Mesh(cHeadG, crowdSkin), 0, 0, 0, head);
  const arms = [-1, 1].map(s => { const sh = add(new THREE.Group(), s * 0.2, 0.55, 0, g); add(new THREE.Mesh(cArmG, crowdSuit), 0, 0, 0, sh); add(new THREE.Mesh(cHandG, crowdSkin), 0, -0.52, 0, sh); return sh; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  crowd.push({ g, head, arms, team, seed: hash(id * 5.3) * 10, x, z, yaw0, sx, sc }); }
function updCrowd(b, t) {
  for (const c of crowd) {
    // what are they looking at?
    let tx, ty, tz; const scTop = clamp((b - 4.3) / 9.6) * 6.7;
    if (b < 4) { tx = 0; ty = 1.8; tz = -24.5; }
    else if (b < 20) { const s = b < 12 ? (Math.sin(b * 1.3 + c.seed) > 0 ? SC : PA) : SC; tx = TOWER[s][0]; tz = TOWER[s][1]; ty = s === SC ? Math.max(1.5, scTop) : 1.0; }
    else if (b < 32) { tx = TOWER[PA][0]; tz = TOWER[PA][1]; ty = 1.5 + clamp((b - 24) / 8) * 5; }
    else if (b < 38.5) { tx = TOWER[SC][0]; tz = TOWER[SC][1] - 2; ty = 5; }
    else { tx = TOWER[PA][0]; tz = TOWER[PA][1]; ty = 5.5; }
    const yawW = Math.atan2(tx - c.x, tz - c.z); let rel = yawW - c.yaw0; while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI;
    const dist = Math.hypot(tx - c.x, tz - c.z); c.head.rotation.y = clamp(rel, -1.2, 1.2); c.head.rotation.x = -clamp(Math.atan2(ty - 1.65, dist), -0.2, 0.75);
    // reactions
    let ex = 0; if (b > 12 && b < 20) ex = c.team === SC ? 0.9 : 0.25; if (b > 4 && b < 12) ex = 0.3 * (c.team === SC ? 1 : 0.4);
    if (b > 44) ex = clamp((b - 44) / 1.5) * (c.team === PA ? 1 : 0.7);
    const fear = b > 35.5 && b < 41 ? clamp((b - 35.5) / 0.5) * clamp((41 - b) / 1.2) : 0;
    c.g.position.y = 0.82 * c.sc + Math.abs(Math.sin(t * 7 + c.seed)) * 0.05 * ex;
    c.arms.forEach((sh, i) => { const up = ex * (0.75 + 0.25 * Math.sin(t * 9 + c.seed + i * 2));
      sh.rotation.x = lerp(lerp(0.1, -2.7 - 0.2 * Math.sin(t * 8 + c.seed + i), up), -2.2, fear); sh.rotation.z = (i ? 1 : -1) * lerp(lerp(0.08, 0.35, up), -0.5, fear); });
    c.g.rotation.y = c.yaw0 + fear * 0.15 * c.sx; c.g.position.x = c.x + fear * 0.15 * Math.sign(c.x);
  } }
// ---------- banners (both builders' colours) ----------
const banTex = [0, 1].map(a => canvasTex(128, 512, (g, w, h) => { const bg = a ? '#06201d' : '#2a0718'; g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = a ? '#3fe0c8' : '#ff5c9d'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 60);
  g.beginPath(); g.moveTo(0, h - 50); g.lineTo(w / 2, h); g.lineTo(w, h - 50); g.fillStyle = bg; g.fill(); g.lineWidth = 5;
  if (a) { for (let k = 0; k < 4; k++) g.strokeRect(w / 2 - 34 + (k % 2) * 34 - 17 * (k > 1), 330 - Math.floor(k / 2) * 30 - 40, 34, 28); g.strokeRect(30, 330, 68, 30); }
  else { g.beginPath(); g.moveTo(w / 2, 150); g.lineTo(w / 2 - 30, 260); g.lineTo(w / 2 + 6, 250); g.lineTo(w / 2 - 14, 380); g.lineTo(w / 2 + 34, 220); g.lineTo(w / 2 - 2, 230); g.closePath(); g.stroke(); } }));
const banners = [];
for (const sx of [-1, 1]) for (let z = -5; z >= -30; z -= 5) { const a = sx > 0 ? PA : SC;
  const geo = new THREE.PlaneGeometry(0.9, 3.4, 4, 16); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: banTex[a], roughness: 0.85, side: THREE.DoubleSide, emissive: a ? 0x041a16 : 0x1a0410, emissiveIntensity: 1 }));
  m.rotation.y = -sx * Math.PI / 2; add(m, sx * 4.78, 7.4, z); m.userData.base = geo.attributes.position.array.slice(); m.userData.seed = z * 0.7 + sx; banners.push(m);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), S(0xd4af37, { metalness: 1, roughness: 0.25 })), sx * 4.76, 9.12, z).rotation.x = Math.PI / 2; }
function updBanners(t, wind) { for (const m of banners) { const p = m.geometry.attributes.position, bs = m.userData.base;
  for (let i = 0; i < p.count; i++) { const y = bs[i * 3 + 1], u = (1.7 - y) / 3.4; const sp = 1 + 5 * wind;
    p.setZ(i, (Math.sin(t * 1.1 * sp + u * 3 + m.userData.seed) * (0.06 + 0.35 * wind) + wind * 0.6) * u + Math.sin(bs[i * 3] * 6 + t * 2 * sp) * (0.01 + 0.05 * wind) * u); }
  p.needsUpdate = true; } }
// ---------- dust (collapse) ----------
const dustTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(200,190,175,.55)'); gr.addColorStop(.5, 'rgba(160,150,140,.22)'); gr.addColorStop(1, 'rgba(120,110,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const DN = 90, dustSpr = [];
for (let i = 0; i < DN; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0, color: 0xb0a898 })); scene.add(s); dustSpr.push(s); }
function updDust(b) { const d = (b - LAND + 0.25) * BEAT;
  dustSpr.forEach((s, i) => { if (d < 0 || d > 7) { s.material.opacity = 0; return; }
    const ang = hash(i * 3.1) * Math.PI * 2, sp = 0.6 + hash(i * 1.7) * 2.2, r = sp * (1 - Math.exp(-d * 1.4)) * 1.6;
    const cx = TOWER[SC][0] + FDIR.x * (1 + hash(i * 5) * 5.5), cz = TOWER[SC][1] + FDIR.z * (1 + hash(i * 5) * 5.5);
    s.position.set(cx + Math.cos(ang) * r, 0.25 + d * (0.15 + hash(i * 7) * 0.25), cz + Math.sin(ang) * r);
    const sc = 0.8 + d * (0.5 + hash(i) * 0.6); s.scale.set(sc, sc, 1); s.material.opacity = clamp(d * 6) * clamp(1 - d / 7) * 0.5; s.material.rotation = hash(i) * 6 + d * 0.2; }); }
// wind streaks during the storm
const WN = 260, wg = new THREE.BufferGeometry(), wp = new Float32Array(WN * 3); wg.setAttribute('position', new THREE.BufferAttribute(wp, 3));
const windPts = new THREE.Points(wg, new THREE.PointsMaterial({ color: 0xc8d4ee, size: 0.035, transparent: true, opacity: 0, depthWrite: false })); windPts.frustumCulled = false; scene.add(windPts);
function updWind(b, t, wind) { windPts.material.opacity = wind * 0.7; if (wind <= 0) return;
  for (let i = 0; i < WN; i++) { const ph = (t * (3 + hash(i) * 4) + hash(i * 3) * 20) % 20; wp[i * 3] = -10 + ph; wp[i * 3 + 1] = 0.3 + hash(i * 5) * 7 + Math.sin(t * 3 + i) * 0.2; wp[i * 3 + 2] = -20 - hash(i * 7) * 13; }
  wg.attributes.position.needsUpdate = true; }

const seatB = new THREE.Mesh(blockGeo, blockMat(0, 99)); seatB.castShadow = seatB.receiveShadow = true; add(seatB, -1.95, BH / 2, -22.25); seatB.rotation.y = 0.3;
