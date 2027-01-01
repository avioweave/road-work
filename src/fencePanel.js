// Temporary chain-link fence panel: a tube-steel rectangular frame with a real interwoven diamond
// chain-link lattice (built from instanced diagonal bars forming the mesh pattern, not a flat
// texture) plus concrete "Jersey-style" rubber/concrete feet that clamp the panel upright --
// standard temporary-construction-fence hardware. Distinct geometry from every other prop: the
// diamond-lattice InstancedMesh pattern and the separate free-standing foot blocks.
import * as THREE from 'three';

export function generateFencePanel(opts = {}) {
  const {
    width = 3.66, // common 12ft temporary fence panel
    height = 1.83, // 6ft
    meshRows = 14,
    meshCols = 26,
    seed = 601,
  } = opts;
  const group = new THREE.Group();
  group.name = 'fencePanel';

  const tube = new THREE.MeshStandardMaterial({ color: 0x8b8f92, roughness: 0.5, metalness: 0.5 });
  const wire = new THREE.MeshStandardMaterial({ color: 0xb5b8ba, roughness: 0.45, metalness: 0.4 });
  const footMat = new THREE.MeshStandardMaterial({ color: 0x4a4a4a, roughness: 0.95 });
  const footClampMat = new THREE.MeshStandardMaterial({ color: 0xcf9a1f, roughness: 0.6 });

  // tube-steel frame: top/bottom rails + two end posts
  const railGeo = new THREE.CylinderGeometry(0.02, 0.02, width, 10);
  for (const y of [0, height]) {
    const rail = new THREE.Mesh(railGeo, tube);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, y, 0);
    rail.castShadow = true;
    group.add(rail);
  }
  const postGeo = new THREE.CylinderGeometry(0.022, 0.022, height, 10);
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(postGeo, tube);
    post.position.set(side * width / 2, height / 2, 0);
    post.castShadow = true;
    group.add(post);
  }

  // diamond chain-link lattice: two families of parallel diagonal bars crossing at 90deg, the
  // real construction of a woven chain-link mesh, built as two InstancedMesh sets
  const diag = Math.hypot(width / meshCols, height / meshRows);
  const barGeo = new THREE.CylinderGeometry(0.0035, 0.0035, diag * 1.18, 5);
  const countPerFamily = (meshCols + 1) * (meshRows + 1);
  const familyA = new THREE.InstancedMesh(barGeo, wire, countPerFamily);
  const familyB = new THREE.InstancedMesh(barGeo, wire, countPerFamily);
  const m = new THREE.Matrix4();
  const angle = Math.atan2(height / meshRows, width / meshCols);
  let ai = 0, bi = 0;
  for (let r = 0; r <= meshRows; r++) {
    for (let c = 0; c <= meshCols; c++) {
      const x = -width / 2 + c * (width / meshCols);
      const y = r * (height / meshRows);
      if (x > width / 2 + 0.001 || y > height + 0.001) continue;
      const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, angle));
      m.compose(new THREE.Vector3(x, y, 0.01), qa, new THREE.Vector3(1, 1, 1));
      if (ai < countPerFamily) familyA.setMatrixAt(ai++, m);
      const qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -angle));
      m.compose(new THREE.Vector3(x, y, 0.01), qb, new THREE.Vector3(1, 1, 1));
      if (bi < countPerFamily) familyB.setMatrixAt(bi++, m);
    }
  }
  familyA.count = ai; familyB.count = bi;
  familyA.instanceMatrix.needsUpdate = true; familyB.instanceMatrix.needsUpdate = true;
  group.add(familyA, familyB);

  // free-standing concrete/rubber feet with a bright clamp bracket, one per post, sitting on the ground
  const footGeo = new THREE.BoxGeometry(0.4, 0.12, 0.5);
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(side * width / 2, 0.06, 0);
    foot.castShadow = true; foot.receiveShadow = true;
    group.add(foot);
    const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 10), footClampMat);
    clamp.position.set(side * width / 2, 0.13, 0);
    group.add(clamp);
  }

  group.userData.prop = { kind: 'fencePanel', width, height, meshRows, meshCols, seed };
  return group;
}
