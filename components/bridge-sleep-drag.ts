export interface SleepDragBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface SleepDragPose {
  /** Screen-space offset from the stone cap in CSS pixels, positive Y down. */
  x: number;
  y: number;
  /** Signed radians, positive when the character travels to the right. */
  lean: number;
  tail: number;
  /** How strongly the body is being held, from zero to one. */
  lift: number;
  active: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const returnRate = 7.8;
const restPose = (): SleepDragPose => ({ x: 0, y: 0, lean: 0, tail: 0, lift: 0, active: false });

export function createBridgeSleepDrag(handle: HTMLButtonElement, invalidate: () => void = () => {}) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let enabled = false;
  let pose = restPose();
  let pointerId: number | null = null;
  let keyboardHeld = false;
  let originX = 0;
  let originY = 0;
  let targetX = 0;
  let targetY = 0;
  let velocityX = 0;
  let velocityY = 0;
  let limits: SleepDragBounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };

  function setGrip(held: boolean) {
    handle.dataset.grabbing = String(held);
    handle.setAttribute("aria-pressed", String(held));
  }

  function release() {
    const id = pointerId;
    const wasHeld = id !== null || keyboardHeld;
    pointerId = null;
    keyboardHeld = false;
    targetX = 0;
    targetY = 0;
    // Keep an inward fling from carrying the body past the stone or below its surface.
    if (wasHeld) {
      velocityX = clamp(velocityX, -returnRate * Math.abs(pose.x), returnRate * Math.abs(pose.x));
      velocityY = clamp(velocityY, -returnRate * Math.abs(pose.y), returnRate * Math.abs(pose.y));
    }
    setGrip(false);
    if (id !== null && handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
    if (wasHeld && !listeners.signal.aborted) invalidate();
  }

  function reset() {
    release();
    pose = restPose();
    velocityX = 0;
    velocityY = 0;
  }

  function setEnabled(value: boolean) {
    if (enabled === value) return;
    enabled = value;
    handle.hidden = !value;
    if (!value) reset();
  }

  function beginPointer(event: PointerEvent) {
    if (!enabled || !event.isPrimary || event.button !== 0 || pointerId !== null) return;
    event.preventDefault();
    keyboardHeld = false;
    pointerId = event.pointerId;
    handle.setPointerCapture(event.pointerId);
    // Preserve where the user grabbed the cloth, including midway through its return.
    originX = event.clientX - pose.x;
    originY = event.clientY - pose.y;
    targetX = pose.x;
    targetY = pose.y;
    setGrip(true);
    invalidate();
  }

  function movePointer(event: PointerEvent) {
    if (event.pointerId !== pointerId) return;
    targetX = event.clientX - originX;
    targetY = event.clientY - originY;
    invalidate();
  }

  function endPointer(event: PointerEvent) {
    if (event.pointerId === pointerId) release();
  }

  function toggleKeyboardGrip() {
    if (keyboardHeld) {
      release();
    } else {
      keyboardHeld = true;
      targetX = pose.x;
      targetY = pose.y;
      setGrip(true);
      invalidate();
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!enabled) return;
    if (event.key === "Escape" || event.key === "Home") {
      event.preventDefault();
      release();
      return;
    }
    if (pointerId !== null || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) toggleKeyboardGrip();
      return;
    }
    const step = event.shiftKey ? 32 : 12;
    const dx = event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0;
    const dy = event.key === "ArrowDown" ? step : event.key === "ArrowUp" ? -step : 0;
    if (!dx && !dy) return;
    event.preventDefault();
    if (!keyboardHeld) toggleKeyboardGrip();
    targetX = clamp(targetX + dx, limits.minX, limits.maxX);
    targetY = clamp(targetY + dy, limits.minY, limits.maxY);
    invalidate();
  }

  function sample(dtSeconds: number, bounds: SleepDragBounds, reducedMotion = false): SleepDragPose {
    limits = bounds;
    const held = pointerId !== null || keyboardHeld;
    if (!enabled || (!held && !pose.active)) return pose;
    const dt = clamp(dtSeconds, 0, 0.08);
    const x = clamp(targetX, bounds.minX, bounds.maxX);
    const y = clamp(targetY, bounds.minY, bounds.maxY);
    if (reducedMotion) {
      velocityX = 0;
      velocityY = 0;
      pose = { x, y, lean: 0, tail: 0, lift: 0, active: held };
      return pose;
    }

    // A critically damped response tracks the finger quickly when held, then lands slowly.
    const rate = held ? 35 : returnRate;
    const decay = Math.exp(-rate * dt);
    const offsetX = pose.x - x;
    const offsetY = pose.y - y;
    const impulseX = velocityX + rate * offsetX;
    const impulseY = velocityY + rate * offsetY;
    velocityX = (velocityX - rate * impulseX * dt) * decay;
    velocityY = (velocityY - rate * impulseY * dt) * decay;
    pose.x = clamp(x + (offsetX + impulseX * dt) * decay, bounds.minX, bounds.maxX);
    pose.y = clamp(y + (offsetY + impulseY * dt) * decay, bounds.minY, bounds.maxY);
    // The head responds first. Broad, slower folds remember the previous direction.
    const speed = Math.tanh(velocityX / 580);
    pose.lean += (0.12 * speed - pose.lean) * (1 - Math.exp(-15 * dt));
    pose.tail += (0.22 * speed - pose.tail) * (1 - Math.exp(-7 * dt));
    pose.lift += (Number(held) - pose.lift) * (1 - Math.exp(-(held ? 10 : 6) * dt));
    pose.active = true;
    if (!held && Math.abs(pose.x) + Math.abs(pose.y) < 0.04 &&
        Math.abs(velocityX) + Math.abs(velocityY) < 0.3 &&
        Math.abs(pose.tail) + pose.lift < 0.002) {
      pose = restPose();
      velocityX = 0;
      velocityY = 0;
    }
    return pose;
  }

  handle.hidden = true;
  setGrip(false);
  handle.addEventListener("pointerdown", beginPointer, options);
  handle.addEventListener("pointermove", movePointer, options);
  handle.addEventListener("pointerup", endPointer, options);
  handle.addEventListener("pointercancel", endPointer, options);
  handle.addEventListener("lostpointercapture", endPointer, options);
  handle.addEventListener("keydown", onKeyDown, options);
  handle.addEventListener("click", (event) => {
    // Keyboard and assistive-technology activations can arrive as a bare click.
    if (enabled && event.detail === 0 && pointerId === null) toggleKeyboardGrip();
  }, options);
  handle.addEventListener("blur", release, options);
  window.addEventListener("blur", release, options);

  return {
    setEnabled, sample, reset,
    dispose() {
      listeners.abort();
      reset();
      handle.hidden = true;
      enabled = false;
    },
  };
}
