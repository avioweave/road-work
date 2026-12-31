// Concrete jersey barrier: the classic "F-shape"/New Jersey profile, extruded along its length.
// Distinct geometry from every other prop here: an ExtrudeGeometry built from a hand-traced
// cross-section (sloped toe, mid break, near-vertical top) rather than a primitive stack.
import * as THREE from 'three';
import { makeRng } from './rng.js';

// Standard F-shape profile (approximate NJDOT/Federal Highway dimensions), half-width on the right,
// mirrored for the left face. Units: meters. Overall height 0.81m (32in), base width ~0.61m (24in).
function profilePoints(height, baseWidth) {
  const h = height, w = baseWidth / 2;
  // right-hand profile from the ground up to the centerline cap, bottom-to-top toe/break/top slopes
  return [
    [0, 0], [w, 0], [w * 0.92, h * 0.25], [w * 0.52, h * 0.25],
    [w * 0.38, h * 0.62], [w * 0.22, h * 0.62], [w * 0.14, h],
    [0, h],
  ];
}

export function generateJerseyBarrier(opts = {}) {
  const {
    length = 3.05, // 10ft standard segment
    height = 0.81,
    baseWidth = 0.61,
    color = 'concrete', // 'concrete' | 'white' | 'yellow'
    scuffed = false,
    seed = 2,
  } = opts;
  const rng = makeRng(seed >>> 0 || 1);
  const group = new THREE.Group();
  group.name = 'jerseyBarrier';

  const half = profilePoints(height, baseWidth);
  const full = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  const shape = new THREE.Shape(full.map(([x, y]) => new THREE.Vector2(x, y)));

  const tint = color === 'white' ? 0xd8d6cf : color === 'yellow' ? 0xcf9a1f : 0x9a968c;
  const mat = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.92 });
  const extrude = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, steps: 1 });
  extrude.rotateY(Math.PI / 2);
  extrude.translate(length / 2, 0, 0);
  const body = new THREE.Mesh(extrude, mat);
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  if (scuffed) {
    // scuff marks: dark streaks along the lower sloped faces, a real surface-wear detail, not a new texture map
    const scuffMat = new THREE.MeshStandardMaterial({ color: 0x3a3832, roughness: 1, transparent: true, opacity: 0.55 });
    const streaks = Math.max(2, Math.round(length / 0.6));
    for (let i = 0; i < streaks; i++) {
      const sx = (rng() - 0.5) * length * 0.9 + length / 2;
      const sw = 0.08 + rng() * 0.14;
      const sh = height * (0.2 + rng() * 0.35);
      const geo = new THREE.BoxGeometry(sw, sh, 0.01);
      const m = new THREE.Mesh(geo, scuffMat);
      const side = rng() < 0.5 ? 1 : -1;
      m.position.set(sx, sh / 2, side * (baseWidth / 2) * 0.96);
      m.rotation.y = side > 0 ? 0 : Math.PI;
      group.add(m);
    }
  }

  group.userData.prop = { kind: 'jerseyBarrier', length, height, baseWidth, color, scuffed, seed };
  return group;
}
