// Flagger paddle sign: a handheld double-faced paddle (real flagger paddles show an octagonal
// red STOP face on one side and a rectangular orange SLOW face on the other, mounted back-to-back
// on the same pole so flipping it changes the message) mounted on a short hand pole, held by a
// simple rigged/posed figure. Distinct geometry: an ExtrudeGeometry octagon (unique shape in this
// repo) paired back-to-back with a rectangle, plus a minimal blocked-figure body -- the pole-hold
// rig and figure pairing that the README calls out as road-work-specific, not duplicated Signs geometry.
import * as THREE from 'three';

function octagonShape(r) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + i * (Math.PI / 4);
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  return new THREE.Shape(pts);
}

export function generateFlaggerPaddle(opts = {}) {
  const {
    face = 'stop', // which face points toward the viewer/traffic: 'stop' | 'slow'
    panelSize = 0.45, // 18in flagger paddle (smaller than a full 30in STOP sign)
    poleHeight = 0.55,
    withFigure = true,
    seed = 501,
  } = opts;
  const group = new THREE.Group();
  group.name = 'flaggerPaddle';

  const red = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.4, side: THREE.DoubleSide });
  const orange = new THREE.MeshStandardMaterial({ color: 0xee6a1f, roughness: 0.4, side: THREE.DoubleSide });
  const white = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5, side: THREE.DoubleSide });
  const steel = new THREE.MeshStandardMaterial({ color: 0x6b6f73, roughness: 0.55, metalness: 0.4 });
  const vest = new THREE.MeshStandardMaterial({ color: 0xccff33, roughness: 0.6 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xc89a72, roughness: 0.7 });
  const darkClothing = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.8 });

  const panel = new THREE.Group();
  panel.name = 'paddleHead';
  const panelY = poleHeight + panelSize * 0.55;

  // STOP face: octagon
  const stopGeo = new THREE.ExtrudeGeometry(octagonShape(panelSize / 2), { depth: 0.02, bevelEnabled: false });
  const stopMesh = new THREE.Mesh(stopGeo, red);
  stopMesh.position.z = 0.011;
  panel.add(stopMesh);
  // STOP legend stripe (white bar across the middle, suggesting text without real typography)
  const stopStripe = new THREE.Mesh(new THREE.BoxGeometry(panelSize * 0.6, panelSize * 0.14, 0.022), white);
  stopStripe.position.z = 0.021;
  panel.add(stopStripe);

  // SLOW face: rectangle, back-to-back with STOP
  const slowGeo = new THREE.BoxGeometry(panelSize * 0.96, panelSize * 0.96, 0.02);
  const slowMesh = new THREE.Mesh(slowGeo, orange);
  slowMesh.position.z = -0.011;
  panel.add(slowMesh);
  const slowStripe = new THREE.Mesh(new THREE.BoxGeometry(panelSize * 0.72, panelSize * 0.16, 0.022), darkClothing);
  slowStripe.position.z = -0.021;
  panel.add(slowStripe);

  panel.position.y = panelY;
  // rotate so the requested face points toward +Z
  panel.rotation.y = face === 'slow' ? Math.PI : 0;
  group.add(panel);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, poleHeight, 10), steel);
  pole.position.y = poleHeight / 2;
  pole.castShadow = true;
  group.add(pole);

  if (withFigure) {
    const figure = new THREE.Group();
    figure.name = 'flaggerFigure';
    const legH = 0.42, torsoH = 0.42, headR = 0.09;
    const legGeo = new THREE.CylinderGeometry(0.045, 0.04, legH, 8);
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, darkClothing);
      leg.position.set(side * 0.06, legH / 2, -0.2);
      figure.add(leg);
    }
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, torsoH * 0.7, 4, 8), vest);
    torso.position.set(0, legH + torsoH / 2, -0.2);
    figure.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 12, 10), skin);
    head.position.set(0, legH + torsoH + headR * 0.9, -0.2);
    figure.add(head);
    // raised arm holding the pole/paddle out in front
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.34, 8), vest);
    arm.position.set(0.02, legH + torsoH * 0.78, -0.05);
    arm.rotation.x = -Math.PI / 2.6;
    figure.add(arm);
    group.add(figure);
    group.add(pole); // re-add after figure for render order clarity (pole already added above, no-op otherwise)
    pole.position.set(0.02, poleHeight / 2, -0.02);
  }

  group.userData.prop = { kind: 'flaggerPaddle', face, panelSize, poleHeight, withFigure, seed };
  return group;
}
