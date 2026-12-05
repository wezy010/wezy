const PI = Math.PI;
// ---------- choreography (scene beats) ----------
const K = TR.map(() => []);
const k = (a, b, pose, x, z, yaw, o = {}) => K[a].push({ b, pose, x, z, yaw, o });
const POS = [[-1.6, -23.45], [1.75, -23.45]];
const yawTo = (a, p) => angTo(POS[a], p);
// SHORTCUT
{ const [x, z] = POS[SC];
  k(SC, 0, 'power', x, z, 0.35); k(SC, 3.6, 'power', x, z, 0.2);
  BLOCKS[SC].forEach(B => { k(SC, B.tp - 0.42, 'pick', x, z, yawTo(SC, PILE[SC])); k(SC, B.tp - 0.12, 'cast', x, z, yawTo(SC, [B.x, B.z])); });
  k(SC, 13.6, 'cast', x, z, yawTo(SC, TOWER[SC]));
  k(SC, 14.3, 'victory', x, z, -0.9); k(SC, 16.6, 'victory', x, z, -1.1);
  k(SC, 17.4, 'crossed', x, z, 'face:1'); k(SC, 22.5, 'crossed', x, z, 'face:1', { hy: 0.15 });
  k(SC, 23.6, 'sit', -1.95, -22.05, 0.4, { y: 0.4, walk: 1 }); k(SC, 31.6, 'sit', -1.95, -22.05, 0.4, { y: 0.4, hx: 0.5 });
  k(SC, 32.6, 'lookup', -1.7, -22.9, yawTo(SC, TOWER[SC]) + 0.2, { y: 0 }); k(SC, 35.6, 'lookup', -1.7, -22.9, yawTo(SC, TOWER[SC]) + 0.2, { hx: -0.75 });
  k(SC, 36.2, 'shield', -1.7, -22.9, yawTo(SC, TOWER[SC]) + 0.2);
  k(SC, 37.4, 'shield', -2.1, -21.6, yawTo(SC, TOWER[SC]) + 0.4, { walk: 1 }); k(SC, 40.5, 'shield', -2.1, -21.6, yawTo(SC, TOWER[SC]) + 0.4);
  k(SC, 41.5, 'rise', -2.1, -21.6, PI - 0.3, { hx: 0.3 });
  k(SC, 43.5, 'kneel2', -1.45, -24.3, PI - 0.15, { walk: 1 }); k(SC, 48.6, 'kneel2', -1.45, -24.3, PI - 0.15, { hx: 0.55 });
  k(SC, 49.4, 'kneel2', -1.45, -24.3, 'face:1', { hx: -0.2 }); k(SC, 51.0, 'rise', -1.45, -24.3, 'face:1', { s1x: -1.0, e1: -0.2 }); k(SC, 60, 'rise', -1.45, -24.3, 'face:1'); }
// PATIENCE
{ const [x, z] = POS[PA];
  k(PA, 0, 'rise', x, z, -0.3); k(PA, 4.0, 'rise', x, z, -0.3); k(PA, 5.0, 'think', x, z, yawTo(PA, TOWER[PA])); k(PA, 7.5, 'think', x, z, yawTo(PA, TOWER[PA]));
  BLOCKS[PA].forEach((B, i) => { const f = i < 19; k(PA, B.tp - (f ? 0.5 : 0.2), 'pick', x, z, yawTo(PA, PILE[PA])); k(PA, B.tp - (f ? 0.12 : 0.05), f ? 'place' : 'cast', x, z, yawTo(PA, [B.x, B.z]), B.L < 2 ? { s0x: -1.0, s1x: -1.0, tx: 0.55, hx: 0.3 } : {}); });
  k(PA, 31.6, 'rise', x, z, yawTo(PA, TOWER[PA]), { hx: -0.4 }); k(PA, 35.5, 'rise', x, z, yawTo(PA, TOWER[PA]), { hx: -0.5 });
  k(PA, 36.3, 'rise', x, z, yawTo(PA, TOWER[SC]), { hx: -0.3 }); k(PA, 41.0, 'rise', x, z, yawTo(PA, TOWER[SC]), { hx: 0.0 });
  k(PA, 46.0, 'rise', x, z, -PI / 2 - 0.1); k(PA, 48.6, 'rise', -0.4, -23.95, -PI / 2 - 0.2, { walk: 1 });
  k(PA, 49.4, 'hand', -0.4, -23.95, 'face:0'); k(PA, 51.0, 'hand', -0.4, -23.95, 'face:0', { s1x: -1.0, e1: -0.2 }); k(PA, 60, 'rise', -0.4, -23.95, 'face:0'); }
const RAMPS = [37.2];
const HITS = [[LAND, -1, 1.4]];
for (let a = 0; a < 2; a++) K[a].sort((p, q) => p.b - q.b);
const KD = K.map(ks => { const d = [0]; for (let i = 1; i < ks.length; i++) d.push(d[i - 1] + Math.hypot(ks[i].x - ks[i - 1].x, ks[i].z - ks[i - 1].z)); return d; });
