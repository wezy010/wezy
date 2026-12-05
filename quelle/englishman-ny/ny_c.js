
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
for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1; const p = npc(10 + i); p.userData.walk = { x: side * (4.5 + hash(i * 3) * 1.5), z0: hash(i * 5), dir: hash(i * 7) < 0.5 ? 1 : -1, v: 1.2 + hash(i * 11) * 0.5, zmin: side > 0 ? -8 : -60, zmax: 22 }; AVE.push(p); }
// platform: people waiting
const PLAT = [];
for (let i = 0; i < 7; i++) { const p = npc(30 + i); const x = i % 2 ? 6.7 : 2.7; p.position.set(x, -5, -30 - i * 4 - hash(i) * 2); p.rotation.y = x > 5 ? -Math.PI / 2 : -Math.PI / 2 + 0.3; PLAT.push(p); }
// plaza: hurrying crowd + the Englishman standing still
const ENG2 = englishman(); ENG2.position.set(0, 0.15, -88); ENG2.rotation.y = 0.15;
{ const c = ENG2.userData.cane; ENG2.userData.fR.add(c); c.position.set(0, -0.36, 0.02); }
const PLAZA = [];
for (let i = 0; i < 26; i++) { let z = -73 - hash(i * 3) * 36; if (Math.abs(z + 88) < 1.6) z += 3.2; const p = npc(40 + i);
  p.userData.walk = { z, x0: hash(i * 5) * 60 - 30, dir: i % 2 ? 1 : -1, v: 1.6 + hash(i * 13) * 0.6 }; PLAZA.push(p); }

// ======================= WORDS =======================
const FONT = "'Inter Display'";
function NEw(txt, width, o) { const r = rasterWord(txt, 20, FONT); return word(txt, { font: FONT, px: 20, depth: 2, neon: true, board: true, emi: 2.4, lk: 14, vs: width / r.w, ...o }); }
NEw('COFFEE', 2.4, { col: 0xff5a3a, pos: V(-15.62, 2.6, 1.6), rot: [0, Math.PI / 2, 0], tin: 0.4, tout: 3.6, lk: 6 });
NEw('TEA', 1.25, { col: 0x6affc8, pos: V(-6.85, 2.6, 8.6), rot: [0, -Math.PI / 2, 0], tin: 4.0, lk: 5 });
NEw('TOAST', 2.0, { col: 0xffb02e, pos: V(-15.62, 2.6, 5.6), rot: [0, Math.PI / 2, 0], tin: 9.0, lk: 6 });
// banner across the avenue
pole_(-4.3, 0, 7.4, -30); pole_(4.3, 0, 7.4, -30); { const bar = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.2, 0.2), metM); bar.position.set(0, 7.4, -30); scene.add(bar); }
function pole_(x, y0, y1, z) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, y1 - y0, 0.22), metM); p.position.set(x, (y0 + y1) / 2, z); scene.add(p); }
NEw('NEW YORK', 7.0, { col: 0x3fe6ff, pos: V(0, 6.0, -29.8), tin: 16.6, lk: 30 });
NEw('WALK', 1.1, { col: 0xf4f4ff, pos: V(4.3, 3.15, -15.45), tin: 20.8, lk: 4, emi: 2.0 });
// freestanding billboard in the plaza (camera flies under it)
pole_(-7, 0, 13.6, -100.3); pole_(7, 0, 13.6, -100.3);
{ const bar = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.25, 0.25), metM); bar.position.set(0, 7.2, -100.3); scene.add(bar); }
NEw('ALIEN', 11.0, { col: 0x9dff4a, pos: V(0, 10.4, -99.9), tin: 33.0, lk: 40, emi: 2.6 });
NEw('LEGAL', 7.0, { col: 0xffd040, pos: V(-11.6, 9.0, -86.5), rot: [0, Math.PI / 2, 0], tin: 36.3, lk: 30 });
NEw('ENGLISHMAN', 12.0, { col: 0xff7ae0, pos: V(11.6, 9.0, -91.5), rot: [0, -Math.PI / 2, 0], tin: 39.6, lk: 40 });
NEw('BE YOURSELF', 15.0, { col: 0xfff0d0, pos: V(0, 37.0, -147.6), tin: 45.3, lk: 120, emi: 2.8 });

// ======================= CAMERA (one continuous flight) =======================
const KEYS = [ // [beat, position, look target]
  [0.0, V(-7.4, 2.0, 2.4), V(-15.6, 2.4, 1.6)],
  [2.6, V(-9.0, 1.85, 2.8), V(-15.6, 2.4, 1.6)],
  [4.0, V(-9.6, 1.6, 5.4), V(-7.4, 1.8, 8.6)],
  [7.0, V(-9.0, 1.55, 5.9), V(-7.4, 1.8, 8.6)],
  [8.6, V(-11.9, 1.8, 3.9), V(-14.8, 1.9, 5.6)],
  [11.0, V(-12.4, 1.7, 4.4), V(-14.8, 1.9, 5.6)],
  [12.6, V(-10.4, 1.9, 2.6), V(0, 2.0, 2.6)],
  [13.6, V(-6.4, 2.0, 2.6), V(6, 2.4, 0)],
  [15.0, V(-1.5, 3.0, -1.0), V(0, 4, -30)],
  [17.5, V(0.8, 4.4, -6.0), V(0, 6.0, -30)],
  [20.0, V(2.4, 3.0, -9.5), V(4.3, 3.1, -15.6)],
  [22.0, V(3.8, 2.8, -11.8), V(5.4, -1.5, -22)],
  [24.0, V(5.4, 2.4, -15.2), V(5.4, -3.5, -25)],
  [25.5, V(5.4, 0.5, -19.8), V(5.4, -4.2, -27)],
  [26.1, V(5.4, -1.9, -23.6), V(5.4, -4.6, -30)],
  [26.8, V(5.2, -3.3, -27.5), V(-0.7, -4.2, -46)],
  [28.4, V(4.2, -3.4, -36), V(-0.7, -4.4, -52)],
  [30.0, V(4.6, -3.3, -50), V(5.4, -1.0, -62)],
  [31.2, V(5.4, -2.9, -60.6), V(5.4, 1.2, -69)],
  [31.8, V(5.4, -0.6, -65.0), V(5.4, 2.0, -72)],
  [32.4, V(5.4, 1.9, -69.2), V(0, 1.8, -88)],
  [35.0, V(2.6, 2.2, -79.5), V(0, 4, -92)],
  [37.5, V(4.8, 2.1, -87.0), V(-11.8, 6.5, -87.5)],
  [38.6, V(0.4, 2.3, -84.4), V(0, 1.7, -88)],
  [39.8, V(-3.6, 2.2, -89.4), V(11.8, 7, -92)],
  [40.9, V(-3.3, 2.4, -90.8), V(11.8, 7, -92)],
  [42.1, V(-1.4, 3.0, -96.0), V(0, 4, -120)],
  [43.4, V(0, 3.4, -101.5), V(0, 8, -130)],
  [46.0, V(0, 14.0, -120), V(0, 35.5, -147.6)],
  [50.0, V(0, 24.0, -129), V(0, 36.8, -147.6)],
];
function herm(keys, b, get) {
  let i = 0; while (i < keys.length - 2 && b > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0]; const u = clamp((b - t0) / (t1 - t0)); const dt = t1 - t0;
  const p1 = get(k1), p2 = get(k2), p0 = get(k0), p3 = get(k3);
  const m1 = k0 === k1 ? 0 : (p2 - p0) / (k2[0] - k0[0]) * dt, m2 = k3 === k2 ? 0 : (p3 - p1) / (k3[0] - k1[0]) * dt;
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}
{ let prev = null; for (const k of KEYS) { const d = k[2].clone().sub(k[1]); let y = Math.atan2(-d.x, -d.z); if (prev !== null) { while (y - prev > Math.PI) y -= 2 * Math.PI; while (y - prev < -Math.PI) y += 2 * Math.PI; } prev = y; k.push(y, Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()); } }
function camAt(b) {
  const P = V(herm(KEYS, b, k => k[1].x), herm(KEYS, b, k => k[1].y), herm(KEYS, b, k => k[1].z));
  const yaw = herm(KEYS, b, k => k[3]), pitch = herm(KEYS, b, k => k[4]), dist = herm(KEYS, b, k => k[5]);
  const yaw2 = herm(KEYS, Math.min(END, b + 0.15), k => k[3]); const roll = clamp(-(yaw2 - yaw) / 0.15 * 0.07, -0.25, 0.25);
  return { P, yaw, pitch, roll, dist, fov: 58 };
}
// ======================= POST =======================
const rtc = new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rtc);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0002, maxblur: 0.004 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SS, H * SS), 0.45, 0.5, 0.78); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; vec3 c=texture2D(tDiffuse,vUv).rgb; c = mix(c, c*vec3(1.04,0.99,0.95), 0.6); c = (c-.5)*1.07+.5;
      c *= 1.0 - dot(d,d)*0.8; c += (h(vUv*1000.0+uT)-.5)*0.012; c *= 1.0-uFade; gl_FragColor=vec4(c,1.0); }` });
composer.addPass(grade);
