
// ======================= ANIMATION =======================
const mixQ = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, t); return o; };
const Q_SIT = { ...SIT, lax: -0.35, rax: -0.35, lfx: -1.15, rfx: -1.15, laz: 0.12, raz: -0.12 };
const Q_UP = { ...SIT, lax: -2.75, rax: -2.75, laz: 0.45, raz: -0.45, lfx: -0.15, rfx: -0.15, nx: -0.22 };
const Q_BOWL = { ...SIT, lax: -1.05, rax: -1.05, laz: -0.12, raz: 0.12, lfx: -0.75, rfx: -0.75, nx: 0.25 };
const Q_LIFT = { ...SIT, lax: -1.45, rax: -1.45, laz: -0.12, raz: 0.12, lfx: -0.45, rfx: -0.45, nx: 0.05 };
if (QUEEN.userData.robe) QUEEN.userData.robe.visible = false;
QUEEN.userData.hip.position.z = 0;
const STAND = { lax: 0, rax: 0, laz: 0.08, raz: -0.08 };
const splashEv = [[31.35, V(4.0, SEA_Y, 95.4), 1.0], [34.3, V(POOL.x, 0.1, POOL.z), 0.8]];
const wBase = new Map([[wTHEN, wTHEN.grp.position.clone()], [wTIDE, wTIDE.grp.position.clone()]]);
function animate(b, t) {
  // queen
  let q = Q_SIT;
  q = mixQ(q, Q_UP, smooth(6.3, 7.1, b) * (1 - smooth(8.9, 9.8, b)));
  q = mixQ(q, Q_BOWL, smooth(32.5, 33.5, b) * (1 - smooth(42.5, 43.8, b)));
  q = mixQ(q, Q_LIFT, smooth(37.0, 38.2, b) * (1 - smooth(40.0, 41.2, b)));
  q.ny = (q.ny || 0) + Math.sin(t * 0.7) * 0.05; q.nx = (q.nx || 0) + Math.sin(t * 0.9) * 0.02;
  pose(QUEEN, q);
  const hold = smooth(32.5, 33.5, b) * (1 - smooth(42.8, 43.8, b)), lift = smooth(37.0, 38.2, b) * (1 - smooth(40.0, 41.2, b));
  BOWL.visible = hold > 0.01; BOWL.scale.setScalar(1.45 * Math.max(0.001, hold));
  BOWL.position.set(THR.x, lerp(2.2, 2.42, lift), THR.z + lerp(0.62, 0.82, lift)); BOWL.rotation.x = lerp(0.15, 0.55, lift);
  // banquet people
  people.forEach((p, i) => { const ph = p.userData.ph; const drink = Math.max(0, Math.sin(t * 0.9 + ph * 20)) ** 6;
    pose(p, { ...SIT, lax: -0.6 - drink * 1.3, rax: -0.6, lfx: -1.0 - drink * 0.8, rfx: -1.0, ny: Math.sin(t * 0.6 + ph * 9) * 0.4, nx: Math.sin(t * 0.5 + ph * 5) * 0.08 - drink * 0.3 }); });
  // sailor: stand at bow, jump at 30.7, sink
  {
    const jb = 30.7;
    if (b < jb) { SAILOR.position.set(0.9, SEA_Y + 1.52, 95.2); SAILOR.rotation.set(0, Math.PI + 0.25 + Math.sin(t * 0.5) * 0.1, 0); pose(SAILOR, { ...STAND, nx: -0.15, lax: Math.sin(t) * 0.05, rax: -0.2 }); }
    else if (b < 31.35) { const u = (b - jb) / 0.65; SAILOR.position.set(lerp(0.9, 4.0, u), SEA_Y + 1.52 + Math.sin(u * Math.PI) * 1.3 - u * 1.6, lerp(95.2, 95.4, u)); SAILOR.rotation.set(-u * 1.2, Math.PI * 0.5, 0); pose(SAILOR, { lax: -3, rax: -3, laz: 0.2, raz: -0.2, nx: 0.3 }); }
    else { const u = clamp((b - 31.35) / 1.8); SAILOR.position.set(4.0 + u * 0.2, SEA_Y - 0.6 - Math.sqrt(u) * 6.5, 95.4); SAILOR.rotation.set(-1.4 + u * 0.4, Math.PI * 0.5 + u * 0.6, u * 0.3); pose(SAILOR, { lax: -2.9 + u * 0.4, rax: -2.6, laz: 0.3, raz: -0.3, llx: 0.3 * Math.sin(t * 3), lrx: -0.3 * Math.sin(t * 3) }); }
  }
  // faller into the pool
  FALLER.visible = b > 32.9 && b < 34.36;
  if (FALLER.visible) { const u = clamp((b - 33.0) / 1.3); FALLER.position.set(POOL.x + 0.1, 7.6 - u * u * 7.6 - 0.9, POOL.z - 0.4); FALLER.rotation.set(Math.PI * 0.5 - 0.3, 0, u * 1.6);
    pose(FALLER, { lax: -2.9, rax: -2.7, laz: 0.4, raz: -0.4, llx: Math.sin(u * 9) * 0.3, lrx: -Math.sin(u * 9) * 0.3, slx: 0.4, srx: 0.3, nx: -0.4 }); }
  // splashes
  let si = 0;
  for (let i = 0; i < SPL_N; i++) {
    let vis = false; for (const [eb, P, s] of splashEv) { const dt = (b - eb) * BEAT; if (dt > 0 && dt < 1.6) { const a = hash(i) * 6.28, v = (2.2 + hash(i * 3) * 3.5) * s, r = (0.6 + hash(i * 5) * 1.4) * s;
      _o.position.set(P.x + Math.cos(a) * r * dt * 1.2, P.y + v * dt - 4.9 * dt * dt, P.z + Math.sin(a) * r * dt * 1.2); _o.rotation.set(i, i * 2, 0); _o.scale.setScalar(Math.max(0.01, 1 - dt / 1.6) * (0.6 + hash(i * 7))); vis = _o.position.y > P.y - 0.1; } }
    if (!vis) _o.scale.setScalar(0.0001); _o.updateMatrix(); splash.setMatrixAt(i, _o.matrix);
  }
  splash.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < BUB_N; i++) { const dt = (b - 31.4) * BEAT; const ph = (dt * 0.8 + hash(i)) % 1; const on = b > 31.4 && b < 33.2;
    _o.position.set(SAILOR.position.x + (hash(i * 3) - 0.5) * 1.6 + Math.sin(t * 3 + i) * 0.1, SAILOR.position.y + ph * 4, SAILOR.position.z + (hash(i * 5) - 0.5) * 1.6); _o.scale.setScalar(on ? 0.5 + hash(i) : 0.0001); _o.updateMatrix(); bubbles.setMatrixAt(i, _o.matrix); }
  bubbles.instanceMatrix.needsUpdate = true;
  // wave
  const rise = smooth(19.2, 20.6, b), sink = smooth(23.8, 25.6, b);
  WAVE.position.y = -13 * (1 - rise) - 14 * sink; WAVE.position.z = 80 - (b - 19) * 0.35; WAVE.visible = b > 18.5 && b < 26;
  for (const [w, p0] of wBase) w.grp.position.set(p0.x, p0.y + WAVE.position.y, p0.z + WAVE.position.z - 80);
  LCUBE.position.y = 9.3 + Math.sin(t * 0.6) * 0.15; LCUBE.material.emissiveIntensity = 0.8 + 1.4 * smooth(26, 27.5, b);
  // fire, petals, dust, candles
  updFire(t); updPetals(t); updDust(t);
  candles.forEach((c, i) => c.scale.setScalar(0.85 + 0.25 * Math.sin(t * 13 + i * 3)));
  galL.forEach((L, i) => L.intensity = 9 * (0.88 + 0.12 * Math.sin(t * 11 + i * 2.1)));
}
function envAt(b, camY) {
  const storm = smooth(19.3, 20.5, b) * (1 - smooth(23.8, 25.3, b));
  const under = camY < SEA_Y - 0.05;
  const inPal = (b >= 2.6 && b < 19.0) || b >= 33.0;
  const fogC = new THREE.Color(0x8a6050).lerp(new THREE.Color(0x35636c), storm); let den = lerp(0.0008, 0.03, storm);
  if (inPal) { fogC.set(0x2a221c); den = 0.004; }
  if (b < 2.6 || b >= 45.5) { fogC.set(0x0b0907); den = 0.012; }
  if (under) { fogC.set(0x042426); den = 0.11; }
  scene.fog.color.copy(fogC); scene.fog.density = den;
  stormDome.material.opacity = under ? 1 : storm * 0.93; stormDome.material.color.set(under ? 0x031b1d : 0x2a5862);
  stormDome.position.copy(camera.position); sky.position.copy(camera.position); sky.material.uniforms.uStorm.value = storm;
  const wu = water.material.uniforms; wu.time.value = b * BEAT * 0.6; wu.distortionScale.value = lerp(2.5, 6, storm);
  wu.waterColor.value.set(0x0c3440).lerp(new THREE.Color(0x1a5560), storm); wu.sunColor.value.set(0xffc890).multiplyScalar(1 - storm * 0.85);
  water.visible = b >= 18.4 && b < 33.0;
  sunL.intensity = lerp(4.0, 0.6, storm); hemi.intensity = inPal ? 0.45 : lerp(0.6, 0.9, storm);
  hemi.color.set(inPal ? 0xffe8d0 : 0xffa880).lerp(new THREE.Color(0x9ac0c8), storm);
  throneL.intensity = 110; hallFill.intensity = 16;
  grade.uniforms.uWarm.value = inPal ? 0.3 : 0.6 * (1 - storm);
  renderer.toneMappingExposure = under ? 1.3 : (b < 2.6 || b >= 45.5) ? 1.0 : inPal ? 0.9 : lerp(0.9, 1.1, storm);
}
window.renderAt = (t) => {
  const b = t / BEAT;
  const c = camAt(b); placeCam(camera, c, ROLL(b)); camera.fov = 50; camera.updateProjectionMatrix();
  if (window.DBG) { camera.position.set(...window.DBG.c); camera.lookAt(...window.DBG.t); }
  animate(b, t); updWords(b); envAt(b, camera.position.y);
  bokeh.uniforms.focus.value = c.dist; bokeh.uniforms.aperture.value = (b > 36.5 && b < 40) ? 0.0016 : (b > 33 && b < 35) ? 0.0004 : 0.0007;
  grade.uniforms.uT.value = t;
  if (b < 2.6 || b >= 45.5) { // render the painting (palace from the portal pose)
    const wasV = water.visible; water.visible = false; const fogd = scene.fog.density, fogc = scene.fog.color.clone(); scene.fog.density = 0.004; scene.fog.color.set(0x2a221c);
    portalCam.position.copy(PORTAL.p); portalCam.lookAt(PORTAL.t); portalCam.updateMatrixWorld();
    GAL.visible = false; renderer.setRenderTarget(RT); renderer.render(scene, portalCam); renderer.setRenderTarget(null); GAL.visible = true;
    scene.fog.density = fogd; scene.fog.color.copy(fogc); water.visible = wasV;
  }
  composer.render();
};
window.READY = true;
