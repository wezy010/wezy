
// ======================= ANIMATION =======================
function animate(b, t) {
  // walker
  const w = walkerAt(b); const D = distCache[Math.min(distCache.length - 1, Math.round(b * 60))]; const ph = D / 0.72 * Math.PI; // one step per 0.72 m
  const dprev = distCache[Math.max(0, Math.round(b * 60) - 6)]; const speed = (D - dprev) / (6 / 60 * BEAT); const wk = clamp(speed / 1.0);
  WALKER.position.set(w.x, 0.15 - 0.0, w.z); WALKER.rotation.y = w.yaw;
  const sw = Math.sin(ph) * 0.45 * wk; const look = 0;
  pose(WALKER, { hy: 0.82 + Math.abs(Math.cos(ph)) * 0.03 * wk, llx: sw, lrx: -sw, slx: Math.max(0, -Math.sin(ph)) * 0.7 * wk + 0.05, srx: Math.max(0, Math.sin(ph)) * 0.7 * wk + 0.05,
    lax: -sw * 0.8, laz: 0.08, rax: -1.15, raz: -0.08, rfx: -0.9, lfx: -0.2, nx: -0.45 * look + 0.05, ny: Math.sin(t * 0.4) * 0.05 });
  UMB.rotation.set(0.12 * wk + Math.sin(t * 1.3) * 0.03, 0, Math.sin(ph) * 0.03);
  // door
  const op = 0;
  doorPanel.rotation.y = op * 1.6; const dg = 0.1 + 0.6 * op; doorGlow.material.color.setRGB(1.0 * dg, 0.7 * dg, 0.4 * dg); doorL.intensity = op * 60;
  // traffic light: red until 22, green after
  const green = Math.floor(b / 16) % 2 === 1; tlR.material.color.set(green ? 0x301010 : 0xff3030); tlG.material.color.set(green ? 0x30ff90 : 0x103020);
  // cars
  { const u = ((b + 3) % 20) / 10; CAR1.position.set(1.5, 0, 26 - u * 70); CAR1.rotation.y = 0; CAR1.visible = u > 0 && u < 1; }
  { const u = ((b + 8) % 16) / 5; CAR2.position.set(-40 + u * 80, 0, -11); CAR2.rotation.y = -Math.PI / 2; CAR2.visible = u > 0 && u < 1; }
}
function envAt(b, cp) {
  const clear = smooth(50, 56, b); const rk = 1 - clear * 0.85;
  updRain(b * BEAT, cp, rk); updRipples(b * BEAT, cp, rk);
  sky.material.uniforms.uClear.value = clear; sky.position.copy(cp);
  scene.fog.density = lerp(0.014, 0.007, clear);
  renderer.toneMappingExposure = 1.0;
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
