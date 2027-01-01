// Grade stake / hub line: wooden survey stakes with a chiseled pointed tip, a painted grade mark,
// a flutter of surveyor's flagging tape near the top, and -- for a cluster -- a taut string line
// run between two adjacent stakes' hubs. Distinct geometry from every other prop: a square-section
// stake with a 4-sided pyramid tip (BoxGeometry + ConeGeometry with 4 radial segments), not a
// cylinder or extrusion, plus a thin flagging-tape ribbon modeled as a small bent plane.
import * as THREE from 'three';
import { makeRng } from './rng.js';

export function generateGradeStake(opts = {}) {
  const {
    height = 0.46, // common 18in survey lath
    width = 0.022,
    groundPenetration = 0.12,
    tapeColor = 0xff6fa8, // surveyor's pink flagging (orange/pink/yellow are common)
    paintMark = true,
    lean = true,
    seed = 201,
  } = opts;
  const rng = makeRng(seed >>> 0 || 1);
  const group = new THREE.Group();
  group.name = 'gradeStake';

  const wood = new THREE.MeshStandardMaterial({ color: 0xc9a977, roughness: 0.88 });
  const tipColor = new THREE.MeshStandardMaterial({ color: 0x8a6a3f, roughness: 0.9 });
  const paint = new THREE.MeshStandardMaterial({ color: 0xff3b1f, roughness: 0.6 });
  const tape = new THREE.MeshStandardMaterial({ color: tapeColor, roughness: 0.7, side: THREE.DoubleSide });

  const aboveGround = height - groundPenetration;
  const shaftGeo = new THREE.BoxGeometry(width, height, width);
  const shaft = new THREE.Mesh(shaftGeo, wood);
  shaft.position.y = height / 2 - groundPenetration;
  if (lean) shaft.rotation.z = (rng() - 0.5) * 0.12;
  shaft.castShadow = true; shaft.receiveShadow = true;
  group.add(shaft);

  // chiseled pointed tip: a short 4-sided cone matching the shaft's square cross-section
  const tipLen = width * 3.2;
  const tipGeo = new THREE.ConeGeometry(width * 0.72, tipLen, 4);
  const tip = new THREE.Mesh(tipGeo, tipColor);
  tip.rotation.y = Math.PI / 4;
  tip.position.y = -groundPenetration - tipLen / 2;
  if (lean) tip.rotation.z = shaft.rotation.z;
  group.add(tip);

  // painted grade/elevation band near the top -- surveyors mark the cut/fill target visually
  if (paintMark) {
    const bandGeo = new THREE.BoxGeometry(width * 1.04, height * 0.06, width * 1.04);
    const band = new THREE.Mesh(bandGeo, paint);
    band.position.y = aboveGround * 0.7 - groundPenetration + height / 2 - aboveGround / 2;
    band.position.y = height - groundPenetration - aboveGround * 0.22;
    if (lean) band.rotation.z = shaft.rotation.z;
    group.add(band);
  }

  // flagging tape: a thin ribbon tied near the top, modeled as a small bent plane so it reads as
  // fabric rather than a flat sticker
  const tapeW = width * 5, tapeH = width * 9;
  const tapeGeo = new THREE.PlaneGeometry(tapeW, tapeH, 3, 1);
  const tPos = tapeGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    tPos.setZ(i, Math.sin((x / tapeW + 0.5) * Math.PI * 1.4) * tapeW * 0.18);
  }
  tapeGeo.computeVertexNormals();
  const tapeMesh = new THREE.Mesh(tapeGeo, tape);
  tapeMesh.position.set(width * 0.6, height - groundPenetration - tapeH * 0.6, 0);
  tapeMesh.rotation.y = Math.PI / 2;
  group.add(tapeMesh);

  group.userData.prop = { kind: 'gradeStake', height, width, groundPenetration, tapeColor, paintMark, lean, seed };
  return group;
}

// A small hub-line cluster: two or three stakes in a row with a taut string line connecting their
// hubs (a real survey-layout detail: string marks a baseline/offset between staked points).
export function generateGradeStakeCluster(opts = {}) {
  const { count = 3, spacing = 0.9, seed = 202 } = opts;
  const rng = makeRng(seed >>> 0 || 1);
  const group = new THREE.Group();
  group.name = 'gradeStakeCluster';

  const stringMat = new THREE.MeshStandardMaterial({ color: 0xe8e2c8, roughness: 0.6 });
  const hubHeights = [];
  for (let i = 0; i < count; i++) {
    const stake = generateGradeStake({ seed: seed + i, lean: i % 2 === 0 });
    stake.position.x = i * spacing;
    group.add(stake);
    hubHeights.push(stake.userData.prop.height - stake.userData.prop.groundPenetration);
  }
  for (let i = 0; i < count - 1; i++) {
    const x0 = i * spacing, x1 = (i + 1) * spacing;
    const y0 = hubHeights[i] * 0.78, y1 = hubHeights[i + 1] * 0.78;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const stringGeo = new THREE.CylinderGeometry(0.003, 0.003, len, 6);
    const str = new THREE.Mesh(stringGeo, stringMat);
    str.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    str.rotation.z = Math.PI / 2 - Math.atan2(dy, dx);
    group.add(str);
  }

  group.userData.prop = { kind: 'gradeStakeCluster', count, spacing, seed };
  return group;
}
