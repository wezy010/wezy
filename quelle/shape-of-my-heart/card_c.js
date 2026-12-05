
// ======================= PEOPLE =======================
const blkM = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: 0.5 });
// the card player: dark vest over white shirt, slick hair
const PLAYER = person({ body: 0xe8e4dc, legs: 0x202028, hair: '#1a1410', skin: '#e0b090', eye: '#2a4a3a', trim: 0x2a2a30 });
{ const v = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.5, 0.28), new THREE.MeshStandardMaterial({ color: 0x2a2026, roughness: 0.6 })); v.position.set(0, 0.36, 0); PLAYER.userData.hip.add(v);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.02), new THREE.MeshStandardMaterial({ color: 0x8a1020 })); tie.position.set(0, 0.45, 0.145); PLAYER.userData.hip.add(tie); }
PLAYER.position.set(0, 0.55 + 0.11 - 0.82, -1.15);
const chairM = new THREE.MeshStandardMaterial({ map: TX.darkwood, roughness: 0.6 });
function chair(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const s = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), chairM); s.position.y = 0.51; g.add(s);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.8, 0.07), chairM); b.position.set(0, 0.92, -0.26); g.add(b); for (const [dx, dz] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), chairM); l.position.set(dx, 0.25, dz); g.add(l); } }
chair(0, -1.15, 0); chair(-1.95, 0.1, Math.PI / 2); chair(1.95, 0.1, -Math.PI / 2);
const OPP = [person({ body: 0x3a3040, legs: 0x202028, hair: '#5a3a20', skin: '#c08860', eye: '#222', trim: 0x3a3040 }), person({ body: 0x4a4038, legs: 0x202028, hair: '#8a8a8a', skin: '#e8c0a0', eye: '#222', trim: 0x4a4038 })];
OPP[0].position.set(-1.95, 0.55 + 0.11 - 0.82, 0.1); OPP[0].rotation.y = Math.PI / 2; OPP[1].position.set(1.95, 0.55 + 0.11 - 0.82, 0.1); OPP[1].rotation.y = -Math.PI / 2;
for (const P of OPP) { const h = card('A', 'S', 0.15, 0.22, 0.003); h.material[2] = backM; h.rotation.x = -1.2; h.position.set(0, -0.36, 0.08); P.userData.fR.add(h); }
// king card in the player's right hand
const KINGC = card('K', 'H', 0.15, 0.22, 0.003); KINGC.rotation.set(-1.25, 0, 0); KINGC.position.set(0, -0.38, 0.1); PLAYER.userData.fR.add(KINGC);
// giant world people
const SOLDIER = person({ body: 0x2a3a2a, legs: 0x1a2018, hair: '#2a1a10', skin: '#d8a880', eye: '#222', trim: 0x8a7a40 });
{ const helm = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.2, 0.54), new THREE.MeshStandardMaterial({ color: 0x5a6a50, metalness: 0.5, roughness: 0.4 })); helm.position.y = 0.52; SOLDIER.userData.head.add(helm);
  const sw = new THREE.Group(); const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 0.025), new THREE.MeshStandardMaterial({ color: 0xd8dce4, metalness: 1, roughness: 0.15 })); blade.position.y = -1.05; sw.add(blade);
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: 0xb08a30, metalness: 0.8, roughness: 0.3 })); hilt.position.y = -0.38; sw.add(hilt); SOLDIER.userData.fR.add(sw); }
SOLDIER.scale.setScalar(1.5); SOLDIER.position.copy(gp(0, 0.24, 1.0));
const WARRIORS = [0, 1].map(i => { const P = person({ body: i ? 0x6a2a1a : 0x2a3a6a, legs: 0x2a2018, hair: '#2a1a10', skin: i ? '#b07850' : '#e0b890', eye: '#222', trim: 0x6a5a30 });
  const club = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), new THREE.MeshStandardMaterial({ map: TX.wood, roughness: 0.8 })); club.position.y = -0.75; P.userData.fR.add(club);
  const knob = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.28), club.material); knob.position.y = -1.2; P.userData.fR.add(knob);
  P.scale.setScalar(1.5); P.position.copy(gp(i ? 20.4 : 15.6, 0.24, -14.0)); P.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; return P; });
const BANKER = person({ body: 0x1a1a20, legs: 0x1a1a20, hair: '#3a2a1a', skin: '#e8c0a0', eye: '#222', trim: 0xe0b040 });
{ const hat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.5), blkM); hat.position.y = 0.7; BANKER.userData.head.add(hat); const br = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.66), blkM); br.position.y = 0.53; BANKER.userData.head.add(br); }
BANKER.scale.setScalar(1.5); BANKER.position.copy(gp(5.2, 0.24, -30.5)); BANKER.rotation.y = -0.5;
const JACK = person({ body: 0xb0182c, legs: 0xe8d8b0, hair: '#5a2a10', skin: '#f0c8a0', eye: '#222', trim: 0xe0a830 });
{ const cap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.6), new THREE.MeshStandardMaterial({ color: 0xb0182c })); cap.position.y = 0.58; JACK.userData.head.add(cap);
  const fe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), new THREE.MeshStandardMaterial({ color: 0xe0a830 })); fe.position.set(0.22, 0.85, -0.1); fe.rotation.z = -0.4; JACK.userData.head.add(fe); }
JACK.scale.setScalar(2.2);

// ======================= WORDS (on the sung words) =======================
const WF = "'Inter Display'";
const BILL = [];
function GW(txt, width, o) { const r = rasterWord(txt, 22, WF); const w = word(txt, { font: WF, px: 22, depth: 3, vs: width / r.w, col: 0xf2c25a, edge: 0x8a5a18, emi: 0.12, glow: 1.6, ...o }); if (o.bill) BILL.push(w); return w; }
// real table
GW('SPADES', 0.34, { pos: V(0.0, 0.815, -0.14), rot: [-Math.PI / 2, 0, 0], tin: 1.6, tout: 43.6, depth: 2 });
// giant world
GW('SWORDS', 5.0, { pos: gp(0, 0.3, 3.7), rot: [-Math.PI / 2, 0, 0], tin: 3.0, depth: 3 });
GW('SOLDIER', 3.4, { pos: gp(0, 5.2, 0.6), tin: 4.0, bill: true });
GW('CLUBS', 6.0, { pos: gp(18, 9.4, -20.6), tin: 7.5, bill: true });
GW('WEAPONS', 3.6, { pos: gp(15.2, 1.6, -11.5), tin: 8.6, bill: true });
GW('WAR', 2.6, { pos: gp(21.0, 1.6, -11.5), tin: 9.8, bill: true, col: 0xff5040, edge: 0x7a1a10 });
GW('DIAMONDS', 7.0, { pos: gp(2, 9.4, -38.6), tin: 13.0, bill: true, col: 0xff4a5a, edge: 0x7a1020 });
GW('MONEY', 3.2, { pos: gp(-0.4, 1.8, -33.5), tin: 14.3, bill: true });
GW('ART', 2.2, { pos: gp(4.6, 1.8, -33.5), tin: 15.6, bill: true });
GW('SHAPE', 5.0, { pos: gp(-14, 1.8, -45.2), tin: 18.6, bill: true });
GW('HEART', 8.0, { pos: gp(-14, 11.0, -54.2), tin: 20.0, bill: true, col: 0xff3048, edge: 0x8a1020, glow: 2.4 });
GW('JACK', 3.6, { pos: gp(-5.6, 6.5, -68.6), tin: 25.0, bill: true });
GW('DIAMONDS', 5.0, { pos: gp(5.8, 6.5, -68.6), tin: 26.3, bill: true, col: 0xff4a5a, edge: 0x7a1020 });
GW('QUEEN', 4.5, { pos: gp(11.0, 1.4, -96.2), tin: 30.4, tout: 33.2, bill: true });
GW('SPADES', 4.5, { pos: gp(16.4, 1.4, -96.2), tin: 31.7, tout: 33.2, bill: true });
// back at the table
GW('KING', 0.32, { pos: V(-0.32, 1.84, -0.85), tin: 36.5, bill: true, depth: 2 });
GW('HAND', 0.32, { pos: V(0.32, 1.84, -0.85), tin: 37.6, bill: true, depth: 2 });
GW('MEMORY', 0.62, { pos: V(0.0, 0.815, 0.62), rot: [-Math.PI / 2, 0, 0], tin: 41.8, tout: 44.4, depth: 2 });
GW('FADES', 0.5, { pos: V(0.0, 0.815, 0.86), rot: [-Math.PI / 2, 0, 0], tin: 43.2, tout: 44.7, depth: 2 });

// ======================= CAMERA (smooth, clean moves; two match cuts) =======================
const ACE = V(0.0, 0.806, 0.15), QN = V(0.42, 0.806, 0.32);
const KR1 = [ // real table: slow dolly across the table, then down onto the ace of spades
  [0.0, V(1.7, 1.45, 1.5), V(0.1, 0.85, 0.0)], [0.9, V(1.0, 1.32, 1.1), V(0.0, 0.82, 0.05)],
  [1.6, V(0.15, 1.12, 0.52), V(0.0, 0.8, 0.08)], [2.2, V(0.0, ACE.y + 0.316, ACE.z), V(0.0, 0.0, ACE.z - 0.0004)],
];
const KG = [ // giant world
  [2.2, gp(0, 14.5, 0), gp(0, 0, -0.02)], [3.2, gp(0, 10.5, 5.5), gp(0, 0, -1.5)], [4.6, gp(1.2, 4.6, 9.0), gp(0, 3.4, -2.5)], [5.9, gp(2.2, 4.0, 8.2), gp(0, 3.6, -3)],
  [7.4, gp(11.5, 3.0, -1.0), gp(18, 4.2, -19)], [8.8, gp(16.4, 3.4, -4.0), gp(18, 3.8, -18)], [11.6, gp(18.6, 3.6, -6.0), gp(18, 3.8, -18)],
  [13.0, gp(8.0, 5.0, -21.0), gp(2, 5, -38)], [14.6, gp(3.4, 4.2, -24.0), gp(2, 4.2, -37)], [16.8, gp(1.6, 3.8, -26.0), gp(2, 4.2, -37)],
  [18.4, gp(-6.0, 4.0, -40.0), gp(-14, 5.0, -54)], [20.2, gp(-11.0, 5.5, -39.5), gp(-14, 6.5, -54)], [22.2, gp(-22.0, 6.0, -43.0), gp(-14, 6.0, -54)], [23.6, gp(-25.0, 8.0, -58.0), gp(-4, 6, -66)],
  [25.0, gp(-6.0, 4.0, -58.5), gp(0, 4.5, -68)], [26.6, gp(-1.0, 4.4, -58.0), gp(0, 5.5, -69)], [27.8, gp(5.6, 3.5, -64.0), gp(5.2, 3.5, -76)], // along the card edge
  [29.2, gp(9.0, 7.0, -70.0), gp(14, 5.0, -84)], [30.6, gp(13.0, 8.5, -71.0), gp(14, 1.0, -86)], [32.2, gp(14.0, 10.0, -79.0), gp(14, 0, -89)],
  [33.6, gp(14.0, 13.0, -87.6), gp(14, 0, -89.02)], [34.6, gp(14.0, 14.5, -89.0), gp(14, 0, -89.02)],
];
const KR2 = [ // back at the table: up from the queen to the player, dolly-zoom, rise to top-down
  [34.6, V(QN.x, QN.y + 0.316, QN.z), V(QN.x, 0, QN.z - 0.0004)], [35.6, V(0.45, 1.25, 0.6), V(0.1, 1.1, -0.5)], [36.6, V(0.0, 1.42, 0.85), V(0.0, 1.4, -0.95)], [38.2, V(0.0, 1.42, 0.85), V(0.0, 1.42, -0.95)],
  [40.6, V(0.0, 1.42, -0.05), V(0.0, 1.42, -0.95)],
  [42.0, V(0.1, 1.6, 1.25), V(0.0, 0.8, 0.4)], [44.0, V(0.0, 1.9, 1.4), V(0.0, 0.8, 0.4)], [46.4, V(0.0, 2.2, 1.9), V(0.0, 0.8, 0.3)],
];
function herm(keys, b, get) {
  let i = 0; while (i < keys.length - 2 && b > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0]; const u = clamp((b - t0) / (t1 - t0)); const dt = t1 - t0;
  const p1 = get(k1), p2 = get(k2), p0 = get(k0), p3 = get(k3);
  const m1 = k0 === k1 ? 0 : (p2 - p0) / (k2[0] - k0[0]) * dt, m2 = k3 === k2 ? 0 : (p3 - p1) / (k3[0] - k1[0]) * dt;
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}
for (const KEYS of [KR1, KG, KR2]) { let prev = null; for (const k of KEYS) { const d = k[2].clone().sub(k[1]); let y = Math.atan2(-d.x, -d.z); if (prev !== null) { while (y - prev > Math.PI) y -= 2 * Math.PI; while (y - prev < -Math.PI) y += 2 * Math.PI; } prev = y; k.push(y, Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()); } }
const CUT1 = 2.2, CUT2 = 34.6;
function camAt(t) { const K = t < CUT1 ? KR1 : t < CUT2 ? KG : KR2;
  const P = V(herm(K, t, k => k[1].x), herm(K, t, k => k[1].y), herm(K, t, k => k[1].z));
  const yaw = herm(K, t, k => k[3]), pitch = herm(K, t, k => k[4]), dist = herm(K, t, k => k[5]);
  // dolly zoom (vertigo) on the player: 38.0 -> 40.6 the camera pushes in while the lens widens
  const FACE = V(0, 1.42, -0.95); const dzFov = 2 * Math.atan(0.673 / P.distanceTo(FACE)) * 180 / Math.PI;
  let fov = 52; if (t >= CUT2) { const pre = smooth(35.0, 36.4, t); fov = lerp(52, 40, pre); if (t > 38.2) fov = dzFov; if (t > 40.6) fov = lerp(dzFov, 52, smooth(40.6, 41.8, t)); }
  return { P, yaw, pitch: clamp(pitch, -1.565, 1.4), roll: 0, dist, fov, giant: t >= CUT1 && t < CUT2 }; }
// ======================= POST =======================
const rtc = new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rtc);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0002, maxblur: 0.005 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SS, H * SS), 0.4, 0.5, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; vec3 c=texture2D(tDiffuse,vUv).rgb; c = mix(c, c*vec3(1.05,1.0,0.92), 0.6); c = (c-.5)*1.08+.5;
      c *= 1.0 - dot(d,d)*1.1; c += (h(vUv*1000.0+uT)-.5)*0.014; c *= 1.0-uFade; gl_FragColor=vec4(c,1.0); }` });
composer.addPass(grade);
