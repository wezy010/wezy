
// ======================= PEOPLE =======================
const PAL = [[0x3d6fb0, 0x2a3a5a, '#4a2c1a', '#e9b48f'], [0xb03d3d, 0x2a2a2e, '#1a1a1a', '#c98a62'], [0xd9c49a, 0x4a3a2a, '#b07030', '#f0c8a0'], [0x3d9070, 0x2a3a34, '#2a1a10', '#8a5a3a'],
  [0x8a4ab0, 0x2a2a3a, '#e0c070', '#f2c9a8'], [0xe0e0e0, 0x30343c, '#6a4020', '#d9a07a'], [0xd0803a, 0x2a2420, '#1a1210', '#a06a48'], [0x50586a, 0x3a3a40, '#3a2a1a', '#e0b090'], [0xc8b040, 0x2a3040, '#101010', '#6a4630']];
function npc(i) { const c = PAL[i % PAL.length]; const p = person({ body: c[0], legs: c[1], hair: c[2], skin: c[3], eye: '#2a2a2a', trim: c[1] }); p.userData.ph = hash(i * 9.1); return p; }
// the Englishman: dark long coat, bowler hat, red scarf, cane
function englishman() {
  const P = person({ body: 0x2a2c3a, legs: 0x24242c, hair: '#7a5a40', skin: '#f2cdb0', eye: '#3a6aa0', trim: 0x2a2c3a });
  const u = P.userData; const blk = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: 0.5 });
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.04, 0.64), blk); brim.position.y = 0.54; u.head.add(brim);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.46), blk); crown.position.y = 0.69; u.head.add(crown);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.05, 0.47), new THREE.MeshStandardMaterial({ color: 0x5a1a1a })); band.position.y = 0.585; u.head.add(band);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.36), blk); top.position.y = 0.84; u.head.add(top);
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.3), new THREE.MeshStandardMaterial({ color: 0xb01e2a, roughness: 0.8 })); scarf.position.y = 0.6; u.hip.add(scarf);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.04), scarf.material); tail.position.set(0.1, 0.42, 0.15); u.hip.add(tail);
  const coat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.3), new THREE.MeshStandardMaterial({ map: TX.plain, color: 0x2a2c3a, roughness: 0.8 })); coat.position.set(0, -0.2, 0); u.hip.add(coat); u.coat = coat;
  // hat as one group to tip it
  const HAT = new THREE.Group(); u.head.add(HAT); for (const m of [brim, crown, band, top]) { u.head.remove(m); HAT.add(m); } u.hat = HAT;
  const cane = new THREE.Group(); const cm = new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.4 });
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.95, 0.04), cm); st.position.y = -0.48; cane.add(st);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.16), new THREE.MeshStandardMaterial({ color: 0xd8dce4, metalness: 0.9, roughness: 0.2 })); hd.position.set(0, 0.0, 0.05); cane.add(hd);
  u.cane = cane; return P;
}
// diner
const ENG1 = englishman(); ENG1.position.set(-7.6, 0.5 + 0.11 - 0.82, 9.35); ENG1.rotation.y = Math.PI;
{ const c = ENG1.userData.cane; scene.add(c); c.position.set(-7.05, 0.93, 9.55); c.rotation.z = -0.35; } // leaning against the table
const DINERS = [];
for (const [x, y, z, ry, i] of [[-7.6, 0.5 + 0.11 - 0.82, -1.35, 0, 1], [-7.6, 0.5 + 0.11 - 0.82, 0.55, Math.PI, 4], [-13.4, 0.84 + 0.11 - 0.82, 0.6, -Math.PI / 2, 2], [-13.4, 0.84 + 0.11 - 0.82, 2.2, -Math.PI / 2, 6],
  [-11.45, 0.62 + 0.11 - 0.82, 0.4, Math.PI / 2, 3], [-9.75, 0.62 + 0.11 - 0.82, 0.4, -Math.PI / 2, 8]]) {
  const p = npc(i); p.position.set(x, y, z); p.rotation.y = ry; DINERS.push(p); }
for (const [x, z] of [[-11.45, 0.4], [-9.75, 0.4]]) { const s = new THREE.Mesh(vgeo(0.55, 0.1, 0.55), mat('darkwood')); s.position.set(x, 0.57, z); scene.add(s);
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.57, 0.08), metM); l.position.set(x, 0.285, z); scene.add(l);
  const bk = new THREE.Mesh(vgeo(0.08, 0.6, 0.5), mat('darkwood')); bk.position.set(x + (x < -10.6 ? -0.26 : 0.26), 0.92, z); scene.add(bk); }
for (const [x, z] of [[-7.45, -0.75], [-7.75, -0.05], [-14.3, 0.6], [-14.3, 2.2], [-10.85, 0.3], [-10.35, 0.5]]) mug(x, z === -0.75 || z === -0.05 || x > -11 ? 1.04 : 1.18, z);
const BARISTA = npc(5); BARISTA.position.set(-15.3, 0, 3.4); BARISTA.rotation.y = Math.PI / 2;
// avenue walkers
const AVE = [];
for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1; const p = npc(10 + i); p.userData.walk = { x: side * (4.5 + hash(i * 3) * 1.5), z0: hash(i * 5), dir: hash(i * 7) < 0.5 ? 1 : -1, v: 1.2 + hash(i * 11) * 0.5, zmin: -60, zmax: side > 0 ? 22 : -17 }; AVE.push(p); }
// plaza: hurrying crowd + the Englishman standing still
const ENG3 = englishman(); ENG3.position.set(0, 0.15, -88); ENG3.rotation.y = 0.15;
{ const c = ENG3.userData.cane; ENG3.userData.fR.add(c); c.position.set(0, -0.36, 0.02); }
const PLAZA = [];
for (let i = 0; i < 26; i++) { let z = -73 - hash(i * 3) * 36; if (Math.abs(z + 88) < 1.6) z += 3.2; const p = npc(40 + i);
  p.userData.walk = { z, x0: hash(i * 5) * 60 - 30, dir: i % 2 ? 1 : -1, v: 1.6 + hash(i * 13) * 0.6 }; PLAZA.push(p); }
// the Englishman on the street (walks from the diner down the avenue, then crosses)
const ENG2 = englishman(); { const c = ENG2.userData.cane; ENG2.userData.fR.add(c); c.position.set(0, -0.36, 0.02); }
const EP = [[14, -5.2, 3.0], [26.8, -5.2, -13.0], [27.6, -4.4, -13.0], [30.2, -4.4, -13.0], [38.6, 5.4, -13.0]];
function engAt(t) { let i = 0; while (i < EP.length - 2 && t > EP[i + 1][0]) i++; const a = EP[i], c = EP[i + 1]; const u = clamp((t - a[0]) / (c[0] - a[0]));
  return { x: lerp(a[1], c[1], u), z: lerp(a[2], c[2], u), dx: c[1] - a[1], dz: c[2] - a[2], moving: u > 0 && u < 1 && Math.hypot(c[1] - a[1], c[2] - a[2]) > 0.01 }; }
// waitress with notepad + speech bubble with a little flag
const WAITRESS = person({ body: 0x6ab0c8, legs: 0x2a3a4a, hair: '#c06a30', skin: '#f0c8a0', eye: '#2a6a4a', trim: 0xffffff });
{ const ap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })); ap.position.set(0, 0.2, 0.15); WAITRESS.userData.hip.add(ap);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.18), new THREE.MeshStandardMaterial({ color: 0xfafafa })); pad.position.set(0, -0.42, 0.06); WAITRESS.userData.fL.add(pad); }
WAITRESS.position.set(-9.0, 0, 9.0); WAITRESS.rotation.y = 1.33;
const BUBBLE = new THREE.Group(); BUBBLE.position.set(-7.25, 2.25, 9.0); BUBBLE.rotation.y = -2.4; scene.add(BUBBLE);
{ const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.25 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.5, 0.05), wm); BUBBLE.add(b);
  for (const [x, y, w] of [[-0.2, -0.3, 0.14], [-0.28, -0.38, 0.08]]) { const tl = new THREE.Mesh(new THREE.BoxGeometry(w, w, 0.05), wm); tl.position.set(x, y, 0); BUBBLE.add(tl); }
  const fl = canvasT(60, 30, (g) => { g.fillStyle = '#1a2a6a'; g.fillRect(0, 0, 60, 30); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(60, 30); g.moveTo(60, 0); g.lineTo(0, 30); g.stroke();
    g.strokeStyle = '#c8102e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(60, 30); g.moveTo(60, 0); g.lineTo(0, 30); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(25, 0, 10, 30); g.fillRect(0, 10, 60, 10); g.fillStyle = '#c8102e'; g.fillRect(27, 0, 6, 30); g.fillRect(0, 12, 60, 6); });
  fl.magFilter = THREE.LinearFilter; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), new THREE.MeshBasicMaterial({ map: fl })); f.position.z = 0.03; BUBBLE.add(f); }
// crowd at the crosswalk
const CROSS = [];
for (let i = 0; i < 8; i++) { const fromLeft = i % 2 === 0; const p = npc(60 + i); const x0 = fromLeft ? -4.6 - hash(i) * 1.4 : 4.6 + hash(i) * 1.4; const z = -12.3 - hash(i * 7) * 1.8;
  p.userData.cr = { x0, z, dir: fromLeft ? 1 : -1, v: 1.2 + hash(i * 3) * 0.4, delay: hash(i * 5) * 0.8 }; CROSS.push(p); }

// ======================= WORDS (timed to the sung lines) =======================
const FONT = "'Inter Display'";
function pole_(x, y0, y1, z) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, y1 - y0, 0.22), metM); p.position.set(x, (y0 + y1) / 2, z); p.castShadow = true; scene.add(p); }
function NEw(txt, width, o) { const r = rasterWord(txt, 20, FONT); return word(txt, { font: FONT, px: 20, depth: 2, neon: true, board: true, emi: 2.4, lk: 10, vs: width / r.w, ...o }); }
NEw('COFFEE', 2.4, { col: 0xff5a3a, pos: V(-15.62, 2.6, 1.6), rot: [0, Math.PI / 2, 0], tin: 1.2, tout: 2.75, lk: 5 });
NEw('TEA', 1.25, { col: 0x3affb0, pos: V(-6.85, 2.6, 8.6), rot: [0, -Math.PI / 2, 0], tin: 2.9, lk: 4 });
NEw('TOAST', 2.0, { col: 0xffa020, pos: V(-15.62, 2.6, 5.6), rot: [0, Math.PI / 2, 0], tin: 6.6, lk: 5 });
NEw('ACCENT', 2.4, { col: 0xff5ad0, pos: V(-9.4, 2.55, 9.66), rot: [0, Math.PI, 0], tin: 11.9, lk: 5 });
NEw('ENGLISHMAN', 6.0, { col: 0xff3a8a, pos: V(-6.25, 4.75, 4.0), rot: [0, Math.PI / 2, 0], tin: 15.0, lk: 12 });
pole_(-4.3, 0, 7.4, -30); pole_(4.3, 0, 7.4, -30); { const bar = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.2, 0.2), metM); bar.position.set(0, 7.4, -30); scene.add(bar); }
NEw('NEW YORK', 7.0, { col: 0x20c8ff, pos: V(0, 6.0, -29.8), tin: 16.3, lk: 20 });
pole_(-6.3, 0, 4.3, -11.75); { const bar = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 0.12), metM); bar.position.set(-4.9, 4.2, -11.75); scene.add(bar); }
NEw('FIFTH AVENUE', 3.4, { col: 0xffffff, boardCol: 0x14693a, emi: 1.2, pos: V(-4.9, 3.75, -11.6), tin: 20.5, lk: 0 });
NEw('CANE', 1.2, { col: 0xffd040, pos: V(-6.42, 2.75, -11.0), rot: [0, Math.PI / 2, 0], tin: 24.7, lk: 4 });
pole_(4.5, 0, 3.4, -12.2);
NEw('WALK', 1.1, { col: 0xf4f4ff, pos: V(4.36, 2.95, -12.2), rot: [0, -Math.PI / 2, 0], tin: 30.0, lk: 3, emi: 2.2 });
pole_(8.2, 18.4, 23.6, -21.6); pole_(8.2, 18.4, 23.6, -14.4);
NEw('ENGLISHMAN', 6.4, { col: 0xff3a8a, pos: V(7.95, 22.4, -18), rot: [0, -Math.PI / 2, 0], tin: 33.8, lk: 12 });
NEw('NEW YORK', 5.0, { col: 0x20c8ff, pos: V(7.95, 20.5, -18), rot: [0, -Math.PI / 2, 0], tin: 35.1, lk: 12 });
pole_(-7, 0, 13.6, -100.3); pole_(7, 0, 13.6, -100.3); { const bar = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.25, 0.25), metM); bar.position.set(0, 7.2, -100.3); scene.add(bar); }
NEw('ALIEN', 11.0, { col: 0x9dff4a, pos: V(0, 10.4, -99.9), tin: 38.3, lk: 30, emi: 2.6 });
NEw('LEGAL ALIEN', 9.5, { col: 0xffd040, pos: V(-11.6, 9.0, -86.5), rot: [0, Math.PI / 2, 0], tin: 40.0, lk: 25 });
NEw('ENGLISHMAN', 12.0, { col: 0xff7ae0, pos: V(11.6, 9.0, -91.5), rot: [0, -Math.PI / 2, 0], tin: 43.0, lk: 30 });
NEw('NEW YORK', 15.0, { col: 0xfff0d0, pos: V(0, 37.0, -147.6), tin: 44.3, lk: 80, emi: 2.8 });

// ======================= CAMERA =======================
const KA = [ // diner (until the dive into the tea steam)
  [0.0, V(-7.6, 2.0, 2.2), V(-15.6, 2.3, 1.6)], [2.3, V(-9.0, 1.85, 2.8), V(-15.6, 2.3, 1.6)],
  [3.1, V(-9.6, 1.6, 5.4), V(-7.4, 1.8, 8.6)], [5.2, V(-9.0, 1.55, 5.9), V(-7.4, 1.8, 8.6)],
  [6.2, V(-11.9, 1.8, 3.9), V(-14.8, 1.9, 5.6)], [8.8, V(-12.4, 1.7, 4.4), V(-14.8, 1.9, 5.6)],
  [10.0, V(-9.9, 1.75, 6.3), V(-8.4, 1.95, 9.0)], [12.0, V(-9.6, 1.7, 6.7), V(-8.4, 1.95, 9.0)],
  [13.0, V(-8.0, 1.5, 7.3), V(-7.45, 1.1, 7.95)], [14.0, V(-7.52, 1.24, 7.88), V(-7.45, 1.0, 7.97)],
];
const KB = [ // out of the street steam ... to the end
  [14.0, V(-1.4, 0.5, -4.0), V(-1.4, 2.0, -14)], [15.0, V(0.8, 2.6, -2.6), V(-6.0, 3.6, 3.5)], [16.6, V(0.6, 3.6, -5.0), V(0, 6.0, -30)],
  [18.3, V(-3.8, 0.8, 1.0), V(-5.2, 1.2, -6)], [19.6, V(-4.3, 0.55, -1.2), V(-5.0, 2.6, -11.6)], [21.6, V(-4.2, 0.6, -4.2), V(-5.0, 3.2, -11.6)],
  [23.2, V(-3.4, 0.35, -6.6), V(-5.2, 0.4, -8.2)], [24.6, V(-3.6, 0.6, -11.6), V(-5.8, 1.8, -10.6)], [26.2, V(-3.0, 1.0, -15.6), V(-5.2, 1.2, -11.8)],
  [27.8, V(-6.2, 1.9, -16.6), V(3.0, 2.2, -12.6)], [29.8, V(-6.0, 2.3, -16.2), V(4.4, 2.8, -12.3)],
  [31.2, V(-0.6, 9, -14.6), V(0, 0, -13.3)], [32.6, V(0.4, 15.5, -13.5), V(0.4, 0, -13.25)],
  [34.0, V(2.0, 18.4, -16.4), V(7.9, 21.6, -18)], [35.6, V(3.0, 19.4, -17.4), V(7.9, 21.4, -18)],
  [36.9, V(1.2, 13, -48), V(0, 4, -92)], [38.0, V(2.6, 4.0, -74), V(0, 7.5, -96)], [39.0, V(2.4, 3.4, -77), V(0, 8, -98)], [40.0, V(4.8, 2.1, -87.0), V(-11.8, 6.5, -87.5)], [40.8, V(4.6, 2.1, -86.6), V(-11.8, 6.5, -87.5)],
  [41.7, V(0.4, 2.3, -84.4), V(0, 1.7, -88)], [42.8, V(-3.6, 2.2, -89.4), V(11.8, 7, -92)], [43.5, V(-3.3, 2.4, -90.6), V(11.8, 7, -92)], [44.1, V(-1.4, 3.0, -96), V(0, 6, -120)],
  [44.9, V(0, 4.0, -102), V(0, 30, -147.6)], [46.6, V(0, 15, -119), V(0, 36, -147.6)],
];
function herm(keys, b, get) {
  let i = 0; while (i < keys.length - 2 && b > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0]; const u = clamp((b - t0) / (t1 - t0)); const dt = t1 - t0;
  const p1 = get(k1), p2 = get(k2), p0 = get(k0), p3 = get(k3);
  const m1 = k0 === k1 ? 0 : (p2 - p0) / (k2[0] - k0[0]) * dt, m2 = k3 === k2 ? 0 : (p3 - p1) / (k3[0] - k1[0]) * dt;
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}
for (const KEYS of [KA, KB]) { let prev = null; for (const k of KEYS) { const d = k[2].clone().sub(k[1]); let y = Math.atan2(-d.x, -d.z); if (prev !== null) { while (y - prev > Math.PI) y -= 2 * Math.PI; while (y - prev < -Math.PI) y += 2 * Math.PI; } prev = y; k.push(y, Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()); } }
function camAt(b) { const K = b < 14.0 ? KA : KB; const e = b < 14.0 ? 14.0 : END;
  const P = V(herm(K, b, k => k[1].x), herm(K, b, k => k[1].y), herm(K, b, k => k[1].z));
  const yaw = herm(K, b, k => k[3]), pitch = herm(K, b, k => k[4]), dist = herm(K, b, k => k[5]);
  const yaw2 = herm(K, Math.min(e, b + 0.12), k => k[3]); const roll = clamp(-(yaw2 - yaw) / 0.12 * 0.06, -0.22, 0.22);
  return { P, yaw, pitch: clamp(pitch, -1.53, 1.4), roll, dist, fov: 56 }; }
// ======================= POST =======================
const rtc = new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rtc);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.00018, maxblur: 0.004 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SS, H * SS), 0.32, 0.45, 0.86); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 0 }, uWhite: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uWhite; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; vec3 c=texture2D(tDiffuse,vUv).rgb; c = (c-.5)*1.05+.5; c *= 1.0 - dot(d,d)*0.6; c += (h(vUv*1000.0+uT)-.5)*0.01;
      c = mix(c, vec3(0.97,0.97,1.0), uWhite); c *= 1.0-uFade; gl_FragColor=vec4(c,1.0); }` });
composer.addPass(grade);
