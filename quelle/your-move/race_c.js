// time remap: slow motion right after big hits, faster just before (net zero drift)
const SIG = 0.22, AMP = 0.72;
const spd = b => 1 + RAMPS.reduce((s, h) => s + AMP * (Math.exp(-(((b - h + 0.5) / SIG) ** 2)) - Math.exp(-(((b - h - 0.3) / SIG) ** 2))), 0);
const REMAP = []; { let sb = 0; for (let i = 0; i <= 100 * 400; i++) { REMAP.push(sb); sb += spd(i / 400) / 400; } }
const sceneBeat = b => { const i = Math.min(REMAP.length - 2, Math.floor(b * 400)); return lerp(REMAP[i], REMAP[i + 1], b * 400 - i); };
window.videoBeatOf = sbt => { let lo = 0, hi = 99; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (sceneBeat(m) < sbt) lo = m; else hi = m; } return lo; };

const posOf = (a, b) => { const ks = K[a]; let i = 0; while (i < ks.length - 1 && ks[i + 1].b <= b) i++; const A0 = ks[i], A1 = ks[Math.min(i + 1, ks.length - 1)];
  const kk = A1 === A0 ? 0 : clamp((b - A0.b) / (A1.b - A0.b)); return [lerp(A0.x, A1.x, eOut(kk)), lerp(A0.z, A1.z, eOut(kk))]; };
function yawOf(a, key, b) { if (typeof key.yaw === 'number') return key.yaw; const o = +key.yaw.split(':')[1]; return angTo(posOf(a, b), posOf(o, b)); }
const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
function gait(F, ph, amp, run, spdN) {
  if (!run) {
    F.L.forEach((l, j) => { const p = ph + j * Math.PI; l.hip.rotation.x += -0.42 * Math.sin(p) * amp; l.knee.rotation.x += Math.max(0, Math.sin(p + 1.5)) * 0.6 * amp; l.ank.rotation.x += 0.2 * Math.sin(p + 0.5) * amp; });
    F.A.forEach((A, j) => { const p = ph + j * Math.PI; A.sh.rotation.x += 0.3 * Math.sin(p) * amp; });
    F.body.position.y += (-Math.abs(Math.cos(ph)) * 0.03 + 0.015) * amp; return; }
  const s = spdN; // 0..1 (jog..sprint)
  F.L.forEach((l, j) => { const p = ph + j * Math.PI;
    l.hip.rotation.x += (-(0.5 + 0.45 * s) * Math.sin(p) - 0.12 * s) * amp;
    l.knee.rotation.x += (0.25 + Math.max(0, Math.sin(p + 1.25)) * (1.1 + 0.9 * s)) * amp;
    l.ank.rotation.x += (0.35 * Math.sin(p + 0.9) - 0.1) * amp; });
  F.A.forEach((A, j) => { const p = ph + j * Math.PI; A.sh.rotation.x += (0.55 + 0.45 * s) * Math.sin(p) * amp * F.armK; A.el.rotation.x += 0.25 * Math.sin(p + 0.3) * amp; });
  F.body.position.y += (Math.abs(Math.sin(ph)) * (0.05 + 0.05 * s) - 0.03) * amp; F.body.rotation.x += (0.06 + 0.14 * s) * amp;
  F.torso.rotation.y += 0.12 * Math.sin(ph) * amp; F.head.rotation.y -= 0.1 * Math.sin(ph) * amp; F.body.rotation.z += 0.03 * Math.cos(ph) * amp;
}
function animate(a, b, t) {
  const F = ACT[a], ks = K[a]; let i = 0; while (i < ks.length - 1 && ks[i + 1].b <= b) i++;
  const A0 = ks[i], A1 = ks[Math.min(i + 1, ks.length - 1)];
  const span = A1.b - A0.b, kk = A1 === A0 ? 1 : clamp((b - A0.b) / span);
  const fast = span < 0.6, kp = fast ? (A1.pose === 'hit' ? eOut(kk) : eBack(kk)) : ease(kk);
  const p0 = full({ ...P[A0.pose], ...A0.o }), p1 = full({ ...P[A1.pose], ...A1.o }); const p = {};
  for (const key in p0) p[key] = lerp(p0[key], p1[key], kp);
  const bpmHz = BPM / 60;
  // character idles
  const idleP = A1 === A0 || A0.pose === A1.pose ? A0.pose : null;
  if (A0.pose === 'guard') { p.by += Math.abs(Math.sin(t * Math.PI * bpmHz)) * 0.03 - 0.02; p.ty += Math.sin(t * Math.PI * bpmHz) * 0.05; }
  if (idleP === 'hunch') { p.tz += Math.sin(t * 37) * 0.012; p.hz += Math.sin(t * 41) * 0.02; }
  if (idleP === 'think') { p.hz += Math.sin(t * 0.9) * 0.08; }
  if (idleP === 'sit') { p.hx += Math.sin(t * 0.7) * 0.04; }
  if (idleP === 'crossed') { p.hy += Math.sin(t * 0.6) * 0.15; }
  if (idleP === 'tired') { p.tx += Math.sin(t * 5) * 0.04; p.by += Math.sin(t * 5) * 0.015; }
  p.tx += Math.sin(t * 2 + a) * 0.012; p.hx += Math.sin(t * 1.3 + a) * 0.01;
  applyPose(F, p);
  const lin = A1.o.run || A1.o.walk;
  const segLen = KD[a][Math.min(i + 1, ks.length - 1)] - KD[a][i];
  const mps = span > 0 ? segLen / (span * BEAT) : 0;
  // ease speed between neighbouring run segments to avoid pops: blend amp in over the first/last 0.25 beat if neighbour is not moving
  const prevMove = i > 0 && (A0.o.run || A0.o.walk), nextMove = ks[i + 2] && (ks[i + 2].o.run || ks[i + 2].o.walk);
  let amp = lin ? 1 : 0; if (lin) { if (!prevMove) amp *= clamp(kk * span / 0.3); if (!nextMove) amp *= clamp((1 - kk) * span / 0.3 + 0.0); }
  const dist = KD[a][i] + segLen * (lin ? kk : eOut(kk));
  F.armK = A1.pose === 'lunge' ? lerp(1, 0.25, kk) : 1;
  if (lin && segLen > 0.01) gait(F, dist / (A1.o.run ? 2.5 : 1.5) * 2 * Math.PI, amp, !!A1.o.run, clamp((mps - 2.4) / 2.4));
  const x = lerp(A0.x, A1.x, lin ? kk : eOut(kk)), z = lerp(A0.z, A1.z, lin ? kk : eOut(kk));
  const y = lerp(A0.o.y ?? 0, A1.o.y ?? (A0.o.y ?? 0), ease(kk));
  F.yaw = angLerp(yawOf(a, A0, b), yawOf(a, A1, b), lin ? clamp(kk * 4) : kp);
  F.root.scale.setScalar(lerp(A0.o.sc ?? 1, A1.o.sc ?? (A0.o.sc ?? 1), ease(kk)));
  F.root.position.set(x, y + p.ry, z); F.root.rotation.set(0, F.yaw, 0);
  let op = 1; if (F.dieAt !== undefined && b > F.dieAt) op = clamp(1 - (b - F.dieAt) / (F.dieDur ?? 0.4));
  F.root.visible = op > 0.01; setOpacity(F, op < 1 ? op : 1);
}

// ---------- effects ----------
function burst(color, n = 650) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), dir = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = hash(i * 3.1 + color % 97) * 2 - 1, th = hash(i * 7.7 + 1) * Math.PI * 2, s = 0.5 + hash(i * 1.3 + 5) * 2.8, r = Math.sqrt(1 - u * u);
    dir[i * 3] = r * Math.cos(th) * s; dir[i * 3 + 1] = u * s * 0.7 + 0.5; dir[i * 3 + 2] = r * Math.sin(th) * s; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size: 0.04, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return { p, dir, n, pos, g, m };
}
ACT.forEach((F, a) => { if (F.dieAt !== undefined) F.burst = burst(TR[a].color); });
function updBurst(F, b) {
  const B = F.burst; if (!B) return; const dt = (b - F.dieAt) * BEAT;
  if (dt < 0 || dt > 2.4) { B.m.opacity = 0; return; }
  if (!B.origin) { const c = new THREE.Vector3(); F.torso.getWorldPosition(c); c.y += 0.45; B.origin = c; } const o = B.origin;
  for (let i = 0; i < B.n; i++) { const s = Math.min(dt, 0.7) + Math.max(0, dt - 0.7) * 0.12; B.pos[i * 3] = o.x + B.dir[i * 3] * s; B.pos[i * 3 + 1] = o.y + B.dir[i * 3 + 1] * s - 0.3 * dt * dt + (hash(i) - 0.5) * 0.6; B.pos[i * 3 + 2] = o.z + B.dir[i * 3 + 2] * s; }
  B.g.attributes.position.needsUpdate = true; B.m.opacity = clamp(1.3 - dt * 0.6);
}
const flashSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); scene.add(flashSpr);
const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
scene.add(ring);
