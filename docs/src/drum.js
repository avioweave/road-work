// Traffic drum (channelizer drum): tapered barrel body with corrugation ribs and reflective bands.
import * as THREE from 'three';

export function generateDrum(opts = {}) {
  const {
    height = 1.07, // common 42in drum
    topRadius = 0.24,
    bottomRadius = 0.28,
    ribCount = 5,
    seed = 3,
  } = opts;
  const group = new THREE.Group();
  group.name = 'trafficDrum';

  const orange = new THREE.MeshStandardMaterial({ color: 0xe8530f, roughness: 0.7 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.9 });

  const bodyGeo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 24, 1, false);
  const body = new THREE.Mesh(bodyGeo, orange);
  body.position.y = height / 2;
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  // horizontal corrugation ribs: slightly larger-radius rings evenly spaced up the barrel,
  // a distinguishing molded-plastic-drum detail no other prop here has
  for (let i = 0; i < ribCount; i++) {
    const t = (i + 1) / (ribCount + 1);
    const r = bottomRadius + (topRadius - bottomRadius) * t;
    const ribGeo = new THREE.TorusGeometry(r * 1.01, height * 0.012, 8, 28);
    const rib = new THREE.Mesh(ribGeo, orange);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = t * height;
    group.add(rib);
  }

  // two retroreflective bands, white then orange-on-white alternating convention
  for (let i = 0; i < 2; i++) {
    const t = 0.72 - i * 0.28;
    const r = bottomRadius + (topRadius - bottomRadius) * t;
    const bandGeo = new THREE.CylinderGeometry(r * 1.03, r * 1.05, height * 0.1, 24);
    const band = new THREE.Mesh(bandGeo, white);
    band.position.y = t * height;
    group.add(band);
  }

  // weighted base ring (sits inside the base so the barrel has somewhere to anchor visually)
  const baseGeo = new THREE.CylinderGeometry(bottomRadius * 0.96, bottomRadius, height * 0.05, 24);
  const base = new THREE.Mesh(baseGeo, black);
  base.position.y = height * 0.025;
  group.add(base);

  group.userData.prop = { kind: 'drum', height, topRadius, bottomRadius, ribCount, seed };
  return group;
}
