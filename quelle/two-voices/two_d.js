
// ---------- shots (video beats) ----------
const SHOTS = [
  [0, 'path', { p0: [0.0, 1.15, -25.2], p1: [0.0, 1.2, -27.4], t0: [0, 1.6, -32.4], t1: [0, 1.55, -32.4], fov: 40 }],
  [4, 'face', { a: LAT, d: 4.6, h: 1.75, side: 0.3, ty: 1.6 }],
  [6, 'face', { a: LAT, d: 3.1, h: 1.95, side: -0.15, ty: 1.78, dolly: 0.12 }],
  [8, 'face', { a: NOW, d: 4.6, h: 1.75, side: -0.45, ty: 1.6 }],
  [10, 'face', { a: NOW, d: 3.1, h: 1.95, side: 0.15, ty: 1.78, dolly: 0.12 }],
  [12, 'face', { a: YOU, d: 3.0, h: 1.7, side: 0.0, ty: 1.62, dolly: 0.06, fixYaw: 0 }],
  [13, 'face', { a: LAT, d: 2.8, h: 1.95, side: 0.4, ty: 1.78 }],
  [14, 'face', { a: NOW, d: 2.8, h: 1.95, side: -0.4, ty: 1.78 }],
  [15, 'face', { a: YOU, d: 2.6, h: 1.68, side: 0.0, ty: 1.62, dolly: 0.1, fixYaw: 0 }],
  [16, 'low', { a: YOU, d: 4.2, side: -0.35 }],
  [18, 'low', { a: NOW, d: 3.4, side: 0.25 }],
  [20, 'track', { a: YOU, side: -1, walk: 1 }],
  [21, 'side', { a: LAT, b: YOU, d: 2.8, h: 1.3, ty: 1.4, rot: -0.3 }],
  [22, 'side', { a: YOU, b: LAT, d: 2.6, h: 1.55 }],
  [23, 'low', { a: NOW, d: 3.8, side: 0.3 }],
  [23.6, 'side', { a: NOW, b: LAT, d: 3.0, h: 1.0, ty: 1.45, rot: 0.55 }],
  [26, 'group', { as: [YOU, NOW], ang: 0.35, h: 1.6, d: 3.4 }],
  [28, 'face', { a: YOU, d: 3.2, h: 1.85, side: -0.25, ty: 1.85, dolly: 0.15 }],
  [30, 'orbit', { a: YOU, d: 5.2, h: 1.0, from: -1.0, to: 0.2, ty: 2.1 }],
  [34, 'low', { a: YOU, d: 4.4, side: 0.0, slow: 1 }],
];
const END = 40, DURATION = END * BEAT + 0.6;
function headPos(a) { const v = new THREE.Vector3(); ACT[a].head.getWorldPosition(v); return v; }
function rootPos(a) { return ACT[a].root.position.clone(); }
function facing(a) { const y = ACT[a].yaw; return V(Math.sin(y), 0, Math.cos(y)); }
function shotCam(s, u) {
  const [, type, q] = s; let cam, tgt; const e = ease(u);
  if (type === 'path') { cam = V(...q.p0).lerp(V(...q.p1), e); tgt = V(...q.t0).lerp(V(...q.t1), e); }
  else if (type === 'face') { const f = q.fixYaw !== undefined ? V(Math.sin(q.fixYaw), 0, Math.cos(q.fixYaw)) : facing(q.a); const hp = headPos(q.a), an = Math.atan2(f.x, f.z) + q.side; const d = q.d * (1 - (q.dolly ?? 0.08) * e);
    cam = V(hp.x + Math.sin(an) * d, q.h + (hp.y - 1.95) * (q.a === YOU ? 1 : 0), hp.z + Math.cos(an) * d); tgt = V(hp.x, q.ty + (hp.y - 1.95) * (q.a === YOU ? 1 : 0), hp.z); }
  else if (type === 'low') { const r = rootPos(q.a), f = facing(q.a), an = Math.atan2(f.x, f.z) + q.side; const d = q.d * (1 - 0.1 * e);
    cam = V(r.x + Math.sin(an) * d, 0.35 + r.y * 0.5, r.z + Math.cos(an) * d); tgt = V(r.x, (q.slow ? 1.9 : 1.75) + r.y, r.z); }
  else if (type === 'ots') { const pa = headPos(q.a), pb = headPos(q.b); const dir = pb.clone().sub(pa).setY(0).normalize(); const right = V(dir.z, 0, -dir.x);
    cam = pa.clone().add(dir.clone().multiplyScalar(-q.d * (1 + 0.05 * u))).add(right.multiplyScalar(0.6)).add(V(0, 0.2, 0)); tgt = pb.clone().add(V(0, -0.4, 0)); }
  else if (type === 'side') { const pa = rootPos(q.a), pb = rootPos(q.b); const m = pa.clone().add(pb).multiplyScalar(0.5); const dir = pb.clone().sub(pa).setY(0).normalize(); let perp = V(dir.z, 0, -dir.x);
    if (perp.z < 0) perp.negate(); perp.applyAxisAngle(V(0, 1, 0), (q.rot ?? 0.35)); const d = q.d * 1.65 * (1 - 0.07 * u);
    cam = m.clone().add(perp.multiplyScalar(d)).add(dir.clone().multiplyScalar(0.3 * (u - 0.5))); cam.y = q.h; tgt = m.clone(); tgt.y = q.ty ?? 1.45; }
  else if (type === 'track') { const r = rootPos(q.a), f = facing(q.a); const right = V(f.z, 0, -f.x).multiplyScalar(q.side);
    cam = r.clone().add(f.clone().multiplyScalar(3.4)).add(right.multiplyScalar(1.4)); cam.y = 1.55; tgt = r.clone().add(f.clone().multiplyScalar(0.3)); tgt.y = 1.45; }
  else if (type === 'group') { const ps = q.as.map(rootPos); const m = ps.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / ps.length); const an = q.ang + 0.12 * u;
    cam = V(m.x + Math.sin(an) * q.d * 1.6, q.h, m.z + Math.cos(an) * q.d * 1.6); tgt = V(m.x, 1.5, m.z); }
  else if (type === 'orbit') { const r = rootPos(q.a); const an = lerp(q.from, q.to, e); cam = V(r.x + Math.sin(an) * q.d, q.h, r.z + Math.cos(an) * q.d); tgt = V(r.x, q.ty, r.z); }
  return [cam, tgt];
}
// ---------- captions (video beats) ----------
const WHITE = '#ffffff', RED = TR[LAT].kw, GOLD = TR[NOW].kw;
const CAPS = [
  [0.6, 3.9, 'two voices live in ', 'you', WHITE],
  [4, 7.9, 'one says ', 'later', RED],
  [8, 11.9, 'one says ', 'now', GOLD],
  [12, 15.9, 'which one ', 'wins?', WHITE],
  [16, 19.9, 'the one you ', 'feed', GOLD],
  [24.0, 25.9, '', 'LATER', RED, 1, 1],
  [26, 29.9, 'so feed the ', 'right one', GOLD],
];
// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.0024, maxblur: 0.01 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.7, 0.6, 0.78); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 }, uFlash: { value: 0 }, uAb: { value: 0 }, uWarm: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uFlash, uAb, uWarm; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT*7.13)*43758.5453);}
    void main(){ vec2 d=(vUv-.5)*(uAb*.012+.0018);
      vec3 c=vec3(texture2D(tDiffuse,vUv+d).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-d).b);
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.9);
      vec3 shadowT=mix(vec3(.0,.012,.03),vec3(.03,.012,.0),uWarm), hiT=mix(vec3(1.0,.98,.95),vec3(1.06,.98,.88),uWarm);
      c = c*hiT + shadowT*(1.-l);
      c = c/(1.+c*.1); c = pow(c, vec3(1.05));
      vec2 q=vUv-.5; q.x*=.7; float v=smoothstep(.8,.1,length(q)); c*=mix(.28,1.,v);
      c+=(h(vUv*1000.)-.5)*.035; c=mix(c,vec3(1.,.96,.9),uFlash); c*=uFade; gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(grade);
// ---------- render ----------
const cap = document.getElementById('cap'), wm = document.getElementById('wm'), title = document.getElementById('title');
const redL = new THREE.PointLight(0xff2a3a, 0, 6, 1.4); scene.add(redL);
const goldL = new THREE.PointLight(0xffa020, 0, 6, 1.4); scene.add(goldL);
const ROSE0 = new THREE.Color(0x4a5878), ROSE_R = new THREE.Color(0xa02830), ROSE_G = new THREE.Color(0xffa840);
function render(t) {
  const vb = t / BEAT, b = sceneBeat(vb);
  ACT.forEach((F, a) => animate(a, b, t));
  scene.updateMatrixWorld(true);
  ACT.forEach(F => updateLimbs(F));
  ACT.forEach(F => updBurst(F, b));
  // glows
  const gold = clamp((b - 16) / 3.5), merged = clamp((b - 27.9) / 0.8);
  ACT[NOW].glow.emissiveIntensity = 1.2 + 1.3 * gold + 0.15 * Math.sin(t * 4);
  ACT[LAT].glow.emissiveIntensity = (1.4 - 0.6 * gold) * (b > 16 ? 0.8 + 0.2 * Math.sin(t * 27) : 1);
  ACT[YOU].glow.emissive.copy(new THREE.Color(0x8890a0).lerp(new THREE.Color(0xffb020), merged)); ACT[YOU].glow.emissiveIntensity = lerp(0.35, 1.7, merged);
  // split light on YOU: red from LATER's side, gold from NOW's side
  const yh = headPos(YOU);
  redL.position.copy(yh).add(V(-1.3, 0.1, 0.4)); goldL.position.copy(yh).add(V(1.3, 0.1, 0.4));
  redL.intensity = b < 24.2 ? 3.2 * (1 - 0.5 * gold) : 0; goldL.intensity = 2.0 + 2 * gold + 0.5 * merged;
  if (b >= 22) { redL.position.copy(headPos(LAT)).add(V(0, 0.2, 0.8)); goldL.position.copy(headPos(NOW)).add(V(0, 0.3, 0.8)); }
  if (b >= 26) { goldL.position.copy(yh).add(V(0.4, 0.3, 1.1)); }
  // candles: only a few at first, all at the end
  const ign = clamp((b - 28) / 3);
  flames.forEach((o, i) => { const on = (hash(i * 3.3) < 0.3 ? 0.5 : 0) + (hash(i * 5.1 + 2) < ign ? 1 : 0); const kf = 1 + 0.12 * Math.sin(t * 11 + o.seed * 3);
    o.f.visible = on > 0; o.f.scale.y = 1.9 * kf; o.spr.material.opacity = Math.min(1, 0.8 * kf * on); });
  candleLights.forEach(l => l.intensity = 1.6 + 9 * ign);
  let rc = ROSE0.clone(); if (b > 4 && b < 8) rc.lerp(ROSE_R, 0.7); if (b >= 8 && b < 12) rc.lerp(ROSE_G, 0.6); if (b >= 16) rc.lerp(ROSE_G, gold * 0.5); if (b >= 20 && b < 24.2) rc.lerp(ROSE_R, 0.5); if (b > 26) rc.lerp(ROSE_G, 0.5 + 0.5 * merged);
  roseMat.color.copy(rc); roseLight.color.copy(rc); roseLight.intensity = 10 + 20 * merged;
  dust.position.y = Math.sin(t * 0.3) * 0.15; dust.rotation.y = t * 0.006;
  shafts.forEach(m => m.material.opacity = (m.position.x > 0 ? 0.09 : 0.05) * (1 + merged));
  // camera
  let si = 0; while (si < SHOTS.length - 1 && SHOTS[si + 1][0] <= vb) si++;
  const s = SHOTS[si], sEnd = si < SHOTS.length - 1 ? SHOTS[si + 1][0] : END; const u = clamp((vb - s[0]) / (sEnd - s[0]));
  const [cam, tgt] = shotCam(s, u);
  let shake = 0, flash = 0, ab = 0; ring.material.opacity = 0; flashSpr.material.opacity = 0;
  for (const [hb, ta, str] of HITS) { const d = (b - hb) * BEAT; if (d >= 0 && d < 0.7) {
    shake += str * Math.exp(-d * 9) * 0.05; flash += str * Math.exp(-d * 20) * 0.28; ab += str * Math.exp(-d * 9);
    if (d < 0.45) { const p = headPos(ta).add(V(0, -0.3, 0)); flashSpr.position.copy(p); const sc = 0.3 + d * 5 * str; flashSpr.scale.set(sc, sc, 1); flashSpr.material.opacity = (1 - d / 0.45) * Math.min(1, str); flashSpr.material.color.set(0xffd0a0);
      if (str >= 1) { ring.position.copy(p); ring.lookAt(cam); const rs = 0.2 + d * 7; ring.scale.set(rs, rs, rs); ring.material.opacity = (1 - d / 0.45) * 0.6; ring.material.color.set(0xffb040); } } } }
  { const d = (b - 27.85) * BEAT; if (d >= 0 && d < 0.8) flash += Math.exp(-d * 6) * 0.35; }
  // gentle handheld drift
  cam.x += Math.sin(t * 0.9) * 0.025 + Math.sin(t * 91) * shake; cam.y += Math.sin(t * 1.3 + 1) * 0.02 + Math.sin(t * 77 + 1) * shake; tgt.x += Math.sin(t * 63 + 2) * shake * 0.6;
  camera.position.copy(cam); camera.lookAt(tgt);
  camera.fov = (s[2].fov) ?? { side: 48, ots: 46, low: 48, orbit: 42, face: 38, track: 46, group: 44, path: 40 }[s[1]]; camera.updateProjectionMatrix();
  const inv = new Set([s[2].a, s[2].b, ...(s[2].as || [])]);
  ACT.forEach((F, a) => { if (inv.has(a) || !F.root.visible || s[1] === 'path') return; const p = F.root.position.clone().setY(1.5); const sg = tgt.clone().sub(cam); const Ln = sg.length(); sg.normalize();
    const pr = p.clone().sub(cam).dot(sg); if (pr > 0 && pr < Ln * 0.92 && p.clone().sub(cam).sub(sg.clone().multiplyScalar(pr)).setY(0).length() < 0.75) { F.root.visible = false; F.limbs.forEach(l => l.m.visible = false); } });
  const fa = s[2].a ?? YOU;
  const fp = s[2].b !== undefined ? headPos(fa).lerp(headPos(s[2].b), 0.5) : headPos(fa);
  bokeh.uniforms.focus.value = s[1] === 'path' ? camera.position.distanceTo(headPos(YOU)) : camera.position.distanceTo(fp);
  bokeh.uniforms.aperture.value = s[1] === 'path' ? 0.0012 : 0.0026;
  const hp = headPos(fa); const toCam = cam.clone().sub(hp).setY(0).normalize(); const sd = V(-toCam.z, 0, toCam.x);
  key.position.copy(hp).add(toCam.clone().multiplyScalar(3)).add(sd.multiplyScalar(2.0)).add(V(0, 4.5, 0)); key.target.position.set(hp.x, 0.9, hp.z);
  key.intensity = 14 + 2 * merged; key.angle = 0.55; key.color.set(0xdfe6ff).lerp(new THREE.Color(0xffd9a0), merged);
  tint.color.copy(ACT[fa].glow.emissive); tint.intensity = ACT[fa].glow.emissiveIntensity * 0.4; tint.position.copy(hp).add(V(0, -0.5, 0)).add(facing(fa).multiplyScalar(0.6));
  rimL.position.copy(hp).add(toCam.clone().multiplyScalar(-6)).add(V(0, 3, 0)); rimL.target.position.copy(hp); rimL.intensity = 2.4;
  rimL.color.set(fa === LAT ? 0xff6a6a : fa === NOW ? 0xffc070 : 0xaab8d8).lerp(new THREE.Color(0xffc070), merged);
  hemi.intensity = 1.0 + 0.4 * merged; moon.intensity = 0.7;
  // captions
  const c = CAPS.find(x => vb >= x[0] && vb < x[1]);
  if (c) { const html = c[3] ? `${c[2]}<b style="color:${c[4]}">${c[3]}</b>` : c[2]; if (cap.innerHTML !== html) cap.innerHTML = html;
    const lt = (vb - c[0]) * BEAT, fo = clamp((c[1] - vb) * BEAT / 0.12); const fi = clamp(lt / (c[5] ? 0.06 : 0.2));
    cap.style.opacity = Math.min(fi, fo); const sc = c[5] ? 1 + 0.3 * Math.exp(-lt * 14) : 1;
    cap.style.transform = `scale(${sc}) translateY(${(1 - fi) * 8}px)`; cap.style.filter = c[5] ? 'none' : `blur(${(1 - fi) * 5}px)`;
    cap.style.fontSize = c[6] ? '104px' : '64px'; cap.style.letterSpacing = c[6] ? '8px' : '0.2px';
    if (c[3] === 'LATER') cap.style.textDecoration = vb > 24.5 ? 'line-through' : 'none'; else cap.style.textDecoration = 'none';
  } else cap.style.opacity = 0;
  const tb = vb - 34; const to = clamp(tb / 0.5) * clamp((END + 0.8 - vb) / 1.0);
  title.style.opacity = tb > 0 ? to : 0; title.style.transform = `scale(${1.2 - 0.2 * eOut(clamp(tb / 1.2))})`; title.style.letterSpacing = `${30 - 20 * eOut(clamp(tb / 4))}px`;
  const dim = vb > 34 ? lerp(1, 0.5, clamp(tb / 2)) : 1;
  grade.uniforms.uFade.value = clamp(t / 0.6) * clamp((DURATION - t) / 0.6) * dim;
  grade.uniforms.uFlash.value = Math.min(0.55, flash) + (tb > 0 && tb < 0.4 ? (0.4 - tb) * 0.9 : 0);
  grade.uniforms.uAb.value = Math.min(2.5, ab); grade.uniforms.uWarm.value = 0.25 * gold + 0.6 * merged; grade.uniforms.uT.value = (t * 30) % 97;
  wm.style.opacity = vb > 34 ? 0 : 1;
  composer.render();
}
window.renderAt = t => new Promise(res => { render(t); requestAnimationFrame(() => requestAnimationFrame(res)); });
window.DURATION = DURATION;
document.fonts.ready.then(() => { window.READY = true; });
