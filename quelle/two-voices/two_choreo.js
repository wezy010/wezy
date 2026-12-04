
P.lean = { tz: 0.08, hz: 0.22, hx: 0.12, s0x: 0.12, s0z: -0.05, e0: -0.5, s1x: -0.85, s1z: 0.1, e1: -1.2, lh: -0.05, lk: 0.08, rh: 0.12, rk: 0.25, rhz: 0.1 };
// ---------- choreography (scene beats) ----------
const YOU = 0, LAT = 1, NOW = 2;
const K = TR.map(() => []);
const k = (a, b, pose, x, z, yaw, o = {}) => K[a].push({ b, pose, x, z, yaw, o });
// YOU: sits on the altar steps, looks left/right, stands, walks, merges with NOW
k(YOU, 0, 'sit', 0, -32.45, 0, { y: 0.66, hx: 0.45 });
k(YOU, 11.6, 'sit', 0, -32.45, 0, { y: 0.66, hx: 0.3 });
k(YOU, 12.0, 'sit', 0, -32.45, 0, { y: 0.66, hy: -0.75, hx: 0.1 });
k(YOU, 12.9, 'sit', 0, -32.45, 0, { y: 0.66, hy: -0.75, hx: 0.1 });
k(YOU, 13.3, 'sit', 0, -32.45, 0, { y: 0.66, hy: 0.75, hx: 0.1 });
k(YOU, 14.6, 'sit', 0, -32.45, 0, { y: 0.66, hy: 0.75, hx: 0.1 });
k(YOU, 15.2, 'sit', 0, -32.45, 0, { y: 0.66, hy: 0, hx: -0.05 });
k(YOU, 16.0, 'sit', 0, -32.45, 0, { y: 0.66, hx: -0.05 });
k(YOU, 17.0, 'rise', 0, -32.25, 0.35, { y: 0.66 });
k(YOU, 19.6, 'rise', 0, -32.25, 0.6, { y: 0.66, hx: -0.1 });
k(YOU, 22.0, 'rise', 0.55, -30.9, 0.6, { y: 0, walk: 1 });
k(YOU, 22.6, 'block', 0.55, -30.9, 'face:1');
k(YOU, 24.6, 'block', 0.55, -30.9, 'face:1');
k(YOU, 25.4, 'rise', 0.55, -30.9, 'face:2');
k(YOU, 27.6, 'rise', 0.55, -30.9, 'face:2');
k(YOU, 28.3, 'power', 0.55, -30.9, 0.2);
k(YOU, 30.0, 'rise', 0.55, -30.9, 0.1, { hx: -0.08 });
k(YOU, 34.0, 'power', 0.55, -30.9, 0.1);
k(YOU, 40.0, 'rise', 0.55, -30.9, 0.1, { hx: -0.15 });
// LATER: leans left, whispering; shrinks; jumps in to block; destroyed
k(LAT, 0, 'lean', -2.2, -30.6, 'face:0');
k(LAT, 16.0, 'lean', -2.2, -30.6, 'face:0');
k(LAT, 19.6, 'lean', -2.2, -30.6, 'face:0', { sc: 0.9 });
k(LAT, 21.6, 'guard', 0.05, -30.0, 'face:0', { run: 1, sc: 0.9 });
k(LAT, 22.0, 'guard', 0.05, -30.0, 'face:0', { sc: 0.9 });
k(LAT, 22.3, 'punch1', 0.05, -30.0, 'face:0', { sc: 0.9 });
k(LAT, 22.9, 'guard', 0.05, -30.0, 'face:2', { sc: 0.9 });
k(LAT, 23.5, 'guard', 0.05, -30.0, 'face:2', { sc: 0.9 });
k(LAT, 24.2, 'hit', -0.5, -30.4, 'face:2', { sc: 0.9 });
k(LAT, 25.2, 'hit', -1.2, -31.0, 'face:2', { sc: 0.9 });
ACT[LAT].dieAt = 24.12;
// NOW: stands tall at the right; grows; steps in, strikes, then walks into YOU
k(NOW, 0, 'behind', 2.2, -30.6, 'face:0');
k(NOW, 16.0, 'behind', 2.2, -30.6, 'face:0');
k(NOW, 19.6, 'power', 2.2, -30.6, 'face:0', { sc: 1.1 });
k(NOW, 21.2, 'power', 2.2, -30.6, 'face:1', { sc: 1.1 });
k(NOW, 23.0, 'guard', 0.95, -29.35, 'face:1', { run: 1, sc: 1.1 });
k(NOW, 23.7, 'guard', 0.95, -29.35, 'face:1', { sc: 1.1 });
k(NOW, 24.0, 'upper', 0.95, -29.35, 'face:1', { sc: 1.1 });
k(NOW, 25.0, 'rise', 0.95, -29.35, 'face:0', { sc: 1.1 });
k(NOW, 26.0, 'rise', 0.95, -29.35, 'face:0', { sc: 1.1 });
k(NOW, 27.9, 'rise', 0.6, -30.75, 'face:0', { walk: 1, sc: 1.0 });
ACT[NOW].dieAt = 27.85; ACT[NOW].dieDur = 0.5;
const RAMPS = [24.0];
const HITS = [[22.3, YOU, 0.4], [24.0, LAT, 1.6]];
for (let a = 0; a < 3; a++) K[a].sort((p, q) => p.b - q.b);
