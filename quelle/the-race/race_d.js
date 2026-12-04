
// ---------- shots (video beats) ----------
const MID = -1;
const SHOTS = [
  [0, 'path', { p0: [0.0, 3.3, 4.6], p1: [0.0, 1.9, 2.0], t0: [0, 1.1, -12], t1: [0, 0.7, -6], fov: 42, fa: MID }],
  [2, 'follow', { a: DIS, o0: [0.25, 0.95, -3.6], o1: [0.2, 0.9, -3.2], l: [0, 0.6, 0], fov: 40 }],
  [3, 'follow', { a: TAL, o0: [0.45, 1.1, -3.4], o1: [0.4, 1.05, -3.0], l: [0, 0.75, 0], fov: 40 }],
  [4, 'fix', { c0: [0.0, 0.42, -7.6], c1: [0.0, 0.42, -7.6], a: MID, ly: 0.8, fov: 46 }],
  [5.3, 'follow', { a: TAL, o0: [-2.5, 2.7, 0.4], o1: [-2.4, 2.6, 0.0], l: [0, 1.0, -0.8], fov: 46 }],
  [6.6, 'follow', { a: DIS, o0: [-0.1, 0.9, 2.9], o1: [-0.1, 0.9, 2.6], l: [0, 1.0, -4], fov: 44 }],
  [8, 'follow', { a: DIS, o0: [0.25, 1.55, -3.4], o1: [0.15, 1.5, -2.8], l: [0, 1.4, 0], fov: 40 }],
  [10, 'follow', { a: MID, o0: [3.4, 6.6, 4.0], o1: [3.0, 5.8, 2.6], l: [0, 0.8, -2.0], fov: 44 }],
  [12, 'follow', { a: TAL, o0: [0.45, 1.6, -3.3], o1: [0.35, 1.55, -2.7], l: [0, 1.45, 0], fov: 40 }],
  [14, 'orbit', { a: TAL, d: 2.7, h: 1.8, from: -1.25, to: -1.65, ty: 1.6 }],
  [16, 'fix', { c0: [-1.7, 1.5, -21.6], c1: [-1.6, 1.45, -21.2], a: TAL, b: DIS, ly: 1.3, fov: 44 }],
  [17.6, 'ots', { a: TAL, b: DIS, d: 1.3, r: 1.0 }],
  [18.5, 'follow', { a: TAL, o0: [-0.35, 1.9, -2.0], o1: [-0.3, 1.85, -1.6], l: [0, 1.78, 0], fov: 38 }],
  [20, 'follow', { a: TAL, o0: [0.35, 0.6, -3.9], o1: [0.3, 0.65, -3.4], l: [0, 1.05, 0], fov: 46 }],
  [21, 'follow', { a: MID, o0: [0, 1.3, -3.8], o1: [0, 1.25, -3.3], l: [0, 1.15, 0], fov: 46 }],
  [22, 'follow', { a: DIS, o0: [3.1, 1.35, -0.2], o1: [3.0, 1.3, -0.6], l: [0, 1.2, -0.5], fov: 44 }],
  [23, 'fix', { c0: [0.3, 2.3, -18.6], c1: [0.3, 2.4, -19.6], p: [0, 5.2, -33.4], fov: 42, fa: MID }],
  [24, 'follow', { a: MID, o0: [0.1, 1.6, -4.6], o1: [0.0, 1.5, -4.0], l: [0, 1.2, 0], fov: 48 }],
  [25, 'fix', { c0: [3.7, 0.9, ZF - 1.5], c1: [3.5, 0.88, ZF - 1.5], p: [0, 1.15, ZF + 0.2], fov: 46, a: MID }],
  [27, 'fix', { c0: [2.9, 2.7, -24.3], c1: [2.6, 2.4, -25.2], p: [0, 1.2, -30.6], fov: 44, a: MID }],
  [28.5, 'follow', { a: TAL, o0: [-0.9, 1.5, -3.0], o1: [-0.8, 1.45, -2.6], l: [0, 1.0, 0], fov: 40 }],
  [30, 'follow', { a: DIS, o0: [0.35, 1.85, -2.5], o1: [0.3, 1.8, -2.1], l: [0, 1.75, 0], fov: 38 }],
  [32, 'follow', { a: MID, o0: [0.7, 1.15, 3.0], o1: [0.5, 1.2, 2.6], l: [0, 1.35, 0], fov: 42 }],
  [34, 'path', { p0: [0.0, 2.3, -21.5], p1: [0.0, 2.0, -24.6], t0: [0, 2.2, -31], t1: [0, 2.4, -31], fov: 42, fa: MID }],
];
const END = 40, DURATION = END * BEAT + 0.6;
function headPos(a) { if (a === MID) return headPos(TAL).lerp(headPos(DIS), 0.5); const v = new THREE.Vector3(); ACT[a].head.getWorldPosition(v); return v; }
function rootPos(a) { if (a === MID) return ACT[TAL].root.position.clone().lerp(ACT[DIS].root.position, 0.5); return ACT[a].root.position.clone(); }
function facing(a) { const y = ACT[a].yaw; return V(Math.sin(y), 0, Math.cos(y)); }
function shotCam(s, u) {
  const [, type, q] = s; let cam, tgt; const e = ease(u);
  if (type === 'path') { cam = V(...q.p0).lerp(V(...q.p1), e); tgt = V(...q.t0).lerp(V(...q.t1), e); }
  else if (type === 'follow') { const r = rootPos(q.a); r.y = 0; cam = r.clone().add(V(...q.o0).lerp(V(...q.o1), e)); tgt = r.clone().add(V(...q.l)); }
  else if (type === 'fix') { cam = V(...q.c0).lerp(V(...q.c1), e);
    if (q.p) tgt = V(...q.p); else { const r = q.b !== undefined ? rootPos(q.a).lerp(rootPos(q.b), 0.5) : rootPos(q.a); tgt = V(r.x, q.ly, r.z); } }
  else if (type === 'ots') { const pa = headPos(q.a), pb = headPos(q.b); const dir = pb.clone().sub(pa).setY(0).normalize(); const right = V(dir.z, 0, -dir.x);
    cam = pa.clone().add(dir.clone().multiplyScalar(-q.d)).add(right.multiplyScalar(q.r ?? 0.55)).add(V(0, 0.15, 0)); tgt = pb.clone().add(V(0, -0.35, 0)); }
  else if (type === 'orbit') { const r = rootPos(q.a); const an = lerp(q.from, q.to, e); cam = V(r.x + Math.sin(an) * q.d, q.h, r.z + Math.cos(an) * q.d); tgt = V(r.x, q.ty, r.z); }
  return [cam, tgt];
}
// ---------- captions (video beats) ----------
const BL = TR[TAL].kw, GO = TR[DIS].kw;
const kwh = (w, c) => `<b style="color:${c}">${w}</b>`;
const CAPS = [
  [0.5, 3.9, `two runners. ${kwh('one race.', '#ffffff')}`],
  [4.4, 7.9, `${kwh('talent', BL)} starts fast`],
  [8, 11.9, `${kwh('discipline', GO)} starts steady`],
  [12, 15.9, `talent ${kwh('looks back', BL)}`],
  [16, 19.9, `discipline ${kwh("doesn't", GO)}`],
  [27, 29.9, `talent gets you ${kwh('started', BL)}`],
  [30, 33.9, `discipline gets you ${kwh('there', GO)}`],
];
// ---------- post ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.0024, maxblur: 0.01 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.65, 0.6, 0.8); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 }, uFlash: { value: 0 }, uAb: { value: 0 }, uWarm: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uFlash, uAb, uWarm; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT*7.13)*43758.5453);}
    void main(){ vec2 d=(vUv-.5)*(uAb*.012+.0015);
      vec3 c=vec3(texture2D(tDiffuse,vUv+d).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-d).b);
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.92);
      vec3 shadowT=mix(vec3(.0,.014,.035),vec3(.03,.012,.0),uWarm), hiT=mix(vec3(1.0,.985,.955),vec3(1.06,.98,.88),uWarm);
      c = c*hiT + shadowT*(1.-l);
      c = c/(1.+c*.1); c = pow(c, vec3(1.05));
      vec2 q=vUv-.5; q.x*=.7; float v=smoothstep(.8,.1,length(q)); c*=mix(.3,1.,v);
      c+=(h(vUv*1000.)-.5)*.03; c=mix(c,vec3(1.,.97,.92),uFlash); c*=uFade; gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(grade);
// environment reflections (rendered once from the nave)
{ const pm = new THREE.PMREMGenerator(renderer); const envScene = scene; const old = [hemi.intensity];
  const env = pm.fromScene(envScene, 0.04, 0.1, 60, { position: new THREE.Vector3(0, 2, -16) }); scene.environment = env.texture; scene.environmentIntensity = 0.35; }
// ---------- render ----------
const cap = document.getElementById('cap'), wm = document.getElementById('wm'), title = document.getElementById('title');
const blueL = new THREE.PointLight(0x5b8dff, 0, 5, 1.5); scene.add(blueL);
const goldL = new THREE.PointLight(0xffa020, 0, 5, 1.5); scene.add(goldL);
const finL2 = new THREE.SpotLight(0xffe2b0, 0, 14, 0.5, 0.7, 1.4); finL2.position.set(0, 9, ZF + 2); finL2.target.position.set(0, 0, ZF - 0.8); scene.add(finL2); scene.add(finL2.target);
const ROSE0 = new THREE.Color(0x4a5878), ROSE_G = new THREE.Color(0xffa840);
function render(t) {
  const vb = t / BEAT, b = sceneBeat(vb);
  ACT.forEach((F, a) => animate(a, b, t));
  scene.updateMatrixWorld(true);
  ACT.forEach(F => updateLimbs(F));
  updTape(b); updCrowd(b, t); updConfetti(b); updBanners(t); drawBoard(b, t);
  const won = clamp((b - 26.0) / 1.2);
  ACT[TAL].glow.emissiveIntensity = 1.5 + 0.2 * Math.sin(t * 5); ACT[DIS].glow.emissiveIntensity = 1.5 + 0.5 * won;
  blueL.position.copy(headPos(TAL)).add(V(0, -0.3, -1.6)); blueL.intensity = 0.7; goldL.position.copy(headPos(DIS)).add(V(0, -0.3, -1.6)); goldL.intensity = 0.7 + 0.8 * won;
  flames.forEach((o) => { const kf = 1 + 0.12 * Math.sin(t * 11 + o.seed * 3); o.f.visible = true; o.f.scale.y = 1.9 * kf; o.spr.material.opacity = Math.min(1, 0.8 * kf); });
  candleLights.forEach(l => l.intensity = 5 + 3 * won);
  roseMat.color.copy(ROSE0).lerp(ROSE_G, 0.25 + 0.6 * won); roseLight.color.copy(roseMat.color); roseLight.intensity = 12 + 14 * won;
  finL2.intensity = b > 20 ? 18 + 30 * won : 10;
  dust.position.y = Math.sin(t * 0.3) * 0.15; dust.rotation.y = t * 0.006;
  shafts.forEach(m => m.material.opacity = (m.position.x > 0 ? 0.08 : 0.045) * (1 + 0.6 * won));
  // camera
  let si = 0; while (si < SHOTS.length - 1 && SHOTS[si + 1][0] <= vb) si++;
  const s = SHOTS[si], sEnd = si < SHOTS.length - 1 ? SHOTS[si + 1][0] : END; const u = clamp((vb - s[0]) / (sEnd - s[0]));
  const [cam, tgt] = shotCam(s, u);
  let shake = 0, flash = 0, ab = 0; ring.material.opacity = 0; flashSpr.material.opacity = 0;
  for (const [hb, ta, str] of HITS) { const d = (b - hb) * BEAT; if (d >= 0 && d < 0.7) {
    shake += str * Math.exp(-d * 9) * 0.04; flash += str * Math.exp(-d * 18) * 0.3; ab += str * Math.exp(-d * 9);
    if (ta >= 0 && d < 0.5) { const p = headPos(ta).add(V(0, -0.75, -0.3)); flashSpr.position.copy(p); const sc = 0.3 + d * 5 * str; flashSpr.scale.set(sc, sc, 1); flashSpr.material.opacity = (1 - d / 0.5); flashSpr.material.color.set(0xffd9a0);
      ring.position.copy(p); ring.lookAt(cam); const rs = 0.2 + d * 7; ring.scale.set(rs, rs, rs); ring.material.opacity = (1 - d / 0.5) * 0.55; ring.material.color.set(0xffc060); } } }
  cam.x += Math.sin(t * 0.9) * 0.02 + Math.sin(t * 91) * shake; cam.y += Math.sin(t * 1.3 + 1) * 0.015 + Math.sin(t * 77 + 1) * shake; tgt.x += Math.sin(t * 63 + 2) * shake * 0.6;
  if (s[1] === 'follow' && (s[2].a === TAL || s[2].a === DIS) && ['run'].includes(K[s[2].a].find(k => k.b > b)?.pose)) cam.y += Math.sin(t * 13) * 0.012;
  camera.position.copy(cam); camera.lookAt(tgt);
  camera.fov = s[2].fov ?? { ots: 44, orbit: 42 }[s[1]] ?? 42; camera.updateProjectionMatrix();
  if (window.DBG) { const r = rootPos(window.DBG.a ?? TAL); camera.position.copy(r).add(V(...window.DBG.c)); camera.lookAt(r.add(V(...window.DBG.t))); camera.fov = window.DBG.f || 40; camera.updateProjectionMatrix(); cam.copy(camera.position); }
  // focus
  const fa = s[2].fa ?? s[2].a ?? TAL;
  let fp; if (s[1] === 'fix' && s[2].p) fp = V(...s[2].p); else if (s[1] === 'fix' && s[2].b !== undefined) { const pull = clamp((vb - 16.6) / 0.8); fp = headPos(s[2].a).lerp(headPos(s[2].b), pull); }
  else if (s[1] === 'ots') fp = headPos(s[2].b); else fp = headPos(fa);
  if (si === 0 || s[0] === 34) fp = headPos(MID);
  bokeh.uniforms.focus.value = camera.position.distanceTo(fp);
  bokeh.uniforms.aperture.value = (s[0] === 10 || s[0] === 27) ? 0.0008 : s[0] === 0 || s[0] === 34 ? 0.0012 : 0.0025;
  const hp = headPos(fa === MID ? MID : fa); const toCam = cam.clone().sub(hp).setY(0).normalize(); const sd = V(-toCam.z, 0, toCam.x);
  key.position.copy(hp).add(toCam.clone().multiplyScalar(3)).add(sd.multiplyScalar(2.0)).add(V(0, 4.5, 0)); key.target.position.set(hp.x, 0.9, hp.z);
  key.intensity = 15 + 4 * won; key.angle = 0.6; key.color.set(0xdfe6ff).lerp(new THREE.Color(0xffe0b0), won);
  const ta = fa === MID ? DIS : fa;
  tint.color.copy(ACT[ta].glow.emissive); tint.intensity = ACT[ta].glow.emissiveIntensity * 0.35; tint.position.copy(headPos(ta)).add(V(0, -0.5, 0)).add(facing(ta).multiplyScalar(0.6));
  rimL.position.copy(hp).add(toCam.clone().multiplyScalar(-6)).add(V(0, 3, 0)); rimL.target.position.copy(hp); rimL.intensity = 2.4;
  rimL.color.set(ta === TAL ? 0x8fb8ff : 0xffc070);
  hemi.intensity = 1.05 + 0.3 * won; moon.intensity = 0.7;
  // captions
  const c = CAPS.find(x => vb >= x[0] && vb < x[1]);
  if (c) { if (cap.innerHTML !== c[2]) cap.innerHTML = c[2];
    const lt = (vb - c[0]) * BEAT, fo = clamp((c[1] - vb) * BEAT / 0.12); const fi = clamp(lt / 0.22);
    cap.style.opacity = Math.min(fi, fo); cap.style.transform = `translateY(${(1 - fi) * 8}px)`; cap.style.filter = `blur(${(1 - fi) * 5}px)`;
  } else cap.style.opacity = 0;
  const tb = vb - 34.3; const to = clamp(tb / 0.5) * clamp((END + 0.8 - vb) / 1.0);
  title.style.opacity = tb > 0 ? to : 0; title.style.transform = `scale(${1.15 - 0.15 * eOut(clamp(tb / 1.2))})`; title.style.letterSpacing = `${14 - 10 * eOut(clamp(tb / 4))}px`;
  const dim = vb > 34.3 ? lerp(1, 0.55, clamp(tb / 2)) : 1;
  grade.uniforms.uFade.value = clamp(t / 0.5) * clamp((DURATION - t) / 0.6) * dim;
  grade.uniforms.uFlash.value = Math.min(0.5, flash) + (tb > 0 && tb < 0.35 ? (0.35 - tb) * 0.8 : 0);
  grade.uniforms.uAb.value = Math.min(2.5, ab); grade.uniforms.uWarm.value = 0.15 + 0.5 * won; grade.uniforms.uT.value = (t * 30) % 97;
  wm.style.opacity = vb > 34 ? 0 : 1;
  composer.render();
}
window.renderAt = t => new Promise(res => { render(t); requestAnimationFrame(() => requestAnimationFrame(res)); });
window.DURATION = DURATION;
document.fonts.ready.then(() => { sbLast = ''; window.READY = true; });
