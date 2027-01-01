// Portable restroom (porta-john): molded-plastic single-stall unit. Distinct geometry from every
// other prop: a slightly draft-tapered box shell (wider at the base, like real rotomolded units),
// a hinged door panel offset from the wall plane with its own handle/slide-lock, roof vent
// louvers, and a roof vent stack pipe -- none of those shapes appear on any other prop.
import * as THREE from 'three';
import { makeRng } from './rng.js';

export function generatePortableRestroom(opts = {}) {
  const {
    width = 0.9,
    depth = 0.9,
    height = 2.24,
    color = 'blue', // 'blue' | 'green' | 'tan'
    occupied = false,
    seed = 301,
  } = opts;
  const rng = makeRng(seed >>> 0 || 1);
  const group = new THREE.Group();
  group.name = 'portableRestroom';

  const tint = color === 'green' ? 0x2f6b3a : color === 'tan' ? 0xb7a77e : 0x2a6fae;
  const shell = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.45 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xe9e6db, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.8 });
  const vent = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6, metalness: 0.3 });

  // draft-tapered shell: built from a lathed profile (wider base than top), not a plain box
  const baseHalf = Math.max(width, depth) / 2 * 1.06;
  const topHalf = Math.max(width, depth) / 2 * 0.97;
  const shellShape = new THREE.Shape([
    new THREE.Vector2(-width / 2 * (baseHalf / topHalf), 0),
    new THREE.Vector2(width / 2 * (baseHalf / topHalf), 0),
    new THREE.Vector2(width / 2, height),
    new THREE.Vector2(-width / 2, height),
  ]);
  const shellGeo = new THREE.ExtrudeGeometry(shellShape, { depth, bevelEnabled: false, steps: 1 });
  shellGeo.translate(0, 0, -depth / 2);
  const body = new THREE.Mesh(shellGeo, shell);
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  // sloped roof cap
  const roofGeo = new THREE.BoxGeometry(width * 1.04, height * 0.04, depth * 1.04);
  const roof = new THREE.Mesh(roofGeo, trim);
  roof.position.y = height + height * 0.02;
  roof.rotation.z = 0.03;
  group.add(roof);

  // door panel, offset proud of the front wall, with a slide-lock indicator (occupied/vacant)
  const doorW = width * 0.72, doorH = height * 0.82;
  const door = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.03), trim);
  door.position.set(width * 0.02, doorH / 2 + height * 0.04, depth / 2 + 0.016);
  door.castShadow = true;
  group.add(door);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.02), dark);
  handle.position.set(door.position.x + doorW / 2 - 0.08, door.position.y, depth / 2 + 0.035);
  group.add(handle);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.015),
    new THREE.MeshStandardMaterial({ color: occupied ? 0xcc2a1f : 0x2a9b4f, roughness: 0.5 }));
  lock.position.set(door.position.x + doorW / 2 - 0.08, door.position.y + 0.14, depth / 2 + 0.036);
  group.add(lock);

  // roof vent stack (the gas-relief pipe every real unit has) + louvered roof vent plate
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, height * 0.16, 12), vent);
  stack.position.set(width * 0.28, height + height * 0.1, -depth * 0.2);
  group.add(stack);
  for (let i = 0; i < 4; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.09), vent);
    louver.position.set(-width * 0.22, height - 0.06 - i * 0.05, depth / 2 + 0.02);
    louver.rotation.x = 0.3;
    group.add(louver);
  }

  // rear waste-service hatch
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.02), dark);
  hatch.position.set(0, height * 0.18, -depth / 2 - 0.011);
  group.add(hatch);

  group.userData.prop = { kind: 'portableRestroom', width, depth, height, color, occupied, seed };
  return group;
}
