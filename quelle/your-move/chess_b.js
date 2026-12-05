
// ---------- players ----------
const ACC5 = {
  you(F) { },
  doubt(F) { const m = new THREE.MeshPhysicalMaterial({ color: 0x150f22, roughness: 0.75, sheen: 1, sheenColor: new THREE.Color(0x6a4aa8), sheenRoughness: 0.4, transparent: true }); F.mats.push(m);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.305, 48, 28, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.68), m), 0, 0.035, -0.03, F.head);
    const lip = add(new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.022, 10, 48, Math.PI * 1.1), m), 0, 0.03, 0.06, F.head); lip.rotation.set(0.25, Math.PI / 2, Math.PI / 2 - 0.0); lip.rotation.set(-0.35, 0, Math.PI * -0.05 + Math.PI * 0.95);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.31, 0.62, 32, 1, true, Math.PI * 0.78, Math.PI * 1.44), m), 0, 0.58, -0.02, F.torso); },
};
const TR = [
  { name: 'YOU', color: 0xe8eef8, kw: '#ffffff', acc: ACC5.you, rimCol: 0xc8d4ee, sheen: 0x5a6a90 },
  { name: 'DOUBT', color: 0x9b6bff, kw: '#b48cff', acc: ACC5.doubt, rimCol: 0xb48cff, rimK: 0.3, sheen: 0x5a3a90, skinCol: 0xb8b0c8 },
];
const ACT = TR.map(figure);
const YOU = 0, DBT = 1;
// ---------- board ----------
const SQ = 0.1125, BY = TABLE_Y + 0.032;
const boardTex = canvasTex(1024, 1024, (g, w, h) => { const s = w / 8;
  for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) { const light = (f + r) % 2 === 1; g.fillStyle = light ? '#9e9a93' : '#141317'; g.fillRect(r * s, f * s, s, s);
    for (let i = 0; i < 60; i++) { g.fillStyle = light ? `rgba(120,110,100,${hash(f * 31 + r * 7 + i) * 0.08})` : `rgba(200,200,220,${hash(f * 31 + r * 7 + i) * 0.03})`; g.fillRect(r * s + hash(i * 3 + f) * s, f * s + hash(i * 5 + r) * s, 3, 3); } } });
const boardFrameM = new THREE.MeshPhysicalMaterial({ color: 0x0d0d10, roughness: 0.25, metalness: 0.5, clearcoat: 1 });
const frame = add(rbox(8 * SQ + 0.07, 0.03, 8 * SQ + 0.07, 0.008, boardFrameM), 0, TABLE_Y + 0.015, 0); frame.castShadow = frame.receiveShadow = true;
const bsurf = new THREE.Mesh(new THREE.PlaneGeometry(8 * SQ, 8 * SQ), new THREE.MeshPhysicalMaterial({ map: boardTex, roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
bsurf.rotation.x = -Math.PI / 2; bsurf.rotation.z = -Math.PI / 2; bsurf.receiveShadow = true; add(bsurf, 0, BY - 0.0015, 0);
const sqPos = (f, r) => V((r - 3.5) * SQ, BY, (f - 3.5) * SQ);
// ---------- pieces ----------
const PROF = {
  P: [[0, 0], [0.034, 0], [0.034, 0.008], [0.028, 0.014], [0.016, 0.03], [0.011, 0.05], [0.02, 0.054], [0.012, 0.058], [0, 0.058]],
  R: [[0, 0], [0.037, 0], [0.037, 0.01], [0.03, 0.017], [0.022, 0.03], [0.021, 0.07], [0.029, 0.075], [0.029, 0.1], [0, 0.1]],
  B: [[0, 0], [0.036, 0], [0.036, 0.009], [0.028, 0.016], [0.015, 0.04], [0.012, 0.07], [0.021, 0.074], [0.013, 0.078], [0, 0.078]],
  N: [[0, 0], [0.037, 0], [0.037, 0.01], [0.029, 0.017], [0.02, 0.035], [0, 0.035]],
  Q: [[0, 0], [0.039, 0], [0.039, 0.01], [0.03, 0.018], [0.016, 0.05], [0.012, 0.1], [0.026, 0.108], [0.02, 0.122], [0.024, 0.128], [0, 0.128]],
  K: [[0, 0], [0.04, 0], [0.04, 0.01], [0.031, 0.018], [0.017, 0.055], [0.013, 0.11], [0.027, 0.116], [0.022, 0.13], [0, 0.132]],
};
const pieceGeo = {}; for (const k in PROF) pieceGeo[k] = new THREE.LatheGeometry(PROF[k].map(([r, y]) => new THREE.Vector2(r * 1.15, y * 1.15)), 40);
const pieceMat = [0, 1].map(s => s === 0 ? rimify(new THREE.MeshPhysicalMaterial({ color: 0xd8d4cc, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0xe8eef8, emissiveIntensity: 0 }), 0xffffff, 0.06)
  : rimify(new THREE.MeshPhysicalMaterial({ color: 0x1c1428, roughness: 0.12, metalness: 0.25, clearcoat: 1, emissive: 0x9b6bff, emissiveIntensity: 0 }), 0x9b6bff, 0.35));
function makePiece(side, type) { const g = new THREE.Group(); const mat = pieceMat[side].clone(); mat.onBeforeCompile = pieceMat[side].onBeforeCompile;
  const body = new THREE.Mesh(pieceGeo[type], mat); g.add(body);
  if (type === 'P') add(new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), mat), 0, 0.072, 0, g);
  if (type === 'B') { const h = add(new THREE.Mesh(new THREE.SphereGeometry(0.02, 24, 16), mat), 0, 0.098, 0, g); h.scale.set(0.9, 1.35, 0.9); add(new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), mat), 0, 0.128, 0, g); }
  if (type === 'R') for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; add(new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.014, 0.016), mat), Math.cos(a) * 0.025, 0.122, Math.sin(a) * 0.025, g); }
  if (type === 'Q') { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; add(new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 8), mat), Math.cos(a) * 0.026, 0.152, Math.sin(a) * 0.026, g); } add(new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 10), mat), 0, 0.157, 0, g); }
  if (type === 'K') { add(new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.04, 0.009), mat), 0, 0.172, 0, g); add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.009, 0.009), mat), 0, 0.176, 0, g); }
  if (type === 'N') { const sh = new THREE.Shape(); sh.moveTo(-0.022, 0); sh.lineTo(0.024, 0); sh.quadraticCurveTo(0.03, 0.06, 0.006, 0.095); sh.lineTo(-0.012, 0.1); sh.quadraticCurveTo(-0.045, 0.085, -0.05, 0.062);
    sh.lineTo(-0.036, 0.052); sh.quadraticCurveTo(-0.02, 0.05, -0.012, 0.04); sh.quadraticCurveTo(-0.03, 0.02, -0.022, 0); const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3 }); hg.translate(0, 0, -0.013);
    const head = add(new THREE.Mesh(hg, mat), 0, 0.035, 0, g); head.rotation.y = side === 0 ? 0 : Math.PI; }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g); return { g, mat }; }
const INIT = [
  [0, 'K', 4, 0], [0, 'Q', 3, 0], [0, 'R', 0, 0], [0, 'R', 7, 0], [0, 'B', 2, 0], [0, 'N', 5, 2], [0, 'P', 0, 1], [0, 'P', 1, 1], [0, 'P', 2, 1], [0, 'P', 5, 1], [0, 'P', 6, 1], [0, 'P', 7, 1], [0, 'P', 4, 3], [0, 'P', 3, 2],
  [1, 'K', 6, 7], [1, 'Q', 3, 7], [1, 'R', 0, 7], [1, 'R', 4, 7], [1, 'N', 2, 5], [1, 'B', 2, 4], [1, 'P', 0, 6], [1, 'P', 1, 6], [1, 'P', 2, 6], [1, 'P', 5, 6], [1, 'P', 6, 6], [1, 'P', 7, 6], [1, 'P', 3, 5], [1, 'P', 4, 4],
];
const PCS = INIT.map(([side, type, f, r], i) => ({ side, type, f0: f, r0: r, ...makePiece(side, type), id: i, path: [], cap: null }));
// moves: [scene beat, from, to]  (both sides)
const MOVES = [
  [8.6, [3, 7], [7, 3]], [10.6, [2, 4], [5, 1]], [14.4, [0, 1], [0, 2]], [16.6, [2, 5], [3, 3]], [18.6, [7, 3], [7, 1]],
  [24.0, [5, 2], [3, 3]], [25.0, [5, 1], [4, 2]], [26.0, [7, 0], [7, 1]], [27.0, [4, 4], [3, 3]], [28.0, [3, 0], [7, 4]],
  [29.0, [6, 6], [6, 5]], [30.0, [7, 4], [7, 6]], [31.0, [6, 7], [5, 7]], [36.0, [7, 6], [6, 6]],
];
{ const occ = {}; PCS.forEach(p => { occ[p.f0 + ',' + p.r0] = p; p.f = p.f0; p.r = p.r0; });
  for (const [b, fr, to] of MOVES) { const p = occ[fr.join(',')]; if (!p) { console.log('no piece at', fr); continue; } const c = occ[to.join(',')];
    if (c) { c.cap = { b: b, dir: sqPos(...to).sub(sqPos(...fr)).setY(0).normalize() }; }
    p.path.push({ b, from: fr, to }); delete occ[fr.join(',')]; occ[to.join(',')] = p; } }
const MOVE_DUR = b => b >= 24 && b < 32 ? 0.38 : b >= 35 ? 0.9 : 0.5;
const KING_FALL = 36.45, dK = PCS.find(p => p.side === 1 && p.type === 'K');
const ripples = [];
for (let i = 0; i < MOVES.length; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); ripples.push(m); }
function updPieces(b) {
  PCS.forEach(p => { let pos = sqPos(p.f0, p.r0), glow = 0, rot = new THREE.Euler(0, 0, 0);
    for (const mv of p.path) { const d = MOVE_DUR(mv.b), t0 = mv.b - d; if (b < t0) break; const a = sqPos(...mv.from), c = sqPos(...mv.to);
      if (b >= mv.b) { pos = c; glow = Math.max(glow, Math.exp(-(b - mv.b) * 3)); continue; }
      const u = (b - t0) / d, e = ease(u); pos = a.clone().lerp(c, e); pos.y += Math.sin(Math.PI * e) * (0.07 + 0.05 * a.distanceTo(c)); glow = Math.max(glow, Math.min(1, u * 4)); rot.z = 0; break; }
    p.g.position.copy(pos); p.g.rotation.copy(rot); p.g.scale.setScalar(1); p.g.visible = true;
    // captured: knocked off the table and falling onto the mirror floor
    if (p.cap && b >= p.cap.b) { const T = (b - p.cap.b) * BEAT; const v = p.cap.dir.clone().multiplyScalar(1.4 + hash(p.id) * 0.5); v.y = 1.6; const P0 = pos.clone(); P0.y += 0.02;
      const dt = 1 / 240; const q = P0.clone(), vv = v.clone(); let spin = 0, onFloor = false; let fy = BY;
      for (let s = 0; s < T; s += dt) { vv.y -= 9.8 * dt; q.addScaledVector(vv, dt); spin += dt * 12 * (onFloor ? 0.2 : 1); const rr = Math.hypot(q.x, q.z); fy = rr < 0.8 ? BY : 0;
        if (q.y < fy) { q.y = fy; vv.y = -vv.y * 0.35; vv.x *= 0.7; vv.z *= 0.7; onFloor = true; if (Math.abs(vv.y) < 0.3) vv.y = 0; } if (onFloor && vv.y === 0) { vv.x *= 1 - 4 * dt; vv.z *= 1 - 4 * dt; } }
      p.g.position.copy(q); p.g.rotation.set(onFloor ? Math.PI / 2 : spin, hash(p.id) * 6, onFloor ? 0 : spin * 0.7); if (onFloor) p.g.position.y = q.y + 0.03; glow = 0; }
    if (p === dK && b > KING_FALL) { const u = clamp((b - KING_FALL) / 0.7); const ang = Math.pow(u, 2.2) * Math.PI / 2; const bounce = u >= 1 ? Math.sin((b - KING_FALL - 0.7) * 18) * Math.exp(-(b - KING_FALL - 0.7) * 6) * 0.08 : 0;
      p.g.rotation.set(0, 0, ang - bounce); p.g.position.y += Math.sin(ang) * 0.042; p.g.position.x -= Math.sin(ang) * 0.02; }
    p.mat.emissiveIntensity = glow * (p.side ? 0.9 : 0.22); p.g.children.forEach(c => { if (c.material) c.material.emissiveIntensity = p.mat.emissiveIntensity; }); });
  MOVES.forEach(([mb, , to], i) => { const d = (b - mb) * BEAT, m = ripples[i]; if (d < 0 || d > 0.6) { m.material.opacity = 0; return; } const s = 0.03 + d * 0.25; m.scale.set(s, s, s); m.position.copy(sqPos(...to)).add(V(0, 0.002, 0));
    m.material.opacity = (1 - d / 0.6) * 0.7; m.material.color.set(PCS.find(p => p.path.some(q => q.b === mb)).side ? 0x9b6bff : 0xffffff); });
}
// ---------- chess clock ----------
const clkCan = document.createElement('canvas'); clkCan.width = 512; clkCan.height = 160; const clkG = clkCan.getContext('2d');
const clkTex = new THREE.CanvasTexture(clkCan); clkTex.colorSpace = THREE.SRGBColorSpace;
const clock = add(new THREE.Group(), 0, TABLE_Y, 0.6);
const clkBody = add(rbox(0.34, 0.11, 0.1, 0.02, new THREE.MeshPhysicalMaterial({ color: 0x101012, roughness: 0.3, clearcoat: 1 })), 0, 0.055, 0, clock); clkBody.rotation.x = -0.12; clkBody.castShadow = true;
const clkFace = add(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.075), new THREE.MeshBasicMaterial({ map: clkTex, toneMapped: false })), 0, 0.058, 0.053, clock); clkFace.rotation.x = -0.12;
const btnM = [0, 1].map(s => new THREE.MeshStandardMaterial({ color: 0x202024, emissive: TR[s].color, emissiveIntensity: 0.1, roughness: 0.4 }));
const btns = [-1, 1].map((sx, s) => add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.03, 24), btnM[s]), sx * 0.09, 0.122, -0.005, clock));
const tYou = vb => vb < 12 ? lerp(60, 47, vb / 12) : vb < 23.6 ? lerp(47, 3.4, Math.pow((vb - 12) / 11.6, 0.8)) : vb < 36 ? lerp(3.4, 2.1, (vb - 23.6) / 12.4) : 2.1;
const tDbt = vb => vb < 12 ? lerp(60, 55, vb / 12) : vb < 24 ? 55 : vb < 32 ? lerp(55, 40, (vb - 24) / 8) : vb < 36 ? lerp(40, 22, (vb - 32) / 4) : 22;
let clkLast = '';
function drawClock(vb, t) { const a = tYou(vb), d = tDbt(vb); const fm = s => `0:${String(Math.floor(s)).padStart(2, '0')}.${Math.floor((s % 1) * 10)}`;
  const key = fm(a) + fm(d); if (key === clkLast) return; clkLast = key; const g = clkG; g.fillStyle = '#07080a'; g.fillRect(0, 0, 512, 160);
  g.font = 'bold 64px Mono, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = a < 10 ? '#ff5a5a' : '#eef2ff'; g.shadowColor = g.fillStyle; g.shadowBlur = 14; g.fillText(fm(a), 128, 84);
  g.fillStyle = '#b48cff'; g.shadowColor = '#9b6bff'; g.fillText(fm(d), 384, 84); g.shadowBlur = 0; g.fillStyle = '#2a2a30'; g.fillRect(254, 20, 4, 120); clkTex.needsUpdate = true; }
function updClock(b) { const press = [0, 0];
  MOVES.forEach(([mb], i) => { const side = PCS.find(p => p.path.some(m => m.b === mb)).side; const d = b - (mb + 0.12); if (d > 0 && d < 0.35) press[side] = Math.max(press[side], Math.sin(Math.PI * d / 0.35)); });
  btns.forEach((m, s) => { m.position.y = 0.122 - 0.012 * press[s]; btnM[s].emissiveIntensity = 0.1 + 2.5 * press[s]; }); return press; }
