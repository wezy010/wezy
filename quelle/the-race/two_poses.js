// ---------- poses ----------
const DEF = { by: 0, bx: 0, bz: 0, tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, lh: 0, lk: 0, rh: 0, rk: 0, lhz: 0, rhz: 0, la: 0, ra: 0,
  s0x: 0.02, s0z: -0.08, e0: -0.15, s1x: 0.02, s1z: 0.08, e1: -0.15, fall: 0, ry: 0 };
const GUARD = { by: -0.06, ty: 0.3, hx: 0.12, s0x: -1.15, s0z: 0.45, e0: -1.9, s1x: -1.05, s1z: -0.45, e1: -1.9, lh: -0.3, lk: 0.35, rh: 0.25, rk: 0.35, la: -0.05, ra: -0.6 };
const P = {
  stand: {},
  guard: GUARD,
  punch1: { ...GUARD, s1x: -1.57, s1z: -0.12, e1: -0.04, ty: -0.35, bx: 0.12, hx: 0.05, rh: 0.35, ra: -0.7 },
  punch0: { ...GUARD, s0x: -1.57, s0z: 0.12, e0: -0.04, ty: 0.65, bx: 0.12, hx: 0.05 },
  upper: { ...GUARD, s1x: -2.6, s1z: -0.2, e1: -0.75, by: 0.02, ty: -0.4, tx: -0.2, hx: -0.25, lk: 0.1, rk: 0.1 },
  kick: { ...GUARD, rh: -1.65, rk: 0.08, ra: 0.3, lh: 0.1, lk: 0.18, tx: -0.38, s0x: -0.5, s0z: 0.6, e0: -1.3, s1x: 0.45, s1z: -0.5, e1: -0.6, ty: -0.2 },
  block: { ...GUARD, s0x: -1.5, s0z: 0.7, e0: -1.65, s1x: -1.5, s1z: -0.7, e1: -1.65, hx: 0.3, by: -0.12, lk: 0.45, rk: 0.45 },
  hit: { tx: -0.5, hx: -0.65, s0x: 0.5, s0z: -0.9, e0: -0.3, s1x: 0.5, s1z: 0.9, e1: -0.3, lk: 0.25, rh: -0.3, rk: 0.4 },
  kneel: { lh: -1.5, lk: 1.55, rh: 0.15, rk: 1.5, ra: 0.9, by: -0.5, tx: 0.4, hx: 0.55, s1x: -0.15, e1: -0.2, s0x: -0.65, s0z: 0.2, e0: -0.9 },
  rise: { s0z: -0.16, s1z: 0.16, e0: -0.25, e1: -0.25, hx: -0.06, tx: -0.04 },
  behind: { s0x: 0.35, s0z: 0.12, e0: -0.55, s1x: 0.35, s1z: -0.12, e1: -0.55, hx: -0.04, tx: -0.03 },
  crossed: { s0x: -0.75, s0z: 0.75, e0: -1.85, s1x: -0.65, s1z: -0.8, e1: -1.85, hx: -0.22, tx: -0.08, lhz: -0.06, rhz: 0.06 },
  hunch: { tx: 0.35, hx: 0.25, by: -0.08, s0x: -0.9, s0z: 0.55, e0: -1.9, s1x: -0.9, s1z: -0.55, e1: -1.9, lk: 0.3, rk: 0.3, lh: -0.15, rh: -0.15 },
  think: { s1x: -1.15, s1z: -0.35, e1: -2.25, s0x: -0.55, s0z: 0.55, e0: -1.6, hz: 0.22, hx: 0.12, ty: -0.15 },
  sit: { by: -0.44, lh: -1.5, lk: 1.4, rh: -1.45, rk: 1.25, lhz: -0.1, rhz: 0.12, tx: -0.12, hx: 0.38, s1x: -0.95, s1z: 0.05, e1: -1.0, s0x: 0.1, s0z: -0.25, e0: -0.4 },
  power: { s0x: 0.4, s0z: -0.4, e0: -0.6, s1x: 0.4, s1z: 0.4, e1: -0.6, hx: -0.45, tx: -0.2, by: -0.04, lk: 0.15, rk: 0.15, lhz: -0.08, rhz: 0.08 },
  tired: { tx: 0.3, hx: 0.4, by: -0.12, s0x: 0.1, s0z: -0.15, e0: -0.3, s1x: 0.1, s1z: 0.15, e1: -0.3, lk: 0.4, rk: 0.4, lh: -0.2, rh: -0.15 },
};
const full = p => ({ ...DEF, ...p });
function applyPose(F, p) {
  F.body.position.set(0, p.by, 0); F.body.rotation.set(p.bx, 0, p.bz);
  F.torso.rotation.set(p.tx, p.ty, p.tz); F.head.rotation.set(p.hx, p.hy, p.hz);
  F.L[0].hip.rotation.set(p.lh, 0, p.lhz); F.L[0].knee.rotation.set(p.lk, 0, 0); F.L[0].ank.rotation.set(p.la, 0, 0);
  F.L[1].hip.rotation.set(p.rh, 0, p.rhz); F.L[1].knee.rotation.set(p.rk, 0, 0); F.L[1].ank.rotation.set(p.ra, 0, 0);
  F.A[0].sh.rotation.set(p.s0x, 0, p.s0z); F.A[0].el.rotation.set(p.e0, 0, 0);
  F.A[1].sh.rotation.set(p.s1x, 0, p.s1z); F.A[1].el.rotation.set(p.e1, 0, 0);
}
const ease = x => x * x * (3 - 2 * x), eOut = x => 1 - Math.pow(1 - x, 3), eBack = x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const angTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);

