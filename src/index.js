// AvioWeave Road Work: procedural work-zone traffic-control props for three.js.
export const VERSION = '0.2.0';

export { generateCone, coneVariants, CONE_HEIGHTS } from './cone.js';
export { generateJerseyBarrier } from './jerseyBarrier.js';
export { generateDrum } from './drum.js';
export { generateSign } from './sign.js';
export { generateTrailer } from './trailer.js';
export { generateGeotextileRoll, geotextileLengthVariants, GEOTEXTILE_LENGTHS } from './geotextileRoll.js';
export { generateGradeStake, generateGradeStakeCluster } from './gradeStake.js';
export { generatePortableRestroom } from './portableRestroom.js';
export { generateArrowBoard, arrowBoardPatterns } from './arrowBoard.js';
export { generateFlaggerPaddle } from './flaggerPaddle.js';
export { generateFencePanel } from './fencePanel.js';
export { makeRng, hashString } from './rng.js';
export { CATALOG, PROP_KEYS, generateProp } from './catalog.js';
export { buildRoadStrip } from './scene.js';
export { buildWorkZoneTaper, taperLengthFt, deviceSpacingFt } from './workZone.js';
