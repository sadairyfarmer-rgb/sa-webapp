'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import {
  AtmosphereMode,
  JOURNEY_STEPS,
  Language,
  OVERVIEW_CAMERA,
  evaluateTruckPose,
  timelineToStepIndex,
} from '../scene/journeyLogic';
import { buildKarachiFeedWorld } from '../scene/karachiModels';

export interface KarachiFeedCanvasProps {
  timeline: number;
  isPlaying: boolean;
  isOverview: boolean;
  atmosphere: AtmosphereMode;
  language: Language;
  cameraRequestNonce: number;
  onTimelineAdvance: (nextT: number) => void;
  onSelectStep: (stepIndex: number) => void;
  onWebGlFallback?: (failed: boolean) => void;
}

// Pre-allocated scratch math objects (zero GC in animation loop)
const _projVec = new THREE.Vector3();
const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function KarachiFeedCanvas({
  timeline,
  isPlaying,
  isOverview,
  atmosphere,
  language,
  cameraRequestNonce,
  onTimelineAdvance,
  onSelectStep,
  onWebGlFallback,
}: KarachiFeedCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Mutable refs so React UI updates never tear down the WebGLRenderer
  const stateRef = useRef({
    timeline,
    isPlaying,
    isOverview,
    atmosphere,
    onTimelineAdvance,
    onSelectStep,
  });
  stateRef.current = {
    timeline,
    isPlaying,
    isOverview,
    atmosphere,
    onTimelineAdvance,
    onSelectStep,
  };

  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: true,
    pos: new THREE.Vector3(
      JOURNEY_STEPS[0].cameraPos.x,
      JOURNEY_STEPS[0].cameraPos.y,
      JOURNEY_STEPS[0].cameraPos.z
    ),
    target: new THREE.Vector3(
      JOURNEY_STEPS[0].cameraTarget.x,
      JOURNEY_STEPS[0].cameraTarget.y,
      JOURNEY_STEPS[0].cameraTarget.z
    ),
  });

  // Trigger smooth camera glide when user clicks a step, overview, or nav link
  useEffect(() => {
    if (isOverview) {
      // Drone view. On a tall phone screen the drone pulls back along the same
      // line so the whole site still fits the narrow width.
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const k = aspect < 1 ? Math.min(1.8, 0.8 / aspect) : 1;
      const p = OVERVIEW_CAMERA.position;
      const t = OVERVIEW_CAMERA.target;
      cameraGoalRef.current.pos.set(t.x + (p.x - t.x) * k, t.y + (p.y - t.y) * k, t.z + (p.z - t.z) * k);
      cameraGoalRef.current.target.set(t.x, t.y, t.z);
      cameraGoalRef.current.active = true;
      return;
    }
    const stepIdx = timelineToStepIndex(timeline);
    const step = JOURNEY_STEPS[stepIdx];
    cameraGoalRef.current.pos.set(step.cameraPos.x, step.cameraPos.y, step.cameraPos.z);
    cameraGoalRef.current.target.set(
      step.cameraTarget.x,
      step.cameraTarget.y,
      step.cameraTarget.z
    );
    cameraGoalRef.current.active = true;
  }, [isOverview, cameraRequestNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGlFallback?.(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap; // PCFSoftShadowMap was removed in three r187
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0xd8cfc2, 0.0044);
    scene.fog = fog;
    scene.background = new THREE.Color(0xcbd7df);

    // Studio environment reflections via RoomEnvironment (all devices)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Procedural atmospheric Sky
    const sky = new Sky();
    sky.scale.setScalar(1000);
    scene.add(sky);

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || window.innerWidth) /
        (container.clientHeight || window.innerHeight),
      0.5,
      450
    );
    camera.position.copy(cameraGoalRef.current.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(cameraGoalRef.current.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.465;
    controls.minPolarAngle = 0.16;
    controls.minDistance = 8;
    // Phones (tall screens) may pinch out further to see the whole site.
    const maxDistanceFor = (w: number, h: number) => (w < h ? 130 : 78);
    controls.maxDistance = maxDistanceFor(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );

    // Map-style touch: one finger slides across the ground like a map (no
    // accidental spinning), two fingers pinch to zoom and twist to rotate.
    controls.screenSpacePanning = false;
    controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };

    const onControlStart = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Warm/Cool Karachi Outdoor Lighting Rig (1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xa7d8f0, 0x9c7b56, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    sunLight.position.set(28, 42, 26);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 140;
    const d = 46;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x9ec5e6, 0.55);
    rimLight.position.set(-28, 18, -24);
    scene.add(rimLight);

    // Build full realistic Karachi world
    const world = buildKarachiFeedWorld(renderer);
    scene.add(world.root);

    // Apply climate & time-of-day preset (Noon, Golden Hour, Monsoon Rain, Loo Dust, Night Shift)
    const applyAtmosphere = (mode: AtmosphereMode) => {
      const uniforms = sky.material.uniforms;
      const sunVec = new THREE.Vector3();

      const isNight = mode === 'night';
      const isRain = mode === 'monsoon';
      const isDust = mode === 'dust';

      // Toggle climate particles & night sky objects
      world.rainSystem.visible = isRain;
      world.dustSystem.visible = isDust;
      world.starField.visible = isNight;
      world.moonMesh.visible = isNight;
      world.truckBeamGroup.visible = isNight;

      // Toggle floodlights & emissives
      const lightIntensities = [68, 28, 72, 60, 48, 58];
      world.nightLights.forEach((pt, idx) => {
        pt.intensity = isNight ? lightIntensities[idx] ?? 42 : 0;
      });
      world.nightLampMat.emissiveIntensity = isNight ? 3.8 : 0;
      world.millWindowMat.emissiveIntensity = isNight ? 1.35 : 0;
      world.truckLampMat.emissiveIntensity = isNight ? 3.2 : 0.45;

      // Wet tarmac & compound puddle sheen during Karachi Monsoon
      world.roadMat.roughness = isRain ? 0.22 : 0.88;
      world.roadMat.metalness = isRain ? 0.16 : 0.04;
      world.yardMat.roughness = isRain ? 0.34 : 0.9;

      if (mode === 'night') {
        sky.visible = false;
        scene.background = new THREE.Color(0x040812);
        scene.environmentIntensity = 0.07;

        sunLight.position.set(-28, 36, -34);
        sunLight.color.setHex(0x5274ab);
        sunLight.intensity = 0.18;
        hemiLight.color.setHex(0x162442);
        hemiLight.groundColor.setHex(0x070a12);
        hemiLight.intensity = 0.14;
        rimLight.color.setHex(0x284775);
        rimLight.intensity = 0.1;
        fog.color.setHex(0x050914);
        fog.density = 0.0085;
        renderer.toneMappingExposure = 0.94;
      } else if (mode === 'monsoon') {
        sky.visible = false;
        scene.background = new THREE.Color(0x6b7b8c);
        scene.environmentIntensity = 0.52;

        sunLight.position.set(16, 38, 22);
        sunLight.color.setHex(0xcbd5e1);
        sunLight.intensity = 0.85;
        hemiLight.color.setHex(0x8ba2b8);
        hemiLight.groundColor.setHex(0x474540);
        hemiLight.intensity = 0.85;
        rimLight.color.setHex(0x94a3b8);
        rimLight.intensity = 0.4;
        fog.color.setHex(0x748494);
        fog.density = 0.011;
        renderer.toneMappingExposure = 0.95;
      } else if (mode === 'dust') {
        sky.visible = false;
        scene.background = new THREE.Color(0xd2a874);
        scene.environmentIntensity = 0.78;

        sunLight.position.set(34, 24, 18);
        sunLight.color.setHex(0xf6c384);
        sunLight.intensity = 1.65;
        hemiLight.color.setHex(0xdfb889);
        hemiLight.groundColor.setHex(0x8c6d4a);
        hemiLight.intensity = 0.85;
        rimLight.color.setHex(0xe5b982);
        rimLight.intensity = 0.5;
        fog.color.setHex(0xd4a976);
        fog.density = 0.0115;
        renderer.toneMappingExposure = 1.0;
      } else if (mode === 'golden') {
        sky.visible = true;
        scene.environmentIntensity = 0.9;
        uniforms['turbidity'].value = 10.0;
        uniforms['rayleigh'].value = 2.6;
        uniforms['mieCoefficient'].value = 0.012;
        uniforms['mieDirectionalG'].value = 0.84;
        const phi = THREE.MathUtils.degToRad(90 - 11);
        const theta = THREE.MathUtils.degToRad(128);
        sunVec.setFromSphericalCoords(1, phi, theta);
        uniforms['sunPosition'].value.copy(sunVec);

        sunLight.position.copy(sunVec).multiplyScalar(65);
        sunLight.color.setHex(0xffc785);
        sunLight.intensity = 2.45;
        hemiLight.color.setHex(0xf3be8d);
        hemiLight.groundColor.setHex(0x6e523a);
        hemiLight.intensity = 0.72;
        rimLight.color.setHex(0x9ec5e6);
        rimLight.intensity = 0.55;
        fog.color.setHex(0xd6b48e);
        fog.density = 0.0052;
        renderer.toneMappingExposure = 1.05;
      } else {
        sky.visible = true;
        scene.environmentIntensity = 1.0;
        uniforms['turbidity'].value = 7.2;
        uniforms['rayleigh'].value = 1.75;
        uniforms['mieCoefficient'].value = 0.007;
        uniforms['mieDirectionalG'].value = 0.78;
        const phi = THREE.MathUtils.degToRad(90 - 42);
        const theta = THREE.MathUtils.degToRad(142);
        sunVec.setFromSphericalCoords(1, phi, theta);
        uniforms['sunPosition'].value.copy(sunVec);

        sunLight.position.copy(sunVec).multiplyScalar(65);
        sunLight.color.setHex(0xfff4df);
        sunLight.intensity = 2.35;
        hemiLight.color.setHex(0xa8d5ee);
        hemiLight.groundColor.setHex(0x9a7a56);
        hemiLight.intensity = 0.86;
        rimLight.color.setHex(0x9ec5e6);
        rimLight.intensity = 0.55;
        fog.color.setHex(0xd8cfc2);
        fog.density = 0.0042;
        renderer.toneMappingExposure = 1.08;
      }
    };

    let lastAppliedAtm: AtmosphereMode | null = null;
    applyAtmosphere(stateRef.current.atmosphere);
    lastAppliedAtm = stateRef.current.atmosphere;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on click (without triggering when user dragged OrbitControls)
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      for (const entry of world.clickables) {
        const hits = _raycaster.intersectObject(entry.object, true);
        if (hits.length > 0) {
          stateRef.current.onSelectStep(entry.stepIndex);
          break;
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      onWebGlFallback?.(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      controls.maxDistance = maxDistanceFor(w, h);
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software-WebGL afterDraw pacing
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastStepReported = timelineToStepIndex(stateRef.current.timeline);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const rawDt = Math.max(0.001, (now - lastTime) / 1000);
      const dt = Math.min(0.1, rawDt);
      const camDt = Math.min(0.35, rawDt);
      lastTime = now;
      elapsed += dt;

      const s = stateRef.current;

      if (s.atmosphere !== lastAppliedAtm) {
        applyAtmosphere(s.atmosphere);
        lastAppliedAtm = s.atmosphere;
      }

      // Advance timeline smoothly if playing
      let t = s.timeline;
      if (s.isPlaying) {
        t = t + dt * 0.036;
        if (t > 1) t = 0;
        s.onTimelineAdvance(t);

        const nextStep = timelineToStepIndex(t);
        if (nextStep !== lastStepReported) {
          lastStepReported = nextStep;
          if (!s.isOverview) {
            const targetStep = JOURNEY_STEPS[nextStep];
            cameraGoalRef.current.pos.set(
              targetStep.cameraPos.x,
              targetStep.cameraPos.y,
              targetStep.cameraPos.z
            );
            cameraGoalRef.current.target.set(
              targetStep.cameraTarget.x,
              targetStep.cameraTarget.y,
              targetStep.cameraTarget.z
            );
            cameraGoalRef.current.active = true;
          }
        }
      } else {
        lastStepReported = timelineToStepIndex(t);
      }

      // Smooth damped camera transitions
      if (cameraGoalRef.current.active) {
        _goalPos.copy(cameraGoalRef.current.pos);
        _goalTarget.copy(cameraGoalRef.current.target);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _goalPos.x, 7.5, camDt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _goalPos.y, 7.5, camDt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _goalPos.z, 7.5, camDt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _goalTarget.x, 8.0, camDt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _goalTarget.y, 8.0, camDt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _goalTarget.z, 8.0, camDt);

        if (
          camera.position.distanceTo(_goalPos) < 0.08 &&
          controls.target.distanceTo(_goalTarget) < 0.05
        ) {
          cameraGoalRef.current.active = false;
        }
      }

      controls.update();

      // Keep the view over the site: sliding stops at its edges (camera and
      // target move together, so the angle never changes).
      const clampedX = THREE.MathUtils.clamp(controls.target.x, -36, 42);
      const clampedZ = THREE.MathUtils.clamp(controls.target.z, -22, 30);
      if (clampedX !== controls.target.x || clampedZ !== controls.target.z) {
        camera.position.x += clampedX - controls.target.x;
        camera.position.z += clampedZ - controls.target.z;
        controls.target.x = clampedX;
        controls.target.z = clampedZ;
      }

      // Update Bedford Truck along Karachi route (Ackermann heading + steering + suspension)
      const truckPose = evaluateTruckPose(t);
      world.truckGroup.position.set(truckPose.x, truckPose.y, truckPose.z);
      world.truckGroup.rotation.y = truckPose.yaw;

      // Damped leaf-spring suspension roll/pitch + subtle diesel idle vibration
      world.truckChassisBody.rotation.x = THREE.MathUtils.damp(
        world.truckChassisBody.rotation.x,
        -truckPose.bodyRoll,
        8,
        dt
      );
      world.truckChassisBody.rotation.z = THREE.MathUtils.damp(
        world.truckChassisBody.rotation.z,
        truckPose.bodyPitch,
        8,
        dt
      );
      world.truckChassisBody.position.y = Math.sin(elapsed * 26) * 0.005;

      // Front axle kingpin steering angle
      for (let pi = 0; pi < world.truckFrontSteerPivots.length; pi++) {
        world.truckFrontSteerPivots[pi].rotation.y = THREE.MathUtils.damp(
          world.truckFrontSteerPivots[pi].rotation.y,
          truckPose.steerAngle,
          10,
          dt
        );
      }

      // Deterministic true-rolling wheel rotation proportional to world distance traveled
      const wheelRollAngle = -truckPose.distanceTraveled / 0.48;
      for (let wi = 0; wi < world.truckWheels.length; wi++) {
        world.truckWheels[wi].rotation.y = wheelRollAngle;
      }

      world.truckRawCargo.visible = truckPose.carryingRawSacks;

      world.truckFeedBagRows.forEach((rowGrp, idx) => {
        const threshold = (idx + 0.15) / world.truckFeedBagRows.length;
        rowGrp.visible = truckPose.carryingFeedBags && truckPose.loadedBagFraction >= threshold;
      });

      // Animate conveyor SA 40kg boris riding flush on inclined belt
      world.conveyorBags.forEach((bag, idx) => {
        const phase = (elapsed * 0.28 + idx * 0.25) % 1;
        const z = 0.3 + phase * 4.6;
        const y = 1.14 - (z - 2.4) * Math.tan(0.16);
        bag.position.set(0, y, z);
        bag.rotation.x = 0.16;
      });

      // Hammer-mill cooling flywheel rotation (faster during Step 3)
      const activeStep = timelineToStepIndex(t);
      const millSpeed = activeStep === 2 ? 4.5 : 1.4;
      world.millFlywheel.rotation.x += millSpeed * dt;

      // Lab verification beacon intensity
      world.labStatusMat.emissiveIntensity = activeStep >= 1 ? 1.1 : 0.22;
      world.labCheckGroup.rotation.y = elapsed * 0.8;

      // Nili-Ravi & Kundi buffaloes chewing & swishing tails at the Karachi Barra
      world.buffaloes.forEach((b) => {
        b.head.rotation.x = Math.sin(elapsed * 2.4 + b.phase) * 0.1;
        b.tail.rotation.z = Math.sin(elapsed * 3.1 + b.phase) * 0.22;
      });

      // Karachi coastal breeze / monsoon squall / dust storm tree sway
      const windAmp =
        s.atmosphere === 'dust' ? 0.045 : s.atmosphere === 'monsoon' ? 0.036 : 0.012;
      const windSpeed = s.atmosphere === 'dust' || s.atmosphere === 'monsoon' ? 2.6 : 1.1;
      for (let ti = 0; ti < world.swayTrees.length; ti++) {
        world.swayTrees[ti].rotation.z = Math.sin(elapsed * windSpeed + ti * 0.9) * windAmp;
      }

      // Live Monsoon Rain particle advection (zero GC)
      if (s.atmosphere === 'monsoon') {
        const posAttr = world.rainSystem.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const fall = dt * 22;
        const driftX = -dt * 3.1;
        const driftZ = dt * 1.9;
        for (let i = 0; i < arr.length; i += 6) {
          arr[i] += driftX;
          arr[i + 1] -= fall;
          arr[i + 2] += driftZ;
          arr[i + 3] += driftX;
          arr[i + 4] -= fall;
          arr[i + 5] += driftZ;
          if (arr[i + 1] < 0) {
            const resetY = 17.5 + (i % 7) * 0.15;
            arr[i] = -35 + ((i * 12.1) % 88);
            arr[i + 1] = resetY;
            arr[i + 2] = -18 + ((i * 7.9) % 48);
            arr[i + 3] = arr[i] - 0.18;
            arr[i + 4] = resetY - 1.25;
            arr[i + 5] = arr[i + 2] + 0.12;
          }
        }
        posAttr.needsUpdate = true;
      }

      // Live Karachi Loo Dust particle advection (zero GC)
      if (s.atmosphere === 'dust') {
        const posAttr = world.dustSystem.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const windX = dt * 9.5;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i] += windX;
          arr[i + 1] += Math.sin(elapsed * 2.1 + i) * dt * 0.45;
          if (arr[i] > 56) {
            arr[i] = -36;
          }
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);

      // Project 3D landmark anchors onto 2D viewport without triggering React state updates
      const width = container?.clientWidth || window.innerWidth;
      const height = container?.clientHeight || window.innerHeight;
      for (let i = 0; i < JOURNEY_STEPS.length; i++) {
        const el = labelRefs.current[i];
        if (!el) continue;
        const anchor = JOURNEY_STEPS[i].labelAnchor;
        _projVec.set(anchor.x, anchor.y, anchor.z);
        _projVec.project(camera);
        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        const sx = (_projVec.x * 0.5 + 0.5) * width;
        const sy = (-_projVec.y * 0.5 + 0.5) * height;
        if (sx < 40 || sx > width - 40 || sy < 72 || sy > height - 90) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        } else {
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      // Immediate first render so screenshot / first paint has full scene quickly
      tick();
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      world.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, []);

  const activeStepIdx = timelineToStepIndex(timeline);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#d8cfc2]">
      {/* Dedicated empty mount node for WebGL canvas */}
      <div
        ref={mountRef}
        data-testid="karachi-3d-viewport"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Projected 3D Building Markers (Accessible Native Buttons) */}
      <div
        aria-label={language === "ar" ? "مواقع المنشأة" : language === 'ur' ? 'عمارات کے نشانات' : '3D facility landmarks'}
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        {JOURNEY_STEPS.map((step, i) => {
          const isActive = !isOverview && activeStepIdx === i;
          const label = step[language].landmark;
          return (
            <button
              key={step.id}
              ref={(node) => {
                labelRefs.current[i] = node;
              }}
              type="button"
              onClick={() => onSelectStep(i)}
              style={{ opacity: 0, willChange: 'transform, opacity' }}
              className={`absolute top-0 left-0 px-3 py-1 rounded-md text-xs font-semibold tracking-tight shadow-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                language === 'ur' ? 'font-urdu' : 'font-display'
              } ${
                isActive
                  ? 'bg-[#ea580c] text-white border border-amber-200/70'
                  : 'bg-[#1c1917]/90 text-stone-100 border border-white/20 hover:bg-[#ea580c] hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
