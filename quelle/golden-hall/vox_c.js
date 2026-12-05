
// ======================= SEA =======================
import { Water } from 'three/addons/objects/Water.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
const SEA_Y = -8;
const SUN_DIR = V(-0.55, 0.05, -1).normalize();
const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uSun: { value: SUN_DIR.clone() }, uStorm: { value: 0 } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z = gl_Position.w*0.99999; }',
  fragmentShader: `uniform vec3 uSun; uniform float uStorm; varying vec3 vD;
    void main(){ vec3 d = normalize(vD); float h = d.y; float s = max(dot(d, uSun), 0.0);
      vec3 top = vec3(0.10,0.16,0.38), mid = vec3(0.85,0.42,0.42), hor = vec3(2.2,1.0,0.42);
      vec3 c = mix(hor, mid, smoothstep(0.0, 0.16, h)); c = mix(c, top, smoothstep(0.12, 0.6, h));
      c += vec3(3.0,1.6,0.6) * pow(s, 24.0) * 1.2 + vec3(12.0,8.0,4.0) * smoothstep(0.9993, 0.9997, s) + vec3(1.2,0.5,0.2) * pow(s, 4.0) * 0.6;
      if (h < 0.0) c = mix(hor*0.6, vec3(0.05,0.08,0.12), smoothstep(0.0,-0.2,h));
      c = mix(c, vec3(0.16,0.32,0.36), uStorm);
      gl_FragColor = vec4(c, 1.0); }` }));
scene.add(sky); sky.renderOrder = -2;
sunL.position.copy(SUN_DIR).multiplyScalar(120).add(V(0, 0, 100)); sunL.target.position.set(0, -6, 95); sunL.color.set(0xffb070);
Object.assign(sunL.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 260 });
const stormDome = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.MeshBasicMaterial({ color: 0x24525c, side: THREE.BackSide, transparent: true, opacity: 0, fog: false, depthWrite: false }));
scene.add(stormDome); stormDome.renderOrder = -1;
const waterNormals = (() => {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); const id = g.createImageData(n, n);
  const waves = []; for (let k = 0; k < 14; k++) waves.push([Math.round((hash(k) - 0.5) * 16), Math.round((hash(k * 3) - 0.5) * 16), hash(k * 7) * 6.28, 1 / (1 + k * 0.4)]);
  const hgt = (x, y) => waves.reduce((s, [a, b, p, w]) => s + Math.sin(2 * Math.PI * (a * x + b * y) / n + p) * w, 0);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1); const v = V(-dx * 2, -dy * 2, 1).normalize(); const i = (y * n + x) * 4;
    id.data[i] = (v.x * .5 + .5) * 255; id.data[i + 1] = (v.y * .5 + .5) * 255; id.data[i + 2] = (v.z * .5 + .5) * 255; id.data[i + 3] = 255; }
  g.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
scene.fog = new THREE.FogExp2(0x9a8a80, 0.002);
const water = new Water(new THREE.PlaneGeometry(3000, 3000), { textureWidth: 512, textureHeight: 512, waterNormals, sunDirection: SUN_DIR.clone(), sunColor: 0xffc890, waterColor: 0x0e3a44, distortionScale: 3.0, fog: true });
water.rotation.x = -Math.PI / 2; water.position.y = SEA_Y; scene.add(water);
// ---- ship (bow toward -z) ----
const SHIP = new THREE.Group(); SHIP.position.set(0, SEA_Y, 100); scene.add(SHIP);
{
  const pts = []; const L = 7;
  for (let z = -L; z <= L; z += 0.5) { const t = z / L; const half = Math.max(0.5, 2.4 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, -t) * 1.0, 2) * 0.95)) * (t > 0.7 ? 1 - (t - 0.7) * 1.2 : 1));
    for (let y = -1.5; y <= 1.5; y += 0.5) { const w = half * (0.6 + 0.4 * (y + 1.5) / 3); for (let x = -w; x <= w + 0.01; x += 0.5) { const edge = Math.abs(x) > w - 0.5 || y === -1.5; if (edge) pts.push([Math.round(x / .5) * .5, y, z, y > 1 ? 1 : 0]); } } }
  const im = new THREE.InstancedMesh(vgeo(B, B, B), mat('darkwood'), pts.length); im.castShadow = im.receiveShadow = true;
  pts.forEach(([x, y, z, top], i) => { _o.position.set(x, y + 0.25, z); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); _c.set(top ? 0xc89040 : 0xffffff); im.setColorAt(i, _c); }); SHIP.add(im);
  vb(4.2, 0.2, 13, 'wood', 0, 1.3, 0.3, SHIP); // deck y=1.5 local -> -6.5 world
  vb(0.5, 15, 0.5, 'darkwood', 0, 1.5, 0, SHIP); // main mast
  vb(7, 0.35, 0.35, 'darkwood', 0, 12.3, 0, SHIP); vb(5, 0.3, 0.3, 'darkwood', 0, 6.3, 0, SHIP);
  vb(0.35, 8.5, 0.35, 'darkwood', 0, 1.5, -6.6, SHIP); // bow pole (LET GO)
  vb(0.25, 0.25, 4, 'darkwood', 0, 3.2, -8.2, SHIP).rotation.x = -0.35; // bowsprit
  for (const z of [-5, 5]) { const l = new THREE.PointLight(0xffb060, 6, 9, 1.6); l.position.set(0, 3.2, z); SHIP.add(l); const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), new THREE.MeshBasicMaterial({ color: 0xffc070 })); m.position.copy(l.position); SHIP.add(m); }
  // railings
  for (const s of [-1, 1]) vb(0.2, 0.6, 11, 'darkwood', s * 2.1, 1.5, 0.5, SHIP);
  // crates/barrels
  vb(0.8, 0.8, 0.8, 'wood', 1.2, 1.5, 3.5, SHIP); vb(0.7, 0.7, 0.7, 'wood', 1.3, 2.3, 3.5, SHIP); vb(0.8, 0.9, 0.8, 'darkwood', -1.3, 1.5, 4.5, SHIP);
}
// sail (on -z side of mast), slightly billowed with blocks
const SAIL = new THREE.Group(); SAIL.position.set(0, 0, -0.45); SHIP.add(SAIL);
{
  const pts = []; for (let x = -3; x <= 3; x += 0.25) for (let y = 6.6; y <= 12.1; y += 0.25) pts.push([x, y, -Math.sin((x + 3) / 6 * Math.PI) * 0.5 * Math.sin((y - 6.6) / 5.5 * Math.PI)]);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.26, 0.1), new THREE.MeshStandardMaterial({ map: TX.plain, color: 0xf0e8d8, roughness: 0.9 }), pts.length); im.castShadow = true;
  pts.forEach(([x, y, z], i) => { _o.position.set(x, y, z); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); const st = Math.floor((x + 3) / 1.5) % 2; _c.set(st ? 0xffffff : 0xd8c8b0); im.setColorAt(i, _c); }); SAIL.add(im);
}
SAILOR.position.set(0.9, SEA_Y + 1.5 + 0.02, 100 - 5.2);
// voxel wave wall at z=80
const WAVE = new THREE.Group(); WAVE.position.set(0, 0, 80); scene.add(WAVE);
{
  const pts = []; for (let x = -26; x <= 26; x += 0.5) { const H = 7 + 1.6 * Math.sin(x * 0.27) + Math.sin(x * 0.61) * 0.8; const n = Math.round(H / 0.5);
    for (let k = 0; k < n; k++) { const f = k / n; const cz = -Math.pow(f, 2.6) * 3.2; for (const dz of [0, 0.5, 1.0]) if (dz < 1 || f < 0.5) pts.push([x, SEA_Y - 1 + k * 0.5, cz + dz, f]); }
    for (let j = 0; j < 3; j++) pts.push([x + (hash(x * 9 + j) - 0.5) * 0.5, SEA_Y - 1 + n * 0.5 + j * 0.3, -3.4 - j * 0.3 + hash(x + j) * 0.4, 1.2]); }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ map: TX.plain, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.93 }), pts.length);
  pts.forEach(([x, y, z, f], i) => { _o.position.set(x, y, z); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); _c.setRGB(lerp(0.05, 0.85, Math.pow(Math.min(1, f), 3)), lerp(0.32, 0.95, Math.pow(Math.min(1, f), 3)), lerp(0.36, 0.95, Math.pow(Math.min(1, f), 3))); im.setColorAt(i, _c); });
  WAVE.add(im);
}
// glowing light-cube in the sunset sky
const LCUBE = vb(8, 8, 8, 'plain', 17, 0, 62, scene, { color: 0xffe0a0, emissive: 0xffb040, emissiveIntensity: 0.9, roughness: 0.4 }, false); LCUBE.rotation.y = -0.25;
{ const wm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffb060, emissiveIntensity: 2.2 });
  for (const [x, z, h] of [[-12, 30, 22], [12, 30, 22], [-12, -10, 26], [12, -10, 26], [0, -16, 34]]) for (let y = -4; y < h - 9; y += 3.2) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.2), wm); m.position.set(x, y, z + 2.55); scene.add(m); }
  for (let x = -8; x <= 8; x += 2.2) for (const y of [-5.5, -3]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.2), wm); m.position.set(x, y, 35.1); scene.add(m); } }
// spray / splash particles
const SPL_N = 160; const splash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: 0xdff6ff, emissive: 0x3a6a70, roughness: 0.3 }), SPL_N); scene.add(splash);
const BUB_N = 90; const bubbles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: 0x9fe8e0 }), BUB_N); scene.add(bubbles);

// ======================= WORDS =======================
const GOLD = { col: 0xf3b43c, edge: 0x9a5c14 };
word('DID I', { ...GOLD, pos: V(GX, 7.25, GZ - 8.2), vs: 0.11, px: 15, tin: 1.0, tout: 45.8, glow: 0.6 });
word('DREAM', { ...GOLD, pos: V(0, 8.6, TZ + 0.3), vs: 0.16, px: 15, tin: 3.0, tout: 4.7, glow: 0.8 });
word('IT ALL', { ...GOLD, pos: V(0, 8.6, TZ + 0.3), vs: 0.16, px: 15, tin: 5.0, tout: 6.6, glow: 0.8 });
word('AWAY', { col: 0xfff0c0, edge: 0xd09030, pos: V(0, 4.6, TZ + 0.6), vs: 0.15, px: 15, tin: 7.0, tout: 9.2, glow: 1.6, emi: 0.15 });
word('WE SWORE', { col: 0xf6c450, edge: 0x9a5c14, pos: V(0, 6.4, 6.95), rot: [0, Math.PI, 0], vs: 0.1, px: 13, tin: 10.0, tout: 13.5, glow: 0.8 });
word('FOREVER', { ...GOLD, pos: V(-5.35, 4.6, 16.5), rot: [0, Math.PI / 2, 0], vs: 0.2, px: 15, tin: 12.0, tout: 16.2, glow: 0.8 });
word('NEVER', { col: 0x2a4a9a, edge: 0x14244a, pos: V(4.2, 5.2, 17.45), rot: [0, Math.PI, 0], vs: 0.09, px: 14, tin: 15.0, tout: 18.5, glow: 0.4 });
word('TO', { col: 0x2a4a9a, edge: 0x14244a, pos: V(-4.2, 6.3, 23.45), rot: [0, Math.PI, 0], vs: 0.09, px: 14, tin: 16.8, tout: 19.5, glow: 0.4 });
word('FALL', { col: 0x2a4a9a, edge: 0x14244a, pos: V(-4.2, 4.8, 23.45), rot: [0, Math.PI, 0], vs: 0.09, px: 14, tin: 17.4, tout: 19.5, glow: 0.4 });
const wTHEN = word('THEN', { col: 0xffc850, edge: 0x8a5010, emi: 0.4, pos: V(0, -3.4, 77.0), rot: [0, Math.PI, 0], vs: 0.2, px: 14, tin: 20.0, tout: 23.6, glow: 0.6 });
const wTIDE = word('THE TIDE', { col: 0xffc850, edge: 0x8a5010, emi: 0.4, pos: V(0, -5.9, 78.5), rot: [0, Math.PI, 0], vs: 0.2, px: 14, tin: 21.0, tout: 23.6, glow: 0.6 });
const wTOOK = word('TOOK US', { col: 0xb02a2a, edge: 0x5a1010, pos: V(0, SEA_Y + 9.4, 100 - 1.05), rot: [0, Math.PI, 0], vs: 0.09, px: 13, tin: 23.3, tout: 26, glow: 0.3 });
word('I HELD', { col: 0xc07a20, edge: 0x6a3a08, pos: V(17 + Math.sin(-0.25) * 4.05, 10.6, 62 + Math.cos(-0.25) * 4.05), rot: [0, -0.25, 0], vs: 0.2, px: 12, tin: 26.0, tout: 31.5, glow: 0.6 });
word('THE LIGHT', { col: 0xc07a20, edge: 0x6a3a08, pos: V(17 + Math.sin(-0.25) * 4.05, 8.0, 62 + Math.cos(-0.25) * 4.05), rot: [0, -0.25, 0], vs: 0.15, px: 12, tin: 27.3, tout: 31.5, glow: 0.6 });
word('LET', { ...GOLD, pos: V(0, SEA_Y + 7.2, 100 - 6.35), vs: 0.075, px: 13, tin: 29.0, tout: 32, glow: 1.0 });
word('GO', { ...GOLD, pos: V(0, SEA_Y + 5.8, 100 - 6.35), vs: 0.075, px: 13, tin: 30.0, tout: 32, glow: 1.0 });
word('INTO', { col: 0xffd070, edge: 0x9a5c14, pos: V(4.2, SEA_Y - 9.5, 95.5), rot: [-Math.PI / 2, 0, 0], vs: 0.13, px: 14, tin: 32.0, tout: 33.4, glow: 2.0, emi: 0.5 });
word('THE DEEP', { col: 0xffd070, edge: 0x9a5c14, pos: V(POOL.x, -0.8, POOL.z), rot: [-Math.PI / 2, 0, 0], vs: 0.055, px: 14, tin: 33.5, tout: 36.0, glow: 2.0, emi: 0.6 });
word('I SHOULD HAVE', { ...GOLD, pos: V(HALO.x, HALO.y - 0.2, HALO.z + 0.35), vs: 0.07, px: 12, tin: 36.0, tout: 41, glow: 0.8, arc: 2.0 });
const wSTAY = word('STAYED', { col: 0xfff0b0, edge: 0xb08020, pos: V(0, 0.2, 0), rot: [-Math.PI / 2, 0, 0], vs: 0.013, px: 12, tin: 38.0, tout: 42.8, glow: 1.6, emi: 0.4, parent: BOWL });
word('WHERE', { ...GOLD, pos: V(0, 8.6, TZ + 0.3), vs: 0.16, px: 15, tin: 41.0, tout: 45.5, glow: 0.8 });
word('DID WE GO', { col: 0xfff0c0, edge: 0xd09030, emi: 0.15, pos: V(0, 5.3, TZ + 0.6), vs: 0.085, px: 15, tin: 42.4, tout: 45.5, glow: 0.8 });

// ======================= CAMERA =======================
const PORTAL = { p: V(0, 3.6, 6), t: V(0, 4.0, -11) };
const PFILL = V(GX, PAINT_C.y, PAINT_C.z + (PAINT_W / 2) / Math.tan(25 * Math.PI / 180));
const SEGS = [
  [[0, V(GX, 3.3, GZ + 6.5), V(GX, 4.4, PAINT_C.z)], [1.4, V(GX + 0.25, 3.8, GZ + 1.2), V(GX, 4.25, PAINT_C.z)], [2.6, PFILL, V(GX, PAINT_C.y, PAINT_C.z)]],
  [[2.6, PORTAL.p, PORTAL.t], [4.5, V(0, 3.4, 1.8), V(0, 4.1, -11)], [6.5, V(0.35, 3.1, -2.4), V(0, 3.7, -11)], [8.3, V(0, 3.05, -4.7), V(0, 3.4, -11)],
   [9.0, V(-0.2, 3.1, -4.5), V(-8, 3.5, -4.2)], [9.6, V(-0.2, 3.3, -3.6), V(0, 3.8, 20)], [10.6, V(0, 3.5, 2.2), V(0, 5.6, 20)],
   [12.0, V(0.6, 3.4, 8.6), V(-5.4, 4.5, 16)], [13.8, V(-0.6, 3.3, 12.6), V(-5.4, 4.7, 19.5)], [15.2, V(0.8, 3.4, 12.2), V(4.2, 5.0, 17.5)],
   [16.8, V(-0.4, 3.4, 18.0), V(-4.2, 5.4, 23.5)], [18.4, V(0, 3.3, 25.5), V(0, 3.0, 40)], [19.4, V(0, 3.0, 34), V(0, 0.5, 60)],
   [20.4, V(0, -3.6, 56), V(0, -4.5, 80)], [21.6, V(0, -5.3, 66), V(0, -3.0, 80)], [22.7, V(0.5, 3.2, 75.0), V(0, -5.5, 100)],
   [24.0, V(-3.2, -2.8, 88.5), V(0, -0.8, 99)], [25.0, V(-3.4, -4.0, 93.5), V(-1.0, -2.0, 70)], [26.0, V(-1.6, -4.5, 97.5), V(-1.5, -2.2, 20)],
   [27.6, V(-1.6, -4.4, 98.6), V(13, 6, 50)], [29.0, V(-0.9, -4.6, 97.6), V(0, -1.4, 93.6)], [30.6, V(-0.5, -3.9, 96.4), V(0, -2.2, 93.6)],
   [31.5, V(2.6, -6.0, 95.6), V(4.2, -12, 95.4)], [32.4, V(4.0, -12.5, 95.9), V(4.2, -17.5, 95.4)], [33.0, V(4.1, -13.6, 95.8), V(4.2, -17.5, 95.4)]],
  [[33.0, V(0, 9.4, -3.1), V(0, 0, -3.25)], [34.6, V(0, 6.0, -3.0), V(0, 0, -3.3)], [35.8, V(0, 4.4, -4.6), V(0, 3.9, -11)], [37.2, V(0, 3.7, -5.0), V(0, 3.9, -11)],
   [38.6, V(0, 3.75, -6.2), V(0, 2.55, -8.8)], [40.0, V(0, 3.3, -5.4), V(0, 3.8, -11)], [42.2, V(0, 3.5, -0.8), V(0, 4.6, -11)], [44.2, V(0, 3.6, 4.2), V(0, 4.0, -11)], [45.5, PORTAL.p, PORTAL.t]],
  [[45.5, PFILL, V(GX, PAINT_C.y, PAINT_C.z)], [46.7, V(GX + 0.25, 3.8, GZ + 1.2), V(GX, 4.25, PAINT_C.z)], [48.0, V(GX, 3.3, GZ + 6.5), V(GX, 4.4, PAINT_C.z)]],
];
const ROLL = (b) => (b > 33 && b < 35.8 ? Math.sin((b - 33) * 0.9) * 0.9 * (1 - smooth(34.6, 35.8, b)) : 0) + (b > 8.6 && b < 9.8 ? Math.sin((b - 8.6) / 1.2 * Math.PI) * -0.15 : 0) + (b > 19 && b < 23 ? Math.sin((b - 19) * 1.6) * 0.06 : 0);
function yawPitch(p, t) { const d = t.clone().sub(p); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()]; }
for (const s of SEGS) { let prev = null; for (const k of s) { const [y, pi, dist] = yawPitch(k[1], k[2]); let yy = y; if (prev !== null) { while (yy - prev > Math.PI) yy -= 2 * Math.PI; while (yy - prev < -Math.PI) yy += 2 * Math.PI; } prev = yy; k.push(yy, pi, dist); } }
function herm(keys, b, get) { // Catmull-Rom on non-uniform times
  let i = 0; while (i < keys.length - 2 && b > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0]; const u = clamp((b - t0) / (t1 - t0)); const dt = t1 - t0;
  const p1 = get(k1), p2 = get(k2), p0 = get(k0), p3 = get(k3);
  const m1 = k0 === k1 ? 0 : (p2 - p0) / (k2[0] - k0[0]) * dt, m2 = k3 === k2 ? 0 : (p3 - p1) / (k3[0] - k1[0]) * dt;
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}
function camAt(b) {
  let s = SEGS.find(s => b >= s[0][0] && b < s[s.length - 1][0]) || SEGS[SEGS.length - 1];
  const P = V(herm(s, b, k => k[1].x), herm(s, b, k => k[1].y), herm(s, b, k => k[1].z));
  return { P, yaw: herm(s, b, k => k[3]), pitch: herm(s, b, k => k[4]), dist: herm(s, b, k => k[5]) };
}
function placeCam(cam, c, roll = 0) { cam.position.copy(c.P); cam.rotation.set(0, 0, 0, 'YXZ'); cam.rotation.order = 'YXZ'; cam.rotation.set(c.pitch, c.yaw, roll); cam.updateMatrixWorld(); }
const portalCam = new THREE.PerspectiveCamera(50, 1, 0.05, 900);

// ======================= POST =======================
const rtc = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rtc);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 8, aperture: 0.0008, maxblur: 0.008 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.45, 0.93); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 0 }, uWarm: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uWarm; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; vec3 c=texture2D(tDiffuse,vUv).rgb;
      c = mix(c, c*vec3(1.06,1.0,0.9), uWarm); c = (c-.5)*1.06+.5;
      c *= 1.0 - dot(d,d)*0.85; c += (h(vUv*1000.0+uT)-.5)*0.018; c *= 1.0-uFade; gl_FragColor=vec4(c,1.0); }` });
composer.addPass(grade);
