
// ======================= ANIMATION =======================
function walkPose(P, ph, wk, extra = {}) { const sw = Math.sin(ph) * 0.45 * wk;
  pose(P, { hy: 0.82 + Math.abs(Math.cos(ph)) * 0.03 * wk, llx: sw, lrx: -sw, slx: Math.max(0, -Math.sin(ph)) * 0.7 * wk + 0.05, srx: Math.max(0, Math.sin(ph)) * 0.7 * wk + 0.05,
    lax: -sw * 0.8, laz: 0.08, rax: -1.15, raz: -0.08, rfx: -0.9, lfx: -0.2, ...extra }); }
function animate(b, t) {
  // red-umbrella walker: on the street first, on the tower top at the end
  if (b < 30) { const z = 15.5 - b * 0.55 * BEAT * 1.9; WALKER.position.set(-3.0, 0.15, z); WALKER.rotation.y = Math.PI; walkPose(WALKER, (15.5 - z) / 0.72 * Math.PI, 1); WALKER.visible = true; }
  else { WALKER.position.copy(TOWER_TOP); WALKER.rotation.y = 0.15 + Math.sin(t * 0.3) * 0.05; walkPose(WALKER, 0, 0, { nx: -0.1 }); WALKER.visible = b > 44; }
  UMB.rotation.set(Math.sin(t * 1.3) * 0.03, 0, 0);
  for (const p of STREET) { const w = p.userData.walk; let z = w.z0 + w.dir * w.v * t; z = -8 + ((z + 8) % 30 + 30) % 30; p.position.set(w.x, 0.15, z); p.rotation.y = w.dir > 0 ? 0 : Math.PI; walkPose(p, w.v * t / 0.72 * Math.PI + p.userData.ph * 6, 1); }
  SEATED.forEach((p, i) => { const ph = p.userData.ph; const sip = Math.max(0, Math.sin(t * 0.8 + ph * 20)) ** 6; const talk = Math.sin(t * 2.2 + ph * 9);
    pose(p, { ...SIT, lax: -0.6 - sip * 1.2, rax: -0.7 - Math.max(0, talk) * 0.4, lfx: -1.0 - sip * 0.9, rfx: -1.0, ny: Math.sin(t * 0.7 + ph * 9) * 0.3, nx: -sip * 0.3 }); });
  pose(BARISTA, { lax: -0.9, rax: -0.9, lfx: -0.6, rfx: -0.6 + Math.sin(t * 6) * 0.3, ny: Math.sin(t * 0.5) * 0.3, nx: 0.25 });
  BALC.forEach((p, i) => pose(p, { lax: -0.9, rax: -0.9, lfx: -0.9, rfx: -0.9, hx: 0.12, ny: Math.sin(t * 0.4 + i) * 0.5, nx: 0.2 }));
  ROOF.forEach((p, i) => pose(p, { ...SIT, llx: -1.45, lrx: -1.5, slx: 1.4 + Math.sin(t * 2 + i) * 0.25, srx: 1.4 + Math.sin(t * 2 + i + 1.5) * 0.25, lax: 0.4, rax: 0.4, laz: 0.4, raz: -0.4, ny: Math.sin(t * 0.3 + i * 2) * 0.3 }));
  pose(PHONE, { rax: -1.3, rfx: -1.2, lax: 0.05, nx: 0.45, ny: 0.1 });
  WAIT.forEach((p, i) => { const go = b > 28.5 + i * 0.15; if (go) { const dt = (b - 28.5 - i * 0.15) * BEAT; const dir = i < 5 ? -1 : 1; p.userData.z0 ??= p.position.z; p.position.z = p.userData.z0 + dir * dt * 1.2; walkPose(p, dt * 1.2 / 0.72 * Math.PI, 1); }
    else pose(p, { rax: -1.15, raz: -0.08, rfx: -0.9, lax: 0, ny: Math.sin(t * 0.6 + i) * 0.3, nx: Math.sin(t * 0.4 + i) * 0.05 }); });
  const green = b > 28.3; tlR.material.color.set(green ? 0x301010 : 0xff3030); tlG.material.color.set(green ? 0x30ff90 : 0x103020);
  { const u = (b - 0.5) / 9; CAR1.position.set(1.5, 0, 30 - u * 60); CAR1.rotation.y = 0; CAR1.visible = u > 0 && u < 1; }
  { const u = (b - 23.0) / 5.0; CAR2.position.set(10 - u * 60, 0, -10.6); CAR2.rotation.y = Math.PI / 2; CAR2.visible = u > 0 && u < 1; }
}
function envAt(b, cp) {
  const clear = smooth(46, 54, b); const rk = 1 - clear * 0.85;
  updRain(b * BEAT, cp, rk); updRipples(b * BEAT, cp, rk);
  sky.material.uniforms.uClear.value = clear; sky.position.copy(cp);
  scene.fog.density = lerp(0.014, 0.006, clear);
}
window.renderAt = (t) => {
  const b = t / BEAT;
  const c = camAt(b); camera.position.copy(c.P); camera.rotation.order = 'YXZ'; camera.rotation.set(c.pitch, c.yaw, c.roll); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (window.DBG) { camera.position.set(...window.DBG.c); camera.lookAt(...window.DBG.t); }
  animate(b, t); updWords(b); envAt(b, camera.position);
  bokeh.uniforms.focus.value = c.dist; grade.uniforms.uT.value = t;
  grade.uniforms.uFade.value = smooth(59.2, 60.0, b);
  composer.render();
};
window.READY = true;
