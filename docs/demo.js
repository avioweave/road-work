// AvioWeave Road Work demo. window.demo exposes a small API for headless tests/screenshots.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { CATALOG, PROP_KEYS, generateProp, buildRoadStrip, buildWorkZoneTaper } from './src/index.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
} catch (e) { $('scene').hidden = true; document.querySelector('.nogl').hidden = false; throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.info.autoReset = false;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
camera.position.set(8, 5, 10);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.6, 0);
controls.enableDamping = false;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const sun = new THREE.DirectionalLight(0xfff4e0, 2.6);
sun.position.set(6, 10, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0006;
scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight(0xbcd6ff, 0x5a5040, 0.9));
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x4a5a3c, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.001;
ground.receiveShadow = true;
scene.add(ground);

const content = new THREE.Group();
scene.add(content);

// ------------------------------------------------------------------ UI setup
for (const k of PROP_KEYS) { const o = document.createElement('option'); o.value = k; o.textContent = CATALOG[k].label; $('propSel').append(o); }
$('propSel').value = 'cone';

let state = { view: 'strip', prop: 'cone', seed: 7, coneSize: '28in', barrierColor: 'concrete', scuffed: false, message: 'ROAD WORK>', arrowPattern: 'arrowRight', paddleFace: 'stop', taperSpeed: 35, taperDevice: 'cone', taperBarrier: 'jerseyBarrier' };

function syncGroupVisibility() {
  $('grp-cone').hidden = !(state.view === 'single' && state.prop === 'cone');
  $('grp-jersey').hidden = !(state.view === 'single' && state.prop === 'jerseyBarrier');
  $('grp-trailer').hidden = !(state.view === 'single' && state.prop === 'matrixTrailer');
  $('grp-arrow').hidden = !(state.view === 'single' && state.prop === 'arrowBoard');
  $('grp-paddle').hidden = !(state.view === 'single' && state.prop === 'flaggerPaddle');
  $('grp-single').hidden = state.view !== 'single';
  $('grp-taper').hidden = state.view !== 'taper';
}

function rebuild() {
  while (content.children.length) content.remove(content.children[0]);
  let specInfo = {};
  if (state.view === 'strip') {
    const strip = buildRoadStrip({ seed: state.seed });
    content.add(strip);
    specInfo = { view: 'strip', props: strip.userData.placed.map((p) => p.key) };
    camera.position.set(17, 10, 24);
    controls.target.set(0, 0.6, 0);
  } else if (state.view === 'taper') {
    const taper = buildWorkZoneTaper({
      seed: state.seed, speedMph: state.taperSpeed, device: state.taperDevice, barrier: state.taperBarrier,
    });
    content.add(taper);
    const wz = taper.userData.workZone;
    specInfo = {
      view: 'taper', speedMph: wz.speedMph, taperLengthFt: Math.round(wz.taperLengthFt),
      useFlagger: wz.useFlagger, useArrowBoard: wz.useArrowBoard,
      deviceCounts: { taper: wz.taperCount, tangent: wz.tangentCount },
    };
    camera.position.set(14, 12, 20);
    controls.target.set(2, 0.6, -20);
  } else {
    const opts = { seed: state.seed };
    if (state.prop === 'cone') opts.size = state.coneSize;
    if (state.prop === 'jerseyBarrier') { opts.color = state.barrierColor; opts.scuffed = state.scuffed; }
    if (state.prop === 'matrixTrailer') opts.message = state.message;
    if (state.prop === 'arrowBoard') opts.pattern = state.arrowPattern;
    if (state.prop === 'flaggerPaddle') opts.face = state.paddleFace;
    const prop = generateProp(state.prop, opts);
    content.add(prop);
    const box = new THREE.Box3().setFromObject(prop);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const dist = Math.max(size.length() * 1.2, 1.5);
    camera.position.set(center.x + dist * 0.7, center.y + dist * 0.5, center.z + dist * 0.7);
    controls.target.copy(center);
    specInfo = { view: 'single', prop: state.prop, kind: prop.userData.prop };
  }
  controls.update();
  $('specOut').textContent = JSON.stringify(specInfo, null, 1);
  syncGroupVisibility();
}

$('viewSel').addEventListener('change', () => { state.view = $('viewSel').value; rebuild(); });
$('propSel').addEventListener('change', () => { state.prop = $('propSel').value; rebuild(); });
$('seed').addEventListener('input', () => { state.seed = Number($('seed').value) || 0; rebuild(); });
$('coneSize').addEventListener('change', () => { state.coneSize = $('coneSize').value; rebuild(); });
$('barrierColor').addEventListener('change', () => { state.barrierColor = $('barrierColor').value; rebuild(); });
$('scuffed').addEventListener('change', () => { state.scuffed = $('scuffed').checked; rebuild(); });
$('message').addEventListener('input', () => { state.message = $('message').value || ' '; rebuild(); });
$('arrowPattern').addEventListener('change', () => { state.arrowPattern = $('arrowPattern').value; rebuild(); });
$('paddleFace').addEventListener('change', () => { state.paddleFace = $('paddleFace').value; rebuild(); });
$('taperSpeed').addEventListener('input', () => { state.taperSpeed = Number($('taperSpeed').value) || 35; rebuild(); });
$('taperDevice').addEventListener('change', () => { state.taperDevice = $('taperDevice').value; rebuild(); });
$('taperBarrier').addEventListener('change', () => { state.taperBarrier = $('taperBarrier').value; rebuild(); });
$('randomize').addEventListener('click', () => { state.seed = Math.floor(Math.random() * 10000); $('seed').value = state.seed; rebuild(); });

rebuild();

// ------------------------------------------------------------------ render loop
let paused = false;
function resize() {
  const w = canvas.clientWidth || 800, h = canvas.clientHeight || 500;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

function frame() {
  if (!paused) {
    controls.update();
    renderer.info.reset();
    renderer.render(scene, camera);
    $('stats').textContent = `${renderer.info.render.calls} draw calls / ${renderer.info.render.triangles} tris`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ------------------------------------------------------------------ test/screenshot API
window.demo = {
  renderer, scene, camera, controls, state,
  types: PROP_KEYS,
  pause() { paused = true; },
  resume() { paused = false; },
  render() { renderer.info.reset(); renderer.render(scene, camera); },
  set(patch) { Object.assign(state, patch); if (patch.coneSize !== undefined) $('coneSize').value = patch.coneSize; rebuild(); },
  look(pos, target) { camera.position.set(...pos); controls.target.set(...target); controls.update(); },
  info() { return { info: { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles } }; },
  gpu() { const gl = renderer.getContext(); const dbg = gl.getExtension('WEBGL_debug_renderer_info'); return dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); },
};
