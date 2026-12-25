"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Real 3D animal for the Qurbani calculator, standing in short grass at a
// raised manger (khurli) of Fatty Fat, with the bag beside it.
// - Size follows weight^(1/3); the body bulks up or goes lean through the
//   Fat / Lean shape keys made in Blender (head, lower legs, tail stay).
// - Heavier animals move slower, lighter ones quicker.
// - It alternates idling and eating at the manger; the more daily gain the
//   farmer is aiming for (appetite), the longer and keener it eats.
// - The grass sways in the wind and parts round the animal and under the
//   finger or mouse.
// Models (public/models, CC BY 4.0, credited on the page): the red bull and
// the brown cow, each given a small neck/head rig with "Eat" and "Idle" and
// Fat / Lean shape keys in Blender.

export type AnimalKey = "red" | "cow";

type ModelInfo = {
  url: string;
  /** turn so the head points to +X (towards the manger) */
  rotY: number;
  idle: string[];
  eat: string;
  tap: string;
  walk?: string;
};

export const ANIMALS: Record<AnimalKey, ModelInfo & { credit: { title: string; by: string; url: string } }> = {
  red: {
    url: "/models/red-bull.glb",
    rotY: Math.PI / 2,
    idle: ["Idle"],
    eat: "Eat",
    tap: "Eat",
    credit: { title: "Low poly Realistic cow", by: "iRahulRajput", url: "https://sketchfab.com/3d-models/low-poly-realistic-cow-3d-modle-free-b47bf894ce6641fd9c033aaa260ca902" },
  },
  cow: {
    url: "/models/brown-cow.glb",
    rotY: Math.PI / 2,
    idle: ["Idle"],
    eat: "Eat",
    tap: "Eat",
    credit: { title: "Brown Cow 3d model", by: "iRahulRajput", url: "https://sketchfab.com/3d-models/brown-cow-3d-model-14a5bf64cd93490682e841292b318d1b" },
  },
};

/** weight the model looks like at scale 1 */
const REF_KG = 400;
const MIN_KG = 150;
const MAX_KG = 600;
const sizeFor = (kg: number) => Math.cbrt(Math.max(kg, 50) / REF_KG);
/** Fat shape 0..1 above REF_KG, Lean shape 0..1 below it */
const shapeFor = (kg: number) => (kg >= REF_KG ? (Math.min(kg, MAX_KG) - REF_KG) / (MAX_KG - REF_KG) : -(REF_KG - Math.max(kg, MIN_KG)) / (REF_KG - MIN_KG));
/** heavier = slower: 1.35× at 150 kg, 0.75× at 600 kg */
const speedFor = (kg: number) => 1.35 - ((Math.min(Math.max(kg, MIN_KG), MAX_KG) - MIN_KG) / (MAX_KG - MIN_KG)) * 0.6;

const nameOf = (clip: THREE.AnimationClip) => clip.name.split("|").pop() || clip.name;

// ---------- grass ----------
const GRASS_VERT = /* glsl */ `
  attribute vec3 iOffset;
  attribute float iScale;
  attribute float iRot;
  attribute float iShade;
  uniform float uTime;
  uniform float uHeight;
  uniform vec4 uAnimal;   // centre xz, half length, half width
  uniform vec3 uPointer;  // xz, strength 0..1
  uniform float uStir;    // extra rustle while the animal moves
  varying float vH;
  varying float vShade;
  void main() {
    vec3 p = position;
    float h = p.y;                       // 0 at the root, 1 at the tip
    vH = h;
    vShade = iShade;
    vec2 d = iOffset.xz - uAnimal.xy;
    float e = length(d / max(uAnimal.zw, vec2(0.01)));
    float trod = smoothstep(0.55, 0.95, e); // trodden down under the body
    float tall = uHeight * iScale * mix(0.25, 1.0, trod);
    p.x *= (1.0 - h * 0.9);              // taper to a point
    p.y *= tall;
    float c = cos(iRot), s = sin(iRot);
    p = vec3(c * p.x, p.y, s * p.x);
    // wind: two slow waves crossing the field
    float w = sin(uTime * 1.6 + iOffset.x * 2.1 + iOffset.z * 1.3) * 0.6 + sin(uTime * 0.7 + iOffset.x * 0.8 - iOffset.z * 0.5) * 0.4;
    // each blade leans its own way a little, and the wind adds a gentle sway
    vec2 lean = vec2(cos(iRot * 3.7), sin(iRot * 2.9)) * 0.25;
    vec2 bend = lean + vec2(0.45, 0.2) * (0.2 + 0.22 * w);
    bend += vec2(sin(uTime * 7.0 + iOffset.z * 9.0), cos(uTime * 6.0 + iOffset.x * 8.0)) * 0.12 * uStir;
    // pushed away round the animal and under the finger / mouse
    float near = smoothstep(1.35, 0.85, e);
    bend += normalize(d + 1e-4) * near * 0.9;
    vec2 dp = iOffset.xz - uPointer.xy;
    float pp = smoothstep(0.32, 0.0, length(dp)) * uPointer.z;
    bend += normalize(dp + 1e-4) * pp * 1.4;
    float k = h * h * tall;
    p.xz += bend * k;
    p.y -= length(bend) * k * 0.35;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(iOffset + p, 1.0);
  }
`;
const GRASS_FRAG = /* glsl */ `
  varying float vH;
  varying float vShade;
  void main() {
    // dark, shaded roots to sunlit tips; each blade a little different
    vec3 root = vec3(0.10, 0.20, 0.06);
    vec3 mid = vec3(0.24, 0.42, 0.12);
    vec3 tip = vec3(0.52, 0.66, 0.22);
    vec3 col = vH < 0.5 ? mix(root, mid, vH * 2.0) : mix(mid, tip, (vH - 0.5) * 2.0);
    col *= vShade;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function makeGrass(count: number, radius: number) {
  const blade = new THREE.PlaneGeometry(0.018, 1, 1, 4);
  blade.translate(0, 0.5, 0);
  const g = new THREE.InstancedBufferGeometry();
  g.index = blade.index;
  g.setAttribute("position", blade.getAttribute("position"));
  g.instanceCount = count;
  const off = new Float32Array(count * 3);
  const sc = new Float32Array(count);
  const rot = new Float32Array(count);
  const sh = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = radius * Math.sqrt(Math.random());
    const a = Math.random() * Math.PI * 2;
    off[i * 3] = Math.cos(a) * r;
    off[i * 3 + 2] = Math.sin(a) * r;
    // shorter towards the rim so the patch fades out
    sc[i] = (0.55 + Math.random() * 0.7) * (1 - Math.pow(r / radius, 2.5) * 0.85);
    rot[i] = Math.random() * Math.PI;
    sh[i] = 0.75 + Math.random() * 0.45;
  }
  g.setAttribute("iOffset", new THREE.InstancedBufferAttribute(off, 3));
  g.setAttribute("iScale", new THREE.InstancedBufferAttribute(sc, 1));
  g.setAttribute("iRot", new THREE.InstancedBufferAttribute(rot, 1));
  g.setAttribute("iShade", new THREE.InstancedBufferAttribute(sh, 1));
  const uniforms = {
    uTime: { value: 0 },
    uHeight: { value: 0.085 },
    uAnimal: { value: new THREE.Vector4(0, 0, 0.6, 0.25) },
    uPointer: { value: new THREE.Vector3(99, 99, 0) },
    uStir: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: GRASS_VERT, fragmentShader: GRASS_FRAG, uniforms, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

// ---------- manger (khurli) with Fatty Fat, and the 3D bori ----------
function makeManger(height: number) {
  const grp = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ color: 0xb8a88f, roughness: 0.95 });
  const w = 0.34, d = 0.95, t = 0.05;
  const box = (sx: number, sy: number, sz: number, x: number, y: number, z: number, m: THREE.Material) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m);
    b.position.set(x, y, z);
    b.castShadow = true;
    b.receiveShadow = true;
    grp.add(b);
  };
  box(w, height * 0.55, d, 0, height * 0.275, 0, wall); // base
  box(t, height * 0.45, d, -w / 2 + t / 2, height * 0.775, 0, wall); // near wall
  box(t, height * 0.45, d, w / 2 - t / 2, height * 0.775, 0, wall); // far wall
  box(w, height * 0.45, t, 0, height * 0.775, -d / 2 + t / 2, wall);
  box(w, height * 0.45, t, 0, height * 0.775, d / 2 - t / 2, wall);
  // the feed: a heaped bed of Fatty Fat
  const feedGeo = new THREE.PlaneGeometry(w - 2 * t, d - 2 * t, 12, 24);
  const pos = feedGeo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / ((w - 2 * t) / 2);
    const y = pos.getY(i) / ((d - 2 * t) / 2);
    pos.setZ(i, (1 - x * x) * (1 - y * y) * 0.05 + Math.random() * 0.012);
  }
  feedGeo.computeVertexNormals();
  const feed = new THREE.Mesh(feedGeo, new THREE.MeshStandardMaterial({ color: 0x9a6b35, roughness: 1 }));
  feed.rotation.x = -Math.PI / 2;
  feed.position.y = height * 0.86;
  feed.receiveShadow = true;
  grp.add(feed);
  return grp;
}

/** Dust puff for the bori's thud: soft points that spread out and fade. */
function makeDust() {
  const n = 46;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  const vel: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.35 + Math.random() * 0.6;
    vel.push(new THREE.Vector3(Math.cos(a) * sp, 0.25 + Math.random() * 0.5, Math.sin(a) * sp));
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xcdb98f, size: 0.05, transparent: true, opacity: 0, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  let t = -1;
  return {
    pts,
    burst() {
      t = 0;
    },
    update(dt: number) {
      if (t < 0) return;
      t += dt;
      const life = 0.9;
      const k = Math.min(1, t / life);
      for (let i = 0; i < n; i++) {
        const v = vel[i];
        pos[i * 3] = v.x * t * (1 - k * 0.4);
        pos[i * 3 + 1] = Math.max(0.01, v.y * t - 0.25 * t * t);
        pos[i * 3 + 2] = v.z * t * (1 - k * 0.4);
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = 0.55 * (1 - k);
      mat.size = 0.05 + 0.08 * k;
      if (k >= 1) t = -1;
    },
  };
}

export default function AnimalViewer({
  animal,
  weight,
  walking = false,
  appetite = 1,
  label,
}: {
  animal: AnimalKey;
  weight: number;
  walking?: boolean;
  /** 0.4..1.6: how keenly it eats (from the daily gain aimed for) */
  appetite?: number;
  label: string;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const target = useRef(weight);
  const walkRef = useRef(walking);
  const appRef = useRef(appetite);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  target.current = weight;
  walkRef.current = walking;
  appRef.current = appetite;

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const info = ANIMALS[animal];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 640;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setState("error");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "pan-y";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6b5a3e, 1.4));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(3, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
    sun.shadow.camera.updateProjectionMatrix();
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xffe2b8, 0.8);
    fill.position.set(-4, 2, -3);
    scene.add(fill);

    // soil, shadow catcher, grass
    const R = 2.3;
    // grass-green ground under the blades (so gaps read as grass), fading out at the edge
    const fade = document.createElement("canvas");
    fade.width = fade.height = 128;
    const fc = fade.getContext("2d")!;
    const grd = fc.createRadialGradient(64, 64, 20, 64, 64, 64);
    grd.addColorStop(0, "#fff");
    grd.addColorStop(0.7, "#fff");
    grd.addColorStop(1, "#000");
    fc.fillStyle = grd;
    fc.fillRect(0, 0, 128, 128);
    const soil = new THREE.Mesh(
      new THREE.CircleGeometry(R + 0.3, 64),
      new THREE.MeshStandardMaterial({ color: 0x3f5424, roughness: 1, transparent: true, alphaMap: new THREE.CanvasTexture(fade), depthWrite: false }),
    );
    soil.rotation.x = -Math.PI / 2;
    soil.receiveShadow = true;
    scene.add(soil);
    // dense enough that no bare soil shows between blades
    const grass = makeGrass(small ? 16000 : 28000, R);
    scene.add(grass.mesh);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.autoRotate = false; // steady side view; the farmer can turn it
    controls.addEventListener("start", () => (controls.autoRotate = false));

    // Holder scaled by weight; animal and manger inside scale together.
    const holder = new THREE.Group();
    scene.add(holder);
    const manger = new THREE.Group();
    const boriRoot = new THREE.Group();
    const boriBody = new THREE.Group();
    boriRoot.add(boriBody);
    const dust = makeDust();
    // drop state: height, speed, bounces left, squash and wobble
    const drop = { y: 0, v: 0, bounces: 0, active: false, squash: 0, wobble: 0 };
    const dropBori = () => {
      if (drop.active) return;
      Object.assign(drop, { y: 0.85, v: 0, bounces: 2, active: true, squash: 0, wobble: (Math.random() - 0.5) * 0.5 });
    };
    let mixer: THREE.AnimationMixer | null = null;
    const actions: Record<string, THREE.AnimationAction> = {};
    const morphs: { inf: number[]; fat: number; lean: number }[] = [];
    let current: THREE.AnimationAction | null = null;
    let idleIdx = 0;
    let busy = false;
    let mode: "idle" | "eat" = "idle";
    let modeLeft = 3;
    let size = sizeFor(target.current);
    let shape = shapeFor(target.current);
    let half = { x: 0.6, z: 0.25 };

    const play = (name: string, fade = 0.5, once = false) => {
      const next = actions[name];
      if (!next || next === current) return;
      next.reset();
      next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
      next.clampWhenFinished = once;
      next.enabled = true;
      next.play();
      if (current) current.crossFadeTo(next, fade, false);
      current = next;
    };
    const idleName = () => info.idle[idleIdx % info.idle.length];

    const s600 = sizeFor(MAX_KG);
    // Three-quarter view of the animal and the manger in front of it. The
    // distance is worked out from the view's shape so the heaviest animal,
    // the manger and the bori always fit, on a phone as on a desktop.
    const viewDir = new THREE.Vector3(1.6, 1.2, 3.6).normalize();
    const frame = () => {
      const vfov = THREE.MathUtils.degToRad(camera.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
      const sceneW = 3.9 * s600; // rump of a 600 kg animal to the far side of the bori
      const sceneH = 1.9 * s600;
      const dist = Math.max(sceneW / 2 / Math.tan(hfov / 2), sceneH / 2 / Math.tan(vfov / 2)) * 1.05;
      controls.target.set(0.4 * s600, 0.6 * s600, 0);
      camera.position.copy(controls.target).addScaledVector(viewDir, dist);
      controls.minDistance = dist * 0.55;
      controls.maxDistance = dist * 1.4;
      controls.update();
    };

    const loader = new GLTFLoader();
    loader.load(
      info.url,
      async (gltf) => {
        const model = gltf.scene;
        model.rotation.y = info.rotY;
        model.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          m.castShadow = true;
          m.frustumCulled = false; // skinned bounds don't follow the bones
          const dict = m.morphTargetDictionary;
          if (dict && m.morphTargetInfluences && dict.Fat !== undefined && dict.Lean !== undefined) {
            morphs.push({ inf: m.morphTargetInfluences, fat: dict.Fat, lean: dict.Lean });
          }
        });
        // Normalise: about 1.45 tall, feet on the ground, centred, head towards +X.
        // Measure the posed (skinned) body: the Blender export keeps the mesh in
        // bind space with the size on the armature, so plain bounds are wrong.
        model.updateMatrixWorld(true);
        model.traverse((o) => {
          const sm = o as THREE.SkinnedMesh;
          if (sm.isSkinnedMesh) sm.skeleton.update();
        });
        const box = new THREE.Box3().setFromObject(model, true);
        const dim = box.getSize(new THREE.Vector3());
        const k = 1.45 / dim.y;
        model.scale.setScalar(k);
        const c = box.getCenter(new THREE.Vector3());
        model.position.set(-c.x * k, -box.min.y * k, -c.z * k);
        holder.add(model);
        half = { x: (dim.x * k) / 2, z: (dim.z * k) / 2 };
        // Manger (top at about 40% of a 400 kg animal's height) and the bori stay
        // their real size; only the animal grows. They move to stay at its head.
        scene.add(manger);
        manger.add(makeManger(1.45 * 0.4));
        // The 40 kg bori (modelled in Blender, public/models/bori.glb), print
        // turned towards the camera. Tap it and it drops with a thud.
        boriRoot.position.set(0.45, 0, 0.62);
        boriRoot.rotation.y = 0.55;
        boriRoot.add(dust.pts);
        manger.add(boriRoot);
        loader.load("/models/bori.glb", (g) => {
          g.scene.scale.setScalar(0.9); // 0.70 m bag in scene units
          g.scene.traverse((o) => {
            const m = o as THREE.Mesh;
            if (m.isMesh) {
              m.castShadow = true;
              m.receiveShadow = true;
            }
          });
          boriBody.add(g.scene);
        });

        mixer = new THREE.AnimationMixer(model);
        for (const clip of gltf.animations) actions[nameOf(clip)] = mixer.clipAction(clip);
        mixer.addEventListener("finished", () => {
          busy = false;
          play(walkRef.current && info.walk ? info.walk : idleName(), 0.5);
        });
        mixer.addEventListener("loop", (e) => {
          if (busy || mode !== "idle" || walkRef.current || info.idle.length < 2) return;
          if (info.idle.includes(nameOf(e.action.getClip()))) {
            idleIdx++;
            play(idleName(), 0.6);
          }
        });
        if (!reduce) play(idleName(), 0);
        setState("ready");
      },
      undefined,
      () => setState("error"),
    );

    const tap = () => {
      if (!mixer || busy || !actions[info.tap]) return;
      busy = true;
      controls.autoRotate = false;
      play(info.tap, 0.3, true);
    };

    // Pointer: tap on the animal plays its move; moving over the grass parts it.
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    let pointerStrength = 0;
    let downAt = { x: 0, y: 0, t: 0 };
    const setPtr = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
    };
    const onMove = (e: PointerEvent) => {
      setPtr(e);
      if (ray.ray.intersectPlane(groundPlane, hit)) {
        grass.uniforms.uPointer.value.set(hit.x, hit.z, 1);
        pointerStrength = 1;
      }
    };
    const onDown = (e: PointerEvent) => {
      downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
      onMove(e);
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6 || performance.now() - downAt.t > 400) return;
      setPtr(e);
      if (ray.intersectObject(boriBody, true).length) dropBori();
      else if (ray.intersectObject(holder, true).length) tap();
    };
    const cv = renderer.domElement;
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      cv.style.width = "100%";
      cv.style.height = "100%";
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      frame();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const clock = new THREE.Clock();
    let walkingNow = false;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      const kg = target.current;
      const app = Math.min(1.6, Math.max(0.4, appRef.current));
      // size and body shape ease toward the weight; a slow breath rides on top
      const ease = reduce ? 1 : 1 - Math.exp(-dt * 3);
      size += (sizeFor(kg) - size) * ease;
      shape += (shapeFor(kg) - shape) * ease;
      holder.scale.setScalar(size);
      manger.position.set(half.x * size - 0.02, 0, 0);
      const breath = reduce ? 0 : Math.sin(clock.elapsedTime * (1.2 + 0.6 * speedFor(kg))) * 0.08;
      const fatV = Math.max(0, shape) + Math.max(0, breath);
      const leanV = Math.max(0, -shape) + Math.max(0, -breath) * 0.5;
      for (const m of morphs) {
        m.inf[m.fat] = Math.min(1, fatV);
        m.inf[m.lean] = Math.min(1, leanV);
      }
      // behaviour: walk while changing size, otherwise idle <-> eat at the manger
      if (mixer && !busy && !reduce) {
        if (walkRef.current !== walkingNow) {
          walkingNow = walkRef.current;
          if (walkingNow && info.walk) play(info.walk, 0.5);
          else if (!walkingNow) play(mode === "eat" ? info.eat : idleName(), 0.5);
        }
        if (!walkingNow) {
          modeLeft -= dt;
          if (modeLeft <= 0) {
            mode = mode === "idle" ? "eat" : "idle";
            // keener eaters (more gain aimed for) eat longer and rest less
            modeLeft = mode === "eat" ? (4 + Math.random() * 2) * app : (3 + Math.random() * 3) / app;
            play(mode === "eat" ? info.eat : idleName(), 0.8);
          }
        }
        mixer.timeScale = speedFor(kg) * (mode === "eat" ? 0.85 + 0.25 * app : 1);
      }
      mixer?.update(dt);
      // bori drop: fall, thud, two small bounces, squash and settle
      if (drop.active) {
        drop.v -= 9.0 * dt;
        drop.y += drop.v * dt;
        if (drop.y <= 0) {
          drop.y = 0;
          if (Math.abs(drop.v) > 0.6) {
            if (drop.bounces === 2) {
              dust.burst();
              const wp = boriRoot.getWorldPosition(new THREE.Vector3());
              grass.uniforms.uPointer.value.set(wp.x, wp.z, 1);
              pointerStrength = 1;
            }
            drop.squash = Math.min(0.18, Math.abs(drop.v) * 0.04);
          }
          if (drop.bounces > 0) {
            drop.v = -drop.v * 0.3;
            drop.bounces--;
          } else {
            drop.active = false;
            drop.v = 0;
          }
        }
      }
      drop.squash *= Math.exp(-dt * 10);
      drop.wobble *= Math.exp(-dt * 3);
      boriBody.position.y = drop.y;
      boriBody.scale.set(1 + drop.squash * 0.5, 1 - drop.squash, 1 + drop.squash * 0.5);
      boriBody.rotation.z = drop.wobble * Math.sin(clock.elapsedTime * 14) * (drop.active ? 1 : 0.5);
      dust.update(dt);
      // grass: wind, the animal's footprint, the pointer, a rustle while it moves
      grass.uniforms.uTime.value = clock.elapsedTime;
      grass.uniforms.uAnimal.value.set(0, 0, half.x * size, half.z * size * 1.4);
      pointerStrength = Math.max(0, pointerStrength - dt * 0.8);
      grass.uniforms.uPointer.value.z = pointerStrength;
      const stirTo = walkingNow || busy ? 1 : mode === "eat" ? 0.3 : 0;
      grass.uniforms.uStir.value += (stirTo - grass.uniforms.uStir.value) * Math.min(1, dt * 3);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointerup", onUp);
      controls.dispose();
      mixer?.stopAllAction();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          for (const mat of mats) {
            for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
            mat.dispose();
          }
        }
      });
      renderer.dispose();
      cv.remove();
    };
  }, [animal]);

  return (
    <div ref={mount} className="relative h-full w-full" aria-label={label} role="img">
      {state !== "ready" && (
        <div className="absolute inset-0 grid place-items-center text-sm text-st-variant">
          {state === "loading" ? <span className="size-8 animate-spin rounded-full border-4 border-st-primary-fixed border-t-st-primary" /> : "3D"}
        </div>
      )}
    </div>
  );
}
