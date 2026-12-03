import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
  type Texture,
} from "three";
import { createBridgeActor } from "./bridge-actor";
import { createBridgeInkFallback } from "./bridge-ink-fallback";
import { bridgeMasonry } from "./bridge-masonry";
import { bridgeCuesAt, placeBridgeActor, sampleBridgeStory, type BridgeStoryLayout } from "./bridge-story";

export type BridgeMode = "hero" | "footer";

export type BridgeAnimation = {
  resize: () => void;
  setPlaying: (playing: boolean) => void;
  dispose: () => void;
};

const ART_LAYERS = ["landscape.webp", "bridge-ending.webp"];
const DUST_OUTLINES = [
  "M10 56C12 50 18 47 26 49C26 40 34 35 44 37C45 30 52 24 60 26C64 17 79 15 88 22C100 18 110 25 110 36C119 36 127 42 126 49C134 48 141 52 142 57C105 66 49 67 10 56Z",
  "M9 58C14 51 23 47 31 50C33 43 39 40 48 42C51 31 59 27 68 30C69 21 78 15 89 17C101 17 107 25 108 32C120 30 129 37 127 45C139 43 148 50 146 57C109 66 47 69 9 58Z",
];
const DUST_DELAYS = [.12, .29];

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create an illustration layer");
  return { canvas, context };
}

function createDustTexture(outline: string, index: number) {
  const { canvas, context } = createCanvas(320, 160);
  const edge = new Path2D(outline);
  context.scale(2, 2);
  context.lineCap = "round";
  context.save();
  context.clip(edge);
  context.fillStyle = "rgba(245, 237, 221, .46)";
  context.fillRect(0, 0, 160, 80);

  for (let line = -10; line < 71; line++) {
    const offset = 2.68 * line;
    const irregularity = Math.sin(line * 1.7 + index);
    context.beginPath();
    context.moveTo(offset, 74);
    context.bezierCurveTo(offset + 14, 67, offset + 32, 51, offset + 25 + irregularity * 2, 38);
    context.bezierCurveTo(offset + 22, 28, offset + 31, 15, offset + 40, 10);
    context.lineWidth = 0.47 + 0.15 * irregularity;
    context.strokeStyle = `rgba(84, 72, 58, ${0.45 + 0.15 * irregularity})`;
    context.stroke();
  }

  context.restore();
  context.lineWidth = 0.63;
  context.strokeStyle = "rgba(84, 72, 58, .63)";
  context.stroke(edge);
  context.beginPath();
  context.moveTo(36, 51);
  context.bezierCurveTo(42, 45, 48, 46, 53, 50);
  context.bezierCurveTo(57, 54, 66, 53, 71, 47);
  context.moveTo(69, 32);
  context.bezierCurveTo(80, 24, 93, 29, 96, 37);
  context.bezierCurveTo(98, 43, 94, 47, 89, 46);
  context.moveTo(113, 54);
  context.quadraticCurveTo(121, 48, 131, 54);
  context.stroke();
  return new CanvasTexture(canvas);
}

function createWindTexture() {
  const { canvas, context } = createCanvas(320, 120);
  context.scale(2, 2);
  context.lineCap = "round";
  const fade = context.createLinearGradient(9, 0, 150, 0);
  fade.addColorStop(0, "#54483A00");
  fade.addColorStop(.7, "#54483A91");
  fade.addColorStop(1, "#54483AB8");
  context.strokeStyle = fade;
  const strokes = [
    "M8 37C49 43 88 14 151 18",
    "M35 43C75 42 105 23 145 25",
    "M71 46C97 43 119 32 137 32",
  ];
  strokes.forEach((stroke, index) => {
    context.globalAlpha = 1 - index * .18;
    context.lineWidth = 1.2 - index * .18;
    context.stroke(new Path2D(stroke));
  });
  return new CanvasTexture(canvas);
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

export async function createBridgeAnimation(
  canvas: HTMLCanvasElement,
  mode: BridgeMode,
  signal: AbortSignal,
  onReady: (ready: boolean) => void,
): Promise<BridgeAnimation | undefined> {
  if (signal.aborted) return;
  const loader = new TextureLoader();
  const results = await Promise.allSettled(ART_LAYERS.map((layer) => loader.loadAsync(`/engraving/${layer}`)));
  const textures: Texture[] = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
  if (signal.aborted || textures.length !== ART_LAYERS.length) {
    textures.forEach((texture) => texture.dispose());
    if (!signal.aborted) onReady(false);
    return;
  }

  const geometry = new PlaneGeometry(1, 1);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  camera.position.z = 10;
  const materials: MeshBasicMaterial[] = [];
  let renderer: WebGLRenderer | undefined;

  let actor: ReturnType<typeof createBridgeActor> | undefined;
  let inkCanvas: HTMLCanvasElement | undefined;

  function plane(texture: Texture, order: number) {
    texture.colorSpace = SRGBColorSpace;
    const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false });
    materials.push(material);
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = order;
    scene.add(mesh);
    return mesh;
  }

  function disposeResources() {
    actor?.dispose();
    inkCanvas?.remove();
    if (canvas.parentElement) delete canvas.parentElement.dataset.renderer;
    renderer?.dispose();
    textures.forEach((texture) => texture.dispose());
    materials.forEach((material) => material.dispose());
    geometry.dispose();
  }

  try {
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: true, powerPreference: "low-power" });
    } catch {
      inkCanvas = document.createElement("canvas");
      inkCanvas.dataset.bridgeOverlay = "";
      canvas.after(inkCanvas);
    }
    const surface = renderer;
    surface?.setClearColor(0x000000, 0);
    const inkStage = inkCanvas?.getContext("2d");
    if (!surface && !inkStage) throw new Error("No drawing context available");
    if (canvas.parentElement) canvas.parentElement.dataset.renderer = surface ? "three" : "ink";
    const sprite = surface ? undefined : document.createElement("canvas");
    const inkActor = sprite ? createBridgeInkFallback(sprite) : undefined;

    const landscape = plane(textures[0], 0);
    const bridge = plane(textures[1], 1);
    landscape.material.color.set(0xffecd1);
    bridge.material.color.copy(landscape.material.color);
    const yosh = surface ? createBridgeActor() : undefined;
    actor = yosh;
    if (yosh) scene.add(yosh.group);
    const rig = yosh ?? inkActor;
    if (!rig) throw new Error("Could not create bridge actor");
    const updateActor = rig.update;
    const dustTextures = DUST_OUTLINES.map(createDustTexture);
    textures.push(...dustTextures);
    const dust = dustTextures.map((texture) => {
      const mesh = plane(texture, 2);
      mesh.visible = false;
      return mesh;
    });
    const windTexture = createWindTexture();
    textures.push(windTexture);
    const wind = plane(windTexture, 2);
    const holdGhost = process.env.NODE_ENV === "development" && mode === "hero" && new URLSearchParams(window.location.search).get("ghost") === "still";

    let sceneWidth = 0;
    let sceneHeight = 0;
    let deckY = 0;
    let ghostSize = 0;
    let layout: BridgeStoryLayout | undefined;
    let sleeping = false;
    let elapsed = 0;
    let animationFrame = 0;
    let lastFrameTime = 0;
    let lastDrawTime = 0;
    let requestedPlaying = false;
    let contextLost = false;
    let ready = false;

    function resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const origin = canvas.getBoundingClientRect();
      const stage = canvas.parentElement?.parentElement;
      const signs = Array.from(stage?.querySelectorAll("[data-bridge-sign]") ?? []).flatMap(link => {
        const plaque = link.querySelector("[data-bridge-plaque]")?.getBoundingClientRect();
        const post = link.parentElement?.querySelector("[data-bridge-post]")?.getBoundingClientRect();
        if (!plaque || !post || !plaque.width) return [];
        return [{ left: plaque.left - origin.left, right: plaque.right - origin.left,
          top: Math.min(plaque.top, post.top) - origin.top, bottom: plaque.bottom - origin.top }];
      });
      const deck = height * (mode === "hero" ? .53 : .42);
      const masonry = bridgeMasonry(width, height, deck, mode);
      ghostSize = clamp(width * 0.102, 87, 155);
      if (signs.length === 4) {
        layout = {
          width, height, ghostSize, signs, deckY: deck,
          restX: masonry.restX, restY: masonry.restY,
          railY: masonry.railY, capHalfWidth: masonry.capHalfWidth,
        };
      }
      if (width === sceneWidth && height === sceneHeight) {
        if (requestedPlaying && ready && !contextLost) render();
        return;
      }

      sceneWidth = width;
      sceneHeight = height;
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      const ratio = Math.min(window.devicePixelRatio, width < 600 ? 1.3 : 1.7);
      surface?.setPixelRatio(ratio);
      surface?.setSize(width, height, false);
      if (inkCanvas && inkStage) {
        inkCanvas.width = Math.round(width * ratio);
        inkCanvas.height = Math.round(height * ratio);
        inkStage.setTransform(ratio, 0, 0, ratio, 0, 0);
      }

      const artWidth = Math.max(width, height * (mode === "hero" ? 2.58 : 3.09));
      const artHeight = artWidth / 3;
      deckY = height * (mode === "hero" ? -0.03 : 0.08);

      landscape.scale.set(artWidth, artHeight, 1);
      landscape.position.y = deckY - artHeight * .068;
      bridge.scale.set(masonry.width, masonry.height, 1);
      bridge.position.set(masonry.left + masonry.width / 2 - width / 2,
        height / 2 - masonry.top - masonry.height / 2, 0);
      if (width < 620) {
        const landscapeWidth = width * 1.16;
        const landscapeHeight = landscapeWidth / 2.55;
        landscape.scale.set(landscapeWidth, landscapeHeight, 1);
        landscape.position.y = deckY - landscapeHeight * 0.068;
      }
      yosh?.group.scale.setScalar(ghostSize);
      if (requestedPlaying && ready && !contextLost) render();
    }

    function render() {
      const frameLayout = layout;
      if (!frameLayout) return;
      const route = sampleBridgeStory(mode, elapsed, frameLayout);
      const bounds = updateActor(elapsed, route.flightTime, route.flightWeight, route.cues,
        delay => bridgeCuesAt(mode, Math.max(0, elapsed - delay), frameLayout));
      sleeping = route.cues.sleep >= .999;
      const worldX = (x: number) => holdGhost ? -sceneWidth * .025 : x - sceneWidth / 2;
      const center = placeBridgeActor(route, frameLayout, bounds);
      yosh?.group.position.set(worldX(center.x), sceneHeight / 2 - center.y, 0);

      const windAge = route.passTime - route.windStart;
      wind.visible = windAge >= 0 && windAge < .6;
      if (wind.visible) {
        const progress = windAge / .6;
        const origin = sampleBridgeStory(mode, route.windStart, frameLayout);
        wind.position.set(worldX(origin.x) - ghostSize * (.52 + progress * .12),
          sceneHeight / 2 - origin.y - ghostSize * (.11 - progress * .07), 0);
        wind.scale.set(ghostSize * (.68 + progress * .22), ghostSize * .25, 1);
        wind.material.opacity = smooth(clamp(windAge / .085, 0, 1)) * (1 - smooth(progress)) * .76;
      }

      dust.forEach((particle, index) => {
        const birth = route.windStart + DUST_DELAYS[index];
        const age = route.passTime - birth;
        const lifetime = 1.06 - index * .15;
        particle.visible = age >= 0 && age < lifetime && (index === 0 || sceneWidth >= 600);
        if (!particle.visible) return;

        const progress = age / lifetime;
        const spread = 1 - (1 - progress) ** 3;
        const size = ghostSize * (.32 + .36 * spread) * (1 - index * .25);
        particle.position.set(
          worldX(sampleBridgeStory(mode, birth, frameLayout).x) - ghostSize * (.38 + .24 * spread),
          deckY + ghostSize * (.065 + .12 * spread),
          0,
        );
        particle.scale.set(size, size * (.45 + progress * .1), 1);
        particle.rotation.z = .06 + .15 * progress;
        particle.material.opacity = smooth(clamp(age / .14, 0, 1)) * (1 - progress) ** 1.35 * (.87 - index * .14);
      });
      if (surface) surface.render(scene, camera);
      if (inkStage && sprite) {
        inkStage.clearRect(0, 0, sceneWidth, sceneHeight);
        for (const trail of [wind, ...dust]) {
          if (!trail.visible) continue;
          const art = trail.material.map?.image;
          if (!(art instanceof HTMLCanvasElement)) continue;
          inkStage.save();
          inkStage.translate(sceneWidth / 2 + trail.position.x, sceneHeight / 2 - trail.position.y);
          inkStage.rotate(-trail.rotation.z);
          inkStage.globalAlpha = trail.material.opacity;
          inkStage.drawImage(art, -trail.scale.x / 2, -trail.scale.y / 2, trail.scale.x, trail.scale.y);
          inkStage.restore();
        }
        inkStage.drawImage(sprite, worldX(center.x) + (sceneWidth - ghostSize) / 2,
          center.y - ghostSize / 2, ghostSize, ghostSize);
      }
    }

    function tick(now: number) {
      animationFrame = 0;
      if (!requestedPlaying || contextLost) return;
      if (lastFrameTime) elapsed += (now - lastFrameTime) / 1000;
      lastFrameTime = now;
      const frameInterval = sleeping ? 48 : 15;
      if (now - lastDrawTime >= frameInterval) {
        render();
        lastDrawTime = now;
        if (layout && !ready) {
          ready = true;
          onReady(true);
        }
      }
      animationFrame = requestAnimationFrame(tick);
    }

    function cancelFrame() {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      lastFrameTime = 0;
      lastDrawTime = 0;
    }

    function setPlaying(playing: boolean) {
      requestedPlaying = playing;
      if (playing && !contextLost) {
        if (ready) onReady(true);
        if (!animationFrame) animationFrame = requestAnimationFrame(tick);
      } else {
        cancelFrame();
      }
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      contextLost = true;
      ready = false;
      cancelFrame();
      onReady(false);
    }

    function onContextRestored() {
      contextLost = false;
      textures.forEach((texture) => { texture.needsUpdate = true; });
      setPlaying(requestedPlaying);
    }

    resize();
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    return {
      resize,
      setPlaying,
      dispose() {
        cancelFrame();
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        disposeResources();
      },
    };
  } catch {
    disposeResources();
    onReady(false);
    return;
  }
}
