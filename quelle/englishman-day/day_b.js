
// ======================= NEW YORK AT DUSK =======================
// Avenue along z (road |x|<4, sidewalks to |x|=6.5). Diner left (z -2..10). Subway under the right sidewalk (z -18..-68).
// Plaza z -70..-110 with billboards, tower at z -150.
scene.fog = new THREE.FogExp2(0xc8c8d0, 0.005);
scene.background = new THREE.Color(0x9ab0d0);
const SW = 6.5;
function canvasT(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.anisotropy = 8; if (rep) t.repeat.set(...rep); return t; }
// facades: brick / brownstone / grey with lit windows (emissive map)
const FAC = [0, 1, 2, 3, 4].map(v => {
  const wall = [[122, 62, 48], [92, 64, 52], [84, 88, 98], [150, 124, 96], [70, 72, 84]][v];
  const lit = []; for (let i = 0; i < 64; i++) lit.push(hash(i * 13 + v * 101));
  const draw = (emis) => (g) => { g.fillStyle = emis ? '#000' : rgb(...wall); g.fillRect(0, 0, 256, 256);
    if (!emis) for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 8) { const k = 1 + (hash(x * 7 + y * 3 + v) - 0.5) * 0.2; g.fillStyle = rgb(wall[0] * k, wall[1] * k, wall[2] * k); g.fillRect(x + (y % 8 ? 4 : 0), y, 7, 3); }
    for (let cy = 0; cy < 8; cy++) for (let cx = 0; cx < 8; cx++) { const h = lit[cy * 8 + cx]; const x = cx * 32 + 9, y = cy * 32 + 5;
      if (emis) { if (h < 0.42) { g.fillStyle = h < 0.12 ? '#ffe2b0' : h < 0.28 ? '#ffc880' : '#cfe0ff'; g.fillRect(x, y, 14, 21); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y + 10, 14, 2); } }
      else { g.fillStyle = h < 0.42 ? '#d8c098' : '#232838'; g.fillRect(x, y, 14, 21); g.fillStyle = 'rgba(30,24,22,.9)'; g.fillRect(x - 2, y + 21, 18, 3); g.fillRect(x - 2, y - 2, 18, 2); g.fillRect(x, y + 10, 14, 2); } } };
  return { map: canvasT(256, 256, draw(false)), em: canvasT(256, 256, draw(true)) };
});
const FACM = FAC.map(f => new THREE.MeshStandardMaterial({ map: f.map, emissiveMap: f.em, emissive: 0xffffff, emissiveIntensity: 1.15, roughness: 0.8 }));
function bgeo(w, h, d, u0 = 0) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / 16 + u0, uv.getY(i) * dims[f][1] / 16); } return g; }
const roofM = new THREE.MeshStandardMaterial({ color: 0x2a2630, roughness: 0.9 });
const darkM = new THREE.MeshStandardMaterial({ color: 0x1c1a20, roughness: 0.7 });
const metM = new THREE.MeshStandardMaterial({ color: 0x23252c, metalness: 0.7, roughness: 0.35 });
const ledM = new THREE.MeshStandardMaterial({ color: 0x3a3236, roughness: 0.75 });
function building(x0, x1, z0, z1, h, v, o = {}) {
  const w = x1 - x0, d = z1 - z0; const m = new THREE.Mesh(bgeo(w, h, d, hash(x0 * 3 + z0) * 4), [FACM[v], FACM[v], roofM, roofM, FACM[v], FACM[v]]);
  m.position.set((x0 + x1) / 2, h / 2 + 3.4, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = true; scene.add(m);
  if (!o.noGF) { const gf = new THREE.Mesh(new THREE.BoxGeometry(w, 3.4, d), darkM); gf.position.set((x0 + x1) / 2, 1.7, (z0 + z1) / 2); scene.add(gf); }
  // cornice + ledges
  const cor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5), ledM); cor.position.set((x0 + x1) / 2, h + 3.4, (z0 + z1) / 2); scene.add(cor);
  for (let y = 3.4; y < h + 3; y += 4) { const l = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.16, d + 0.2), ledM); l.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); scene.add(l); }
  // water tower on some roofs
  if (o.wt) { const tx = (x0 + x1) / 2 + (hash(z0) - 0.5) * w * 0.4, tz = (z0 + z1) / 2 + (hash(x0) - 0.5) * d * 0.4, ty = h + 3.4;
    for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), metM); l.position.set(tx + dx, ty + 1.1, tz + dz); scene.add(l); }
    const tank = new THREE.Mesh(vgeo(2.2, 2.4, 2.2), mat('wood')); tank.position.set(tx, ty + 3.4, tz); scene.add(tank);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.0, 4), roofM); cap.rotation.y = Math.PI / 4; cap.position.set(tx, ty + 5.1, tz); scene.add(cap); }
  // fire escape on the street side
  if (o.fe) { const fx = o.fe; const zc = (z0 + z1) / 2; for (let y = 6.2; y < h + 1; y += 4) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 3.2), metM); pl.position.set(fx, y, zc); scene.add(pl);
      const rl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 3.2), metM); rl.position.set(fx + Math.sign(fx) * -0.48, y + 0.9, zc); scene.add(rl);
      for (const dz of [-1.55, 0, 1.55]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), metM); p.position.set(fx + Math.sign(fx) * -0.48, y + 0.45, zc + dz); scene.add(p); }
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 4.6), metM); st.position.set(fx, y + 2, zc); st.rotation.x = Math.atan2(4, 3.2) * (y % 8 < 4 ? 1 : -1) * 0.9; scene.add(st); } }
  return m;
}
// shopfronts (glowing windows + awnings) on the avenue
const shopCols = [0xffd9a0, 0xffe8c0, 0xffb8a0, 0xc8e0ff];
const awn = ['red', 'blue', 'green'];
function shop(side, z, w, c, k) {
  const x = side * (SW + 0.02); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.2), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: 0.35, roughness: 0.2 }));
  m.position.set(x, 1.4, z); m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(m);
  const aw = new THREE.Mesh(vgeo(1.2, 0.25, w + 0.4), mat(awn[k % 3])); aw.position.set(side * (SW - 0.6), 2.9, z); aw.rotation.z = side * 0.3; scene.add(aw);
}
// avenue blocks
const LAY = [ // x0,x1,z0,z1,h,v,shops,opts
  [-16, -6.5, 10, 24, 14, 0, 1, { fe: -6.0 }], [-16, -6.5, -16, -2, 18, 3, 1, { wt: 1 }], [-16, -6.5, -34, -16, 24, 2, 1, { fe: -6.0 }], [-16, -6.5, -52, -34, 16, 1, 1, { wt: 1 }], [-16, -6.5, -70, -52, 28, 4, 1, {}],
  [6.5, 16, 12, 24, 12, 1, 1, { wt: 1 }], [6.5, 16, -6, 12, 20, 0, 1, { fe: 6.0 }], [6.5, 16, -30, -6, 15, 3, 1, { wt: 1 }], [6.5, 16, -50, -30, 26, 2, 1, { fe: 6.0 }], [6.5, 16, -70, -50, 18, 0, 1, { wt: 1 }],
];
for (const [x0, x1, z0, z1, h, v, sh, o] of LAY) { building(x0, x1, z0, z1, h, v, o);
  if (sh) { const side = x0 < 0 ? -1 : 1; for (let z = z0 + 2.5; z < z1 - 2; z += 5) { if (side > 0 && ((z < -16 && z > -28) || (z < -58))) continue; shop(side, z, 3.4, shopCols[Math.floor(hash(z * 3 + side) * 4)], Math.floor(hash(z + side * 7) * 3)); } } }
// DINER (left, x -16..-6.5, z -2..10): upper floors + open ground floor with interior
const DIN = { x0: -16, x1: -6.5, z0: -2, z1: 10 };
building(-16, -6.5, -2, 10, 9, 1, { noGF: true, fe: -6.0 });
{ const flT = canvasT(64, 64, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e8e4da' : '#26242a'; g.fillRect(x * 8, y * 8, 8, 8); } }, [2.4, 3]);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.1, 12), new THREE.MeshStandardMaterial({ map: flT, roughness: 0.35, metalness: 0.05 })); fl.position.set(-11.25, 0.05, 4); fl.receiveShadow = true; scene.add(fl);
  const wallM = new THREE.MeshStandardMaterial({ color: 0x7a2a2a, roughness: 0.8 }); const wallC = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.8 });
  for (const [w, d, x, z, m] of [[0.3, 12, -15.85, 4, wallC], [9.5, 0.3, -11.25, -1.85, wallM], [9.5, 0.3, -11.25, 9.85, wallM]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 3.4, d), m); p.position.set(x, 1.7, z); p.receiveShadow = true; scene.add(p); }
  const ce = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.2, 12), new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: 0.9 })); ce.position.set(-11.25, 3.35, 4); scene.add(ce);
  // chrome band + red wainscot along walls
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd0d4dc, metalness: 0.9, roughness: 0.2 });
  for (const [w, d, x, z] of [[0.05, 12, -15.68, 4], [9.5, 0.05, -11.25, -1.68], [9.5, 0.05, -11.25, 9.68]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), chrome); b.position.set(x, 1.1, z); scene.add(b); }
  // street window: posts at z -1.8, 1.0, 4.2, 7.0, 9.8; sill + header; gap z 1.0..4.2 open (door-like opening without glass)
  for (const z of [-1.8, 1.0, 4.2, 9.8]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 0.22), chrome); p.position.set(-6.6, 1.7, z); scene.add(p); }
  for (const [z0, z1] of [[-1.8, 1.0], [4.2, 9.8]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, z1 - z0), wallM); s.position.set(-6.6, 0.45, (z0 + z1) / 2); scene.add(s);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, 2.2), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false })); gl.position.set(-6.6, 2.0, (z0 + z1) / 2); gl.rotation.y = Math.PI / 2; scene.add(gl); }
  const hdr = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 11.8), chrome); hdr.position.set(-6.6, 3.2, 4); scene.add(hdr);
  // diner sign strip outside (blank chrome band with red light)
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 11.8), new THREE.MeshStandardMaterial({ color: 0x300808, emissive: 0xff3030, emissiveIntensity: 1.2 })); strip.position.set(-6.4, 3.65, 4); scene.add(strip);
  // lights
  for (const z of [0.5, 6.5]) { const L = new THREE.PointLight(0xffd0a0, 9, 10, 1.3); L.position.set(-10.5, 2.9, z); scene.add(L);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 0.3, 8), new THREE.MeshBasicMaterial({ color: 0xfff0d0 })); lamp.position.set(-10.5, 3.1, z); scene.add(lamp); }
  for (const z of [-0.6, 2.6, 5.8, 8.6]) { const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.24, 8), new THREE.MeshBasicMaterial({ color: 0xffe8c0 })); lamp.position.set(-7.6, 3.1, z); scene.add(lamp); }
  // counter (x -15..-14) with stools
  const cn = new THREE.Mesh(vgeo(1.0, 1.1, 9), mat('red')); cn.position.set(-14.5, 0.55, 4.2); scene.add(cn);
  const ct = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 9.2), chrome); ct.position.set(-14.5, 1.14, 4.2); scene.add(ct);
  for (const z of [0.6, 2.2, 3.8]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0xc02a2a, roughness: 0.4 })); s.position.set(-13.4, 0.78, z); scene.add(s);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), chrome); pl.position.set(-13.4, 0.36, z); scene.add(pl); }
  // shelves + coffee machine on back wall
  for (const y of [1.6, 2.1]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 7), chrome); sh.position.set(-15.6, y, 4.6); scene.add(sh);
    for (let k = 0; k < 10; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.14), new THREE.MeshStandardMaterial({ color: k % 3 ? 0xf2efe8 : 0xc8a060 })); c.position.set(-15.6, y + 0.11, 1.4 + k * 0.7); scene.add(c); } }
  const cm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.9), chrome); cm.position.set(-14.6, 1.48, 0.0); scene.add(cm);
  // booths along the window: tables at z -0.4 (2 coffee drinkers), 7.4 (ENG)
  window.DINER_TABLES = [];
  for (const z of [-0.4, 5.6, 8.4]) { const t = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.1), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.4 })); t.position.set(-7.6, 1.0, z); scene.add(t);
    const tr = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.05, 1.14), chrome); tr.position.set(-7.6, 0.95, z); scene.add(tr);
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), chrome); l.position.set(-7.6, 0.48, z); scene.add(l); }
  // booth benches (red), backs
  for (const z of [-1.4, 0.6, 4.6, 6.6, 7.6, 9.4]) { if (z === 6.6) continue; const s = new THREE.Mesh(vgeo(1.2, 0.5, 0.6), mat('red')); s.position.set(-7.7, 0.25, z); scene.add(s); }
  // second row of tables (middle of the room)
  for (const z of [0.4, 6.0]) { const t = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 1.0), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.4 })); t.position.set(-10.6, 1.0, z); scene.add(t);
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), chrome); l.position.set(-10.6, 0.48, z); scene.add(l); }
}
// cups: coffee mugs (dark coffee top) and the tea set (cup, saucer, teapot)
function mug(x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.15, 0.13), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.3 })); m.position.y = 0.075; g.add(m);
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.01, 0.11), new THREE.MeshStandardMaterial({ color: 0x2a160c, roughness: 0.15 })); c.position.y = 0.146; g.add(c);
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.06), m.material); h.position.set(0.08, 0.08, 0); g.add(h); return g; }
const TEA = new THREE.Group(); TEA.position.set(-7.45, 1.04, 7.95); scene.add(TEA);
{ const china = new THREE.MeshStandardMaterial({ color: 0xfbf8f2, roughness: 0.2 }); const blue = new THREE.MeshStandardMaterial({ color: 0x2a5ab0, roughness: 0.3 });
  const sa = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.02, 16), china); sa.position.y = 0.01; TEA.add(sa);
  const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.09, 16), china); cu.position.y = 0.065; TEA.add(cu);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.087, 0.083, 0.015, 16), blue); band.position.y = 0.095; TEA.add(band);
  const te = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.005, 16), new THREE.MeshStandardMaterial({ color: 0x9a4a18, roughness: 0.1 })); te.position.y = 0.105; TEA.add(te);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), china); hd.position.set(0.1, 0.07, 0); TEA.add(hd);
  const pot = new THREE.Group(); pot.position.set(0.05, 0, 0.36); TEA.add(pot);
  const pb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), china); pb.scale.y = 0.85; pb.position.y = 0.12; pot.add(pb);
  const pbn = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 16), blue); pbn.position.y = 0.12; pot.add(pbn);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.16, 8), china); sp.position.set(-0.15, 0.15, 0); sp.rotation.z = 0.9; pot.add(sp);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), china); lid.position.y = 0.24; pot.add(lid);
  const sp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 12), china); sp2.position.set(-0.22, 0.004, -0.06); TEA.add(sp2); }
// steam
const STEAM_N = 40; const steam = cubes(STEAM_N, 0.025, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
function updSteam(t) { for (let i = 0; i < STEAM_N; i++) { const ph = (t * 0.35 + hash(i)) % 1; _o.position.set(TEA.position.x + Math.sin(ph * 6 + i) * 0.03 * (1 + ph * 2), TEA.position.y + 0.12 + ph * 0.45, TEA.position.z + Math.cos(ph * 5 + i * 2) * 0.03 * (1 + ph * 2));
  _o.rotation.set(ph * 3, i, 0); _o.scale.setScalar((1 - ph) * (0.6 + hash(i * 3)) * 1.2); _o.updateMatrix(); steam.setMatrixAt(i, _o.matrix); } steam.instanceMatrix.needsUpdate = true; }
// toaster on the counter + toast
const TOASTER = new THREE.Group(); TOASTER.position.set(-14.6, 1.18, 5.6); TOASTER.rotation.y = Math.PI / 2; scene.add(TOASTER);
{ const ch = new THREE.MeshStandardMaterial({ color: 0xe0e4ea, metalness: 0.95, roughness: 0.12 });
  const bd = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.28), ch); bd.position.y = 0.15; TOASTER.add(bd);
  for (const dz of [-0.06, 0.06]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.01, 0.035), new THREE.MeshBasicMaterial({ color: 0x080808 })); s.position.set(0, 0.302, dz); TOASTER.add(s); }
  const lv = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.06), new THREE.MeshStandardMaterial({ color: 0x111111 })); lv.position.set(0.25, 0.2, 0); TOASTER.add(lv); TOASTER.userData.lever = lv;
  const glow = new THREE.PointLight(0xff7020, 0, 0.8, 2); glow.position.set(0, 0.42, 0); TOASTER.add(glow); TOASTER.userData.glow = glow; }
const TOASTS = [-0.06, 0.06].map(dz => { const tm = [0, 1, 2, 3, 4, 5].map(k => new THREE.MeshStandardMaterial({ color: k === 4 ? 0x6a3410 : k === 5 ? 0xe8cc8a : 0xc89050, roughness: 0.9 })); // one side done
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.025), tm); TOASTER.add(m); m.position.set(0, 0.2, dz); return m; });
// ground: road (reflective), sidewalks, plaza
const asphalt = canvasT(256, 512, (g, w, h) => { for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const p = 0.5 + 0.5 * Math.sin(x * 0.05 + Math.sin(y * 0.017) * 2) * Math.sin(y * 0.026 + x * 0.01);
  const a = 1; const k = 100 + 30 * clamp(p * 1.4 - 0.2) + hash(x * 3 + y * 7) * 18; g.fillStyle = `rgba(${k},${k},${k + 4},${a})`; g.fillRect(x, y, 4, 4); } }, [1, 24]);
{ const rb = new THREE.Mesh(new THREE.PlaneGeometry(8, 240), new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.8 })); rb.rotation.x = -Math.PI / 2; rb.position.set(0, -0.004, -60); scene.add(rb); }
const road = new THREE.Mesh(new THREE.PlaneGeometry(8, 240), new THREE.MeshStandardMaterial({ map: asphalt, color: 0xb4b4bc, roughness: 0.85 })); road.receiveShadow = true;
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -60); scene.add(road);
const markM = new THREE.MeshStandardMaterial({ color: 0xe8d070, roughness: 0.6 });
for (let z = 22; z > -68; z -= 3) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 1.6), markM); m.position.set(-0.12, 0.02, z); scene.add(m); const m2 = m.clone(); m2.position.x = 0.12; scene.add(m2); }
const cwM = new THREE.MeshStandardMaterial({ color: 0xe8e8e0, roughness: 0.6 });
for (let x = -3.4; x <= 3.4; x += 0.85) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 2.2), cwM); m.position.set(x, 0.02, -13.2); scene.add(m); }
const swM = new THREE.MeshStandardMaterial({ map: TX.stone, color: 0x8a8690, roughness: 0.6, metalness: 0.05 });
function slab(x0, x1, z0, z1, y = 0.15, m = swM) { const g = vgeo(x1 - x0, y, z1 - z0); const s = new THREE.Mesh(g, m); s.position.set((x0 + x1) / 2, y / 2, (z0 + z1) / 2); s.receiveShadow = true; scene.add(s); return s; }
slab(-SW, -4, -70, 24);
// right sidewalk with the two stair holes (x 4.6..6.2, z -26..-18 and z -68..-60)
slab(4, SW, -18, 24); slab(4, SW, -60, -26); slab(4, 4.6, -26, -18); slab(6.2, SW, -26, -18); slab(4, 4.6, -68, -60); slab(6.2, SW, -68, -60); slab(4, SW, -70, -68);
// plaza floor z -70..-140
slab(-30, 30, -140, -70, 0.15, new THREE.MeshStandardMaterial({ map: TX.stone, color: 0x9a96a0, roughness: 0.9, metalness: 0.0 }));
// plaza buildings with billboards
const BB = [];
function billboard(x, y, z, w, h, ry, seed) {
  const tex = canvasT(128, Math.round(128 * h / w), (g, W_, H_) => { const hue = Math.floor(hash(seed) * 360); const gr = g.createLinearGradient(0, 0, W_, H_);
    gr.addColorStop(0, `hsl(${hue},85%,55%)`); gr.addColorStop(1, `hsl(${(hue + 60) % 360},80%,35%)`); g.fillStyle = gr; g.fillRect(0, 0, W_, H_);
    for (let k = 0; k < 6; k++) { g.fillStyle = `hsla(${(hue + 180 + k * 20) % 360},90%,${60 + k * 5}%,.8)`; const r = 8 + hash(seed + k) * 30; g.beginPath(); g.arc(hash(seed * 3 + k) * W_, hash(seed * 7 + k) * H_, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 3; k++) g.fillRect(10, H_ * 0.6 + k * 10, W_ * (0.3 + hash(seed + k * 9) * 0.5), 5); });
  tex.magFilter = THREE.LinearFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.4 }));
  m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.2), metM); fr.position.copy(m.position); fr.rotation.y = ry; fr.translateZ(-0.12); scene.add(fr); BB.push(m); return m; }
building(-30, -12, -110, -72, 30, 4, { noGF: false }); building(12, 30, -110, -72, 34, 2, {});
building(-30, -10, -140, -114, 40, 0, { wt: 1 }); building(10, 30, -140, -114, 36, 3, {});
// billboards on plaza facades (facing the plaza)
billboard(-11.85, 9, -78, 8, 5, Math.PI / 2, 3); billboard(-11.85, 16, -92, 10, 7, Math.PI / 2, 7); billboard(-11.85, 7, -102, 6, 4, Math.PI / 2, 11);
billboard(11.85, 12, -78, 8, 10, -Math.PI / 2, 13); billboard(11.85, 6.5, -100, 10, 4, -Math.PI / 2, 17);
billboard(-20, 12, -113.8, 14, 8, 0, 19); billboard(20, 9, -113.8, 12, 6, 0, 23); billboard(20, 20, -113.8, 12, 8, 0, 29);
// tall tower at the end (final word)
const TOWER = building(-8, 8, -165, -148, 42, 2, {});
// skyline filler
for (let k = 0; k < 46; k++) { const a = (hash(k) - 0.5) * 2.8, r = 80 + hash(k * 3) * 90; const x = Math.sin(a) * r, z = -Math.cos(a) * r - 40; if (Math.abs(x) < 34 && z > -170) continue;
  const s = 8 + hash(k * 5) * 12; building(x - s / 2, x + s / 2, z - s / 2, z + s / 2, 18 + hash(k * 7) * 55, k % 5, { noGF: true }); }
// lamps (warm) along the avenue
for (const [x, z] of [[-5.9, 14], [5.9, 6], [-5.9, -10], [5.9, -12], [-5.9, -32], [5.9, -40], [-5.9, -56]]) {
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.4, 0.16), metM); p.position.set(x, 2.7, z); scene.add(p);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.12), metM); arm.position.set(x - Math.sign(x) * 0.65, 5.35, z); scene.add(arm);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: 0xffe0b0 })); bulb.position.set(x - Math.sign(x) * 1.2, 5.25, z); scene.add(bulb); }
// pedestrian signal + subway entrance railings and globes
const WALKSIG = new THREE.Group(); WALKSIG.position.set(4.3, 0, -15.6); scene.add(WALKSIG);
{ const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.0, 0.15), metM); p.position.y = 1.5; WALKSIG.add(p); }
const railM = new THREE.MeshStandardMaterial({ color: 0x1e4a30, metalness: 0.6, roughness: 0.4 });
const globeM = new THREE.MeshStandardMaterial({ color: 0x30ff90, emissive: 0x30ff80, emissiveIntensity: 1.6 });
for (const [z0, z1, top] of [[-26, -18, -18], [-68, -60, -68]]) {
  for (const x of [4.6, 6.2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, z1 - z0), railM); r.position.set(x, 1.05, (z0 + z1) / 2); scene.add(r);
    for (let z = z0; z <= z1 + 0.01; z += 2) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), railM); p.position.set(x, 0.6, z); scene.add(p); }
    const pst = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), railM); pst.position.set(x, 1.0, top); scene.add(pst);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), globeM); gl.position.set(x, 2.15, top); scene.add(gl); }
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.08), railM); back.position.set(5.4, 1.05, top === -18 ? -26 : -60); scene.add(back); }
// ---------- SUBWAY (platform top y -5, z -26..-60) ----------
const tileT = canvasT(64, 64, (g) => { g.fillStyle = '#e8e6de'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#b8b4a8'; for (let y = 0; y < 64; y += 8) g.fillRect(0, y, 64, 1); for (let y = 0; y < 64; y += 8) for (let x = (y / 8) % 2 * 8; x < 64; x += 16) g.fillRect(x, y, 1, 8); }, [16, 3]);
const tileM = new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.35, metalness: 0.05 });
const tileT2 = tileT.clone(); tileT2.repeat.set(3, 3); tileT2.needsUpdate = true; const tileM2 = new THREE.MeshStandardMaterial({ map: tileT2, roughness: 0.35 });
const conc = new THREE.MeshStandardMaterial({ map: TX.stone, color: 0x7a7670, roughness: 0.8 });
function box(w, h, d, m, x, y, z) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; scene.add(b); return b; }
// stairwells (down: z -18 -> -26 ; up: z -60 -> -68)
for (const [za, zb] of [[-18, -26], [-68, -60]]) { const zc = (za + zb) / 2, len = Math.abs(za - zb);
  for (const x of [4.45, 6.35]) box(0.3, 6.2, len, tileM2, x, -2.9, zc);
  const n = 20; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; const z = za + (zb - za) * u; const y = -5 * u; box(1.6, 0.25, len / n + 0.02, conc, 5.4, y - 0.125, z); }
  box(1.9, 0.2, len, conc, 5.4, -5.4 - 0.1, zc); }
// station box
box(5.2, 1.2, 34, conc, 4.6, -5.6, -43);                  // platform x 2..7.2
box(0.3, 0.12, 34, new THREE.MeshStandardMaterial({ color: 0xe8c020, roughness: 0.6 }), 2.15, -4.98, -43); // yellow edge
box(6, 0.3, 50, conc, -1.0, -6.35, -43);                   // track bed
for (const x of [-1.7, 0.3]) box(0.1, 0.15, 50, metM, x, -6.12, -43);
box(0.3, 5.6, 34, tileM, -3.95, -3.4, -43);                // far wall
box(0.3, 5.6, 34, tileM, 7.35, -3.4, -43);                 // near wall
box(11.6, 0.6, 34, darkM, 1.7, -0.9, -43);                 // ceiling slab (y -1.2..-0.6)
// end walls with openings: track tunnel (x -3.8..1.9, y -6.2..-2) and stair passage (x 4.6..6.2, y -5..-1.2)
for (const z of [-26, -60]) { box(0.0001 + 2.6, 4.2, 0.4, tileM, 3.3, -3.1, z); box(1.0, 4.2, 0.4, tileM, 6.85, -3.1, z); box(5.7, 0.8, 0.4, tileM, -0.95, -1.6, z); }
// tunnels beyond (dark)
for (const [z, d] of [[-14, 24], [-72, 24]]) { box(6.4, 0.4, d, darkM, -1.0, -1.8, z); box(0.3, 4.6, d, darkM, -4.0, -4.2, z); box(0.3, 4.6, d, darkM, 2.1, -4.2, z); }
// station lights (cool) + ceiling tubes
for (const z of [-30, -43, -56]) { const L = new THREE.PointLight(0xdfe8ff, 30, 14, 1.3); L.position.set(3.0, -1.8, z); scene.add(L); }
for (let z = -28; z > -60; z -= 4) box(0.2, 0.06, 2.4, new THREE.MeshBasicMaterial({ color: 0xf0f4ff }), 4.6, -1.24, z);
for (const z of [-21, -64]) { const L = new THREE.PointLight(0xdfe8ff, 10, 7, 1.4); L.position.set(5.4, -1.5, z); scene.add(L); }
// station columns
for (let z = -30; z > -58; z -= 6) box(0.4, 3.8, 0.4, new THREE.MeshStandardMaterial({ color: 0x2a5a3a, metalness: 0.4, roughness: 0.5 }), 2.8, -3.1, z);
// train (3 cars, along -z on x -0.7)
const TRAIN = new THREE.Group(); scene.add(TRAIN);
{ const body = new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: 0.6, roughness: 0.35 }); const win = new THREE.MeshStandardMaterial({ color: 0x101418, emissive: 0xffe8c0, emissiveIntensity: 0.45 });
  for (let c = 0; c < 3; c++) { const z = c * 11; const b = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.1, 10.6), body); b.position.set(0, 0, z); TRAIN.add(b);
    const w = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.9, 9.4), win); w.position.set(0, 0.35, z); TRAIN.add(w);
    const st = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.12, 10.6), new THREE.MeshStandardMaterial({ color: 0x8a1a2a, roughness: 0.4 })); st.position.set(0, -0.55, z); TRAIN.add(st); }
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.05), new THREE.MeshBasicMaterial({ color: 0xfff6e0 })); h.position.set(s * 0.9, -0.9, -5.33); TRAIN.add(h); }
  const hl = new THREE.SpotLight(0xfff0d8, 80, 30, 0.5, 0.5, 1.3); hl.position.set(0, -0.6, -5.5); hl.target.position.set(0, -1, -20); TRAIN.add(hl); TRAIN.add(hl.target); }
// taxis
function taxi() { const g = new THREE.Group(); scene.add(g); const body = new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.3, metalness: 0.4 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 4.2), body); b.position.y = 0.62; g.add(b);
  const c = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 2.1), new THREE.MeshStandardMaterial({ color: 0x0a0c12, roughness: 0.1, metalness: 0.8 })); c.position.set(0, 1.2, 0.15); g.add(c);
  const roofS = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.3), new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xfff0b0, emissiveIntensity: 0.45 })); roofS.position.set(0, 1.57, 0.15); g.add(roofS);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.1, 4.0), new THREE.MeshStandardMaterial({ color: 0x111111 })); ch.position.set(0, 0.7, 0); g.add(ch);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: 0xfff4e0 })); h.position.set(s * 0.6, 0.68, -2.12); g.add(h);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: 0xff2020 })); t.position.set(s * 0.6, 0.72, 2.12); g.add(t);
    for (const zz of [-1.35, 1.35]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.6), new THREE.MeshStandardMaterial({ color: 0x08080a })); w.position.set(s * 0.86, 0.3, zz); g.add(w); } }
  return g; }
const TAXIS = [taxi(), taxi(), taxi(), taxi()];
// sky: dusk gradient


// sky: day cycle (morning -> noon -> sunset), sun disc + glow
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uSun: { value: new THREE.Vector3(1, 0.3, 0) }, uU: { value: 0 } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z = gl_Position.w*0.99999; }',
  fragmentShader: `uniform vec3 uSun; uniform float uU; varying vec3 vD;
    void main(){ vec3 d = normalize(vD); float y = max(d.y, -0.05);
      float m = clamp(uU*2.0, 0.0, 1.0), s = clamp(uU*2.0-1.0, 0.0, 1.0);
      vec3 hor = mix(mix(vec3(1.0,0.84,0.66), vec3(0.80,0.88,0.97), m), vec3(1.0,0.52,0.26), s);
      vec3 zen = mix(mix(vec3(0.42,0.62,0.92), vec3(0.28,0.52,0.92), m), vec3(0.22,0.24,0.50), s);
      vec3 c = mix(hor, zen, smoothstep(0.0, 0.45, y));
      float g = max(dot(d, normalize(uSun)), 0.0); vec3 sc = mix(vec3(1.0,0.9,0.75), vec3(1.0,0.6,0.3), s);
      c += sc * (pow(g, 8.0) * 0.35 + pow(g, 80.0) * 0.6) + sc * smoothstep(0.9995, 0.9997, g) * 3.0;
      // a few soft clouds
      vec2 q = d.xz / max(d.y, 0.08) * 0.6; float cl = sin(q.x*1.7+sin(q.y*1.3))*sin(q.y*2.1+q.x*0.5); cl = smoothstep(0.55, 0.95, cl) * smoothstep(0.03, 0.2, y);
      c = mix(c, mix(vec3(1.0), vec3(1.0,0.7,0.55), s) * (0.95 - 0.2*s), cl * 0.55);
      gl_FragColor = vec4(c, 1.0); }` })); scene.add(sky); sky.renderOrder = -2;
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
{ const c = sun.shadow.camera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -26; c.near = 1; c.far = 160; } sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
const hemi = new THREE.HemisphereLight(0xb8c8e8, 0x6a5a50, 0.9); scene.add(hemi);
// manhole with steam plume (the camera comes out of it)
{ const mh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0x3a3a3e, metalness: 0.6, roughness: 0.5 })); mh.position.set(-1.4, 0.02, -4.0); mh.receiveShadow = true; scene.add(mh); }
const PLUME_N = 160; const plume = cubes(PLUME_N, 0.22, new THREE.MeshStandardMaterial({ color: 0xf4f4f8, transparent: true, opacity: 0.32, depthWrite: false, roughness: 1 }));
function updPlume(t) { const k = 0.35 + 0.65 * (1 - smooth(15.5, 19, t)); for (let i = 0; i < PLUME_N; i++) { const ph = (t * 0.28 + hash(i)) % 1;
  _o.position.set(-1.4 + Math.sin(ph * 5 + i) * 0.25 * (1 + ph * 3), ph * 4.5, -4.0 + Math.cos(ph * 4 + i * 2) * 0.25 * (1 + ph * 3)); _o.rotation.set(ph * 2, i, ph);
  _o.scale.setScalar(Math.max(0.0001, (0.6 + ph * 3.2) * (1 - ph) * k * (0.7 + hash(i * 3) * 0.6))); _o.updateMatrix(); plume.setMatrixAt(i, _o.matrix); } plume.instanceMatrix.needsUpdate = true; }

for (const [x, y, z, i] of [[0, 7, -83, 45], [-8, 6, -97, 35], [8, 6, -78, 35]]) { const L = new THREE.PointLight(0xffc890, i, 24, 1.2); L.position.set(x, y, z); scene.add(L); }
