import type { BridgeCues } from "./bridge-story";

// The nine cubic segments always describe the same anatomy, starting at the back tip:
// shoulder, crown, cheek, belly, front tip, notch, middle tip, notch, back tip.
type Drawing = { contour: number[]; face: readonly [number, number, number] };
const drift: Drawing = {
  // prettier-ignore
  contour: [16,107, 30,103,42,89,58,68, 76,43,89,22,109,20,
    134,16,147,36,141,63, 139,83,131,99,121,111, 109,126,98,134,85,138,
    92,129,98,120,99,112, 85,126,63,139,40,138, 54,128,65,113,69,100,
    53,110,31,112,16,107],
  face: [117, 53, 0.055],
};
const read: Drawing = {
  // prettier-ignore
  contour: [22,95, 29,105,45,103,56,83, 69,57,71,26,93,18,
    115,8,133,23,136,46, 140,68,131,91,121,108, 110,125,95,135,80,139,
    89,127,93,120,94,113, 81,129,60,138,40,135, 54,125,62,113,65,99,
    45,115,29,111,22,95],
  face: [112, 44, -0.19],
};
const skim: Drawing = {
  // prettier-ignore
  contour: [5,88, 22,64,43,78,65,66, 86,57,102,36,124,38,
    144,39,152,52,147,68, 143,84,131,93,112,99, 99,103,79,122,47,118,
    54,113,59,108,64,103, 46,115,29,106,15,114, 22,104,32,96,45,90,
    31,93,18,80,5,88],
  face: [129, 61, 0.04],
};
const glance: Drawing = {
  // prettier-ignore
  contour: [13,103, 24,115,45,106,58,86, 71,65,77,35,99,24,
    120,13,140,26,138,49, 136,72,130,94,119,109, 109,125,99,134,82,139,
    91,128,95,119,95,112, 78,129,56,141,35,137, 49,126,58,116,65,102,
    45,116,23,117,13,103],
  face: [113, 51, -0.15],
};
const peek: Drawing = {
  // prettier-ignore
  contour: [12,52, 25,69,43,73,62,68, 81,63,97,55,116,60,
    137,65,148,80,146,98, 143,113,131,123,118,119, 96,112,78,124,53,124,
    63,120,72,113,77,108, 58,112,36,107,22,96, 37,101,48,98,57,92,
    34,92,17,74,12,52],
  face: [125, 94, 0.37],
};
const sleep: Drawing = {
  // prettier-ignore
  contour: [20,138, 12,119,24,95,46,79, 65,65,90,60,108,65,
    130,70,146,88,143,110, 142,130,130,140,114,140, 94,141,77,136,51,141,
    53,139,55,137,59,135.5, 49,138,38,139.8,24,139, 25,138,26,137.3,28,136.4,
    25,137.6,22,138.3,20,138],
  face: [117, 108, 0.12],
};

const mix = (a: number, b: number, w: number) => a + (b - a) * w;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const u = clamp(v);
  return u * u * (3 - 2 * u);
};
const headX = [0, -1.6, 5.9, 7.3, 4.3, 1.4, 0, -0.3];
const headY = [0, 4, -5.8, -8.3, -4, -1, 0.4, 0.5];
const bellyY = [0, 4, 2, -4, -5.1, -2, 0.3, 0.5];
const curl = [0, -0.07, -0.36, 0.28, 1.06, 0.38, -0.22, -0.09];
function cycle(values: number[], seconds: number) {
  const phase = (seconds * 8) / 1.8;
  const i = Math.floor(phase),
    u = phase - i,
    j = ((i % 8) + 8) % 8;
  const b = values[j],
    c = values[(j + 1) % 8];
  const v = (c - values[(j + 7) % 8]) * 0.5,
    w = (values[(j + 2) % 8] - b) * 0.5;
  return b + u * (v + u * (3 * (c - b) - 2 * v - w + u * (2 * (b - c) + v + w)));
}

type Weights = { head: number; belly: number; tips: number[] };
function weights(t: number): Weights {
  const tips = [0, 7, 5].map((center) => {
    const d = Math.abs(t - center);
    return 1 - smooth(Math.min(d, 9 - d) / 1.14);
  });
  const tail = tips.reduce((a, b) => a + b, 0);
  const head = (1 - tail) * smooth((t - 0.15) / 1.05) * (1 - smooth((t - 3.08) / 1.44));
  return { head, belly: Math.max(0, 1 - tail - head), tips };
}
const anatomy = Array.from({ length: 28 }, (_, i) => weights(i / 3));
const delays = [0.11, 0.145, 0.18];
const poseWeights = (c: BridgeCues) => [
  c.read,
  c.skim,
  c.glance,
  0.32 * c.brake * (1 - c.land),
  c.peek,
  c.sleep,
];
const drawings = [read, skim, glance, read, peek, sleep];

/** Local drawing units, y down. The scene places the character after sampling this rig. */
export function shapeBridgeActor(
  time: number,
  flightTime: number,
  intensity: number,
  cues: BridgeCues,
  past: (delay: number) => BridgeCues,
  controls: Float32Array,
) {
  const current = poseWeights(cues),
    body = past(0.07),
    torso = poseWeights(body);
  const tails = delays.map((d) => poseWeights(past(d)));
  const headDX = cycle(headX, flightTime) * intensity,
    headDY = cycle(headY, flightTime) * intensity;
  const bellyDY = cycle(bellyY, flightTime) * intensity,
    bellyDX = cycle(headX, flightTime - 0.145) * intensity * 0.59;
  const waves = delays.map((d) => cycle(curl, flightTime - d) * intensity);
  const breath = Math.sin(time * 1.85);
  for (let i = 0; i < 28; i++) {
    const { head, belly, tips } = anatomy[i],
      idx = i * 2;
    let x = drift.contour[idx],
      y = drift.contour[idx + 1];
    for (let j = 0; j < drawings.length; j++) {
      const delayed =
        current[j] * head +
        torso[j] * belly +
        tails[0][j] * tips[0] +
        tails[1][j] * tips[1] +
        tails[2][j] * tips[2];
      const w = j === 1 ? mix(current[j], delayed, 0.52) : delayed;
      x = mix(x, drawings[j].contour[idx], w);
      y = mix(y, drawings[j].contour[idx + 1], w);
    }
    const tuck = cues.tuck * (1 - head);
    x += head * headDX + belly * bellyDX + (81 - x) * 0.16 * tuck;
    y += head * headDY + belly * bellyDY - 6 * tuck;
    for (let tip = 0; tip < 3; tip++) {
      x -= tips[tip] * waves[tip] * (7 - tip);
      y -= tips[tip] * waves[tip] * (19 - 2 * tip);
      y += tips[tip] * Math.sin(3.1 * time - 0.8 * tip) * 1.3 * cues.read;
    }
    y += (head * 7 + belly * 3) * (cues.settle ?? 0);
    y += cues.sleep * (140 - y) * breath * 0.022;
    controls[idx] = x;
    controls[idx + 1] = y;
  }
  // A pure closure prevents a hairline gap at the first tail tip during shearing.
  controls[54] = controls[0];
  controls[55] = controls[1];
  let x = drift.face[0],
    y = drift.face[1],
    angle = drift.face[2];
  for (let i = 0; i < drawings.length; i++) {
    x = mix(x, drawings[i].face[0], current[i]);
    y = mix(y, drawings[i].face[1], current[i]);
    angle = mix(angle, drawings[i].face[2], current[i]);
  }
  const awake = 1 - cues.sleep;
  x +=
    headDX +
    awake *
      (7.3 * (cues.productLookX ?? 1) * cues.notice - 9.4 * cues.glance + 2 * cues.skim + 1.3 * cues.peek);
  y +=
    headDY +
    awake * (5.3 * (cues.productLookY ?? 0.6) * cues.notice - 2 * cues.skim + 4.2 * cues.peek) +
    7 * (cues.settle ?? 0);
  y += cues.sleep * (140 - y) * breath * 0.022;
  const b = (time + 0.32) % 4.17;
  const blink = smooth(Math.abs(b - 0.108) / 0.093);
  const focus = Math.max(cues.read, cues.wink, cues.peek);
  const open = (blink + (1 - blink) * focus) * awake;
  return {
    x,
    y,
    angle,
    left: open * (1 - cues.wink),
    right: open,
    curve: 2.8 * cues.sleep - 4.7 * cues.wink,
  };
}
