// ---------- choreography (scene beats) ----------
const PI = Math.PI;
const FIG_Y = SEAT_Y + 0.09 - 0.66;
const K = TR.map(() => []);
const k = (a, b, pose, x, z, yaw, o = {}) => K[a].push({ b, pose, x, z, yaw, o: { y: FIG_Y, ...o } });
const YX = -SIT_X, DX = SIT_X;
// YOU
k(YOU, 0, 'sitlean', YX, 0, PI / 2); k(YOU, 8.4, 'sitlean', YX, 0, PI / 2); k(YOU, 9.0, 'sitlean', YX, 0, PI / 2, { tx: 0.2, hx: 0.05 });
k(YOU, 11.4, 'sitlean', YX, 0, PI / 2); k(YOU, 12.4, 'sitthink', YX, 0, PI / 2); k(YOU, 13.6, 'sitthink', YX, 0, PI / 2, { hz: -0.1 });
k(YOU, 14.0, 'sitreach', YX, 0, PI / 2, { s1x: -1.15 }); k(YOU, 14.6, 'sitreach', YX, 0, PI / 2, { s1x: -1.15 }); k(YOU, 15.2, 'sitthink', YX, 0, PI / 2);
k(YOU, 18.4, 'sitthink', YX, 0, PI / 2); k(YOU, 19.0, 'sitlean', YX, 0, PI / 2, { tx: 0.15 }); k(YOU, 20.2, 'sithead', YX, 0, PI / 2); k(YOU, 23.2, 'sithead', YX, 0, PI / 2, { hx: 0.55 });
k(YOU, 23.6, 'sitlean', YX, 0, PI / 2, { hx: 0.15 });
for (const mb of [24, 26, 28, 30, 36]) { k(YOU, mb - (mb === 36 ? 0.9 : 0.4), 'sitreach', YX, 0, PI / 2); k(YOU, mb + 0.25, 'sitlean', YX, 0, PI / 2); }
k(YOU, 34.5, 'sitlean', YX, 0, PI / 2, { tx: 0.4, hx: 0.25 });
k(YOU, 38.0, 'sitlean', YX, 0, PI / 2); k(YOU, 40.0, 'sitback', YX, 0, PI / 2, { s0x: 0.05, s0z: -0.15, e0: -0.3, s1x: 0.05, s1z: 0.15, e1: -0.3 });
k(YOU, 46.5, 'sitback', YX, 0, PI / 2, { s0x: 0.05, s0z: -0.15, e0: -0.3, s1x: 0.05, s1z: 0.15, e1: -0.3 });
k(YOU, 47.6, 'rise', YX + 0.05, 0.75, PI / 2, { y: 0 }); k(YOU, 49.0, 'rise', YX + 0.05, 0.75, 0.35, { y: 0 }); k(YOU, 60, 'rise', YX + 0.05, 0.75, 0.35, { y: 0, hx: -0.1 });
// DOUBT
k(DBT, 0, 'sitback', DX, 0, -PI / 2);
for (const mb of [8.6, 10.6, 16.6, 18.6]) { k(DBT, mb - 0.5, 'sitback', DX, 0, -PI / 2); k(DBT, mb - 0.25, 'sitreach', DX, 0, -PI / 2); k(DBT, mb + 0.3, 'sitback', DX, 0, -PI / 2); }
k(DBT, 23.8, 'sitback', DX, 0, -PI / 2, { hx: 0.1 }); k(DBT, 24.3, 'sitlean', DX, 0, -PI / 2, { hx: 0.3 });
for (const mb of [25, 27, 29, 31]) { k(DBT, mb - 0.35, 'sitreach', DX, 0, -PI / 2); k(DBT, mb + 0.25, 'sitlean', DX, 0, -PI / 2, { hx: 0.35 }); }
k(DBT, 32.0, 'sithold', DX, 0, -PI / 2); k(DBT, 35.4, 'sithold', DX, 0, -PI / 2, { hx: 0.55 }); k(DBT, 36.4, 'sitlean', DX, 0, -PI / 2, { hx: 0.4, tx: 0.2 }); k(DBT, 40, 'sitlean', DX, 0, -PI / 2, { hx: 0.4, tx: 0.2 });
ACT[DBT].dieAt = 37.7; ACT[DBT].dieDur = 0.8;
const RAMPS = [36.25];
const HITS = [[36.0, -1, 0.6], [KING_FALL + 0.7, -1, 1.0]];
for (let a = 0; a < 2; a++) K[a].sort((p, q) => p.b - q.b);
const KD = K.map(ks => { const d = [0]; for (let i = 1; i < ks.length; i++) d.push(d[i - 1] + Math.hypot(ks[i].x - ks[i - 1].x, ks[i].z - ks[i - 1].z)); return d; });
