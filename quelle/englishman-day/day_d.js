
// ======================= ANIMATION =======================
function walkPose(P, ph, wk, extra = {}) { const sw = Math.sin(ph) * 0.5 * wk;
  pose(P, { hy: 0.82 + Math.abs(Math.cos(ph)) * 0.03 * wk, llx: sw, lrx: -sw, slx: Math.max(0, -Math.sin(ph)) * 0.7 * wk + 0.05, srx: Math.max(0, Math.sin(ph)) * 0.7 * wk + 0.05,
    lax: -sw * 0.8, rax: sw * 0.8, laz: 0.08, raz: -0.08, lfx: -0.25, rfx: -0.25, ...extra }); }
let engDist = 0, engLast = 14;
function animate(t) {
  // diner
  { const look = smooth(4.0, 4.6, t) * (1 - smooth(6.0, 6.6, t)); const talk = smooth(10.8, 11.2, t) * (1 - smooth(13.2, 13.6, t));
    pose(ENG1, { ...SIT, lax: -0.75 - talk * 0.5 * (0.5 + 0.5 * Math.sin(t * 7)), laz: talk * 0.3, rax: -0.75, lfx: -0.75 - talk * 0.6, rfx: -0.9, nx: 0.2 - look * 0.3 - talk * 0.2 + talk * 0.08 * Math.sin(t * 9), ny: look * 0.25 - talk * 0.6 }); }
  DINERS.forEach((p, i) => { const ph = p.userData.ph; const sip = Math.max(0, Math.sin(t * 1.0 + ph * 20)) ** 6; const tk = Math.sin(t * 2.2 + ph * 9);
    pose(p, { ...SIT, lax: -0.6 - sip * 1.2, rax: -0.7 - Math.max(0, tk) * 0.3, lfx: -1.0 - sip * 0.9, rfx: -1.0, ny: Math.sin(t * 0.7 + ph * 9) * 0.35, nx: -sip * 0.3 }); });
  pose(BARISTA, { lax: -0.9, rax: -0.9, lfx: -0.6, rfx: -0.6 + Math.sin(t * 5) * 0.3, ny: Math.sin(t * 0.5) * 0.3, nx: 0.25 });
  { const puzzled = smooth(11.6, 12.0, t); WAITRESS.visible = t > 9.3; pose(WAITRESS, { lax: -1.0, lfx: -1.0, rax: -0.3 - puzzled * 0.4, rfx: -0.4 - puzzled * 1.4, nz: puzzled * 0.25, ny: -0.2, nx: 0.1 }); }
  { const s = smooth(11.3, 11.6, t) * (1 - smooth(12.9, 13.2, t)); BUBBLE.scale.setScalar(Math.max(0.0001, s * (1 + Math.sin(s * Math.PI) * 0.25))); BUBBLE.position.y = 2.25 + Math.sin(t * 3) * 0.02; }
  // toaster: pops on the word "toast"
  { const T0 = 6.6; const u = clamp((t - T0) * 3); TOASTS.forEach((m, i) => { m.position.y = 0.2 + (t >= T0 ? 0.2 + 0.03 * i + Math.sin(u * Math.PI) * 0.14 : 0); m.rotation.x = Math.sin(u * Math.PI) * 0.15 * (i ? 1 : -1); });
    TOASTER.userData.lever.position.y = t < T0 ? 0.1 : 0.22; TOASTER.userData.glow.intensity = t < T0 ? 0.5 : 0; }
  updSteam(t); updPlume(t);
  for (const p of AVE) { const w = p.userData.walk; const span = w.zmax - w.zmin; let z = w.zmin + ((w.z0 * span + w.dir * w.v * t) % span + span) % span;
    p.position.set(w.x, 0.15, z); p.rotation.y = w.dir > 0 ? 0 : Math.PI; walkPose(p, w.v * t / 0.72 * Math.PI + p.userData.ph * 6, 1); }
  { const T = TAXIS; T[0].position.set(-1.8, 0, 26 - (t - 13) * 9); T[0].visible = t > 13 && t < 22; T[1].position.set(1.8, 0, 30 - (t - 15.5) * 8); T[1].visible = t > 15.5 && t < 26;
    T[2].position.set(-1.8, 0, 18 - (t - 24) * 7); T[2].visible = t > 24 && t < 28.2; T[3].position.set(1.8, 0, -40); }
  TRAIN.visible = false;
  // street Englishman
  { const e = engAt(t); ENG2.visible = t >= 14 && t < 39; ENG2.position.set(e.x, 0.15, e.z); const tgt = e.moving || t > 30.2 ? Math.atan2(e.dx, e.dz) : Math.PI / 2;
    ENG2.rotation.y = t < 26.8 ? Math.PI : t < 27.6 ? lerp(Math.PI, Math.PI / 2, smooth(26.8, 27.6, t)) : Math.PI / 2;
    if (t > engLast) { const dt = t - engLast; engDist += e.moving ? dt * 1.25 : 0; } engLast = t; const d = e.moving ? (t - 14) * 1.25 : 0;
    const ph = (e.moving ? (t - 14) : 0) * 1.25 / 0.72 * Math.PI; const wk = e.moving ? 1 : 0;
    const tap = Math.sin(ph); // cane swings forward with the step
    walkPose(ENG2, ph, wk, { rax: -0.25 - Math.max(0, tap) * 0.35 * wk, rfx: -0.2, lax: -Math.sin(ph) * 0.4 * wk, ny: t > 27.6 && t < 30.2 ? Math.sin(t * 1.6) * 0.5 : 0 }); }
  CROSS.forEach((p, i) => { const c = p.userData.cr; const go = Math.max(0, t - 30.0 - c.delay); const x = c.x0 + c.dir * go * c.v; p.position.set(x, 0.15, c.z);
    p.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2; if (go > 0) walkPose(p, go * c.v / 0.72 * Math.PI, 1); else pose(p, { ny: Math.sin(t + i) * 0.3 }); p.visible = Math.abs(x) < 9; });
  // plaza: time-lapse crowd, the Englishman calm
  { const tau = t + 2.2 * Math.max(0, t - 36.5); for (const p of PLAZA) { const w = p.userData.walk; let x = w.x0 + w.dir * w.v * tau; x = -30 + ((x + 30) % 60 + 60) % 60;
      p.position.set(x, 0.15, w.z); p.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2; walkPose(p, w.v * tau / 0.72 * Math.PI + p.userData.ph * 6, 1.1, { nx: 0.25 }); } }
  { const tip = smooth(41.4, 41.8, t) * (1 - smooth(42.4, 42.8, t));
    pose(ENG3, { rax: -0.35, raz: -0.1, rfx: -0.25, lax: -2.4 * tip, laz: 0.25 * tip, lfx: -1.2 * tip, nx: -0.05 + tip * 0.15, ny: Math.sin(t * 0.4) * 0.25 * (1 - tip) });
    const H = ENG3.userData.hat; H.position.set(0, tip * 0.12, 0); H.rotation.x = -tip * 0.35; }
}
// day cycle
const SUN_M = V(0.85, 0.30, 0.25).normalize(), SUN_N = V(0.35, 0.92, -0.15).normalize(), SUN_S = V(0.03, 0.09, -1).normalize();
const _f = new THREE.Vector3();
function dayAt(t, cam) {
  const u = smooth(6, 24, t) * 0.5 + smooth(27, 40, t) * 0.5;
  const dir = u < 0.5 ? SUN_M.clone().lerp(SUN_N, u * 2).normalize() : SUN_N.clone().lerp(SUN_S, (u - 0.5) * 2).normalize();
  const s = clamp(u * 2 - 1); const m = clamp(u * 2);
  sun.color.setRGB(1, lerp(lerp(0.86, 0.97, m), 0.55, s), lerp(lerp(0.72, 0.92, m), 0.28, s)); sun.intensity = lerp(lerp(2.6, 3.0, m), 2.2, s);
  hemi.intensity = lerp(2.1, 1.1, s); hemi.color.setRGB(lerp(0.72, 0.55, s), lerp(0.8, 0.5, s), lerp(0.92, 0.7, s));
  cam.getWorldDirection(_f); const foc = cam.position.clone().addScaledVector(_f, 12); sun.target.position.copy(foc); sun.position.copy(foc).addScaledVector(dir, 70); sun.target.updateMatrixWorld();
  sky.material.uniforms.uSun.value.copy(dir); sky.material.uniforms.uU.value = u; sky.position.copy(cam.position);
  const fc = new THREE.Color().setRGB(lerp(lerp(0.95, 0.80, m), 0.95, s), lerp(lerp(0.85, 0.87, m), 0.6, s), lerp(lerp(0.75, 0.95, m), 0.45, s)); scene.fog.color.copy(fc); scene.background.copy(fc);
  for (const fm of FACM) fm.emissiveIntensity = 0.02 + 1.0 * smooth(38, 46, t);
}
window.renderAt = (t) => {
  const c = camAt(t); camera.position.copy(c.P); camera.rotation.order = 'YXZ'; camera.rotation.set(c.pitch, c.yaw, c.roll); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (window.DBG) { camera.position.set(...window.DBG.c); camera.lookAt(...window.DBG.t); camera.updateMatrixWorld(); }
  animate(t); updWords(t); dayAt(t, camera);
  bokeh.uniforms.focus.value = c.dist; grade.uniforms.uT.value = t;
  grade.uniforms.uWhite.value = smooth(13.1, 13.95, t) * (1 - smooth(14.0, 14.8, t));
  grade.uniforms.uFade.value = smooth(46.0, 46.6, t);
  composer.render();
};
window.SCENE = scene; window.READY = true;
