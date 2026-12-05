
// ======================= ANIMATION =======================
function walkPose(P, ph, wk, extra = {}) { const sw = Math.sin(ph) * 0.5 * wk;
  pose(P, { hy: 0.82 + Math.abs(Math.cos(ph)) * 0.03 * wk, llx: sw, lrx: -sw, slx: Math.max(0, -Math.sin(ph)) * 0.7 * wk + 0.05, srx: Math.max(0, Math.sin(ph)) * 0.7 * wk + 0.05,
    lax: -sw * 0.8, rax: sw * 0.8, laz: 0.08, raz: -0.08, lfx: -0.25, rfx: -0.25, ...extra }); }
function animate(b, t) {
  // diner
  { const look = smooth(5.0, 5.6, b) * (1 - smooth(7.2, 7.8, b)); // looks up to the camera, then back to his tea
    pose(ENG1, { ...SIT, lax: -0.75, rax: -0.75, lfx: -0.75, rfx: -0.9 - Math.sin(t * 1.1) * 0.05, nx: 0.25 - look * 0.3, ny: look * 0.25 + Math.sin(t * 0.5) * 0.05 }); }
  DINERS.forEach((p, i) => { const ph = p.userData.ph; const sip = Math.max(0, Math.sin(t * 0.9 + ph * 20)) ** 6; const talk = Math.sin(t * 2.2 + ph * 9);
    pose(p, { ...SIT, lax: -0.6 - sip * 1.2, rax: -0.7 - Math.max(0, talk) * 0.3, lfx: -1.0 - sip * 0.9, rfx: -1.0, ny: Math.sin(t * 0.7 + ph * 9) * 0.35, nx: -sip * 0.3 }); });
  pose(BARISTA, { lax: -0.9, rax: -0.9, lfx: -0.6, rfx: -0.6 + Math.sin(t * 5) * 0.3, ny: Math.sin(t * 0.5) * 0.3, nx: 0.25 });
  // toaster: lever down until 9, toast pops on beat 9
  { const pop = b >= 9.0 ? 1 : 0; const k = b >= 9.0 ? Math.exp(-(b - 9.0) * BEAT * 7) * Math.cos((b - 9.0) * BEAT * 30) : 0;
    TOASTS.forEach((m, i) => { m.position.y = 0.2 + pop * (0.2 + 0.03 * i - 0.12 * k * 0) + (b >= 9 ? Math.max(0, Math.sin(Math.min(1, (b - 9) * BEAT * 4) * Math.PI)) * 0.12 : 0); m.rotation.x = b >= 9 ? Math.sin(Math.min(1, (b - 9) * BEAT * 4) * Math.PI) * 0.15 * (i ? 1 : -1) : 0; });
    TOASTER.userData.lever.position.y = b < 9 ? 0.1 : 0.22; TOASTER.userData.glow.intensity = b < 9 ? 1.2 : 0; }
  updSteam(t);
  // avenue walkers
  for (const p of AVE) { const w = p.userData.walk; const span = w.zmax - w.zmin; let z = w.zmin + ((w.z0 * span + w.dir * w.v * t) % span + span) % span;
    p.position.set(w.x, 0.15, z); p.rotation.y = w.dir > 0 ? 0 : Math.PI; walkPose(p, w.v * t / 0.72 * Math.PI + p.userData.ph * 6, 1); }
  // taxis
  { const T = TAXIS; const s = BEAT;
    T[0].position.set(-1.8, 0, 30 - (b - 15.2) * s * 13); T[0].visible = b > 15.2 && b < 30;
    T[1].position.set(1.8, 0, 30 - (b - 13) * s * 12); T[1].visible = b > 13 && b < 28;
    T[2].position.set(-1.8, 0, 10 - (b - 17) * s * 11); T[2].visible = b > 17 && b < 30;
    T[3].position.set(1.8, 0, -40); }
  // platform people idle, train passes
  PLAT.forEach((p, i) => pose(p, { lax: 0.05, rax: -0.3 * (i % 2), rfx: -1.2 * (i % 2), ny: Math.sin(t * 0.5 + i) * 0.4 + 0.6, nx: Math.sin(t * 0.3 + i) * 0.08 }));
  { const z = -14 - (b - 26.4) * BEAT * 26; TRAIN.position.set(-0.7, -4.5, z); TRAIN.visible = b > 26 && b < 34; }
  // plaza crowd hurries across; the Englishman stays calm
  for (const p of PLAZA) { const w = p.userData.walk; let x = w.x0 + w.dir * w.v * t; x = -30 + ((x + 30) % 60 + 60) % 60;
    p.position.set(x, 0.15, w.z); p.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2; walkPose(p, w.v * t / 0.72 * Math.PI * 1.15 + p.userData.ph * 6, 1.15, { nx: 0.25 }); }
  { const tip = smooth(38.2, 38.6, b) * (1 - smooth(39.3, 39.8, b));
    pose(ENG2, { rax: -0.35, raz: -0.1, rfx: -0.25, lax: -2.4 * tip, laz: 0.25 * tip, lfx: -1.2 * tip, nx: -0.05 + tip * 0.15, ny: Math.sin(t * 0.4) * 0.25 * (1 - tip) });
    const H = ENG2.userData.hat; H.position.set(0, tip * 0.12, 0); H.rotation.x = -tip * 0.35; }
}
window.renderAt = (t) => {
  const b = t / BEAT;
  const c = camAt(b); camera.position.copy(c.P); camera.rotation.order = 'YXZ'; camera.rotation.set(c.pitch, c.yaw, c.roll); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (window.DBG) { camera.position.set(...window.DBG.c); camera.lookAt(...window.DBG.t); }
  animate(b, t); updWords(b);
  const under = camera.position.y < -0.3; const indoor = camera.position.x < -6.8 && camera.position.z > -2 && camera.position.z < 10;
  refl.visible = !under && !indoor; sky.position.copy(camera.position);
  scene.fog.density = under ? 0.02 : 0.0085;
  bokeh.uniforms.focus.value = c.dist; grade.uniforms.uT.value = t;
  grade.uniforms.uFade.value = smooth(49.2, 50.0, b);
  composer.render();
};
window.SCENE = scene; window.READY = true;
