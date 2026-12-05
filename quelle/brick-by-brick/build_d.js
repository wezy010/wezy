// ---------- shots (video beats) ----------
const MID = -1;
const SHOTS = [
  [0, 'path', { p0: [0.0, 3.0, -12.5], p1: [0.0, 2.2, -15.5], t0: [0, 2.0, -25], t1: [0, 1.8, -25], fov: 46, fa: MID }],
  [2, 'follow', { a: SC, o0: [0.5, 1.85, 2.4], o1: [0.45, 1.8, 2.1], l: [0, 1.75, 0], fov: 38 }],
  [3, 'follow', { a: PA, o0: [-0.5, 1.85, 2.4], o1: [-0.45, 1.8, 2.1], l: [0, 1.75, 0], fov: 38 }],
  [4, 'fix', { c0: [0.4, 2.0, -16.5], c1: [0.3, 1.9, -17.2], p: [0, 2.2, -25], fov: 46, fa: MID }],
  [6, 'fix', { c0: [0.2, 0.35, -22.0], c1: [0.1, 0.35, -22.4], p: [-1.05, 3.4, -25.8], fov: 50, fa: SC }],
  [8, 'fix', { c0: [3.0, 4.6, -21.8], c1: [2.8, 4.3, -22.2], p: [1.25, 0.2, -25.8], fov: 44, fa: PA }],
  [10, 'follow', { a: PA, o0: [-1.3, 1.6, 0.9], o1: [-1.2, 1.55, 0.7], l: [-0.8, 0.6, -1.2], fov: 40 }],
  [12, 'fix', { c0: [0, 1.6, -15.5], c1: [0, 1.7, -16.5], p: [0, 3.0, -25.8], fov: 46, fa: MID }],
  [14, 'fix', { c0: [-1.0, 1.5, -25.5], c1: [-1.1, 1.5, -25.2], p: [-3.4, 1.9, -22.5], fov: 44, fa: SC }],
  [16, 'follow', { a: PA, o0: [0.9, 1.9, 2.0], o1: [0.8, 1.85, 1.8], l: [-0.3, 1.4, -0.8], fov: 40 }],
  [18, 'follow', { a: SC, o0: [1.9, 0.7, 0.7], o1: [1.75, 0.7, 0.6], l: [0, 1.9, 0], fov: 42 }],
  [20, 'ots', { a: SC, b: PA, d: 1.4, r: 0.6 }],
  [22, 'follow', { a: PA, o0: [-1.0, 1.3, 1.2], o1: [-0.9, 1.3, 1.0], l: [-0.7, 1.0, -1.2], fov: 42 }],
  [24, 'fix', { c0: [0.1, 2.4, -15.0], c1: [0.1, 2.4, -15.0], p: [0, 3.2, -25.8], fov: 46, fa: MID }],
  [28, 'fix', { c0: [2.6, 1.6, -19.8], c1: [2.6, 1.6, -19.8], p: [0.6, 3.6, -25.8], fov: 48, fa: PA }],
  [32, 'fix', { c0: [0.2, 0.5, -19.5], c1: [0.2, 0.55, -20.2], p: [0, 4.0, -25.8], fov: 50, fa: MID }],
  [34, 'fix', { c0: [0.2, 6.2, -22.2], c1: [0.1, 6.3, -22.5], p: [-1.0, 6.0, -25.8], fov: 40, fa: SC, ft: 1 }],
  [35, 'follow', { a: SC, o0: [0.7, 1.6, -1.9], o1: [0.65, 1.6, -1.7], l: [0, 1.85, 0], fov: 38 }],
  [36, 'fix', { c0: [2.4, 2.4, -19.5], c1: [2.3, 2.4, -20.0], p: [-1.6, 3.0, -28.5], fov: 50, fa: SC, ft: 1 }],
  [39, 'fix', { c0: [-0.2, 0.3, -24.2], c1: [-0.3, 0.32, -24.8], p: [-2.0, 0.6, -30], fov: 46, fa: SC, ft: 2 }],
  [41, 'path', { p0: [2.7, 1.0, -22.0], p1: [2.5, 4.5, -22.0], t0: [1.25, 2.0, -25.8], t1: [1.25, 6.5, -25.8], fov: 46, fa: PA, ft: 3 }],
  [44, 'follow', { a: SC, o0: [0.5, 1.6, -2.9], o1: [0.45, 1.55, -2.6], l: [0, 1.0, 0], fov: 40 }],
  [46, 'fix', { c0: [0.4, 1.3, -20.4], c1: [0.3, 1.3, -20.8], ln: 1.4, fov: 44, fa: MID }],
  [48.6, 'follow', { a: MID, o0: [0.0, 1.5, 3.9], o1: [0.0, 1.5, 3.4], l: [0, 1.45, 0], fov: 44 }],
  [52, 'fix', { c0: [0.2, 0.6, -19.2], c1: [0.2, 0.8, -19.8], p: [1.25, 4.5, -25.8], fov: 48, fa: PA, ft: 3 }],
  [54, 'path', { p0: [0, 2.0, -15], p1: [0, 2.6, -13], t0: [0.2, 3.4, -25.8], t1: [0.2, 3.6, -25.8], fov: 44, fa: MID }],
];
const END = 60, DURATION = END * BEAT + 0.6;
function headPos(a) { if (a === MID) return headPos(SC).lerp(headPos(PA), 0.5); const v = new THREE.Vector3(); ACT[a].head.getWorldPosition(v); return v; }
function rootPos(a) { if (a === MID) return ACT[SC].root.position.clone().lerp(ACT[PA].root.position, 0.5); return ACT[a].root.position.clone(); }
function facing(a) { const y = ACT[a].yaw; return V(Math.sin(y), 0, Math.cos(y)); }
function shotCam(s, u) {
  const [, type, q] = s; let cam, tgt; const e = ease(u);
  if (type === 'path') { cam = V(...q.p0).lerp(V(...q.p1), e); tgt = V(...q.t0).lerp(V(...q.t1), e); }
  else if (type === 'follow') { const r = rootPos(q.a); r.y = 0; cam = r.clone().add(V(...q.o0).lerp(V(...q.o1), e)); tgt = r.clone().add(V(...q.l)); }
  else if (type === 'fix') { cam = V(...q.c0).lerp(V(...q.c1), e); if (q.p) tgt = V(...q.p); else { const r = rootPos(q.fa ?? MID); tgt = V(r.x, q.ln ?? 1.4, r.z); } }
  else if (type === 'ots') { const pa = headPos(q.a), pb = headPos(q.b); const dir = pb.clone().sub(pa).setY(0).normalize(); const right = V(dir.z, 0, -dir.x);
    cam = pa.clone().add(dir.clone().multiplyScalar(-q.d)).add(right.multiplyScalar(q.r ?? 0.55)).add(V(0, 0.15, 0)); tgt = pb.clone().add(V(0, -0.35, 0)); }
  return [cam, tgt];
}
// ---------- captions ----------
const PK = TR[SC].kw, TL = TR[PA].kw;
const kwh = (w, c) => `<b style="color:${c}">${w}</b>`;
const CAPS = [
  [0.5, 3.9, `two builders. ${kwh('one year.', '#ffffff')}`],
  [4.3, 7.9, `${kwh('shortcut', PK)} builds fast`],
  [8, 11.9, `${kwh('patience', TL)} builds the base`],
  [12, 15.9, `everyone cheers for ${kwh('the tall one', PK)}`],
  [16, 19.9, `nobody claps for ${kwh('foundations', TL)}`],
  [20, 23.9, `patience ${kwh('keeps going', TL)}`],
  [24, 31.9, 'DAY'],
  [32.3, 35.9, `then the ${kwh('storm', '#a8c4ff')} comes`],
  [42, 45.9, `built fast, ${kwh('falls fast', PK)}`],
  [46, 49.9, `built slow, ${kwh('stays', TL)}`],
  [50, 53.9, `build what ${kwh('lasts', TL)}`],
];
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
const towerSpot = new THREE.SpotLight(0xffd9a0, 0, 16, 0.42, 0.6, 1.3); towerSpot.position.set(4, 11, -21); towerSpot.target.position.set(TOWER[PA][0], 3, TOWER[PA][1]); scene.add(towerSpot); scene.add(towerSpot.target);
towerSpot.castShadow = true; towerSpot.shadow.mapSize.set(1024, 1024); towerSpot.shadow.bias = -0.0004;
const stageL = new THREE.SpotLight(0xdde6ff, 0, 22, 0.55, 0.7, 1.2); stageL.position.set(0, 11, -19.5); stageL.target.position.set(0, 1.0, -25.0); scene.add(stageL); scene.add(stageL.target);
const workL = [0, 1].map(a => { const l = new THREE.PointLight(TR[a].color, 0, 6, 1.6); scene.add(l); return l; });
const ROSE0 = new THREE.Color(0x4a5878), ROSE_D = new THREE.Color(0xc0d0f0), ROSE_G = new THREE.Color(0xffa840), STORM = new THREE.Color(0x8aa0d8);
const BOLTS = [32.4, 33.5, 34.3, 35.15, 36.0, 36.9, 38.6];
const MOON0 = new THREE.Color(0x9db0d8);
function render(t) {
  const vb = t / BEAT, b = sceneBeat(vb);
  ACT.forEach((F, a) => animate(a, b, t));
  scene.updateMatrixWorld(true);
  ACT.forEach(F => updateLimbs(F));
  const wind = clamp((b - 32) / 1.5) * clamp((41 - b) / 2.5);
  updBlocks(b, t); updCrowd(b, t); updBanners(t, wind); updDust(b); updWind(b, t, wind);
  // day/night (time-lapse), storm, golden ending
  const tl = b > 24 && b < 32 ? (b - 24) / 8 : -1; const day = tl >= 0 ? 0.5 + 0.5 * Math.sin(tl * Math.PI * 2 * 4 - Math.PI / 2) : 0.35;
  let bolt = 0; for (const bb of BOLTS) { const d = (b - bb) * BEAT; if (d >= 0 && d < 0.4) bolt = Math.max(bolt, Math.exp(-d * 14) + (d > 0.08 && d < 0.14 ? 0.6 : 0)); }
  const gold = clamp((b - 41) / 3);
  moon.intensity = 0.5 + 1.6 * day * (tl >= 0 ? 1 : 0.4) + 9 * bolt; moon.color.copy(MOON0).lerp(new THREE.Color(0xffd6a0), tl >= 0 ? day * 0.6 : 0).lerp(new THREE.Color(0xd8e4ff), bolt);
  hemi.intensity = (1.25 + 0.6 * day * (tl >= 0 ? 1 : 0) + 0.3 * gold) * (1 - 0.35 * wind) + 2 * bolt;
  shafts.forEach(m => { m.material.opacity = (m.position.x > 0 ? 0.08 : 0.045) * (tl >= 0 ? 0.3 + 2 * day : 1) * (1 - 0.7 * wind) * (1 + gold) + 0.15 * bolt; m.material.color.set(tl >= 0 ? 0xffe0b0 : 0x9fb4e0); });
  let rc = ROSE0.clone(); if (tl >= 0) rc.lerp(ROSE_D, day); rc.lerp(STORM, wind * 0.6).lerp(new THREE.Color(0xffffff), bolt).lerp(ROSE_G, gold * 0.8);
  roseMat.color.copy(rc); roseLight.color.copy(rc); roseLight.intensity = 12 + 10 * gold + 40 * bolt;
  const candleOn = b < 33 ? 1 : b < 44.5 ? 0 : 1;
  flames.forEach((o, i) => { const out = b > 32.6 && b < 44.5 && hash(i * 1.3) < clamp((b - 32.6) / 1.6); const re = b >= 44.5 && hash(i * 2.7) > clamp((b - 44.5) / 2);
    const kf = 1 + (0.12 + 0.5 * wind) * Math.sin(t * (11 + 20 * wind) + o.seed * 3); const on = !(out || re); o.f.visible = on; o.f.scale.y = 1.9 * kf; o.spr.material.opacity = on ? Math.min(1, 0.8 * kf) : 0; });
  candleLights.forEach(l => l.intensity = (b < 32.6 ? 5 : b < 44.5 ? 5 * clamp(1 - (b - 32.6) / 1.6) : 5 * clamp((b - 44.5) / 2) * 1.6) * (1 + 0.3 * Math.sin(t * 9)));
  towerSpot.intensity = 30 * gold; ACT[PA].glow.emissiveIntensity = 0.9 + 0.5 * gold; ACT[SC].glow.emissiveIntensity = 0.9 * (b > 38 ? 0.6 : 1);
  stageL.intensity = 26 * (1 - 0.6 * wind) * (tl >= 0 ? 0.6 + 0.6 * day : 1) + 20 * bolt;
  dust.position.y = Math.sin(t * 0.3) * 0.15; dust.rotation.y = t * 0.006; dust.position.x = wind * Math.sin(t) * 0.5;
  // light on the newest block
  [SC, PA].forEach(a => { let last = null; for (const B of BLOCKS[a]) if (B.tp <= b + 0.45) last = B; const l = workL[a];
    if (last && b - last.tp < 1.2 && (a === PA || b < 36)) { l.position.set(last.x, last.y + 0.4, last.z + 0.5); l.intensity = 1.2 * Math.exp(-Math.max(0, b - last.tp) * 2.5); } else l.intensity = 0; });
  // camera
  let si = 0; while (si < SHOTS.length - 1 && SHOTS[si + 1][0] <= vb) si++;
  const s = SHOTS[si], sEnd = si < SHOTS.length - 1 ? SHOTS[si + 1][0] : END; const u = clamp((vb - s[0]) / (sEnd - s[0]));
  const [cam, tgt] = shotCam(s, u);
  let shake = 0, flash = 0, ab = 0;
  for (const [hb, ta, str] of HITS) { const d = (b - hb) * BEAT; if (d >= 0 && d < 1.2) { shake += str * Math.exp(-d * 6) * 0.06; flash += str * Math.exp(-d * 16) * 0.12; ab += str * Math.exp(-d * 7); } }
  shake += wind * 0.006 + bolt * 0.01;
  cam.x += Math.sin(t * 0.9) * 0.02 + Math.sin(t * 91) * shake; cam.y += Math.sin(t * 1.3 + 1) * 0.015 + Math.sin(t * 77 + 1) * shake; tgt.x += Math.sin(t * 63 + 2) * shake * 0.6;
  camera.position.copy(cam); camera.lookAt(tgt);
  camera.fov = s[2].fov ?? 42; camera.updateProjectionMatrix();
  if (window.DBG) { const r = rootPos(window.DBG.a ?? SC); camera.position.copy(r).add(V(...window.DBG.c)); camera.lookAt(r.add(V(...window.DBG.t))); camera.fov = window.DBG.f || 40; camera.updateProjectionMatrix(); cam.copy(camera.position); }
  // focus
  const fa = s[2].fa ?? s[2].a ?? SC; let fp;
  if (s[2].ft === 1) fp = V(TOWER[SC][0], 5.5, TOWER[SC][1]); else if (s[2].ft === 2) fp = V(-1.8, 0.5, -28.5); else if (s[2].ft === 3) fp = V(TOWER[PA][0], 3.5, TOWER[PA][1]);
  else if (s[1] === 'ots') fp = headPos(s[2].b); else fp = headPos(fa);
  bokeh.uniforms.focus.value = camera.position.distanceTo(fp);
  bokeh.uniforms.aperture.value = ['path', 'fix'].includes(s[1]) && !s[2].ft && fa === MID ? 0.0009 : 0.0022;
  const hp = headPos(fa); const toCam = cam.clone().sub(hp).setY(0).normalize(); const sd = V(-toCam.z, 0, toCam.x);
  key.position.copy(hp).add(toCam.clone().multiplyScalar(3)).add(sd.multiplyScalar(2.0)).add(V(0, 4.5, 0)); key.target.position.set(hp.x, 0.9, hp.z);
  key.intensity = (14 + 4 * gold) * (1 - 0.3 * wind); key.angle = 0.6; key.color.set(0xdfe6ff).lerp(new THREE.Color(0xffe0b0), gold);
  const ta = fa === MID ? PA : fa;
  tint.color.copy(ACT[ta].glow.emissive); tint.intensity = ACT[ta].glow.emissiveIntensity * 0.35; tint.position.copy(headPos(ta)).add(V(0, -0.5, 0)).add(facing(ta).multiplyScalar(0.6));
  rimL.position.copy(hp).add(toCam.clone().multiplyScalar(-6)).add(V(0, 3, 0)); rimL.target.position.copy(hp); rimL.intensity = 2.4 + 6 * bolt; rimL.color.set(ta === SC ? 0xff8ab8 : 0x8ff0e0).lerp(new THREE.Color(0xd8e4ff), bolt);
  // captions
  const c = CAPS.find(x => vb >= x[0] && vb < x[1]);
  if (c) { let html = c[2];
    if (html === 'DAY') { const p = clamp((vb - 24) / 7.6); const d = Math.max(1, Math.round(365 * Math.pow(p, 1.5))); html = `<span style="font-family:Mono;font-style:normal;letter-spacing:6px;font-size:52px">DAY ${kwh(String(d).padStart(3, '0'), TL)}</span>`; }
    if (cap.innerHTML !== html) cap.innerHTML = html;
    const lt = (vb - c[0]) * BEAT, fo = clamp((c[1] - vb) * BEAT / 0.12); const fi = clamp(lt / 0.22);
    cap.style.opacity = Math.min(fi, fo); cap.style.transform = `translateY(${(1 - fi) * 8}px)`; cap.style.filter = `blur(${(1 - fi) * 5}px)`;
  } else cap.style.opacity = 0;
  const tb = vb - 54.3; const to = clamp(tb / 0.5) * clamp((END + 0.8 - vb) / 1.0);
  title.style.opacity = tb > 0 ? to : 0; title.style.transform = `scale(${1.15 - 0.15 * eOut(clamp(tb / 1.2))})`; title.style.letterSpacing = `${12 - 8 * eOut(clamp(tb / 4))}px`;
  const dim = vb > 54.3 ? lerp(1, 0.55, clamp(tb / 2)) : 1;
  grade.uniforms.uFade.value = clamp(t / 0.5) * clamp((DURATION - t) / 0.6) * dim;
  grade.uniforms.uFlash.value = Math.min(0.5, flash + bolt * 0.18) + (tb > 0 && tb < 0.35 ? (0.35 - tb) * 0.8 : 0);
  grade.uniforms.uAb.value = Math.min(2.5, ab + bolt); grade.uniforms.uWarm.value = (tl >= 0 ? 0.3 * day : 0.1) + 0.5 * gold - 0.2 * wind; grade.uniforms.uT.value = (t * 30) % 97;
  wm.style.opacity = vb > 54 ? 0 : 1;
  composer.render();
}
window.renderAt = t => new Promise(res => { render(t); requestAnimationFrame(() => requestAnimationFrame(res)); });
window.DURATION = DURATION;
document.fonts.ready.then(() => { window.READY = true; });
