await document.fonts.load("bold 100px Mono"); await document.fonts.load("28px Mono");

// ---------- racers ----------
function bib(F, num, col) {
  const t = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#ecebe6'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 18, w, 18);
    g.fillStyle = '#16161c'; g.font = 'bold 118px Mono, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, w / 2, h / 2 + 6);
    g.fillStyle = 'rgba(0,0,0,.5)'; for (const x of [16, w - 16]) for (const y of [40, h - 32]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, transparent: true }); F.mats.push(m);
  const geo = new THREE.PlaneGeometry(0.2, 0.15, 8, 4); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.pow(p.getX(i) / 0.1, 2) * 0.018);
  const b = add(new THREE.Mesh(geo, m), 0, 0.42, 0.168, F.torso); b.rotation.x = -0.06;
}
const ACC3 = {
  talent(F) { const visor = add(new THREE.Mesh(new THREE.SphereGeometry(0.268, 40, 12, -0.95, 1.9, 1.25, 0.36), new THREE.MeshPhysicalMaterial({ color: 0x060810, roughness: 0.18, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.2, transparent: true })), 0, 0.01, 0, F.head);
    F.mats.push(visor.material);
    const hair = add(new THREE.Mesh(new THREE.SphereGeometry(0.273, 40, 16, 0, Math.PI * 2, 0, 1.0), new THREE.MeshPhysicalMaterial({ color: 0x0f1220, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.4, transparent: true })), 0, 0.012, -0.01, F.head);
    hair.rotation.x = -0.35; F.mats.push(hair.material);
    const quiff = add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 12), hair.material), 0, 0.2, 0.08, F.head); quiff.scale.set(1.3, 0.55, 1.2); quiff.rotation.x = -0.4;
    bib(F, '01', '#4c8dff');
    const soleM = new THREE.MeshStandardMaterial({ color: 0, emissive: 0x4c8dff, emissiveIntensity: 0.5, transparent: true }); F.mats.push(soleM);
    F.L.forEach(l => { const m = new THREE.MeshPhysicalMaterial({ color: 0xf4f6fa, roughness: 0.35, clearcoat: 0.5, transparent: true }); l.ank.children[0].material = m; F.mats.push(m);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.018, 0.3), soleM), 0, -0.065, 0.06, l.ank); }); },
  discipline(F) { const hb = new THREE.MeshStandardMaterial({ color: 0x2a1a04, emissive: 0xffb020, emissiveIntensity: 0.5, roughness: 0.6, transparent: true }); F.mats.push(hb);
    const b = add(new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.03, 10, 48), hb), 0, 0.08, 0, F.head); b.rotation.x = Math.PI / 2 - 0.1;
    for (const s of [-1, 1]) { const tl = add(rbox(0.05, 0.28, 0.012, 0.005, hb), s * 0.05, -0.03, -0.27, F.head); tl.rotation.set(0.6, 0, s * 0.3); }
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.25, transparent: true }); F.mats.push(gold);
    const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.016, 8, 24), gold), 0, 0.06, 0, F.A[0].hand); w.rotation.x = Math.PI / 2;
    const face = add(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 20), E(0xfff0c0, 0.8)), 0, 0.06, 0.07, F.A[0].hand); face.rotation.x = Math.PI / 2;
    bib(F, '07', '#ffb020'); },
};
const TR = [
  { name: 'TALENT', color: 0x4c8dff, kw: '#5b9bff', acc: ACC3.talent, rimCol: 0x8fb8ff, sheen: 0x3a5a9a },
  { name: 'DISCIPLINE', color: 0xffb020, kw: '#ffbe3a', acc: ACC3.discipline, cuffs: true, rimCol: 0xffc070, sheen: 0x806040 },
];
const ACT = TR.map(figure);
const TAL = 0, DIS = 1;

// ---------- race track ----------
carpet.visible = false;
const Z0 = -2.0, ZF = -29.0;
const trackTex = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#4a1418'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = hash(i) * 30; g.fillStyle = `rgba(${20 + v},${4 + v * .2},${6 + v * .2},.35)`; g.fillRect(hash(i + 1) * w, hash(i + 2) * h, 2, 2); }
  g.fillStyle = '#e9e4da'; for (const x of [4, w / 2 - 3, w - 10]) g.fillRect(x, 0, 6, h); }, [1, 6]);
const track = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 33), S(0xffffff, { map: trackTex, roughness: 0.85 })); track.rotation.x = -Math.PI / 2; track.receiveShadow = true; add(track, 0, 0.007, -14.5);
const startTex = canvasTex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ece6da'; g.fillRect(0, 0, w, 24);
  g.font = 'bold 120px Mono, monospace'; g.textAlign = 'center'; g.fillText('1', w * 0.27, 190); g.fillText('2', w * 0.73, 190); });
const startL = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshStandardMaterial({ map: startTex, transparent: true, roughness: 0.8 })); startL.rotation.x = -Math.PI / 2; add(startL, 0, 0.009, Z0 + 0.65 + 0.12);
const chkTex = canvasTex(512, 64, (g, w, h) => { for (let x = 0; x < 32; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#eee'; g.fillRect(x * 16, y * 16, 16, 16); } });
const finL = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.33), new THREE.MeshStandardMaterial({ map: chkTex, roughness: 0.7 })); finL.rotation.x = -Math.PI / 2; add(finL, 0, 0.01, ZF);
// finish posts + tape
const goldM = new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.22, clearcoat: 0.5 });
for (const s of [-1, 1]) { add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.35, 16), goldM), s * 1.6, 0.675, ZF).castShadow = true; add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), goldM), s * 1.6, 1.38, ZF);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 24), goldM), s * 1.6, 0.025, ZF); }
const tapeM = new THREE.MeshStandardMaterial({ color: 0xf3efe6, emissive: 0xffd9a0, emissiveIntensity: 0.25, roughness: 0.6, side: THREE.DoubleSide });
const tape = [-1, 1].map(s => { const piv = add(new THREE.Group(), s * 1.6, 1.15, ZF); const geo = new THREE.PlaneGeometry(1.6, 0.045, 24, 1); geo.translate(-s * 0.8, 0, 0);
  const m = add(new THREE.Mesh(geo, tapeM), 0, 0, 0, piv); m.castShadow = true; m.userData.base = geo.attributes.position.array.slice(); return { piv, m, s }; });
function updTape(b) { const d = (b - 26.0) * BEAT;
  tape.forEach(({ piv, m, s }) => { const pos = m.geometry.attributes.position, base = m.userData.base;
    for (let i = 0; i < pos.count; i++) { const x = base[i * 3], u = Math.abs(x) / 1.6; let y = base[i * 3 + 1], z = 0;
      if (d < 0) { z = 0.015 * Math.sin(u * 9 + b * 3) * u; y += -0.03 * Math.sin(u * Math.PI); }
      else { const k = 1 - Math.exp(-d * 4); const sw = Math.sin(d * 9 - u * 4) * Math.exp(-d * 2.2) * 0.35 * u; z = -u * u * 1.1 * k + sw; y += -u * u * 0.9 * k * (0.6 + 0.4 * Math.min(1, d)); }
      pos.setXYZ(i, x, y, z); }
    pos.needsUpdate = true; m.geometry.computeVertexNormals(); }); }
// scoreboard
const sbCan = document.createElement('canvas'); sbCan.width = 1024; sbCan.height = 400; const sbG = sbCan.getContext('2d');
const sbTex = new THREE.CanvasTexture(sbCan); sbTex.colorSpace = THREE.SRGBColorSpace; sbTex.anisotropy = 8;
const sb = add(new THREE.Group(), 0, 6.4, -33.4);
add(rbox(4.5, 1.95, 0.2, 0.05, S(0x0b0c10, { roughness: 0.5 })), 0, 0, -0.06, sb);
add(new THREE.Mesh(new THREE.PlaneGeometry(4.3, 1.68), new THREE.MeshBasicMaterial({ map: sbTex, toneMapped: false })), 0, 0, 0.05, sb);
for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 6, 6), goldM), s * 1.9, 4, 0, sb);
const sbLight = new THREE.PointLight(0xbcd0ff, 2.5, 7, 1.5); add(sbLight, 0, -0.4, 1.2, sb);
const fmtT = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return `${String(m).padStart(2, '0')}:${r.toFixed(2).padStart(5, '0')}`; };
let sbLast = '';
function drawBoard(b, t) {
  const tRace = (Math.min(b, 26.0) - 4.0) * BEAT, tTal = (Math.min(b, 26.22) - 4.0) * BEAT;
  const done = b >= 26.0, done2 = b >= 26.22, blink = done && Math.floor(t * 4) % 2 === 0 && b < 30;
  const lead = b < 17.6 ? TAL : DIS;
  const key = [b < 4 ? 'r' : fmtT(tRace), done, done2, blink, lead].join('|'); if (key === sbLast) return; sbLast = key;
  const g = sbG; g.fillStyle = '#05060a'; g.fillRect(0, 0, 1024, 400);
  g.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < 400; y += 6) g.fillRect(0, y, 1024, 2);
  g.font = '28px Mono, monospace'; g.fillStyle = '#7f8aa8'; g.textAlign = 'left'; g.fillText('FINAL  ·  LANE', 40, 52); g.textAlign = 'right'; g.fillText(b < 4 ? 'READY' : done ? 'FINISH' : 'LIVE', 984, 52);
  g.textAlign = 'center'; g.font = 'bold 120px Mono, monospace'; g.fillStyle = blink ? '#fff6d8' : '#ffffff'; g.shadowColor = '#9fb8ff'; g.shadowBlur = 18;
  g.fillText(b < 4 ? '00:00.00' : fmtT(tRace), 512, 175); g.shadowBlur = 0;
  const rows = [[DIS, '07', 'DISCIPLINE', done ? fmtT((26.0 - 4) * BEAT) : ''], [TAL, '01', 'TALENT', done2 ? fmtT((26.22 - 4) * BEAT) : '']];
  if (!done && lead === TAL) rows.reverse();
  rows.forEach(([a, n, name, tm], i) => { const y = 262 + i * 70; g.fillStyle = TR[a].kw; g.fillRect(40, y - 40, 10, 52);
    g.font = 'bold 44px Mono, monospace'; g.textAlign = 'left'; g.fillStyle = '#d8dbe6'; g.fillText(`${i + 1}  ${n}  ${name}`, 70, y);
    g.textAlign = 'right'; g.fillStyle = TR[a].kw; g.fillText(tm, 984, y); });
  sbTex.needsUpdate = true;
}
// banners on the columns
const banTex = [0, 1].map(a => canvasTex(128, 512, (g, w, h) => { g.fillStyle = a ? '#2a1a08' : '#0c1630'; g.fillRect(0, 0, w, h);
  g.strokeStyle = a ? '#d4a040' : '#6a9cff'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 60);
  g.beginPath(); g.moveTo(0, h - 50); g.lineTo(w / 2, h); g.lineTo(w, h - 50); g.fillStyle = a ? '#2a1a08' : '#0c1630'; g.fill();
  g.fillStyle = a ? '#ffbe3a' : '#5b9bff'; g.font = 'bold 54px Mono, monospace'; g.textAlign = 'center'; g.fillText(a ? '07' : '01', w / 2, 120);
  g.beginPath(); g.arc(w / 2, 260, 34, 0, 7); g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(w / 2, 300); g.lineTo(w / 2, 400); g.stroke(); }));
const banners = [];
for (const sx of [-1, 1]) for (let z = -5; z >= -30; z -= 5) { const a = (sx > 0) ^ ((z / 5) % 2 === 0) ? 1 : 0;
  const geo = new THREE.PlaneGeometry(0.9, 3.4, 4, 16); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: banTex[a], roughness: 0.85, side: THREE.DoubleSide, emissive: a ? 0x2a1804 : 0x060c1c, emissiveIntensity: 1 }));
  m.rotation.y = -sx * Math.PI / 2; add(m, sx * 4.78, 7.4, z); m.userData.base = geo.attributes.position.array.slice(); m.userData.seed = z * 0.7 + sx; banners.push(m);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), goldM), sx * 4.76, 9.12, z).rotation.x = Math.PI / 2; }
function updBanners(t) { for (const m of banners) { const p = m.geometry.attributes.position, bs = m.userData.base;
  for (let i = 0; i < p.count; i++) { const y = bs[i * 3 + 1], u = (1.7 - y) / 3.4; p.setZ(i, Math.sin(t * 1.1 + u * 3 + m.userData.seed) * 0.06 * u + Math.sin(bs[i * 3] * 6 + t * 2) * 0.01 * u); }
  p.needsUpdate = true; } }
// ---------- crowd ----------
const crowdSuit = rimify(new THREE.MeshPhysicalMaterial({ color: 0x14161c, roughness: 0.65, sheen: 1, sheenColor: new THREE.Color(0x4a5a80) }), 0x9fb2d6, 0.22);
const crowdSkin = rimify(new THREE.MeshPhysicalMaterial({ color: 0xc8c2b6, roughness: 0.45, clearcoat: 0.3 }), 0xffffff, 0.05, 2.5);
const cProf = [[0.15, -0.05], [0.18, 0.1], [0.17, 0.32], [0.2, 0.48], [0.215, 0.56], [0.17, 0.61], [0.06, 0.64], [0, 0.645]].map(([r, y]) => new THREE.Vector2(r, y));
const cBodyG = new THREE.LatheGeometry(cProf, 24); const cHeadG = new THREE.SphereGeometry(0.19, 28, 20); const cArmG = new THREE.CapsuleGeometry(0.045, 0.42, 4, 10); cArmG.translate(0, -0.25, 0);
const cHandG = new THREE.SphereGeometry(0.05, 12, 10); const cVG = (() => { const v = new THREE.Shape(); v.moveTo(-0.07, 0); v.lineTo(0.07, 0); v.lineTo(0, -0.3); return new THREE.ShapeGeometry(v); })();
const cGlow = [0, 1].map(a => new THREE.MeshStandardMaterial({ color: 0, emissive: TR[a].color, emissiveIntensity: 1.3 }));
const crowd = [];
pewZ.forEach((z, ri) => { for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) { const id = ri * 6 + (sx + 1) * 1.5 + j; if (hash(id * 3.7) < 0.12) continue;
  const g = add(new THREE.Group(), sx * 2.7 + (j - 1) * 0.92 + (hash(id) - 0.5) * 0.2, 0.52, z + 0.02);
  const body = add(new THREE.Mesh(cBodyG, crowdSuit), 0, 0, 0, g); body.scale.z = 0.66;
  const team = hash(id * 1.9) < 0.45 ? TAL : DIS;
  const v = add(new THREE.Mesh(cVG, cGlow[team]), 0, 0.62, 0.118, g); v.rotation.x = -0.1;
  const head = add(new THREE.Group(), 0, 0.84, 0, g); add(new THREE.Mesh(cHeadG, crowdSkin), 0, 0, 0, head);
  const arms = [-1, 1].map(s => { const sh = add(new THREE.Group(), s * 0.2, 0.55, 0, g); add(new THREE.Mesh(cArmG, crowdSuit), 0, 0, 0, sh); add(new THREE.Mesh(cHandG, crowdSkin), 0, -0.52, 0, sh); return sh; });
  crowd.push({ g, head, arms, team, seed: hash(id * 5.3) * 10, x: g.position.x, z }); } });
function updCrowd(b, t) {
  const cheerAll = clamp((b - 26.1) / 0.6);
  for (const c of crowd) {
    // look at the nearer racer
    let best = null, bd = 1e9; for (const F of ACT) { const d = Math.abs(F.root.position.z - c.z); if (d < bd) { bd = d; best = F.root.position; } }
    let tgtYaw = Math.atan2(best.x - c.x, best.z - c.z); if (b < 4) tgtYaw = Math.atan2(0 - c.x, Z0 - c.z);
    c.head.rotation.y = clamp(tgtYaw, -1.3, 1.3) * 0.85; c.head.rotation.x = -0.05;
    const near = clamp(1 - bd / 6) * (b > 4 ? 1 : 0), ex = Math.max(near, cheerAll, b > 13 && b < 17.6 && c.x < 0 && c.team === TAL ? 0.8 : 0);
    const stand = Math.max(cheerAll, b > 20 && b < 26 ? 0.6 : 0);
    c.g.position.y = 0.52 + 0.32 * stand + Math.abs(Math.sin(t * 7 + c.seed)) * 0.04 * ex;
    c.arms.forEach((sh, i) => { const up = ex * (0.75 + 0.25 * Math.sin(t * 9 + c.seed + i * 2)); sh.rotation.x = lerp(0.15, -2.7 - 0.2 * Math.sin(t * 8 + c.seed + i), up); sh.rotation.z = (i ? 1 : -1) * lerp(0.08, 0.35, up); });
  } }
// ---------- confetti ----------
const CN = 500, confG = new THREE.PlaneGeometry(0.05, 0.028);
const confM = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.4, metalness: 0.5, emissive: 0x332200, vertexColors: false });
const conf = new THREE.InstancedMesh(confG, confM, CN); conf.frustumCulled = false; scene.add(conf);
{ const cl = [0xffc040, 0xfff1c8, 0xd4a040, 0x5b9bff, 0xffffff]; const c = new THREE.Color(); for (let i = 0; i < CN; i++) conf.setColorAt(i, c.set(cl[Math.floor(hash(i * 2.3) * cl.length)])); }
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _v = new THREE.Vector3();
function updConfetti(b) { const d = (b - 26.0) * BEAT;
  for (let i = 0; i < CN; i++) { if (d < 0) { _m4.makeScale(0, 0, 0); conf.setMatrixAt(i, _m4); continue; }
    const x0 = (hash(i) - 0.5) * 7, z0 = ZF - 1 + (hash(i + 3) - 0.5) * 7, sp = 0.6 + hash(i + 5) * 0.8;
    const y = 8.5 - d * sp * 1.2 + hash(i + 9) * 2; if (y < 0.02) { _m4.makeScale(0, 0, 0); conf.setMatrixAt(i, _m4); continue; }
    _v.set(x0 + Math.sin(d * 2 + i) * 0.4, y, z0 + Math.cos(d * 1.7 + i) * 0.3); _e.set(d * 5 + i, d * 3 + i * 2, d * 4); _q.setFromEuler(_e);
    _m4.compose(_v, _q, _s); conf.setMatrixAt(i, _m4); }
  conf.instanceMatrix.needsUpdate = true; }
