// The signature moment: a sculpted 3D spine that unwinds from a desk slump to
// standing tall. Built entirely in code with three.js, so there is no model
// file to download. This module is only loaded in the browser, after the page.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ZoneId } from "@/content/classes";

export type SpineScene = {
  setPosture(value: number): void; // 0 = slumped at a desk, 1 = standing tall
  setZone(zone: ZoneId | null): void;
  setRunning(running: boolean): void;
  dispose(): void;
};

type Options = {
  canvas: HTMLCanvasElement;
  calm: boolean; // visitor asked for reduced motion
  onDragPosture(value: number): void;
  onPickZone(zone: ZoneId): void;
};

const LUMBAR = 5;
const THORACIC = 8;
const CERVICAL = 4;
const COUNT = LUMBAR + THORACIC + CERVICAL;
const rad = THREE.MathUtils.degToRad;
const { lerp, clamp, damp, smoothstep } = THREE.MathUtils;

const region = (i: number) => (i < LUMBAR ? 0 : i < LUMBAR + THORACIC ? 1 : 2);

function zoneOf(i: number): ZoneId {
  if (i < 2) return "hips";
  if (i < LUMBAR + 2) return "lower-back";
  if (i < LUMBAR + THORACIC - 1) return "shoulders";
  return "neck";
}

// Total bend, in degrees, spread across the lumbar, thoracic and cervical parts.
const SLUMP = { base: -16, bend: [34, 62, -34] };
const TALL = { base: 13, bend: [-29, 34, -21] };

const segmentSize = (i: number) => lerp(1, 0.64, Math.pow(i / (COUNT - 1), 0.85));

function vertebraGeometry(): THREE.BufferGeometry {
  // Waisted, soft-edged drum: x is forward, y is up, z is sideways.
  const profile = [
    [0, -0.5], [0.72, -0.5], [0.94, -0.44], [1, -0.32], [0.9, -0.12], [0.86, 0],
    [0.9, 0.12], [1, 0.32], [0.94, 0.44], [0.72, 0.5], [0, 0.5],
  ].map(([r, y]) => new THREE.Vector2(r * 0.37, y * 0.27));
  const body = new THREE.LatheGeometry(new THREE.SplineCurve(profile.slice(1, -1)).getPoints(28), 40);
  body.scale(0.92, 1, 1.12);
  const capTop = new THREE.CircleGeometry(0.37 * 0.72, 40).rotateX(-Math.PI / 2).scale(0.92, 1, 1.12).translate(0, 0.135, 0);
  const capBottom = new THREE.CircleGeometry(0.37 * 0.72, 40).rotateX(Math.PI / 2).scale(0.92, 1, 1.12).translate(0, -0.135, 0);

  const process = (length: number, width: number, height: number) => {
    const g = new THREE.SphereGeometry(1, 28, 18);
    const p = g.attributes.position;
    for (let v = 0; v < p.count; v++) {
      // Taper towards the tip so each piece reads as carved, not as a blob.
      const taper = lerp(1.15, 0.62, (p.getX(v) + 1) / 2);
      p.setXYZ(v, p.getX(v) * length, p.getY(v) * height * taper, p.getZ(v) * width * taper);
    }
    g.computeVertexNormals();
    return g;
  };
  const back = process(0.2, 0.082, 0.088).rotateZ(Math.PI + rad(20)).translate(-0.51, -0.05, 0);
  const arch = new THREE.TorusGeometry(0.15, 0.075, 16, 32).rotateX(Math.PI / 2).translate(-0.33, 0, 0);
  const wing = (side: 1 | -1) =>
    process(0.17, 0.08, 0.074).rotateY(-side * rad(112)).translate(-0.31, 0.01, side * 0.33);

  const parts = [body, capTop, capBottom, back, arch, wing(1), wing(-1)].map((g) => {
    const flat = g.index ? g.toNonIndexed() : g;
    for (const name of Object.keys(flat.attributes)) if (!["position", "normal"].includes(name)) flat.deleteAttribute(name);
    return flat;
  });
  const merged = mergeGeometries(parts);
  if (!merged) throw new Error("Could not build the vertebra");
  return merged;
}

export function createSpineScene({ canvas, calm, onDragPosture, onPickZone }: Options): SpineScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.42;

  const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 60);

  const key = new THREE.DirectionalLight("#fff3ea", 2.7);
  key.position.set(2.2, 8, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, near: 1, far: 20 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight("#ff6663", 3.4);
  rim.position.set(-5, 2.5, -4);
  const fill = new THREE.DirectionalLight("#7fb4dc", 0.7);
  fill.position.set(-4, 1, 5);
  scene.add(key, rim, fill);

  const rig = new THREE.Group();
  scene.add(rig);

  const vertebra = vertebraGeometry();
  const bone = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.35 });
  const bones = new THREE.InstancedMesh(vertebra, bone, COUNT);
  bones.castShadow = bones.receiveShadow = true;
  bones.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const discGeometry = new THREE.SphereGeometry(0.345, 40, 22).scale(0.92, 0.27, 1.12);
  const discMaterial = new THREE.MeshPhysicalMaterial({ color: "#ff6663", roughness: 0.3, clearcoat: 0.7, emissive: "#ff4a47", emissiveIntensity: 0.16 });
  const discs = new THREE.InstancedMesh(discGeometry, discMaterial, COUNT);
  discs.castShadow = true;
  discs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bones.frustumCulled = discs.frustumCulled = false;
  rig.add(bones, discs);

  // An abstract head: one polished pebble balanced on top.
  const headGeometry = new THREE.SphereGeometry(0.44, 56, 40).scale(1.02, 1.14, 0.86);
  const headMaterial = new THREE.MeshPhysicalMaterial({ color: "#f3ede4", roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.castShadow = true;
  rig.add(head);

  // And a pebble seat at the bottom.
  const seatGeometry = new THREE.SphereGeometry(0.62, 56, 36).scale(0.98, 0.42, 1.2);
  const seat = new THREE.Mesh(seatGeometry, headMaterial);
  seat.castShadow = seat.receiveShadow = true;
  rig.add(seat);

  const floorGeometry = new THREE.CircleGeometry(5, 64).rotateX(-Math.PI / 2);
  const floorMaterial = new THREE.ShadowMaterial({ color: "#02121d", opacity: 0.55 });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.position.y = -2.76;
  floor.receiveShadow = true;
  scene.add(floor);

  const ivory = new THREE.Color("#f3ede4");
  const coral = new THREE.Color("#ff6663");
  const glow = new Float32Array(COUNT);
  const colour = new THREE.Color();
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const axis = new THREE.Vector3(0, 0, 1);

  let target = 0;
  let posture = 0;
  let velocity = 0;
  let zone: ZoneId | null = null;
  let turn = 0;
  let turnTarget = 0;
  let hovered = -1;

  function pose(time: number) {
    const breath = calm ? 0 : Math.sin(time * 1.15);
    const base = lerp(SLUMP.base, TALL.base, posture);
    const counts = [LUMBAR, THORACIC, CERVICAL];
    let angle = rad(base);
    let x = lerp(-0.62, -0.08, posture);
    let y = -2.2;
    for (let i = 0; i < COUNT; i++) {
      const r = region(i);
      // Movement travels up the spine: the base straightens before the neck does.
      const lead = clamp(posture * 1.45 - (i / COUNT) * 0.45, -0.08, 1.08);
      angle += rad(lerp(SLUMP.bend[r], TALL.bend[r], lead) / counts[r]) - (r === 1 ? breath * 0.0035 : 0);
      const size = segmentSize(i);
      const step = 0.288 * size * (1 + 0.05 * posture + breath * 0.004);
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      quaternion.setFromAxisAngle(axis, -angle);

      position.set(x + sin * step * 0.12, y + cos * step * 0.12, 0);
      const swell = 1 + glow[i] * 0.12;
      discs.setMatrixAt(i, matrix.compose(position, quaternion, scale.set(size * swell * 1.2, size * swell, size * swell * 1.2)));

      x += sin * step * 0.62;
      y += cos * step * 0.62;
      const lift = 1 + glow[i] * 0.07 + (i === hovered ? 0.05 : 0);
      bones.setMatrixAt(i, matrix.compose(position.set(x, y, 0), quaternion, scale.set(size * lift * 1.2, size * 0.78, size * lift * 1.2)));
      bones.setColorAt(i, colour.copy(ivory).lerp(coral, glow[i]));
      x += sin * step * 0.42;
      y += cos * step * 0.42;
    }
    bones.instanceMatrix.needsUpdate = discs.instanceMatrix.needsUpdate = true;
    if (bones.instanceColor) bones.instanceColor.needsUpdate = true;

    const nod = angle + rad(lerp(20, 4, posture));
    head.position.set(x + Math.sin(angle) * 0.36 + 0.1, y + Math.cos(angle) * 0.42, 0);
    head.rotation.z = -nod;
    seat.position.set(lerp(-0.62, -0.08, posture), -2.42, 0);
    seat.rotation.z = -rad(base) * 0.8;
  }

  // Size and framing
  let width = 0;
  let height = 0;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Fit about 6.25 units of height and 4 of width, whichever is tighter.
    const half = Math.tan(rad(camera.fov / 2));
    const distance = Math.max(6.25 / (2 * half), 4 / (2 * half * camera.aspect));
    camera.position.set(0, 0.5, distance);
    camera.lookAt(0, 0.12, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }

  // Render loop: runs only while the spine is on screen, and stops when idle in calm mode.
  let frame = 0;
  let last = 0;
  let running = true;
  let settled = 0;
  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now;
    if (calm) {
      posture = target;
    } else {
      // A soft spring, so the spine arrives with a little life in it.
      velocity += ((target - posture) * 46 - velocity * 10.5) * dt;
      posture += velocity * dt;
    }
    turn = calm ? turnTarget : damp(turn, turnTarget, 5, dt);
    rig.rotation.y = rad(-24) + turn + (calm ? 0 : Math.sin(now / 3400) * 0.07);
    let moving = Math.abs(target - posture) + Math.abs(velocity) + Math.abs(turn - turnTarget);
    for (let i = 0; i < COUNT; i++) {
      const want = zone && zoneOf(i) === zone ? 1 : 0;
      glow[i] = calm ? want : damp(glow[i], want, 7, dt);
      moving += Math.abs(glow[i] - want);
    }
    discMaterial.emissiveIntensity = calm ? 0.16 : 0.16 + smoothstep(Math.sin(now / 870), -1, 1) * 0.1;
    pose(now / 1000);
    renderer.render(scene, camera);
    settled = moving < 0.002 ? settled + 1 : 0;
    if (running && (!calm || settled < 3)) frame = requestAnimationFrame(tick);
  }
  function invalidate() {
    settled = 0;
    if (running && !frame) frame = requestAnimationFrame(tick);
  }

  // Drag up and down to change posture, sideways to turn, tap a bone to choose a zone.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const boneUnder = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    bones.computeBoundingSphere();
    const hit = raycaster.intersectObject(bones, false)[0];
    return hit?.instanceId ?? -1;
  };
  let drag: { id: number; x: number; y: number; posture: number; turn: number; moved: boolean } | null = null;
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, posture: target, turn: turnTarget, moved: false };
    canvas.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) {
      if (event.pointerType === "mouse") {
        const next = boneUnder(event);
        if (next !== hovered) {
          hovered = next;
          canvas.style.cursor = next >= 0 ? "pointer" : "grab";
          invalidate();
        }
      }
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    canvas.style.cursor = "grabbing";
    turnTarget = clamp(drag.turn + (dx / width) * 2.6, -1.5, 1.7);
    // On touch, up and down scrolls the page, so a sideways swipe drives the posture.
    const pull = event.pointerType === "touch" ? dx / width : -dy / height;
    target = clamp(drag.posture + pull * 1.5, 0, 1);
    onDragPosture(target);
    invalidate();
  };
  const up = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moved && event.type === "pointerup") {
      const hit = boneUnder(event);
      if (hit >= 0) onPickZone(zoneOf(hit));
    }
    drag = null;
    canvas.style.cursor = "grab";
  };
  const leave = () => {
    hovered = -1;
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
    setPosture(value) {
      target = clamp(value, 0, 1);
      invalidate();
    },
    setZone(next) {
      zone = next;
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
      for (const g of [vertebra, discGeometry, headGeometry, seatGeometry, floorGeometry]) g.dispose();
      for (const m of [bone, discMaterial, headMaterial, floorMaterial]) m.dispose();
      bones.dispose();
      discs.dispose();
      environment.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
