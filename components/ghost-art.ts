const ink = "#54483A";

export const ghostPoses = [
  "sleeping", "daydreaming", "curious", "greeting", "drifting",
  "dashing", "delighted", "startled", "stretching",
] as const;

export type GhostPose = typeof ghostPoses[number];
type PoseFrame = {
  angle: number; width: number; height: number; lift: number; tail: number;
  leftEye: number; rightEye: number; eyeCurve: number;
};

const profiles: Record<GhostPose, PoseFrame> = {
  sleeping:   { angle: .72, width: 1.06, height: .78, lift: -21, tail: -4, leftEye: 0, rightEye: 0, eyeCurve: 3 },
  daydreaming:{ angle: -.12, width: .97, height: 1, lift: 1, tail: 0, leftEye: 1, rightEye: 1, eyeCurve: 0 },
  curious:    { angle: .25, width: 1.06, height: .94, lift: 1, tail: 3, leftEye: .85, rightEye: 1, eyeCurve: 0 },
  greeting:   { angle: -.17, width: .97, height: 1, lift: 4, tail: 19, leftEye: 0, rightEye: 1, eyeCurve: -3 },
  drifting:   { angle: .04, width: 1, height: 1, lift: 2, tail: 0, leftEye: 1, rightEye: 1, eyeCurve: 0 },
  dashing:    { angle: .41, width: 1.14, height: .79, lift: 3, tail: -3, leftEye: .82, rightEye: .82, eyeCurve: 0 },
  delighted:  { angle: -.13, width: .99, height: 1, lift: 11, tail: 8, leftEye: 0, rightEye: 0, eyeCurve: -4 },
  startled:   { angle: -.21, width: .9, height: 1.06, lift: 9, tail: 11, leftEye: 1.25, rightEye: 1.25, eyeCurve: 0 },
  stretching: { angle: -.18, width: .88, height: 1.09, lift: 4, tail: -5, leftEye: .1, rightEye: .1, eyeCurve: 2 },
};

function animatedFrame(pose: GhostPose, time: number): PoseFrame {
  const profile = profiles[pose];
  const speed = pose === "dashing" ? 10 : pose === "sleeping" ? 1.8 : 4.3;
  const wave = Math.sin(time * speed);
  const flutter = Math.sin(time * speed * 1.6 - .8);
  const sleeping = pose === "sleeping";
  const blinkPhase = (time + .7) % 4.1;
  const blink = .1 + .9 * Math.min(1, Math.abs(blinkPhase - .084) / .084);
  return {
    angle: profile.angle + wave * (sleeping ? .015 : .032),
    width: profile.width + wave * (sleeping ? .012 : .022),
    height: profile.height - wave * .023,
    lift: profile.lift + wave * (sleeping ? .7 : 2.8),
    tail: profile.tail + flutter * (sleeping ? 1.2 : 7),
    leftEye: profile.leftEye * blink,
    rightEye: profile.rightEye * blink,
    eyeCurve: profile.eyeCurve,
  };
}

export function ghostFrame(pose: GhostPose, time: number, previousPose = pose, blend = 1): PoseFrame {
  const frame = animatedFrame(pose, time);
  if (blend >= 1 || previousPose === pose) return frame;
  const previous = animatedFrame(previousPose, time);
  const progress = blend * blend * (3 - 2 * blend);
  for (const key of Object.keys(frame) as (keyof PoseFrame)[]) {
    frame[key] = previous[key] + (frame[key] - previous[key]) * progress;
  }
  return frame;
}

function drawBody(context: CanvasRenderingContext2D, { tail }: PoseFrame) {
  const outline = new Path2D();
  outline.moveTo(18, 108 - tail);
  outline.bezierCurveTo(47, 90 - tail * .4, 63, 34, 104, 22);
  outline.bezierCurveTo(136, 13, 148, 36, 139, 69);
  outline.bezierCurveTo(132, 100, 125, 126, 88, 137 + tail * .24);
  outline.quadraticCurveTo(99, 125, 101, 112);
  outline.quadraticCurveTo(76, 138 + tail * .49, 44, 137 - tail * .29);
  outline.quadraticCurveTo(69, 122, 73, 98);
  outline.quadraticCurveTo(49, 115 - tail * .45, 18, 108 - tail);
  outline.closePath();

  const tone = context.createLinearGradient(110, 44, 54, 135);
  tone.addColorStop(0, "#F8F0E1");
  tone.addColorStop(.48, "#F5ECDD");
  tone.addColorStop(1, "#E6D6BD");
  context.fillStyle = tone;
  context.fill(outline);

  context.save();
  context.clip(outline);
  context.strokeStyle = ink;
  for (let stroke = 0; stroke < 25; stroke++) {
    const offset = stroke * 2.45;
    const grain = Math.sin(stroke * 5.37);
    context.globalAlpha = .55 - stroke * .014;
    context.lineWidth = .55 + grain * .13;
    context.beginPath();
    context.moveTo(17 + offset * 1.09, 109 - offset * .81 - tail * .72);
    context.bezierCurveTo(42 + offset, 98 - offset * .83 - tail * .57,
      64 + offset * .38, 48 - offset * .51,
      82 + offset * .72, 37 - offset * .25 + grain * 1.9);
    context.stroke();
  }
  for (let stroke = 0; stroke < 24; stroke++) {
    const offset = stroke * 3.14;
    const grain = Math.sin(stroke * 4.76);
    context.globalAlpha = .33 + grain * .12;
    context.lineWidth = .58 + grain * .14;
    context.beginPath();
    context.moveTo(38 + offset * 1.2, 141 - offset * .35 - tail * .16);
    context.quadraticCurveTo(56 + offset * 1.2, 136 - offset * .66,
      70 + offset * .91, 108 - offset * .47 + grain * 4);
    context.stroke();
  }
  context.globalAlpha = .2;
  context.lineWidth = .45;
  for (let stroke = 0; stroke < 10; stroke++) {
    const offset = stroke * 2.2;
    context.beginPath();
    context.moveTo(21 + offset * 3, 110 - tail * .55 + offset * 1.2);
    context.quadraticCurveTo(52 + offset, 110 - tail * .22,
      78 + offset, 89 + offset * .22);
    context.stroke();
  }
  context.restore();
  context.lineWidth = 1.25;
  context.strokeStyle = ink;
  context.stroke(outline);

  context.globalAlpha = .58;
  context.lineWidth = .72;
  context.beginPath();
  context.moveTo(135, 56);
  context.bezierCurveTo(133, 77, 125, 107, 107, 122);
  context.moveTo(25, 106 - tail);
  context.quadraticCurveTo(54, 107 - tail * .33, 68, 98);
  context.stroke();
}

function drawEye(context: CanvasRenderingContext2D, center: number, openness: number, curve: number) {
  if (openness > .3) {
    context.beginPath();
    context.ellipse(center, 56, 2.45, 6.1 * openness, .1, 0, 2 * Math.PI);
    context.fillStyle = ink;
    context.fill();
    return;
  }
  context.beginPath();
  context.moveTo(center - 4, 56);
  context.quadraticCurveTo(center, 56 + curve * 1.7, center + 4, 56);
  context.strokeStyle = ink;
  context.lineWidth = 1.8;
  context.stroke();
}

export function drawGhost(context: CanvasRenderingContext2D, frame: PoseFrame) {
  context.save();
  context.lineJoin = "round";
  context.lineCap = "round";
  context.translate(80, 86 - frame.lift);
  context.rotate(frame.angle);
  context.scale(frame.width, frame.height);
  context.translate(-80, -86);
  context.save();
  drawBody(context, frame);
  context.restore();
  drawEye(context, 110, frame.leftEye, frame.eyeCurve);
  drawEye(context, 124, frame.rightEye, frame.eyeCurve);
  context.restore();
}
