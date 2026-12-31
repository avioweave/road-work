// Matrix message board trailer: towable chassis + wheels + tow hitch + solar panel + an actual
// reconfigurable-looking LED matrix built from an InstancedMesh grid of small emissive cubes.
import * as THREE from 'three';
import { makeRng, hashString } from './rng.js';

// 5-row dot-matrix glyphs (1 = lit) for a tiny legible subset -- enough to prove the board
// is a real pixel grid, not a texture stand-in. Columns separated by a blank spacer column.
const GLYPHS = {
  ' ': ['00000', '00000', '00000', '00000', '00000'],
  R: ['11110', '10001', '11110', '10100', '10010'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  A: ['01110', '10001', '11111', '10001', '10001'],
  D: ['11110', '10001', '10001', '10001', '11110'],
  W: ['10001', '10001', '10101', '10101', '01010'],
  K: ['10010', '10100', '11000', '10100', '10010'],
  H: ['10001', '10001', '11111', '10001', '10001'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  '>': ['10000', '01000', '00100', '01000', '10000'],
};

function textToCols(text) {
  const cols = [];
  for (const ch of text.toUpperCase()) {
    const g = GLYPHS[ch] || GLYPHS[' '];
    for (let c = 0; c < 5; c++) cols.push(g.map((row) => row[c] === '1'));
    cols.push([false, false, false, false, false]); // 1-col letter spacing
  }
  return cols;
}

export function generateTrailer(opts = {}) {
  const {
    message = 'ROAD WORK>',
    boardCols = 42,
    boardRows = 5,
    seed = 5,
  } = opts;
  const rng = makeRng((seed >>> 0 || 1) ^ hashString(message));
  const group = new THREE.Group();
  group.name = 'matrixTrailer';

  const steel = new THREE.MeshStandardMaterial({ color: 0xd9a51c, roughness: 0.55, metalness: 0.2 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.7 });
  const tire = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.95 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x18335c, roughness: 0.3, metalness: 0.2 });

  // chassis
  const chassisW = 1.6, chassisL = 2.6, chassisH = 0.18, deckY = 0.75;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(chassisW, chassisH, chassisL), steel);
  chassis.position.y = deckY;
  chassis.castShadow = true; chassis.receiveShadow = true;
  group.add(chassis);

  // axle + two wheels
  const wheelGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 20);
  for (const side of [-1, 1]) {
    const wheel = new THREE.Mesh(wheelGeo, tire);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * (chassisW / 2 + 0.06), deckY - chassisH / 2 - 0.15, 0.1);
    wheel.castShadow = true;
    group.add(wheel);
  }

  // tow hitch/tongue
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.1), steel);
  tongue.position.set(0, deckY - 0.02, -chassisL / 2 - 0.55);
  group.add(tongue);
  const hitchBall = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), dark);
  hitchBall.position.set(0, deckY - 0.08, -chassisL / 2 - 1.05);
  group.add(hitchBall);

  // support jack legs (front + rear stabilizers)
  for (const z of [-chassisL / 2 + 0.2, chassisL / 2 - 0.2]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), steel);
    leg.position.set(chassisW / 2 - 0.15, deckY - chassisH / 2 - 0.35, z);
    group.add(leg);
  }

  // message board enclosure, standing up off the deck
  const boardW = chassisW * 0.92, boardH = 1.1, boardD = 0.16;
  const boardY = deckY + chassisH / 2 + boardH / 2 + 0.05;
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, boardD), dark);
  cabinet.position.set(0, boardY, chassisL * 0.15);
  cabinet.castShadow = true;
  group.add(cabinet);

  // LED matrix: a real grid of instanced emissive cubes driven by textToCols(), not a flat texture
  const cols = textToCols(message);
  const cellPitch = boardW * 0.92 / boardCols;
  const rowPitch = (boardH * 0.6) / boardRows;
  const ledGeo = new THREE.BoxGeometry(cellPitch * 0.62, rowPitch * 0.62, 0.025);
  const litCount = cols.reduce((n, c) => n + c.filter(Boolean).length, 0) || 1;
  const lit = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffaa00, emissiveIntensity: 2.2, roughness: 0.4 });
  const unlit = new THREE.MeshStandardMaterial({ color: 0x241b08, roughness: 0.9 });
  const litInst = new THREE.InstancedMesh(ledGeo, lit, litCount);
  const unlitInst = new THREE.InstancedMesh(ledGeo, unlit, boardCols * boardRows - litCount);
  const m = new THREE.Matrix4();
  let li = 0, ui = 0;
  for (let c = 0; c < boardCols; c++) {
    const colBits = cols[c % cols.length];
    for (let r = 0; r < boardRows; r++) {
      const x = (c - boardCols / 2 + 0.5) * cellPitch;
      const y = boardY + boardH * 0.12 + (boardRows / 2 - r - 0.5) * rowPitch;
      m.makeTranslation(x, y, cabinet.position.z + boardD / 2 + 0.014);
      if (colBits[r]) litInst.setMatrixAt(li++, m); else unlitInst.setMatrixAt(ui++, m);
    }
  }
  litInst.instanceMatrix.needsUpdate = true; unlitInst.instanceMatrix.needsUpdate = true;
  group.add(litInst, unlitInst);

  // tilted solar panel on top, angled toward the sun -- a real distinguishing feature of this unit
  const panel = new THREE.Mesh(new THREE.BoxGeometry(boardW * 0.6, 0.02, 0.5), panelMat);
  panel.position.set(0, boardY + boardH / 2 + 0.26, chassisL * 0.15 - 0.2);
  panel.rotation.x = -Math.PI / 5;
  group.add(panel);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 8), steel);
  mast.position.set(0, boardY + boardH / 2 + 0.13, panel.position.z);
  group.add(mast);

  // strobe/arrow board indicator lights across the top edge
  const strobeGeo = new THREE.SphereGeometry(0.035, 10, 8);
  const strobeMat = new THREE.MeshStandardMaterial({ color: 0xff3b1f, emissive: 0xff2200, emissiveIntensity: 1.6 });
  for (let i = -3; i <= 3; i++) {
    const s = new THREE.Mesh(strobeGeo, strobeMat);
    s.position.set(i * (boardW / 8), boardY + boardH / 2 + 0.04, cabinet.position.z + boardD / 2 + 0.02 + rng() * 0.002);
    group.add(s);
  }

  group.userData.prop = { kind: 'matrixTrailer', message, boardCols, boardRows, seed };
  return group;
}
