// Arranges the v1 catalog along a short road strip: a simple, reusable demo-scene builder so
// the browser demo and any future consumer share the same layout logic and the same test target.
import * as THREE from 'three';
import { CATALOG } from './catalog.js';

export function buildRoadStrip(opts = {}) {
  const { length = 46, width = 7, laneMarkings = true, seed = 11 } = opts;
  const group = new THREE.Group();
  group.name = 'roadStrip';

  const roadMat = new THREE.MeshStandardMaterial({ color: 0x3a3c3e, roughness: 0.92 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(width, length), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  group.add(road);

  if (laneMarkings) {
    const markMat = new THREE.MeshStandardMaterial({ color: 0xf0e8d0, roughness: 0.6 });
    const dashLen = 0.9, gap = 0.6, n = Math.floor(length / (dashLen + gap));
    for (let i = 0; i < n; i++) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.12, dashLen), markMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.002, -length / 2 + i * (dashLen + gap) + dashLen / 2);
      group.add(dash);
    }
  }

  // one of every v1 prop, evenly spaced along the shoulder -- the layout a fresh demo/test expects
  const keys = Object.keys(CATALOG);
  const spacing = length / keys.length;
  const placed = [];
  keys.forEach((key, i) => {
    const prop = CATALOG[key].generate({ seed: seed + i });
    const z = -length / 2 + spacing * (i + 0.5);
    prop.position.set(width / 2 - 1.0, 0, z);
    group.add(prop);
    placed.push({ key, z, group: prop });
  });

  group.userData.placed = placed;
  return group;
}
