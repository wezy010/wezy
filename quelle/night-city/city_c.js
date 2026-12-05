
// ======================= SIGNS =======================
const FONT = "'Inter Display'";
const NE = (o) => word(o.txt, { font: FONT, px: 20, depth: 2, neon: true, board: true, emi: 3.2, lk: 25, ...o });
// L1 on the end building facade
NE({ txt: 'THE CITY', col: 0x3fe6ff, pos: V(0, 13.4, -29.8), vs: 0.1, tin: 1.0, tout: 16.0, lk: 40 });
NE({ txt: 'SLEEPS', col: 0x3fe6ff, pos: V(0, 10.9, -29.8), vs: 0.1, tin: 1.6, tout: 16.0, lk: 40 });
// L2 above a shop on the left
NE({ txt: "BUT I DON'T", col: 0xff3fa8, pos: V(-SW + 0.35, 4.7, -2.2), rot: [0, Math.PI / 2, 0], vs: 0.05, tin: 9.0, tout: 16.0 });
// L3 rooftop billboard on the end building
{ const bm = new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.6, roughness: 0.4 });
  for (const x of [-5, 0, 5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 0.3), bm); l.position.set(x, 19.2, -31.5); scene.add(l); } }
NE({ txt: 'EVERY LIGHT', col: 0xffb02e, pos: V(0, 22.6, -31.2), vs: 0.09, tin: 17.0, tout: 23.0, lk: 80 });
// L4 above the door
NE({ txt: 'IS A DOOR', col: 0xffd47a, pos: V(-SW + 0.35, 3.85, DOORZ), rot: [0, Math.PI / 2, 0], vs: 0.04, tin: 23.5, tout: 29.0 });
// L5 gate across the street
{ const gm = new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.7, roughness: 0.35 });
  for (const x of [-6.2, 6.2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 9.6, 0.35), gm); p.position.set(x, 4.8, -24.2); scene.add(p); }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.3, 0.3), gm); bar.position.set(0, 9.6, -24.2); scene.add(bar); }
NE({ txt: 'KEEP WALKING', col: 0x4dffb0, pos: V(0, 8.2, -24.0), vs: 0.064, tin: 29.0, tout: 999, lk: 50 });
// L6 on the tower crown
NE({ txt: 'THE NIGHT IS YOURS', col: 0xff7ae0, pos: V(0, 41.0, -80.9), vs: 0.13, tin: 36.5, tout: 999, lk: 150, emi: 3.6 });

// ======================= CAMERA =======================
const SEGS = [
  [[0, V(0.8, 2.2, 15.0), V(-1.2, 7.5, -30)], [8, V(0.6, 2.4, 11.0), V(-0.6, 8.6, -30)]],
  [[8, V(4.6, 2.0, 0.6), V(-5, 3.7, -2.2)], [16, V(4.6, 2.0, -1.6), V(-5, 3.7, -2.2)]],
  [[16, V(-3.0, 0.7, -2.0), V(-1, 12, -31)], [19, V(-3.0, 0.65, -2.3), V(-0.5, 15.5, -31)], [22, V(-3.0, 0.6, -2.6), V(0, 17.0, -31)]],
  [[22, V(2.7, 1.9, DOORZ), V(-5, 2.5, DOORZ)], [28, V(2.2, 1.95, DOORZ - 0.2), V(-5, 2.6, DOORZ)]],
  [[28, V(0.2, 6.0, 0.0), V(0, 6.5, -24)], [32, V(0.6, 9.0, 2.5), V(0, 7.0, -24)], [36, V(1.0, 12.0, 5.0), V(0, 7.4, -24)]],
  [[36, V(0, 29.0, -6.0), V(0, 38, -82)], [40, V(0, 31.5, -11.0), V(0, 40, -82)], [44, V(0, 34.0, -16.0), V(0, 41, -82)]],
];
const FOV = [40, 48, 56, 46, 50, 42];
function yawPitch(p, t) { const d = t.clone().sub(p); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()]; }
for (const s of SEGS) { let prev = null; for (const k of s) { const [y, pi, dist] = yawPitch(k[1], k[2]); let yy = y; if (prev !== null) { while (yy - prev > Math.PI) yy -= 2 * Math.PI; while (yy - prev < -Math.PI) yy += 2 * Math.PI; } prev = yy; k.push(yy, pi, dist); } }
const ease = u => u * u * (3 - 2 * u);
function segVal(s, b, get) { let i = 0; while (i < s.length - 2 && b > s[i + 1][0]) i++; const a = s[i], c = s[i + 1]; const u = clamp((b - a[0]) / (c[0] - a[0]));
  // gentle: ease only at the ends of a segment
  const uu = s.length === 2 ? lerp(u, ease(u), 0.5) : u; return lerp(get(a), get(c), uu); }
function camAt(b) { const si = Math.max(0, SEGS.findIndex(s => b >= s[0][0] && b < s[s.length - 1][0])); const s = SEGS[si < 0 ? SEGS.length - 1 : si];
  return { si, P: V(segVal(s, b, k => k[1].x), segVal(s, b, k => k[1].y), segVal(s, b, k => k[1].z)), yaw: segVal(s, b, k => k[3]), pitch: segVal(s, b, k => k[4]), dist: segVal(s, b, k => k[5]) }; }

// ======================= POST =======================
const rtc = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rtc);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0003, maxblur: 0.004 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.5, 0.5, 0.7); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; vec3 c=texture2D(tDiffuse,vUv).rgb; c = mix(c, c*vec3(0.92,0.98,1.08), 0.5); c = (c-.5)*1.08+.5;
      c *= 1.0 - dot(d,d)*0.9; c += (h(vUv*1000.0+uT)-.5)*0.02; c *= 1.0-uFade; gl_FragColor=vec4(c,1.0); }` });
composer.addPass(grade);

// ======================= WALKER PATH =======================
// [beat, x, z, yaw]; walking when position changes between keys
const WP = [[0, -3.9, 6.0, Math.PI], [18, -3.9, -8.0, Math.PI], [22.6, -3.9, -8.0, Math.PI], [23.9, -4.45, DOORZ - 0.35, -Math.PI / 2], [26.2, -4.45, DOORZ - 0.35, -Math.PI / 2],
  [27.2, -3.9, -8.3, -Math.PI * 1.0 + 2 * Math.PI], [30.8, -3.9, -8.3, Math.PI], [44, -3.9, -19.5, Math.PI]];
function walkerAt(b) { let i = 0; while (i < WP.length - 2 && b > WP[i + 1][0]) i++; const a = WP[i], c = WP[i + 1]; const u = clamp((b - a[0]) / (c[0] - a[0]));
  const moving = Math.hypot(c[1] - a[1], c[2] - a[2]) > 0.01; let ya = a[3], yc = c[3]; while (yc - ya > Math.PI) yc -= 2 * Math.PI; while (yc - ya < -Math.PI) yc += 2 * Math.PI;
  return { x: lerp(a[1], c[1], u), z: lerp(a[2], c[2], u), yaw: lerp(ya, yc, smooth(0, 0.35, u)), moving }; }
let distCache = []; { let d = 0, p = walkerAt(0); for (let k = 0; k <= 44 * 60; k++) { const q = walkerAt(k / 60); d += Math.hypot(q.x - p.x, q.z - p.z); distCache.push(d); p = q; } }
