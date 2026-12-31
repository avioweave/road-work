// Traffic cone: cone body + weighted base plate + 1-2 reflective collars.
// Real-world 28in (0.71m) cone is the common road-work size; 18in/36in are the other stocked sizes.
import * as THREE from 'three';
import { makeRng } from './rng.js';

export const CONE_HEIGHTS = { '18in': 0.4572, '28in': 0.7112, '36in': 0.9144 };

export function generateCone(opts = {}) {
  const {
    size = '28in',
    height = CONE_HEIGHTS[size] ?? CONE_HEIGHTS['28in'],
    baseWidth = Math.max(0.28, height * 0.42),
    seed = 1,
    weathered = false,
  } = opts;
  const rng = makeRng(seed >>> 0 || 1);
  const group = new THREE.Group();
  group.name = 'trafficCone';

  const orange = new THREE.MeshStandardMaterial({ color: weathered ? 0xc9521d : 0xe8530f, roughness: 0.75 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.9 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.55 });

  const topRadius = height * 0.03;
  const bottomRadius = height * 0.17;
  const bodyGeo = new THREE.CylinderGeometry(topRadius, bottomRadius, height * 0.92, 20, 1, false);
  const body = new THREE.Mesh(bodyGeo, orange);
  body.position.y = height * 0.08 + height * 0.46;
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  // square weighted base plate, slightly warped per-cone via rng for visual variety
  const baseGeo = new THREE.BoxGeometry(baseWidth, height * 0.08, baseWidth);
  const base = new THREE.Mesh(baseGeo, black);
  base.position.y = height * 0.04;
  base.rotation.y = rng() * Math.PI * 0.02;
  base.castShadow = true; base.receiveShadow = true;
  group.add(base);

  // reflective collar(s): 28in+ cones carry two white retroreflective bands
  const bandCount = height >= CONE_HEIGHTS['28in'] ? 2 : 1;
  for (let i = 0; i < bandCount; i++) {
    const t = 0.78 - i * 0.22; // fraction up the cone (near-top collar first)
    const y = height * 0.08 + t * height * 0.9;
    const r = bottomRadius + (topRadius - bottomRadius) * (1 - t);
    const bandGeo = new THREE.CylinderGeometry(r * 1.02, r * 1.08, height * 0.09, 20);
    const band = new THREE.Mesh(bandGeo, white);
    band.position.y = y;
    group.add(band);
  }

  group.userData.prop = { kind: 'cone', size, height, baseWidth, seed };
  return group;
}

export function coneVariants() { return Object.keys(CONE_HEIGHTS); }
