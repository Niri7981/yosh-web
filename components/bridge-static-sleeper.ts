import { bridgeMasonry } from "./bridge-masonry";
import { createBridgeSleepDrag, type SleepDragBounds } from "./bridge-sleep-drag";

// Visible ink extents in the original 160 × 160 sleeping illustration.
const ink = { left: 16.75 / 160, top: 62.25 / 160, right: 144.25 / 160, bottom: 141.75 / 160 };
const support = 0.88625;

export function createStaticSleeper(stage: HTMLElement, handle: HTMLButtonElement) {
  const image = new Image();
  image.alt = "";
  image.draggable = false;
  image.src = "/engraving/ghost-sleeping.svg";
  image.setAttribute("aria-hidden", "true");
  image.style.cssText = "position:absolute;top:0;left:0;max-width:none;pointer-events:none;transform-origin:50% 88.625%";
  stage.insertBefore(image, handle);
  let playing = false;
  let reduced = false;
  let frame = 0;
  let lastTime: number | null = null;
  let size = 0;
  let left = 0;
  let top = 0;
  let bounds: SleepDragBounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  const drag = createBridgeSleepDrag(handle, invalidate);

  function draw(dt: number) {
    const pose = drag.sample(dt, bounds, reduced);
    const x = left + pose.x;
    const y = top + pose.y - pose.lift * size * 0.025;
    image.style.transform = `translate(${x}px, ${y}px) rotate(${pose.lean}rad) skewX(${pose.tail * 0.2}rad)`;
    const hitX = x + ink.left * size;
    const hitY = y + ink.top * size;
    handle.style.transform = `translate(${hitX}px, ${hitY}px)`;
    return pose.active;
  }

  function tick(now: number) {
    frame = 0;
    const dt = lastTime === null ? 1 / 60 : (now - lastTime) / 1000;
    lastTime = now;
    if (draw(dt) && !reduced) invalidate();
    else lastTime = null;
  }

  function invalidate() {
    if (!frame && playing) frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = null;
  }

  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const cap = bridgeMasonry(width, height, height * 0.53, "hero");
    size = Math.max(87, Math.min(155, width * 0.102));
    left = cap.restX - size / 2;
    top = cap.restY - size * support;
    bounds = {
      minX: Math.min(0, 2 - left - ink.left * size),
      maxX: Math.max(0, width - 2 - left - ink.right * size),
      minY: Math.min(0, 5 - top - ink.top * size),
      maxY: 0,
    };
    image.style.width = image.style.height = `${size}px`;
    handle.style.width = `${(ink.right - ink.left) * size}px`;
    handle.style.height = `${(ink.bottom - ink.top) * size}px`;
    draw(0);
  }

  resize();
  return {
    resize,
    setPlaying(value: boolean) {
      if (playing === value) return;
      playing = value;
      drag.setEnabled(value);
      if (!playing) stop();
      draw(0);
    },
    setReducedMotion(value: boolean) {
      if (reduced === value) return;
      reduced = value;
      if (reduced) stop();
      if (draw(0) && !reduced) invalidate();
    },
    dispose() {
      playing = false;
      stop();
      drag.dispose();
      image.remove();
    },
  };
}
