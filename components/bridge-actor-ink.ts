export type InkPoint = { x: number; y: number };
type InkPen = {
  reset(): void;
  begin(): void;
  point(x: number, y: number, dx: number, dy: number, width: number): void;
  finish(): void;
};
export function atPath(path: Float32Array, t: number, out: InkPoint) {
  const s = Math.min(8, Math.floor(t)),
    i = s * 6;
  const v = t - s,
    u = 1 - v,
    a = u * u * u,
    b = 3 * u * u * v,
    c = 3 * u * v * v,
    d = v * v * v;
  out.x = a * path[i] + b * path[i + 2] + c * path[i + 4] + d * path[i + 6];
  out.y = a * path[i + 1] + b * path[i + 3] + c * path[i + 5] + d * path[i + 7];
  return out;
}

export function makeEngraver(path: Float32Array, hatch: InkPen) {
  const p = { x: 0, y: 0 },
    p0 = { x: 0, y: 0 },
    p1 = { x: 0, y: 0 };
  const tangent = (t: number) => {
    atPath(path, Math.max(0, t - 0.004), p0);
    atPath(path, Math.min(9, t + 0.004), p1);
    const dx = p1.x - p0.x,
      dy = p1.y - p0.y;
    const length = Math.max(0.001, Math.hypot(dx, dy));
    return [dx / length, dy / length];
  };
  return function engrave(rest: number) {
    hatch.reset();
    // Shallow nested cuts follow the sweep from the back tip towards the crown.
    for (let i = 0; i < 14; i++) {
      const seed = (Math.sin(43.8 * i + 2) + 1) / 2;
      const begin = 0.015 + i * 0.061 + seed * 0.12,
        end = begin + 0.55 + seed * 0.33 + (i % 4) * 0.06;
      hatch.begin();
      for (let j = 0; j <= 18; j++) {
        const u = j / 18,
          t = begin + (end - begin) * u;
        atPath(path, t, p);
        const [dx, dy] = tangent(t);
        const offset = 0.75 + (i % 5) * 0.72 + Math.sin(Math.PI * u) * (0.25 + 2.2 * seed);
        hatch.point(
          p.x - dy * offset,
          p.y + dx * offset,
          dx,
          dy,
          0.08 + Math.sin(Math.PI * u) ** 0.65 * (0.36 + seed * 0.31),
        );
      }
    }
    // Cuts along the belly lengthen and curve into the tail folds. Stencil clipping
    // lets each nib run all the way to the edge without crossing the outline.
    for (let i = 0; i < 76; i++) {
      const t = 3.04 + ((i + 0.22 * Math.sin(i * 3.1)) / 76) * 5.9;
      atPath(path, t, p);
      const x = p.x,
        y = p.y,
        length = 8 + 5 * Math.sin(i * 0.47) ** 2 + 3 * Math.sin(i * 0.23);
      const dx = length * (0.62 + rest * 0.18),
        dy = -length * (1.1 - rest * 0.14);
      hatch.begin();
      for (let j = 0; j <= 7; j++) {
        const u = j / 7,
          bend = Math.sin(u * Math.PI) * (1.35 + 0.8 * Math.sin(i * 0.9));
        hatch.point(
          x + dx * u - bend,
          y + dy * u,
          dx - 3.9 * Math.cos(u * Math.PI),
          dy,
          (0.47 + 0.14 * Math.sin(i * 1.91)) * (0.1 + Math.sin(Math.PI * u) ** 0.55),
        );
      }
    }
    // The two short interior creases continue the fold above each tucked tip.
    for (const notch of [6, 8]) {
      atPath(path, notch, p);
      const rx = notch === 6 ? 51 : 20,
        ry = notch === 6 ? 141 : 138;
      const x = p.x + (rx - p.x) * rest,
        y = p.y + (ry - p.y) * rest;
      const dx = 13 + rest * (notch === 6 ? 24 : 20),
        dy = -13 - rest * (notch === 6 ? 33 : 31),
        curve = 3 + rest * (notch === 6 ? 22 : 13);
      hatch.begin();
      for (let j = 0; j <= 12; j++) {
        const u = j / 12;
        hatch.point(
          x + u * dx,
          y + u * dy + curve * u * u,
          dx,
          dy + 2 * curve * u,
          (1 - u) * (0.55 + rest * 1.05) + 0.06,
        );
      }
    }
    // A fan of feathery cuts darkens the two creases as the blanket of tail folds
    // underneath the flank. Vary the endpoint so the marks die into the paper.
    if (rest > 0.005) {
      for (let i = 0; i < 18; i++) {
        const inside = i < 9,
          n = i % 9,
          x = (inside ? 51 : 20) + n * 0.62,
          y = (inside ? 141 : 138) - n * 0.13;
        const dx = 11 + 1.9 * n,
          dy = -(10 + 2.5 * n);
        hatch.begin();
        for (let j = 0; j <= 10; j++) {
          const u = j / 10,
            bend = (inside ? 8 : 5) * u * u;
          hatch.point(
            x + dx * u,
            y + dy * u + bend,
            dx,
            dy + (inside ? 16 : 10) * u,
            rest * (0.06 + 0.54 * Math.sin(Math.PI * u) ** 0.65),
          );
        }
      }
    }
    hatch.finish();
  };
}
