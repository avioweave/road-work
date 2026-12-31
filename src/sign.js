// Portable road-work sign on a stand: a diamond sign face (orange diamond, standard work-zone
// warning convention) mounted on a folding A-frame stand. Distinct geometry: a diamond panel built
// from a rotated square's own ShapeGeometry, plus two crossed A-frame legs.
import * as THREE from 'three';

export function generateSign(opts = {}) {
  const {
    panelSize = 0.61, // 24in work-zone diamond (NTCIP/MUTCD portable sign stand size)
    standHeight = 0.9,
    text = 'ROAD WORK AHEAD',
    seed = 4,
  } = opts;
  const group = new THREE.Group();
  group.name = 'roadWorkSign';

  const orange = new THREE.MeshStandardMaterial({ color: 0xee6a1f, roughness: 0.4, side: THREE.DoubleSide });
  const black = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.6 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x6b6f73, roughness: 0.55, metalness: 0.4 });

  // diamond face: a square panel shape rotated 45 degrees via its own geometry (not a transform hack)
  const half = panelSize / 2;
  const shape = new THREE.Shape([
    new THREE.Vector2(0, half), new THREE.Vector2(half, 0),
    new THREE.Vector2(0, -half), new THREE.Vector2(-half, 0),
  ]);
  const panelGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false });
  const panel = new THREE.Mesh(panelGeo, orange);
  panel.position.y = standHeight;
  panel.castShadow = true;
  group.add(panel);

  // simple black legend stripe to suggest text without rendering real typography/branding
  const stripeCount = Math.min(4, Math.max(2, Math.round(text.length / 6)));
  for (let i = 0; i < stripeCount; i++) {
    const w = panelSize * (0.5 - i * 0.08);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w, panelSize * 0.07, 0.025), black);
    stripe.position.set(0, standHeight + (stripeCount / 2 - i - 0.5) * panelSize * 0.16, 0.012);
    group.add(stripe);
  }

  // folding A-frame stand: two pairs of crossed legs plus a crossbar, holding the post upright
  const legLen = standHeight * 0.62;
  const legGeo = new THREE.CylinderGeometry(0.018, 0.018, legLen, 8);
  const legAngle = Math.PI / 7;
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(legGeo, steel);
    leg.position.set(side * Math.sin(legAngle) * legLen / 2, Math.cos(legAngle) * legLen / 2, side * 0.18);
    leg.rotation.z = -side * legAngle;
    leg.castShadow = true;
    group.add(leg);
  }
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 8), steel);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.y = legLen * 0.55;
  group.add(crossbar);

  const postGeo = new THREE.CylinderGeometry(0.025, 0.025, standHeight, 10);
  const post = new THREE.Mesh(postGeo, steel);
  post.position.y = standHeight / 2;
  post.castShadow = true;
  group.add(post);

  group.userData.prop = { kind: 'sign', panelSize, standHeight, text, seed };
  return group;
}
