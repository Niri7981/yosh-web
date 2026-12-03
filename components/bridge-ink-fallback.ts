import { atPath, makeEngraver } from "./bridge-actor-ink";
import { shapeBridgeActor } from "./bridge-actor-shape";
import type { BridgeCues } from "./bridge-story";

export function createBridgeInkFallback(canvas: HTMLCanvasElement) {
  canvas.width = canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Yosh illustration surface is unavailable");
  const context = ctx;
  context.scale(2, 2);
  const path = new Float32Array(56),
    sample = { x: 0, y: 0 };
  const wash = context.createLinearGradient(116, 26, 50, 144);
  wash.addColorStop(0, "#FBF4E6");
  wash.addColorStop(1, "#EFE4D2");
  const left: number[] = [],
    right: number[] = [];
  function finishStroke() {
    if (left.length < 4) return;
    context.moveTo(left[0], left[1]);
    for (let i = 2; i < left.length; i += 2) context.lineTo(left[i], left[i + 1]);
    for (let i = right.length - 2; i >= 0; i -= 2) context.lineTo(right[i], right[i + 1]);
    context.closePath();
  }
  const engrave = makeEngraver(path, {
    reset() {
      left.length = right.length = 0;
      context.beginPath();
    },
    begin() {
      finishStroke();
      left.length = right.length = 0;
    },
    point(x, y, dx, dy, width) {
      const k = (0.5 * width) / Math.max(0.0001, Math.hypot(dx, dy)),
        nx = -dy * k,
        ny = dx * k;
      left.push(x + nx, y + ny);
      right.push(x - nx, y - ny);
    },
    finish() {
      finishStroke();
      context.fill();
    },
  });
  return {
    update(
      time: number,
      flightTime: number,
      weight: number,
      cues: BridgeCues,
      past: (delay: number) => BridgeCues,
    ) {
      const face = shapeBridgeActor(time, flightTime, weight, cues, past, path);
      const body = new Path2D();
      body.moveTo(path[0], path[1]);
      for (let i = 2; i < 56; i += 6)
        body.bezierCurveTo(path[i], path[i + 1], path[i + 2], path[i + 3], path[i + 4], path[i + 5]);
      body.closePath();
      context.clearRect(0, 0, 160, 160);
      context.fillStyle = wash;
      context.fill(body);
      context.save();
      context.clip(body);
      context.fillStyle = "rgba(83,72,61,.60)";
      engrave(cues.sleep);
      context.restore();
      context.lineWidth = 1.4;
      context.lineJoin = "round";
      context.strokeStyle = "#53483D";
      context.stroke(body);
      context.fillStyle = "#53483D";
      for (let i = 0; i < 2; i++) {
        const offset = (i - 0.5) * (15 + 2 * cues.sleep),
          open = i === 0 ? face.left : face.right;
        context.save();
        context.translate(face.x + offset * Math.cos(face.angle), face.y + offset * Math.sin(face.angle));
        context.rotate(face.angle + 0.08 + 0.1 * cues.skim + 0.14 * cues.peek);
        const w = 2.75 + (1 - open) * 2.6,
          h = 6.45 * open + 0.94 * (1 - open);
        context.beginPath();
        for (let j = 0; j <= 48; j++) {
          const t = (j * Math.PI) / 24,
            s = Math.sin(t),
            x = w * Math.cos(t),
            y = h * s + face.curve * (1 - open) * s * s;
          if (j === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.closePath();
        context.fill();
        context.restore();
      }
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (let i = 0; i < 126; i++) {
        const q = atPath(path, i / 14, sample);
        minX = Math.min(minX, q.x);
        maxX = Math.max(maxX, q.x);
        minY = Math.min(minY, q.y);
        maxY = Math.max(maxY, q.y);
      }
      return {
        left: (minX - 0.8) / 160 - 0.5,
        right: (maxX + 0.8) / 160 - 0.5,
        top: (minY - 0.8) / 160 - 0.5,
        bottom: (maxY + 0.8) / 160 - 0.5,
      };
    },
  };
}
