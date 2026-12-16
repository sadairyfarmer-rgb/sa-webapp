import * as THREE from 'three';
import { KarachiTextureSet, createKarachiTextures } from './proceduralTextures';

export interface KarachiWorldHandles {
  root: THREE.Group;
  clickables: Array<{ object: THREE.Object3D; stepIndex: number }>;
  truckGroup: THREE.Group;
  truckChassisBody: THREE.Group;
  truckFrontSteerPivots: THREE.Group[];
  truckWheels: THREE.Mesh[];
  truckRawCargo: THREE.Group;
  truckFeedBagRows: THREE.Group[];
  conveyorBags: THREE.Mesh[];
  millFlywheel: THREE.Group;
  labCheckGroup: THREE.Group;
  labStatusMat: THREE.MeshStandardMaterial;
  buffaloes: Array<{
    group: THREE.Group;
    head: THREE.Group;
    tail: THREE.Mesh;
    phase: number;
  }>;
  nightLights: THREE.PointLight[];
  nightLampMat: THREE.MeshStandardMaterial;
  millWindowMat: THREE.MeshStandardMaterial;
  truckLampMat: THREE.MeshStandardMaterial;
  truckBeamGroup: THREE.Group;
  roadMat: THREE.MeshStandardMaterial;
  yardMat: THREE.MeshStandardMaterial;
  rainSystem: THREE.LineSegments;
  dustSystem: THREE.Points;
  starField: THREE.Points;
  moonMesh: THREE.Mesh;
  swayTrees: THREE.Group[];
  dispose: () => void;
}

/**
 * Sculpted 40kg woven PP bori geometry:
 *  w = bag width across emerald green gussets (X)
 *  h = thickness (Y)
 *  d = length from top stitched hem (-Z) to bottom stitched hem (+Z)
 * BoxGeometry material groups:
 *  0:+X, 1:-X -> green side gussets
 *  2:+Y, 3:-Y -> front & back bori print
 *  4:+Z, 5:-Z -> top & bottom stitched hems
 */
function makeSculptedBoriGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, 10, 4, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = x / (w * 0.5);
    const nz = z / (d * 0.5);

    // Center pillow fullness, tapered slightly toward sides
    const belly = Math.max(0, 1 - nx * nx * 0.55) * Math.max(0, 1 - nz * nz * 0.65);
    // Pinch tightly at top/bottom stitched seams
    const endPinch = 1 - 0.72 * Math.pow(Math.abs(nz), 3.2);
    // Subtle corner ear flare matching real PP stitched sack silhouette
    const earFlare = 1 + 0.13 * Math.pow(Math.abs(nz), 3.6);
    // Slight subtle diagonal PP fold wave
    const crease = Math.sin(nx * 5.2 + nz * 4.1) * 0.008 * (1 - Math.abs(nz) * 0.5);

    const newX = x * earFlare;
    const newY = y * endPinch * (0.88 + 0.34 * belly) + crease * Math.sign(y || 1);
    pos.setXYZ(i, newX, newY, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeBurlapSackGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, 6, 3, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = x / (w * 0.5);
    const nz = z / (d * 0.5);
    const bulge = 1 + 0.14 * (1 - nx * nx) * (1 - nz * nz);
    const pinchY = 1 - 0.38 * Math.pow(Math.abs(nz), 2.4);
    pos.setXYZ(i, x * bulge, y * pinchY, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function addContactShadow(
  parent: THREE.Object3D,
  tex: THREE.Texture,
  rx: number,
  rz: number,
  y = 0.032,
  opacity = 0.45,
  x = 0,
  z = 0
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(rx, rz);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function setShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function buildGodown(
  tex: KarachiTextureSet,
  mats: {
    masonry: THREE.MeshStandardMaterial;
    plasterTrim: THREE.MeshStandardMaterial;
    corrugatedRoof: THREE.MeshStandardMaterial;
    darkSteel: THREE.MeshStandardMaterial;
    concrete: THREE.MeshStandardMaterial;
    burlap: THREE.MeshStandardMaterial;
    tarpBlue: THREE.MeshStandardMaterial;
    woodPallet: THREE.MeshStandardMaterial;
  }
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(-14, 0, -3);

  addContactShadow(g, tex.contactShadowMap, 12.2, 10.2, 0.042, 0.48, 0, 0.2);

  // 1. Concrete plinth & loading apron
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.36, 7.6), mats.concrete);
  plinth.position.set(0, 0.18, 0);
  g.add(plinth);

  // Front loading steps
  const stepApron = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 0.9), mats.concrete);
  stepApron.position.set(0, 0.09, 4.15);
  g.add(stepApron);

  // 2. Main masonry hall
  const body = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.8, 6.8), mats.masonry);
  body.position.set(0, 2.26, 0);
  g.add(body);

  // 3. Green lower dado band (Pakistani warehouse style)
  const dadoMat = new THREE.MeshStandardMaterial({
    color: 0x164e31,
    roughness: 0.78,
    metalness: 0.05,
  });
  const dado = new THREE.Mesh(new THREE.BoxGeometry(8.66, 0.92, 6.86), dadoMat);
  dado.position.set(0, 0.82, 0);
  g.add(dado);

  // Structural wall pilasters
  for (const px of [-4.25, -2.15, 2.15, 4.25]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.85, 0.22), mats.plasterTrim);
    pilaster.position.set(px, 2.28, 3.42);
    g.add(pilaster);
  }

  // 4. Pitched corrugated GI gable roof
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-4.75, 0);
  roofShape.lineTo(0, 1.58);
  roofShape.lineTo(4.75, 0);
  roofShape.lineTo(4.35, -0.14);
  roofShape.lineTo(0, 1.32);
  roofShape.lineTo(-4.35, -0.14);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 7.5,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
  });
  roofGeo.translate(0, 0, -3.75);
  const roof = new THREE.Mesh(roofGeo, mats.corrugatedRoof);
  roof.position.set(0, 4.14, 0);
  g.add(roof);

  // Steel roof purlin beams sticking slightly under gable eaves
  for (const [rx, ry] of [
    [-3.1, 4.65],
    [-1.6, 5.12],
    [0, 5.58],
    [1.6, 5.12],
    [3.1, 4.65],
  ]) {
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 7.65), mats.darkSteel);
    purlin.position.set(rx, ry, 0);
    g.add(purlin);
  }

  // Gable infill masonry + louver vent
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-4.25, 0);
  gableShape.lineTo(0, 1.32);
  gableShape.lineTo(4.25, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 6.76, bevelEnabled: false });
  gableGeo.translate(0, 0, -3.38);
  const gable = new THREE.Mesh(gableGeo, mats.plasterTrim);
  gable.position.set(0, 4.12, 0);
  g.add(gable);

  const gableVent = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.14), mats.darkSteel);
  gableVent.position.set(0, 4.72, 3.4);
  g.add(gableVent);

  // Front rain gutter & vertical downspout
  const gutter = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 7.5), mats.darkSteel);
  gutter.position.set(4.65, 4.02, 0);
  g.add(gutter);
  const downspout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.9, 8), mats.darkSteel);
  downspout.position.set(4.48, 2.08, 3.35);
  g.add(downspout);

  // 5. Heavy sliding corrugated steel shutter door + yellow/black bollards
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.95, 0.25), mats.darkSteel);
  doorFrame.position.set(0, 1.84, 3.38);
  g.add(doorFrame);

  const shutter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.75, 0.14), mats.corrugatedRoof);
  shutter.position.set(0, 1.74, 3.46);
  g.add(shutter);

  const bollardMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 });
  for (const bx of [-2.0, 2.0]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.85, 10), bollardMat);
    bollard.position.set(bx, 0.43, 4.2);
    g.add(bollard);
  }

  // 6. Steel awning canopy over loading door with diagonal tie rods
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.1, 1.65), mats.corrugatedRoof);
  canopy.position.set(0, 3.35, 4.18);
  canopy.rotation.x = 0.18;
  g.add(canopy);
  for (const rx of [-1.85, 1.85]) {
    const rodCurve = new THREE.LineCurve3(
      new THREE.Vector3(rx, 3.92, 3.42),
      new THREE.Vector3(rx, 3.23, 4.78)
    );
    const rod = new THREE.Mesh(
      new THREE.TubeGeometry(rodCurve, 2, 0.024, 6, false),
      mats.darkSteel
    );
    g.add(rod);
  }

  // 7. Stacked burlap raw grain sacks on wooden pallet (tucked cleanly against godown apron)
  addContactShadow(g, tex.contactShadowMap, 3.0, 2.0, 0.045, 0.4, 3.2, 3.85);
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 1.45), mats.woodPallet);
  pallet.position.set(3.2, 0.44, 3.85);
  g.add(pallet);

  const sackGeo = makeBurlapSackGeometry(0.95, 0.34, 0.62);
  for (let layer = 0; layer < 3; layer++) {
    for (let col = 0; col < 2; col++) {
      for (let row = 0; row < 2; row++) {
        const sack = new THREE.Mesh(sackGeo, mats.burlap);
        sack.position.set(
          2.65 + col * 1.05 + (layer % 2) * 0.08,
          0.69 + layer * 0.31,
          3.5 + row * 0.66
        );
        sack.rotation.y = (layer % 2) * 0.08;
        g.add(sack);
      }
    }
  }

  // Blue tarpaulin folded beside sacks
  const tarp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.1), mats.tarpBlue);
  tarp.position.set(-3.05, 0.45, 4.05);
  tarp.rotation.y = 0.22;
  g.add(tarp);

  setShadows(g, true, true);
  return g;
}

function buildLab(
  tex: KarachiTextureSet,
  mats: {
    concrete: THREE.MeshStandardMaterial;
    darkSteel: THREE.MeshStandardMaterial;
  }
): { group: THREE.Group; statusMat: THREE.MeshStandardMaterial; checkGroup: THREE.Group } {
  const g = new THREE.Group();
  g.position.set(-4.5, 0, -9.5);

  addContactShadow(g, tex.contactShadowMap, 7.6, 6.4, 0.042, 0.46, 0, 0);

  const labWallMat = new THREE.MeshStandardMaterial({
    color: 0xeae5db,
    roughness: 0.72,
    metalness: 0.02,
    bumpMap: tex.concreteBumpMap,
    bumpScale: 0.015,
  });
  const labBlueMat = new THREE.MeshStandardMaterial({
    color: 0x164e87,
    roughness: 0.42,
    metalness: 0.22,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.36,
    clearcoat: 0.85,
  });
  const tankBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e23,
    roughness: 0.45,
    metalness: 0.05,
  });

  // 1. Tiled plinth + front steps
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.32, 4.6), mats.concrete);
  plinth.position.y = 0.16;
  g.add(plinth);
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.55), mats.concrete);
  step.position.set(-1.15, 0.08, 2.55);
  g.add(step);

  // 2. Main Lab block (composed around front window recess so interior lab is visible)
  const backMass = new THREE.Mesh(new THREE.BoxGeometry(5.0, 3.0, 3.15), labWallMat);
  backMass.position.set(0, 1.82, -0.42);
  g.add(backMass);

  // Left & right front cheeks + top/bottom spandrels framing recessed window
  const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.0, 0.85), labWallMat);
  frontLeftWall.position.set(-1.35, 1.82, 1.58);
  g.add(frontLeftWall);

  const frontRightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.0, 0.85), labWallMat);
  frontRightPillar.position.set(2.18, 1.82, 1.58);
  g.add(frontRightPillar);

  const sillWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.0, 0.85), labWallMat);
  sillWall.position.set(0.85, 0.82, 1.58);
  g.add(sillWall);

  const lintelWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.88, 0.85), labWallMat);
  lintelWall.position.set(0.85, 2.88, 1.58);
  g.add(lintelWall);

  // Interior Lab Bench, Scale, Screen & Sample Jars visible through glass
  const interiorFloor = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.05, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  interiorFloor.position.set(0.85, 1.33, 1.5);
  g.add(interiorFloor);

  const labBench = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.12, 0.55),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  labBench.position.set(0.85, 1.48, 1.46);
  g.add(labBench);

  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.32, 0.06),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
    })
  );
  monitor.position.set(0.55, 1.72, 1.42);
  g.add(monitor);

  const scaleBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.14, 0.25),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.6 })
  );
  scaleBody.position.set(1.18, 1.61, 1.52);
  g.add(scaleBody);

  // 3. Blue corporate parapet roof overhang
  const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(5.38, 0.36, 4.38), labBlueMat);
  roofParapet.position.y = 3.48;
  g.add(roofParapet);

  // 4. Signboard fascia
  const signMat = new THREE.MeshStandardMaterial({
    map: tex.labSignMap,
    color: 0xffffff,
    roughness: 0.35,
  });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.74, 0.12), signMat);
  sign.position.set(0, 2.95, 2.06);
  g.add(sign);

  // 5. Aluminium-framed tinted lab door + glass window
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.15, 0.1), mats.darkSteel);
  doorFrame.position.set(-1.15, 1.38, 2.02);
  g.add(doorFrame);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.55, 0.06), glassMat);
  doorGlass.position.set(-1.15, 1.52, 2.05);
  g.add(doorGlass);

  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.1, 0.04), glassMat);
  winGlass.position.set(0.85, 1.88, 1.98);
  g.add(winGlass);

  // Aluminium mullions
  for (const mx of [-0.08, 0.85, 1.78]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.14, 0.08), mats.darkSteel);
    mullion.position.set(mx, 1.88, 2.0);
    g.add(mullion);
  }

  // 6. Authentic Karachi rooftop black plastic water tank + PVC supply pipe
  const tankStand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 1.1), mats.concrete);
  tankStand.position.set(-1.35, 3.88, -0.8);
  g.add(tankStand);

  const waterTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 1.25, 18),
    tankBlackMat
  );
  waterTank.position.set(-1.35, 4.68, -0.8);
  g.add(waterTank);

  const tankLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.3, 0.12, 14),
    tankBlackMat
  );
  tankLid.position.set(-1.35, 5.35, -0.8);
  g.add(tankLid);

  const downPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 8), mats.concrete);
  downPipe.position.set(-2.55, 1.9, -0.8);
  g.add(downPipe);

  // 7. Split AC outdoor compressor unit mounted on side wall + copper piping
  const acBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.58, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.5, metalness: 0.2 })
  );
  acBody.position.set(2.65, 2.18, 0.5);
  g.add(acBody);

  const acFanGrille = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.04, 16),
    mats.darkSteel
  );
  acFanGrille.rotation.z = Math.PI / 2;
  acFanGrille.position.set(2.82, 2.18, 0.6);
  g.add(acFanGrille);

  // 8. Verification status beacon on roof with crisp checkmark texture
  const checkGroup = new THREE.Group();
  checkGroup.position.set(1.5, 4.18, 1.1);
  const statusMat = new THREE.MeshStandardMaterial({
    map: tex.labCheckMap,
    color: 0xffffff,
    emissive: 0x059669,
    emissiveMap: tex.labCheckMap,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const beaconDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 24), statusMat);
  beaconDisc.rotation.x = Math.PI / 2;
  checkGroup.add(beaconDisc);
  g.add(checkGroup);

  setShadows(g, true, true);
  return { group: g, statusMat, checkGroup };
}

function buildMillAndSilos(
  tex: KarachiTextureSet,
  mats: {
    masonry: THREE.MeshStandardMaterial;
    corrugatedRoof: THREE.MeshStandardMaterial;
    darkSteel: THREE.MeshStandardMaterial;
    concrete: THREE.MeshStandardMaterial;
  }
): { group: THREE.Group; flywheel: THREE.Group; windowMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  g.position.set(4.0, 0, -7.5);

  addContactShadow(g, tex.contactShadowMap, 13.8, 9.5, 0.042, 0.5, 2.0, 0);

  const greenCladMat = new THREE.MeshStandardMaterial({
    color: 0x115332,
    roughness: 0.48,
    metalness: 0.25,
  });
  const galvanizedSteelMat = new THREE.MeshStandardMaterial({
    map: tex.corrugatedMap,
    bumpMap: tex.corrugatedBumpMap,
    bumpScale: 0.045,
    color: 0xffffff,
    roughness: 0.4,
    metalness: 0.7,
  });
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0xffc766,
    emissiveIntensity: 0,
    roughness: 0.22,
    metalness: 0.4,
  });

  // 1. Heavy concrete foundation pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.38, 7.2), mats.concrete);
  pad.position.set(2.0, 0.19, 0);
  g.add(pad);

  // 2. Multi-story mill tower + vertical steel corner columns
  const tower = new THREE.Mesh(new THREE.BoxGeometry(5.8, 7.6, 5.4), mats.masonry);
  tower.position.set(0, 4.18, 0);
  g.add(tower);

  for (const cx of [-2.9, 2.9]) {
    for (const cz of [-2.7, 2.7]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 7.8, 0.24), mats.darkSteel);
      col.position.set(cx, 4.2, cz);
      g.add(col);
    }
  }

  // Upper penthouse / elevator headhouse
  const headhouse = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 3.2), greenCladMat);
  headhouse.position.set(0, 8.95, 0);
  g.add(headhouse);

  // Roof deck cap
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.32, 5.8), greenCladMat);
  roofCap.position.set(0, 8.1, 0);
  g.add(roofCap);

  // 3. Real SA Dairies Logo Mill Banner
  const bannerMat = new THREE.MeshStandardMaterial({
    map: tex.millBannerMap,
    color: 0xffffff,
    roughness: 0.36,
  });
  const banner = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.05, 0.14), bannerMat);
  banner.position.set(0, 6.72, 2.75);
  g.add(banner);

  // 4. Industrial louvered windows (2 rows x 3)
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.1), windowMat);
      win.position.set(col * 1.55, 3.45 + row * 1.65, 2.72);
      g.add(win);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.08, 0.18), mats.darkSteel);
      sill.position.set(col * 1.55, 3.07 + row * 1.65, 2.74);
      g.add(sill);
    }
  }

  // Rolling bay door
  const millDoor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 0.15), mats.darkSteel);
  millDoor.position.set(0, 1.58, 2.72);
  g.add(millDoor);

  // 5. Cyclone dust collector & tall galvanized exhaust chimney
  const cycloneCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 1.4, 18),
    galvanizedSteelMat
  );
  cycloneCyl.position.set(-1.9, 9.2, -1.2);
  g.add(cycloneCyl);

  const cycloneCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.1, 18),
    galvanizedSteelMat
  );
  cycloneCone.rotation.x = Math.PI;
  cycloneCone.position.set(-1.9, 7.95, -1.2);
  g.add(cycloneCone);

  const stack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 3.8, 16),
    galvanizedSteelMat
  );
  stack.position.set(-1.9, 10.6, -1.2);
  g.add(stack);

  // 6. Twin corrugated galvanized grain silos with conical roofs, bolt rings & safety ladder
  const siloPositions: Array<[number, number]> = [
    [5.1, 1.3],
    [5.1, -1.6],
  ];
  siloPositions.forEach(([sx, sz]) => {
    const siloCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.42, 6.2, 24),
      galvanizedSteelMat
    );
    siloCyl.position.set(sx, 3.48, sz);
    g.add(siloCyl);

    const siloCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 1.55, 24),
      galvanizedSteelMat
    );
    siloCone.position.set(sx, 7.35, sz);
    g.add(siloCone);

    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.045, 8, 28),
        mats.darkSteel
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(sx, 1.6 + r * 2.0, sz);
      g.add(ring);
    }

    // Auger chute connecting silo top into mill headhouse
    const chuteCurve = new THREE.LineCurve3(
      new THREE.Vector3(sx, 7.8, sz),
      new THREE.Vector3(1.5, 8.7, sz * 0.4)
    );
    const chuteGeo = new THREE.TubeGeometry(chuteCurve, 4, 0.16, 10, false);
    const chute = new THREE.Mesh(chuteGeo, mats.darkSteel);
    g.add(chute);

    // Steel caged ladder on front/outer face of silo
    for (const side of [-0.18, 0.18]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 6.2, 0.05), mats.darkSteel);
      rail.position.set(sx + side, 3.55, sz + 1.52);
      g.add(rail);
    }
    for (let rungY = 0.9; rungY < 6.4; rungY += 0.48) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.04), mats.darkSteel);
      rung.position.set(sx, rungY, sz + 1.52);
      g.add(rung);
    }
  });

  // Overhead catwalk bridge between silos and mill roof with handrail
  const catwalk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.9), mats.darkSteel);
  catwalk.position.set(3.4, 8.05, 0);
  g.add(catwalk);
  for (const rz of [-0.42, 0.42]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.05, 0.05), mats.darkSteel);
    rail.position.set(3.4, 8.75, rz);
    g.add(rail);
  }

  // 7. Hammer-mill exterior rotary fan / flywheel assembly
  const flywheelHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 1.3, 20),
    greenCladMat
  );
  flywheelHousing.rotation.z = Math.PI / 2;
  flywheelHousing.position.set(-3.55, 1.42, 0.8);
  g.add(flywheelHousing);

  const flywheel = new THREE.Group();
  flywheel.position.set(-4.24, 1.42, 0.8);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.6 })
  );
  hub.rotation.z = Math.PI / 2;
  flywheel.add(hub);

  for (let b = 0; b < 4; b++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 0.14), mats.darkSteel);
    spoke.rotation.x = (b / 4) * Math.PI;
    flywheel.add(spoke);
  }
  g.add(flywheel);

  setShadows(g, true, true);
  return { group: g, flywheel, windowMat };
}

function buildBaggingLine(
  tex: KarachiTextureSet,
  mats: {
    darkSteel: THREE.MeshStandardMaterial;
    concrete: THREE.MeshStandardMaterial;
    corrugatedRoof: THREE.MeshStandardMaterial;
    woodPallet: THREE.MeshStandardMaterial;
    feedBagMats: THREE.MeshStandardMaterial[];
  }
): { group: THREE.Group; conveyorBags: THREE.Mesh[] } {
  const g = new THREE.Group();
  g.position.set(6.4, 0, -3.5);

  addContactShadow(g, tex.contactShadowMap, 5.2, 7.6, 0.042, 0.44, 0, 3.1);

  // 1. Covered dispatch verandah roof supported by steel posts + cross trusses
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 6.0), mats.corrugatedRoof);
  shedRoof.position.set(0, 3.35, 2.7);
  shedRoof.rotation.x = 0.08;
  g.add(shedRoof);

  const postOffsets: Array<[number, number]> = [
    [-1.95, 5.6],
    [1.95, 5.6],
    [-1.95, 0.2],
    [1.95, 0.2],
  ];
  postOffsets.forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.3, 10), mats.darkSteel);
    post.position.set(px, 1.65, pz);
    g.add(post);
  });

  // Overhead filling hopper & orange/green bag-stitching sewing machine head
  const hopperCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 1.1, 4),
    mats.darkSteel
  );
  hopperCone.rotation.y = Math.PI / 4;
  hopperCone.rotation.x = Math.PI;
  hopperCone.position.set(0, 2.75, 0.55);
  g.add(hopperCone);

  const stitcherHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.45, 0.55),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.38, metalness: 0.25 })
  );
  stitcherHead.position.set(0, 1.95, 1.35);
  g.add(stitcherHead);

  // 2. Inclined steel conveyor frame, side guide rails & dark rubber belt
  const beltGroup = new THREE.Group();
  beltGroup.position.set(0, 0.9, 2.4);
  beltGroup.rotation.x = 0.16;

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 5.4), mats.darkSteel);
  beltGroup.add(frame);

  for (const sx of [-0.52, 0.52]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 5.35), mats.darkSteel);
    rail.position.set(sx, 0.15, 0);
    beltGroup.add(rail);
  }

  const rubberBelt = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.06, 5.35),
    new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.86 })
  );
  rubberBelt.position.y = 0.11;
  beltGroup.add(rubberBelt);
  g.add(beltGroup);

  for (const lz of [0.8, 4.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.12), mats.darkSteel);
    leg.position.set(0, 0.45, lz);
    g.add(leg);
  }

  // 3. Sculpted 40kg SA Bori bags traveling down conveyor (w=0.52 across gussets, h=0.22, d=0.78 length)
  const bagGeo = makeSculptedBoriGeometry(0.52, 0.22, 0.78);
  const conveyorBags: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const bag = new THREE.Mesh(bagGeo, mats.feedBagMats);
    g.add(bag);
    conveyorBags.push(bag);
  }

  // 4. Stacked dispatch pallet at end of conveyor (clear north of truck drive lane)
  addContactShadow(g, tex.contactShadowMap, 2.8, 2.1, 0.044, 0.42, 0, 5.85);
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 1.65), mats.woodPallet);
  pallet.position.set(0, 0.08, 5.85);
  g.add(pallet);

  for (let layer = 0; layer < 4; layer++) {
    for (let col = -0.62; col <= 0.62; col += 0.62) {
      for (let row = -0.4; row <= 0.4; row += 0.8) {
        const stacked = new THREE.Mesh(bagGeo, mats.feedBagMats);
        stacked.position.set(col, 0.27 + layer * 0.21, 5.85 + row);
        stacked.rotation.y = layer % 2 === 0 ? 0.04 : Math.PI / 2;
        g.add(stacked);
      }
    }
  }

  // 5. Two upright standing 40kg SA Boris in clear view beside the conveyor for Step 4
  const uprightGeo = makeSculptedBoriGeometry(0.62, 0.24, 0.9);
  for (const [ux, uz, rotY, tiltX] of [
    [1.65, 4.55, 0.45, Math.PI / 2 - 0.16],
    [2.32, 4.2, 0.35, Math.PI / 2 - 0.12],
  ]) {
    const upright = new THREE.Mesh(uprightGeo, mats.feedBagMats);
    upright.position.set(ux, 0.45, uz);
    upright.rotation.order = 'YXZ';
    upright.rotation.y = rotY;
    upright.rotation.x = tiltX;
    g.add(upright);
  }

  setShadows(g, true, true);
  return { group: g, conveyorBags };
}

function buildPakistaniTruck(
  tex: KarachiTextureSet,
  mats: {
    darkSteel: THREE.MeshStandardMaterial;
    burlap: THREE.MeshStandardMaterial;
    feedBagMats: THREE.MeshStandardMaterial[];
  }
): {
  group: THREE.Group;
  chassisBody: THREE.Group;
  frontSteerPivots: THREE.Group[];
  wheels: THREE.Mesh[];
  rawCargo: THREE.Group;
  feedBagRows: THREE.Group[];
  lampMat: THREE.MeshStandardMaterial;
  beamGroup: THREE.Group;
} {
  const truck = new THREE.Group();
  const chassisBody = new THREE.Group();
  truck.add(chassisBody);

  const cabGreenMat = new THREE.MeshStandardMaterial({
    color: 0x15653c,
    roughness: 0.34,
    metalness: 0.34,
  });
  const cabAccentRed = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.38,
    metalness: 0.22,
  });
  const cabGold = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.3,
    metalness: 0.55,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.08,
    metalness: 0.45,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.88,
    metalness: 0.05,
  });
  const truckArtMat = new THREE.MeshStandardMaterial({
    map: tex.truckArtMap,
    color: 0xffffff,
    roughness: 0.55,
    metalness: 0.08,
  });

  addContactShadow(truck, tex.contactShadowMap, 7.2, 3.2, 0.025, 0.52);

  // 1. Steel chassis frame rails (+X is forward)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 1.55), mats.darkSteel);
  chassis.position.set(0, 0.62, 0);
  chassisBody.add(chassis);

  const fuelTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.95, 14),
    mats.darkSteel
  );
  fuelTank.rotation.z = Math.PI / 2;
  fuelTank.position.set(0.3, 0.58, 0.9);
  chassisBody.add(fuelTank);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 10), chromeMat);
  exhaust.position.set(1.05, 1.85, -0.95);
  chassisBody.add(exhaust);

  // 2. Sculpted Pakistani Bedford J6 Cab & Curved Bonnet
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.65, 1.96), cabGreenMat);
  cab.position.set(1.85, 1.56, 0);
  chassisBody.add(cab);

  // Extruded curved nose/bonnet profile
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(0, 0);
  hoodShape.lineTo(1.02, 0);
  hoodShape.lineTo(1.02, 0.72);
  hoodShape.quadraticCurveTo(0.95, 1.0, 0.55, 1.04);
  hoodShape.lineTo(0, 1.06);
  hoodShape.closePath();
  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 1.52,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  hoodGeo.translate(2.26, 0.74, -0.76);
  const hood = new THREE.Mesh(hoodGeo, cabGreenMat);
  chassisBody.add(hood);

  // Sculpted front fenders / wheel arches
  const fenderShape = new THREE.Shape();
  fenderShape.moveTo(-0.55, 0);
  fenderShape.quadraticCurveTo(0, 0.55, 0.55, 0);
  fenderShape.lineTo(0.45, -0.08);
  fenderShape.quadraticCurveTo(0, 0.4, -0.45, -0.08);
  fenderShape.closePath();
  const fenderGeo = new THREE.ExtrudeGeometry(fenderShape, { depth: 0.34, bevelEnabled: false });
  for (const fz of [-0.98, 0.64]) {
    const fender = new THREE.Mesh(fenderGeo, cabAccentRed);
    fender.position.set(2.15, 0.85, fz);
    chassisBody.add(fender);
  }

  // Chrome slatted radiator grille + dual round headlights
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.12), chromeMat);
  grille.position.set(3.31, 1.18, 0);
  chassisBody.add(grille);

  const truckLampMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const beamGroup = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(1.15, 5.2, 16, 1, true);
  beamGeo.rotateZ(Math.PI / 2);

  for (const hz of [-0.66, 0.66]) {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), chromeMat);
    bezel.rotation.z = Math.PI / 2;
    bezel.position.set(3.29, 1.0, hz);
    chassisBody.add(bezel);

    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.1, 14),
      truckLampMat
    );
    lamp.rotation.z = Math.PI / 2;
    lamp.position.set(3.3, 1.0, hz);
    chassisBody.add(lamp);

    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(5.9, 0.92, hz);
    beamGroup.add(beam);
  }
  beamGroup.visible = false;
  chassisBody.add(beamGroup);

  // Windshield + frame + dual side mirrors
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.72), glassMat);
  windshield.position.set(2.58, 1.95, 0);
  windshield.rotation.z = 0.12;
  chassisBody.add(windshield);

  for (const mz of [-1.14, 1.14]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.35), chromeMat);
    arm.position.set(2.45, 1.92, mz * 0.92);
    chassisBody.add(arm);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.14), chromeMat);
    mirror.position.set(2.48, 1.95, mz);
    chassisBody.add(mirror);
  }

  // Iconic multi-tier Pakistani Truck Art Roof Crown ("Taaj")
  const taajBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.46, 2.02), cabAccentRed);
  taajBase.position.set(1.9, 2.6, 0);
  chassisBody.add(taajBase);

  const taajCrown = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 1.92), cabGold);
  taajCrown.position.set(2.45, 2.96, 0);
  chassisBody.add(taajCrown);

  for (const fz of [-0.88, 0, 0.88]) {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 8), cabGold);
    spire.position.set(2.45, 3.34, fz);
    chassisBody.add(spire);
  }

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 2.12), chromeMat);
  bumper.position.set(3.32, 0.64, 0);
  chassisBody.add(bumper);

  // 3. Wooden slatted cargo bed ("Dala") with Truck Art texture
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 2.06), mats.darkSteel);
  bedFloor.position.set(-0.95, 0.84, 0);
  chassisBody.add(bedFloor);

  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.98, 0.12), truckArtMat);
  sideLeft.position.set(-0.95, 1.41, -0.97);
  chassisBody.add(sideLeft);

  const sideRight = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.98, 0.12), truckArtMat);
  sideRight.position.set(-0.95, 1.41, 0.97);
  chassisBody.add(sideRight);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.18, 2.04), truckArtMat);
  frontWall.position.set(0.92, 1.5, 0);
  chassisBody.add(frontWall);

  const tailgate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.98, 2.04), truckArtMat);
  tailgate.position.set(-2.82, 1.41, 0);
  chassisBody.add(tailgate);

  // 4. 6 Heavy Tires + Steel Wheel Hubs (front axle wrapped in steering kingpin pivots)
  const wheels: THREE.Mesh[] = [];
  const frontSteerPivots: THREE.Group[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.34, 22);
  const hubGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.37, 14);
  const wheelCoords: Array<[number, number, boolean]> = [
    [2.15, -0.94, true],
    [2.15, 0.94, true],
    [-0.75, -0.96, false],
    [-0.75, 0.96, false],
    [-1.95, -0.96, false],
    [-1.95, 0.96, false],
  ];
  wheelCoords.forEach(([wx, wz, isFront]) => {
    const tire = new THREE.Mesh(wheelGeo, rubberMat);
    tire.rotation.x = Math.PI / 2;
    const hub = new THREE.Mesh(hubGeo, cabGold);
    tire.add(hub);
    if (isFront) {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(wx, 0.48, wz);
      steerPivot.add(tire);
      truck.add(steerPivot);
      frontSteerPivots.push(steerPivot);
    } else {
      tire.position.set(wx, 0.48, wz);
      truck.add(tire);
    }
    wheels.push(tire);
  });

  // 5. Raw Material Grain Sacks Cargo (visible in Steps 1–2)
  const rawCargo = new THREE.Group();
  const sackGeo = makeBurlapSackGeometry(0.88, 0.32, 0.6);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      for (let layer = 0; layer < 2; layer++) {
        const s = new THREE.Mesh(sackGeo, mats.burlap);
        s.position.set(-2.1 + row * 1.1, 1.12 + layer * 0.32, -0.4 + col * 0.8);
        rawCargo.add(s);
      }
    }
  }
  chassisBody.add(rawCargo);

  // 6. Sculpted 40kg SA Dairy Feed Bori Cargo (loaded progressively in Step 4, full in Step 5)
  const feedBagRows: THREE.Group[] = [];
  const bagGeo = makeSculptedBoriGeometry(0.54, 0.22, 0.82);
  for (let r = 0; r < 3; r++) {
    const rowGroup = new THREE.Group();
    for (let col = 0; col < 3; col++) {
      for (let layer = 0; layer < 3; layer++) {
        const bag = new THREE.Mesh(bagGeo, mats.feedBagMats);
        bag.position.set(-2.15 + r * 1.15, 1.07 + layer * 0.22, -0.58 + col * 0.58);
        bag.rotation.y = Math.PI / 2;
        rowGroup.add(bag);
      }
    }
    chassisBody.add(rowGroup);
    feedBagRows.push(rowGroup);
  }

  setShadows(truck, true, true);
  return {
    group: truck,
    chassisBody,
    frontSteerPivots,
    wheels,
    rawCargo,
    feedBagRows,
    lampMat: truckLampMat,
    beamGroup,
  };
}

function buildBuffalo(
  coatColor: number,
  hornSpan: number,
  tex: KarachiTextureSet
): { group: THREE.Group; head: THREE.Group; tail: THREE.Mesh } {
  const g = new THREE.Group();

  const hideMat = new THREE.MeshStandardMaterial({
    color: coatColor,
    roughness: 0.72,
    metalness: 0.04,
  });
  const hornMat = new THREE.MeshStandardMaterial({
    color: 0x181615,
    roughness: 0.34,
    metalness: 0.14,
  });
  const muzzleMat = new THREE.MeshStandardMaterial({
    color: 0x262626,
    roughness: 0.35,
  });
  const udderMat = new THREE.MeshStandardMaterial({
    color: 0x9b7a6b,
    roughness: 0.7,
  });

  addContactShadow(g, tex.contactShadowMap, 1.65, 2.55, 0.022, 0.42);

  // Sculpted anatomical Lathe torso (pelvis -> tucked flank -> deep ribcage -> brisket)
  const torsoPts = [
    new THREE.Vector2(0.01, -0.78),
    new THREE.Vector2(0.38, -0.68),
    new THREE.Vector2(0.46, -0.38),
    new THREE.Vector2(0.51, 0.02),
    new THREE.Vector2(0.49, 0.42),
    new THREE.Vector2(0.36, 0.68),
    new THREE.Vector2(0.01, 0.76),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 16);
  torsoGeo.rotateX(Math.PI / 2);
  torsoGeo.scale(0.92, 1.08, 1.0);
  const torso = new THREE.Mesh(torsoGeo, hideMat);
  torso.position.set(0, 1.05, 0.02);
  g.add(torso);

  // Withers / shoulder hump
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), hideMat);
  hump.scale.set(0.88, 1.12, 1.05);
  hump.position.set(0, 1.24, -0.34);
  g.add(hump);

  // Udder beneath hindquarters
  const udder = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), udderMat);
  udder.scale.set(1.0, 0.85, 1.15);
  udder.position.set(0, 0.62, 0.36);
  g.add(udder);

  // 4 jointed anatomical legs (thigh/forearm -> cannon -> cloven hoof)
  const upperLegGeo = new THREE.CylinderGeometry(0.13, 0.095, 0.44, 10);
  const lowerLegGeo = new THREE.CylinderGeometry(0.08, 0.068, 0.42, 10);
  const hoofGeo = new THREE.CylinderGeometry(0.075, 0.09, 0.1, 10);
  const legCoords: Array<[number, number, number]> = [
    [-0.25, -0.46, 0.06],
    [0.25, -0.46, 0.06],
    [-0.24, 0.5, -0.1],
    [0.24, 0.5, -0.1],
  ];
  legCoords.forEach(([lx, lz, kneeTilt]) => {
    const legGrp = new THREE.Group();
    legGrp.position.set(lx, 0.72, lz);

    const upper = new THREE.Mesh(upperLegGeo, hideMat);
    upper.rotation.x = kneeTilt;
    legGrp.add(upper);

    const lower = new THREE.Mesh(lowerLegGeo, hideMat);
    lower.position.set(0, -0.38, -kneeTilt * 0.25);
    legGrp.add(lower);

    const hoof = new THREE.Mesh(hoofGeo, hornMat);
    hoof.position.set(0, -0.62, -kneeTilt * 0.25);
    legGrp.add(hoof);

    g.add(legGrp);
  });

  // Sculpted Head + Neck + Curled Nili-Ravi Horns
  const head = new THREE.Group();
  head.position.set(0, 1.18, -0.76);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.56, 12), hideMat);
  neck.rotation.x = 0.72;
  neck.position.set(0, -0.05, -0.16);
  head.add(neck);

  // Tapered head skull + broad wet muzzle
  const headPts = [
    new THREE.Vector2(0.01, -0.36),
    new THREE.Vector2(0.14, -0.32),
    new THREE.Vector2(0.16, -0.12),
    new THREE.Vector2(0.21, 0.08),
    new THREE.Vector2(0.22, 0.24),
    new THREE.Vector2(0.01, 0.3),
  ];
  const skullGeo = new THREE.LatheGeometry(headPts, 12);
  skullGeo.rotateX(Math.PI / 2 + 0.42);
  skullGeo.scale(0.95, 1.0, 1.0);
  const skull = new THREE.Mesh(skullGeo, hideMat);
  skull.position.set(0, -0.14, -0.5);
  head.add(skull);

  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 12), muzzleMat);
  snout.rotation.x = Math.PI / 2 + 0.42;
  snout.position.set(0, -0.29, -0.76);
  head.add(snout);

  // Tightly curled Nili-Ravi / Kundi horns + drooping ears
  for (const side of [-1, 1]) {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.14, 0.04, -0.34),
      new THREE.Vector3(side * 0.3 * hornSpan, 0.11, -0.24),
      new THREE.Vector3(side * 0.36 * hornSpan, 0.08, -0.04),
      new THREE.Vector3(side * 0.28 * hornSpan, 0.14, 0.08),
      new THREE.Vector3(side * 0.18 * hornSpan, 0.18, 0.02),
    ]);
    const horn = new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 14, 0.044, 8, false), hornMat);
    head.add(horn);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), hideMat);
    ear.scale.set(1.4, 0.35, 0.65);
    ear.position.set(side * 0.25, -0.06, -0.38);
    ear.rotation.z = side * -0.45;
    head.add(ear);
  }
  g.add(head);

  // Tail with tufted switch
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.018, 0.72, 8), hideMat);
  tail.position.set(0, 0.82, 0.8);
  tail.rotation.x = 0.22;
  const switchTuft = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 8), hornMat);
  switchTuft.rotation.x = Math.PI;
  switchTuft.position.y = -0.38;
  tail.add(switchTuft);
  g.add(tail);

  setShadows(g, true, true);
  return { group: g, head, tail };
}

function buildKarachiBarra(
  tex: KarachiTextureSet,
  mats: {
    masonry: THREE.MeshStandardMaterial;
    corrugatedRoof: THREE.MeshStandardMaterial;
    darkSteel: THREE.MeshStandardMaterial;
    concrete: THREE.MeshStandardMaterial;
    feedBagMats: THREE.MeshStandardMaterial[];
    woodPallet: THREE.MeshStandardMaterial;
  }
): {
  group: THREE.Group;
  buffaloes: Array<{ group: THREE.Group; head: THREE.Group; tail: THREE.Mesh; phase: number }>;
} {
  const g = new THREE.Group();
  g.position.set(36, 0, 14);

  const brickRedMat = new THREE.MeshStandardMaterial({
    color: 0xa14d36,
    bumpMap: tex.concreteBumpMap,
    bumpScale: 0.025,
    roughness: 0.88,
  });
  const fodderMat = new THREE.MeshStandardMaterial({
    map: tex.chaffFodderMap,
    color: 0xffffff,
    roughness: 0.92,
  });
  const bhusaMat = new THREE.MeshStandardMaterial({
    map: tex.bhusaStrawMap,
    color: 0xffffff,
    roughness: 0.95,
  });
  const steelCanMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    roughness: 0.22,
    metalness: 0.88,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.12,
    metalness: 0.2,
  });

  // 1. Compound packed earth floor pad + perimeter shadow
  addContactShadow(g, tex.contactShadowMap, 18.0, 13.5, 0.028, 0.36, 0, 0);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(15.5, 0.16, 11.5),
    new THREE.MeshStandardMaterial({
      map: tex.earthMap,
      color: 0xe6d3b3,
      roughness: 0.95,
    })
  );
  floor.position.y = 0.08;
  g.add(floor);

  // 2. Red-brick & plaster Char-Diwari perimeter walls with entrance opening (-X)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(15.5, 2.2, 0.32), brickRedMat);
  backWall.position.set(0, 1.1, -5.6);
  g.add(backWall);

  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.2, 11.5), brickRedMat);
  eastWall.position.set(7.6, 1.1, 0);
  g.add(eastWall);

  const southWall = new THREE.Mesh(new THREE.BoxGeometry(15.5, 1.45, 0.32), brickRedMat);
  southWall.position.set(0, 0.725, 5.6);
  g.add(southWall);

  const westWallNorth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.2, 4.4), brickRedMat);
  westWallNorth.position.set(-7.6, 1.1, -3.4);
  g.add(westWallNorth);

  const westWallSouth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.2, 1.65), brickRedMat);
  westWallSouth.position.set(-7.6, 1.1, 4.8);
  g.add(westWallSouth);

  for (const [gz, swingSign] of [
    [-1.2, -1],
    [4.0, 1],
  ] as const) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 2.6, 0.52), mats.masonry);
    pillar.position.set(-7.6, 1.3, gz);
    g.add(pillar);

    // Open wrought-iron Barra gate leaf folded inside courtyard
    const gateLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.75, 0.08), mats.darkSteel);
    gateLeaf.position.set(-6.6, 1.05, gz + swingSign * 0.25);
    gateLeaf.rotation.y = swingSign * 0.14;
    g.add(gateLeaf);
  }

  // 3. Open-sided Karachi Cattle Shed ("Chhappar") with exposed purlin rafters & mist pipe
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.1, 5.0), mats.corrugatedRoof);
  shedRoof.position.set(0.2, 3.6, -2.6);
  shedRoof.rotation.x = -0.1;
  g.add(shedRoof);

  for (const px of [-5.8, -1.8, 2.2, 6.2]) {
    const colFront = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.7, 10), mats.darkSteel);
    colFront.position.set(px, 1.85, -0.2);
    g.add(colFront);

    const colBack = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.3, 10), mats.darkSteel);
    colBack.position.set(px, 1.65, -4.8);
    g.add(colBack);

    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 4.9), mats.darkSteel);
    rafter.position.set(px, 3.5, -2.6);
    rafter.rotation.x = -0.1;
    g.add(rafter);
  }

  // Overhead PVC heat-relief misting pipe along front eaves
  const mistPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 12.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  mistPipe.rotation.z = Math.PI / 2;
  mistPipe.position.set(0.2, 3.25, -0.32);
  g.add(mistPipe);

  // 4. Raised Concrete Feeding Manger ("Khurli") filled with chopped green Chara & Wanda
  addContactShadow(g, tex.contactShadowMap, 12.2, 2.1, 0.165, 0.42, 0.2, -4.2);
  const mangerWalls = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.72, 1.25), mats.concrete);
  mangerWalls.position.set(0.2, 0.44, -4.2);
  g.add(mangerWalls);

  const fodderBed = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.22, 0.92), fodderMat);
  fodderBed.position.set(0.2, 0.82, -4.2);
  g.add(fodderBed);

  // Golden Wheat Bhusa (straw) heap in east shed corner
  const bhusaHeap = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.15, 14), bhusaMat);
  bhusaHeap.position.set(6.2, 0.72, -2.3);
  g.add(bhusaHeap);

  // 5. Water Trough ("Hauz") on south courtyard edge (clear of central truck unloading lane)
  addContactShadow(g, tex.contactShadowMap, 3.4, 1.8, 0.165, 0.38, -2.3, 4.25);
  const troughWall = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.65, 1.25), mats.concrete);
  troughWall.position.set(-2.3, 0.38, 4.25);
  g.add(troughWall);

  const waterSurface = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.96), waterMat);
  waterSurface.position.set(-2.3, 0.68, 4.25);
  g.add(waterSurface);

  // 6. Stainless Steel Milk Cans ("Dol") with neck & lid handles along south-west wall
  for (let c = 0; c < 4; c++) {
    const cx = -6.0 + c * 0.58;
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.24, 0.68, 16),
      steelCanMat
    );
    can.position.set(cx, 0.5, 4.65);
    g.add(can);
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.21, 0.14, 16),
      steelCanMat
    );
    neck.position.set(cx, 0.91, 4.65);
    g.add(neck);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 14), steelCanMat);
    lid.position.set(cx, 1.01, 4.65);
    g.add(lid);
  }

  // Traditional woven wooden Charpai cot near south-east wall
  const charpaiFrame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.95), mats.woodPallet);
  charpaiFrame.position.set(1.3, 0.52, 4.45);
  g.add(charpaiFrame);
  const charpaiWeave = new THREE.Mesh(
    new THREE.BoxGeometry(1.76, 0.04, 0.82),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 })
  );
  charpaiWeave.position.set(1.2, 0.55, 4.35);
  g.add(charpaiWeave);
  for (const [lx, lz] of [
    [0.32, 3.94],
    [2.08, 3.94],
    [0.32, 4.76],
    [2.08, 4.76],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.48, 8), mats.woodPallet);
    leg.position.set(lx, 0.3, lz);
    g.add(leg);
  }

  // Stacked Sculpted 40kg SA Dairy Feed Bori bags inside Barra feed corner
  addContactShadow(g, tex.contactShadowMap, 3.0, 2.3, 0.165, 0.4, 4.8, 3.4);
  const barraPallet = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 1.8), mats.woodPallet);
  barraPallet.position.set(4.8, 0.24, 3.4);
  g.add(barraPallet);

  const bagGeo = makeSculptedBoriGeometry(0.54, 0.22, 0.82);
  for (let layer = 0; layer < 3; layer++) {
    for (let col = 0; col < 2; col++) {
      for (let row = 0; row < 2; row++) {
        const bag = new THREE.Mesh(bagGeo, mats.feedBagMats);
        bag.position.set(4.3 + col * 0.96, 0.43 + layer * 0.22, 3.0 + row * 0.72);
        bag.rotation.y = Math.PI / 2;
        g.add(bag);
      }
    }
  }

  // Upright leaning SA 40kg Bori bags facing toward the Barra entrance / Step 5 camera
  const uprightGeo = makeSculptedBoriGeometry(0.58, 0.23, 0.86);
  for (const [ux, uz, rotY] of [
    [3.15, 3.7, -0.55],
    [2.55, 3.4, -0.45],
  ]) {
    const standing = new THREE.Mesh(uprightGeo, mats.feedBagMats);
    standing.position.set(ux, 0.58, uz);
    standing.rotation.order = 'YXZ';
    standing.rotation.y = rotY;
    standing.rotation.x = Math.PI / 2 - 0.16;
    g.add(standing);
  }

  // 7. Realistic Nili-Ravi / Kundi Buffaloes + Sahiwal Cow eating at the Khurli
  const cattleSpecs = [
    { x: -3.6, z: -2.4, color: 0x1b1918, horn: 1.0, phase: 0.0 },
    { x: -1.1, z: -2.35, color: 0x222021, horn: 1.1, phase: 1.3 },
    { x: 1.4, z: -2.45, color: 0x181717, horn: 0.95, phase: 2.5 },
    { x: 3.9, z: -2.35, color: 0x7c3e26, horn: 0.65, phase: 3.8 },
  ];

  const buffaloes = cattleSpecs.map((spec) => {
    const b = buildBuffalo(spec.color, spec.horn, tex);
    b.group.position.set(spec.x, 0.16, spec.z);
    g.add(b.group);
    return { ...b, phase: spec.phase };
  });

  setShadows(g, true, true);
  return { group: g, buffaloes };
}

function buildKarachiEnvironment(
  tex: KarachiTextureSet,
  mats: {
    masonry: THREE.MeshStandardMaterial;
    darkSteel: THREE.MeshStandardMaterial;
    concrete: THREE.MeshStandardMaterial;
  },
  nightLampMat: THREE.MeshStandardMaterial
): {
  group: THREE.Group;
  roadMat: THREE.MeshStandardMaterial;
  yardMat: THREE.MeshStandardMaterial;
  swayTrees: THREE.Group[];
} {
  const env = new THREE.Group();
  const swayTrees: THREE.Group[] = [];

  // 1. Expansive Karachi Semi-Arid Earth Terrain
  const groundMat = new THREE.MeshStandardMaterial({
    map: tex.earthMap,
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(280, 280, 32, 32), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;

  const gPos = ground.geometry.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const vx = gPos.getX(i);
    const vy = gPos.getY(i);
    const distFromCenter = Math.hypot(vx - 8, -vy - 2);
    if (distFromCenter > 42) {
      const hill =
        Math.sin(vx * 0.045) * Math.cos(vy * 0.045) * 1.8 +
        Math.max(0, (distFromCenter - 55) * 0.075);
      gPos.setZ(i, hill);
    }
  }
  ground.geometry.computeVertexNormals();
  env.add(ground);

  // 2. SA Dairies & Feeds Compacted Concrete / Gravel Compound Pad
  const yardMat = new THREE.MeshStandardMaterial({
    map: tex.yardConcreteMap,
    color: 0xffffff,
    bumpMap: tex.concreteBumpMap,
    bumpScale: 0.022,
    roughness: 0.9,
  });
  const compoundPad = new THREE.Mesh(new THREE.BoxGeometry(34.8, 0.06, 22), yardMat);
  compoundPad.position.set(-4.1, 0.03, -4.5);
  compoundPad.receiveShadow = true;
  env.add(compoundPad);

  // 3. Compound Perimeter Char-Diwari Wall + IN Gate (Weighbridge) + Dispatch OUT Gate
  const wallSouthLeft = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.85, 0.35), mats.masonry);
  wallSouthLeft.position.set(-18.25, 0.92, 6.4);
  env.add(wallSouthLeft);

  const wallSouthMid = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.85, 0.35), mats.masonry);
  wallSouthMid.position.set(-1.1, 0.92, 6.4);
  env.add(wallSouthMid);

  const wallWest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.85, 22), mats.masonry);
  wallWest.position.set(-21.3, 0.92, -4.5);
  env.add(wallWest);

  const wallEast = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.85, 22), mats.masonry);
  wallEast.position.set(13.0, 0.92, -4.5);
  env.add(wallEast);

  const wallNorth = new THREE.Mesh(new THREE.BoxGeometry(34.6, 1.85, 0.35), mats.masonry);
  wallNorth.position.set(-4.15, 0.92, -15.4);
  env.add(wallNorth);

  // Iconic Karachi IN Entrance Archway Gate (x = -11.5, z = 6.4, 6.6m wide) + Guard Cabin + Weighbridge
  const gateGroup = new THREE.Group();
  gateGroup.position.set(-11.5, 0, 6.4);
  addContactShadow(gateGroup, tex.contactShadowMap, 8.6, 2.2, 0.04, 0.42, 0, 0);

  for (const [gx, side] of [
    [-3.3, -1],
    [3.3, 1],
  ] as const) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.4, 0.75), mats.masonry);
    pillar.position.set(gx, 2.2, 0);
    gateGroup.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.95), mats.concrete);
    cap.position.set(gx, 4.48, 0);
    gateGroup.add(cap);

    // Swung-open green steel gate leaf
    const gateLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.85, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.48, metalness: 0.35 })
    );
    gateLeaf.position.set(gx - side * 0.2, 1.05, -1.35);
    gateLeaf.rotation.y = side * 0.08;
    gateGroup.add(gateLeaf);
  }
  const archBeam = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 1.25, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x0f5132, roughness: 0.45 })
  );
  archBeam.position.set(0, 4.4, 0);
  gateGroup.add(archBeam);

  const gateSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 1.12),
    new THREE.MeshStandardMaterial({ map: tex.gateSignMap, color: 0xffffff, roughness: 0.36 })
  );
  gateSign.position.set(0, 4.4, 0.34);
  gateGroup.add(gateSign);

  // Small Chowkidar / Weighbridge operator cabin beside IN gate
  const guardCabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.25, 1.65), mats.masonry);
  guardCabin.position.set(-4.6, 1.15, -1.25);
  gateGroup.add(guardCabin);
  const guardRoof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 2.0), mats.concrete);
  guardRoof.position.set(-4.6, 2.34, -1.25);
  gateGroup.add(guardRoof);

  // Steel Kanta Weighbridge inside IN Gate
  const kanta = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.08, 4.5), mats.darkSteel);
  kanta.position.set(0.2, 0.05, -2.0);
  gateGroup.add(kanta);
  env.add(gateGroup);

  // Dedicated Dispatch OUT Gate (x = +9.4, z = 6.4, 6.8m clear opening)
  const outGateGroup = new THREE.Group();
  outGateGroup.position.set(9.4, 0, 6.4);
  addContactShadow(outGateGroup, tex.contactShadowMap, 8.4, 2.2, 0.04, 0.36, 0, 0);
  const outBollardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
  for (const [ox, side] of [
    [-3.4, -1],
    [3.4, 1],
  ] as const) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.95, 0.68), mats.masonry);
    pillar.position.set(ox, 1.48, 0);
    outGateGroup.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.2, 0.88), mats.concrete);
    cap.position.set(ox, 3.05, 0);
    outGateGroup.add(cap);

    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 10), outBollardMat);
    bollard.position.set(ox - side * 0.5, 0.43, 0.55);
    outGateGroup.add(bollard);

    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.8, 2.15),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.48, metalness: 0.35 })
    );
    leaf.position.set(ox - side * 0.18, 1.02, -1.35);
    leaf.rotation.y = side * 0.08;
    outGateGroup.add(leaf);
  }
  env.add(outGateGroup);

  // 4. Weathered Karachi Asphalt Highway, Gate Aprons & Smooth Curved Link Road to Barra
  const roadMat = new THREE.MeshStandardMaterial({
    map: tex.asphaltMap,
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.04,
  });
  const lanePaintMat = new THREE.MeshStandardMaterial({
    color: 0xe5dec9,
    roughness: 0.78,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Main straight Bhains Colony Road 7 (x: -48 to +18 at z = 10.2)
  const mainHighway = new THREE.Mesh(new THREE.BoxGeometry(66, 0.06, 5.2), roadMat);
  mainHighway.position.set(-15, 0.025, 10.2);
  mainHighway.receiveShadow = true;
  env.add(mainHighway);

  for (let dx = -44; dx <= 14; dx += 4.2) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.02, 0.14), lanePaintMat);
    dash.position.set(dx, 0.056, 10.2);
    env.add(dash);
  }

  // Asphalt IN Gate & OUT Gate Drive Aprons bridging Road 7 (z=10.2) cleanly into compound
  const buildCurvedAsphaltStrip = (pts: THREE.Vector3[], halfWidth: number, withDashes = false) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const segs = 28;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    let accLen = 0;
    let prevPt = curve.getPoint(0);

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const p = curve.getPoint(u);
      const tan = curve.getTangent(u).normalize();
      const perpX = -tan.z;
      const perpZ = tan.x;
      if (i > 0) accLen += p.distanceTo(prevPt);
      prevPt = p;

      positions.push(p.x - perpX * halfWidth, 0.052, p.z - perpZ * halfWidth);
      positions.push(p.x + perpX * halfWidth, 0.052, p.z + perpZ * halfWidth);
      uvs.push(accLen * 0.18, 0);
      uvs.push(accLen * 0.18, 1);

      if (i < segs) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, roadMat);
    mesh.receiveShadow = true;
    env.add(mesh);

    if (withDashes) {
      for (let d = 0.06; d < 0.94; d += 0.11) {
        const p = curve.getPoint(d);
        const tan = curve.getTangent(d);
        const dash = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.015, 0.14), lanePaintMat);
        dash.position.set(p.x, 0.062, p.z);
        dash.rotation.y = Math.atan2(-tan.z, tan.x);
        env.add(dash);
      }
    }
  };

  // IN Gate paved turn-in from Road 7 into Weighbridge & Compound drive lane
  buildCurvedAsphaltStrip(
    [
      new THREE.Vector3(-18.5, 0, 10.2),
      new THREE.Vector3(-13.6, 0, 9.2),
      new THREE.Vector3(-11.5, 0, 6.4),
      new THREE.Vector3(-11.0, 0, 4.1),
      new THREE.Vector3(-6.5, 0, 4.1),
      new THREE.Vector3(2.0, 0, 4.55),
    ],
    2.2,
    false
  );

  // Dispatch OUT Gate paved turn-out onto Road 7
  buildCurvedAsphaltStrip(
    [
      new THREE.Vector3(2.0, 0, 4.55),
      new THREE.Vector3(7.4, 0, 4.7),
      new THREE.Vector3(9.4, 0, 6.4),
      new THREE.Vector3(11.8, 0, 9.5),
      new THREE.Vector3(17.5, 0, 10.35),
    ],
    2.2,
    false
  );

  // Continuous curved asphalt Link Road from Road 7 straight into Karachi Barra courtyard
  buildCurvedAsphaltStrip(
    [
      new THREE.Vector3(15.0, 0, 10.2),
      new THREE.Vector3(19.5, 0, 10.9),
      new THREE.Vector3(24.0, 0, 13.0),
      new THREE.Vector3(28.4, 0, 15.1),
      new THREE.Vector3(32.0, 0, 15.4),
    ],
    2.55,
    true
  );

  // Roadside Bhains Colony Road 7 Directional Highway Signboard
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), mats.darkSteel);
  signPost.position.set(17.5, 1.6, 6.8);
  env.add(signPost);

  const roadSignBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 1.0, 0.1),
    new THREE.MeshStandardMaterial({ map: tex.roadSignMap, color: 0xffffff, roughness: 0.4 })
  );
  roadSignBoard.position.set(17.5, 2.8, 6.8);
  roadSignBoard.rotation.y = -0.18;
  env.add(roadSignBoard);

  // Concrete Jersey barriers along outer right shoulder (well clear of Barra link road)
  for (let jb = 0; jb < 4; jb++) {
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.45), mats.concrete);
    barrier.position.set(17.6 + jb * 2.4, 0.36, 16.5 + jb * 0.88);
    barrier.rotation.y = -0.36;
    env.add(barrier);
  }

  // 5. Karachi Utility Poles + Streetlamp Brackets + Sagging Overhead Power Cables (5th pole safely on outer verge)
  const poleCoords: Array<[number, number]> = [
    [-28, 13.3],
    [-14, 13.3],
    [0, 13.3],
    [14, 13.3],
    [26.5, 19.2],
  ];
  const poleTops: THREE.Vector3[] = [];
  poleCoords.forEach(([px, pz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 6.8, 8), mats.concrete);
    pole.position.set(px, 3.4, pz);
    env.add(pole);

    const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.4), mats.darkSteel);
    crossbar.position.set(px, 6.45, pz);
    env.add(crossbar);

    // Streetlight arm extending over asphalt road (-Z)
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.25), mats.darkSteel);
    arm.position.set(px, 5.85, pz - 0.6);
    arm.rotation.x = 0.18;
    env.add(arm);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), nightLampMat);
    bulb.scale.set(1.2, 0.55, 1.4);
    bulb.position.set(px, 5.9, pz - 1.2);
    env.add(bulb);

    poleTops.push(new THREE.Vector3(px, 6.48, pz));
  });

  const wireMat = new THREE.MeshBasicMaterial({ color: 0x18181b });
  for (let i = 0; i < poleTops.length - 1; i++) {
    for (const zOff of [-0.5, 0.5]) {
      const p0 = poleTops[i].clone().add(new THREE.Vector3(0, 0, zOff));
      const p1 = poleTops[i + 1].clone().add(new THREE.Vector3(0, 0, zOff));
      const mid = p0.clone().lerp(p1, 0.5);
      mid.y -= 0.55;
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.02, 4, false), wireMat);
      env.add(wire);
    }
  }

  // 6. Proper Realistic Karachi Date Palms ("Khajoor") with Ringed Trunk & Pinnate Frond Blades
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6a4e36, roughness: 0.94 });
  const palmFrondMat = new THREE.MeshStandardMaterial({
    map: tex.palmFrondMap,
    alphaTest: 0.38,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const dateClusterMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });

  // Curved arched palm frond blade geometry
  const frondGeo = new THREE.PlaneGeometry(1.15, 2.75, 4, 8);
  const fPos = frondGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i);
    const y = fPos.getY(i); // -1.375 (base) to +1.375 (tip)
    const u = (y + 1.375) / 2.75; // 0 at crown, 1 at tip
    const archY = Math.sin(u * Math.PI * 0.72) * 1.15 - u * 0.55;
    const archZ = u * 2.35;
    const vFold = Math.abs(x) * 0.12;
    fPos.setXYZ(i, x, archY - vFold, archZ);
  }
  frondGeo.computeVertexNormals();

  const palmLocations: Array<[number, number, number]> = [
    [-25, -10, 1.05],
    [-24, 4, 0.92],
    [17, -14, 1.15],
    [25, -4, 1.0],
    [45, 2, 1.1],
    [47, 21, 0.95],
    [18, 22, 1.05],
  ];

  palmLocations.forEach(([px, pz, scale], idx) => {
    const palm = new THREE.Group();
    palm.position.set(px, 0, pz);
    palm.scale.setScalar(scale);
    addContactShadow(palm, tex.contactShadowMap, 3.6, 3.6, 0.025, 0.36);

    const lean = (idx % 2 === 0 ? 1 : -1) * 0.42;
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * 0.5, 3.2, 0.12),
      new THREE.Vector3(lean, 6.4, -0.08),
    ]);
    const trunk = new THREE.Mesh(
      new THREE.TubeGeometry(trunkCurve, 12, 0.21, 9, false),
      palmTrunkMat
    );
    palm.add(trunk);

    // Leaf-scar bark collars along trunk
    for (let r = 0.12; r < 0.96; r += 0.12) {
      const pt = trunkCurve.getPoint(r);
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24 - r * 0.04, 0.21 - r * 0.03, 0.16, 9),
        palmTrunkMat
      );
      collar.position.copy(pt);
      palm.add(collar);
    }

    const crownPos = trunkCurve.getPoint(1);
    for (let f = 0; f < 13; f++) {
      const ang = (f / 13) * Math.PI * 2 + idx * 0.45;
      const frond = new THREE.Mesh(frondGeo, palmFrondMat);
      frond.position.copy(crownPos);
      frond.rotation.y = ang;
      frond.rotation.x = (f % 3 === 0 ? 0.22 : -0.1);
      palm.add(frond);
    }

    // Golden-amber Karachi date bunches under crown
    for (let d = 0; d < 2; d++) {
      const bunch = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 7), dateClusterMat);
      bunch.rotation.x = Math.PI;
      bunch.position.copy(crownPos).add(new THREE.Vector3(d === 0 ? 0.22 : -0.22, -0.28, 0.1));
      palm.add(bunch);
    }

    env.add(palm);
    swayTrees.push(palm);
  });

  // 7. Authentic Multi-Branch Karachi Neem Trees with Alpha-Textured Leaf Sprays (Zero Spheres/Balls)
  const leafCardMat = new THREE.MeshStandardMaterial({
    map: tex.leafClusterMap,
    alphaTest: 0.42,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const neemBarkMat = new THREE.MeshStandardMaterial({ color: 0x563f2a, roughness: 0.94 });

  const neemCoords: Array<[number, number, number]> = [
    [-28, 17, 1.0],
    [-6, 18, 0.9],
    [15, -2, 1.12],
    [29, 25, 0.95],
    [44, 14, 1.05],
    [-19, -21, 1.15],
  ];

  const leafPlaneGeo = new THREE.PlaneGeometry(1.75, 1.65);

  neemCoords.forEach(([nx, nz, s], idx) => {
    const tree = new THREE.Group();
    tree.position.set(nx, 0, nz);
    tree.scale.setScalar(s);
    addContactShadow(tree, tex.contactShadowMap, 5.0, 5.0, 0.025, 0.4);

    // Gnarled main trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 2.5, 8), neemBarkMat);
    trunk.position.y = 1.25;
    trunk.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.04;
    tree.add(trunk);

    // 4 spreading secondary limbs + layered crossed foliage sprays
    const branchTips: Array<[number, number, number]> = [
      [-1.05, 3.25, 0.65],
      [1.08, 3.35, -0.52],
      [0.25, 4.15, 0.42],
      [-0.55, 3.75, -0.82],
      [0.82, 3.0, 0.85],
    ];
    branchTips.forEach(([bx, by, bz], bIdx) => {
      const bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.0, 0),
        new THREE.Vector3(bx * 0.48, (2.0 + by) * 0.52, bz * 0.48),
        new THREE.Vector3(bx, by, bz),
      ]);
      const limb = new THREE.Mesh(
        new THREE.TubeGeometry(bCurve, 6, 0.085, 6, false),
        neemBarkMat
      );
      tree.add(limb);

      // 3 angled crossed leaf-cluster cards per limb tip for rich realistic crown volume
      for (let c = 0; c < 3; c++) {
        const card = new THREE.Mesh(leafPlaneGeo, leafCardMat);
        card.position.set(
          bx + Math.sin(c * 2.1 + bIdx) * 0.28,
          by + 0.15 + (c % 2) * 0.22,
          bz + Math.cos(c * 2.1) * 0.28
        );
        card.rotation.set(
          -0.35 + c * 0.25,
          (c / 3) * Math.PI + bIdx * 0.6,
          (c - 1) * 0.28
        );
        tree.add(card);
      }
    });

    env.add(tree);
    swayTrees.push(tree);
  });

  // Low arid roadside scrub & limestone boulders along Bhains Colony verge
  const scrubCoords: Array<[number, number, number]> = [
    [-22, 15.5, 0.65],
    [-12, 16.2, 0.55],
    [4, 15.8, 0.6],
    [14, 16.5, 0.58],
    [24, 19.5, 0.7],
    [32, 6.2, 0.55],
  ];
  scrubCoords.forEach(([sx, sz, ss], i) => {
    const scrub = new THREE.Group();
    scrub.position.set(sx, 0, sz);
    scrub.scale.setScalar(ss);
    for (let c = 0; c < 2; c++) {
      const bush = new THREE.Mesh(leafPlaneGeo, leafCardMat);
      bush.position.y = 0.55;
      bush.rotation.set(-0.2, c * 1.4 + i, 0);
      scrub.add(bush);
    }
    env.add(scrub);
  });

  // 8. Detailed Pakistani Green-and-Yellow Auto-Rickshaw outside compound gate
  const rickshaw = new THREE.Group();
  rickshaw.position.set(-20.5, 0, 7.6);
  rickshaw.rotation.y = 0.25;
  addContactShadow(rickshaw, tex.contactShadowMap, 2.5, 1.5, 0.025, 0.42);

  const rGreen = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.38, metalness: 0.25 });
  const rYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.52 });
  const rSeat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.78 });
  const rGlass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, transparent: true, opacity: 0.5 });

  // Lower chassis + rear cabin tub
  const rChassis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.28, 1.02), rGreen);
  rChassis.position.y = 0.38;
  rickshaw.add(rChassis);

  const rRearTub = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.65, 1.04), rGreen);
  rRearTub.position.set(-0.38, 0.82, 0);
  rickshaw.add(rRearTub);

  // Angled front nose cowl + headlight
  const rNose = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.78, 0.62), rGreen);
  rNose.position.set(0.75, 0.68, 0);
  rNose.rotation.z = 0.25;
  rickshaw.add(rNose);

  const rWindshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.88), rGlass);
  rWindshield.position.set(0.65, 1.25, 0);
  rWindshield.rotation.z = 0.22;
  rickshaw.add(rWindshield);

  const rSeatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.82), rSeat);
  rSeatMesh.position.set(-0.42, 0.72, 0);
  rickshaw.add(rSeatMesh);

  // Ribbed yellow canvas canopy roof + pillars
  const rCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.22, 1.06), rYellow);
  rCanopy.position.set(-0.15, 1.56, 0);
  rickshaw.add(rCanopy);

  for (const [px, pz] of [
    [-0.85, -0.46],
    [-0.85, 0.46],
    [0.54, -0.42],
    [0.54, 0.42],
  ]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 6), mats.darkSteel);
    pillar.position.set(px, 1.18, pz);
    rickshaw.add(pillar);
  }

  const rTireGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 14);
  const rTireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  [
    [0.74, 0],
    [-0.65, -0.48],
    [-0.65, 0.48],
  ].forEach(([rx, rz]) => {
    const w = new THREE.Mesh(rTireGeo, rTireMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(rx, 0.22, rz);
    rickshaw.add(w);
  });
  env.add(rickshaw);

  // 9. Distant Karachi Industrial Godowns & Water Tanks (deeply grounded plinths so never floating)
  const distantBuildings: Array<[number, number, number, number, number]> = [
    [-46, -34, 14, 5.4, 8],
    [-20, -42, 18, 6.2, 9],
    [62, -32, 15, 5.4, 9],
    [54, -22, 12, 4.8, 8],
  ];
  distantBuildings.forEach(([bx, bz, bw, bh, bd]) => {
    const bGroup = new THREE.Group();
    const dist = Math.hypot(bx - 8, bz - 2);
    const groundY =
      dist > 42
        ? Math.sin(bx * 0.045) * Math.cos(-bz * 0.045) * 1.8 + Math.max(0, (dist - 55) * 0.075)
        : 0;
    bGroup.position.set(bx, Math.min(0, groundY) - 1.4, bz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.8, 2.2, bd + 0.8), mats.concrete);
    plinth.position.y = 1.1;
    bGroup.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mats.masonry);
    body.position.y = 2.0 + bh / 2;
    bGroup.add(body);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.4, 0.45, bd + 0.4), mats.concrete);
    parapet.position.y = 2.0 + bh + 0.22;
    bGroup.add(parapet);

    const roofTank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 1.3, 12),
      mats.darkSteel
    );
    roofTank.position.set(-bw * 0.25, 2.0 + bh + 0.85, 0);
    bGroup.add(roofTank);
    env.add(bGroup);
  });

  setShadows(env, true, true);
  ground.castShadow = false;
  compoundPad.castShadow = false;

  return { group: env, roadMat, yardMat, swayTrees };
}

export function buildKarachiFeedWorld(renderer: THREE.WebGLRenderer): KarachiWorldHandles {
  const tex = createKarachiTextures(renderer);

  const nightLampMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xffb347,
    emissiveIntensity: 0,
    roughness: 0.25,
  });

  const feedBagFrontMat = new THREE.MeshStandardMaterial({
    map: tex.feedBagMap,
    bumpMap: tex.feedBagBumpMap,
    bumpScale: 0.018,
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.02,
  });
  const feedBagGussetMat = new THREE.MeshStandardMaterial({
    map: tex.feedBagGussetMap,
    bumpMap: tex.feedBagBumpMap,
    bumpScale: 0.015,
    color: 0xffffff,
    roughness: 0.68,
    metalness: 0.02,
  });
  const feedBagHemMat = new THREE.MeshStandardMaterial({
    map: tex.feedBagHemMap,
    bumpMap: tex.feedBagBumpMap,
    bumpScale: 0.018,
    color: 0xffffff,
    roughness: 0.76,
  });

  // BoxGeometry groups: 0:+X, 1:-X (green gussets), 2:+Y, 3:-Y (front/back print), 4:+Z, 5:-Z (hems)
  const feedBagMats = [
    feedBagGussetMat,
    feedBagGussetMat,
    feedBagFrontMat,
    feedBagFrontMat,
    feedBagHemMat,
    feedBagHemMat,
  ];

  const sharedMats = {
    masonry: new THREE.MeshStandardMaterial({
      map: tex.masonryMap,
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.02,
      bumpMap: tex.concreteBumpMap,
      bumpScale: 0.03,
    }),
    plasterTrim: new THREE.MeshStandardMaterial({
      color: 0xdccbb1,
      roughness: 0.85,
      metalness: 0.02,
    }),
    corrugatedRoof: new THREE.MeshStandardMaterial({
      map: tex.corrugatedMap,
      bumpMap: tex.corrugatedBumpMap,
      bumpScale: 0.045,
      color: 0xffffff,
      roughness: 0.46,
      metalness: 0.62,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x2b3036,
      roughness: 0.45,
      metalness: 0.68,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xa8a298,
      bumpMap: tex.concreteBumpMap,
      bumpScale: 0.025,
      roughness: 0.88,
      metalness: 0.04,
    }),
    burlap: new THREE.MeshStandardMaterial({
      map: tex.burlapSackMap,
      color: 0xffffff,
      roughness: 0.94,
    }),
    feedBagMats,
    tarpBlue: new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.65,
    }),
    woodPallet: new THREE.MeshStandardMaterial({
      color: 0x7c5832,
      roughness: 0.88,
    }),
  };

  const root = new THREE.Group();

  const env = buildKarachiEnvironment(tex, sharedMats, nightLampMat);
  const godown = buildGodown(tex, sharedMats);
  const lab = buildLab(tex, sharedMats);
  const mill = buildMillAndSilos(tex, sharedMats);
  const bagging = buildBaggingLine(tex, sharedMats);
  const truck = buildPakistaniTruck(tex, sharedMats);
  const barra = buildKarachiBarra(tex, sharedMats);

  // Compound & Barra floodlights + highway streetlamp for Night Shift mode
  const nightLights: THREE.PointLight[] = [];
  const lightSpecs: Array<[number, number, number, number, number]> = [
    [-12.5, 4.9, 4.6, 0xffc66d, 34],   // Gate & Godown sodium floodlight
    [-4.5, 2.4, -7.8, 0x93c5fd, 22],   // QC Lab glowing interior light
    [5.8, 5.2, 2.2, 0xfff1d0, 36],     // Mill & Bagging Conveyor work light
    [35.5, 3.4, 12.2, 0xffd584, 34],   // Barra Chhappar tubelight
    [-4.0, 5.8, 11.6, 0xffa742, 34],   // Bhains Colony Road 7 sodium streetlamp
  ];
  lightSpecs.forEach(([lx, ly, lz, hex, dist]) => {
    const pt = new THREE.PointLight(hex, 0, dist, 1.5);
    pt.position.set(lx, ly, lz);
    root.add(pt);
    nightLights.push(pt);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), nightLampMat);
    bulb.position.set(lx, ly + 0.12, lz);
    root.add(bulb);
  });

  // Truck front headlight PointLight mounted directly on truck cab
  const truckHeadLight = new THREE.PointLight(0xfff4c2, 0, 28, 1.5);
  truckHeadLight.position.set(3.8, 1.35, 0);
  truck.group.add(truckHeadLight);
  nightLights.push(truckHeadLight);

  // Monsoon Rain Streaks (LineSegments, zero GC in animation loop)
  const RAIN_COUNT = 820;
  const rainPositions = new Float32Array(RAIN_COUNT * 6);
  for (let i = 0; i < RAIN_COUNT; i++) {
    const rx = -35 + ((i * 73.13) % 88);
    const ry = ((i * 31.7) % 18);
    const rz = -18 + ((i * 47.9) % 48);
    const base = i * 6;
    rainPositions[base] = rx;
    rainPositions[base + 1] = ry;
    rainPositions[base + 2] = rz;
    rainPositions[base + 3] = rx - 0.18;
    rainPositions[base + 4] = ry - 1.25;
    rainPositions[base + 5] = rz + 0.12;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.72,
  });
  const rainSystem = new THREE.LineSegments(rainGeo, rainMat);
  rainSystem.visible = false;

  // Karachi Loo / Aandhi Airborne Dust Particles
  const DUST_COUNT = 560;
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  for (let i = 0; i < DUST_COUNT; i++) {
    dustPositions[i * 3] = -36 + ((i * 59.3) % 92);
    dustPositions[i * 3 + 1] = 0.25 + ((i * 19.7) % 8.5);
    dustPositions[i * 3 + 2] = -20 + ((i * 41.1) % 52);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xe5b773,
    size: 0.34,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const dustSystem = new THREE.Points(dustGeo, dustMat);
  dustSystem.visible = false;

  // Karachi Night Sky Starfield + Glowing Moon
  const STAR_COUNT = 360;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    const theta = ((i * 137.5) % 360) * (Math.PI / 180);
    const phi = 0.05 + (((i * 29.3) % 100) / 100) * 1.15;
    const rad = 165;
    starPositions[i * 3] = Math.cos(theta) * Math.cos(phi) * rad;
    starPositions[i * 3 + 1] = Math.sin(phi) * rad;
    starPositions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * rad;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf8fafc,
    size: 1.5,
    transparent: true,
    opacity: 0.92,
    fog: false,
  });
  const starField = new THREE.Points(starGeo, starMat);
  starField.visible = false;

  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(4.0, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, fog: false })
  );
  moonMesh.position.set(-42, 28, -90);
  moonMesh.visible = false;

  root.add(
    env.group,
    godown,
    lab.group,
    mill.group,
    bagging.group,
    truck.group,
    barra.group,
    rainSystem,
    dustSystem,
    starField,
    moonMesh
  );

  const clickables = [
    { object: godown, stepIndex: 0 },
    { object: lab.group, stepIndex: 1 },
    { object: mill.group, stepIndex: 2 },
    { object: bagging.group, stepIndex: 3 },
    { object: barra.group, stepIndex: 4 },
  ];

  const dispose = () => {
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.LineSegments).isLineSegments || (obj as THREE.Points).isPoints) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
    tex.dispose();
  };

  return {
    root,
    clickables,
    truckGroup: truck.group,
    truckChassisBody: truck.chassisBody,
    truckFrontSteerPivots: truck.frontSteerPivots,
    truckWheels: truck.wheels,
    truckRawCargo: truck.rawCargo,
    truckFeedBagRows: truck.feedBagRows,
    conveyorBags: bagging.conveyorBags,
    millFlywheel: mill.flywheel,
    labCheckGroup: lab.checkGroup,
    labStatusMat: lab.statusMat,
    buffaloes: barra.buffaloes,
    nightLights,
    nightLampMat,
    millWindowMat: mill.windowMat,
    truckLampMat: truck.lampMat,
    truckBeamGroup: truck.beamGroup,
    roadMat: env.roadMat,
    yardMat: env.yardMat,
    rainSystem,
    dustSystem,
    starField,
    moonMesh,
    swayTrees: env.swayTrees,
    dispose,
  };
}
