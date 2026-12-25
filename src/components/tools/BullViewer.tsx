"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Real 3D zebu bull (bachra / bail) for the Qurbani calculator. It grows
// with the weight: overall size follows weight^(1/3) (an animal twice as
// heavy is about 26% bigger in every direction) and the body gets a little
// wider on top, so a heavier animal looks heavier, not just closer.
// Model: "Zebu Bull" by Mily on Sketchfab, CC BY 4.0, compressed to
// public/models/zebu-bull.glb (2 MB, 68 bones, 4 animations).

const MODEL_URL = "/models/zebu-bull.glb";
/** weight the model looks like at scale 1 */
const REF_KG = 400;
/** the camera is framed for the heaviest animal the bar allows */
const MAX_KG = 600;
// Clips in the file (no names, so picked by their motion):
// 001 and 002 idle with tail swish, 003 a short walk step, 004 a front-leg move.
const IDLE = ["Base Layer.001", "Base Layer.002"];
const WALK = "Base Layer.003";
const TAP = "Base Layer.004";

const sizeFor = (kg: number) => Math.cbrt(Math.max(kg, 50) / REF_KG);
const girthFor = (kg: number) => Math.pow(Math.max(kg, 50) / REF_KG, 0.12);

export default function BullViewer({ weight, walking = false, label }: { weight: number; walking?: boolean; label: string }) {
  const mount = useRef<HTMLDivElement>(null);
  const target = useRef(weight);
  const walkRef = useRef(walking);
  const tapRef = useRef<() => void>(() => {});
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  target.current = weight;
  walkRef.current = walking;

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    sun.shadow.camera.left = -3;
    sun.shadow.camera.right = 3;
    sun.shadow.camera.top = 3;
    sun.shadow.camera.bottom = -3;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xffe2b8, 0.8);
    fill.position.set(-4, 2, -3);
    scene.add(fill);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(3, 48), new THREE.ShadowMaterial({ opacity: 0.28 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 2.4;
    controls.maxDistance = 7;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 0.6;
    // Stop the slow turn once the farmer turns it themselves.
    controls.addEventListener("start", () => (controls.autoRotate = false));

    // Holder scaled by weight; the model inside is normalised once to about 1.4 m tall at REF_KG.
    const holder = new THREE.Group();
    scene.add(holder);
    let mixer: THREE.AnimationMixer | null = null;
    const actions: Record<string, THREE.AnimationAction> = {};
    let current: THREE.AnimationAction | null = null;
    let idleIdx = 0;
    let busy = false; // playing the tap move
    let size = sizeFor(target.current);
    let girth = girthFor(target.current);

    const play = (name: string, fade = 0.4, once = false) => {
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

    const frame = (kg: number) => {
      const s = sizeFor(Math.max(kg, MAX_KG));
      camera.position.set(3.2 * s, 1.5 * s, 4.2 * s);
      controls.target.set(0, 0.75 * s, 0);
      controls.update();
    };

    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        const model = gltf.scene;
        model.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.castShadow = true;
            m.frustumCulled = false; // skinned bounds don't follow the bones
          }
        });
        // Normalise: about 1.4 m at the shoulder line, feet on the ground, centred, facing the camera side.
        const box = new THREE.Box3().setFromObject(model);
        const dim = box.getSize(new THREE.Vector3());
        const k = 1.45 / dim.y;
        model.scale.setScalar(k);
        const c = box.getCenter(new THREE.Vector3());
        model.position.set(-c.x * k, -box.min.y * k, -c.z * k);
        model.rotation.y = -Math.PI / 2;
        holder.add(model);

        mixer = new THREE.AnimationMixer(model);
        for (const clip of gltf.animations) {
          const short = clip.name.split("|").pop() || clip.name;
          actions[short] = mixer.clipAction(clip);
        }
        mixer.addEventListener("finished", () => {
          busy = false;
          play(walkRef.current ? WALK : IDLE[idleIdx], 0.5);
        });
        mixer.addEventListener("loop", (e) => {
          // Alternate the two idles so it never looks like a loop.
          if (!busy && !walkRef.current && IDLE.includes((e.action.getClip().name.split("|").pop() || ""))) {
            idleIdx = (idleIdx + 1) % IDLE.length;
            play(IDLE[idleIdx], 0.6);
          }
        });
        if (!reduce) play(IDLE[0], 0);
        frame(MAX_KG);
        setState("ready");
      },
      undefined,
      () => setState("error"),
    );

    tapRef.current = () => {
      if (!mixer || busy || !actions[TAP]) return;
      busy = true;
      controls.autoRotate = false;
      play(TAP, 0.25, true);
    };

    // Tap on the bull (not a drag) plays its move.
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    let downAt = { x: 0, y: 0, t: 0 };
    const onDown = (e: PointerEvent) => (downAt = { x: e.clientX, y: e.clientY, t: performance.now() });
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6 || performance.now() - downAt.t > 400) return;
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      if (ray.intersectObject(holder, true).length) tapRef.current();
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Only draw while on screen.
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
      // Ease size and girth toward the weight.
      const ease = reduce ? 1 : 1 - Math.exp(-dt * 3);
      size += (sizeFor(target.current) - size) * ease;
      girth += (girthFor(target.current) - girth) * ease;
      holder.scale.set(size * girth, size, size);
      // Walk while growing to the Eid weight, idle otherwise.
      if (mixer && !busy && !reduce && walkRef.current !== walkingNow) {
        walkingNow = walkRef.current;
        play(walkingNow ? WALK : IDLE[idleIdx], 0.5);
      }
      mixer?.update(dt);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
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
      renderer.domElement.remove();
    };
  }, []);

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
