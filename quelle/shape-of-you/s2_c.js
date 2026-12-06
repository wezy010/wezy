
// =====================================================================
// s2_c: people, words, camera path, post
// =====================================================================
function into(P, par, x, y, z, ry = 0, s = 1) { P.parent && P.parent.remove(P); par.add(P); P.position.set(x, y, z); P.rotation.set(0, ry, 0); P.scale.setScalar(s); return P; }
function girl(dress = 0xe0507a) {
  const P = person({ body: dress, legs: dress, robe: true, hair: '#3a2014', skin: '#f0c09a', eye: '#2a6a9a', trim: 0xffffff });
  const hm = new THREE.MeshStandardMaterial({ color: '#3a2014', roughness: 0.9 }); const h = P.userData.head;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.78, 0.12).translate(0, -0.1, 0), hm); back.position.set(0, 0.4, -0.23); back.castShadow = true; h.add(back);
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.3), hm); side.position.set(s * 0.26, 0.2, -0.06); h.add(side); }
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.08), MC(0xff3a6a)); bow.position.set(0.1, 0.56, -0.2); h.add(bow);
  return P;
}
const boy = (shirt = 0x3a6ad0) => person({ body: shirt, legs: 0x2a2a38, hair: '#2a1a10', skin: '#e2a882', eye: '#3a2a1a', trim: 0xf0f0f0 });
const BOY1 = into(boy(), VIL, 2, 0.2, -2.2, Math.PI / 2), GIRL1 = into(girl(), VIL, 8.3, 0.5, -4.8, 0);
const FLOW = grp(VIL); { mb(0.08, 0.36, 0.08, MC(0x3a8a3a), 0, 0, 0, FLOW); for (let k = 0; k < 7; k++) mb(0.12, 0.12, 0.12, MC([0xff3a5a, 0xffc0d0, 0xffe040][k % 3]), Math.cos(k) * 0.1, 0.34 + (k % 2) * 0.08, Math.sin(k) * 0.1, FLOW); mb(0.22, 0.12, 0.22, MC(0xf0f0f0), 0, 0.15, 0, FLOW); }
const GIRL2 = into(girl(), RG, -0.6, 0.55, -4.7, Math.PI), BOY2 = into(boy(), RG, 0.6, 0.55, -4.7, Math.PI);
const PHONE = grp(RG); { mb(0.36, 0.52, 0.04, MC(0x1a1a1e, { roughness: 0.3, metalness: 0.4 }), 0, -0.26, 0, PHONE); }
const PHRT = new THREE.WebGLRenderTarget(768, 768, { samples: 4, type: THREE.HalfFloatType });
const PSCR = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), new THREE.MeshBasicMaterial({ map: PHRT.texture })); PSCR.rotation.y = Math.PI; PSCR.position.set(0, 0, -0.025); PHONE.add(PSCR);
const FAM = [[-1.8, 0x3a8a5a, false, 1], [-0.6, 0xc04040, true, 1], [0.6, 0x8a5ac0, true, 0.75], [1.8, 0xe09a30, false, 0.7]].map(([x, c, g, s]) => into(g ? girl(c) : boy(c), FG, x, 0, 5.8, 0, s));
const GIRL3 = into(girl(), TAXI, -1.45, 0.12, -0.42, Math.PI / 2), BOY3 = into(boy(), TAXI, -1.45, 0.12, 0.42, Math.PI / 2), DRIVER = into(boy(0x2a2a2a), TAXI, 0.4, 0.12, 0.55, Math.PI / 2);
const GIRL4 = into(girl(), NW, 59.6, DECK, -44.5, Math.PI / 2), BOY4 = into(boy(), NW, 60.4, DECK, -44.5, -Math.PI / 2);

// ---------- words ----------
const GOLD = { col: 0xf0b43a, edge: 0x8a5212, font: 'DejaVu Serif' };
function GW(txt, width, o) { const px = o.px ?? 14; const r = rasterWord(txt, px, o.font ?? 'DejaVu Serif'); const vs = width / r.w; return word(txt, { ...GOLD, px, vs, depth: 2, ...o }); }
const wp = (par, x, y, z) => par.localToWorld(V(x, y, z));
VIL.updateMatrixWorld(true); NW.updateMatrixWorld(true); GAL.updateMatrixWorld(true); FG.updateMatrixWorld(true);
GW('WEEK', 3.6, { pos: V(GO.x, 7.75, GO.z - 8.15), tin: 0.62, tout: 99, glow: 1.2, emi: 0.15 });
const wSTORY = GW('STORY', 7, { pos: V(-6, 6.0, 0.3), tin: 1.45, tout: 2.45, glow: 1.5, emi: 0.15, depth: 3 });
GW('FIRST', 1.7, { pos: V(7.4, 3.25, -4.28), tin: 3.35, tout: 5.3, glow: 1.2, emi: 0.1 });
GW('DATE', 1.5, { pos: V(9.3, 3.25, -4.28), tin: 3.75, tout: 5.3, glow: 1.2, emi: 0.1 });
GW('THRIFTY', 4.3, { pos: V(BAN_X + 0.08, 4.7, 0), rot: [0, Math.PI / 2, 0], tin: 5.68, tout: 7.2, glow: 1.2, emi: 0.1 });
GW('ALL YOU CAN EAT', 6.8, { pos: V(0, 5.2, 0.42), parent: RG, tin: 6.3, tout: 99, glow: 2.2, emi: 0.35, col: 0xffd060 });
GW('BAG', 0.75, { pos: V(-1.8, 2.3, -4.7), parent: RG, tin: 7.85, tout: 9.0, glow: 1.2 });
GW('PLATE', 1.1, { pos: V(1.6, 3.0, -5.7), parent: RG, tin: 8.78, tout: 10.0, glow: 1.2 });
GW('HOURS', 1.6, { pos: V(0, 4.95, -9.75), parent: RG, tin: 10.33, tout: 11.2, glow: 1.2 });
GW('SWEET', 0.75, { pos: V(0.45, 2.15, -5.75), rot: [0, Math.PI, 0], parent: RG, tin: 11.27, tout: 11.95, glow: 1.0, col: 0xff8ab0, edge: 0xa03050 });
GW('SOUR', 0.62, { pos: V(-0.45, 2.15, -5.75), rot: [0, Math.PI, 0], parent: RG, tin: 11.74, tout: 12.1, glow: 1.0, col: 0x9ae060, edge: 0x3a7a20 });
GW('FAMILY', 3.3, { pos: V(0, 4.25, 4.72), parent: FG, tin: 12.92, tout: 99, glow: 1.2, emi: 0.1 });
GW('OKAY', 2.0, { pos: V(0, 2.45, 6.6), parent: FG, tin: 13.84, tout: 14.6, glow: 1.4 });
for (const ry of [0, Math.PI]) word('TAXI', { pos: V(0, 2.76, ry ? -0.17 : 0.17), rot: [0, ry, 0], parent: TAXI, vs: 0.034, px: 14, font: 'DejaVu Sans', neon: true, col: 0xffe070, edge: 0xffe070, emi: 2.4, tin: 15.75, tout: 99, lk: 0, boardCol: 0x111111 });
GW('KISS', 0.42, { pos: V(-1.25, 2.08, 0), rot: [0, Math.PI / 2, 0], parent: TAXI, tin: 16.2, tout: 17.4, glow: 2, emi: 0.6, col: 0xff6a9a, edge: 0xa02050 });
GW('DRIVER', 0.55, { pos: V(1.42, 1.92, -0.05), rot: [0, -Math.PI / 2, 0], parent: TAXI, tin: 17.8, tout: 18.6, glow: 1.2 });
GW('RADIO', 0.4, { pos: V(1.3, 1.36, 0), rot: [0, -Math.PI / 2, 0], parent: TAXI, tin: 18.43, tout: 19.0, glow: 1.2 });
word('SINGING', { pos: V(RBX, DECK + 6.0, -33.0), rot: [0, Math.PI, 0], parent: NW, vs: 0.11, px: 14, font: 'DejaVu Sans', neon: true, col: 0xff4a9a, edge: 0xff4a9a, emi: 2.6, tin: 19.62, tout: 99, lk: 40 });
GW('LOVE', 5.0, { pos: V(RBX, DECK + 5.4, -50.5), parent: NW, tin: 21.75, tout: 23.1, glow: 2.2, emi: 0.4, col: 0xff7aa0, edge: 0xb02a50, depth: 3 });
GW('HANDMADE', 2.8, { pos: V(RBX, DECK + 2.75, -44.3), parent: NW, tin: 23.45, tout: 25.8, glow: 1.4, emi: 0.15 });
GW('FOLLOW', 1.9, { pos: V(RBX - 1.0, DECK + 2.6, -48.2), parent: NW, tin: 26.7, tout: 28.0, glow: 1.4, emi: 0.15 });
GW('LEAD', 1.4, { pos: V(RBX + 1.3, DECK + 2.2, -48.6), parent: NW, tin: 27.25, tout: 28.1, glow: 1.4, emi: 0.15 });
const wCRAZY = GW('CRAZY', 3.6, { pos: jumpMid(28.8).sub(NO).add(V(0, 0.7, -3.2)), parent: NW, tin: 28.45, tout: 29.5, glow: 2.4, emi: 0.4, col: 0xffd060, depth: 3 });
GW('TALK', 0.95, { pos: V(0.1, 2.75, 0.15), parent: BOAT, tin: 30.85, tout: 31.6, glow: 1.4, emi: 0.2 });
GW('WAIST', 1.0, { pos: V(-0.75, 2.25, 0.3), parent: BOAT, tin: 33.35, tout: 35.2, glow: 1.4, emi: 0.2 });
GW('BODY', 0.9, { pos: V(0.85, 2.05, 0.35), parent: BOAT, tin: 34.2, tout: 35.3, glow: 1.4, emi: 0.2 });
for (const [i, bx] of BR.entries()) { const t0 = i ? 38.45 : 36.66, t1 = i ? 39.0 : 37.21;
  GW('FOLLOW', 3.6, { pos: V(bx - 2.15, 4.3, RZC - 2.4), rot: [0, -Math.PI / 2, 0], parent: NW, tin: t0, tout: 99, glow: 1.6, emi: 0.2 });
  GW('MY LEAD', 3.8, { pos: V(bx - 2.15, 4.3, RZC + 2.3), rot: [0, -Math.PI / 2, 0], parent: NW, tin: t1, tout: 99, glow: 1.6, emi: 0.2 }); }
GW('SHAPE', 15, { pos: V(SFX, 14, -66), rot: [-Math.PI / 2, 0, 0], parent: NW, tin: 42.45, tout: 43.9, glow: 2.0, emi: 0.3, depth: 3 });
GW('OF YOU', 13, { pos: V(SFX, 14, -60.5), rot: [-Math.PI / 2, 0, 0], parent: NW, tin: 42.9, tout: 43.9, glow: 2.0, emi: 0.3, depth: 3 });
GW('PUSH', 1.0, { pos: V(-1.2, 2.3, 0.3), parent: BOAT, tin: 44.0, tout: 46.0, glow: 1.4, emi: 0.2, col: 0xff6a6a, edge: 0x902a2a });
GW('PULL', 1.0, { pos: V(1.2, 2.3, 0.3), parent: BOAT, tin: 44.45, tout: 46.0, glow: 1.4, emi: 0.2, col: 0x6ab0ff, edge: 0x2a4a90 });
GW('MAGNET', 1.6, { pos: V(0, 3.05, 0.3), parent: BOAT, tin: 44.95, tout: 46.0, glow: 1.6, emi: 0.2 });
GW('HEART', 1.5, { pos: V(0, 3.0, 0.5), parent: BOAT, tin: 46.85, tout: 48.2, glow: 1.6, emi: 0.3, col: 0xff6a8a, edge: 0xa02a4a });
GW('FALLING', 1.7, { pos: V(0, 2.55, 0.6), parent: BOAT, tin: 47.3, tout: 48.2, glow: 1.6, emi: 0.2 });

function jumpMid(t) {
  if (t < 27.7) { const u = smooth(26.35, 27.65, t); return np(60, DECK, lerp(-44.55, -49.35, u)); }
  if (t < 29.25) { const u = clamp((t - 27.7) / 1.55); const e = 1 - (1 - u) * (1 - u); const a0 = V(60, DECK + 0.6, -49.7), a1 = V(boatX(29.25), WY + 0.17, -61);
    const y = lerp(a0.y, a1.y, u * u) + Math.sin(u * Math.PI) * 2.2 * (1 - u); return np(lerp(a0.x, a1.x, e), y, lerp(a0.z, a1.z, e)); }
  return np(boatX(t), WY + 0.17, -61);
}
// ---------- camera ----------
// key: [t, P, T, roll?]  segment: { k: keys, off: t => Vector3 (optional), w: world }
const PFILL = V(GO.x, PAINT_C.y, GO.z + PAINT_C.z + (PAINT_W / 2) / Math.tan(25 * Math.PI / 180));
const PCT = V(GO.x, PAINT_C.y, GO.z + PAINT_C.z);
const PV = { p: V(-22, 7.5, 0.8), t: V(6, 2.5, -1.5) };
const RW = (x, y, z) => RP(x, y, z);
const FW_ = (x, y, z) => wp(FG, x, y, z);
const PH_POS = V(-0.6, 2.22, -5.3); // phone (RG local), screen faces -z
const PH_FILL = V(PH_POS.x, PH_POS.y, PH_POS.z - 0.025 - 0.16 / Math.tan(25 * Math.PI / 180));
const FP = { p: V(0, 1.75, 10.5), t: V(0, 1.75, 0) };
const tOff = (t) => V(NO.x + taxiX(clamp(t, 14.86, 19.4)), NO.y, NO.z - 2.0);
const bOff = (t) => V(NO.x + boatX(t), NO.y + WY, NO.z + RZC - 1.0);
const ENDP = { p: V(2, 9, 13), t: V(0, 1.2, 0) };
const SEGS = [
  { w: 'G', k: [[0, V(GO.x, 3.5, GO.z + 4.5), PCT], [0.7, V(GO.x + 0.25, 3.8, GO.z - 1.5), PCT], [1.4, PFILL, PCT]] },
  { w: 'V', k: [[1.4, PV.p, PV.t], [2.35, V(-8, 4.2, 1.8), V(7, 2.2, -2.5)], [3.2, V(2.6, 1.7, 2.6), V(8.3, 2.3, -4.5)], [4.4, V(10.5, 1.7, -0.2), V(8.0, 1.5, -3.0)],
    [5.25, V(14.5, 2.0, 0.2), V(10.0, 2.2, -2.6)], [5.9, V(15.6, 2.2, 0.0), V(12.0, 4.0, -1.0)], [6.35, V(16.2, 2.2, 0.4), V(19, 4.6, 4.5)], [6.9, V(18.6, 2.0, 0.6), V(19, 3.2, 4.5)]] },
  { w: 'R', k: [[6.9, V(18.6, 2.0, 0.6), V(19, 3.2, 4.5)], [7.25, RW(0.2, 2.1, 1.4), RW(0, 1.9, -3)], [7.7, RW(-1.0, 2.5, -2.0), RW(-1.7, 2.0, -4.9)],
    [8.35, RW(-1.3, 2.45, -2.7), RW(-1.8, 2.1, -4.8)], [8.95, RW(1.9, 2.6, -3.4), RW(1.6, 2.4, -5.7)], [9.6, RW(4.6, 2.15, -6.2), RW(-2, 1.9, -6.2)],
    [10.35, RW(0.0, 3.9, -6.6), RW(-0.35, 4.35, -9.9)], [10.85, RW(0.0, 3.95, -6.9), RW(-0.25, 4.4, -9.9)], [11.15, RW(0, 2.6, -8.3), RW(0, 1.9, -5.6)], [11.9, RW(-0.5, 2.35, -7.0), RW(-0.6, 2.1, -4.9)], [12.75, RW(PH_FILL.x, PH_FILL.y, PH_FILL.z), RW(PH_POS.x, PH_POS.y, PH_POS.z)]] },
  { w: 'F', k: [[12.75, FW_(FP.p.x, FP.p.y, FP.p.z), FW_(FP.t.x, FP.t.y, FP.t.z)], [13.55, FW_(0.3, 2.0, 10.0), FW_(0, 2.6, 5)], [14.15, FW_(0, 1.8, 8.8), FW_(0, 2.4, 5)], [14.86, FW_(0, 1.6, 8.5), FW_(0, 30, 2)]] },
  { w: 'N', off: tOff, k: [[14.86, V(-7, 1.6, 7), V(-6, 30, 3.5)], [15.45, V(-4, 1.8, 6.6), V(0, 1.4, 0)], [15.95, V(0.6, 3.5, 3.6), V(0, 2.75, 0)],
    [16.3, V(-0.9, 1.85, 1.7), V(-1.3, 1.65, 0)], [16.75, V(0.0, 1.85, 0.25), V(-1.45, 1.75, 0)], [17.35, V(0.15, 1.85, 0.0), V(-1.45, 1.75, 0)],
    [17.8, V(-0.6, 2.0, 0.0), V(1.3, 1.75, 0.3)], [18.35, V(0.4, 1.6, -0.15), V(1.35, 1.15, 0)], [18.9, V(0.9, 1.2, 0), V(1.35, 1.12, 0)], [19.36, V(1.3, 1.12, 0), V(1.35, 1.12, 0)]] },
  { w: 'N', k: [[19.36, np(RBX, DECK + 2.2, -34.32), np(RBX, DECK + 2.2, -30)], [20.25, np(RBX, DECK + 2.7, -40.5), np(RBX, DECK + 2.9, -30)], [21.0, np(56.5, DECK + 3.0, -39.0), np(60, DECK + 1.6, -44.5)],
    [22.3, np(63.8, DECK + 1.7, -40.0), np(60, DECK + 2.9, -47)], [23.5, np(RBX, DECK + 2.3, -39.6), np(RBX, DECK + 3.5, -44.5)], [24.8, np(57, DECK + 4.6, -40.5), np(60, DECK + 2.6, -45)],
    [26.1, np(58.8, DECK + 2.7, -41.2), np(59.4, DECK + 2.2, -47.5)], [27.6, jumpMid(27.6).add(V(0, 2.6, 4.6)), jumpMid(27.6).add(V(0, 0.8, -3))]] },
  { w: 'N', off: jumpMid, k: [[27.6, V(0, 2.6, 4.6), V(0, 0.8, -3)], [28.2, V(0.6, 3.2, 3.0), V(0, 0.6, -2)], [28.8, V(0.8, 3.0, 2.6), V(0, 0.4, -1.5)], [29.3, V(1.5, 2.6, 4.0), V(0, 0.9, 0)], [29.6, V(3.5, 3.23, 5.5), V(0, 0.83, 0)]] },
  { w: 'N', off: bOff, k: [[29.6, V(3.5, 3.4, 5.5), V(0, 1.0, 0)], [30.9, V(2.2, 1.85, 3.4), V(0, 1.75, 0)], [32.3, V(-2.6, 0.9, 4.0), V(0, 1.6, 0)], [33.4, V(-1.0, 1.8, 3.7), V(-0.1, 1.8, 0)],
    [34.3, V(0.9, 1.75, 3.7), V(0.1, 1.75, 0)], [35.4, V(-4.5, 2.2, 3.3), V(0, 1.4, 0)], [36.4, V(-7.5, 2.5, 0.8), V(8, 2.8, 0)], [37.6, V(-6.2, 2.0, 0.2), V(8, 2.2, 0)],
    [38.6, V(-6.5, 2.4, -1.0), V(8, 3.0, 0)], [39.6, V(-3.5, 3.0, 0), V(9, 4.2, 0)]] },
  { w: 'N', k: [[39.6, null, null], [40.5, null, null], [41.35, np(SFX, 80, -83), np(SFX, 0, -84.6)], [43.3, np(SFX, 73, -83), np(SFX, 0, -84.6)], [43.9, null, null]] },
  { w: 'N', off: bOff, k: [[43.9, V(0, 10, 6), V(0, 1.4, 0)], [44.35, V(0, 2.4, 5.0), V(0, 2.2, 0)], [45.6, V(-1.6, 2.0, 4.0), V(0, 2.2, 0)], [46.6, V(0.4, 1.6, 3.9), V(0, 9, 0)],
    [47.6, V(0, 1.85, 3.5), V(0, 1.9, 0)], [48.3, ENDP.p, ENDP.t]] },
  { w: 'G', k: [[48.3, PFILL, PCT], [48.8, V(GO.x, 3.5, GO.z + 4.5), PCT]] },
];
// fill rocket keys (world) from boat-relative poses
{ const s = SEGS.find(q => q.k[0][1] === null).k; const o0 = bOff(39.6), o1 = bOff(40.5), o3 = bOff(43.9);
  s[0][1] = o0.clone().add(V(-3.5, 3.0, 0)); s[0][2] = o0.clone().add(V(9, 4.2, 0));
  s[1][1] = o1.clone().add(V(-2, 18, 2)); s[1][2] = o1.clone().add(V(14, 0, -10));
  s[4][1] = o3.clone().add(V(0, 10, 6)); s[4][2] = o3.clone().add(V(0, 1.4, 0)); }
function yawPitch(p, t) { const d = t.clone().sub(p); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()]; }
for (const s of SEGS) { let prev = null; for (const k of s.k) { const [y, pi, dist] = yawPitch(k[1], k[2]); let yy = y; if (prev !== null) { while (yy - prev > Math.PI) yy -= 2 * Math.PI; while (yy - prev < -Math.PI) yy += 2 * Math.PI; } prev = yy; k[3] = yy; k[4] = pi; k[5] = dist; } }
function herm(keys, b, get) {
  let i = 0; while (i < keys.length - 2 && b > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0]; const u = clamp((b - t0) / (t1 - t0)); const dt = t1 - t0;
  const p1 = get(k1), p2 = get(k2), p0 = get(k0), p3 = get(k3);
  const m1 = k0 === k1 ? 0 : (p2 - p0) / (k2[0] - k0[0]) * dt, m2 = k3 === k2 ? 0 : (p3 - p1) / (k3[0] - k1[0]) * dt;
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}
function segAt(t) { return SEGS.find(s => t >= s.k[0][0] && t < s.k[s.k.length - 1][0]) || SEGS[SEGS.length - 1]; }
function camAt(t) {
  const s = segAt(t); const k = s.k;
  const P = V(herm(k, t, q => q[1].x), herm(k, t, q => q[1].y), herm(k, t, q => q[1].z)); if (s.off) P.add(s.off(t));
  return { P, yaw: herm(k, t, q => q[3]), pitch: herm(k, t, q => q[4]), dist: herm(k, t, q => q[5]), w: s.w };
}
function placeCam(cam, c, roll = 0) { cam.position.copy(c.P); cam.rotation.order = 'YXZ'; cam.rotation.set(c.pitch, c.yaw, roll); cam.updateMatrixWorld(); }
const ROLL = (t) => smooth(28.15, 29.35, t) * Math.PI * 2 + (t > 6.0 && t < 6.9 ? Math.sin((t - 6.0) / 0.9 * Math.PI) * -0.12 : 0) + (t > 17.4 && t < 18.1 ? Math.sin((t - 17.4) / 0.7 * Math.PI) * 0.15 : 0)
  + (t > 39.6 && t < 41.35 ? Math.sin((t - 39.6) / 1.75 * Math.PI) * 0.35 : 0);
// CRAZY faces the camera

{ const c = camAt(2.0); wSTORY.grp.lookAt(c.P); }

// ---------- post ----------
const rtc = new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rtc);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0002, maxblur: 0.004 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SS / 2, H * SS / 2), 0.5, 0.55, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 0 }, uWhite: { value: 0 }, uWarm: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uWhite, uWarm; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; vec3 c=texture2D(tDiffuse,vUv).rgb;
      c = mix(c, c*vec3(1.06,1.0,0.9), uWarm); c = (c-.5)*1.05+.5;
      c *= 1.0 - dot(d,d)*0.7; c += (h(vUv*1000.0+uT)-.5)*0.012; c = mix(c, vec3(1.0), uWhite); c *= 1.0-uFade; gl_FragColor=vec4(c,1.0); }` });
composer.addPass(grade);
