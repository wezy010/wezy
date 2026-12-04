import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const W = 1080, H = 1920;
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0d12);
scene.fog = new THREE.FogExp2(0x0b0d12, 0.022);
const camera = new THREE.PerspectiveCamera(42, W / H, 0.05, 200);

const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0, ...o });
const E = (c, i = 1) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i, roughness: 1 });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0x6a7a9c, 0x14141c, 1.7));
const moon = new THREE.DirectionalLight(0x8fa3c8, 1.3); moon.position.set(-4, 14, 8); scene.add(moon);
const rim = new THREE.DirectionalLight(0x9fb0d0, 0.0); scene.add(rim); scene.add(rim.target);
const charLight = new THREE.PointLight(0xffffff, 0, 7, 1.6); scene.add(charLight);
const fill = new THREE.PointLight(0xffffff, 0, 9, 1.8); scene.add(fill);

// ---------- cathedral ----------
const stoneM = S(0x24272e), darkM = S(0x15171c), floorM = S(0x1b1c21, { roughness: 0.8 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 60), floorM);
floor.rotation.x = -Math.PI / 2; floor.position.z = -15; scene.add(floor);
const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 34), S(0x2a1518));
carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.005, -14); scene.add(carpet);

for (const sx of [-1, 1]) {
  const wall = box(0.4, 18, 60, darkM); wall.position.set(sx * 8.2, 9, -15); scene.add(wall);
  for (let z = 0; z >= -35; z -= 5) {
    const col = box(0.8, 13, 0.8, stoneM); col.position.set(sx * 5.2, 6.5, z); scene.add(col);
    const cap = box(1.0, 0.25, 1.0, stoneM); cap.position.set(sx * 5.2, 13, z); scene.add(cap);
    // lancet window between columns on the outer wall
    if (z > -35) {
      const sh = new THREE.Shape();
      sh.moveTo(-0.55, 0); sh.lineTo(-0.55, 3.6); sh.quadraticCurveTo(-0.55, 4.6, 0, 5.3);
      sh.quadraticCurveTo(0.55, 4.6, 0.55, 3.6); sh.lineTo(0.55, 0); sh.lineTo(-0.55, 0);
      const win = new THREE.Mesh(new THREE.ShapeGeometry(sh), E(0x6a7890, 0.22));
      win.position.set(sx * 7.98, 6.5, z - 2.5); win.rotation.y = -sx * Math.PI / 2; scene.add(win);
    }
  }
  // side arches along the nave
  for (let z = 0; z > -35; z -= 5) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.18, 6, 24, Math.PI), stoneM);
    a.position.set(sx * 5.2, 13, z - 2.5); a.rotation.y = Math.PI / 2; scene.add(a);
  }
}
// ceiling ribs
for (let z = 0; z >= -35; z -= 5) {
  const r = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.16, 6, 32, Math.PI), stoneM);
  r.position.set(0, 13, z); scene.add(r);
}
// pews
const pewM = S(0x1c1614);
for (let z = -3; z >= -27; z -= 1.7) for (const sx of [-1, 1]) {
  const g = new THREE.Group();
  const seat = box(3.3, 0.08, 0.5, pewM); seat.position.y = 0.5; g.add(seat);
  const back = box(3.3, 0.6, 0.08, pewM); back.position.set(0, 0.85, -0.24); g.add(back);
  const base = box(3.3, 0.5, 0.06, pewM); base.position.set(0, 0.25, -0.1); g.add(base);
  for (const ex of [-1.65, 1.65]) { const e = box(0.08, 1.15, 0.6, pewM); e.position.set(ex, 0.58, -0.05); g.add(e); }
  g.position.set(sx * 2.85, 0, z); scene.add(g);
}
// end wall + rose window
const endWall = box(17, 18, 0.5, darkM); endWall.position.set(0, 9, -38.5); scene.add(endWall);
function roseTex() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512);
  const disc = (x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); };
  disc(0, 0, 500, '#111'); disc(0, 0, 470, '#6b6b6b');
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; disc(Math.cos(a) * 395, Math.sin(a) * 395, 62, '#000'); disc(Math.cos(a) * 395, Math.sin(a) * 395, 50, i % 2 ? '#c8c8c8' : '#8a8a8a'); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; disc(Math.cos(a) * 250, Math.sin(a) * 250, 78, '#000'); disc(Math.cos(a) * 250, Math.sin(a) * 250, 64, '#e0e0e0'); }
  g.strokeStyle = '#000'; g.lineWidth = 16;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * 150, Math.sin(a) * 150); g.lineTo(Math.cos(a) * 470, Math.sin(a) * 470); g.stroke(); }
  disc(0, 0, 160, '#000'); disc(0, 0, 140, '#ffffff'); disc(0, 0, 80, '#000'); disc(0, 0, 50, '#ffffff');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const roseMat = new THREE.MeshBasicMaterial({ map: roseTex(), color: 0x8090b0, transparent: true, fog: false });
const rose = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), roseMat);
rose.position.set(0, 10.5, -38.2); scene.add(rose);
const roseLight = new THREE.PointLight(0x8090b0, 0, 22, 1.4); roseLight.position.set(0, 9, -35); scene.add(roseLight);
// altar steps
for (let i = 0; i < 3; i++) { const s = box(10, 0.22, 2.4 - i * 0.6, stoneM); s.position.set(0, 0.11 + i * 0.22, -32.6 - i * 0.3); scene.add(s); }

// ---------- candles ----------
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,220,170,1)'); gr.addColorStop(0.25, 'rgba(255,170,90,.45)'); gr.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const candleM = S(0xf3eee2, { emissive: 0xffe9c8, emissiveIntensity: 0.55 });
const flameM = E(0xffd9a0, 3);
const flames = [], candleLights = [];
function candleRow(x, y, z, n, spacing, rotY, shelf = true) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; scene.add(g);
  if (shelf) { const s = box(n * spacing + 0.4, 0.08, 0.5, S(0x3a3c44)); s.position.y = -0.04; g.add(s);
    const legs = box(n * spacing + 0.2, y - 0.1, 0.4, darkM); legs.position.y = -(y) / 2 - 0.05; g.add(legs); }
  for (let i = 0; i < n; i++) {
    const h = 0.32 + ((i * 7919) % 5) * 0.07;
    const cx = (i - (n - 1) / 2) * spacing;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, h, 12), candleM); c.position.set(cx, h / 2, 0); g.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), flameM); f.scale.set(1, 1.9, 1); f.position.set(cx, h + 0.06, 0); g.add(f);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
    sp.scale.set(0.55, 0.55, 1); sp.position.set(cx, h + 0.07, 0); g.add(sp);
    flames.push({ f, sp, seed: i * 1.7 + x });
  }
  const l = new THREE.PointLight(0xffb36b, 6, 7, 1.6); l.position.set(0, 0.8, 0.3); g.add(l); candleLights.push(l);
  return g;
}
candleRow(-7.6, 1.5, -12.5, 8, 0.34, Math.PI / 2);   // left wall (blue)
candleRow(7.6, 1.5, -24, 7, 0.34, -Math.PI / 2);   // right wall
candleRow(0, 1.55, -34.3, 11, 0.36, 0);            // altar
candleRow(-6.8, 1.5, -5, 5, 0.34, Math.PI / 2);    // left near entrance
candleRow(6.8, 2.4, -17, 2, 0.34, -Math.PI / 2);    // right high pair (green)

// dust
const dustGeo = new THREE.BufferGeometry(); const dn = 500; const dp = new Float32Array(dn * 3);
for (let i = 0; i < dn; i++) { dp[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 14 - 7; dp[i * 3 + 1] = Math.abs(Math.sin(i * 78.233) * 43758.5453 % 1) * 7; dp[i * 3 + 2] = -Math.abs(Math.sin(i * 39.425) * 24634.6345 % 1) * 38 + 3; }
dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xaab4cc, size: 0.025, transparent: true, opacity: 0.5, depthWrite: false }));
scene.add(dust);

// ---------- characters ----------
const suitM = S(0x101116, { roughness: 0.75 }), skinM = S(0xdcd6cb, { roughness: 0.95 }), handM = S(0xe6e1d8);
function figure(color, acc) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const hip = 1.05;
  const legs = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * 0.11, hip, 0); body.add(p);
    const l = box(0.17, 1.02, 0.18, suitM); l.position.y = -0.51; p.add(l);
    const sh = box(0.19, 0.08, 0.32, S(0x08080a)); sh.position.set(0, -1.01, 0.06); p.add(sh);
    legs.push(p);
  }
  const torso = new THREE.Group(); torso.position.y = hip; body.add(torso);
  const t = box(0.56, 0.86, 0.26, suitM); t.position.y = 0.43; torso.add(t);
  // glowing shirt / tie (V shape)
  const v = new THREE.Shape(); v.moveTo(-0.12, 0); v.lineTo(0.12, 0); v.lineTo(0.035, -0.62); v.lineTo(-0.035, -0.62); v.lineTo(-0.12, 0);
  const tie = new THREE.Mesh(new THREE.ShapeGeometry(v), E(color, 1.35)); tie.position.set(0, 0.86, 0.132); torso.add(tie);
  // lapels
  for (const sx of [-1, 1]) { const lp = box(0.05, 0.55, 0.02, S(0x1d1f27)); lp.position.set(sx * 0.15, 0.6, 0.135); lp.rotation.z = sx * 0.18; torso.add(lp); }
  const head = new THREE.Group(); head.position.y = 2.13 - hip; torso.add(head);
  const hs = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 28), skinM); head.add(hs);
  const arms = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * 0.33, 0.8, 0); torso.add(p);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.78, 10), suitM); a.position.y = -0.39; p.add(a);
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), handM); hnd.position.y = -0.8; p.add(hnd);
    arms.push(p);
  }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.45, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; root.add(sh);
  const F = { root, body, torso, head, arms, legs, tie, color: new THREE.Color(color), shadow: sh };
  acc && acc(F);
  scene.add(root);
  return F;
}
const hold = (arm, ax, az) => { arm.rotation.x = ax; arm.rotation.z = az; };
const ACC = {
  cap(F) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.315, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), S(0x1b3a8a)); c.position.y = 0.05; F.head.add(c);
    const b = box(0.34, 0.03, 0.28, S(0x1b3a8a)); b.position.set(0, 0.08, 0.32); F.head.add(b);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), S(0xc4622a, { roughness: 0.7 })); ball.position.set(0, -0.86, 0.12); F.arms[1].add(ball); F.ball = ball; },
  phones(F) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 32, Math.PI), S(0x222222)); band.position.y = 0.02; F.head.add(band);
    for (const sx of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 20), E(0xf5c518, 0.9)); cup.rotation.z = Math.PI / 2; cup.position.set(sx * 0.31, 0, 0); F.head.add(cup); } },
  guitar(F) { const g = new THREE.Group(); const wood = S(0x4a2418, { roughness: 0.6 });
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), wood); b1.scale.z = 0.35; g.add(b1);
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), wood); b2.scale.z = 0.35; b2.position.y = 0.22; g.add(b2);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), S(0x050505)); hole.position.set(0, 0.16, 0.075); g.add(hole);
    const neck = box(0.06, 0.62, 0.04, S(0x1a0d08)); neck.position.y = 0.65; g.add(neck);
    g.position.set(0.02, 0.32, 0.26); g.rotation.z = -1.0; F.torso.add(g); F.guitar = g; },
  glasses(F) { for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 24), S(0x050505)); r.position.set(sx * 0.1, 0.03, 0.29); F.head.add(r); }
    const br = box(0.06, 0.012, 0.012, S(0x050505)); br.position.set(0, 0.05, 0.3); F.head.add(br);
    const book = box(0.32, 0.42, 0.06, S(0x123a2c)); book.position.set(-0.16, 0.5, 0.25); book.rotation.y = 0.2; F.torso.add(book); F.book = book; },
  cup(F) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.16, 16), S(0xf1ece4)); c.position.set(0, -0.86, 0.05); F.arms[1].add(c);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.06, 16), E(0xf472b6, 0.8)); s.position.set(0, -0.86, 0.05); F.arms[1].add(s);
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 24), S(0x6b2a4a)); sc.rotation.x = Math.PI / 2; sc.position.y = 0.88; F.torso.add(sc); },
  beanie(F) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), S(0xd8641c)); c.position.y = 0.04; F.head.add(c);
    const rr = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.05, 8, 32), S(0xb4500f)); rr.rotation.x = Math.PI / 2; rr.position.y = 0.06; F.head.add(rr);
    const bag = box(0.48, 0.6, 0.24, S(0x3a2a1c)); bag.position.set(0, 0.45, -0.25); F.torso.add(bag); },
  phone(F) { const p = box(0.085, 0.16, 0.015, S(0x111111)); p.position.set(0, -0.84, 0.08); p.rotation.x = -0.9; F.arms[1].add(p);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), E(0xd9b8ff, 2.2)); scr.position.set(0, 0, 0.0085); p.add(scr);
    const pl = new THREE.PointLight(0xb58cff, 0.8, 1.6, 1.5); pl.position.set(0, 0.1, 0.25); p.add(pl); F.phoneLight = pl; F.screen = scr; },
};
const CH = [
  { c: 0x3b82f6, kw: '#4c8dff', acc: ACC.cap, home: [-6.4, -12.5], yaw: Math.PI / 2, l1: ['einer wollte ', 'spielen'], l2: ['doch keiner warf ', 'ZURÜCK'] },
  { c: 0xfacc15, kw: '#f8cc1c', acc: ACC.phones, home: [0, -9.2], yaw: 0.25, l1: ['eine wollte ', 'tanzen'], l2: ['doch sie tanzte ', 'ALLEIN'] },
  { c: 0xef4444, kw: '#ff4d4d', acc: ACC.guitar, home: [-2.2, -32.6], yaw: 0.12, l1: ['einer wollte ', 'singen'], l2: ['doch keiner sang ', 'MIT'] },
  { c: 0x34d399, kw: '#3ee0a2', acc: ACC.glasses, home: [5.55, -20.75], yaw: -1.0, l1: ['eine wollte ', 'erzählen'], l2: ['doch keiner hörte ', 'ZU'] },
  { c: 0xf472b6, kw: '#ff7cc0', acc: ACC.cup, home: [0, -25.0], yaw: 0.0, l1: ['einer wollte ', 'raus'], l2: ['doch er blieb ', 'DRINNEN'] },
  { c: 0xfb923c, kw: '#ff9a45', acc: ACC.beanie, home: [2.6, -32.5], yaw: -0.15, l1: ['eine wollte ', 'wandern'], l2: ['doch sie ging ', 'NIE LOS'] },
  { c: 0xa855f7, kw: '#b57bff', acc: ACC.phone, home: [1.5, -2.6], yaw: Math.PI, l1: ['bis einer ', 'fragte'], l2: ['„wer ist ', 'DABEI?“'] },
];
const figs = CH.map(ch => figure(ch.c, ch.acc));
const gather = [[-2.4, -15.2, 0.35], [-1.6, -14.2, 0.25], [-0.6, -13.6, 0.08], [0.6, -13.6, -0.08], [1.6, -14.2, -0.25], [2.4, -15.2, -0.35], [0, -16.6, 0]];

// ---------- timeline ----------
const L = 2.1, T0 = 3.2;
const segs = [{ t0: 0, t1: T0, type: 'intro', text: ['sieben waren allein im dunkeln…', ''] }];
CH.forEach((ch, i) => { const a = T0 + i * 2 * L; segs.push({ t0: a, t1: a + L, type: 'char', i, shot: 1, text: ch.l1 }); segs.push({ t0: a + L, t1: a + 2 * L, type: 'char', i, shot: 2, text: ch.l2 }); });
const tF = T0 + 14 * L;
segs.push({ t0: tF, t1: tF + 4.2, type: 'final', text: ['und keiner war mehr ', 'allein'] });
segs.push({ t0: tF + 4.2, t1: tF + 8.6, type: 'end' });
export const DURATION = tF + 8.6;

const ease = x => x * x * (3 - 2 * x);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function pose(F, i, t, mode) {
  const r = F.root, ch = CH[i];
  // reset
  F.body.position.set(0, 0, 0); F.body.rotation.set(0, 0, 0); F.torso.rotation.set(0, 0, 0); F.head.rotation.set(0, 0, 0);
  F.legs.forEach(l => l.rotation.set(0, 0, 0));
  hold(F.arms[0], 0, -0.06); hold(F.arms[1], 0, 0.06);
  const br = Math.sin(t * 2.1 + i) * 0.012; F.torso.position.y = 1.05 + br;
  if (mode === 'final') {
    const g = gather[i]; r.position.set(g[0], 0, g[1]); r.rotation.y = g[2];
    F.head.rotation.y = Math.sin(t * 0.8 + i) * 0.15; return;
  }
  r.position.set(ch.home[0], 0, ch.home[1]); r.rotation.y = ch.yaw;
  switch (i) {
    case 0: hold(F.arms[1], -0.35, 0.25); F.ball.position.y = -0.86; F.head.rotation.x = 0.15; break; // looks down at ball
    case 1: { const s = Math.sin(t * 4.2); F.body.rotation.z = s * 0.07; F.torso.rotation.z = s * 0.05; F.body.position.y = Math.abs(Math.sin(t * 4.2)) * 0.05;
      hold(F.arms[0], -0.4 + s * 0.3, -0.5); hold(F.arms[1], -0.4 - s * 0.3, 0.5); F.head.rotation.z = -s * 0.12; F.head.rotation.x = -0.1; break; }
    case 2: hold(F.arms[0], -1.0, -0.2); hold(F.arms[1], -0.6, 0.45 + Math.sin(t * 9) * 0.06); F.head.rotation.x = 0.28; F.head.rotation.z = 0.12; break;
    case 3: hold(F.arms[0], -0.9, -0.35); F.head.rotation.y = 0.25 + Math.sin(t * 0.7) * 0.06; F.torso.rotation.z = 0.06; break;
    case 4: hold(F.arms[1], -1.25, 0.2); F.head.rotation.x = 0.1; F.head.rotation.y = 0.3 + Math.sin(t * 0.6) * 0.08; break;
    case 5: // sitting on altar step, slumped
      F.body.position.y = -0.62; F.body.position.z = 0.0; r.position.y = 0;
      F.legs.forEach((l, k) => { l.rotation.x = -1.2; l.rotation.z = (k ? 1 : -1) * 0.12; });
      F.torso.rotation.x = 0.28; F.head.rotation.x = 0.35; hold(F.arms[0], -0.7, -0.3); hold(F.arms[1], -0.7, 0.3); break;
    case 6: hold(F.arms[1], -1.15, 0.25); F.head.rotation.x = 0.45; break;
  }
}

// camera per segment
function shotCam(i, shot, u) {
  const ch = CH[i], P = new THREE.Vector3(ch.home[0], 0, ch.home[1]);
  const presets = [
    [[7.0, 1.7, 0.3, 1.6, 0.5], [4.0, 1.9, 0.45, 1.75, 0.35]],
    [[7.0, 1.6, -0.5, 1.4, -0.4], [4.0, 1.9, -0.3, 1.75, -0.3]],
    [[7.0, 1.5, 0.2, 2.8, 0.2], [4.4, 1.5, 0.3, 1.9, 0.3]],
    [[6.6, 1.7, -0.3, 1.6, 0.6], [3.8, 2.0, -0.2, 1.8, 0.25]],
    [[8.0, 1.4, 0.12, 2.8, -0.5], [4.0, 1.8, 0.25, 1.7, 0.3]],
    [[6.4, 1.8, 0.2, 1.3, 0.0], [3.8, 1.5, 0.1, 1.05, 0.0]],
    [[5.4, 1.8, 0.3, 1.5, -0.1], [3.6, 1.9, 0.12, 1.8, 0.0]],
  ];
  const [dist, h, side, th, off] = presets[i][shot - 1];
  const d = dist * (1 - 0.1 * ease(u));
  const a = ch.yaw + side;
  const cam = new THREE.Vector3(P.x + Math.sin(a) * d, h + 0.08 * u, P.z + Math.cos(a) * d);
  const perp = new THREE.Vector3(Math.cos(ch.yaw), 0, -Math.sin(ch.yaw));
  const tgt = P.clone().add(new THREE.Vector3(0, th, 0)).add(perp.multiplyScalar(off));
  return [cam, tgt];
}

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.5, 0.78); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT*7.13)*43758.5453);}
    void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb;
      float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,.92); c*=vec3(.96,.98,1.04);
      vec2 q=vUv-.5; q.x*=.75; float v=smoothstep(.85,.2,length(q)); c*=mix(.35,1.,v);
      c+= (h(vUv*1000.)-.5)*.045; c*=uFade; gl_FragColor=vec4(c,1.); }`,
});
composer.addPass(grade);

// ---------- render(t) ----------
const cap = document.getElementById('cap'), endEl = document.getElementById('end');
const logo = document.getElementById('logo'), pill = document.getElementById('pill'), word = document.getElementById('word'), tag = document.getElementById('tag');
let lastSeg = null;
const roseBase = new THREE.Color(0x8090b0);
function render(t) {
  const seg = segs.find(s => t >= s.t0 && t < s.t1) || segs[segs.length - 1];
  const u = (t - seg.t0) / (seg.t1 - seg.t0);
  // characters
  figs.forEach((F, i) => { F.root.visible = true; pose(F, i, t, seg.type === 'final' ? 'final' : 'home'); });
  if (seg.type === 'final') figs.forEach(F => F.root.position.y = 0);
  // candle flicker
  flames.forEach(o => { const k = 1 + 0.12 * Math.sin(t * 11 + o.seed * 3) + 0.06 * Math.sin(t * 23 + o.seed); o.f.scale.y = 1.9 * k; o.sp.material.opacity = 0.75 * k; });
  const finalBoost = seg.type === 'final' ? 1 + 1.2 * ease(clamp(u * 1.5)) : 1;
  candleLights.forEach((l, k) => l.intensity = (6 + Math.sin(t * 9 + k) * 0.6) * finalBoost);
  dust.position.y = Math.sin(t * 0.3) * 0.15; dust.rotation.y = t * 0.004;
  // rose window tint
  let rc = roseBase.clone(), ri = 0.9;
  if (seg.type === 'char') { rc = new THREE.Color(CH[seg.i].c).lerp(new THREE.Color(0x222222), 0.15); ri = 1.0; }
  if (seg.type === 'final') { rc = new THREE.Color(0x8b5cf6).lerp(new THREE.Color(0xec4899), 0.5 + 0.5 * Math.sin(t)); ri = 1.3; }
  roseMat.color.copy(rc).multiplyScalar(ri); roseLight.color.copy(rc); roseLight.intensity = seg.type === 'final' ? 30 : 12;

  charLight.intensity = 0; fill.intensity = 0; rim.intensity = 0;
  if (seg.type === 'intro') {
    const k = ease(u);
    camera.position.set(0.3, 2.1 - 0.1 * k, 5.5 - 2.2 * k); camera.lookAt(0, 4.4, -30); camera.fov = 46;
    // figures appear with ties glowing
  } else if (seg.type === 'char') {
    const [c, tg] = shotCam(seg.i, seg.shot, u); camera.position.copy(c); camera.lookAt(tg); camera.fov = seg.shot === 1 ? 44 : 40;
    const F = figs[seg.i];
    const hp = new THREE.Vector3(); F.head.getWorldPosition(hp);
    charLight.color.copy(F.color).lerp(new THREE.Color(0xffffff), 0.35); charLight.intensity = 1.2;
    charLight.position.copy(hp).add(c.clone().sub(hp).setY(0).normalize().multiplyScalar(2.2)).add(new THREE.Vector3(0, -0.2, 0));
    fill.color.set(0xc8d4f0); fill.intensity = 1.4; fill.position.copy(hp).add(new THREE.Vector3(0, 2.2, 0)).add(c.clone().sub(hp).setY(0).normalize().multiplyScalar(-1.0));
    rim.position.copy(hp).add(c.clone().sub(hp).setY(0).normalize().multiplyScalar(-6)).add(new THREE.Vector3(0, 4, 0)); rim.target.position.copy(hp); rim.intensity = 1.2;
    if (seg.i === 6 && seg.shot === 2) { // looks up from the phone
      const k = ease(clamp(u * 2)); F.head.rotation.x = 0.45 * (1 - k) - 0.05 * k; F.phoneLight.intensity = 0.8 + 1.5 * k; }
    if (seg.i === 0 && seg.shot === 2) { F.head.rotation.x = 0.15 - 0.3 * ease(clamp(u * 2)); }
  } else if (seg.type === 'final') {
    const k = ease(u);
    camera.position.set(0, 2.3, -1.0 - 2.4 * k); camera.lookAt(0, 2.4, -24); camera.fov = 44;
    charLight.color.set(0xd8c4ff); charLight.intensity = 5; charLight.distance = 14; charLight.position.set(0, 3.2, -11.5);
    figs[6].phoneLight.intensity = 1.6;
    // everyone turns towards the asker
    figs.forEach((F, i) => { if (i < 6) F.head.rotation.y = (i < 3 ? 1 : -1) * 0.25 * (1 - k * 0.3); });
  }
  camera.updateProjectionMatrix();
  // text
  if (seg.text && seg.type !== 'end') {
    const [a, b] = seg.text; const kw = seg.type === 'char' ? CH[seg.i].kw : null;
    const html = seg.type === 'final' ? `${a}<b class="g">${b}</b>` : b ? `${a}<b style="color:${kw}">${b}</b>` : a;
    if (cap.innerHTML !== html) cap.innerHTML = html;
    const dur = seg.t1 - seg.t0, lt = t - seg.t0;
    const fi = seg.type === 'intro' ? clamp((lt - 0.5) / 0.6) : clamp(lt / 0.28);
    const fo = clamp((seg.t1 - t) / 0.22);
    const o = Math.min(fi, fo);
    cap.style.opacity = o; cap.style.filter = `blur(${(1 - fi) * 6}px)`; cap.style.transform = `translateY(${(1 - fi) * 10}px)`;
  } else cap.style.opacity = 0;
  // fade in at start, fade to end card
  let fade = clamp(t / 0.8);
  if (seg.type === 'final') fade *= clamp((seg.t1 - t) / 0.5);
  if (seg.type === 'end') fade = 0;
  grade.uniforms.uFade.value = fade; grade.uniforms.uT.value = (t * 30) % 97;
  const eo = seg.type === 'end' ? clamp((t - seg.t0) / 0.4) : 0;
  endEl.style.opacity = eo;
  document.getElementById('wm').style.opacity = seg.type === 'end' ? 0 : 1;
  if (seg.type === 'end') {
    const lt = t - seg.t0;
    const p1 = ease(clamp((lt - 0.1) / 0.55)), p2 = ease(clamp((lt - 0.9) / 0.5)), p3 = ease(clamp((lt - 1.5) / 0.5));
    logo.style.transform = `scale(${0.7 + 0.3 * p1})`; logo.style.opacity = p1;
    word.style.opacity = p1; tag.style.opacity = p2; tag.style.transform = `translateY(${(1 - p2) * 14}px)`;
    pill.style.opacity = p3; pill.style.transform = `translateY(${(1 - p3) * 30}px)`;
  }
  composer.render();
}
window.renderAt = t => new Promise(res => { render(t); requestAnimationFrame(() => requestAnimationFrame(res)); });
window.DURATION = DURATION;
document.fonts.ready.then(() => { window.READY = true; });
