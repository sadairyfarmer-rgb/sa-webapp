// Feed journey 3D scene: raw material arrives, lab test, mill, bags, delivery
// to a village barra. Progress P runs 0..5 (one unit per step). Loaded only
// on the feed-journey page (dynamic import), so three.js stays out of the
// rest of the site. No ingredient names or amounts appear anywhere.

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type Journey = {
  go: (i: number) => void;
  setP: (p: number) => void;
  setPlay: (on: boolean) => void;
  overview: () => void;
  dispose: () => void;
};

type Opts = {
  labels: string[];
  reduced: boolean;
  /** box the labels must not sit under (the step card), in page coordinates */
  avoid: () => DOMRect | null;
  onStep: (i: number) => void;
  onProgress: (p: number, playing: boolean) => void;
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => x * x * (3 - 2 * x);
const SIGN_FONT = 'bold 64px "Plus Jakarta Sans", system-ui, sans-serif';

export function mountJourney(el: HTMLElement, opts: Opts): Journey {
  // Plain colours as picked, like the mockup (no colour management, legacy light levels).
  THREE.ColorManagement.enabled = false;
  const weak = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) < 4 || el.clientWidth < 500;
  const R = new THREE.WebGLRenderer({ antialias: !weak });
  R.outputColorSpace = THREE.LinearSRGBColorSpace;
  R.setPixelRatio(Math.min(devicePixelRatio, weak ? 1.5 : 2));
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.domElement.style.cssText = "display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:none";
  el.prepend(R.domElement);

  const S = new THREE.Scene();
  S.background = new THREE.Color(0xa8d8f0);
  S.fog = new THREE.Fog(0xa8d8f0, 90, 190);
  const C = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
  const O = new OrbitControls(C, R.domElement);
  O.enableDamping = true;
  O.maxPolarAngle = 1.42;
  O.minDistance = 8;
  O.maxDistance = 120;
  O.enablePan = false;

  const PI = Math.PI;
  S.add(new THREE.HemisphereLight(0xfffbe8, 0x4f6e3a, 0.62 * PI));
  const sun = new THREE.DirectionalLight(0xfff0d0, 0.95 * PI);
  sun.position.set(-30, 50, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(weak ? 1024 : 2048, weak ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 50, bottom: -50, far: 150 });
  sun.shadow.bias = -0.0005;
  S.add(sun);

  const disposables: { dispose: () => void }[] = [];
  const M = (c: number) => {
    const m = new THREE.MeshLambertMaterial({ color: c });
    disposables.push(m);
    return m;
  };
  type Mat = number | THREE.Material;
  const mat = (c: Mat) => (typeof c === "number" ? M(c) : c);
  const add = (m: THREE.Mesh, x: number, y: number, z: number, p: THREE.Object3D) => {
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    p.add(m);
    disposables.push(m.geometry);
    return m;
  };
  const box = (w: number, h: number, d: number, c: Mat, x: number, y: number, z: number, p: THREE.Object3D = S) =>
    add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)), x, y, z, p);
  const cyl = (a: number, b: number, h: number, c: Mat, x: number, y: number, z: number, p: THREE.Object3D = S, s = 16) =>
    add(new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, s), mat(c)), x, y, z, p);
  const ell = (rx: number, ry: number, rz: number, c: Mat, x: number, y: number, z: number, p: THREE.Object3D = S) => {
    const m = add(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat(c)), x, y, z, p);
    m.scale.set(rx, ry, rz);
    return m;
  };
  const tex = (draw: (x: CanvasRenderingContext2D, w: number, h: number) => void, w = 256, h = 128) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!, w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    disposables.push(t);
    return t;
  };
  const sign = (txt: string, w: number, h: number, bg: string, fg: string, font = SIGN_FONT) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: tex((x, W, H) => {
          x.fillStyle = bg;
          x.fillRect(0, 0, W, H);
          x.fillStyle = fg;
          x.font = font;
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText(txt, W / 2, H / 2 + 4);
        }),
      }),
    );
    disposables.push(m.geometry, m.material as THREE.Material);
    return m;
  };

  // Ground, fields, yard and roads.
  const g = new THREE.Mesh(new THREE.CircleGeometry(160, 64), M(0x6f9a4a));
  g.rotation.x = -PI / 2;
  g.receiveShadow = true;
  S.add(g);
  disposables.push(g.geometry);
  (
    [
      [-40, -28, 0x5fa040],
      [-22, 38, 0xd9c25e],
      [22, -30, 0x6eae48],
      [58, -8, 0xcdb852],
      [58, 32, 0x5c9c3e],
      [-58, 30, 0x77b04f],
      [12, 44, 0x9cc45a],
    ] as const
  ).forEach(([x, z, c], i) => {
    const f = box(26, 0.06, 16, c, x, 0.03, z);
    f.rotation.y = i * 0.35;
    f.castShadow = false;
    for (let k = -6; k <= 6; k++) {
      const r = box(24, 0.07, 0.3, 0x4d8a34, 0, 0.02, k * 1.15, f);
      r.castShadow = false;
    }
  });
  box(36, 0.1, 28, 0xb9b2a2, -1, 0.05, 2).castShadow = false;
  const roadM = M(0x4a4e54);
  const road = (a: THREE.Vector3, b: THREE.Vector3, w = 4) => {
    const d = b.clone().sub(a);
    const L = d.length();
    const m = box(L + w * 0.6, 0.12, w, roadM, (a.x + b.x) / 2, 0.06, (a.z + b.z) / 2);
    m.rotation.y = -Math.atan2(d.z, d.x);
    m.castShadow = false;
    for (let i = 1; i < L / 3.2; i++) {
      const s = box(1.3, 0.02, 0.16, 0xf3e7b0, 0, 0.07, 0, m);
      s.position.x = ((i * 3.2) / L - 0.5) * L;
      s.castShadow = false;
    }
  };
  road(V(-80, 0, 14), V(-12, 0, 14));
  road(V(-12, 0, 14), V(13, 0, 14));
  const ROUT = [V(13, 0, 14), V(24, 0, 14), V(30.5, 0, 20), V(30.5, 0, 30)];
  for (let i = 1; i < ROUT.length; i++) road(ROUT[i - 1], ROUT[i]);

  // Gate.
  cyl(0.5, 0.5, 5, 0xe8dcc4, -15, 2.5, 10.8);
  cyl(0.5, 0.5, 5, 0xe8dcc4, -15, 2.5, 17.2);
  box(1, 1.3, 7.4, 0x1f6b43, -15, 5.4, 14);
  const gs = sign("SA Dairies & Feeds", 6.6, 1, "#1f6b43", "#ffffff", 'bold 40px "Plus Jakarta Sans", system-ui, sans-serif');
  gs.position.set(-15.52, 5.4, 14);
  gs.rotation.y = -PI / 2;
  S.add(gs);

  // Godown and raw sacks.
  const godown = new THREE.Group();
  godown.position.set(-9, 0, 0);
  S.add(godown);
  box(9, 4.2, 7, 0xe2d5ba, 0, 2.1, 0, godown);
  [-1, 1].forEach((s) => {
    const r = box(5, 0.25, 7.6, 0x2f6b4a, s * 2.2, 4.9, 0, godown);
    r.rotation.z = -s * 0.33;
  });
  box(4, 3.2, 0.2, 0x6b5a45, 0, 1.6, 3.55, godown);
  const sackM = M(0xc9a66b);
  const sackGeo = new THREE.SphereGeometry(1, 10, 8);
  disposables.push(sackGeo);
  const rawPile = new THREE.InstancedMesh(sackGeo, sackM, 40);
  rawPile.castShadow = true;
  rawPile.count = 0;
  S.add(rawPile);
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _s = V(1, 1, 1);
  const _p = V(0, 0, 0);
  const UP = V(0, 1, 0);
  const sackAt = (im: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx = 0.75, sy = 0.38, sz = 0.5, ry = 0) => {
    _p.set(x, y, z);
    _q.setFromAxisAngle(UP, ry);
    _s.set(sx, sy, sz);
    _m.compose(_p, _q, _s);
    im.setMatrixAt(i, _m);
  };
  let rawN = -1;
  const setRaw = (n: number) => {
    if (n === rawN) return;
    rawN = n;
    rawPile.count = n;
    for (let i = 0; i < n; i++) {
      const l = Math.floor(i / 12);
      const r = i % 12;
      sackAt(rawPile, i, -13.2 + (r % 4) * 1.55 + l * 0.4, 0.38 + l * 0.7, 5.2 + Math.floor(r / 4) * 1.05, 0.75, 0.38, 0.5, (i * 1.7) % 0.4);
    }
    rawPile.instanceMatrix.needsUpdate = true;
  };

  // Lab.
  const lab = new THREE.Group();
  lab.position.set(-5, 0, -8.5);
  S.add(lab);
  box(6, 3.4, 4.5, 0xf4f6f6, 0, 1.7, 0, lab);
  box(6.3, 0.5, 4.8, 0x2f6fb5, 0, 3.65, 0, lab);
  const labS = sign("LAB", 2.2, 0.7, "#2f6fb5", "#ffffff");
  labS.position.set(0, 2.85, 2.26);
  lab.add(labS);
  const winM = new THREE.MeshBasicMaterial({ color: 0x9fd0ef });
  disposables.push(winM);
  [-1.8, 1.8].forEach((x) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1), winM);
    w.position.set(x, 1.7, 2.26);
    lab.add(w);
    disposables.push(w.geometry);
  });
  box(1.1, 2.2, 0.1, 0x3a4a5a, 0, 1.1, 2.26, lab);
  const checkMat = new THREE.MeshBasicMaterial({
    transparent: true,
    map: tex(
      (x, W, H) => {
        x.fillStyle = "#2f9e5a";
        x.beginPath();
        x.arc(W / 2, H / 2, W / 2 - 4, 0, 7);
        x.fill();
        x.strokeStyle = "#fff";
        x.lineWidth = 22;
        x.lineCap = "round";
        x.lineJoin = "round";
        x.beginPath();
        x.moveTo(W * 0.28, H * 0.52);
        x.lineTo(W * 0.44, H * 0.68);
        x.lineTo(W * 0.74, H * 0.34);
        x.stroke();
      },
      256,
      256,
    ),
  });
  disposables.push(checkMat);
  const check = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), checkMat);
  disposables.push(check.geometry);
  check.position.set(-5, 6, -8.5);
  check.scale.setScalar(0.001);
  S.add(check);
  const jar = cyl(0.22, 0.22, 0.5, 0xffffff, 0, 0, 0);
  jar.visible = false;

  // Mill.
  const mill = new THREE.Group();
  mill.position.set(5, 0, -3);
  S.add(mill);
  box(7, 9, 6.5, 0xf1e8d4, 0, 4.5, 0, mill);
  box(7.4, 0.7, 6.9, 0x1f6b43, 0, 9.35, 0, mill);
  const ms = sign("SA", 2.4, 1.4, "#1f6b43", "#f6c445", 'bold 92px "Plus Jakarta Sans", system-ui, sans-serif');
  ms.position.set(0, 7.4, 3.27);
  mill.add(ms);
  for (let i = 0; i < 3; i++) box(1, 1, 0.1, 0x9fd0ef, -2.2 + i * 2.2, 4.6, 3.27, mill);
  box(2.4, 3, 0.15, 0x5b4a3a, 0, 1.5, 3.28, mill);
  cyl(0.6, 0.8, 15, 0xb8aea0, -2.6, 7.5, -2.4, mill, 12);
  (
    [
      [5.8, -1.8],
      [5.8, 1.6],
    ] as const
  ).forEach(([x, z]) => {
    cyl(1.6, 1.6, 8, 0xd5dade, x, 4.6, z, mill);
    add(new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.3, 16), M(0x8d969c)), x, 9.25, z, mill);
    cyl(0.25, 0.25, 1, 0x8d969c, x, 0.5, z, mill, 8);
  });
  const drum = cyl(1.1, 1.1, 2.4, 0x2f8a57, -4.6, 1.6, 1.2, mill);
  drum.rotation.x = PI / 2;
  box(0.3, 0.3, 2.8, 0xf6c445, -4.6, 1.6, 1.2, mill);
  const smokeGeo = new THREE.SphereGeometry(0.8, 10, 8);
  disposables.push(smokeGeo);
  const smoke = Array.from({ length: 10 }, (_, i) => {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    disposables.push(m);
    const s = new THREE.Mesh(smokeGeo, m);
    s.userData.p = i / 10;
    S.add(s);
    return s;
  });

  // Conveyor and SA bags.
  const cv0 = V(9, 1.4, 1.5);
  const cv1 = V(9.6, 0.7, 7);
  {
    const d = cv1.clone().sub(cv0);
    const b = box(1.2, 0.2, d.length(), 0x3b3f44, (cv0.x + cv1.x) / 2, (cv0.y + cv1.y) / 2, (cv0.z + cv1.z) / 2);
    b.lookAt(cv1);
  }
  const bagTex = tex((x, W, H) => {
    x.fillStyle = "#fbfaf5";
    x.fillRect(0, 0, W, H);
    x.fillStyle = "#1f6b43";
    x.fillRect(0, H * 0.36, W, H * 0.34);
    x.fillStyle = "#f6c445";
    x.font = 'bold 46px "Plus Jakarta Sans", system-ui, sans-serif';
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText("SA", W / 2, H * 0.54);
    x.fillStyle = "#f07c1e";
    x.fillRect(0, H * 0.78, W, H * 0.07);
  });
  const bagGeo = new THREE.BoxGeometry(1.2, 0.42, 0.8);
  const bagM = new THREE.MeshLambertMaterial({ map: bagTex });
  disposables.push(bagGeo, bagM);
  const inst = (n: number, geo: THREE.BufferGeometry = bagGeo, m: THREE.Material = bagM, p: THREE.Object3D = S) => {
    const im = new THREE.InstancedMesh(geo, m, n);
    im.castShadow = true;
    p.add(im);
    return im;
  };
  const onBelt = inst(6);
  const stack = inst(30);
  stack.count = 0;
  box(4, 0.25, 3, 0x9b6b3f, 11.8, 0.13, 9);
  let stackN = -1;
  const setStack = (n: number) => {
    if (n === stackN) return;
    stackN = n;
    stack.count = n;
    for (let i = 0; i < n; i++) {
      const l = Math.floor(i / 6);
      const r = i % 6;
      _m.makeTranslation(10.6 + (r % 3) * 1.22, 0.48 + l * 0.44, 8.4 + Math.floor(r / 3) * 0.85);
      stack.setMatrixAt(i, _m);
    }
    stack.instanceMatrix.needsUpdate = true;
  };

  // Trucks, Pakistani style with a decorated cab top.
  const truck = (col: number) => {
    const t = new THREE.Group();
    S.add(t);
    box(6, 0.35, 2.2, 0x33373c, -0.2, 0.75, 0, t);
    box(1.8, 2, 2.2, col, 2.2, 1.9, 0, t);
    box(0.4, 0.9, 2.3, 0xf6c445, 2.95, 3.1, 0, t);
    box(1.2, 0.5, 2.3, 0xe2453c, 2.3, 3.05, 0, t);
    box(0.08, 0.8, 1.9, 0x9fd8ff, 3.11, 2.25, 0, t);
    box(4, 0.15, 2.3, 0x7a5230, -0.9, 0.98, 0, t);
    [-1, 1].forEach((z) => box(4, 0.7, 0.1, 0x7a5230, -0.9, 1.4, z * 1.13, t));
    box(0.1, 0.7, 2.3, 0x7a5230, -2.9, 1.4, 0, t);
    const w = (
      [
        [-2, 1],
        [-2, -1],
        [2.2, 1],
        [2.2, -1],
      ] as const
    ).map(([x, z]) => {
      const a = cyl(0.5, 0.5, 0.38, 0x1e1e1e, x, 0.5, z * 1.12, t, 14);
      a.rotation.x = PI / 2;
      return a;
    });
    t.userData = { w, last: null as THREE.Vector3 | null };
    return t;
  };
  const tA = truck(0xf07c1e);
  const tB = truck(0x2f8a57);
  const loadA = inst(10, sackGeo, sackM, tA);
  for (let i = 0; i < 10; i++) sackAt(loadA, i, -2.4 + (i % 5) * 0.75, 1.35 + Math.floor(i / 5) * 0.15, i < 5 ? -0.5 : 0.5, 0.42, 0.3, 0.4);
  const loadB = inst(10, bagGeo, bagM, tB);
  for (let i = 0; i < 10; i++) {
    _m.makeTranslation(-2.5 + (i % 5) * 0.8, 1.3, i % 2 ? 0.45 : -0.45);
    loadB.setMatrixAt(i, _m);
  }
  const along = (pts: THREE.Vector3[], f: number) => {
    let L = 0;
    for (let i = 1; i < pts.length; i++) L += pts[i].distanceTo(pts[i - 1]);
    let d = f * L;
    for (let i = 1; i < pts.length; i++) {
      const l = pts[i].distanceTo(pts[i - 1]);
      if (d <= l || i === pts.length - 1) {
        const k = l ? Math.min(1, d / l) : 1;
        return { p: pts[i - 1].clone().lerp(pts[i], k), dir: pts[i].clone().sub(pts[i - 1]).normalize() };
      }
      d -= l;
    }
    return { p: pts[0].clone(), dir: V(1, 0, 0) };
  };
  const placeTruck = (t: THREE.Group, pts: THREE.Vector3[], f: number) => {
    const a = along(pts, f);
    t.position.copy(a.p);
    t.rotation.y = Math.atan2(-a.dir.z, a.dir.x);
    const last = t.userData.last as THREE.Vector3 | null;
    const d = last ? last.distanceTo(a.p) : 0;
    t.userData.last = a.p.clone();
    (t.userData.w as THREE.Mesh[]).forEach((w) => (w.rotation.y -= d / 0.5));
  };
  const PA = [V(-78, 0, 13), V(-13, 0, 13)];
  const PB = [V(16, 0, 13), V(24, 0, 13), V(29.5, 0, 19.5), V(29.5, 0, 27)];

  // Barra: brick walls, tin roof at the back, khurli in front, toori heap.
  const barra = new THREE.Group();
  barra.position.set(42, 0, 24);
  S.add(barra);
  const brick = M(0xb5563b);
  box(14, 1.3, 0.4, brick, 0, 0.65, -5, barra);
  box(0.4, 1.3, 10, brick, -7, 0.65, 0, barra);
  box(0.4, 1.3, 10, brick, 7, 0.65, 0, barra);
  box(4, 1.3, 0.4, brick, -5, 0.65, 5, barra);
  box(4, 1.3, 0.4, brick, 5, 0.65, 5, barra);
  for (let i = 0; i < 4; i++) {
    cyl(0.12, 0.12, 3.3, 0x6b4a2b, -6 + i * 4, 1.65, -1.5, barra, 6);
    cyl(0.12, 0.12, 3.6, 0x6b4a2b, -6 + i * 4, 1.8, -4.7, barra, 6);
  }
  box(14, 0.12, 3.6, 0x7d878d, 0, 3.5, -3.2, barra).rotation.x = -0.12;
  box(10, 0.6, 0.9, 0x9a948a, 0, 0.3, 2.6, barra);
  box(9.6, 0.1, 0.6, 0x6e8f3a, 0, 0.62, 2.6, barra);
  add(new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.6, 14), M(0xe0c46a)), 4.6, 1.3, -3, barra);
  const drop = inst(10);
  drop.count = 0;
  let dropN = -1;
  const setDrop = (n: number) => {
    if (n === dropN) return;
    dropN = n;
    drop.count = n;
    for (let i = 0; i < n; i++) {
      _m.makeTranslation(32.6 + Math.floor(i / 5) * 1.3, 0.25 + (i % 5) * 0.43, 27);
      drop.setMatrixAt(i, _m);
    }
    drop.instanceMatrix.needsUpdate = true;
  };
  const buffalo = (x: number, z: number, ry: number, c = 0x2c2b2e) => {
    const b = new THREE.Group();
    b.position.set(x, 0, z);
    b.rotation.y = ry;
    barra.add(b);
    ell(1.45, 0.78, 0.72, c, 0, 1.55, 0, b);
    const h = new THREE.Group();
    h.position.set(1.4, 1.75, 0);
    b.add(h);
    ell(0.55, 0.42, 0.38, c, 0.35, -0.1, 0, h);
    ell(0.25, 0.2, 0.26, 0x4a4446, 0.82, -0.25, 0, h);
    [-1, 1].forEach((s) => {
      const horn = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 6, 12, PI * 1.1), M(0x6b6258));
      disposables.push(horn.geometry);
      horn.position.set(0.2, 0.15, s * 0.3);
      horn.rotation.set(s * 0.4, PI / 2, 0);
      h.add(horn);
    });
    (
      [
        [0.85, 0.38],
        [0.85, -0.38],
        [-0.85, 0.38],
        [-0.85, -0.38],
      ] as const
    ).forEach(([lx, lz]) => cyl(0.16, 0.13, 1.05, c, lx, 0.52, lz, b, 8));
    const tail = cyl(0.05, 0.05, 1, c, -1.5, 1.2, 0, b, 6);
    tail.rotation.z = 0.25;
    return { h, tail, ph: x * 1.7 };
  };
  const herd = [
    buffalo(-4, 0.2, -PI / 2 - 0.08),
    buffalo(-1.4, 0.1, -PI / 2 + 0.05),
    buffalo(1.2, 0.3, -PI / 2),
    buffalo(3.8, 0.1, -PI / 2 - 0.06, 0x8a5a3a),
  ];

  // Trees and clouds.
  const leaf = M(0x3f7d34);
  const bark = M(0x6b4a2b);
  const tree = (x: number, z: number, s = 1) => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    t.scale.setScalar(s);
    S.add(t);
    cyl(0.3, 0.45, 2.6, bark, 0, 1.3, 0, t, 8);
    (
      [
        [0, 3.6, 0, 1.9],
        [0.9, 3.1, 0.4, 1.3],
        [-0.8, 3.2, -0.3, 1.4],
      ] as const
    ).forEach(([a, b, c, r]) => ell(r, r * 0.85, r, leaf, a, b, c, t));
  };
  (
    [
      [-22, -4],
      [-24, 4],
      [18, -12],
      [24, 6],
      [48, 12],
      [50, 30],
      [36, 32],
      [30, 6],
      [-2, -18],
      [-30, 24],
    ] as const
  ).forEach(([x, z], i) => tree(x, z, 0.9 + (i % 3) * 0.2));
  const ring = weak ? 20 : 34;
  for (let i = 0; i < ring; i++) {
    const a = (i / ring) * 6.28 + 0.3;
    const r = 78 + ((i * 37) % 30);
    tree(Math.cos(a) * r, Math.sin(a) * r, 1 + (i % 4) * 0.25);
  }
  const cloudM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, fog: false });
  const cloudG = new THREE.SphereGeometry(2.6, 10, 8);
  disposables.push(cloudM, cloudG);
  const clouds = Array.from({ length: 8 }, (_, i) => {
    const c = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const s = new THREE.Mesh(cloudG, cloudM);
      s.position.set(j * 2.6 - 4, (j % 2) * 0.6, (j % 3) * 0.8);
      s.scale.set(1 + (j % 2) * 0.3, 0.55, 1);
      c.add(s);
    }
    c.position.set(-100 + i * 28, 36 + (i % 3) * 5, -60 + ((i * 41) % 120));
    S.add(c);
    return c;
  });

  // Camera stops, one per step, plus the overview.
  const CAM: [THREE.Vector3, THREE.Vector3][] = [
    [V(-28, 16, 34), V(-15, 1, 8)],
    [V(-4, 16, 6), V(-5, 1.5, -7.5)],
    [V(20, 15, 16), V(5, 4, -2)],
    [V(6, 9, 20), V(11.5, 1, 8)],
    [V(40, 12, 42), V(40, 1, 25)],
  ];
  const ALL: [THREE.Vector3, THREE.Vector3] = [V(10, 58, 78), V(6, 0, 6)];
  const camFor = (i: number) => {
    const [p, t] = i < 0 ? ALL : CAM[i];
    const k = el.clientWidth < el.clientHeight ? 1.55 : 1;
    return [t.clone().add(p.clone().sub(t).multiplyScalar(k)), t.clone()] as const;
  };
  let fly: { p0: THREE.Vector3; t0: THREE.Vector3; p: THREE.Vector3; t: THREE.Vector3; k: number } | null = null;
  const flyTo = (i: number, now = false) => {
    const [p, t] = camFor(i);
    if (opts.reduced || now) {
      fly = null;
      C.position.copy(p);
      O.target.copy(t);
      return;
    }
    fly = { p0: C.position.clone(), t0: O.target.clone(), p, t, k: 0 };
  };
  O.addEventListener("start", () => (fly = null));

  // Floating labels over each building.
  const lblHost = document.createElement("div");
  lblHost.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
  el.append(lblHost);
  const LBL = [V(-9, 6.4, 0), V(-5, 4.6, -8.5), V(5, 11.2, -3), V(11.8, 3.8, 9), V(42, 4.8, 21)].map((v, i) => {
    const d = document.createElement("div");
    d.className = "fj-lbl";
    d.textContent = opts.labels[i];
    lblHost.append(d);
    return { v, d };
  });
  const tmp = V(0, 0, 0);
  const proj = () => {
    const box2 = el.getBoundingClientRect();
    const av = opts.avoid();
    for (const l of LBL) {
      tmp.copy(l.v).project(C);
      if (tmp.z > 1 || Math.abs(tmp.x) > 1.1 || Math.abs(tmp.y) > 1.1) {
        l.d.style.display = "none";
        continue;
      }
      const x = (tmp.x * 0.5 + 0.5) * box2.width;
      const y = (-tmp.y * 0.5 + 0.5) * box2.height;
      if (av && x + box2.left > av.left - 30 && x + box2.left < av.right + 30 && y + box2.top > av.top - 4) {
        l.d.style.display = "none";
        continue;
      }
      l.d.style.display = "block";
      l.d.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    }
  };

  // Tap a building to jump to its step.
  const ray = new THREE.Raycaster();
  const mv = new THREE.Vector2();
  let down: [number, number] | null = null;
  const PICK = [godown, lab, mill, stack, barra];
  const onDown = (e: PointerEvent) => (down = [e.clientX, e.clientY]);
  const onUp = (e: PointerEvent) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = el.getBoundingClientRect();
    mv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mv, C);
    const hit = ray.intersectObjects(PICK, true)[0];
    if (!hit) return;
    let o: THREE.Object3D | null = hit.object;
    while (o && !PICK.includes(o as THREE.Group)) o = o.parent;
    const i = PICK.indexOf(o as THREE.Group);
    if (i >= 0) go(i);
  };
  R.domElement.addEventListener("pointerdown", onDown);
  R.domElement.addEventListener("pointerup", onUp);

  // Progress and the scene for it.
  let P = 0;
  let play = !opts.reduced;
  let step = -1;
  const setStep = (i: number) => {
    if (i === step) return;
    step = i;
    LBL.forEach((l, j) => l.d.classList.toggle("on", j === i));
    flyTo(i);
    opts.onStep(i);
  };
  const go = (i: number) => {
    P = i + 0.001;
    setStep(i);
  };
  const apply = (T: number) => {
    const i = Math.min(4, Math.floor(P));
    const t = P - i;
    // 1: raw truck in and unload.
    placeTruck(tA, PA, i > 0 ? 1 : sm(cl(t / 0.62)));
    const un = i > 0 ? 1 : cl((t - 0.66) / 0.3);
    loadA.count = Math.round(10 * (1 - un));
    setRaw(i === 0 ? Math.round(24 * un) : i === 1 ? 24 : i === 2 ? Math.round(24 - 20 * t) : 4);
    // 2: lab sample and the check mark.
    const jt = i === 1 ? cl(t / 0.5) : 0;
    jar.visible = i === 1 && jt > 0 && jt < 1;
    if (jar.visible) {
      jar.position.lerpVectors(V(-11, 1, 5), V(-5, 2, -6.2), sm(jt));
      jar.position.y += Math.sin(jt * PI) * 4;
    }
    const ck = i > 1 ? 1 : i === 1 ? cl((t - 0.55) / 0.2) : 0;
    check.scale.setScalar(Math.max(0.001, ck * (1 + (i === 1 && t < 0.8 ? Math.sin((t - 0.55) * 30) * 0.12 : 0))));
    check.quaternion.copy(C.quaternion);
    winM.color.setHex(i === 1 && t < 0.6 && Math.sin(T * 8) > 0 ? 0xd8f5ff : 0x9fd0ef);
    // 3 and 4: mill running, conveyor, bag stack.
    const run = i === 2 || i === 3 ? 1 : 0;
    drum.rotation.y += run * 0.05;
    smoke.forEach((s) => {
      const q = (s.userData.p + T * 0.07) % 1;
      s.position.set(2.4 - q * 2 + Math.sin(q * 6 + T) * 0.3, 15.3 + q * 7, -5.4);
      s.scale.setScalar(0.6 + q * 2);
      (s.material as THREE.MeshBasicMaterial).opacity = run * 0.55 * (1 - q);
    });
    onBelt.count = run ? 6 : 0;
    for (let k = 0; k < onBelt.count; k++) {
      _p.lerpVectors(cv0, cv1, (T * 0.25 + k / 6) % 1);
      _m.makeTranslation(_p.x, _p.y + 0.32, _p.z);
      onBelt.setMatrixAt(k, _m);
    }
    onBelt.instanceMatrix.needsUpdate = true;
    setStack(i < 3 ? 0 : i === 3 ? Math.round(30 * sm(t)) : 20);
    // 5: delivery to the barra, buffaloes eat.
    placeTruck(tB, PB, i < 4 ? 0 : sm(cl(t / 0.6)));
    const ud = i < 4 ? 0 : cl((t - 0.62) / 0.2);
    loadB.count = i === 4 ? Math.round(10 * (1 - ud)) : i === 3 && t > 0.85 ? 10 : 0;
    setDrop(i < 4 ? 0 : Math.round(10 * ud));
    const eat = i === 4 && t > 0.8;
    herd.forEach((d) => {
      d.tail.rotation.x = Math.sin(T * 2 + d.ph) * 0.3;
      const want = eat ? 0.75 + Math.sin(T * 2.4 + d.ph) * 0.12 : Math.sin(T * 0.6 + d.ph) * 0.12;
      d.h.rotation.z += (-want - d.h.rotation.z) * 0.08;
    });
  };

  // Size, visibility and the loop.
  const resize = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    C.aspect = w / h;
    // On tall phone screens the step card covers the bottom: draw the scene higher.
    if (h > w) C.setViewOffset(w, h, 0, h * 0.17, w, h);
    else C.clearViewOffset();
    C.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(el);

  setStep(0);
  flyTo(-1, true);
  const intro = window.setTimeout(() => step === 0 && flyTo(0), opts.reduced ? 0 : 1400);
  const clk = new THREE.Clock();
  let raf = 0;
  let lastSent = -1;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clk.getDelta(), 0.1);
    if (!visible || document.hidden) return;
    const T = clk.elapsedTime;
    if (play) {
      P += dt / 7;
      if (P >= 5) {
        P = 4.999;
        play = false;
      }
      setStep(Math.floor(P));
    }
    apply(T);
    clouds.forEach((c) => {
      c.position.x += dt * 0.7;
      if (c.position.x > 110) c.position.x = -110;
    });
    if (fly) {
      fly.k = Math.min(1, fly.k + dt / 1.6);
      const k = sm(fly.k);
      C.position.lerpVectors(fly.p0, fly.p, k);
      O.target.lerpVectors(fly.t0, fly.t, k);
      if (fly.k >= 1) fly = null;
    }
    O.update();
    R.render(S, C);
    proj();
    const q = Math.round(P * 200);
    if (q !== lastSent) {
      lastSent = q;
      opts.onProgress(P, play);
    }
  };
  loop();

  return {
    go: (i) => go(Math.max(0, Math.min(4, i))),
    setP: (p) => {
      P = cl(p, 0, 4.999);
      setStep(Math.floor(P));
    },
    setPlay: (on) => {
      if (on && P >= 4.99) P = 0;
      play = on;
      opts.onProgress(P, play);
    },
    overview: () => flyTo(-1),
    dispose: () => {
      cancelAnimationFrame(raf);
      clearTimeout(intro);
      ro.disconnect();
      io.disconnect();
      O.dispose();
      R.domElement.removeEventListener("pointerdown", onDown);
      R.domElement.removeEventListener("pointerup", onUp);
      disposables.forEach((d) => d.dispose());
      R.dispose();
      R.domElement.remove();
      lblHost.remove();
    },
  };
}
