// The signature moment: an anatomical 3D body. Each sore spot glows, the body
// moves into the stretch that helps it, and a second click opens the class.
// Loaded in the browser only, after the page itself.

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ZoneId } from "@/content/classes";

export type BodyScene = {
  setZone(zone: ZoneId | null): void;
  setRunning(running: boolean): void;
  dispose(): void;
};

type Options = {
  canvas: HTMLCanvasElement;
  tag: HTMLElement | null; // the small label that follows the sore spot
  calm: boolean; // visitor asked for reduced motion
  onPick(zone: ZoneId): void;
};

const { degToRad: rad, clamp, damp } = THREE.MathUtils;
const SPOTS = ["neck", "shoulders", "lower-back", "hips"] as const;
type Spot = (typeof SPOTS)[number];
const LABELS: Record<Spot, string> = { neck: "Neck", shoulders: "Shoulders", "lower-back": "Lower back", hips: "Hips" };

// Bends in degrees around the body's own axes: [forward, turn, sideways].
// The body faces +z, so its left side is +x.
type Bends = Record<string, [number, number, number]>;
// focus: height the camera looks at. reach and wide: how much of the body must fit. pan: sideways shift.
type Pose = { bends: Bends; sway?: Bends; yaw: number; focus: number; reach: number; wide: number; pan: number };

const ARMS_DOWN: Bends = { LeftArm: [0, 0, -20], RightArm: [0, 0, 20] };
const POSES: Record<ZoneId | "desk", Pose> = {
  // Waiting: the end-of-day slump.
  desk: {
    bends: { Spine02: [8, 0, 0], Spine01: [9, 0, 0], Spine: [10, 0, 0], neck: [16, 0, 0], Head: [-6, 0, 0], LeftArm: [-10, 0, -20], RightArm: [-10, 0, 20] },
    sway: { Spine01: [1.2, 0, 0], Spine: [1.4, 0, 0], neck: [1.5, 0, 0] },
    yaw: 208, focus: 0.5, reach: 1.1, wide: 0.75, pan: 0,
  },
  neck: {
    bends: { ...ARMS_DOWN, neck: [4, 0, 0], Head: [2, 0, 0] },
    sway: { neck: [0, 0, 17], Head: [0, 0, 15], Spine: [0, 0, 2] },
    yaw: 196, focus: 0.8, reach: 0.58, wide: 0.78, pan: 0,
  },
  shoulders: {
    bends: { Spine: [-5, 0, 0], neck: [-3, 0, 0], LeftShoulder: [0, 0, 14], RightShoulder: [0, 0, -14], LeftArm: [0, 0, 88], RightArm: [0, 0, -88], LeftForeArm: [0, 0, 14], RightForeArm: [0, 0, -14] },
    sway: { LeftArm: [0, 0, 12], RightArm: [0, 0, -12], Spine: [-3, 0, 0] },
    yaw: 190, focus: 0.76, reach: 0.9, wide: 1.38, pan: 0,
  },
  "lower-back": {
    bends: { Hips: [22, 0, 0], LeftUpLeg: [-22, 0, 0], RightUpLeg: [-22, 0, 0], Spine02: [16, 0, 0], Spine01: [16, 0, 0], Spine: [14, 0, 0], neck: [8, 0, 0], Head: [6, 0, 0], LeftArm: [-72, 0, -26], RightArm: [-72, 0, 26] },
    sway: { Hips: [6, 0, 0], LeftUpLeg: [-6, 0, 0], RightUpLeg: [-6, 0, 0], Spine02: [6, 0, 0], Spine01: [6, 0, 0], Spine: [5, 0, 0], LeftArm: [-22, 0, 0], RightArm: [-22, 0, 0] },
    yaw: 236, focus: 0.47, reach: 1.02, wide: 1.2, pan: -0.24,
  },
  hips: {
    bends: { Hips: [4, 0, 0], RightUpLeg: [-78, 0, 0], RightLeg: [82, 0, 0], LeftUpLeg: [24, 0, 0], LeftLeg: [40, 0, 0], LeftFoot: [-24, 0, 0], Spine: [-6, 0, 0], ...ARMS_DOWN },
    sway: { RightUpLeg: [-7, 0, 0], RightLeg: [8, 0, 0], LeftUpLeg: [7, 0, 0], Spine: [-3, 0, 0] },
    yaw: 238, focus: 0.42, reach: 1.02, wide: 1.36, pan: 0.12,
  },
  all: {
    bends: { LeftShoulder: [0, 0, 14], RightShoulder: [0, 0, -14], LeftArm: [0, 0, 100], RightArm: [0, 0, -100], LeftForeArm: [0, 0, 12], RightForeArm: [0, 0, -12], Spine: [-4, 0, 0] },
    sway: { Spine02: [0, 0, 7], Spine01: [0, 0, 7], Spine: [0, 0, 7], neck: [0, 0, 4] },
    yaw: 196, focus: 0.6, reach: 1.3, wide: 1.5, pan: 0,
  },
};

export async function createBodyScene({ canvas, tag, calm, onPick }: Options): Promise<BodyScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let model: THREE.Object3D;
  try {
    model = (await loader.loadAsync("/models/body.glb")).scene;
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

  // Lights stay with the viewer, so every angle of the body is lit the same way.
  const key = new THREE.DirectionalLight("#fff4ea", 2.5);
  key.position.set(2.5, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1, near: 1, far: 14 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.015;
  const rim = new THREE.DirectionalLight("#8fd0ff", 3.2);
  rim.position.set(-4, 3, -4);
  const rimWarm = new THREE.DirectionalLight("#ff8f86", 1.6);
  rimWarm.position.set(4, 1.5, -4);
  scene.add(key, rim, rimWarm);

  // --- The body ---
  const rig = new THREE.Group();
  rig.add(model);
  scene.add(rig);
  let found: THREE.SkinnedMesh | null = null;
  model.traverse((node) => {
    if ((node as THREE.SkinnedMesh).isSkinnedMesh) found = node as THREE.SkinnedMesh;
  });
  if (!found) throw new Error("The body model has no skeleton");
  const mesh = found as THREE.SkinnedMesh;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  // Stand it on the floor, 1.75 units tall, whatever scale it was exported at.
  model.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const corner = new THREE.Vector3();
  const count = mesh.geometry.attributes.position.count;
  const rest = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    mesh.getVertexPosition(i, corner).applyMatrix4(mesh.matrixWorld);
    corner.toArray(rest, i * 3);
    box.expandByPoint(corner);
  }
  const HEIGHT = 1.75;
  const size = HEIGHT / (box.max.y - box.min.y);
  const middle = box.getCenter(new THREE.Vector3());
  model.scale.multiplyScalar(size);
  model.position.set(-middle.x * size, -box.min.y * size, -middle.z * size);
  model.updateMatrixWorld(true);

  const bones = new Map<string, THREE.Bone>();
  mesh.skeleton.bones.forEach((bone) => bones.set(bone.name, bone));
  const place = (name: string) => bones.get(name)?.getWorldPosition(new THREE.Vector3()) ?? new THREE.Vector3();

  // Where each ache sits, taken from the skeleton itself.
  const hipsAt = place("Hips");
  const neckAt = place("neck");
  const headAt = place("Head");
  const armAt = place("LeftArm");
  const legAt = place("LeftUpLeg");
  const waist = hipsAt.y + (neckAt.y - hipsAt.y) * 0.2;
  const centres: Record<Spot, [THREE.Vector3, THREE.Vector3]> = {
    // centre, then how far the glow spreads sideways, up and down, front to back
    neck: [new THREE.Vector3(0, (neckAt.y + headAt.y) / 2 + 0.005, neckAt.z), new THREE.Vector3(0.1, 0.085, 0.14)],
    shoulders: [new THREE.Vector3(Math.abs(armAt.x) * 0.86, armAt.y + 0.01, armAt.z), new THREE.Vector3(0.12, 0.11, 0.16)],
    "lower-back": [new THREE.Vector3(0, waist, hipsAt.z - 0.09), new THREE.Vector3(0.125, 0.125, 0.12)],
    hips: [new THREE.Vector3(Math.abs(legAt.x) * 1.9, legAt.y + 0.035, legAt.z), new THREE.Vector3(0.095, 0.11, 0.17)],
  };
  const aches = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const x = (rest[i * 3] - middle.x) * size;
    const y = (rest[i * 3 + 1] - box.min.y) * size;
    const z = (rest[i * 3 + 2] - middle.z) * size;
    SPOTS.forEach((spot, s) => {
      const [c, r] = centres[spot];
      const side = spot === "shoulders" || spot === "hips" ? Math.abs(x) : x;
      const d = Math.hypot((side - c.x) / r.x, (y - c.y) / r.y, (z - c.z) / r.z);
      aches[i * 4 + s] = Math.exp(-d * d * 1.5);
    });
  }
  mesh.geometry.setAttribute("aches", new THREE.BufferAttribute(aches, 4));

  const source = mesh.material as THREE.MeshStandardMaterial;
  const levels = { value: new THREE.Vector4() };
  const material = new THREE.MeshPhysicalMaterial({ map: source.map, roughness: 0.52, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  if (material.map) material.map.anisotropy = 8;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.levels = levels;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 aches;\nvarying vec4 vAches;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAches = aches;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vAches;\nuniform vec4 levels;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        // Deepen the muscles a little, so bone and fibre read clearly.
        diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.18)) * vec3(0.92, 0.98, 1.06);
        float ache = clamp(dot(vAches, levels), 0.0, 1.25);
        float relief = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.045, 0.035) * (0.4 + relief), clamp(ache * 1.5, 0.0, 0.96));`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.07, 0.05) * ache * ache * (0.18 + relief * 0.7);`,
      );
  };
  mesh.material = material;

  const floorGeometry = new THREE.CircleGeometry(3, 64).rotateX(-Math.PI / 2);
  const floorMaterial = new THREE.ShadowMaterial({ color: "#02121d", opacity: 0.5 });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.receiveShadow = true;
  scene.add(floor);

  // --- Posing ---
  type Joint = { bone: THREE.Bone; name: string; local: THREE.Quaternion; parent: THREE.Quaternion; now: THREE.Quaternion };
  const joints: Joint[] = [...bones].map(([name, bone]) => ({
    bone,
    name,
    local: bone.quaternion.clone(),
    parent: bone.parent!.getWorldQuaternion(new THREE.Quaternion()),
    now: new THREE.Quaternion(),
  }));
  const feet = ["LeftFoot", "RightFoot", "LeftToeBase", "RightToeBase", "LeftLeg", "RightLeg"].filter((n) => bones.has(n));
  const footRest = Math.min(...feet.map((n) => place(n).y));
  const euler = new THREE.Euler();
  const want = new THREE.Quaternion();
  const inverse = new THREE.Quaternion();
  const point = new THREE.Vector3();
  const anchors: Record<Spot, { bone: string; offset: THREE.Vector3 }> = {
    neck: anchor("neck", centres.neck[0], -0.07),
    shoulders: anchor("RightArm", new THREE.Vector3(-centres.shoulders[0].x, centres.shoulders[0].y, centres.shoulders[0].z), -0.07),
    "lower-back": anchor("Spine02", centres["lower-back"][0], -0.03),
    hips: anchor("RightUpLeg", new THREE.Vector3(-centres.hips[0].x, centres.hips[0].y, centres.hips[0].z), -0.1),
  };
  function anchor(name: string, at: THREE.Vector3, back: number) {
    const bone = bones.get(name) ?? mesh.skeleton.bones[0];
    return { bone: bone.name, offset: bone.worldToLocal(at.clone().add(new THREE.Vector3(0, 0, back))) };
  }

  const touch = window.matchMedia("(pointer: coarse)").matches;
  let zone: ZoneId | null = null;
  let hovered: Spot | null = null;
  let since = 0; // seconds since the zone was chosen
  let yaw = POSES.desk.yaw;
  let spin = 0;
  let spinTarget = 0;
  let focus = POSES.desk.focus;
  let reach = POSES.desk.reach;
  let wide = POSES.desk.wide;
  let pan = 0;

  function pose(dt: number, time: number) {
    const target = POSES[zone ?? "desk"];
    // One slow breath in, one slow breath out. Neck and side bends go left, then right.
    const wave = calm ? 0.8 : Math.sin(zone ? since * 1.05 : time * 0.9);
    for (const joint of joints) {
      const a = target.bends[joint.name];
      const b = target.sway?.[joint.name];
      euler.set(rad((a?.[0] ?? 0) + (b?.[0] ?? 0) * wave), rad((a?.[1] ?? 0) + (b?.[1] ?? 0) * wave), rad((a?.[2] ?? 0) + (b?.[2] ?? 0) * wave));
      want.setFromEuler(euler);
      joint.now.slerp(want, calm ? 1 : 1 - Math.exp(-3.6 * dt));
      // Turn around the body's axes, seen from the parent bone.
      inverse.copy(joint.parent).invert();
      joint.bone.quaternion.copy(inverse).multiply(joint.now).multiply(joint.parent).multiply(joint.local);
    }
    rig.position.y = 0;
    rig.updateMatrixWorld(true);
    const lowest = Math.min(...feet.map((n) => bones.get(n)!.getWorldPosition(point).y));
    rig.position.y = footRest - lowest;
  }

  const showing = (spot: Spot) => zone === spot || zone === "all";
  const glow = [0, 0, 0, 0];

  // --- Framing ---
  let width = 0;
  let height = 0;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    invalidate();
  }

  const screen = (spot: Spot) => {
    const { bone, offset } = anchors[spot];
    point.copy(offset);
    bones.get(bone)!.localToWorld(point).project(camera);
    return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height };
  };

  let frame = 0;
  let last = 0;
  let running = true;
  let idle = 0;
  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now;
    since += dt;
    const target = POSES[zone ?? "desk"];
    const ease = (from: number, to: number, speed: number) => (calm ? to : damp(from, to, speed, dt));
    yaw = ease(yaw, target.yaw, 2.6);
    spin = ease(spin, spinTarget, 6);
    focus = ease(focus, target.focus, 2.6);
    reach = ease(reach, target.reach, 2.6);
    wide = ease(wide, target.wide, 2.6);
    pan = ease(pan, target.pan, 2.6);
    rig.rotation.y = 0;
    pose(dt, now / 1000);
    rig.rotation.y = rad(yaw) + spin + (calm || zone ? 0 : Math.sin(now / 2600) * 0.16);

    const tall = HEIGHT * reach;
    const half = Math.tan(rad(camera.fov / 2));
    const distance = Math.max(tall / (2 * half), wide / (2 * half * camera.aspect));
    camera.position.set(pan, HEIGHT * focus + 0.12, distance);
    camera.lookAt(pan, HEIGHT * focus, 0);

    // The ache beats like a pulse: sharp when chosen, softer as the stretch goes on.
    const beat = calm ? 0.5 : Math.pow(Math.sin((now / 1000) * 2.6) * 0.5 + 0.5, 2);
    SPOTS.forEach((spot, i) => {
      const chosen = showing(spot);
      const sharp = 0.72 + 0.4 * Math.exp(-since * 0.35);
      const level = chosen ? sharp + beat * 0.22 : hovered === spot ? 0.62 : zone ? 0 : 0.34 + beat * 0.42;
      glow[i] = ease(glow[i], level, 7);
    });
    levels.value.fromArray(glow);

    rig.updateMatrixWorld(true);
    renderer.render(scene, camera);

    const labelled = hovered ?? (zone && zone !== "all" ? zone : null);
    if (tag) {
      const on = Boolean(labelled);
      tag.toggleAttribute("data-on", on);
      if (labelled) {
        const at = screen(labelled);
        const text = labelled === zone ? `${touch ? "Tap" : "Click"} again for your class` : LABELS[labelled];
        if (tag.textContent !== text) tag.textContent = text;
        // The name follows the pointer; the invitation sits under the figure, clear of the sore spot.
        const settled = labelled === zone;
        const x = settled ? (width - tag.offsetWidth) / 2 : clamp(at.x + 40, 0, width - tag.offsetWidth);
        const y = settled ? height - tag.offsetHeight - 14 : clamp(at.y - tag.offsetHeight / 2, 0, height - tag.offsetHeight);
        tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
    }
    idle = calm ? idle + 1 : 0;
    if (running && idle < 4) frame = requestAnimationFrame(tick);
  }
  function invalidate() {
    idle = 0;
    if (running && !frame) frame = requestAnimationFrame(tick);
  }

  // --- Mouse and touch: tap a sore spot, or drag sideways to turn the body ---
  const spotUnder = (event: PointerEvent): Spot | null => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const near = SPOTS.map((spot) => {
      const at = screen(spot);
      return { spot, d: Math.hypot((x - at.x) * 0.7, y - at.y) };
    }).sort((a, b) => a.d - b.d)[0];
    return near.d < height * 0.13 ? near.spot : null;
  };
  let drag: { id: number; x: number; y: number; spin: number; moved: boolean } | null = null;
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, spin: spinTarget, moved: false };
    canvas.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) {
      if (event.pointerType !== "mouse") return;
      const next = spotUnder(event);
      if (next === hovered) return;
      hovered = next;
      canvas.style.cursor = next ? "pointer" : "grab";
      return invalidate();
    }
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.hypot(dx, event.clientY - drag.y) < 7) return;
    drag.moved = true;
    canvas.style.cursor = "grabbing";
    spinTarget = drag.spin + (dx / width) * 4.2;
    invalidate();
  };
  const up = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) return;
    const tapped = !drag.moved && event.type === "pointerup" ? spotUnder(event) : null;
    drag = null;
    canvas.style.cursor = "grab";
    if (tapped) onPick(tapped);
  };
  const leave = () => {
    hovered = null;
    invalidate();
  };
  canvas.style.cursor = "grab";
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    setZone(next) {
      if (next === zone) return;
      zone = next;
      since = 0;
      spinTarget = spin = Math.atan2(Math.sin(spin), Math.cos(spin));
      spinTarget = 0;
      invalidate();
    },
    setRunning(next) {
      running = next;
      if (next) invalidate();
      else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    dispose() {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      mesh.geometry.dispose();
      material.map?.dispose();
      material.dispose();
      source.dispose();
      floorGeometry.dispose();
      floorMaterial.dispose();
      environment.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
