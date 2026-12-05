
// ======================= SIGNS =======================
const FONT = "'Inter Display'";
function NEw(txt, width, o) { const r = rasterWord(txt, 20, FONT); return word(txt, { font: FONT, px: 20, depth: 2, neon: true, board: true, emi: 2.3, lk: 16, vs: width / r.w, ...o }); }
const poleM = new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.7, roughness: 0.35 });
function pole(x, y0, y1, z) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, y1 - y0, 0.22), poleM); p.position.set(x, (y0 + y1) / 2, z); scene.add(p); }
// pair(text1, text2, center, rot, width, beat, color, up-vector for stacking, rotation order)
function pair(t1, t2, S, rot, w, b0, col, up = V(0, 1, 0), ord = 'XYZ') {
  const lw = (t) => Math.min(w, w * t.length / 7 + 1.4);
  NEw(t1, lw(t1), { col, pos: S.clone().add(up.clone().multiplyScalar(w * 0.16)), rot, ord, tin: b0 + 0.25 });
  NEw(t2, lw(t2), { col, pos: S.clone().add(up.clone().multiplyScalar(-w * 0.16)), rot, ord, tin: b0 + 1.5 });
}
pair('ONE', 'GAME', V(0, 5.2, 9), [0, 0, 0], 6, 0, 0x3fe6ff); pole(-3.6, 0, 6.6, 8.8); pole(3.6, 0, 6.6, 8.8); pole(0, 6.6, 6.8, 8.8);
{ const bar = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.2, 0.2), poleM); bar.position.set(0, 6.6, 8.8); scene.add(bar); }
pair('TWO', 'HEARTS', V(-5.0, 4.75, 6.6), [0, Math.PI / 2, 0], 4.2, 4, 0xff3fa8);
pair('ONE', 'CROWN', V(5.0, 8.6, 4.0), [0, -Math.PI / 2, 0], 5.0, 8, 0xffb02e);
pair('I PLAYED', 'IT ALL', V(9.2, 15.2, -5.0), [0, 0, 0], 6.4, 12, 0x4dffb0); pole(6.0, 12.2, 17, -5.3); pole(12.4, 12.2, 17, -5.3);
pair('YOU', 'WON', V(-5.0, 14.5, -3.0), [0, Math.PI / 2, 0], 5.0, 16, 0xb07aff);
pair('THE LIGHTS', 'GO OUT', V(0, 6.3, -17.5), [0, 0, 0], 6.4, 20, 0xff5a4a); pole(-3.7, 0, 7.8, -17.8); pole(3.7, 0, 7.8, -17.8);
{ const bar = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.2, 0.2), poleM); bar.position.set(0, 7.8, -17.8); scene.add(bar); }
pair("I'M", 'STILL HERE', V(-16, 5.8, -12), [0, Math.PI / 2, 0], 5.4, 24, 0x7ad8ff); pole(-16.3, 0, 7.6, -8.6); pole(-16.3, 0, 7.6, -15.4);
{ const bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 7.0), poleM); bar.position.set(-16.3, 7.6, -12); scene.add(bar); }
pair('NO CROWN', 'NO CROWD', V(-27.5, 0.07, -12), [-Math.PI / 2, Math.PI / 2, 0], 5.2, 28, 0xffd040, V(-1, 0, 0), 'YXZ');
pair('JUST ME', 'AND THE NIGHT', V(-33, 15.6, -18.2), [0, 0, 0], 7.0, 32, 0x3fe6ff); pole(-36.5, 12.2, 17.5, -18.5); pole(-29.5, 12.2, 17.5, -18.5);
pair('STILL', 'STANDING', V(-21, 23.0, -29.6), [0, 0, 0], 7.0, 36, 0xff3fa8); pole(-24.5, 19.2, 25, -29.9); pole(-17.5, 19.2, 25, -29.9);
pair('NEXT', 'ROUND', V(0, 20.8, -31.0), [0, 0, 0], 7.4, 40, 0xffb02e); pole(-3.8, 17.2, 23, -31.3); pole(3.8, 17.2, 23, -31.3);
NEw('I PLAY', 13, { col: 0xff7ae0, pos: V(0, 43.5, -80.9), tin: 52.0, lk: 100 });
NEw('AGAIN.', 16, { col: 0xff7ae0, pos: V(0, 38.6, -80.9), tin: 54.0, lk: 100 });

// ======================= PEOPLE =======================
const CROWD = [];
const PAL2 = [[0x3d6fb0, 0x2a3a5a, '#4a2c1a', '#e9b48f'], [0xb03d3d, 0x2a2a2e, '#1a1a1a', '#c98a62'], [0xd9c49a, 0x4a3a2a, '#b07030', '#f0c8a0'], [0x3d9070, 0x2a3a34, '#2a1a10', '#8a5a3a'],
  [0x8a4ab0, 0x2a2a3a, '#e0c070', '#f2c9a8'], [0xe0e0e0, 0x30343c, '#6a4020', '#d9a07a'], [0xd0803a, 0x2a2420, '#1a1210', '#a06a48']];
const UCOL = [0x2a6ad0, 0xf0c020, 0x20a080, 0xe0e0e0, 0x202024, 0x9040c0, 0xe06020];
function npc(i, o = {}) { const c = PAL2[i % PAL2.length]; const p = person({ body: c[0], legs: c[1], hair: c[2], skin: c[3], eye: '#2a2a2a', trim: c[1] }); if (o.umb !== false) umbrella(p, UCOL[i % UCOL.length]); p.userData.ph = hash(i * 9.1); CROWD.push(p); return p; }
// street walkers (main street sidewalks)
const STREET = [];
for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1; const p = npc(i); p.userData.walk = { x: side * (3.7 + hash(i * 3) * 1.0), z0: 22 - hash(i * 5) * 30, dir: hash(i * 7) < 0.5 ? 1 : -1, v: 1.0 + hash(i * 11) * 0.4 }; STREET.push(p); }
// cafe: 4 seated + barista
const SEATED = [];
for (const [z, dz, i] of [[5.0, -0.95, 11], [5.0, 0.95, 12], [9.6, -0.95, 13], [9.6, 0.95, 14]]) { const p = npc(i, { umb: false }); p.position.set(-7.2, 0.6 + 0.05 + 0.11 - 0.82, z + dz); p.rotation.y = dz < 0 ? 0 : Math.PI; SEATED.push(p); }
const BARISTA = npc(15, { umb: false }); BARISTA.position.set(-13.4, 0, 7.5); BARISTA.rotation.y = Math.PI / 2;
// balconies on R2 with people
const BALC = [];
for (const [y, z, i] of [[6.2, 7.0, 16], [9.2, 1.5, 17], [12.2, 5.0, 18]]) {
  const sl = new THREE.Mesh(vgeo(1.0, 0.2, 2.6), mat('stone')); sl.position.set(4.7, y - 0.1, z); scene.add(sl);
  for (const dz of [-1.2, 1.2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), poleM); r.position.set(4.25, y + 0.5, z + dz); scene.add(r); }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.5), poleM); rail.position.set(4.25, y + 1.0, z); scene.add(rail);
  const lt = new THREE.PointLight(0xffc890, 10, 4, 1.5); lt.position.set(4.9, y + 2.2, z); scene.add(lt);
  const p = npc(i, { umb: false }); p.position.set(4.75, y, z + (hash(i) - 0.5)); p.rotation.y = -Math.PI / 2; BALC.push(p); }
// rooftop R3 (top 12.2): two sitting on the edge, one standing with phone
const ROOF = [];
for (const [z, i] of [[-3.6, 19], [-6.4, 20]]) { const p = npc(i, { umb: false }); p.position.set(5.45, 12.2 + 0.11 - 0.82, z); p.rotation.y = -Math.PI / 2; ROOF.push(p); }
const PHONE = npc(21, { umb: false }); PHONE.position.set(8.5, 12.2, -3.0); PHONE.rotation.y = -2.3;
{ const ph = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.02), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); PHONE.userData.fR.add(ph); ph.position.set(0, -0.38, 0.1); }
// crosswalk crowd waiting at the cross street (x -6..-12)
const WAIT = [];
for (let i = 0; i < 9; i++) { const north = i < 5; const p = npc(22 + i); p.position.set(-6.4 - i % 5 * 1.25 - hash(i) * 0.4, 0.15, north ? -8.5 + hash(i * 3) * 0.3 : -15.5 - hash(i * 3) * 0.3); p.rotation.y = north ? Math.PI : 0; WAIT.push(p); }
// tower top: the red-umbrella walker in the end
const TOWER_TOP = V(0, 45.2, -84.5);

// ======================= CAMERA (one continuous flight) =======================
const AB = [ // [A pos, B pos, target] per 4-beat pair: A at b0, B at b0+2.8
  [V(3.2, 3.0, 20.5), V(0.8, 4.4, 15.4), V(0, 5.2, 9)],
  [V(2.8, 2.9, 11.8), V(2.4, 4.4, 6.4), V(-5.0, 4.75, 6.6)],
  [V(-3.0, 6.4, 8.4), V(-0.8, 7.9, 4.9), V(5.0, 8.6, 4.0)],
  [V(5.2, 16.8, 6.0), V(8.6, 18.2, 4.2), V(9.2, 15.2, -5.0)],
  [V(5.4, 17.2, 1.2), V(1.4, 14.2, -2.2), V(-5.0, 14.5, -3.0)],
  [V(2.0, 9.0, -6.6), V(0.5, 6.0, -9.6), V(0, 6.3, -17.5)],
  [V(-4.8, 4.2, -12.4), V(-10.2, 4.6, -12.0), V(-16, 5.8, -12)],
  [V(-19.5, 2.6, -12.0), V(-23.2, 6.4, -12.0), V(-27.5, 0.07, -12)],
  [V(-29.5, 10.0, -10.6), V(-33.0, 15.0, -10.2), V(-33, 15.6, -18.2)],
  [V(-25.0, 20.0, -18.5), V(-21.0, 22.6, -21.4), V(-21, 23.0, -29.6)],
  [V(-6.0, 23.0, -21.0), V(-0.6, 21.6, -24.2), V(0, 20.8, -31)],
];
const KEYS = [];
AB.forEach(([A, Bp, T], i) => { KEYS.push([i * 4, A, T]); KEYS.push([i * 4 + 2.8, Bp, T]); });
KEYS.push([46, V(0, 30, -42), V(0, 39, -82)], [52, V(0, 39.6, -60), V(0, 41, -82)], [56, V(0, 40.5, -62), V(0, 41.5, -82)], [60, V(0, 41.0, -63.5), V(0, 41.5, -82)]);
function herm(keys, b, get) {
  let i = 0; while (i < keys.length - 2 && b > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0]; const u = clamp((b - t0) / (t1 - t0)); const dt = t1 - t0;
  const p1 = get(k1), p2 = get(k2), p0 = get(k0), p3 = get(k3);
  const m1 = k0 === k1 ? 0 : (p2 - p0) / (k2[0] - k0[0]) * dt, m2 = k3 === k2 ? 0 : (p3 - p1) / (k3[0] - k1[0]) * dt;
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}
// per key: yaw/pitch toward its target (unwrapped), so the look direction is interpolated, not the target point
{ let prev = null; for (const k of KEYS) { const d = k[2].clone().sub(k[1]); let y = Math.atan2(-d.x, -d.z); if (prev !== null) { while (y - prev > Math.PI) y -= 2 * Math.PI; while (y - prev < -Math.PI) y += 2 * Math.PI; } prev = y; k.push(y, Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()); } }
function camAt(b) {
  const P = V(herm(KEYS, b, k => k[1].x), herm(KEYS, b, k => k[1].y), herm(KEYS, b, k => k[1].z));
  const yaw = herm(KEYS, b, k => k[3]), pitch = herm(KEYS, b, k => k[4]), dist = herm(KEYS, b, k => k[5]);
  const yaw2 = herm(KEYS, Math.min(60, b + 0.15), k => k[3]); const roll = clamp(-(yaw2 - yaw) / 0.15 * 0.09, -0.3, 0.3);
  return { P, yaw, pitch, roll, dist, fov: 58 };
}
// ======================= POST =======================
const rtc = new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rtc);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.00025, maxblur: 0.004 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SS, H * SS), 0.55, 0.5, 0.72); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; vec3 c=texture2D(tDiffuse,vUv).rgb; c = mix(c, c*vec3(0.93,0.98,1.07), 0.5); c = (c-.5)*1.08+.5;
      c *= 1.0 - dot(d,d)*0.85; c += (h(vUv*1000.0+uT)-.5)*0.014; c *= 1.0-uFade; gl_FragColor=vec4(c,1.0); }` });
composer.addPass(grade);
