import {
  AlwaysStencilFunc,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  EqualStencilFunc,
  Group,
  KeepStencilOp,
  Mesh,
  MeshBasicMaterial,
  ReplaceStencilOp,
  ShapeUtils,
  Vector2,
} from "three";
import { atPath, makeEngraver } from "./bridge-actor-ink";
import { shapeBridgeActor } from "./bridge-actor-shape";
import type { BridgeCues } from "./bridge-story";

const ink = "#53483D";
const segments = 9,
  subdivisions = 14,
  count = segments * subdivisions;

function dynamicAttribute(array: Float32Array, size: number) {
  return new BufferAttribute(array, size).setUsage(DynamicDrawUsage);
}

// Every ribbon uses the same indexed triangle strip. Stroke widths and curvature stay in
// illustration space as the contour changes, including on devices that render GL lines at 1px.
function strokeBatch(maxPairs: number, material: MeshBasicMaterial) {
  const geometry = new BufferGeometry(),
    vertices = dynamicAttribute(new Float32Array(maxPairs * 6), 3);
  const indices = new BufferAttribute(new Uint16Array(maxPairs * 6), 1).setUsage(DynamicDrawUsage);
  geometry.setAttribute("position", vertices);
  geometry.setIndex(indices);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  let pairs = 0,
    used = 0,
    start = 0;
  return {
    mesh,
    geometry,
    reset() {
      pairs = 0;
      used = 0;
    },
    begin() {
      start = pairs;
    },
    point(x: number, y: number, dx: number, dy: number, width: number) {
      const f = (0.5 * width) / Math.max(0.0001, Math.hypot(dx, dy)),
        a = pairs * 2,
        nx = -dy * f,
        ny = dx * f;
      vertices.setXYZ(a, x + nx, y + ny, 0);
      vertices.setXYZ(a + 1, x - nx, y - ny, 0);
      if (pairs > start) {
        indices.array.set([a - 2, a - 1, a, a - 1, a + 1, a], used);
        used += 6;
      }
      pairs++;
    },
    finish() {
      geometry.setDrawRange(0, used);
      vertices.needsUpdate = true;
      indices.needsUpdate = true;
    },
  };
}

function eyeMesh(material: MeshBasicMaterial) {
  const geometry = new BufferGeometry(),
    slices = 24;
  const vertices = dynamicAttribute(new Float32Array((slices + 1) * 6), 3);
  geometry.setAttribute("position", vertices);
  geometry.setIndex(
    Array.from({ length: slices }, (_, i) => {
      const a = i * 2;
      return [a, a + 1, a + 2, a + 1, a + 3, a + 2];
    }).flat(),
  );
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;
  return {
    mesh,
    geometry,
    update(open: number, curve: number) {
      const w = 2.75 + (1 - open) * 2.6,
        h = 6.45 * open + 0.94 * (1 - open),
        bow = curve * (1 - open);
      for (let i = 0; i <= slices; i++) {
        const theta = (i * Math.PI) / slices,
          c = Math.cos(theta),
          sine = Math.sin(theta);
        const mid = bow * sine * sine;
        vertices.setXYZ(i * 2, w * c, mid - h * sine, 0);
        vertices.setXYZ(i * 2 + 1, w * c, mid + h * sine, 0);
      }
      vertices.needsUpdate = true;
    },
  };
}

export function createBridgeActor() {
  const group = new Group(),
    art = new Group();
  art.scale.set(1 / 160, -1 / 160, 1);
  art.position.set(-0.5, 0.5, 0);
  group.add(art);
  const solid = {
    transparent: true,
    side: DoubleSide,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  } as const;
  const bodyMaterial = new MeshBasicMaterial({
    ...solid,
    vertexColors: true,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: AlwaysStencilFunc,
    stencilZPass: ReplaceStencilOp,
  });
  const hatchMaterial = new MeshBasicMaterial({
    ...solid,
    color: ink,
    opacity: 0.6,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: EqualStencilFunc,
    stencilWriteMask: 0,
    stencilZPass: KeepStencilOp,
  });
  const outlineMaterial = new MeshBasicMaterial({ ...solid, color: ink });
  const geometry = new BufferGeometry();
  const vertices = dynamicAttribute(new Float32Array(count * 3), 3),
    colors = dynamicAttribute(new Float32Array(count * 3), 3);
  const tris = new BufferAttribute(new Uint16Array((count - 2) * 3), 1).setUsage(DynamicDrawUsage);
  geometry.setAttribute("position", vertices);
  geometry.setAttribute("color", colors);
  geometry.setIndex(tris);
  const body = new Mesh(geometry, bodyMaterial);
  body.renderOrder = 3;
  body.frustumCulled = false;
  const hatch = strokeBatch(1250, hatchMaterial),
    edge = strokeBatch(count + 2, outlineMaterial);
  hatch.mesh.renderOrder = 3.1;
  edge.mesh.renderOrder = 3.2;
  const eyes = [eyeMesh(outlineMaterial), eyeMesh(outlineMaterial)];
  art.add(body, hatch.mesh, edge.mesh, ...eyes.map((e) => e.mesh));
  const path = new Float32Array(56),
    poly = Array.from({ length: count }, () => new Vector2());
  const light = new Color("#FBF4E6"),
    shade = new Color("#E9DCC6"),
    tone = new Color();
  const engrave = makeEngraver(path, hatch);
  return {
    group,
    update(
      time: number,
      flightTime: number,
      weight: number,
      cues: BridgeCues,
      past: (delay: number) => BridgeCues,
    ) {
      const face = shapeBridgeActor(time, flightTime, weight, cues, past, path);
      let left = Infinity,
        top = Infinity,
        right = -Infinity,
        bottom = -Infinity;
      for (let i = 0; i < count; i++) {
        const q = atPath(path, i / subdivisions, poly[i]);
        vertices.setXYZ(i, q.x, q.y, 0);
        const amt = Math.max(0, Math.min(1, (q.y - 0.3 * q.x - 50) / 140));
        tone.copy(light).lerp(shade, amt);
        colors.setXYZ(i, tone.r, tone.g, tone.b);
        left = Math.min(left, q.x);
        top = Math.min(top, q.y);
        right = Math.max(right, q.x);
        bottom = Math.max(bottom, q.y);
      }
      const faces = ShapeUtils.triangulateShape(poly, []);
      for (let i = 0; i < faces.length; i++) tris.array.set(faces[i], i * 3);
      tris.needsUpdate = true;
      vertices.needsUpdate = true;
      colors.needsUpdate = true;
      geometry.setDrawRange(0, faces.length * 3);
      edge.reset();
      edge.begin();
      for (let i = 0; i <= count; i++) {
        const k = i % count,
          q = poly[k],
          prev = poly[(k + count - 1) % count],
          next = poly[(k + 1) % count];
        const line = 1.18 + 0.36 * Math.sin((k / count + 0.17) * Math.PI * 2) ** 2;
        edge.point(q.x, q.y, next.x - prev.x, next.y - prev.y, line);
      }
      edge.finish();
      engrave(cues.sleep);
      for (let i = 0; i < 2; i++) {
        const eye = eyes[i],
          offset = (i - 0.5) * (15 + 2 * cues.sleep);
        eye.mesh.position.set(
          face.x + offset * Math.cos(face.angle),
          face.y + offset * Math.sin(face.angle),
          0,
        );
        eye.mesh.rotation.z = face.angle + 0.08 + 0.1 * cues.skim + 0.14 * cues.peek;
        eye.update(i === 0 ? face.left : face.right, face.curve);
      }
      return {
        left: (left - 0.8) / 160 - 0.5,
        right: (right + 0.8) / 160 - 0.5,
        top: (top - 0.8) / 160 - 0.5,
        bottom: (bottom + 0.8) / 160 - 0.5,
      };
    },
    dispose() {
      art.clear();
      group.clear();
      for (const g of [geometry, hatch.geometry, edge.geometry, ...eyes.map((e) => e.geometry)])
        g.dispose();
      bodyMaterial.dispose();
      hatchMaterial.dispose();
      outlineMaterial.dispose();
    },
  };
}
