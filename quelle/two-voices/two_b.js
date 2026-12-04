
const ACC2 = {
  you(F) { },
  later(F) { const hair = add(new THREE.Mesh(new THREE.SphereGeometry(0.272, 40, 16, 0, Math.PI * 2, 0, 1.05), new THREE.MeshPhysicalMaterial({ color: 0x1a0c0e, roughness: 0.25, clearcoat: 1, transparent: true })), 0, 0.012, -0.01, F.head);
    hair.rotation.x = -0.3; F.mats.push(hair.material);
    const p = add(rbox(0.085, 0.16, 0.014, 0.01, new THREE.MeshPhysicalMaterial({ color: 0x111111, transparent: true })), 0, -0.05, 0.07, F.A[1].hand); p.rotation.x = -1.0;
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), E(0xff6a6a, 1.4)), 0, 0, 0.008, p); F.mats.push(p.material);
    const pl = new THREE.PointLight(0xff5050, 0.5, 1.2, 1.5); add(pl, 0, 0.12, 0.2, p); },
  now(F) { const hb = new THREE.MeshStandardMaterial({ color: 0x2a1a04, emissive: 0xffb020, emissiveIntensity: 0.5, roughness: 0.6, transparent: true }); F.mats.push(hb);
    const b = add(new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.03, 10, 48), hb), 0, 0.08, 0, F.head); b.rotation.x = Math.PI / 2 - 0.1;
    for (const s of [-1, 1]) { const tl = add(rbox(0.05, 0.28, 0.012, 0.005, hb), s * 0.05, -0.03, -0.27, F.head); tl.rotation.set(0.6, 0, s * 0.3); } },
};
const TR = [
  { name: 'YOU', color: 0xdfe6f2, kw: '#ffffff', acc: ACC2.you },
  { name: 'LATER', color: 0xff2e3e, kw: '#ff3b4a', acc: ACC2.later, suitCol: 0x0b0809, suit2Col: 0x140d0f, sheen: 0x5a2020, skinCol: 0x3a2e31, rimCol: 0xff5a5a, rimK: 0.3, skinRim: 0.3 },
  { name: 'NOW', color: 0xffb020, kw: '#ffbe3a', acc: ACC2.now, cuffs: true, rimCol: 0xffc070, sheen: 0x806040 },
];
const ACT = TR.map(figure);
