// Flashing arrow board / WIP signal: a skid-mounted (not wheeled) amber-lamp arrow panel, the
// flashing "work in progress ahead" signal towed separately from the alphanumeric matrix message
// trailer. Distinct geometry from the matrixTrailer: round lamp elements (SphereGeometry) arranged
// into an arrow/bar/caution pattern instead of a square pixel grid, and a low A-frame skid chassis
// instead of a wheeled trailer -- these units are commonly towed on a simple skid or truck-mounted.
import * as THREE from 'three';

// Lamp layouts on a 13x5 grid (1 = lit amber lamp), matching common real arrow-board patterns.
const PATTERNS = {
  arrowRight: [
    '0000001000000', '0000000100000', '1111111111110', '0000000100000', '0000001000000',
  ],
  arrowLeft: [
    '0000100000000', '0001000000000', '0111111111111', '0001000000000', '0000100000000',
  ],
  bar: [
    '0000000000000', '0000000000000', '1111111111111', '0000000000000', '0000000000000',
  ],
  caution: [
    '0001010100010', '0010101010100', '0101010101010', '0010101010100', '0001010100010',
  ],
};

export function generateArrowBoard(opts = {}) {
  const {
    pattern = 'arrowRight', // 'arrowRight' | 'arrowLeft' | 'bar' | 'caution'
    boardW = 2.4,
    boardH = 0.9,
    skidHeight = 0.22,
    seed = 401,
  } = opts;
  const rows = PATTERNS[pattern] ?? PATTERNS.arrowRight;
  const group = new THREE.Group();
  group.name = 'arrowBoard';

  const steel = new THREE.MeshStandardMaterial({ color: 0xd9a51c, roughness: 0.55, metalness: 0.2 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.75 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x17335c, roughness: 0.3, metalness: 0.2 });
  const lit = new THREE.MeshStandardMaterial({ color: 0xffbf2e, emissive: 0xff9900, emissiveIntensity: 2.4, roughness: 0.4 });
  const unlit = new THREE.MeshStandardMaterial({ color: 0x2a2010, roughness: 0.9 });

  // low skid chassis: two steel runners instead of wheels, a genuinely different mount style
  const runnerGeo = new THREE.BoxGeometry(0.08, skidHeight * 0.5, boardW * 0.85);
  for (const side of [-1, 1]) {
    const runner = new THREE.Mesh(runnerGeo, steel);
    runner.position.set(side * (boardW * 0.32), skidHeight * 0.25, 0);
    runner.castShadow = true; runner.receiveShadow = true;
    group.add(runner);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(boardW * 0.66, skidHeight * 0.3, boardW * 0.5), steel);
  deck.position.y = skidHeight * 0.55;
  group.add(deck);

  // A-frame mast supporting the panel above the skid deck
  const mastGeo = new THREE.CylinderGeometry(0.03, 0.03, boardH * 0.5, 10);
  for (const side of [-1, 1]) {
    const mast = new THREE.Mesh(mastGeo, steel);
    mast.position.set(side * boardW * 0.12, skidHeight + boardH * 0.25, 0);
    mast.rotation.z = side * 0.12;
    group.add(mast);
  }

  const cabinetY = skidHeight + boardH * 0.5 + 0.05;
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, 0.14), dark);
  cabinet.position.y = cabinetY;
  cabinet.castShadow = true;
  group.add(cabinet);

  const cols = rows[0].length, rowCount = rows.length;
  const cellPitch = boardW * 0.9 / cols;
  const rowPitch = boardH * 0.8 / rowCount;
  const litCount = rows.reduce((n, r) => n + [...r].filter((c) => c === '1').length, 0) || 1;
  const totalCells = cols * rowCount;
  const ledGeo = new THREE.SphereGeometry(Math.min(cellPitch, rowPitch) * 0.38, 10, 8);
  const litInst = new THREE.InstancedMesh(ledGeo, lit, litCount);
  const unlitInst = new THREE.InstancedMesh(ledGeo, unlit, totalCells - litCount);
  const m = new THREE.Matrix4();
  let li = 0, ui = 0;
  for (let r = 0; r < rowCount; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c - cols / 2 + 0.5) * cellPitch;
      const y = cabinetY + (rowCount / 2 - r - 0.5) * rowPitch;
      m.makeTranslation(x, y, 0.08);
      if (rows[r][c] === '1') litInst.setMatrixAt(li++, m); else unlitInst.setMatrixAt(ui++, m);
    }
  }
  litInst.instanceMatrix.needsUpdate = true; unlitInst.instanceMatrix.needsUpdate = true;
  group.add(litInst, unlitInst);

  // small solar panel tilted on top of the cabinet
  const solar = new THREE.Mesh(new THREE.BoxGeometry(boardW * 0.45, 0.02, 0.35), panelMat);
  solar.position.set(0, cabinetY + boardH / 2 + 0.16, -0.12);
  solar.rotation.x = -Math.PI / 5;
  group.add(solar);

  group.userData.prop = { kind: 'arrowBoard', pattern, boardW, boardH, skidHeight, seed };
  return group;
}

export function arrowBoardPatterns() { return Object.keys(PATTERNS); }
