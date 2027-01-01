// Geotextile fabric roll: a rolled-up length of woven/non-woven geotextile fabric, the kind laid
// under aggregate base or behind retaining structures. Distinct geometry from the traffic drum:
// a hollow paper/cardboard core tube visible at both ends, a shrink-wrap plastic skin with a
// printed label band, and a short unrolled flap of fabric peeling off one end onto the ground --
// a real distinguishing detail (no other prop here has a flexible peeled-off sheet).
import * as THREE from 'three';
import { makeRng } from './rng.js';

export const GEOTEXTILE_LENGTHS = { '3.8m': 3.8, '4.3m': 4.3, '5m': 5.0 }; // common 12.5ft/14ft/15ft stock widths

export function generateGeotextileRoll(opts = {}) {
  const {
    lengthKey = '4.3m',
    length = GEOTEXTILE_LENGTHS[lengthKey] ?? GEOTEXTILE_LENGTHS['4.3m'],
    radius = 0.23,
    coreRadius = 0.05,
    fabric = 'woven', // 'woven' | 'nonwoven'
    seed = 101,
  } = opts;
  const rng = makeRng(seed >>> 0 || 1);
  const group = new THREE.Group();
  group.name = 'geotextileRoll';

  const skinColor = fabric === 'woven' ? 0xcabb8e : 0xd9d2c0;
  const skin = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.95 });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.85 });
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.35, transparent: true, opacity: 0.35 });
  const labelMat = new THREE.MeshStandardMaterial({ color: 0x1f5fae, roughness: 0.5 });

  // rolled body lies on its side: cylinder axis along X after rotateZ(90deg)
  const bodyGeo = new THREE.CylinderGeometry(radius, radius, length, 28, 1, false);
  bodyGeo.rotateZ(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, skin);
  body.position.y = radius;
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  // outer shrink-wrap skin, slightly larger radius, translucent
  const wrapGeo = new THREE.CylinderGeometry(radius * 1.015, radius * 1.015, length * 0.98, 28, 1, true);
  wrapGeo.rotateZ(Math.PI / 2);
  const wrap = new THREE.Mesh(wrapGeo, wrapMat);
  wrap.position.y = radius;
  group.add(wrap);

  // hollow core visible at both ends: an open-ended narrow tube plus a flat ring face
  for (const side of [-1, 1]) {
    const ringGeo = new THREE.RingGeometry(coreRadius, radius * 0.99, 24);
    const ring = new THREE.Mesh(ringGeo, skin);
    ring.position.set(side * length / 2, radius, 0);
    ring.rotation.y = Math.PI / 2;
    group.add(ring);
    const coreGeo = new THREE.CylinderGeometry(coreRadius, coreRadius, radius * 0.18, 16, 1, true);
    coreGeo.rotateZ(Math.PI / 2);
    const coreTube = new THREE.Mesh(coreGeo, coreMat);
    coreTube.position.set(side * (length / 2 - radius * 0.09), radius, 0);
    group.add(coreTube);
  }

  // printed label band around the middle
  const labelGeo = new THREE.CylinderGeometry(radius * 1.02, radius * 1.02, length * 0.14, 28, 1, true);
  labelGeo.rotateZ(Math.PI / 2);
  const label = new THREE.Mesh(labelGeo, labelMat);
  label.position.y = radius;
  group.add(label);

  // short unrolled flap peeling off the lower edge onto the ground -- a bent plane, not a flat one
  const flapLen = radius * 2.4;
  const flapGeo = new THREE.PlaneGeometry(length * 0.4, flapLen, 1, 10);
  const posAttr = flapGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const v = posAttr.getY(i); // 0..flapLen/2 local, bend the far edge down to the ground
    const t = (v + flapLen / 2) / flapLen; // 0 at roll edge, 1 at far end
    const bend = Math.sin(t * Math.PI * 0.5) * radius * 0.9;
    posAttr.setZ(i, posAttr.getZ(i) - bend * t);
  }
  flapGeo.computeVertexNormals();
  const flap = new THREE.Mesh(flapGeo, skin);
  flap.rotation.x = -Math.PI / 2.1;
  flap.position.set((rng() - 0.5) * length * 0.1, radius * 0.25, radius + flapLen / 2 * 0.4);
  flap.castShadow = true; flap.receiveShadow = true;
  group.add(flap);

  group.userData.prop = { kind: 'geotextileRoll', length, radius, coreRadius, fabric, seed };
  return group;
}

export function geotextileLengthVariants() { return Object.keys(GEOTEXTILE_LENGTHS); }
