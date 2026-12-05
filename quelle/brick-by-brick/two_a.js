
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
// ---------- characters ----------
const LIMBS = [];
function figure(c) {
  const col = new THREE.Color(c.color);
  const phys = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.6, metalness: 0, transparent: true, ...o });
  const suit = rimify(phys({ color: c.suitCol ?? 0x15171e, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(c.sheen ?? 0x5a6a90), roughness: 0.62 }), c.rimCol ?? 0x9fb2d6, c.rimK ?? 0.28);
  const suit2 = rimify(phys({ color: c.suit2Col ?? 0x20232d, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color(0x8090b8), roughness: 0.45 }), c.rimCol ?? 0x9fb2d6, (c.rimK ?? 0.28) * 1.2);
  const skin = rimify(phys({ color: c.skinCol ?? 0xd6d0c4, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }), c.rimCol ?? 0xffffff, c.skinRim ?? 0.05, 2.5);
  const shoeM = phys({ color: c.shoeCol ?? 0x060608, roughness: 0.25, clearcoat: 0.6 });
  const glow = new THREE.MeshStandardMaterial({ color: 0, emissive: col, emissiveIntensity: 1.6, roughness: 1, transparent: true });
  const mats = [suit, suit2, skin, shoeM, glow];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const HIP = 1.1, L = [], A = [];
  for (const s of [-1, 1]) {
    const hip = add(new THREE.Group(), s * 0.1, HIP, 0, body);
    const knee = add(new THREE.Group(), 0, -0.54, 0, hip);
    const ank = add(new THREE.Group(), 0, -0.53, 0, knee);
    add(rbox(0.13, 0.085, 0.31, 0.04, shoeM), 0, -0.02, 0.06, ank);
    L.push({ hip, knee, ank });
  }
  const torso = add(new THREE.Group(), 0, HIP, 0, body);
  const prof = [[0.17, -0.06], [0.205, 0.04], [0.19, 0.3], [0.205, 0.5], [0.245, 0.7], [0.262, 0.79], [0.21, 0.865], [0.09, 0.905], [0.0, 0.91]].map(([r, y]) => new THREE.Vector2(r, y));
  const jacket = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), suit); jacket.scale.z = 0.62; torso.add(jacket);
  // trouser seat (hides where the legs start)
  const seat = add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 16), suit), 0, -0.02, 0, torso); seat.scale.set(1.05, 0.55, 0.72);
  const v = new THREE.Shape(); v.moveTo(-0.1, 0); v.lineTo(0.1, 0); v.lineTo(0.0, -0.44); v.lineTo(-0.1, 0);
  const vg = new THREE.ExtrudeGeometry(v, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
  const shirt = add(new THREE.Mesh(vg, glow), 0, 0.88, 0.118, torso); shirt.rotation.x = -0.12;
  for (const s of [-1, 1]) { const lp = new THREE.Shape(); lp.moveTo(0, 0); lp.lineTo(s * 0.075, 0); lp.lineTo(s * 0.012, -0.47); lp.lineTo(0, 0);
    const lm = add(new THREE.Mesh(new THREE.ExtrudeGeometry(lp, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }), suit2), s * 0.1, 0.88, 0.12, torso); lm.rotation.x = -0.12; }
  add(new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), suit2), 0, 0.36, 0.13, torso);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 20), skin), 0, 0.93, 0, torso);
  const head = add(new THREE.Group(), 0, 1.14, 0, torso);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.265, 56, 40), skin), 0, 0, 0, head);
  for (const s of [-1, 1]) {
    const sh = add(new THREE.Group(), s * 0.255, 0.79, 0, torso);
    const shm = add(new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 14), suit), 0, -0.01, 0, sh);
    const el = add(new THREE.Group(), 0, -0.38, 0, sh);
    const hand = add(new THREE.Group(), 0, -0.37, 0, el);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.074, 24, 16), skin), 0, -0.01, 0, hand);
    const cuff = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.062, 0.03, 16), glow), 0, 0.075, 0, hand); cuff.visible = !!c.cuffs;
    A.push({ sh, el, hand });
  }
  const F = { root, body, torso, head, L, A, glow, mats, col, c, opacity: 1, limbs: [] };
  const limb = (a, b, cc, r0, r1) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), suit); m.castShadow = true; m.frustumCulled = false; scene.add(m); F.limbs.push({ m, a, b, c: cc, r0, r1 }); };
  for (const k of [0, 1]) { limb(A[k].sh, A[k].el, A[k].hand, 0.06, 0.05); limb(L[k].hip, L[k].knee, L[k].ank, 0.092, 0.07); }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  c.acc && c.acc(F);
  scene.add(root);
  return F;
}
// tapered tube through three joints
const _p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function updateLimbs(F) {
  for (const L of F.limbs) {
    L.a.getWorldPosition(_p[0]); L.b.getWorldPosition(_p[1]); L.c.getWorldPosition(_p[2]);
    const curve = new THREE.CatmullRomCurve3([_p[0].clone(), _p[1].clone(), _p[2].clone()], false, 'centripetal', 0.5);
    const g = new THREE.TubeGeometry(curve, 18, 1, 12, false);
    const pos = g.attributes.position, nrm = g.attributes.normal; const seg = 19, rad = 13;
    const pts = curve.getSpacedPoints(18);
    for (let i = 0; i < seg; i++) { const r = lerp(L.r0, L.r1, i / (seg - 1)); const c = pts[i];
      for (let j = 0; j < rad; j++) { const idx = i * rad + j; pos.setXYZ(idx, c.x + nrm.getX(idx) * r, c.y + nrm.getY(idx) * r, c.z + nrm.getZ(idx) * r); } }
    pos.needsUpdate = true; L.m.geometry.dispose(); L.m.geometry = g; L.m.visible = F.root.visible;
  }
}
const setOpacity = (F, o) => { if (F.opacity === o) return; F.opacity = o; F.mats.forEach(m => { m.opacity = o; m.depthWrite = o > 0.98; }); };

// accessories
const ACC = {
  motivation(F) { const b = new THREE.Shape(); b.moveTo(0.02, 0.07); b.lineTo(-0.03, 0.0); b.lineTo(0.0, 0.0); b.lineTo(-0.02, -0.07); b.lineTo(0.035, 0.012); b.lineTo(0.005, 0.012); b.lineTo(0.02, 0.07);
    add(new THREE.Mesh(new THREE.ExtrudeGeometry(b, { depth: 0.01, bevelEnabled: false }), F.glow), 0.15, 0.66, 0.15, F.torso).rotation.x = -0.15;
    F.L.forEach(l => l.ank.children[0].material = new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, roughness: 0.4, transparent: true })); F.mats.push(...F.L.map(l => l.ank.children[0].material)); },
  discipline(F) { const gold = new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.25, transparent: true }); F.mats.push(gold);
    const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 8, 24), gold), 0, 0.06, 0, F.A[0].hand); w.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) add(rbox(0.16, 0.035, 0.2, 0.012, F.mats[1]), s * 0.25, 0.86, 0, F.torso); },
  focus(F) { const hb = new THREE.MeshStandardMaterial({ color: 0x0a2a26, emissive: 0x5eead4, emissiveIntensity: 0.45, roughness: 0.6, transparent: true }); F.mats.push(hb); const b = add(new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.03, 10, 48), hb), 0, 0.08, 0, F.head); b.rotation.x = Math.PI / 2 - 0.1;
    for (const s of [-1, 1]) { const tl = add(rbox(0.05, 0.26, 0.012, 0.005, hb), s * 0.05, -0.02, -0.27, F.head); tl.rotation.set(0.6, 0, s * 0.3); } },
  ego(F) { const gold = new THREE.MeshPhysicalMaterial({ color: 0xe0b040, metalness: 1, roughness: 0.2, transparent: true }); F.mats.push(gold);
    const ch = add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 40, Math.PI), gold), 0, 0.86, 0.06, F.torso); ch.rotation.set(Math.PI / 2 + 0.5, 0, Math.PI);
    const visor = add(new THREE.Mesh(new THREE.SphereGeometry(0.268, 40, 12, -0.9, 1.8, 1.25, 0.38), new THREE.MeshPhysicalMaterial({ color: 0x050508, roughness: 0.05, metalness: 0.4, clearcoat: 1, transparent: true })), 0, 0, 0.0, F.head);
    F.mats.push(visor.material); const hair = add(new THREE.Mesh(new THREE.SphereGeometry(0.272, 40, 16, 0, Math.PI * 2, 0, 1.0), new THREE.MeshPhysicalMaterial({ color: 0x18121e, roughness: 0.2, clearcoat: 1, transparent: true })), 0, 0.012, -0.01, F.head);
    F.mats.push(hair.material); hair.rotation.x = -0.35; },
  fear(F) { const m = new THREE.MeshStandardMaterial({ color: 0x141a16, roughness: 1, transparent: true }); F.mats.push(m);
    const hood = add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 24, Math.PI * 0.7, Math.PI * 1.6, 0, Math.PI * 0.66), m), 0, 0.03, -0.03, F.head);
    const cape = add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.7, 24, 1, true, Math.PI * 0.75, Math.PI * 1.5), m), 0, 0.55, -0.02, F.torso); },
  doubt(F) { const m = new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: 0.3, transparent: true }); F.mats.push(m);
    for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 8, 24), m), s * 0.1, 0.02, 0.252, F.head);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.01), m), 0, 0.03, 0.268, F.head); },
  laziness(F) { const m = new THREE.MeshPhysicalMaterial({ color: 0x6a4a2a, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xa07a4a), transparent: true }); F.mats.push(m);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.285, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m), 0, 0.03, 0, F.head);
    const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 40), m), 0, 0.05, 0, F.head); r.rotation.x = Math.PI / 2;
    const p = add(rbox(0.085, 0.16, 0.014, 0.01, new THREE.MeshPhysicalMaterial({ color: 0x111111, transparent: true })), 0, -0.05, 0.07, F.A[1].hand); p.rotation.x = -1.0;
    const scr = add(new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), E(0xffc890, 1.6)), 0, 0, 0.008, p); F.phone = p; },
};
