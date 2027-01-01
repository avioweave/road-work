// Catalog of the props: one entry per prop so a demo/consumer can list and generate by key
// without importing every module directly. Scope note: the remaining wishlist (barricades, water
// barriers, flood lights, flagger figure variants, survey instruments, etc.) is tracked in
// README.md's "Catalog (planned)" section for a later version.
import { generateCone } from './cone.js';
import { generateJerseyBarrier } from './jerseyBarrier.js';
import { generateDrum } from './drum.js';
import { generateSign } from './sign.js';
import { generateTrailer } from './trailer.js';
import { generateGeotextileRoll } from './geotextileRoll.js';
import { generateGradeStake } from './gradeStake.js';
import { generatePortableRestroom } from './portableRestroom.js';
import { generateArrowBoard } from './arrowBoard.js';
import { generateFlaggerPaddle } from './flaggerPaddle.js';
import { generateFencePanel } from './fencePanel.js';

export const CATALOG = {
  cone: { label: 'Traffic cone', generate: generateCone },
  jerseyBarrier: { label: 'Jersey barrier (concrete)', generate: generateJerseyBarrier },
  drum: { label: 'Traffic drum', generate: generateDrum },
  sign: { label: 'Portable road-work sign', generate: generateSign },
  matrixTrailer: { label: 'Matrix message board trailer', generate: generateTrailer },
  geotextileRoll: { label: 'Geotextile fabric roll', generate: generateGeotextileRoll },
  gradeStake: { label: 'Grade stake', generate: generateGradeStake },
  portableRestroom: { label: 'Portable restroom', generate: generatePortableRestroom },
  arrowBoard: { label: 'Flashing arrow board (WIP signal)', generate: generateArrowBoard },
  flaggerPaddle: { label: 'Flagger paddle sign (STOP/SLOW)', generate: generateFlaggerPaddle },
  fencePanel: { label: 'Temporary chain-link fence panel', generate: generateFencePanel },
};

export const PROP_KEYS = Object.keys(CATALOG);

export function generateProp(key, opts) {
  const entry = CATALOG[key];
  if (!entry) throw new Error(`Unknown road-work prop "${key}". Known: ${PROP_KEYS.join(', ')}`);
  return entry.generate(opts);
}
