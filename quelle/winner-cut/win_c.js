
// ======================= SIGNS + SHOTS (fast, 4 beats per shot) =======================
const FONT = "'Inter Display'";
function NEw(txt, width, o) { const r = rasterWord(txt, 20, FONT); return word(txt, { font: FONT, px: 20, depth: 2, neon: true, board: true, emi: 2.3, lk: 18, vs: width / r.w, ...o }); }
const PAIRS = [['ONE', 'GAME'], ['TWO', 'HEARTS'], ['ONE', 'CROWN'], ['I PLAYED', 'IT ALL'], ['YOU', 'WON'], ['THE LIGHTS', 'GO OUT'], ["I'M", 'STILL HERE'],
  ['STILL', 'STANDING'], ['NO', 'CROWN'], ['NO', 'CROWD'], ['JUST', 'ME'], ['AND THE', 'NIGHT'], ['NEXT', 'ROUND']];
const COLS = [0x3fe6ff, 0xff3fa8, 0xffb02e, 0x4dffb0, 0xb07aff, 0xff5a4a, 0x7ad8ff];
const TYPES = ['L', 'over', 'R', 'road', 'high'];
const SHOTS = [];
PAIRS.forEach(([w1, w2], i) => {
  const b0 = i * 4; const ty = TYPES[i % 5]; const z = 17 - i * 3.4; const col = COLS[i % COLS.length];
  let S, rot, n, w, cs, ce; const up = V(0, 1, 0);
  if (ty === 'L') { S = V(-SW + 0.3, 4.2, z); rot = [0, Math.PI / 2, 0]; n = V(1, 0, 0); w = 5.2; cs = S.clone().add(V(8.5, -1.6, 4.5)); ce = S.clone().add(V(6.2, -1.2, 0.8)); }
  if (ty === 'R') { S = V(SW - 0.3, 4.2, z); rot = [0, -Math.PI / 2, 0]; n = V(-1, 0, 0); w = 5.2; cs = S.clone().add(V(-8.5, -1.6, 4.5)); ce = S.clone().add(V(-6.2, -1.2, 0.8)); }
  if (ty === 'over') { S = V(0, 6.6, z); rot = [0, 0, 0]; n = V(0, 0, 1); w = 6.4; cs = S.clone().add(V(-2.0, -3.6, 12)); ce = S.clone().add(V(0.6, -2.4, 7.2)); }
  if (ty === 'road') { S = V(0, 0.06, z); rot = [-Math.PI / 2, 0, 0]; n = V(0, 1, 0); w = 4.8; cs = S.clone().add(V(0.5, 10.5, 3.6)); ce = S.clone().add(V(0, 6.8, 1.2)); }
  if (ty === 'high') { S = V(0, 15.5, z - 6); rot = [0, 0, 0]; n = V(0, 0, 1); w = 9; cs = S.clone().add(V(4, -3, 15)); ce = S.clone().add(V(-1.5, -1.5, 10)); }
  // two stacked lines: offset along the sign's local up
  const lu = ty === 'road' ? V(0, 0, -1) : V(0, 1, 0);
  const s1 = S.clone().add(lu.clone().multiplyScalar(w * 0.17)), s2 = S.clone().add(lu.clone().multiplyScalar(-w * 0.17));
  const lw = (t) => Math.min(w, w * t.length / 6 + 1.6);
  NEw(w1, lw(w1), { col, pos: s1, rot, tin: b0 + 0.02, tout: 999 });
  NEw(w2, lw(w2), { col, pos: s2, rot, tin: b0 + 2.0, tout: 999 });
  if (ty === 'high' || ty === 'over') { const gm = new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.7, roughness: 0.35 });
    for (const x of [-w / 2 - 0.4, w / 2 + 0.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, S.y + 1, 0.25), gm); p.position.set(x, (S.y + 1) / 2 - (ty === 'high' ? 0 : 0), S.z - 0.3); scene.add(p); } }
  SHOTS.push({ b0, b1: b0 + 4, cs, ce, T: S.clone(), fov: ty === 'high' ? 52 : 56 });
});
// finale on the tower: I PLAY / AGAIN.
NEw('I PLAY', 13, { col: 0xff7ae0, pos: V(0, 43.5, -80.9), tin: 52.0, tout: 999, lk: 120 });
NEw('AGAIN.', 16, { col: 0xff7ae0, pos: V(0, 38.6, -80.9), tin: 54.0, tout: 999, lk: 120 });
SHOTS.push({ b0: 52, b1: 60, cs: V(0, 26, 4), ce: V(0, 35, -40), T: V(0, 41, -82), fov: 44 });
function camAt(b) {
  let si = SHOTS.findIndex(s => b >= s.b0 && b < s.b1); if (si < 0) si = SHOTS.length - 1; const s = SHOTS[si];
  const u = clamp((b - s.b0) / (s.b1 - s.b0)); const e = si === SHOTS.length - 1 ? ease(u) : 1 - Math.pow(1 - u, 1.6);
  const P = s.cs.clone().lerp(s.ce, e); const [yaw, pitch, dist] = yawPitch(P, s.T);
  // whip in/out around the cut (in beats)
  const tb = b - s.b0, te = s.b1 - b; let wy = 0, roll = 0;
  if (si > 0 && tb < 0.35) { const k = 1 - tb / 0.35; wy -= k * k * 0.9; roll -= k * k * 0.25; }
  if (si < SHOTS.length - 1 && te < 0.3) { const k = 1 - te / 0.3; wy += k * k * 0.9; roll += k * k * 0.25; }
  return { si, P, yaw: yaw + wy, pitch, dist, roll, fov: s.fov };
}
function yawPitch(p, t) { const d = t.clone().sub(p); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()]; }
const ease = u => u * u * (3 - 2 * u);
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
const WP = [[0, -3.9, 20.0, Math.PI], [60, -3.9, -26.0, Math.PI]];
function walkerAt(b) { const u = clamp(b / 60); return { x: -3.9, z: lerp(20, -26, u), yaw: Math.PI, moving: true }; }
let distCache = []; { let d = 0, p = walkerAt(0); for (let k = 0; k <= 60 * 60; k++) { const q = walkerAt(k / 60); d += Math.hypot(q.x - p.x, q.z - p.z); distCache.push(d); p = q; } }
