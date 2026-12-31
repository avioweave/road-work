// Catalog of the v1 props: one entry per prop so a demo/consumer can list and generate by key
// without importing every module directly. Scope note: the full wishlist (barricades, water
// barriers, construction fencing, flood lights, flagger figure, etc.) is tracked in README.md's
// "Catalog (planned)" section for a later version -- this is deliberately the v1 slice.
import { generateCone } from './cone.js';
import { generateJerseyBarrier } from './jerseyBarrier.js';
import { generateDrum } from './drum.js';
import { generateSign } from './sign.js';
import { generateTrailer } from './trailer.js';

export const CATALOG = {
  cone: { label: 'Traffic cone', generate: generateCone },
  jerseyBarrier: { label: 'Jersey barrier (concrete)', generate: generateJerseyBarrier },
  drum: { label: 'Traffic drum', generate: generateDrum },
  sign: { label: 'Portable road-work sign', generate: generateSign },
  matrixTrailer: { label: 'Matrix message board trailer', generate: generateTrailer },
};

export const PROP_KEYS = Object.keys(CATALOG);

export function generateProp(key, opts) {
  const entry = CATALOG[key];
  if (!entry) throw new Error(`Unknown road-work prop "${key}". Known: ${PROP_KEYS.join(', ')}`);
  return entry.generate(opts);
}
