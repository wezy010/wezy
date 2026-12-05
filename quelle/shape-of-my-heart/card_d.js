
// ======================= ANIMATION =======================
function walkPose(P, ph, wk, extra = {}) { const sw = Math.sin(ph) * 0.5 * wk;
  pose(P, { hy: 0.82 + Math.abs(Math.cos(ph)) * 0.03 * wk, llx: sw, lrx: -sw, slx: Math.max(0, -Math.sin(ph)) * 0.7 * wk + 0.05, srx: Math.max(0, Math.sin(ph)) * 0.7 * wk + 0.05,
    lax: -sw * 0.8, rax: sw * 0.8, laz: 0.08, raz: -0.08, lfx: -0.25, rfx: -0.25, ...extra }); }
const _cp = new THREE.Vector3();
function animate(t, cam) {
  // real table: the ace is laid down (flip) at 0.7
  { const u = smooth(0.35, 0.85, t); RC.ace.position.set(lerp(-0.05, 0.0, u), 0.802 + Math.sin(u * Math.PI) * 0.12, lerp(-0.5, 0.15, u)); RC.ace.rotation.set(0, 0, (1 - u) * Math.PI); }
  // player: deals (0-1), later holds the king up (35.6-37.6) then hides it in his hand
  { const deal = smooth(0.0, 0.3, t) * (1 - smooth(0.9, 1.3, t)); const show = smooth(35.4, 36.2, t) * (1 - smooth(37.4, 38.0, t)); const hide = smooth(37.6, 38.2, t);
    pose(PLAYER, { ...SIT, lax: -1.15, lfx: -0.55, rax: -1.15 - deal * 0.25 - show * 0.55, rfx: -0.5 - show * 0.75 + hide * 0.4, raz: -0.12 - show * 0.15, nx: 0.28 - show * 0.15 + smooth(38.2, 39, t) * -0.18, ny: show * 0.12 });
    KINGC.visible = t > 34.6 && t < 38.0 + 0.0; KINGC.scale.setScalar(t < 37.6 ? 1 : Math.max(0.001, 1 - smooth(37.6, 38.0, t))); }
  OPP.forEach((P, i) => pose(P, { ...SIT, lax: -1.1, lfx: -0.7, rax: -1.2, rfx: -0.9, ny: Math.sin(t * 0.4 + i * 2) * 0.25, nx: 0.15 }));
  updHaze(t);
  // giant world
  pose(SOLDIER, { rax: -2.9 + Math.sin(t * 1.2) * 0.05, rfx: -0.2, raz: -0.1, lax: 0.05, nx: -0.05 });
  WARRIORS.forEach((P, i) => { const sw = Math.max(0, Math.sin(t * 2.4 + i * Math.PI)); pose(P, { rax: -2.2 + sw * 1.6, rfx: -0.4 - sw * 0.6, lax: -0.6, lfx: -0.8, llx: -0.3, lrx: 0.3, slx: 0.3, srx: 0.1, nx: 0.05 }); });
  { const ph = ((t - 12) * 0.8) % 1; const up = Math.sin(ph * Math.PI); pose(BANKER, { rax: -1.3 + up * 0.5, rfx: -0.6, lax: -0.6, lfx: -0.9, nx: -0.25 - up * 0.3, ny: 0.2 });
    COIN.position.copy(gp(5.2, 2.6 + up * 2.2, -29.6)); COIN.rotation.set(t * 9, 0, t * 3); COIN.visible = t > 12 && t < 18; }
  SC.dia.rotation.y = (t - 12) * 0.35;
  { const rise = smooth(17.0, 19.2, t); SC.heart.position.y = lerp(-9, 0.24, rise); const beat = 1 + 0.06 * Math.max(0, Math.sin((t - 19) * 2 * Math.PI * 0.75)) ** 8; SC.heart.scale.setScalar(t > 19 ? beat : 1);
    SC.heart.rotation.y = Math.sin(t * 0.4) * 0.25; heartL.intensity = rise * 60 * (t > 19 ? beat * beat : 1); }
  // jack steps out of his card at 24.6
  { const u = smooth(24.4, 26.4, t); JACKG.userData.c.material[2].map = t < 24.5 ? jackFace : jackEmpty; JACK.visible = t > 24.45 && t < 34.6;
    JACK.position.copy(gp(0, 0.24, -69.6 + u * 3.6)); JACK.rotation.y = 0; walkPose(JACK, u * 6 * Math.PI, u > 0 && u < 1 ? 1 : 0, { nx: 0.05, ny: t > 26.5 ? Math.sin(t) * 0.3 : 0 }); }
  // queen card falls flat at 29.6 (gravity ease-in, small bounce)
  { const f = clamp((t - 29.6) / 0.85); const a = f * f; const bounce = t > 30.45 ? Math.exp(-(t - 30.45) * 9) * Math.sin((t - 30.45) * 40) * 0.05 : 0; QUEENG.rotation.x = -Math.PI / 2 * a + bounce; }
  // end: cards dissolve
  { const d = smooth(42.0, 44.6, t); for (const c of TABLECARDS) { c.scale.set(Math.max(0.001, 1 - d), 1, Math.max(0.001, 1 - d)); }
    for (let i = 0; i < DIS_N; i++) { const c = TABLECARDS[i % TABLECARDS.length]; const st = 42.0 + hash(i) * 2.2; const k = clamp((t - st) / 2.4);
      _o.position.set(c.position.x + (hash(i * 3) - 0.5) * 0.22 + Math.sin(i + t) * 0.05 * k, 0.81 + k * (0.6 + hash(i * 5) * 1.2), c.position.z + (hash(i * 7) - 0.5) * 0.32 + k * 0.2);
      _o.rotation.set(i + t * 3 * k, i * 2, 0); _o.scale.setScalar(t < st ? 0.0001 : (1 - k) * (0.6 + hash(i * 9))); _o.updateMatrix(); dis.setMatrixAt(i, _o.matrix); } dis.instanceMatrix.needsUpdate = true; }
  // words billboard (turn around y to face the camera)
  for (const w of BILL) { w.grp.rotation.y = Math.atan2(cam.position.x - w.grp.position.x, cam.position.z - w.grp.position.z); }
}
const _f = new THREE.Vector3();
window.renderAt = (t) => {
  const c = camAt(t); camera.position.copy(c.P); camera.rotation.order = 'YXZ'; camera.rotation.set(c.pitch, c.yaw, c.roll); camera.fov = c.fov; camera.near = c.giant ? 0.1 : 0.02; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (window.DBG) { camera.position.set(...window.DBG.c); camera.lookAt(...window.DBG.t); camera.updateMatrixWorld(); }
  animate(t, camera); updWords(t);
  // lighting per world
  const g = c.giant; gsun.intensity = g ? 2.6 : 0; ghemi.intensity = g ? 0.55 : 0; LAMP.intensity = g ? 0 : 6 * (1 - 0.75 * smooth(43.5, 46.0, t)); roomHemi.intensity = g ? 0 : 0.75;
  gsun.castShadow = g; LAMP.castShadow = !g;
  if (g) { camera.getWorldDirection(_f); const foc = camera.position.clone().addScaledVector(_f, 14); foc.y = 0; gsun.target.position.copy(foc); gsun.position.copy(foc).add(V(14, 60, 22)); gsun.target.updateMatrixWorld(); updDust(t, camera.position); }
  dust.visible = g; scene.fog.density = g ? 0.011 : 0.0; scene.fog.color.set(g ? 0x08120c : 0x050706);
  bokeh.uniforms.focus.value = c.dist; bokeh.uniforms.aperture.value = g ? 0.00012 : 0.00025; grade.uniforms.uT.value = t;
  grade.uniforms.uFade.value = smooth(45.6, 46.4, t) + (1 - smooth(0, 0.5, t));
  composer.render();
};
window.SCENE = scene; window.READY = true;
