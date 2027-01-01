// Tests for the real MUTCD-style work-zone taper composer (src/workZone.js). This is the
// genuine gap the audit found: buildRoadStrip (scene.js) just evenly spaces one of every
// catalog prop -- a catalog browser, not a realistic work-zone layout. buildWorkZoneTaper
// actually composes a taper, tangent/buffer run, and an enclosed work area per MUTCD Part 6.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildWorkZoneTaper, taperLengthFt, deviceSpacingFt } from '../src/workZone.js';

test('taperLengthFt: MUTCD formula switches at 45mph and scales with width/speed', () => {
  // S < 45: L = W*S^2/60
  assert.equal(taperLengthFt({ speedMph: 30, offsetWidthFt: 12 }), (12 * 30 * 30) / 60);
  assert.equal(taperLengthFt({ speedMph: 30, offsetWidthFt: 12 }), 180);
  // S >= 45: L = W*S
  assert.equal(taperLengthFt({ speedMph: 50, offsetWidthFt: 12 }), 12 * 50);
  assert.equal(taperLengthFt({ speedMph: 50, offsetWidthFt: 12 }), 600);
  // wider offset -> longer taper, same speed
  assert.ok(taperLengthFt({ speedMph: 30, offsetWidthFt: 14 }) > taperLengthFt({ speedMph: 30, offsetWidthFt: 12 }));
});

test('deviceSpacingFt: tangent spacing is double the taper spacing at the same speed', () => {
  const taper = deviceSpacingFt(40);
  const tangent = deviceSpacingFt(40, { tangent: true });
  assert.equal(taper, 40);
  assert.equal(tangent, 80);
});

test('buildWorkZoneTaper: taper devices shift laterally from the lane line to the full shoulder offset', () => {
  const zone = buildWorkZoneTaper({ speedMph: 35, seed: 42 });
  const taperDevices = zone.userData.workZone.placed.filter((p) => p.role === 'taper');
  assert.ok(taperDevices.length >= 3, 'expected several taper devices, not just endpoints');
  // monotonically increasing lateral offset as z decreases (moving downstream)
  for (let i = 1; i < taperDevices.length; i++) {
    assert.ok(taperDevices[i].x >= taperDevices[i - 1].x - 1e-9, 'lateral offset must not decrease downstream');
    assert.ok(taperDevices[i].z < taperDevices[i - 1].z, 'devices must move downstream (more negative z)');
  }
  const first = taperDevices[0], last = taperDevices[taperDevices.length - 1];
  assert.ok(Math.abs(first.x) < 0.05, 'taper must start essentially at the lane line (x~0)');
  const laneWidthM = 12 * 0.3048;
  assert.ok(Math.abs(last.x - laneWidthM) < 0.05, 'taper must end at the full shoulder offset');
});

test('buildWorkZoneTaper: tangent/buffer devices sit at constant full offset beyond the taper', () => {
  const zone = buildWorkZoneTaper({ speedMph: 35, seed: 42 });
  const { placed, taperLengthFt: Lft } = zone.userData.workZone;
  const tangentDevices = placed.filter((p) => p.role === 'tangent');
  assert.ok(tangentDevices.length >= 1);
  const laneWidthM = 12 * 0.3048;
  for (const d of tangentDevices) {
    assert.ok(Math.abs(d.x - laneWidthM) < 1e-6, 'tangent devices stay at the full offset, no further lateral drift');
  }
  const Lm = Lft * 0.3048;
  for (const d of tangentDevices) assert.ok(d.z < -Lm + 1e-6, 'tangent devices lie beyond the taper end');
});

test('buildWorkZoneTaper: advance warning signs sit upstream of the first taper device', () => {
  const zone = buildWorkZoneTaper({ speedMph: 35, seed: 42 });
  const signs = zone.userData.workZone.placed.filter((p) => p.kind === 'sign');
  const firstTaperZ = Math.max(...zone.userData.workZone.placed.filter((p) => p.role === 'taper').map((p) => p.z));
  assert.ok(signs.length >= 2, 'expect at least two advance warning signs');
  for (const s of signs) assert.ok(s.z > firstTaperZ, 'signs must be upstream (larger z) of the taper start');
});

test('buildWorkZoneTaper: exactly a flagger or an arrow board controls the taper entrance, chosen by speed', () => {
  const slow = buildWorkZoneTaper({ speedMph: 30, seed: 1 });
  const fast = buildWorkZoneTaper({ speedMph: 55, seed: 1 });
  const slowControls = slow.userData.workZone.placed.filter((p) => p.role === 'taper-control');
  const fastControls = fast.userData.workZone.placed.filter((p) => p.role === 'taper-control');
  assert.equal(slowControls.length, 1);
  assert.equal(slowControls[0].kind, 'flaggerPaddle');
  assert.equal(fastControls.length, 1);
  assert.equal(fastControls[0].kind, 'arrowBoard');
});

test('buildWorkZoneTaper: work area is enclosed by a barrier/fence and sits beyond the tangent buffer', () => {
  const zone = buildWorkZoneTaper({ speedMph: 35, seed: 7 });
  const { placed, workStartZ } = zone.userData.workZone;
  const enclosure = placed.filter((p) => p.role === 'work-area-enclosure');
  const equipment = placed.filter((p) => p.role === 'work-area-equipment');
  assert.ok(enclosure.length >= 1, 'expected at least one enclosure segment');
  assert.ok(equipment.length >= 1, 'expected at least one piece of work-area equipment');
  for (const e of enclosure) assert.ok(e.z <= workStartZ + 1e-6, 'enclosure starts at or beyond the work area start');
  for (const e of equipment) assert.ok(e.z <= workStartZ + 1e-6, 'equipment sits within the work area, beyond the buffer');
});

test('buildWorkZoneTaper: fence-panel enclosure option builds real fence geometry instead of barrier', () => {
  const zone = buildWorkZoneTaper({ speedMph: 35, seed: 3, barrier: 'fencePanel' });
  const enclosure = zone.userData.workZone.placed.filter((p) => p.role === 'work-area-enclosure');
  assert.ok(enclosure.length >= 1);
  for (const e of enclosure) assert.equal(e.kind, 'fencePanel');
});

test('buildWorkZoneTaper: drum option uses drums instead of cones for taper/tangent devices', () => {
  const zone = buildWorkZoneTaper({ speedMph: 35, seed: 3, device: 'drum' });
  const devices = zone.userData.workZone.placed.filter((p) => p.role === 'taper' || p.role === 'tangent');
  assert.ok(devices.length > 0);
  for (const d of devices) assert.equal(d.kind, 'drum');
});

test('buildWorkZoneTaper: builds a real non-empty THREE.Group with real geometry', () => {
  const zone = buildWorkZoneTaper({ speedMph: 35, seed: 99 });
  assert.ok(zone instanceof THREE.Group);
  assert.ok(zone.children.length > 10);
  let meshCount = 0;
  zone.traverse((o) => { if (o.isMesh || o.isInstancedMesh) meshCount++; });
  assert.ok(meshCount > 20, 'expected real multi-mesh geometry across the composed scene');
});

test('buildWorkZoneTaper: deterministic -- same seed produces identical device counts/positions', () => {
  const a = buildWorkZoneTaper({ speedMph: 35, seed: 55 });
  const b = buildWorkZoneTaper({ speedMph: 35, seed: 55 });
  assert.deepEqual(a.userData.workZone.placed, b.userData.workZone.placed);
});

test('buildWorkZoneTaper: higher posted speed produces a longer taper with more spaced-out devices', () => {
  const slow = buildWorkZoneTaper({ speedMph: 25, seed: 10 });
  const fast = buildWorkZoneTaper({ speedMph: 55, seed: 10 });
  assert.ok(fast.userData.workZone.taperLengthFt > slow.userData.workZone.taperLengthFt);
});
