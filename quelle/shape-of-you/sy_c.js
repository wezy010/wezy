
// ======================= CALENDAR (desk, in front of the book) =======================
const CAL = grp(WA, 0, 0, 34);
bx(20, 13.4, 0.6, M(0x2a2a30, { roughness: 0.5 }), 0, 0, 0, CAL); bx(20, 0.8, 7, M(0x2a2a30, { roughness: 0.5 }), 0, 0, -3, CAL);
{ const b = bx(20, 0.6, 9, M(0x2a2a30, { roughness: 0.5 }), 0, 0, 0, CAL); b.position.set(0, 7, -3.6); b.rotation.x = -1.0; }
for (let x = -8.5; x <= 8.5; x += 1.7) bx(0.35, 0.9, 0.9, M(0xb8b8c0, { metalness: 0.8, roughness: 0.3 }), x, 13.4, 0.35, CAL, false);
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const PAGES = []; for (let i = 0; i < 8; i++) { const t = ctex(360, 248, (g, w, h) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = i < 7 ? '#d8302a' : '#2a2a30'; g.fillRect(0, 0, w, 58);
    g.fillStyle = '#fff'; g.font = 'bold 40px "Inter Display", sans-serif'; g.textAlign = 'center'; g.fillText(i < 7 ? DAYS[i] : 'WEEK 1', w / 2, 44);
    if (i < 7) { g.fillStyle = '#1e1e22'; g.font = 'bold 150px "Inter Display", sans-serif'; g.fillText(String(i + 1), w / 2, 212); }
    else { g.fillStyle = '#e8304a'; g.beginPath(); const cx = w / 2, cy = 150; g.moveTo(cx, cy + 70); g.bezierCurveTo(cx - 120, cy - 10, cx - 60, cy - 90, cx, cy - 35); g.bezierCurveTo(cx + 60, cy - 90, cx + 120, cy - 10, cx, cy + 70); g.fill(); } });
  const geo = new THREE.PlaneGeometry(18, 12.4); geo.translate(0, -6.2, 0); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }));
  const pg = grp(CAL, 0, 13.6, 0.36 + (8 - i) * 0.012); pg.add(m); m.castShadow = true; m.receiveShadow = true; PAGES.push(pg); }

// ======================= PEOPLE =======================
function girl(body = 0xe8508a, hair = '#3a1e14') { const P = person({ body, legs: 0xf0c8a8, hair, skin: '#f0c4a0', eye: '#3a6a4a', robe: true, trim: 0xf8e0ea });
  const hm = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 }); const hb = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.74, 0.14), hm); hb.position.set(0, 0.1, -0.22); hb.castShadow = true; P.userData.head.add(hb);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.1), new THREE.MeshStandardMaterial({ color: 0xffe040 })); bow.position.set(0.18, 0.52, 0.05); P.userData.head.add(bow); return P; }
function boy(body = 0x2f6fd0) { const P = person({ body, legs: 0x2a2f3a, hair: '#3a2414', skin: '#e2b088', eye: '#2a3a6a', trim: 0xe8e8f0 }); return P; }
function into(P, par, x, y, z, ry = 0, s = 1) { par.add(P); P.position.set(x, y, z); P.rotation.y = ry; P.scale.setScalar(s); return P; }
// street
const BOY1 = into(boy(), WA, 9.4, PY + 0.16, -3.3, Math.PI), GIRL1 = into(girl(), WA, 10, PY, -5.6, 0);
const FLOW = grp(BOY1.userData.fR, 0, -0.38, 0.1); { bx(0.05, 0.45, 0.05, M(0x3a8a3a), 0, -0.1, 0, FLOW, false); for (let i = 0; i < 5; i++) bx(0.12, 0.12, 0.12, M([0xff3a5a, 0xffd040, 0xff7ac0][i % 3]), Math.sin(i * 1.3) * 0.08, 0.32 + (i % 2) * 0.06, Math.cos(i * 1.3) * 0.08, FLOW, false); }
// restaurant (seated, facing each other)
const GIRL2 = into(girl(), RS, -1.25, 0.54 + 0.11 - 0.82, 6.3, Math.PI / 2), BOY2 = into(boy(), RS, 1.25, 0.54 + 0.11 - 0.82, 6.3, -Math.PI / 2);
const FLY = []; for (let i = 0; i < 6; i++) FLY.push(bx(0.11, 0.08, 0.09, M(FOODC[i % 6]), 0, 0, 0, RS, false));
// family
const FAM = [person({ body: 0x3a6ab0, legs: 0x2a2a3a, hair: '#3a2a1a', skin: '#e0b090' }), girl(0x3a9a5a, '#8a5a2a'), girl(0x8a5ab0, '#d8d8d8'), person({ body: 0xe08a3a, legs: 0x3a4a8a, hair: '#2a1a10', skin: '#f0c8a0' })];
FAM.forEach((P, i) => into(P, WF_, [-2.1, -0.7, 0.7, 2.0][i], 0, 3, 0, i === 3 ? 0.68 : i === 2 ? 0.94 : 1));
// taxi people (local, facing +x)
const SEATY = 0.92 + 0.11 - 0.82;
const GIRL3 = into(girl(), TAXI, -1.15, SEATY, 0.42, Math.PI / 2), BOY3 = into(boy(), TAXI, -1.15, SEATY, -0.42, Math.PI / 2);
const DRIVER = into(person({ body: 0x2a2a30, legs: 0x1a1a1e, hair: '#5a5a5a', skin: '#c89070' }), TAXI, 0.62, SEATY, 0.6, Math.PI / 2);
{ const cap = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.52), M(0x1a1a1e)); cap.position.y = 0.52; DRIVER.userData.head.add(cap); const pk = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.2), M(0x1a1a1e)); pk.position.set(0, 0.47, 0.32); DRIVER.userData.head.add(pk); }
const KH = []; for (let i = 0; i < 7; i++) { const g = grp(TAXI); for (const [x, y] of [[-1, 1], [1, 1], [-1, 0], [0, 0], [1, 0], [0, -1], [-2, 0.6], [2, 0.6]]) bx(0.035, 0.035, 0.035, M(0xff4a7a, { emissive: 0xff2a6a, emissiveIntensity: 1.2 }), x * 0.035, y * 0.035, 0, g, false); g.rotation.y = Math.PI / 2; KH.push(g); }
// dance floor couple
const GIRL4 = into(girl(), WD, -0.5, 0, 0, Math.PI / 2), BOY4 = into(boy(), WD, 0.5, 0, 0, -Math.PI / 2);
const BUB = grp(WD, 0, 0, 0); { bx(1.1, 0.6, 0.18, M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.3 }), 0, 0, 0, BUB, false); bx(0.18, 0.2, 0.18, M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.3 }), -0.25, -0.18, 0, BUB, false); for (const x of [-0.3, 0, 0.3]) bx(0.12, 0.12, 0.06, M(0x1a1a1a), x, 0.24, 0.1, BUB, false); }

// ======================= WORDS (on the sung words; video t = song - 89.6 s) =======================
const WF = "'Inter Display'";
const BILL = [];
function GW(txt, width, o) { const r = rasterWord(txt, 22, WF); const w = word(txt, { font: WF, px: 22, depth: 3, vs: width / r.w, col: 0xf2c25a, edge: 0x8a5a18, emi: 0.12, glow: 1.6, ...o }); if (o.bill) BILL.push(w); return w; }
const PINK = { col: 0xff6aa0, edge: 0x8a1a4a }, CYAN = { col: 0x6ae0ff, edge: 0x1a5a8a }, RED = { col: 0xff4a40, edge: 0x7a1a10 };
GW('WEEK', 7.0, { pos: V(0, 3.0, 35.4), tin: 0.62, tout: 1.35, parent: WA, depth: 3 });
GW('STORY', 14.0, { pos: V(5, 14, 4), tin: 1.45, bill: true, parent: WA });
GW('FIRST DATE', 4.4, { pos: V(10, 5.2, -4.0), rot: [0, 0.35, 0], tin: 3.35, tout: 5.0, parent: WA });
GW('THRIFTY', 2.8, { pos: V(11.6, 3.3, -0.4), tin: 5.68, tout: 6.25, bill: true, parent: WA });
const EATN = word('ALL YOU CAN EAT', { font: WF, px: 22, depth: 2, vs: 8.6 / rasterWord('ALL YOU CAN EAT', 22, WF).w, pos: V(0, 5.35, -0.32), rot: [0, Math.PI, 0], col: 0xff4a9a, edge: 0xff4a9a, emi: 2.6, tin: 6.3, neon: true, parent: RS, lk: 18 });
GW('BAG', 0.6, { pos: RP(-0.6, 1.62, 6.55).sub(RG.position), tin: 7.85, tout: 9.0, bill: true, parent: RG, ...PINK });
GW('PLATE', 0.7, { pos: RP(0.0, 2.2, 6.0).sub(RG.position), tin: 8.78, tout: 10.0, bill: true, parent: RG });
GW('HOURS', 1.2, { pos: RP(0, 2.0, 6.3).sub(RG.position), tin: 10.33, tout: 11.15, bill: true, parent: RG });
GW('SWEET', 0.62, { pos: RP(-0.42, 1.22, 6.0).sub(RG.position), tin: 11.27, bill: true, parent: RG, ...PINK });
GW('SOUR', 0.5, { pos: RP(0.42, 1.22, 6.0).sub(RG.position), tin: 11.74, bill: true, parent: RG, col: 0xd8f040, edge: 0x5a6a10 });
GW('FAMILY', 3.0, { pos: V(0, 2.95, 3), tin: 12.92, tout: 13.62, bill: true, parent: WF_ });
GW('OKAY', 2.6, { pos: V(0, 2.95, 3), tin: 13.84, bill: true, parent: WF_ });
const TAXIN = word('TAXI', { font: WF, px: 22, depth: 2, vs: 0.7 / rasterWord('TAXI', 22, WF).w, pos: V(0, 2.63, 0.1), col: 0xffe27a, edge: 0xffe27a, emi: 2.4, tin: 15.75, neon: true, parent: TAXI, lk: 3, boardCol: 0x1a1a1e });
GW('KISS', 0.42, { pos: V(-1.2, 2.2, 0), rot: [0, Math.PI / 2, 0], tin: 16.2, tout: 17.2, parent: TAXI, depth: 2, ...PINK, emi: 0.5 });
GW('DRIVER', 0.42, { pos: V(0.1, 1.98, 1.0), bill: true, tin: 17.8, tout: 18.5, parent: TAXI, depth: 2, emi: 0.6 });
GW('RADIO', 0.34, { pos: V(1.33, 1.3, 0), rot: [0, -Math.PI / 2, 0], tin: 18.43, parent: TAXI, depth: 2, emi: 0.6 });
GW('SINGING', 5.0, { pos: V(-3.8, 4.6, -4.2), tin: 19.62, tout: 21.0, bill: true, parent: WD, ...CYAN });
GW('LOVE', 2.0, { pos: V(0, 2.75, 0), tin: 21.75, tout: 23.1, bill: true, parent: WD, ...PINK });
GW('HANDMADE', 4.2, { pos: V(0, 5.55, 0), tin: 23.45, tout: 25.0, bill: true, parent: WD });
GW('FOLLOW', 2.2, { pos: V(5.8, 3.1, -1.1), tin: 26.7, tout: 28.3, bill: true, parent: WD });
GW('LEAD', 1.5, { pos: V(6.2, 3.4, 1.8), tin: 27.25, tout: 28.3, bill: true, parent: WD });
GW('CRAZY', 2.4, { pos: V(7.45, 2.75, 0), tin: 28.45, tout: 29.9, bill: true, parent: WD, ...CYAN });
GW('TALK', 1.2, { pos: V(7.1, 3.2, 0), tin: 30.85, tout: 31.5, bill: true, parent: WD });
GW('WAIST', 1.4, { pos: V(7.0, 3.4, 0.2), tin: 33.35, tout: 35.6, bill: true, parent: WD, ...PINK });
GW('BODY', 1.3, { pos: V(7.9, 2.85, -0.2), tin: 34.2, tout: 35.6, bill: true, parent: WD, ...PINK });
GW('SHAPE', 15, { pos: V(0, 15, -8.5), rot: [-Math.PI / 2, 0, 0], tin: 42.45, tout: 43.5, parent: WD, depth: 4 });
GW('OF YOU', 12.5, { pos: V(0, 15, 8.5), rot: [-Math.PI / 2, 0, 0], tin: 42.9, tout: 43.5, parent: WD, depth: 4 });
GW('PUSH', 1.6, { pos: V(-2.0, 3.3, 0), tin: 44.0, tout: 46.0, bill: true, parent: WD, ...RED });
GW('PULL', 1.6, { pos: V(2.0, 3.3, 0), tin: 44.45, tout: 46.0, bill: true, parent: WD, ...CYAN });
GW('MAGNET', 2.8, { pos: V(0, 4.15, 0), tin: 44.95, tout: 46.0, bill: true, parent: WD });
const HEARTW = GW('HEART', 3.0, { pos: V(0, 6.2, 1.0), tin: 46.85, tout: 48.0, bill: true, parent: WD, ...PINK });
GW('FALLING', 3.2, { pos: V(0, 3.7, 1.6), tin: 47.3, bill: true, parent: WD });

// ======================= CAMERA =======================
const TAU = Math.PI * 2;
const KA = [
  [0.0, V(0, 6.6, 58), V(0, 6.4, 34), 0, 44], [1.1, V(0.5, 7.4, 53.0), V(0, 7.0, 34), 0, 44],
  [1.55, V(1.0, 24, 47), V(1, 4, 8), 0, 50], [2.0, V(2.5, 25, 36), V(5, 2, 0), 0, 52],
  [2.55, V(4.0, 10, 14), V(9.5, 2.8, -3.5), 0.05, 52], [3.15, V(6.6, 3.0, 3.0), V(10, 3.0, -4.6), 0.04, 50],
  [4.2, V(12.4, 2.4, 0.8), V(10.2, 3.4, -4.4), -0.1, 48], [4.85, V(12.9, 2.6, 0.0), V(10.6, 3.0, -4.2), -0.06, 48],
  [5.25, V(9.2, 3.0, -2.4), V(15, 3.8, 5), 0.04, 52], [5.95, V(10.4, 3.1, -2.6), V(15, 4.6, 4.7), 0, 50],
  [6.6, V(12.6, 3.4, -1.4), V(15, 5.6, 4.7), 0, 50], [6.95, V(14.2, 3.7, 1.6), V(15, 4.4, 5), 0, 52], [7.2, RP(0, 2.4, 0.3), RP(0, 1.9, 5), 0, 56],
  [7.6, RP(-3.8, 1.3, 4.35), RP(1, 1.05, 5.3), 0.08, 58], [7.95, RP(-2.6, 1.32, 4.4), RP(-0.6, 1.05, 6.3), 0.05, 54],
  [8.45, RP(-0.6, 1.3, 4.3), RP(0.6, 1.15, 6.3), 0, 52], [8.95, RP(1.3, 1.15, 4.55), RP(0.5, 1.7, 6.3), 0, 52],
  [9.6, RP(1.55, 2.75, 4.95), RP(0.5, 2.7, 6.3), 0, 52], [9.95, RP(1.1, 3.5, 5.2), RP(0.1, 1.3, 6.3), 0, 54],
];
// time-lapse orbit around the table (9.95 -> 11.1), then hold for sweet / sour, then into the phone
{ const th0 = Math.atan2(-1.1, 1.0), th1 = Math.PI / 2 - TAU; for (const t of [10.25, 10.55, 10.85]) { const u = (t - 9.95) / 1.15; const th = lerp(th0, th1, u), r = lerp(1.6, 2.7, u), y = lerp(3.4, 1.9, u);
  KA.push([t, RP(Math.cos(th) * r, y, 6.3 + Math.sin(th) * r), RP(0, 1.2, 6.3), 0, 54]); } }
KA.push([11.15, RP(0, 1.6, 8.0), RP(0, 1.14, 6.05), 0, 50], [11.9, RP(0, 1.75, 8.3), RP(0, 1.15, 6.05), 0, 50],
  [12.45, RP(1.75, 1.85, 6.8), RP(-0.72, 1.48, 6.3), 0, 48], [12.9, RP(-0.57, 1.47, 6.3), RP(-0.8, 1.47, 6.3), 0, 48]);
const KF = [[12.9, V(0, 1.75, 6.4), V(0, 1.9, 3), 0, 48], [13.45, V(0.3, 2.3, 9.0), V(0, 1.9, 3), 0, 50], [14.2, V(2.5, 4.4, 13.5), V(0, 2.3, 2.5), -0.04, 52],
  [14.55, V(3.6, 5.2, 15.0), V(0.5, 2.6, 2.0), -0.05, 52], [14.86, V(4.2, 5.5, 15.6), V(24, 3, 14), 0.22, 56]];
const KT = [[14.86, V(-3.5, 1.4, 6.5), V(-13, 1.2, 2.5), -0.22, 56], [15.15, V(-0.5, 1.05, 4.6), V(0.6, 1.2, 0), 0, 52], [15.55, V(0.6, 2.5, 4.3), V(0.1, 2.45, 0), 0, 50],
  [15.95, V(-0.2, 2.5, 3.0), V(-0.1, 2.35, 0), 0, 50], [16.2, V(-0.6, 1.95, 1.0), V(-1.2, 1.7, 0), 0, 52], [16.45, V(0.55, 1.9, 0.0), V(-1.2, 1.78, 0), 0, 54],
  [16.95, V(0.45, 1.88, 0.0), V(-1.2, 1.78, 0), 0, 52], [17.4, V(0.05, 1.8, 0.0), V(1.6, 1.5, 0.3), 0, 56], [17.85, V(1.2, 1.75, -0.2), V(0.62, 1.85, 0.6), 0, 54],
  [18.4, V(0.55, 1.42, 0.0), V(1.36, 1.2, 0), 0, 50], [18.95, V(0.95, 1.12, 0.0), V(1.36, 1.0, 0), 0, 48], [19.36, V(1.22, 0.79, 0.0), V(1.36, 0.78, 0), 0, 48]];
const KD = [[19.36, V(-11.5, 5.05, -19.25), V(-11.5, 5.1, -10), 0, 60], [19.75, V(-10.5, 5.6, -14.5), V(-3, 4, 0), 0, 58], [20.25, V(-6.5, 4.2, -7.5), V(0, 1.6, 0), 0.15, 56],
  [21.0, V(-2.6, 1.5, 3.0), V(0, 1.55, 0), 0, 52], [21.9, V(0.8, 1.7, 3.8), V(0, 2.0, 0), 0, 50], [22.7, V(3.4, 2.4, 3.6), V(0, 2.8, 0), 0, 52],
  [23.5, V(3.2, 3.4, 6.8), V(0, 7.0, 0), 0, 54], [24.5, V(-2.0, 5.5, 8.2), V(0, 7.6, 0), 0, 54], [25.4, V(-6.5, 2.6, 4.5), V(0, 1.5, 0), -0.1, 52],
  [26.1, V(-3.4, 2.2, 1.6), V(3, 1.2, 0), 0, 56], [27.0, V(-0.2, 2.3, 1.8), V(6, 1.4, 0), 0, 56], [27.8, V(3.2, 1.6, 2.2), V(7.5, 1.5, 0), 0, 54],
  [28.2, V(5.0, 1.9, 3.4), V(7.5, 1.6, 0), 0, 52], [28.75, V(10.2, 2.3, 2.6), V(7.5, 2.0, 0), Math.PI, 52], [29.3, V(10.0, 2.1, -2.8), V(7.5, 2.0, 0), TAU, 52],
  [29.9, V(9.4, 2.0, 2.4), V(7.5, 2.0, 0), TAU, 50], [30.6, V(7.45, 2.1, 3.8), V(7.45, 2.0, 0), TAU, 46], [31.4, V(7.45, 2.05, 3.4), V(7.45, 2.0, 0), TAU, 46],
  [32.3, V(6.0, 2.8, 4.2), V(7.45, 1.8, 0), TAU, 50], [33.2, V(4.4, 2.6, 4.2), V(7.45, 2.3, 0), TAU, 52], [33.65, V(7.45, 2.6, 4.9), V(7.45, 2.35, 0), TAU, 52], [34.1, V(10.3, 2.8, 3.9), V(7.45, 2.4, 0), TAU, 52],
  [35.1, V(10.6, 3.6, -1.2), V(7.45, 2.2, 0), TAU, 54],
  [36.0, V(9.2, 3.0, -1.0), V(5, 1, -6), TAU, 58], [36.7, V(5.8, 1.1, -5.2), V(0, 0.8, -8.5), TAU + 0.12, 62], [37.4, V(0, 1.0, -8.3), V(-7, 0.8, -6), TAU + 0.15, 62],
  [38.1, V(-6.5, 1.1, -6.0), V(-10, 0.9, 2), TAU - 0.1, 62], [38.8, V(-9.8, 1.4, 0.0), V(-6, 1.0, 7), TAU - 0.12, 60], [39.45, V(-7.5, 3.2, 6.2), V(0, 1.2, 0), TAU, 56],
  [40.2, V(-3.5, 14, 3.0), V(0, 0, 0), TAU, 54], [40.9, V(-0.5, 34, 0.5), V(0, 0, 0), TAU, 52], [41.35, V(0, 41, 0.02), V(0, 0, 0), TAU, 52], [43.3, V(0.004, 43.5, 0.02), V(0, 0, 0), TAU, 52],
  [43.75, V(0, 6.5, 9.0), V(0, 1.8, 0), TAU, 52], [44.1, V(0, 2.3, 5.8), V(0, 2.5, 0), TAU, 52], [45.4, V(0, 2.2, 5.6), V(0, 2.5, 0), TAU, 52],
  [46.3, V(0, 2.0, 8.2), V(0, 7.2, 0), TAU, 54], [46.9, V(0, 2.4, 8.8), V(0, 8.6, 0), TAU, 54], [47.4, V(0, 3.4, 7.6), V(0, 4.6, 0), TAU, 52],
  [47.95, V(0, 2.0, 5.6), V(0, 1.9, 0), TAU, 50], [48.8, V(0, 2.5, 7.0), V(0, 1.9, 0), TAU, 50]];
const SEG = [{ t0: 0, keys: KA, org: () => V(0, 0, 0), w: 0 }, { t0: 12.9, keys: KF, org: () => FO, w: 1 }, { t0: 14.86, keys: KT, org: (t) => V(NO.x + taxiX(t), NO.y, NO.z + 2.5), w: 2 }, { t0: 19.36, keys: KD, org: () => DO, w: 3 }];
function herm(keys, b, get) {
  let i = 0; while (i < keys.length - 2 && b > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0]; const u = clamp((b - t0) / (t1 - t0)); const dt = t1 - t0;
  const p1 = get(k1), p2 = get(k2), p0 = get(k0), p3 = get(k3);
  const m1 = k0 === k1 ? 0 : (p2 - p0) / (k2[0] - k0[0]) * dt, m2 = k3 === k2 ? 0 : (p3 - p1) / (k3[0] - k1[0]) * dt;
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}
for (const S of SEG) { let prev = null; for (const k of S.keys) { const d = k[2].clone().sub(k[1]); let y = Math.atan2(-d.x, -d.z); if (prev !== null) { while (y - prev > Math.PI) y -= TAU; while (y - prev < -Math.PI) y += TAU; } prev = y; k.push(y, Math.atan2(d.y, Math.hypot(d.x, d.z)), d.length()); } }
function camAt(t) { let S = SEG[0]; for (const s of SEG) if (t >= s.t0) S = s; const K = S.keys; const o = S.org(t);
  const P = V(herm(K, t, k => k[1].x), herm(K, t, k => k[1].y), herm(K, t, k => k[1].z)).add(o);
  return { P, yaw: herm(K, t, k => k[5]), pitch: clamp(herm(K, t, k => k[6]), -1.565, 1.4), roll: herm(K, t, k => k[3]), dist: herm(K, t, k => k[7]), fov: herm(K, t, k => k[4]), w: S.w }; }

// ======================= POST =======================
const rtc = new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rtc);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0002, maxblur: 0.005 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * SS, H * SS), 0.45, 0.5, 0.8); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 0 }, uWhite: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uFade, uWhite; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 d=vUv-.5; vec3 c=texture2D(tDiffuse,vUv).rgb; c = (c-.5)*1.06+.5; c = mix(vec3(dot(c,vec3(.299,.587,.114))), c, 1.08);
      c *= 1.0 - dot(d,d)*0.9; c += (h(vUv*1000.0+uT)-.5)*0.012; c = mix(c, vec3(1.0), uWhite); c *= 1.0-uFade; gl_FragColor=vec4(c,1.0); }` });
composer.addPass(grade);
