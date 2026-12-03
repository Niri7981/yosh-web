import {
  AnimationMixer, BufferGeometry, Group, LoopOnce, Material, Mesh, OrthographicCamera,
  Scene, WebGLRenderer, MathUtils,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { bridgeMasonry } from "./bridge-masonry";
import { applyPerformanceInk, createPerformanceOutline } from "./bridge-performance-ink";
import { createBridgeSleepDrag } from "./bridge-sleep-drag";

type Frame = { x: number; y: number; yaw: number; shadow: number };
type PlateRoute = {
  fps: number; duration: number; pxPerUnit: number;
  signs: { x: number; width: number }[];
  frames: Frame[];
};

const { clamp, lerp, smoothstep } = MathUtils;
const plateWidth = 1440;
const plateDeck = 755;
const sleepStart = 19;
const crop = { left: -2.25, right: 2.25, top: 4.5, bottom: -.5 };

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object";
}

function isRoute(value: unknown): value is PlateRoute {
  return record(value) && typeof value.fps === "number" && value.fps > 0 &&
    typeof value.duration === "number" && value.duration > sleepStart &&
    typeof value.pxPerUnit === "number" && value.pxPerUnit > 0 &&
    Array.isArray(value.frames) && value.frames.length === Math.round(value.fps * value.duration) + 1 &&
    value.frames.every((f: unknown) => record(f) && [f.x, f.y, f.yaw, f.shadow].every(Number.isFinite)) &&
    Array.isArray(value.signs) && value.signs.length === 4 &&
    value.signs.every((s: unknown) => record(s) && [s.x, s.width].every(Number.isFinite));
}

function sample(route: PlateRoute, t: number): Frame {
  const f = clamp(t * route.fps, 0, route.frames.length - 1);
  const i = Math.floor(f);
  const a = route.frames[i], b = route.frames[Math.min(i + 1, route.frames.length - 1)];
  const k = f - i;
  const turn = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), yaw: a.yaw + k * turn, shadow: lerp(a.shadow, b.shadow, k) };
}

// Map the plate's four signs to the four actual HTML plaques. Matching tangents
// at every boundary preserve the animator's deceleration even on a narrow bridge.
function fitRoute(from: number[], to: number[]) {
  const slopes = from.slice(1).map((x, i) => (to[i + 1] - to[i]) / (x - from[i]));
  const tangents = from.map((_, i) => {
    if (!i) return slopes[0];
    if (i === slopes.length) return slopes[i - 1];
    const a = slopes[i - 1], b = slopes[i];
    return a * b > 0 ? 2 * a * b / (a + b) : 0;
  });
  return (x: number) => {
    const i = Math.min(from.length - 2, Math.max(0, from.findIndex(end => x <= end) - 1));
    if (x >= from[from.length - 1]) return to[to.length - 1];
    const span = from[i + 1] - from[i];
    const u = clamp((x - from[i]) / span, 0, 1);
    return lerp(to[i], to[i + 1], u * u * (3 - 2 * u)) +
      span * u * (1 - u) * ((1 - u) * tangents[i] - u * tangents[i + 1]);
  };
}

function measure(stage: HTMLElement, route: PlateRoute) {
  const rect = stage.getBoundingClientRect();
  const width = Math.max(1, rect.width), height = Math.max(1, rect.height);
  const deck = height * .53;
  const { restX, restY, capHalfWidth } = bridgeMasonry(width, height, deck, "hero");
  const unit = Math.min(route.pxPerUnit * clamp(width * .102, 87, 155) / (plateWidth * .102), capHalfWidth * 2 / 3.1);
  const reference = route.signs.map(sign => sign.x + sign.width / 2);
  const plaques = stage.parentElement?.querySelectorAll<SVGElement>("[data-bridge-plaque]");
  const centers = reference.map((x, i) => {
    const box = plaques?.[i]?.getBoundingClientRect();
    return box && box.width ? box.left + box.width / 2 - rect.left : x / plateWidth * width;
  });
  const start = route.frames[0], end = route.frames[route.frames.length - 1];
  const xAt = fitRoute([start.x, ...reference, end.x], [start.x * unit / route.pxPerUnit, ...centers, restX]);
  return { deck, restX, restY, unit, xAt, width,
    dragBounds: { minX: Math.min(0, 1.75 * unit + 2 - restX), maxX: Math.max(0, width - 1.55 * unit - 2 - restX),
      minY: Math.min(0, 2.2 * unit + 3 - restY), maxY: 0 },
  };
}

function releaseModel(model: Group) {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  model.traverse(node => {
    if (!(node instanceof Mesh)) return;
    geometries.add(node.geometry);
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) materials.add(material);
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

async function fetchAsset(path: string, signal: AbortSignal) {
  const response = await fetch("/engraving/" + path, { signal });
  if (!response.ok) throw Error("Unable to load the Yosh opening");
  return response;
}

async function loadPerformance(signal: AbortSignal) {
  const [bytes, metadata] = await Promise.all([
    fetchAsset("yosh-opening.glb", signal).then(r => r.arrayBuffer()),
    fetchAsset("yosh-opening.json", signal).then(r => r.json() as Promise<unknown>),
  ]);
  if (!isRoute(metadata)) throw Error("Invalid engraved bridge timeline");
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(bytes, "");
  const opening = gltf.animations.find(clip => clip.name === "opening");
  if (!opening) { releaseModel(gltf.scene); throw Error("Missing Yosh opening clip"); }
  return { model: gltf.scene, route: metadata, opening };
}

export async function createBridgePerformance(
  stage: HTMLElement, canvas: HTMLCanvasElement, handle: HTMLButtonElement,
  signal: AbortSignal, onReady: (ready: boolean) => void,
) {
  if (signal.aborted) return;
  const renderer = new WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: false, powerPreference: "low-power" });
  let asset: Awaited<ReturnType<typeof loadPerformance>>;
  try {
    asset = await loadPerformance(signal);
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const { model, route, opening } = asset;
  if (signal.aborted) {
    releaseModel(model);
    renderer.dispose();
    return;
  }
  renderer.setClearColor(0, 0);
  const restoreMaterials = applyPerformanceInk(model);
  const outline = createPerformanceOutline(renderer);
  const mixer = new AnimationMixer(model);
  const action = mixer.clipAction(opening);
  action.setLoop(LoopOnce, 1).play();
  action.paused = true;
  const actor = new Group();
  actor.add(model);
  const scene = new Scene();
  scene.add(actor);
  const camera = new OrthographicCamera(crop.left, crop.right, crop.top, crop.bottom, .1, 80);
  camera.position.z = 40;

  const cloth: { weights: number[]; keys: Record<string, number> }[] = [];
  model.traverse(mesh => {
    if (mesh instanceof Mesh && mesh.morphTargetInfluences && mesh.morphTargetDictionary) {
      cloth.push({ weights: mesh.morphTargetInfluences, keys: mesh.morphTargetDictionary });
    }
  });
  const shadow = document.createElement("span");
  shadow.setAttribute("aria-hidden", "true");
  Object.assign(shadow.style, {
    position: "absolute", top: "0", left: "0", pointerEvents: "none",
    background: "radial-gradient(ellipse, rgba(87,67,49,.24), rgba(87,67,49,.14) 49%, transparent 76%)",
    borderRadius: "50%",
  });
  canvas.before(shadow);
  const drag = createBridgeSleepDrag(handle, requestDraw);
  const end = route.frames[route.frames.length - 1];
  let layout = measure(stage, route);
  let elapsed = 0, previous = 0, raf = 0, sleepTimer = 0;
  let dragging = false;
  let playing = false, lost = renderer.getContext().isContextLost(), disposed = false;
  let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) elapsed = sleepStart;

  function draw(dt: number) {
    const t = reduced ? sleepStart : elapsed < route.duration ? elapsed
      : sleepStart + (elapsed - route.duration) % (route.duration - sleepStart);
    const sleeping = t >= sleepStart;
    drag.setEnabled(sleeping && playing && !lost);
    const grip = drag.sample(dt, layout.dragBounds, reduced);
    dragging = grip.active;
    const p = sample(route, t);
    const { unit, restY, deck } = layout;
    const scale = unit / route.pxPerUnit;
    // p.y includes the shape-dependent landing/contact correction baked by Blender.
    // Only the difference between the engraved deck-to-cap elevations is retargeted.
    const landing = smoothstep(t, 15.12, 16.62);
    const stone = (restY - deck - (end.y - plateDeck) * scale) * landing;
    const footX = layout.xAt(p.x), footY = deck + (p.y - plateDeck) * scale + stone;
    const x = footX + grip.x, y = footY + grip.y;
    action.time = t;
    mixer.update(0);
    actor.rotation.set(0, p.yaw, -grip.lean * .42);
    // The artist's first corrective shape belongs with the first eighth of Rise.
    // Apply the grip only in the sleep section, where these channels are at zero.
    if (sleeping) {
      for (const { weights, keys } of cloth) {
        weights[keys.Rise] = grip.lift * .077;
        weights[keys["Surface 01"]] = grip.lift * .077 * 8;
        weights[keys["Silk • follow"]] = grip.tail * .85;
        weights[keys["Hem • release"]] = grip.lift * .055;
      }
    }
    canvas.style.transform = `translate3d(${x + crop.left * unit}px,${y - crop.top * unit}px,0)`;
    const shadowWidth = 2.68 * unit;
    const shadowHeight = Math.max(2, unit * .08);
    shadow.style.transform = `translate3d(${footX - unit * .096 - shadowWidth / 2}px,${lerp(deck, restY, landing) - shadowHeight / 2}px,0)`;
    shadow.style.opacity = String(p.shadow * (1 - smoothstep(Math.hypot(grip.x, grip.y), 0, unit * 2.4)));
    if (sleeping) {
      const w = Math.max(44, 3.2 * unit);
      const h = Math.max(44, (1.67 + grip.lift * .21) * unit);
      handle.style.width = w + "px";
      handle.style.height = h + "px";
      handle.style.transform = `translate3d(${x - unit * .09 - w / 2}px,${y - h + 1}px,0)`;
    }
    outline.render(scene, camera);
  }

  function resize() {
    if (disposed || lost) return;
    layout = measure(stage, route);
    const { unit } = layout;
    const w = (crop.right - crop.left) * unit, h = (crop.top - crop.bottom) * unit;
    renderer.setPixelRatio(clamp(window.devicePixelRatio || 1, 1.75, 2.25));
    renderer.setSize(Math.ceil(w), Math.ceil(h), false);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    shadow.style.width = 2.68 * unit + "px";
    shadow.style.height = Math.max(2, unit * .08) + "px";
    outline.resize(clamp(.95 * unit / route.pxPerUnit, .67, 1));
    if (playing) draw(0);
  }

  function requestDraw() {
    window.clearTimeout(sleepTimer);
    if (playing && !disposed && !lost && !raf) raf = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    raf = 0;
    if (!playing || disposed || lost) return;
    const dt = previous ? Math.min(.1, (now - previous) / 1000) : 0;
    previous = now;
    if (!reduced) elapsed += dt;
    draw(dt);
    if (reduced) return;
    // The source breathing cycle is keyed at 24 fps. Wake immediately for a grab.
    if (elapsed >= sleepStart && !dragging) sleepTimer = window.setTimeout(requestDraw, 1000 / route.fps - 6);
    else requestDraw();
  }
  function cancelDraw() {
    window.clearTimeout(sleepTimer);
    cancelAnimationFrame(raf);
    raf = 0;
    previous = 0;
  }
  function setPlaying(active: boolean) {
    if (disposed || active === playing) return;
    playing = active;
    if (active) requestDraw();
    else { cancelDraw(); drag.setEnabled(false); }
  }
  function setReducedMotion(value: boolean) {
    if (reduced === value || disposed) return;
    reduced = value;
    if (value) elapsed = sleepStart;
    drag.reset();
    previous = 0;
    requestDraw();
  }
  function contextLost(event: Event) {
    event.preventDefault();
    lost = true;
    cancelDraw();
    drag.setEnabled(false);
    shadow.hidden = true;
    onReady(false);
  }
  function contextRestored() {
    lost = false;
    shadow.hidden = false;
    resize();
    onReady(true);
    requestDraw();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelDraw();
    signal.removeEventListener("abort", dispose);
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", contextRestored);
    drag.dispose();
    shadow.remove();
    mixer.stopAllAction();
    mixer.uncacheRoot(model);
    outline.dispose();
    restoreMaterials();
    releaseModel(model);
    renderer.dispose();
  }
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);
  signal.addEventListener("abort", dispose, { once: true });
  try {
    resize();
    onReady(!lost);
  } catch (error) {
    dispose();
    throw error;
  }
  return { resize, setPlaying, setReducedMotion, dispose };
}
