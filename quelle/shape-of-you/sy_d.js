
// ======================= ANIMATION =======================
function walkPose(P, ph, wk, extra = {}) { const sw = Math.sin(ph) * 0.5 * wk;
  pose(P, { hy: 0.82 + Math.abs(Math.cos(ph)) * 0.03 * wk, llx: sw, lrx: -sw, slx: Math.max(0, -Math.sin(ph)) * 0.7 * wk + 0.05, srx: Math.max(0, Math.sin(ph)) * 0.7 * wk + 0.05,
    lax: -sw * 0.8, rax: sw * 0.8, laz: 0.08, raz: -0.08, lfx: -0.25, rfx: -0.25, ...extra }); }
const BT = 0.625, BEAT0 = 20.31; // 96 bpm
const beatK = (t) => { const b = (t - BEAT0) / BT; const f = b - Math.floor(b); return Math.exp(-f * 5); };
function dancePose(P, t, ph, amt = 1, extra = {}) { const b = (t - BEAT0) / BT * Math.PI + ph; const s = Math.sin(b), c = Math.abs(Math.cos(b));
  pose(P, { hy: 0.8 - c * 0.07 * amt, llx: -c * 0.25 * amt, lrx: -c * 0.1 * amt, slx: c * 0.4 * amt, srx: c * 0.2 * amt, lax: -0.4 - s * 0.9 * amt, rax: -0.4 + s * 0.9 * amt, laz: 0.3 * amt, raz: -0.3 * amt,
    lfx: -0.9 * amt, rfx: -0.9 * amt, nx: -0.05 + c * 0.12 * amt, ny: s * 0.25 * amt, ...extra }); }
function walkTo(P, a, b, t0, t1, t, extra = {}) { const u = clamp((t - t0) / (t1 - t0)); P.position.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u), lerp(a.z, b.z, u));
  if (u > 0 && u < 1) { P.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); walkPose(P, (t - t0) * 9, 1, extra); } return u; }
const _w = new THREE.Vector3();
function tileColor(i, t) {
  const ix = i % TN, iz = Math.floor(i / TN); const x = (ix - TN / 2 + 0.5) * TS, z = (iz - TN / 2 + 0.5) * TS; const d = Math.hypot(x, z); const bk = beatK(t);
  if (t < 26) { const w = 0.5 + 0.5 * Math.sin(d * 0.7 - (t - BEAT0) / BT * Math.PI); return _c.setHSL(((ix + iz) % 2 ? 0.92 : 0.52), 0.9, 0.08 + 0.32 * w * (0.5 + 0.5 * bk)); }
  if (t < 28) { const lit = Math.abs(z) < 1.6 && x > -0.5 && x < lerp(0, 11, smooth(26.0, 27.6, t)); return lit ? _c.setHSL(0.12, 0.95, 0.5 + 0.1 * bk) : _c.setHSL(0.75, 0.7, 0.06 + 0.05 * bk); }
  if (t < 36) { return _c.setHSL(((Math.atan2(z, x) / TAU + t * 0.25 + d * 0.025) % 1 + 1) % 1, 0.9, 0.16 + 0.22 * bk); }
  if (t < 39.5) { const P = [[7.5, 0], [4, -6], [-4, -8.5], [-10, -2], [-8, 6], [0, 0]]; let dm = 1e9, s = 0, acc = 0; for (let k = 0; k < P.length - 1; k++) { const [ax, az] = P[k], [bx_, bz] = P[k + 1]; const vx = bx_ - ax, vz = bz - az, L = Math.hypot(vx, vz); const u = clamp(((x - ax) * vx + (z - az) * vz) / (L * L)); const dd = Math.hypot(x - ax - vx * u, z - az - vz * u); if (dd < dm) { dm = dd; s = acc + u * L; } acc += L; }
    return dm < 1.3 ? _c.setHSL(0.5, 0.9, 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(s * 0.9 - t * 18))) : _c.setHSL(0.72, 0.6, 0.04); }
  if (t < 43.7) { const on = SIL[(TN - 1 - iz) * TN + ix] ? 0 : 0; const sil = SIL[iz * TN + ix]; const fill = smooth(39.6 + iz * 0.045, 39.9 + iz * 0.045, t); const flash = Math.exp(-Math.max(0, t - 41.35) * 3) * (t > 41.35 ? 1 : 0);
    return sil ? _c.setHSL(0.93, 0.95, 0.12 + fill * (0.38 + 0.12 * bk) + flash * 0.25) : _c.setHSL(0.66, 0.8, 0.05 + flash * 0.08 + on); }
  if (t < 46.3) { const gap = (smooth(44.0, 44.25, t) - smooth(44.45, 44.6, t)) * 3.5; const side = x < 0 ? 0 : 0.58; const inGap = Math.abs(x) < gap; return inGap ? _c.setRGB(0.01, 0.01, 0.02) : _c.setHSL(side, 0.95, 0.1 + 0.25 * bk + 0.15 * Math.exp(-Math.abs(Math.abs(x) - gap) * 1.2)); }
  { const r = (t - 47.9) * 22; const ring = t > 47.9 ? Math.exp(-Math.abs(d - r) * 0.8) * Math.exp(-(t - 47.9) * 1.2) : 0; return _c.setHSL(0.95, 0.9, 0.05 + ring * 0.55 + 0.04 * bk); }
}
function animate(t, cam) {
  // ---------- world A ----------
  if (t < 12.95) {
    PAGES.forEach((pg, i) => { if (i === 7) return; const u = smooth(0.08 + i * 0.105, 0.3 + i * 0.105, t); pg.rotation.x = -u * Math.PI * 1.6; });
    for (const p of POPS) { const u = t - p.t0; p.g.scale.y = u <= 0 ? 0.001 : Math.max(0.001, 1 - Math.exp(-6 * u) * Math.cos(11 * u)); }
    ghDoor.rotation.y = 1.7 * smooth(2.7, 3.05, t);
    // the girl comes out, they meet, walk to the restaurant
    const vis = t > 2.7 && t < 7.0; GIRL1.visible = vis; BOY1.visible = t < 7.0;
    if (t < 5.0) { const u = walkTo(GIRL1, V(10, PY, -5.6), V(10.5, PY + 0.16, -3.95), 2.85, 3.55, t);
      if (u >= 1) { GIRL1.rotation.y = Math.PI - 0.35; pose(GIRL1, { lax: -0.2, rax: -0.3 - smooth(3.6, 4.0, t) * 0.8, rfx: -0.6, nx: -0.1, ny: 0.2 }); }
      BOY1.position.set(9.4, PY + 0.16, -3.3); BOY1.rotation.y = Math.PI - smooth(3.4, 3.8, t) * 0.5; pose(BOY1, { rax: -0.9 - smooth(3.5, 3.9, t) * 0.5, rfx: -0.5, lax: -0.1, nx: -0.05, ny: 0.15 }); FLOW.visible = true; }
    else { FLOW.visible = t < 5.6; walkTo(GIRL1, V(10.6, PY + 0.16, -3.9), V(15.5, PY + 0.05, 6.4), 5.0, 6.95, t); walkTo(BOY1, V(9.6, PY + 0.16, -3.4), V(14.6, PY + 0.05, 6.0), 5.05, 7.0, t); }
    // restaurant
    const ins = t > 6.95; GIRL2.visible = BOY2.visible = ins; RL1.intensity = RL2.intensity = 14;
    PLATES.forEach((g, i) => { const x = ((i * 0.75 - t * 1.4) % 12 + 12) % 12 - 6; g.position.x = x; g.rotation.y = t * 0.5 + i; });
    BELT.map.offset.x = t * 2.8;
    const reach = smooth(7.55, 7.75, t) * (1 - smooth(8.0, 8.2, t));
    const tl = t > 9.95 && t < 11.1 ? 1 : 0; const jit = (k) => tl ? Math.sin(t * 37 + k * 11) * 0.5 : 0;
    const phone = smooth(11.85, 12.25, t);
    pose(GIRL2, { ...SIT, lax: -0.6 - reach * 0.9 + jit(1) * 0.6, laz: reach * 0.6, lfx: -0.6 + reach * 0.4, rax: -0.5 - phone * 1.0 + jit(2) * 0.5, rfx: -0.8 - phone * 0.6, nx: 0.05 + jit(3) * 0.2, ny: reach * 0.5 + jit(4) * 0.3 });
    const eat = Math.max(0, Math.sin(t * 7)) * smooth(8.4, 8.6, t) * (1 - smooth(9.8, 9.95, t));
    pose(BOY2, { ...SIT, lax: -0.6 + jit(5) * 0.6, rax: -0.7 - eat * 0.7, rfx: -0.9 - eat * 0.8, nx: 0.05 - smooth(9.0, 9.6, t) * 0.4 * (1 - tl) + jit(6) * 0.2, ny: jit(7) * 0.3 });
    FLY.forEach((m, i) => { const st = 7.68 + i * 0.05; const u = clamp((t - st) / 0.3); m.visible = t > st && u < 1; m.position.set(lerp(-1.0 + i * 0.1, -0.62, u), 0.95 + Math.sin(u * Math.PI) * 0.45, lerp(5.05, 6.55, u)); m.rotation.set(u * 6, u * 4, 0); });
    BAG.scale.setScalar(1 + 0.15 * Math.exp(-Math.max(0, t - 8.0) * 5) * (t > 8.0 ? 1 : 0));
    const n = 26 * smooth(8.55, 9.75, t) * (1 - smooth(10.0, 11.05, t)); TOWER.forEach((g, i) => { const k = clamp(n - i); g.visible = k > 0; g.scale.setScalar(Math.max(0.001, k)); g.rotation.z = Math.sin(t * 3 + i * 0.3) * 0.006 * i * smooth(9.5, 10, t); });
    { const a = smooth(9.95, 11.1, t); HAND_M.rotation.z = -a * TAU * 8 - 1.0; HAND_H.rotation.z = -a * TAU * 0.66 - 2.0;
      const sk = new THREE.Color(0x9ad0ff); if (a > 0) sk.lerp(new THREE.Color(0xff9a5a), smooth(0, 0.5, a)).lerp(new THREE.Color(0x1a2448), smooth(0.5, 1, a)); SKYW.material.color.copy(sk); }
    PHONE.visible = t > 11.8; PHONE.position.copy(RP(lerp(-0.95, -0.72, phone), lerp(0.95, 1.47, phone), lerp(6.55, 6.3, phone))); PHONE.rotation.set(0, 0, lerp(-1.2, 0, phone));
  }
  // ---------- family ----------
  if (t > 12.8 && t < 15) { FAM.forEach((P, i) => { const wave = Math.sin(t * 9 + i) * 0.35; const ok = smooth(13.75, 13.95, t);
    pose(P, { rax: lerp(-2.6 + wave * 0.5, -2.9, ok), raz: lerp(-0.3 + wave, -0.2, ok), rfx: lerp(-0.3, -0.9, ok), lax: -0.15, nx: -0.05, ny: Math.sin(t * 2 + i) * 0.15, hy: 0.82 + Math.abs(Math.sin(t * 6 + i)) * 0.04 }); }); }
  // ---------- taxi ----------
  if (t > 14.7 && t < 19.5) { const x = taxiX(t); TAXI.position.set(x, Math.sin(t * 13) * 0.012, 2.5); TAXI.traverse(m => { if (m.name === 'wheel') m.rotation.z = -x / 0.46; });
    const k = smooth(16.0, 16.3, t) * (1 - smooth(17.0, 17.3, t));
    GIRL3.position.z = 0.42 - k * 0.13; BOY3.position.z = -0.42 + k * 0.13;
    pose(GIRL3, { ...SIT, lax: -0.5, rax: -0.4, ny: k * 0.75, nx: 0.05 }); pose(BOY3, { ...SIT, lax: -0.4, rax: -0.5 - k * 0.6, raz: k * 0.4, ny: -k * 0.75, nx: 0.05 });
    const press = smooth(18.6, 18.9, t) * (1 - smooth(19.1, 19.3, t));
    pose(DRIVER, { ...SIT, lax: -1.25, lfx: -0.35, rax: -1.25 + press * 0.25, rfx: -0.35 + press * 0.1, raz: -0.1 + press * 0.55, nx: 0.05, ny: Math.sin(t * 0.8) * 0.1 });
    KH.forEach((g, i) => { const st = 16.25 + i * 0.1; const u = clamp((t - st) / 1.0); g.visible = t > st && u < 1; g.position.set(-1.0 + Math.sin(i * 2) * 0.05, 1.95 + u * 0.3, (i - 3) * 0.09); g.scale.setScalar(Math.sin(u * Math.PI) * 1.4); });
    RADIO_S(t > 18.92);
    const sl = Math.pow(Math.max(0, Math.cos((x - 2) / 16 * Math.PI)), 6); TAXL.intensity = 1.3 + sl * 1.8; TAXL2.intensity = 1.6 + sl * 1.0; }
  // ---------- dance ----------
  if (t > 19.2) { const bk = beatK(t);
    for (let i = 0; i < TN * TN; i++) TILES.setColorAt(i, tileColor(i, t)); TILES.instanceColor.needsUpdate = true;
    for (const S of SPK) for (const p of S.parts) { const s = 1 + 0.08 * bk; p.c.scale.set(1, 1, s); p.cap.position.z = 1.7 + 0.12 * bk; }
    let j = 0; EQP.forEach((p, i) => { for (let h = 0; h < EQ_H; h++) { const lvl = (0.35 + 0.35 * Math.sin(t * 3.1 + i * 1.7) * Math.sin(t * 1.3 + i) + 0.4 * bk) * EQ_H; const on = p && h < lvl;
      if (p) { _o.position.set(p[0], 0.25 + h * 0.48, p[1]); _o.scale.setScalar(on ? 1 : 0.0001); } else { _o.position.set(0, -50, 0); _o.scale.setScalar(0.0001); } _o.rotation.set(0, 0, 0); _o.updateMatrix(); EQ.setMatrixAt(j, _o.matrix); EQ.setColorAt(j, _c.setHSL((0.55 + h / EQ_H * 0.4 + i * 0.01) % 1, 0.95, 0.55)); j++; } });
    EQ.instanceMatrix.needsUpdate = true; EQ.instanceColor.needsUpdate = true;
    LAS.forEach((g, i) => { g.rotation.set(-0.25 + Math.sin(t * 1.1 + i) * 0.25, (i < 3 ? 0.45 : -0.45) + Math.sin(t * 0.9 + i * 2) * 0.6, 0); g.visible = t > 19.6; });
    DL1.intensity = 26 + 30 * bk; DL2.intensity = 26 + 30 * bk;
    // couple
    let gx = -0.5, bx_ = 0.5, gr = Math.PI / 2, br = -Math.PI / 2;
    if (t < 26.0) { dancePose(GIRL4, t, 0); dancePose(BOY4, t, 1.3); }
    else if (t < 28.0) { const u = smooth(26.0, 28.0, t); gx = lerp(-0.5, 8.0, u) + 0.6; bx_ = lerp(0.5, 6.9, u) - 1.2; gr = Math.PI / 2; br = Math.PI / 2;
      walkPose(GIRL4, t * 9, 1, { lax: 0.9, laz: 0.2, ny: -0.6 }); walkPose(BOY4, t * 9 + 1, 1, { rax: -0.8, raz: -0.2 }); if (t > 27.85) { gx = 8.0; bx_ = 6.9; } }
    else if (t < 37.0) { gx = 8.0; bx_ = 6.9; gr = -Math.PI / 2; br = Math.PI / 2;
      if (t > 30.3 && t < 31.8) { pose(GIRL4, { lax: -0.3, rax: -0.5 - smooth(31.3, 31.5, t) * 1.5, rfx: -1.5 * smooth(31.3, 31.5, t), nx: 0.1, ny: 0 }); pose(BOY4, { lax: -0.2, rax: -0.2, nx: -0.05 }); }
      else if (t > 32.8 && t < 35.6) { gx = 7.75; bx_ = 7.15; const sp = (t - 32.8) * 2.2; gr = -Math.PI / 2 + Math.sin(sp) * 0.3; dancePose(GIRL4, t, 0, 0.6, { lax: -1.2, laz: 0.6 }); dancePose(BOY4, t, 0.3, 0.6, { rax: -0.9, raz: -0.4, lax: -0.9, laz: 0.4 }); }
      else { dancePose(GIRL4, t, 0); dancePose(BOY4, t, 1.3); } }
    else { gx = -0.45; bx_ = 0.45; const ap = (smooth(44.0, 44.25, t) - smooth(44.45, 44.6, t)) * 2.0; gx -= ap; bx_ += ap;
      if (t > 43.6 && t < 46.3) { pose(GIRL4, { lax: -1.4 + ap * 0.5, rax: -1.4 + ap * 0.5, lfx: -0.3, rfx: -0.3, nx: 0.05 }); pose(BOY4, { lax: -1.4 + ap * 0.5, rax: -1.4 + ap * 0.5, lfx: -0.3, rfx: -0.3, nx: 0.05 }); }
      else if (t >= 46.3) { const up = smooth(46.3, 46.8, t) * (1 - smooth(47.8, 48.2, t)); pose(GIRL4, { lax: -0.3 - up * 2.4, rax: -0.3, nx: -0.5 * up, ny: 0 }); pose(BOY4, { rax: -0.3 - up * 2.4, lax: -0.3, nx: -0.5 * up });
        if (t > 47.85) { const h = smooth(47.85, 48.2, t); pose(GIRL4, { lax: -1.0 * h, rax: -0.3, lfx: -1.2 * h, nx: 0.1 }); pose(BOY4, { rax: -1.0 * h, lax: -0.3, rfx: -1.2 * h, nx: 0.1 }); } }
      else { dancePose(GIRL4, t, 0); dancePose(BOY4, t, 1.3); } }
    GIRL4.position.set(gx, 0, 0); BOY4.position.set(bx_, 0, 0); GIRL4.rotation.y = gr; BOY4.rotation.y = br;
    BUB.visible = t > 30.3 && t < 31.6; BUB.position.set(8.15, 2.55, 0.2); BUB.scale.setScalar(0.8 * Math.max(0.001, smooth(30.3, 30.5, t) * (1 - smooth(31.45, 31.6, t)) * (1 + 0.15 * Math.sin(t * 20))));
    BUB.rotation.y = Math.atan2(cam.position.x - dp(8.2, 0, 0).x, cam.position.z - dp(0, 0, 0).z);
    // the handmade heart: voxels fly in, it hovers, later falls into their hands
    { HV.forEach(([x, y, z], i) => { const st = 22.9 + hash(i) * 1.1; const u = smooth(st, st + 0.45, t); const a = hash(i * 3) * TAU, e = (hash(i * 5) - 0.5) * 2;
        _o.position.set(lerp(Math.cos(a) * 14, x, u), lerp(e * 8 - 6, y, u), lerp(Math.sin(a) * 14, z, u)); _o.rotation.set((1 - u) * 5, (1 - u) * 3, 0); _o.scale.setScalar(t < st ? 0.0001 : 1); _o.updateMatrix(); HEARTI.setMatrixAt(i, _o.matrix); });
      HEARTI.instanceMatrix.needsUpdate = true;
      const fall = clamp((t - 46.95) / 0.95); const fy = lerp(9, 1.95, fall * fall); const land = t > 47.9 ? Math.exp(-(t - 47.9) * 4) * Math.sin((t - 47.9) * 30) * 0.3 : 0;
      HEARTG.position.set(0, fy, lerp(0, 0.32, fall));
      if (t > 35.9 && t < 40.4) { const PTH = [[7.5, 0], [4, -6], [-4, -8.5], [-10, -2], [-8, 6], [0, 0]]; let s = clamp((t - 35.9) / 3.5) * 36 + 9, k = 0; while (k < PTH.length - 2) { const L = Math.hypot(PTH[k + 1][0] - PTH[k][0], PTH[k + 1][1] - PTH[k][1]); if (s <= L) break; s -= L; k++; }
        const [ax, az] = PTH[k], [bx2, bz] = PTH[k + 1]; const L = Math.hypot(bx2 - ax, bz - az); const u = clamp(s / L); const lo = smooth(35.9, 36.4, t) * (1 - smooth(39.4, 40.3, t));
        HEARTG.position.set(lerp(0, lerp(ax, bx2, u), lo), lerp(9, 1.7, lo), lerp(0, lerp(az, bz, u), lo)); HEARTG.scale.setScalar(lerp(1, 0.16, lo) * (1 + 0.06 * bk)); } let sc = lerp(1, 0.15, fall) * (1 + 0.06 * bk + land); if (t > 35.9 && t < 40.4) sc = HEARTG.scale.x; HEARTG.scale.setScalar(sc); HEARTG.rotation.y = Math.sin((t - 22.9) * 0.9) * 0.6 * (1 - fall);
      HEARTM.emissiveIntensity = 0.7 + 0.8 * bk + (t > 47.9 ? 2.5 * Math.exp(-(t - 47.9) * 3) : 0); HEARTL.intensity = smooth(23.0, 24.4, t) * (18 + 20 * bk);
    } }
  // billboard words face the camera (around y)
  for (const w of BILL) { w.grp.getWorldPosition(_w); w.grp.rotation.y = Math.atan2(cam.position.x - _w.x, cam.position.z - _w.z); }
}
const _f = new THREE.Vector3();
window.renderAt = (t) => {
  const c = camAt(t); camera.position.copy(c.P); camera.rotation.order = 'YXZ';
  let fov = c.fov; if (c.w === 3) fov -= 1.6 * beatK(t) * smooth(19.6, 20.3, t);
  camera.rotation.set(c.pitch, c.yaw, c.roll); camera.fov = fov; camera.near = (c.w === 2 || (t > 11.8 && t < 12.95) || (t > 7.2 && t < 12.95)) ? 0.03 : 0.2; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (window.DBG) { camera.position.set(...window.DBG.c); camera.lookAt(...window.DBG.t); camera.updateMatrixWorld(); }
  WA.visible = c.w === 0; WF_.visible = c.w === 1; WN.visible = c.w === 2; WD.visible = c.w === 3;
  animate(t, camera); updWords(t);
  camera.getWorldDirection(_f); const foc = camera.position.clone().addScaledVector(_f, Math.min(c.dist, 30));
  if (c.w === 0) { DL.color.set(0xffe4c0); DL.intensity = 2.7; HEMI.color.set(0xfff2e0); HEMI.groundColor.set(0x7a5a40); HEMI.intensity = 0.95; setShadowBox(t < 2.6 ? 42 : 13); DL.position.copy(foc).add(V(-30, 90, 30)); DL.castShadow = true;
    scene.fog.density = 0; }
  else if (c.w === 1) { DL.color.set(0xfff6e8); DL.intensity = 3.0; HEMI.color.set(0xbfe0ff); HEMI.groundColor.set(0x5a7a3a); HEMI.intensity = 1.05; setShadowBox(14); DL.position.copy(foc).add(V(30, 60, 25)); DL.castShadow = true; scene.fog.color.set(0x9ec8f0); scene.fog.density = 0.006; }
  else if (c.w === 2) { DL.color.set(0x8aa0ff); DL.intensity = 1.1; HEMI.color.set(0x4a5a90); HEMI.groundColor.set(0x2a2018); HEMI.intensity = 1.0; setShadowBox(8); DL.position.copy(foc).add(V(-20, 50, 30)); DL.castShadow = true; scene.fog.color.set(0x0a1028); scene.fog.density = 0.012; }
  else { DL.color.set(0x9a7aff); DL.intensity = 0.7; HEMI.color.set(0x4a3a80); HEMI.groundColor.set(0x0a0612); HEMI.intensity = 0.55; setShadowBox(16); DL.position.copy(foc).add(V(5, 60, 10)); DL.castShadow = true; scene.fog.color.set(0x0c0618); scene.fog.density = 0.008; }
  DL.target.position.copy(foc); DL.target.updateMatrixWorld(); CAML.position.copy(camera.position).add(V(0, 0.6, 0)); CAML.intensity = c.w === 3 ? 7 : c.w === 2 ? 0.6 : 0;
  bokeh.uniforms.focus.value = c.dist; bokeh.uniforms.aperture.value = c.w === 2 ? 0.00025 : (c.w === 0 && t > 7.2) ? 0.00018 : 0.00007; grade.uniforms.uT.value = t;
  grade.uniforms.uFade.value = smooth(48.3, 48.8, t) + (1 - smooth(0, 0.3, t));
  grade.uniforms.uWhite.value = (t > 12.7 && t < 13.1) ? Math.max(0, 1 - Math.abs(t - 12.9) / 0.2) * 0.85 : 0;
  composer.render();
};
window.SCENE = scene; window.WORDS = WORDS; window.CAMERA = camera; window.THREE_ = THREE; window.READY = true;
