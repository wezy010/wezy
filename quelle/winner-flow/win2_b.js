
// ======================= NIGHT CITY =======================
// Main street along z (road x -3..3, sidewalks to |x|=5.2), buildings beyond. Cross street at z -9..-15.
scene.fog = new THREE.FogExp2(0x0a1424, 0.014);
scene.background = new THREE.Color(0x060a14);
const RX = 3, SW = 5.2;
// textures
function canvasT(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.anisotropy = 8; if (rep) t.repeat.set(...rep); return t; }
// facade: 8x8 cells of 2m (32px each). base + emissive variants
const FAC = [0, 1, 2, 3].map(v => {
  const wall = [[52, 50, 58], [70, 58, 52], [40, 46, 56], [62, 62, 66]][v];
  const lit = []; for (let i = 0; i < 64; i++) lit.push(hash(i * 13 + v * 101));
  const draw = (emis) => (g) => { g.fillStyle = emis ? '#000' : rgb(...wall); g.fillRect(0, 0, 256, 256);
    if (!emis) for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) { const k = 1 + (hash(x * 7 + y * 3 + v) - 0.5) * 0.18; g.fillStyle = rgb(wall[0] * k, wall[1] * k, wall[2] * k); g.fillRect(x, y, 4, 4); }
    for (let cy = 0; cy < 8; cy++) for (let cx = 0; cx < 8; cx++) { const h = lit[cy * 8 + cx]; const x = cx * 32 + 8, y = cy * 32 + 6;
      if (emis) { if (h < 0.32) { g.fillStyle = h < 0.1 ? '#9fc8ff' : h < 0.2 ? '#ffcf8a' : '#ffb070'; g.fillRect(x, y, 16, 20); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 7, y, 2, 20); } }
      else { g.fillStyle = h < 0.32 ? '#c8b088' : '#151a24'; g.fillRect(x, y, 16, 20); g.fillStyle = '#20242c'; g.fillRect(x - 1, y + 20, 18, 2); g.fillRect(x + 7, y, 2, 20); } } };
  return { map: canvasT(256, 256, draw(false)), em: canvasT(256, 256, draw(true)) };
});
const FACM = FAC.map(f => new THREE.MeshStandardMaterial({ map: f.map, emissiveMap: f.em, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: 0.75 }));
function bgeo(w, h, d, u0 = 0) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / 16 + u0, uv.getY(i) * dims[f][1] / 16); } return g; }
const roofM = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.9 });
function building(x0, x1, z0, z1, h, v) {
  const w = x1 - x0, d = z1 - z0; const g = bgeo(w, h, d, hash(x0 * 3 + z0) * 4);
  const m = new THREE.Mesh(g, [FACM[v], FACM[v], roofM, roofM, FACM[v], FACM[v]]); m.position.set((x0 + x1) / 2, h / 2 + 3.2, (z0 + z1) / 2); m.castShadow = false; m.receiveShadow = true; scene.add(m);
  // ground floor (shops) darker band
  const gf = new THREE.Mesh(new THREE.BoxGeometry(w, 3.2, d), new THREE.MeshStandardMaterial({ color: 0x15161c, roughness: 0.7 })); gf.position.set((x0 + x1) / 2, 1.6, (z0 + z1) / 2); gf.receiveShadow = true; scene.add(gf);
  // roof details
  for (let k = 0; k < 2; k++) { const s = 1 + hash(x0 + z0 * 7 + k) * 1.5; const r = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.8, s), roofM); r.position.set(x0 + w * (0.25 + 0.5 * hash(k + x0)), h + 3.2 + s * 0.4, z0 + d * (0.25 + 0.5 * hash(k * 3 + z0))); scene.add(r); }
  const ledM = new THREE.MeshStandardMaterial({ color: 0x24262e, roughness: 0.7 });
  for (let y = 6.2; y < h + 3; y += 3) for (const [sx, sz, lw, ld] of [[0, -1, w + 0.2, 0.25], [0, 1, w + 0.2, 0.25], [-1, 0, 0.25, d + 0.2], [1, 0, 0.25, d + 0.2]]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.14, ld), ledM); l.position.set((x0 + x1) / 2 + sx * w / 2, y, (z0 + z1) / 2 + sz * d / 2); scene.add(l); }
  if (x1 === -5.2 || x0 === 5.2) for (let k = 0; k < Math.floor(h / 3); k++) { const fx = x1 === -5.2 ? -5.2 + 0.25 : 5.2 - 0.25;
    const ac = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.7), new THREE.MeshStandardMaterial({ color: 0x8a8c92, roughness: 0.6 })); ac.position.set(fx, 4.4 + Math.floor(hash(k * 7 + z0) * (h / 3)) * 3, z0 + 1 + hash(k * 3 + z0 + 1) * (d - 2)); scene.add(ac); }
  // red aircraft light on tall ones
  if (h > 24) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshBasicMaterial({ color: 0xff2020 })); l.position.set((x0 + x1) / 2, h + 3.6, (z0 + z1) / 2); scene.add(l); }
  return m;
}
// shopfront: glowing window + awning, facing the street
const shopCols = [0xffd9a0, 0xa8d8ff, 0xffb8d8, 0xc0ffd8];
function shop(side, z, w, c) {
  const x = side * (SW + 0.02); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.1), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: 0.55, roughness: 0.2 }));
  m.position.set(x, 1.35, z); m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(m);
  const aw = new THREE.Mesh(vgeo(1.0, 0.25, w + 0.4), mat('red')); aw.position.set(side * (SW - 0.5), 2.75, z); aw.rotation.z = side * 0.25; scene.add(aw);
}
// layout (explicit, so the camera can fly over known roofs)
const BLD = [];
const LAY = [ // x0,x1,z0,z1,h,v,shop
  [-14.2, -5.2, 12, 22, 10, 0, 1], [-14.2, -5.2, 3, 12, 7, 1, 0], [-14.2, -5.2, -9, 3, 16, 2, 1],
  [5.2, 14.2, 10, 22, 8, 3, 1], [5.2, 14.2, -2, 10, 12, 0, 1], [5.2, 14.2, -9, -2, 9, 1, 1],
  [-14.2, -5.2, -28, -15, 12, 3, 1], [5.2, 14.2, -28, -15, 10, 2, 1],
  // cross street (along x, road z -9..-15)
  [-26, -15.6, -8, 4, 11, 1, 0], [-40, -26.4, -8, 4, 15, 2, 0], [-56, -40.4, -8, 4, 9, 0, 0], [15.6, 30, -8, 4, 13, 3, 0], [30.4, 50, -8, 4, 10, 1, 0],
  [-26, -15.6, -26, -16, 12, 0, 0], [-40, -26.4, -26, -16, 9, 3, 0], [-56, -40.4, -26, -16, 14, 1, 0], [15.6, 30, -26, -16, 9, 2, 0], [30.4, 50, -26, -16, 12, 0, 0],
];
for (const [x0, x1, z0, z1, h, v, sh] of LAY) { if (x0 === -14.2 && z0 === 3) continue; BLD.push(building(x0, x1, z0, z1, h, v));
  if (sh && (x1 === -5.2 || x0 === 5.2)) { const side = x0 < 0 ? -1 : 1; for (let z = z0 + 2.5; z < z1 - 2; z += 5) shop(side, z, 3.2, shopCols[Math.floor(hash(z * 3 + side) * 4)]); } }
// cafe building (left, z 3..12): upper floors + open ground floor with interior
const CAFE = { x0: -14.2, x1: -5.2, z0: 3, z1: 12 };
{ const m = new THREE.Mesh(bgeo(9, 7, 9, 0.3), [FACM[1], FACM[1], roofM, roofM, FACM[1], FACM[1]]); m.position.set(-9.7, 3.2 + 3.5, 7.5); scene.add(m);
  const wm = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.8 });
  const fl = new THREE.Mesh(vgeo(9, 0.1, 9), mat('darkwood')); fl.position.set(-9.7, 0.05, 7.5); fl.receiveShadow = true; scene.add(fl);
  for (const [w, d, x, z] of [[0.3, 9, -14.05, 7.5], [9, 0.3, -9.7, 3.15], [9, 0.3, -9.7, 11.85]]) { const p = new THREE.Mesh(vgeo(w, 3.2, d), wm); p.position.set(x, 1.6, z); scene.add(p); }
  const ce = new THREE.Mesh(new THREE.BoxGeometry(9, 0.2, 9), new THREE.MeshStandardMaterial({ color: 0x1a1210 })); ce.position.set(-9.7, 3.1, 7.5); scene.add(ce);
  // window frame + glass
  for (const z of [3.2, 6.2, 8.8, 11.8]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 0.25), new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.6, roughness: 0.4 })); p.position.set(-5.3, 1.6, z); scene.add(p); }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.0, depthWrite: false }));
  glass.position.set(-5.3, 1.5, 7.5); glass.rotation.y = Math.PI / 2; scene.add(glass);
  const cl = new THREE.PointLight(0xffc488, 40, 10, 1.4); cl.position.set(-9.5, 2.7, 7.5); scene.add(cl);
  for (const z of [5, 10]) { const lp_ = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.4), new THREE.MeshBasicMaterial({ color: 0xffd8a0 })); lp_.position.set(-8, 2.75, z); scene.add(lp_); }
  // counter
  const cn = new THREE.Mesh(vgeo(1, 1.1, 5), mat('wood')); cn.position.set(-12.8, 0.55, 7.5); scene.add(cn);
  // tables
  for (const z of [5.0, 9.6]) { const t = new THREE.Mesh(vgeo(1.1, 0.12, 1.1), mat('wood')); t.position.set(-7.2, 1.0, z); scene.add(t); const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), wm); l.position.set(-7.2, 0.5, z); scene.add(l);
    for (const dz of [-0.95, 0.95]) { const c = new THREE.Mesh(vgeo(0.6, 0.1, 0.6), mat('darkwood')); c.position.set(-7.2, 0.6, z + dz); scene.add(c); }
    const cup = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), new THREE.MeshStandardMaterial({ color: 0xf0f0f0 })); cup.position.set(-7.0, 1.13, z + 0.2); scene.add(cup); }
}
// plaza buildings beside the end building
for (const [x0, x1] of [[-30, -12], [12, 30]]) building(x0, x1, -44, -28, x0 < 0 ? 16 : 22, x0 < 0 ? 0 : 3);
// end-of-street building facing +z
building(-12, 12, -44, -30, 14, 1);

// big tower in the distance (sign 6) and sign-3 tower
const TOWER = building(-7, 7, -96, -82, 42, 2);
building(8, 18, -62, -50, 30, 3);
// skyline filler
for (let k = 0; k < 40; k++) { const a = (hash(k) - 0.5) * 2.6, r = 70 + hash(k * 3) * 80; const x = Math.sin(a) * r, z = -Math.cos(a) * r - 20; if (Math.abs(x) < 60 && z > -40) continue; if (Math.abs(x) < 16 && z > -110) continue;
  const s = 8 + hash(k * 5) * 10; building(x - s / 2, x + s / 2, z - s / 2, z + s / 2, 15 + hash(k * 7) * 40, k % 4); }
// ground: road (reflective), sidewalks
const refl = new Reflector(new THREE.PlaneGeometry(200, 300), { clipBias: 0.003, textureWidth: 1024, textureHeight: 1024, color: 0x8890a0 });
refl.rotation.x = -Math.PI / 2; refl.position.set(0, 0, -50); scene.add(refl);
const asphalt = canvasT(512, 512, (g, w, h) => { for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const p = 0.5 + 0.5 * Math.sin(x * 0.021 + Math.sin(y * 0.017) * 2) * Math.sin(y * 0.026 + x * 0.004);
  const a = 0.35 + 0.6 * clamp(p * 1.4 - 0.2); const k = 18 + hash(x * 3 + y * 7) * 14; g.fillStyle = `rgba(${k},${k + 2},${k + 6},${a})`; g.fillRect(x, y, 4, 4); } }, [6, 30]);
const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 300), new THREE.MeshStandardMaterial({ map: asphalt, transparent: true, roughness: 0.5, depthWrite: false }));
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -50); road.receiveShadow = true; scene.add(road);
// lane markings + crosswalk
const markM = new THREE.MeshStandardMaterial({ color: 0xd8d8d0, roughness: 0.6 });
for (let z = 20; z > -30; z -= 4) { if (z < -8 && z > -16) continue; const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 2), markM); m.position.set(0, 0.02, z); scene.add(m); }
for (let x = -2.6; x <= 2.6; x += 0.8) for (const zc of [-8.2, -15.8]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 1.4), markM); m.position.set(x, 0.02, zc); scene.add(m); }
const swM = new THREE.MeshStandardMaterial({ map: TX.stone, color: 0x5a5c66, roughness: 0.55, metalness: 0.1 });
for (const side of [-1, 1]) for (const [z0, z1] of [[22, -9], [-15, -70]]) { const g = vgeo(SW - RX, 0.15, z0 - z1); const m = new THREE.Mesh(g, swM); m.position.set(side * (RX + SW) / 2, 0.075, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); }
for (const [x0, x1] of [[-60, -5.2], [5.2, 60]]) for (const [z0, z1] of [[-9, -8], [-16, -15]]) { const m = new THREE.Mesh(vgeo(x1 - x0, 0.15, 1), swM); m.position.set((x0 + x1) / 2, 0.075, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); }
// streetlamps
const lamps = [];
for (const [x, z] of [[-3.4, 16], [3.4, 13], [-3.4, 0.5], [3.4, -3], [3.4, -17], [-3.4, -22], [-12, -8.6], [-22, -15.4], [-34, -8.6], [12, -15.4]]) {
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 0.18), new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.6, roughness: 0.4 })); p.position.set(x, 2.6, z); scene.add(p);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.14), p.material); arm.position.set(x - Math.sign(x) * 0.55, 5.15, z); scene.add(arm);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); bulb.position.set(x - Math.sign(x) * 1.0, 5.05, z); scene.add(bulb);
  const L = new THREE.SpotLight(0xffc47a, 60, 14, 0.85, 0.6, 1.5); L.position.copy(bulb.position); L.target.position.set(bulb.position.x, 0, z); scene.add(L); scene.add(L.target); lamps.push(L);
}
// traffic light at crossing
const TL = new THREE.Group(); TL.position.set(-3.5, 0, -8.6); scene.add(TL);
{ const pm = new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.6, roughness: 0.4 }); const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.4, 0.15), pm); p.position.y = 1.7; TL.add(p);
  const bx = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.9, 0.3), pm); bx.position.set(0, 3.2, 0.1); TL.add(bx); }
const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.05), new THREE.MeshBasicMaterial({ color: 0xff3030 })); tlR.position.set(-3.5, 3.45, -8.42); scene.add(tlR);
const tlG = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.05), new THREE.MeshBasicMaterial({ color: 0x30ff90 })); tlG.position.set(-3.5, 2.95, -8.42); scene.add(tlG);
const DOORZ = -5.6;
// cars
function car(col) { const g = new THREE.Group(); scene.add(g); const body = new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, metalness: 0.6 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 4.0), body); b.position.y = 0.6; b.castShadow = true; g.add(b);
  const c = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 2.0), new THREE.MeshStandardMaterial({ color: 0x0a0c12, roughness: 0.1, metalness: 0.8 })); c.position.set(0, 1.15, 0.2); g.add(c);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: 0xfff4e0 })); h.position.set(s * 0.6, 0.65, -2.02); g.add(h);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: 0xff2020 })); t.position.set(s * 0.6, 0.7, 2.02); g.add(t);
    for (const zz of [-1.3, 1.3]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.6), new THREE.MeshStandardMaterial({ color: 0x08080a })); w.position.set(s * 0.85, 0.3, zz); g.add(w); } }
  const hl = new THREE.SpotLight(0xfff0d8, 50, 22, 0.5, 0.5, 1.5); hl.position.set(0, 0.7, -2.2); hl.target.position.set(0, 0, -10); g.add(hl); g.add(hl.target); return g; }
const CAR1 = car(0x2a5a9a), CAR2 = car(0x8a2a2a);
// rain
const RAIN_N = 2600; const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.55, 0.012), new THREE.MeshBasicMaterial({ color: 0x9fb4d0, transparent: true, opacity: 0.35, depthWrite: false }), RAIN_N); rain.frustumCulled = false; scene.add(rain);
function updRain(t, cp, k) { for (let i = 0; i < RAIN_N; i++) { const fall = ((t * 1.6 + hash(i)) % 1); const x = cp.x + (hash(i * 3) - 0.5) * 30, z = cp.z + (hash(i * 5) - 0.5) * 30 - 8; const y = cp.y + 12 - fall * 24;
  _o.position.set(x + fall * 0.6, y, z); _o.rotation.set(0, 0, 0.05); _o.scale.setScalar(i < RAIN_N * k ? 1 : 0.0001); _o.updateMatrix(); rain.setMatrixAt(i, _o.matrix); } rain.instanceMatrix.needsUpdate = true; }
// ripples on puddles: small flat rings (instanced thin boxes)
const RIP_N = 160; const ripples = new THREE.InstancedMesh(new THREE.TorusGeometry(0.12, 0.008, 3, 12), new THREE.MeshBasicMaterial({ color: 0x8fa0b8, transparent: true, opacity: 0.5 }), RIP_N); scene.add(ripples);
function updRipples(t, cp, k) { for (let i = 0; i < RIP_N; i++) { const ph = (t * 1.4 + hash(i)) % 1; const cyc = Math.floor(t * 1.4 + hash(i)); const x = cp.x + (hash(i * 3 + cyc) - 0.5) * 14, z = cp.z + (hash(i * 7 + cyc) - 0.5) * 14 - 6;
  _o.position.set(x, 0.03, z); _o.rotation.set(Math.PI / 2, 0, 0); _o.scale.setScalar(i < RIP_N * k ? 0.3 + ph * 2 : 0.0001); _o.updateMatrix(); ripples.setMatrixAt(i, _o.matrix); } ripples.instanceMatrix.needsUpdate = true; }
// sky dome with moon + stars
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uClear: { value: 0 } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z = gl_Position.w*0.99999; }',
  fragmentShader: `uniform float uClear; varying vec3 vD; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
    void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = mix(vec3(0.16,0.12,0.2), vec3(0.02,0.03,0.07), smoothstep(-0.02, 0.35, y));
      c += vec3(0.25,0.12,0.15) * exp(-max(y,0.0)*14.0) * 0.6;
      vec3 q = floor(d*260.0); float st = step(0.9965, h(q)) * smoothstep(0.05, 0.3, y); c += vec3(st) * uClear * 0.9;
      vec3 md = normalize(vec3(0.25, 0.32, -1.0)); float m = smoothstep(0.9993, 0.9995, dot(d, md)); c += vec3(1.4,1.35,1.2) * m * (0.25 + uClear) + vec3(0.12,0.14,0.2) * pow(max(dot(d, md), 0.0), 60.0) * (0.3 + uClear);
      gl_FragColor = vec4(c, 1.0); }` })); scene.add(sky); sky.renderOrder = -2;
// the walker with red umbrella
const WALKER = person({ body: 0x56606e, legs: 0x2a2e38, hair: '#1a120c', skin: '#d9a07a', eye: '#2a2a2a', trim: 0x3a3e48 });
{ const fl = new THREE.PointLight(0xffd0a0, 28, 6, 1.5); fl.position.set(0.6, 2.2, 1.6); WALKER.add(fl); }
function umbrella(P, col) { const U = new THREE.Group(); P.userData.hip.add(U); U.position.set(0.12, 1.55, 0.05); const um = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45, side: THREE.DoubleSide });
  for (let r = 0; r < 4; r++) { const rad = 0.25 + r * 0.22; const n = Math.round(rad * 22); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.22), um); m.position.set(Math.cos(a) * rad, 0.36 - r * r * 0.05, Math.sin(a) * rad); U.add(m); } }
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.0, 0.04), new THREE.MeshStandardMaterial({ color: 0x222222 })); st.position.y = -0.12; U.add(st); return U; }
const UMB = new THREE.Group(); WALKER.userData.hip.add(UMB); UMB.position.set(0.12, 1.55, 0.05);
{ const um = new THREE.MeshStandardMaterial({ color: 0xc8202a, roughness: 0.45, side: THREE.DoubleSide });
  for (let r = 0; r < 4; r++) { const rad = 0.25 + r * 0.22; const n = Math.round(rad * 22); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.22), um); m.position.set(Math.cos(a) * rad, 0.36 - r * r * 0.05, Math.sin(a) * rad); m.castShadow = true; UMB.add(m); } }
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), um); top.position.y = 0.4; UMB.add(top);
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.0, 0.04), new THREE.MeshStandardMaterial({ color: 0x222222 })); st.position.y = -0.12; UMB.add(st); }
const moonL = new THREE.DirectionalLight(0x8fa8d8, 0.25); moonL.position.set(20, 40, -60); scene.add(moonL);
const hemi = new THREE.HemisphereLight(0x3a4a70, 0x0a0a10, 0.5); scene.add(hemi);
