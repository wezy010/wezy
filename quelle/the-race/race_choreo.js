// ---------- choreography (scene beats) ----------
const K = TR.map(() => []);
const k = (a, b, pose, x, z, yaw, o = {}) => K[a].push({ b, pose, x, z, yaw, o });
const PI = Math.PI;
// TALENT: explosive start, slows, looks back, plays to the crowd, notices too late, sprints, loses by a hair
k(TAL, 0, 'set', -0.62, Z0 - 0.15, PI);
k(TAL, 4.0, 'set', -0.62, Z0 - 0.15, PI);
k(TAL, 4.45, 'run', -0.62, -3.2, PI, { run: 1 });
k(TAL, 10.0, 'run', -0.62, -15.4, PI, { run: 1 });
k(TAL, 12.0, 'run', -0.62, -17.6, PI, { run: 1 });
k(TAL, 13.2, 'lookback', -0.62, -18.4, PI, { walk: 1 });
k(TAL, 14.0, 'lookback', -0.62, -18.5, PI);
k(TAL, 14.8, 'wave', -0.62, -18.5, -PI / 2 - 0.5);
k(TAL, 16.8, 'wave', -0.62, -18.5, -PI / 2 - 0.3);
k(TAL, 17.4, 'rise', -0.62, -18.5, 'face:1');
k(TAL, 19.6, 'rise', -0.62, -18.5, PI, { hx: -0.15 });
k(TAL, 20.0, 'run', -0.62, -18.9, PI, { run: 1 });
k(TAL, 25.5, 'run', -0.62, -28.0, PI, { run: 1 });
k(TAL, 26.2, 'lunge', -0.62, -29.0, PI, { run: 1 });
k(TAL, 27.6, 'run', -0.62, -30.4, PI, { run: 1 });
k(TAL, 28.4, 'knees', -0.62, -30.6, PI - 0.2, { walk: 1 });
k(TAL, 31.0, 'knees', -0.62, -30.6, PI - 0.2);
k(TAL, 32.0, 'rise', -0.62, -30.6, 'face:1');
k(TAL, 33.0, 'hand', -0.62, -30.6, 'face:1', { s1x: -1.15 });
k(TAL, 40.0, 'hand', -0.62, -30.6, 'face:1', { s1x: -1.15 });
// DISCIPLINE: steady pace the whole race
k(DIS, 0, 'set', 0.62, Z0 - 0.15, PI);
k(DIS, 4.0, 'set', 0.62, Z0 - 0.15, PI);
k(DIS, 4.6, 'run', 0.62, -2.7, PI, { run: 1 });
k(DIS, 25.4, 'run', 0.62, -28.1, PI, { run: 1 });
k(DIS, 26.0, 'lunge', 0.62, -29.0, PI, { run: 1 });
k(DIS, 27.6, 'run', 0.62, -30.5, PI, { run: 1 });
k(DIS, 28.4, 'rise', 0.62, -30.75, PI, { walk: 1, hx: -0.35 });
k(DIS, 30.0, 'rise', 0.62, -30.75, PI, { hx: -0.45 });
k(DIS, 31.2, 'rise', 0.62, -30.6, 'face:0');
k(DIS, 33.0, 'hand', 0.62, -30.6, 'face:0', { s1x: -1.15 });
k(DIS, 40.0, 'hand', 0.62, -30.6, 'face:0', { s1x: -1.15 });
const RAMPS = [26.0];
const HITS = [[4.0, -1, 0.5], [26.0, DIS, 1.2]];
for (let a = 0; a < 2; a++) K[a].sort((p, q) => p.b - q.b);
// cumulative distance at each key (for foot-locked gait phase)
const KD = K.map(ks => { const d = [0]; for (let i = 1; i < ks.length; i++) d.push(d[i - 1] + Math.hypot(ks[i].x - ks[i - 1].x, ks[i].z - ks[i - 1].z)); return d; });
