// A real work-zone composition: a MUTCD-style (2009 MUTCD, Part 6) one-lane-closure taper,
// not just "one of every prop, evenly spaced" (that's what buildRoadStrip is for -- a catalog
// browser, not a realistic layout). This module actually applies the standard geometry:
//
//  upstream >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> downstream
//  [advance warning signs] [flagger/arrow board] [merging taper, devices diagonal]
//    [tangent/buffer, devices straight] [work area, barrier/fence-enclosed, equipment inside]
//
// Taper length L = W*S for S (posted speed, mph) >= 45, else W*S^2/60 -- MUTCD Table 6C-4's
// "formulas" row (L in feet, W = width of offset in feet, S = speed in mph). Channelizing-device
// spacing in the taper is approximately S feet; spacing in the tangent/buffer run is 2*S feet
// (MUTCD Table 6C-3's general device-spacing guidance, rounded to whole numbers here for a 3D
// demo rather than cited as an exact regulatory value).
import * as THREE from 'three';
import { generateCone } from './cone.js';
import { generateDrum } from './drum.js';
import { generateSign } from './sign.js';
import { generateJerseyBarrier } from './jerseyBarrier.js';
import { generateArrowBoard } from './arrowBoard.js';
import { generateFlaggerPaddle } from './flaggerPaddle.js';
import { generateFencePanel } from './fencePanel.js';
import { generateGeotextileRoll } from './geotextileRoll.js';
import { generateGradeStakeCluster } from './gradeStake.js';
import { generatePortableRestroom } from './portableRestroom.js';

export const FT_TO_M = 0.3048;

// MUTCD Table 6C-4 taper-length formula, L in feet.
export function taperLengthFt({ speedMph = 35, offsetWidthFt = 12 } = {}) {
  return speedMph >= 45
    ? offsetWidthFt * speedMph
    : (offsetWidthFt * speedMph * speedMph) / 60;
}

// Approximate channelizing-device spacing (feet) from MUTCD Table 6C-3's general guidance:
// spacing in feet == speed in mph through a taper, and twice that along a tangent/buffer run.
export function deviceSpacingFt(speedMph, { tangent = false } = {}) {
  return tangent ? speedMph * 2 : speedMph;
}

/**
 * Build a full one-lane-closure work-zone taper as a real composed sequence (not ad-hoc
 * placement): advance warning signs, a flagger or arrow board controlling the taper entrance,
 * a diagonal taper of cones/drums shifting traffic off the closed lane, a straight tangent/buffer
 * run of devices, and a barrier/fence-enclosed work area with equipment inside it.
 *
 * Coordinate convention: travel direction is -z (vehicles approach from +z and drive toward -z).
 * x=0 is the lane centerline; the lane being closed occupies x in [0, laneWidthM]; the shoulder
 * sits beyond x=laneWidthM.
 */
export function buildWorkZoneTaper(opts = {}) {
  const {
    speedMph = 35,
    laneWidthFt = 12,
    device = 'cone', // 'cone' | 'drum'
    tangentLengthFt = 100,
    workAreaLengthFt = 60,
    useFlagger = speedMph < 45,
    useArrowBoard = !( speedMph < 45),
    barrier = 'jerseyBarrier', // 'jerseyBarrier' | 'fencePanel'
    seed = 20,
  } = opts;

  const group = new THREE.Group();
  group.name = 'workZoneTaper';

  const laneWidthM = laneWidthFt * FT_TO_M;
  const Lft = taperLengthFt({ speedMph, offsetWidthFt: laneWidthFt });
  const Lm = Lft * FT_TO_M;
  const taperSpacingM = Math.max(3, deviceSpacingFt(speedMph) * FT_TO_M);
  const tangentSpacingM = Math.max(6, deviceSpacingFt(speedMph, { tangent: true }) * FT_TO_M);
  const tangentLengthM = tangentLengthFt * FT_TO_M;
  const workAreaLengthM = workAreaLengthFt * FT_TO_M;

  // simple pavement strip spanning the whole composed zone (advance signs through the work area),
  // purely for visual legibility in the demo -- the actual asphalt/lane-marking look belongs to
  // @avioweave/materials and @avioweave/surfaces per this repo's own scoping notes.
  const roadAheadM = Math.max(9, Lm * 0.6) * 2 + 4;
  const roadBehindM = Lm + tangentLengthM + workAreaLengthM + 4;
  const roadLengthM = roadAheadM + roadBehindM;
  const roadWidthM = laneWidthM * 2 + 2.5;
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x3a3c3e, roughness: 0.92 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(roadWidthM, roadLengthM), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(laneWidthM / 2, 0, (roadAheadM - roadBehindM) / 2);
  road.receiveShadow = true;
  group.add(road);

  const genDevice = device === 'drum' ? generateDrum : generateCone;
  const placed = [];
  let idx = 0;

  // ---- 1. advance warning signs, upstream of the taper start (z=0), positive z ----
  const advanceGapM = Math.max(9, Lm * 0.6);
  const advanceMessages = [
    'ROAD WORK AHEAD',
    useFlagger ? 'BE PREPARED TO STOP' : 'LANE CLOSED AHEAD',
  ];
  const signZs = [];
  advanceMessages.forEach((text, i) => {
    const z = advanceGapM * (advanceMessages.length - i);
    const sign = generateSign({ text, seed: seed + idx++ });
    sign.position.set(laneWidthM + 1.0, 0, z);
    group.add(sign);
    placed.push({ kind: 'sign', role: 'advance-warning', text, x: laneWidthM + 1.0, z });
    signZs.push(z);
  });

  // ---- 2. flagger or arrow board, just upstream of the first taper device ----
  const controlZ = Math.min(...signZs) * 0.4 + taperSpacingM * 1.5;
  if (useFlagger) {
    const flagger = generateFlaggerPaddle({ face: 'slow', seed: seed + idx++ });
    flagger.position.set(laneWidthM * 0.4, 0, controlZ);
    group.add(flagger);
    placed.push({ kind: 'flaggerPaddle', role: 'taper-control', x: laneWidthM * 0.4, z: controlZ });
  }
  if (useArrowBoard) {
    const arrow = generateArrowBoard({ pattern: 'arrowRight', seed: seed + idx++ });
    arrow.position.set(laneWidthM + 1.6, 0, controlZ);
    group.add(arrow);
    placed.push({ kind: 'arrowBoard', role: 'taper-control', x: laneWidthM + 1.6, z: controlZ });
  }

  // ---- 3. the taper itself: devices diagonally shift from the lane line (x~0) to the full ----
  //          shoulder offset (x~laneWidthM) over the taper length L, spaced ~S ft apart.
  const taperCount = Math.max(3, Math.round(Lm / taperSpacingM) + 1);
  const taperDevices = [];
  for (let i = 0; i < taperCount; i++) {
    const t = i / (taperCount - 1); // 0 at taper start, 1 at taper end
    const z = -t * Lm;
    const x = t * laneWidthM;
    const dev = genDevice({ seed: seed + idx++ });
    dev.position.set(x, 0, z);
    group.add(dev);
    taperDevices.push({ x, z, t });
    placed.push({ kind: device, role: 'taper', x, z, t });
  }

  // ---- 4. tangent/buffer run: devices continue straight at the full shoulder offset, spaced ----
  //          wider apart (2x), for the buffer length before the actual work area.
  const tangentCount = Math.max(1, Math.round(tangentLengthM / tangentSpacingM));
  for (let i = 1; i <= tangentCount; i++) {
    const z = -Lm - i * tangentSpacingM;
    const dev = genDevice({ seed: seed + idx++ });
    dev.position.set(laneWidthM, 0, z);
    group.add(dev);
    placed.push({ kind: device, role: 'tangent', x: laneWidthM, z });
  }

  // ---- 5. work area: barrier/fence-enclosed, with equipment inside the enclosure, beyond the ----
  //          buffer space (never inside it -- that buffer is exactly what protects workers from an
  //          errant vehicle that fails to complete the taper).
  const workStartZ = -Lm - tangentLengthM;
  const workEndZ = workStartZ - workAreaLengthM;
  const enclosureX = laneWidthM + 1.2; // enclosure sits just beyond the closed-lane line
  if (barrier === 'jerseyBarrier') {
    const segLen = 3.05;
    const segCount = Math.max(1, Math.round(workAreaLengthM / segLen));
    for (let i = 0; i < segCount; i++) {
      const seg = generateJerseyBarrier({ seed: seed + idx++ });
      seg.position.set(enclosureX - segLen / 2, 0, workStartZ - i * segLen);
      seg.rotation.y = Math.PI / 2;
      group.add(seg);
      placed.push({ kind: 'jerseyBarrier', role: 'work-area-enclosure', x: enclosureX, z: workStartZ - i * segLen });
    }
  } else {
    const panelWidth = 3.66;
    const segCount = Math.max(1, Math.round(workAreaLengthM / panelWidth));
    for (let i = 0; i < segCount; i++) {
      const panel = generateFencePanel({ seed: seed + idx++ });
      panel.position.set(enclosureX, 0, workStartZ - panelWidth / 2 - i * panelWidth);
      panel.rotation.y = Math.PI / 2;
      group.add(panel);
      placed.push({ kind: 'fencePanel', role: 'work-area-enclosure', x: enclosureX, z: workStartZ - panelWidth / 2 - i * panelWidth });
    }
  }

  // equipment inside the enclosed work area (between the closed lane and the enclosure line)
  const equipX = laneWidthM + 0.5;
  const equipment = [
    { build: () => generateGeotextileRoll({ seed: seed + idx++ }), z: workStartZ - workAreaLengthM * 0.2 },
    { build: () => generateGradeStakeCluster({ seed: seed + idx++ }), z: workStartZ - workAreaLengthM * 0.5 },
    { build: () => generatePortableRestroom({ seed: seed + idx++ }), z: workStartZ - workAreaLengthM * 0.8 },
  ];
  for (const e of equipment) {
    const obj = e.build();
    obj.position.set(equipX, 0, e.z);
    group.add(obj);
    placed.push({ kind: obj.userData.prop.kind, role: 'work-area-equipment', x: equipX, z: e.z });
  }

  group.userData.workZone = {
    speedMph, laneWidthFt, device, taperLengthFt: Lft, taperSpacingM, tangentSpacingM,
    taperCount, tangentCount, workStartZ, workEndZ, useFlagger, useArrowBoard, placed,
  };
  return group;
}
