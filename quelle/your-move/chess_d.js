
// ---------- shots (video beats) ----------
const sqW = (f, r) => sqPos(f, r).toArray();
const HY = 2.02; // seated head height
const SHOTS = [
  [0, 'fix', { c0: [4.6, 3.3, 5.8], c1: [4.0, 3.0, 5.0], p: [0, 1.0, 0], fov: 40, f: 'mid' }],
  [4, 'fix', { c0: [0.0, 1.7, 6.9], c1: [0.0, 1.65, 6.2], p: [0, 1.15, 0], fov: 50, f: 'mid' }],
  [8, 'top', { h: BY + 1.75, h1: BY + 1.6, roll0: 0.0, roll1: 0.08, c: [0, 0, 0] }],
  [12, 'fix', { c0: [DX + 1.7, 2.85, -2.0], c1: [DX + 1.5, 2.75, -1.8], p: [YX, 1.15, 0], fov: 40, f: YOU }],
  [16, 'fix', { c0: [-4.3, 2.6, -4.9], c1: [-3.8, 2.4, -4.4], p: [0, 1.0, 0], fov: 40, f: 'mid' }],
  [20, 'fix', { c0: [YX + 2.6, 1.9, 3.0], c1: [YX + 2.0, 1.8, 2.4], p: [YX, 1.25, 0], fov: 38, f: YOU }],
  [24, 'fix', { c0: [0.0, 1.6, 5.8], c1: [0.0, 1.6, 5.4], p: [0, 1.1, 0], fov: 50, f: 'mid' }],
  [26, 'top', { h: BY + 1.7, h1: BY + 1.6, roll0: 0.0, roll1: 0.05, c: [0, 0, 0] }],
  [28, 'fix', { c0: [-3.7, 2.3, 2.9], c1: [-3.4, 2.2, 2.6], p: [0.4, 1.0, 0], fov: 42, f: 'mid' }],
  [30, 'fix', { c0: [0.0, 1.6, 2.6], c1: [0.0, 1.55, 2.4], p: [0, 1.0, 0.15], fov: 38, f: 'board' }],
  [32, 'fix', { c0: [DX - 2.4, 1.9, 2.6], c1: [DX - 2.1, 1.85, 2.3], p: [DX, 1.25, 0], fov: 40, f: DBT }],
  [35, 'fix', { c0: [0.25, 1.35, -2.3], c1: [0.2, 1.33, -2.1], p: [0.2, BY + 0.08, 0], fov: 40, f: 'k' }],
  [38, 'fix', { c0: [3.1, 2.4, 4.4], c1: [2.9, 2.3, 4.1], p: [0.3, 1.1, 0], fov: 42, f: 'mid' }],
  [41, 'path', { p0: [2.6, 2.6, 5.8], p1: [6.5, 8.5, 15.5], t0: [0, 1.2, 0], t1: [0, 0.9, -2], fov: 44 }],
  [46, 'path', { p0: [-9, 6.5, 13], p1: [-5.5, 5.5, 14.5], t0: [0, 1.0, 0], t1: [0, 1.1, 0], fov: 44 }],
  [50, 'fix', { c0: [YX + 0.9, 2.2, 5.8], c1: [YX + 0.8, 2.15, 5.3], p: [YX + 0.05, 1.25, 0.75], fov: 40, f: YOU }],
  [54, 'top', { h: BY + 1.9, h1: BY + 2.1, roll0: 0.0, roll1: 0.05, c: [0, 0, 0] }],
];
const END = 60, DURATION = END * BEAT + 0.6;
function headPos(a) { const v = new THREE.Vector3(); ACT[a].head.getWorldPosition(v); return v; }
function shotCam(s, u) { const [, type, q] = s; const e = ease(u); let cam, tgt, up = V(0, 1, 0);
  if (type === 'path') { cam = V(...q.p0).lerp(V(...q.p1), e); tgt = V(...q.t0).lerp(V(...q.t1), e); }
  else if (type === 'fix') { cam = V(...q.c0).lerp(V(...q.c1), e); tgt = V(...q.p); }
  else if (type === 'top') { const h = lerp(q.h, q.h1, e), r = lerp(q.roll0, q.roll1, e); cam = V(q.c[0], h, q.c[2] + 0.0001); tgt = V(q.c[0], 0, q.c[2]); up = V(Math.cos(r), 0, Math.sin(r)); }
  return [cam, tgt, up]; }
// ---------- captions (video beats) ----------
const WH = '#ffffff', PU = TR[DBT].kw;
const kwh = (w, c) => `<b style="color:${c}">${w}</b>`;
const CAPS = [
  [0.9, 3.9, `every day you play ${kwh('one game', WH)}`],
  [4, 7.9, `against ${kwh('doubt', PU)}`],
  [8, 11.9, `doubt plays ${kwh('fast', PU)}`],
  [12, 15.9, `you ${kwh('overthink', WH)}`],
  [16, 19.9, `doubt takes your ${kwh('pieces', PU)}`],
  [20, 23.5, `then you stop ${kwh('thinking', WH)}`],
  [24, 31.9, `and start ${kwh('moving', WH)}`],
  [32, 35.4, `doubt ${kwh("can't keep up", PU)}`],
  [38.6, 40.9, `${kwh('checkmate.', WH)}`],
  [42, 45.9, `doubt only wins when you ${kwh('wait', PU)}`],
  [46, 49.9, `everyone plays ${kwh('this game', WH)}`],
  [50, 53.9, `so make your ${kwh('move', WH)}`],
];
// ---------- post ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.002, maxblur: 0.012 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.32, 0.45, 0.92); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 }, uFlash: { value: 0 }, uAb: { value: 0 }, uWarm: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uFlash, uAb, uWarm; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT*7.13)*43758.5453);}
    void main(){ vec2 d=(vUv-.5)*(uAb*.008);
      vec3 c=vec3(texture2D(tDiffuse,vUv+d).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-d).b);
      float l=dot(c,vec3(.299,.587,.114));
      c = c*mix(vec3(1.0,.99,.97),vec3(1.04,.99,.92),uWarm) + vec3(.004,.006,.012)*(1.-l);
      vec2 q=vUv-.5; q.x*=.7; float v=smoothstep(.85,.2,length(q)); c*=mix(.55,1.,v);
      c+=(h(vUv*1000.)-.5)*.012; c=mix(c,vec3(1.,.98,.95),uFlash); c*=uFade; gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(grade);
{ const pm = new THREE.PMREMGenerator(renderer); const tmp = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 20), new THREE.MeshBasicMaterial({ color: 0x050507, side: THREE.BackSide })); tmp.add(box);
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: 0xffffff })); sb.position.set(0, 4.9, 0); sb.rotation.x = Math.PI / 2; tmp.add(sb);
  const sb2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 6), new THREE.MeshBasicMaterial({ color: 0x8090a8 })); sb2.position.set(9.9, 2, 0); sb2.rotation.y = -Math.PI / 2; tmp.add(sb2);
  scene.environment = pm.fromScene(tmp, 0.02).texture; scene.environmentIntensity = 0.5; }
// ---------- render ----------
const cap = document.getElementById('cap'), wm = document.getElementById('wm'), title = document.getElementById('title');
const youSpot = new THREE.SpotLight(0xe8eeff, 0, 6, 0.28, 0.7, 1.4); youSpot.position.set(YX + 0.3, 4.0, 0.2); youSpot.target.position.set(YX, 1.5, 0); scene.add(youSpot); scene.add(youSpot.target);
const purpleL = new THREE.PointLight(0x9b6bff, 0, 3, 1.5); purpleL.position.set(DX - 0.7, 2.7, 0.7); scene.add(purpleL);
function render(t) {
  const vb = t / BEAT, b = sceneBeat(vb);
  ACT.forEach((F, a) => animate(a, b, t));
  scene.updateMatrixWorld(true);
  ACT.forEach(F => updateLimbs(F)); ACT.forEach(F => updBurst(F, b));
  updPieces(b); drawClock(vb, t); updClock(b);
  // lamp: switches on at the start; dims while YOU stops thinking; the field of tables lights up at the end
  const on = clamp((vb - 0.7) / 0.15) * (vb > 0.7 && vb < 0.95 ? 0.6 + 0.4 * Math.sin(vb * 90) : 1);
  const isolate = vb > 20 && vb < 23.6 ? clamp((vb - 20) / 0.6) * clamp((23.6 - vb) / 0.15) : 0;
  const lampK = on * (1 - 0.75 * isolate);
  lampL.intensity = 9 * lampK; bulbM.emissiveIntensity = 6 * lampK; ringM.emissiveIntensity = 3 * lampK; coneM.opacity = 0.05 * lampK; youSpot.intensity = 14 * isolate;
  hemi.intensity = 0.25 + 0.2 * clamp((vb - 41) / 4);
  purpleL.intensity = 0.6 * (vb < 32 ? 1.2 : 1.2 + 0.8 * Math.sin(t * 20) * clamp((vb - 32) / 2)) * (b > 37.7 ? 0 : 1) * on;
  farT.forEach(o => { const k2 = clamp((vb - 41.5 - o.d * 0.18 - o.delay * 0.8) / 0.25); o.pm.opacity = 0.55 * k2; o.bm.emissiveIntensity = 6 * k2; o.cm.opacity = 0.05 * k2; });
  ACT[YOU].glow.emissiveIntensity = 0.9 + 0.5 * clamp((vb - 24) / 1); ACT[DBT].glow.emissiveIntensity = 1.3 * (vb > 32 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 13)) : 1);
  // camera
  let si = 0; while (si < SHOTS.length - 1 && SHOTS[si + 1][0] <= vb) si++;
  const s = SHOTS[si], sEnd = si < SHOTS.length - 1 ? SHOTS[si + 1][0] : END; const u = clamp((vb - s[0]) / (sEnd - s[0]));
  const [cam, tgt, up] = shotCam(s, u);
  let shake = 0, flash = 0, ab = 0;
  for (const [hb, ta, str] of HITS) { const d = (b - hb) * BEAT; if (d >= 0 && d < 0.8) { shake += str * Math.exp(-d * 9) * 0.012; flash += str * Math.exp(-d * 18) * 0.12; ab += str * Math.exp(-d * 8) * 0.6; } }
  cam.x += Math.sin(t * 0.7) * 0.006 + Math.sin(t * 91) * shake; cam.y += Math.sin(t * 0.9 + 1) * 0.005 + Math.sin(t * 77 + 1) * shake;
  camera.up.copy(up); camera.position.copy(cam); camera.lookAt(tgt); camera.up.set(0, 1, 0);
  camera.fov = s[2].fov ?? 42; camera.updateProjectionMatrix();
  if (window.DBG) { camera.position.set(...window.DBG.c); camera.lookAt(...window.DBG.t); camera.fov = window.DBG.f || 40; camera.updateProjectionMatrix(); }
  // focus
  const f = s[2].f; let fp;
  if (s[1] === 'top') fp = V(s[2].c[0], BY, s[2].c[2]); else if (f === YOU || f === DBT) fp = headPos(f); else if (f === 'mid') fp = V(0, 1.2, 0); else if (f === 'board') fp = V(0, BY, 0); else if (f === 'clock') fp = V(0, TABLE_Y + 0.07, 0.6);
  else if (f === 'k') fp = dK.g.position.clone(); else fp = tgt.clone();
  if (f === 'q') { // focus on the piece that is moving right now
    let best = null; for (const [mb, fr, to] of MOVES) if (vb > mb - 1.2 && vb < mb + 1.5) best = sqPos(...to).lerp(sqPos(...fr), 0.3); if (best) fp = best; }
  bokeh.uniforms.focus.value = camera.position.distanceTo(fp);
  bokeh.uniforms.aperture.value = s[1] === 'path' ? 0.0003 : s[1] === 'top' ? 0.0012 : (f === 'q' || f === 'k' || f === 'clock') ? 0.0035 : f === 'mid' ? 0.0008 : 0.001;
  const fa = f === DBT ? DBT : YOU; const hp = headPos(fa); const toCam = cam.clone().sub(hp).setY(0).normalize(); const sd = V(-toCam.z, 0, toCam.x);
  key.position.copy(hp).add(toCam.clone().multiplyScalar(3)).add(sd.multiplyScalar(2.0)).add(V(0, 3.5, 0)); key.target.position.copy(hp); key.intensity = (f === YOU || f === DBT) ? 5 * on : 0; key.angle = 0.3;
  rimL.position.copy(hp).add(toCam.clone().multiplyScalar(-6)).add(V(0, 3, 0)); rimL.target.position.copy(hp); rimL.intensity = 1.2 * on; rimL.color.set(fa === DBT ? 0xb48cff : 0xc8d4ee);
  tint.intensity = 0;
  // captions
  const c = CAPS.find(x => vb >= x[0] && vb < x[1]);
  if (c) { if (cap.innerHTML !== c[2]) cap.innerHTML = c[2];
    const lt = (vb - c[0]) * BEAT, fo = clamp((c[1] - vb) * BEAT / 0.12); const fi = clamp(lt / 0.22);
    cap.style.opacity = Math.min(fi, fo); cap.style.transform = `translateY(${(1 - fi) * 8}px)`; cap.style.filter = `blur(${(1 - fi) * 5}px)`;
  } else cap.style.opacity = 0;
  const tb = vb - 54.3; const to = clamp(tb / 0.5) * clamp((END + 0.8 - vb) / 1.0);
  title.style.opacity = tb > 0 ? to : 0; title.style.transform = `scale(${1.12 - 0.12 * eOut(clamp(tb / 1.2))})`; title.style.letterSpacing = `${14 - 8 * eOut(clamp(tb / 4))}px`;
  const dim = vb > 54.3 ? lerp(1, 0.6, clamp(tb / 2)) : 1;
  grade.uniforms.uFade.value = clamp((DURATION - t) / 0.6) * dim;
  grade.uniforms.uFlash.value = Math.min(0.35, flash); grade.uniforms.uAb.value = Math.min(1.5, ab); grade.uniforms.uWarm.value = 0.15 + 0.2 * clamp((vb - 41) / 4); grade.uniforms.uT.value = (t * 30) % 97;
  wm.style.opacity = vb > 54 ? 0 : 0.8;
  composer.render();
}
window.renderAt = t => new Promise(res => { render(t); requestAnimationFrame(() => requestAnimationFrame(res)); });
window.DURATION = DURATION;
document.fonts.ready.then(() => { clkLast = ''; window.READY = true; });
