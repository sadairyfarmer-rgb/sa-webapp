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
// Models (public/models, all CC BY 4.0, credited on the page): the grey zebu
// bull has its own skeleton and 4 clips plus a Blender "Eat"; the red bull and
// the brown cow got a small neck/head rig with "Eat" and "Idle" in Blender.

export type AnimalKey = "zebu" | "red" | "cow";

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
  zebu: {
    url: "/models/zebu-bull.glb",
    rotY: -Math.PI / 2,
    idle: ["Base Layer.001", "Base Layer.002"],
    eat: "Eat",
    tap: "Base Layer.004",
    walk: "Base Layer.003",
    credit: { title: "Zebu Bull", by: "Mily", url: "https://sketchfab.com/3d-models/zebu-bull-8de29dda35fb4b4296a60908c9ff97c4" },
  },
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
    vec2 bend = vec2(0.55, 0.25) * (0.35 + 0.3 * w);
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
    vec3 root = vec3(0.24, 0.36, 0.12);
    vec3 tip = vec3(0.62, 0.74, 0.30);
    vec3 col = mix(root, tip, vH) * vShade;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function makeGrass(count: number, radius: number) {
  const blade = new THREE.PlaneGeometry(0.022, 1, 1, 4);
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
    sc[i] = (0.6 + Math.random() * 0.6) * (1 - Math.pow(r / radius, 3) * 0.7);
    rot[i] = Math.random() * Math.PI;
    sh[i] = 0.8 + Math.random() * 0.35;
  }
  g.setAttribute("iOffset", new THREE.InstancedBufferAttribute(off, 3));
  g.setAttribute("iScale", new THREE.InstancedBufferAttribute(sc, 1));
  g.setAttribute("iRot", new THREE.InstancedBufferAttribute(rot, 1));
  g.setAttribute("iShade", new THREE.InstancedBufferAttribute(sh, 1));
  const uniforms = {
    uTime: { value: 0 },
    uHeight: { value: 0.15 },
    uAnimal: { value: new THREE.Vector4(0, 0, 0.6, 0.25) },
    uPointer: { value: new THREE.Vector3(99, 99, 0) },
    uStir: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: GRASS_VERT, fragmentShader: GRASS_FRAG, uniforms, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

// ---------- manger (khurli) with Fatty Fat, and the bag ----------
function makeManger(height: number, bagTex: THREE.Texture | null) {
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
  // the 40 kg bag, standing beside the manger, photo on the front and back
  if (bagTex) {
    const img = bagTex.image as { width: number; height: number } | undefined;
    const bh = height * 1.25;
    const bw = img ? (bh * img.width) / img.height : bh * 0.88;
    const front = new THREE.MeshStandardMaterial({ map: bagTex, transparent: true, alphaTest: 0.5, roughness: 0.8 });
    const bag = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), front);
    bag.material.side = THREE.DoubleSide;
    bag.position.set(0.1, bh / 2, d / 2 + bw * 0.45);
    bag.rotation.y = Math.PI / 2 - 0.5;
    bag.castShadow = true;
    grp.add(bag);
  }
  return grp;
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
    const R = 2.6;
    const soil = new THREE.Mesh(new THREE.CircleGeometry(R + 0.15, 64), new THREE.MeshStandardMaterial({ color: 0x8c7a55, roughness: 1 }));
    soil.rotation.x = -Math.PI / 2;
    soil.receiveShadow = true;
    scene.add(soil);
    const grass = makeGrass(small ? 3500 : 7000, R);
    scene.add(grass.mesh);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minDistance = 2.4;
    controls.maxDistance = 7;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 0.5;
    controls.addEventListener("start", () => (controls.autoRotate = false));

    // Holder scaled by weight; animal and manger inside scale together.
    const holder = new THREE.Group();
    scene.add(holder);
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
    camera.position.set(3.0 * s600, 1.45 * s600, 4.0 * s600);
    controls.target.set(0.25 * s600, 0.65 * s600, 0);
    controls.update();

    const loader = new GLTFLoader();
    const bagPromise = new THREE.TextureLoader().loadAsync("/products/fatty-fat-cutout.webp").then(
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      },
      () => null,
    );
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
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const dim = box.getSize(new THREE.Vector3());
        const k = 1.45 / dim.y;
        model.scale.setScalar(k);
        const c = box.getCenter(new THREE.Vector3());
        model.position.set(-c.x * k, -box.min.y * k, -c.z * k);
        holder.add(model);
        half = { x: (dim.x * k) / 2, z: (dim.z * k) / 2 };
        // Manger just in front of the head, top at about 40% of the height.
        const manger = makeManger(1.45 * 0.4, await bagPromise);
        manger.position.set(half.x + 0.2, 0, 0);
        holder.add(manger);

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
      if (ray.intersectObject(holder, true).length) tap();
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
