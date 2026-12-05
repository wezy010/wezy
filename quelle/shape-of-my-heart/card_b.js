
// ======================= SHAPE OF MY HEART: card room + giant card world =======================
scene.fog = new THREE.FogExp2(0x070a08, 0.0);
scene.background = new THREE.Color(0x050706);
function canvasT(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (rep) t.repeat.set(...rep); return t; }
// ---------- suits ----------
function suitPath(g, s, x, y, w, h) { // draws a filled suit symbol in box (x,y,w,h)
  g.beginPath();
  if (s === 'D') { g.moveTo(x + w / 2, y); g.lineTo(x + w * 0.92, y + h / 2); g.lineTo(x + w / 2, y + h); g.lineTo(x + w * 0.08, y + h / 2); g.closePath(); g.fill(); return; }
  if (s === 'H') { g.moveTo(x + w / 2, y + h); g.bezierCurveTo(x - w * 0.05, y + h * 0.55, x + w * 0.02, y - h * 0.05, x + w / 2, y + h * 0.28); g.bezierCurveTo(x + w * 0.98, y - h * 0.05, x + w * 1.05, y + h * 0.55, x + w / 2, y + h); g.fill(); return; }
  if (s === 'S') { g.moveTo(x + w / 2, y); g.bezierCurveTo(x + w * 1.05, y + h * 0.42, x + w * 0.98, y + h * 0.95, x + w / 2, y + h * 0.68); g.bezierCurveTo(x + w * 0.02, y + h * 0.95, x - w * 0.05, y + h * 0.42, x + w / 2, y); g.fill();
    g.beginPath(); g.moveTo(x + w / 2, y + h * 0.6); g.lineTo(x + w * 0.68, y + h); g.lineTo(x + w * 0.32, y + h); g.closePath(); g.fill(); return; }
  if (s === 'C') { const r = w * 0.22; for (const [cx, cy] of [[0.5, 0.25], [0.27, 0.56], [0.73, 0.56]]) { g.beginPath(); g.arc(x + w * cx, y + h * cy, r, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(x + w / 2, y + h * 0.4); g.lineTo(x + w * 0.66, y + h); g.lineTo(x + w * 0.34, y + h); g.closePath(); g.fill(); g.fillRect(x + w * 0.42, y + h * 0.3, w * 0.16, h * 0.5); }
}
const SUITCOL = { S: '#16161c', C: '#16161c', H: '#c8142a', D: '#c8142a' };
// card face texture (own simple designs; court cards get a blocky portrait)
function cardTex(rank, s, empty = false) {
  const t = canvasT(256, 358, (g, W_, H_) => { g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, W_, H_); g.strokeStyle = '#d8d0c0'; g.lineWidth = 6; g.strokeRect(3, 3, W_ - 6, H_ - 6);
    const c = SUITCOL[s]; g.fillStyle = c; g.font = 'bold 44px DejaVu Serif'; g.textAlign = 'center'; g.fillText(rank, 30, 50); suitPath(g, s, 14, 58, 32, 34);
    g.save(); g.translate(W_, H_); g.rotate(Math.PI); g.fillText(rank, 30, 50); suitPath(g, s, 14, 58, 32, 34); g.restore();
    if (rank === 'A') { suitPath(g, s, 58, 109, 140, 140); return; }
    // court frame
    g.strokeStyle = c; g.lineWidth = 4; g.strokeRect(56, 54, 144, 250); if (empty) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(58, 56, 140, 246); return; }
    const robe = s === 'D' || s === 'H' ? '#b0182c' : '#1c2a5a', trim = '#e0a830', hair = rank === 'Q' ? '#6a2a14' : '#2a1a10';
    g.fillStyle = robe; g.fillRect(76, 180, 104, 116); g.fillStyle = trim; g.fillRect(76, 180, 104, 10); g.fillRect(122, 190, 12, 106);
    g.fillStyle = hair; g.fillRect(92, 92, 72, 80); g.fillStyle = '#f0c8a0'; g.fillRect(100, 110, 56, 60);
    g.fillStyle = '#222'; g.fillRect(110, 128, 8, 8); g.fillRect(138, 128, 8, 8); g.fillStyle = '#a04030'; g.fillRect(118, 152, 20, 5);
    if (rank === 'K') { g.fillStyle = trim; g.fillRect(92, 74, 72, 18); for (const x of [92, 116, 140, 156]) g.fillRect(x, 62, 8, 14); g.fillStyle = hair; g.fillRect(104, 168, 48, 14); }
    if (rank === 'Q') { g.fillStyle = trim; g.fillRect(100, 80, 56, 12); for (const x of [104, 124, 144]) { g.beginPath(); g.arc(x + 4, 76, 5, 0, 7); g.fill(); } }
    if (rank === 'J') { g.fillStyle = robe; g.fillRect(88, 78, 80, 18); g.fillStyle = trim; g.fillRect(150, 62, 10, 22); }
    g.fillStyle = trim; suitPath(g, s, 140, 210, 30, 30); });
  t.magFilter = THREE.LinearFilter; return t; }
const backTex = canvasT(128, 180, (g, W_, H_) => { g.fillStyle = '#7a1420'; g.fillRect(0, 0, W_, H_); g.strokeStyle = '#f0d8b0'; g.lineWidth = 4; g.strokeRect(6, 6, W_ - 12, H_ - 12);
  g.strokeStyle = 'rgba(240,216,176,.45)'; g.lineWidth = 2; for (let k = -H_; k < W_ + H_; k += 12) { g.beginPath(); g.moveTo(k, 10); g.lineTo(k + H_, H_ - 10); g.stroke(); g.beginPath(); g.moveTo(k + H_, 10); g.lineTo(k, H_ - 10); g.stroke(); } });
const edgeM = new THREE.MeshStandardMaterial({ color: 0xece6d8, roughness: 0.6 }); const backM = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.55 });
// a card: lying flat (face up, top toward -z) of size w x l, thickness th
function card(rank, s, w, l, th, faceTex) { const fm = new THREE.MeshStandardMaterial({ map: faceTex || cardTex(rank, s), roughness: 0.75, metalness: 0.0 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, th, l), [edgeM, edgeM, fm, backM, edgeM, edgeM]); m.castShadow = true; m.receiveShadow = true; m.userData.face = fm; return m; }
// voxel suit sculpture (upright, in XY plane), returns group
function sculpture(s, height, depthCells, m) {
  const N = 30; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#fff'; suitPath(g, s, 1, 1, N - 2, N - 2);
  const d = g.getImageData(0, 0, N, N).data; const pts = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 120) pts.push([x, y]);
  const vs = height / N; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(vs * 0.96, vs * 0.96, vs * 0.96), m, pts.length * depthCells); im.castShadow = true; im.receiveShadow = true;
  let i = 0; for (const [x, y] of pts) for (let z = 0; z < depthCells; z++) { _o.position.set((x - N / 2 + 0.5) * vs, (N - 1 - y) * vs + vs / 2, (z - depthCells / 2 + 0.5) * vs); _o.rotation.set(0, 0, 0); _o.scale.setScalar(1); _o.updateMatrix(); im.setMatrixAt(i++, _o.matrix); }
  const G = new THREE.Group(); G.add(im); scene.add(G); return G; }

// ======================= REAL CARD ROOM (around the origin) =======================
const feltT = canvasT(128, 128, (g) => { for (let y = 0; y < 128; y += 2) for (let x = 0; x < 128; x += 2) { const k = 0.85 + hash(x * 3 + y * 7) * 0.3; g.fillStyle = rgb(22 * k, 92 * k, 52 * k); g.fillRect(x, y, 2, 2); } }, [6, 4]);
const feltM = new THREE.MeshStandardMaterial({ map: feltT, roughness: 0.95 });
{ const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 2.0), feltM); top.position.set(0, 0.77, 0); top.receiveShadow = true; scene.add(top);
  const rim = new THREE.MeshStandardMaterial({ map: TX.darkwood, roughness: 0.4, metalness: 0.1 });
  for (const [w, d, x, z] of [[3.5, 0.18, 0, 1.08], [3.5, 0.18, 0, -1.08], [0.18, 2.2, 1.68, 0], [0.18, 2.2, -1.68, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), rim); r.position.set(x, 0.79, z); r.castShadow = true; scene.add(r); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 1.4), rim); base.position.set(0, 0.37, 0); scene.add(base);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: TX.darkwood, color: 0x8a6a50, roughness: 0.7 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  fl.material.map = TX.darkwood.clone(); fl.material.map.repeat.set(28, 28); fl.material.map.needsUpdate = true;
  // walls with dark wallpaper, frames, sconces
  const wp = canvasT(64, 64, (g) => { g.fillStyle = '#2a1416'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#3a1c1e'; for (let x = 0; x < 64; x += 16) g.fillRect(x, 0, 6, 64); g.fillStyle = 'rgba(200,150,80,.25)'; for (let y = 4; y < 64; y += 16) for (let x = 8; x < 64; x += 16) { g.beginPath(); g.arc(x + 3, y, 2, 0, 7); g.fill(); } }, [12, 4]);
  const wm = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.9 });
  for (const [w, d, x, z] of [[14, 0.2, 0, -5.5], [14, 0.2, 0, 5.5], [0.2, 11, -6, 0], [0.2, 11, 6, 0]]) { const wl = new THREE.Mesh(new THREE.BoxGeometry(w, 4.2, d), wm); wl.position.set(x, 2.1, z); wl.receiveShadow = true; scene.add(wl); }
  const ce = new THREE.Mesh(new THREE.BoxGeometry(14, 0.2, 11), new THREE.MeshStandardMaterial({ color: 0x140c0a })); ce.position.set(0, 4.2, 0); scene.add(ce);
  const frM = new THREE.MeshStandardMaterial({ color: 0xb08a40, metalness: 0.8, roughness: 0.3 });
  for (const [x, z, ry] of [[-2.4, -5.38, 0], [2.4, -5.38, 0], [-5.88, -1.5, Math.PI / 2], [5.88, 1.5, -Math.PI / 2], [0, 5.38, Math.PI]]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.06), frM); f.position.set(x, 2.3, z); f.rotation.y = ry; scene.add(f);
    const pc = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), new THREE.MeshStandardMaterial({ map: cardTex(['K', 'Q', 'J', 'A', 'K'][Math.floor(hash(x + z) * 5)], ['S', 'H', 'D', 'C'][Math.floor(hash(x * 3 + z) * 4)]), roughness: 0.6 }));
    pc.position.set(x, 2.3, z); pc.rotation.y = ry; pc.translateZ(0.04); scene.add(pc);
    const sc = new THREE.PointLight(0xffb070, 3, 3.5, 1.6); sc.position.set(x, 3.0, z); sc.translateZ(0.35); scene.add(sc);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.1), new THREE.MeshBasicMaterial({ color: 0xffd0a0 })); bulb.position.copy(sc.position); scene.add(bulb); }
  // bar shelf at the back with bottles
  const sh = new THREE.Mesh(new THREE.BoxGeometry(4, 2.2, 0.5), rim); sh.position.set(0, 1.1, 5.2); scene.add(sh);
  for (let k = 0; k < 14; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.12), new THREE.MeshStandardMaterial({ color: [0x4a8a40, 0x8a4a20, 0xc8c0a0, 0x30406a][k % 4], roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 }));
    b.position.set(-1.7 + k * 0.26, 2.38, 5.1); scene.add(b); }
}
// lamp over the table (green shade) + spot
const LAMP = new THREE.SpotLight(0xffd8a8, 6, 7, 0.8, 0.6, 1.2); LAMP.position.set(0, 2.45, 0); LAMP.target.position.set(0, 0.8, 0); LAMP.castShadow = true; LAMP.shadow.mapSize.set(2048, 2048); LAMP.shadow.bias = -0.0003; scene.add(LAMP); scene.add(LAMP.target);
{ const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.6, 0.35, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x1e5a32, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x0a2a14 })); sh.position.set(0, 2.55, 0); scene.add(sh);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.5, 0.03), new THREE.MeshStandardMaterial({ color: 0x111111 })); cb.position.set(0, 3.45, 0); scene.add(cb);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff0d0 })); bl.position.set(0, 2.45, 0); scene.add(bl); }
const roomHemi = new THREE.HemisphereLight(0x6a5a70, 0x201010, 0.35); scene.add(roomHemi);
// cards, chips and glasses on the table
const RC = {}; // real cards
RC.ace = card('A', 'S', 0.22, 0.32, 0.004); RC.ace.position.set(0.0, 0.802, 0.15); scene.add(RC.ace);
RC.queen = card('Q', 'S', 0.22, 0.32, 0.004); RC.queen.position.set(0.42, 0.802, 0.32); scene.add(RC.queen);
const TABLECARDS = [RC.ace, RC.queen];
for (const [r, s, x, z, ry] of [['K', 'H', -0.55, 0.3, 0.2], ['7', 'C', -0.3, 0.42, -0.15], ['J', 'D', 0.75, 0.05, 0.3], ['3', 'H', -0.8, -0.05, -0.4]]) {
  const c = card(r, s, 0.22, 0.32, 0.004, r === '7' || r === '3' ? cardTex('A', s) : null); c.position.set(x, 0.802, z); c.rotation.y = ry; scene.add(c); TABLECARDS.push(c); }
const CHIPS = [];
for (let k = 0; k < 7; k++) { const x = -1.2 + hash(k) * 2.4, z = -0.6 + hash(k * 3) * 0.3 + (k % 2) * 0.9; if (x > 0.2 && z > 0.1) continue; const n = 3 + Math.floor(hash(k * 7) * 8); const col = [0xc8142a, 0x1a3a8a, 0xf0f0e8, 0x16161c][k % 4];
  for (let j = 0; j < n; j++) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.018, 14), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })); ch.position.set(x, 0.81 + j * 0.019, z); ch.castShadow = true; scene.add(ch); CHIPS.push(ch); } }
for (const [x, z] of [[1.25, -0.45], [-1.3, 0.5], [0.6, -0.75]]) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.35 })); gl.position.set(x, 0.86, z); scene.add(gl);
  const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.042, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0xb06a20, roughness: 0.1, transparent: true, opacity: 0.8 })); wh.position.set(x, 0.835, z); scene.add(wh); }
// haze in the lamp light
const HAZE_N = 1; const haze = cubes(HAZE_N, 0.06, new THREE.MeshBasicMaterial({ color: 0xfff0d8, transparent: true, opacity: 0.07, depthWrite: false }));
function updHaze(t) { for (let i = 0; i < HAZE_N; i++) { const ph = (t * 0.04 + hash(i)) % 1; _o.position.set((hash(i * 3) - 0.5) * 2.4 + Math.sin(t * 0.3 + i) * 0.2, 1.0 + ph * 1.4, (hash(i * 5) - 0.5) * 1.8);
  _o.rotation.set(i, t * 0.2, 0); _o.scale.setScalar(2 + hash(i * 7) * 4); _o.updateMatrix(); haze.setMatrixAt(i, _o.matrix); } haze.instanceMatrix.needsUpdate = true; }

// ======================= GIANT CARD WORLD (G = 200,0,0) =======================
const G = V(200, 0, 0); const gp = (x, y, z) => V(G.x + x, y, G.z + z);
const gfeltT = canvasT(256, 256, (g) => { for (let y = 0; y < 256; y += 2) for (let x = 0; x < 256; x += 2) { const k = 0.8 + hash(x * 3 + y * 7 + 5) * 0.35; g.fillStyle = rgb(20 * k, 84 * k, 48 * k); g.fillRect(x, y, 2, 2); } }, [60, 60]);
{ const gf = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: gfeltT, roughness: 1 })); gf.rotation.x = -Math.PI / 2; gf.position.set(G.x, 0, G.z - 100); gf.receiveShadow = true; scene.add(gf); }
const GC = {}; // giant cards 10 x 14
function gcard(key, rank, s, x, z, ry = 0) { const c = card(rank, s, 10, 14, 0.24); c.position.copy(gp(x, 0.12, z)); c.rotation.y = ry; scene.add(c); GC[key] = c; return c; }
gcard('spade', 'A', 'S', 0, 0); gcard('club', 'A', 'C', 18, -16); gcard('dia', 'A', 'D', 2, -34); gcard('heart', 'A', 'H', -14, -50);
// scattered extra giant cards (background), some face down
for (let k = 0; k < 16; k++) { const x = (hash(k * 3) - 0.5) * 120, z = -hash(k * 5) * 130 + 10; if (Math.abs(x) < 26 && z > -100) continue; const c = card('A', 'S', 10, 14, 0.24); c.material[2] = backM; c.position.copy(gp(x, 0.12 + (k % 3) * 0.25, z)); c.rotation.y = hash(k * 7) * 6; scene.add(c); }
// big chip stacks in the giant world
for (let k = 0; k < 9; k++) { const x = (hash(k * 11) - 0.5) * 80, z = -hash(k * 13) * 110; if (Math.abs(x) < 24 && z > -96) continue; const n = 4 + Math.floor(hash(k) * 10); const col = [0xc8142a, 0x1a3a8a, 0xf0f0e8, 0x16161c][k % 4];
  for (let j = 0; j < n; j++) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.85, 28), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })); ch.position.copy(gp(x, 0.43 + j * 0.88, z)); ch.castShadow = true; ch.receiveShadow = true; scene.add(ch); } }
// sculptures
const blackGloss = new THREE.MeshStandardMaterial({ color: 0x141418, metalness: 0.7, roughness: 0.22 });
const redGloss = new THREE.MeshStandardMaterial({ color: 0xb8102a, metalness: 0.35, roughness: 0.25, emissive: 0x400008, emissiveIntensity: 1 });
const heartM = new THREE.MeshStandardMaterial({ color: 0xd0102a, metalness: 0.2, roughness: 0.3, emissive: 0xff1030, emissiveIntensity: 0.6 });
const SC = {};
SC.spade = sculpture('S', 7.8, 6, blackGloss); SC.spade.position.copy(gp(0, 0.24, -4.6));
SC.club = sculpture('C', 7.8, 6, blackGloss); SC.club.position.copy(gp(18, 0.24, -20.6));
SC.dia = sculpture('D', 7.8, 5, redGloss); SC.dia.position.copy(gp(2, 0.24, -38.6));
SC.heart = sculpture('H', 8.4, 7, heartM); SC.heart.position.copy(gp(-14, 0.24, -54.2));
const heartL = new THREE.PointLight(0xff2040, 0, 22, 1.4); heartL.position.copy(gp(-14, 5, -50)); scene.add(heartL);
// coin stacks on the diamond card
const goldM = new THREE.MeshStandardMaterial({ color: 0xf0c040, metalness: 0.9, roughness: 0.25 });
for (let k = 0; k < 7; k++) { const x = -3 + (k % 4) * 2.0 + hash(k) * 0.5, z = -31 - Math.floor(k / 4) * 1.8; const n = 2 + Math.floor(hash(k * 5) * 6);
  for (let j = 0; j < n; j++) { const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 18), goldM); cn.position.copy(gp(2 + x, 0.3 + j * 0.13, z)); cn.castShadow = true; scene.add(cn); } }
const COIN = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 18), goldM); scene.add(COIN);
// jack card (standing) and queen card (falls flat) - hinged groups
const JACKG = new THREE.Group(); JACKG.position.copy(gp(0, 0.12, -70)); scene.add(JACKG);
const jackFace = cardTex('J', 'D'), jackEmpty = cardTex('J', 'D', true);
{ const c = card('J', 'D', 10, 14, 0.24, jackFace); c.rotation.x = Math.PI / 2; c.position.set(0, 7, 0); JACKG.add(c); JACKG.userData.c = c; }
const QUEENG = new THREE.Group(); QUEENG.position.copy(gp(14, 0.12, -82)); scene.add(QUEENG);
{ const c = card('Q', 'S', 10, 14, 0.24); c.rotation.x = Math.PI / 2; c.position.set(0, 7, 0); QUEENG.add(c); } // hinge at the bottom edge
// giant world light (from above, like the table lamp)
const gsun = new THREE.DirectionalLight(0xffe0b8, 0); gsun.castShadow = true; gsun.shadow.mapSize.set(2048, 2048);
{ const c = gsun.shadow.camera; c.left = -30; c.right = 30; c.top = 30; c.bottom = -30; c.near = 1; c.far = 140; } gsun.shadow.bias = -0.0004; gsun.shadow.normalBias = 0.04; scene.add(gsun); scene.add(gsun.target);
const ghemi = new THREE.HemisphereLight(0x5a6a60, 0x0a2014, 0); scene.add(ghemi);
// dust in the giant world
const DUST_N = 200; const dust = cubes(DUST_N, 0.05, new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.5, depthWrite: false }));
function updDust(t, cp) { for (let i = 0; i < DUST_N; i++) { const x = cp.x + ((hash(i * 3) * 40 + t * 0.3 * (hash(i) - 0.5)) % 40) - 20, y = 0.5 + ((hash(i * 5) * 14 + t * 0.15) % 14), z = cp.z + ((hash(i * 7) * 40 + t * 0.2) % 40) - 20;
  _o.position.set(x, y, z); _o.rotation.set(i, t * 0.3 + i, 0); _o.scale.setScalar(0.6 + hash(i * 9)); _o.updateMatrix(); dust.setMatrixAt(i, _o.matrix); } dust.instanceMatrix.needsUpdate = true; }
// card dissolve particles (real table, at the end)
const DIS_N = 900; const dis = cubes(DIS_N, 0.012, new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.6, emissive: 0xffd0a0, emissiveIntensity: 0.4 }));
