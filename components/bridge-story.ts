export type BridgeCues = {
  notice: number; read: number; tuck: number; skim: number;
  glance: number; wink: number; brake: number; peek: number; land: number; sleep: number;
  productLookX?: number; productLookY?: number; settle?: number;
};

type Mode = "hero" | "footer";
export type BridgeSignBounds = { left: number; right: number; top: number; bottom: number };
export type BridgeStoryLayout = {
  width: number; height: number; deckY: number; ghostSize: number;
  signs: readonly BridgeSignBounds[];
  /** Center of the stone's top surface, in the same CSS pixels as the sign bounds. */
  restX: number; restY: number;
  /** Highest ink on the foreground railing and half of the cap's actual width, in CSS pixels. */
  railY?: number; capHalfWidth?: number;
};

const beat = {
  enter: .85, read: 2.65, leave: 3.2, launch: 4.55, apex: 5.24, clear: 5.91,
  docs: 8.08, stop: 11.95, upright: 13.57, touch: 14.66,
  asleep: 15.75,
};
// Leave a full cycle in view before the first notice, even where Product sits near the edge.
const entryLead = 1.35;
const windStart = 4.87 + entryLead;

function ramp(t: number, start: number, end: number) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

function envelope(t: number, start: number, peak: number, release: number, end: number) {
  return ramp(t, start, peak) * (1 - ramp(t, release, end));
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const center = (sign: BridgeSignBounds) => (sign.left + sign.right) / 2;
function ending(t: number, layout: BridgeStoryLayout) {
  const { signs: [, how, docs, roadmap], ghostSize: size } = layout;
  const clear = how.right + size * .51 + 3;
  const end = layout.restX;
  const distance = Math.max(1, end - clear);
  // At narrow widths the tail clears How just as the face arrives at Docs. On wide
  // screens there is more uninterrupted cruising between the same two landmarks.
  const slowFrom = Math.max(clear, Math.min(center(docs), center(roadmap), end));
  const cruiseFraction = (slowFrom - clear) / distance;
  const cruiseTime = cruiseFraction / (2 - cruiseFraction) * (beat.stop - beat.clear);
  const coastTime = beat.stop - beat.clear - cruiseTime;
  const speed = distance / (cruiseTime + coastTime / 2);
  const dt = Math.max(0, t - beat.clear);
  const u = Math.max(0, Math.min(1, (dt - cruiseTime) / coastTime));
  // Integrate v = speed × (1 - smoothstep(u)). Distance and velocity have the
  // same derivative at the cruise/brake boundary and velocity is zero at the pier.
  const travel = Math.min(dt, cruiseTime) + coastTime * (u - u ** 3 + .5 * u ** 4);
  return { x: clear + speed * travel, speed, clear, brake: ramp(u, 0, 1) };
}

/** Delayed samples use the same continuous clock as the face and route. */
export function bridgeCuesAt(_mode: Mode, elapsed: number, layout?: BridgeStoryLayout): BridgeCues {
  const t = Math.max(0, elapsed) - entryLead;
  return {
    notice: envelope(t, 1.67, 1.98, 2.89, 3.17),
    read: envelope(t, 1.96, beat.read, 3.06, 3.55),
    tuck: envelope(t, 4.21, 4.52, 4.59, 4.94),
    skim: envelope(t, 4.51, 4.96, 5.39, 5.98),
    glance: envelope(t, beat.clear, 6.11, 6.42, 6.64),
    wink: envelope(t, 6.15, 6.24, 6.29, 6.42),
    brake: layout ? ending(t, layout).brake : ramp(t, beat.docs, beat.stop),
    peek: envelope(t, beat.stop, 12.45, 13.02, beat.upright),
    land: ramp(t, beat.upright, beat.touch),
    settle: envelope(t, beat.touch, 14.80, 14.81, 15.03),
    sleep: ramp(t, 14.89, beat.asleep),
  };
}

const routeTimes = [beat.enter - entryLead, .26, beat.read, beat.leave, beat.leave + .45, beat.launch, beat.apex, beat.clear];

/** Harmonic tangents keep the real velocity continuous at the signposts. Equal consecutive
 *  positions produce a true stationary hold, with zero velocity at both ends. */
function routeX(t: number, x: number[], exitSpeed: number) {
  if (t <= routeTimes[0]) return x[0];
  const last = x.length - 1;
  if (t >= routeTimes[last]) return x[last];
  const slope = (i: number) => (x[i + 1] - x[i]) / (routeTimes[i + 1] - routeTimes[i]);
  const tangent = (i: number) => {
    if (!i) return 0;
    if (i === last) return exitSpeed;
    const before = slope(i - 1), after = slope(i);
    return before > 0 && after > 0 ? 2 * before * after / (before + after) : 0;
  };
  const i = routeTimes.findIndex(end => t < end) - 1;
  const span = routeTimes[i + 1] - routeTimes[i];
  const u = (t - routeTimes[i]) / span;
  const eased = u * u * (3 - 2 * u);
  return mix(x[i], x[i + 1], eased) + span * u * (1 - u) *
    ((1 - u) * tangent(i) - u * tangent(i + 1));
}

function storyPhase(t: number, brake: number) {
  if (t < beat.enter - entryLead) return "waiting";
  if (t < 1.67) return "drifting";
  if (t < beat.read) return "noticing";
  if (t < beat.leave) return "reading";
  if (t < 4.21) return "departing";
  if (t < beat.launch) return "tucking";
  if (t < beat.clear) return "skimming";
  if (t < 6.64) return "looking-back";
  if (!brake) return "cruising";
  if (t < beat.stop) return "braking";
  if (t < beat.upright) return "peeking";
  if (t < beat.touch) return "landing";
  return t < beat.asleep ? "settling" : "sleeping";
}

export function sampleBridgeStory(mode: Mode, elapsed: number, layout: BridgeStoryLayout) {
  const { ghostSize: size, deckY, restY } = layout;
  const [product, how, docs, roadmap] = layout.signs;
  const passTime = Math.max(0, elapsed);
  const t = passTime - entryLead;
  const exit = ending(t, layout);
  const cues = bridgeCuesAt(mode, elapsed, layout);
  const radius = .5 * size;
  const gap = 5;

  // Read beside the plaque wherever there is room. The exit has a vertical lead:
  // Yosh starts rising while the nose is still on the safe side of the sign.
  const readX = Math.max(size * .45, product.left - radius - 9);
  const beside = ramp(product.left - readX - radius, 0, 7);
  const freeLead = readX + size * .13;
  const liftX = mix(freeLead, Math.max(readX, Math.min(freeLead, product.left - radius - gap)), beside);
  const apexX = center(how);
  const x = t >= beat.clear ? exit.x : routeX(t, [-size * .62, Math.min(size * .25, readX * .66),
    readX, readX, liftX, mix(liftX, apexX, .49), apexX, exit.clear], exit.speed);

  const railY = layout.railY ?? deckY - size * .25;
  const lowY = railY - radius - gap;
  const productY = Math.min(lowY, product.top - radius - gap);
  const rise = ramp(t, beat.leave, beat.leave + .45);
  const clearProduct = product.right + radius + gap;
  const pastProduct = ramp(x, clearProduct, clearProduct + size * .68);
  let y = mix(lowY, productY, (1 - beside * (1 - rise)) * (1 - pastProduct));

  // The whole outline, including a dragging tail, must clear each post and finial.
  // Enter the high lane once for the two final signs so they read as a single coast.
  const beforeHow = how.left - radius - gap;
  const afterHow = how.right + radius + gap;
  const arc = ramp(x, beforeHow - size * .75, beforeHow) *
    (1 - ramp(x, afterHow, afterHow + size * .85));
  const extraLift = Math.min(size * .17, Math.max(0, how.top - 2 * radius - 14));
  const crest = Math.sin(Math.PI * ramp(x, beforeHow, afterHow));
  const skimY = how.top - radius - gap - extraLift * (.35 + .65 * crest);
  y = mix(y, Math.min(y, skimY), arc);

  const docsEntry = docs.left - radius - gap;
  const coast = ramp(x, docsEntry - size * .9, docsEntry);
  y = mix(y, Math.min(y, Math.min(docs.top, roadmap.top) - radius - gap), coast);
  y = mix(y, Math.min(y, restY - size * .77), cues.brake);
  y = mix(y, restY, cues.land);
  // The cycle keeps its phase while reading and landing; only its contribution is blended.
  const eyeDX = center(product) - (x + size * .23);
  const eyeDY = (product.top + product.bottom) / 2 - (y - size * .15);
  const eyeDistance = Math.max(1, Math.hypot(eyeDX, eyeDY));
  cues.productLookX = eyeDX / eyeDistance;
  cues.productLookY = eyeDY / eyeDistance;
  const flightWeight = ramp(passTime, beat.enter, 1.28) * (1 - cues.read) *
    (1 - .74 * cues.skim) * (1 - .39 * cues.tuck) * (1 - cues.brake);
  return { x, y, flightWeight, flightTime: Math.max(0, elapsed - beat.enter),
    cues, phase: storyPhase(t, cues.brake), passTime, windStart };
}

type ActorBounds = { left: number; right: number; top: number; bottom: number };

/** Project the rig's painted footprint into stage coordinates. At the final descent the
 * moving underside is the support point, so folding the tails never pushes through stone. */
export function placeBridgeActor(
  route: ReturnType<typeof sampleBridgeStory>, layout: BridgeStoryLayout, bounds: ActorBounds,
) {
  const { x, cues } = route;
  const size = layout.ghostSize;
  const left = x + size * bounds.left;
  const right = x + size * bounds.right;
  const bottom = size * bounds.bottom;
  let y = route.y - bottom * cues.land;

  // A feather outside each physical edge prevents a change of limit on the first pixel
  // of overlap. The full constraint is already active when the two silhouettes meet.
  function clearSpan(from: number, to: number, top: number, gap: number) {
    const separation = Math.max(from - right, left - to);
    // The approach buffer shrinks as Yosh settles. An adjacent sign outside the
    // footprint must never lift a sleeping body off its stone.
    const feather = size * .2 * (1 - cues.land);
    if (separation > 0 && separation >= feather) return;
    const influence = separation <= 0 ? 1 : 1 - ramp(separation, 0, feather);
    y = mix(y, Math.min(y, top - bottom - gap), influence);
  }
  for (const sign of layout.signs) clearSpan(sign.left, sign.right, sign.top, 4);
  const cap = layout.capHalfWidth ?? size * .51;
  clearSpan(0, layout.restX - cap, layout.railY ?? layout.deckY - size * .25, 3);
  clearSpan(layout.restX - cap, layout.restX + cap, layout.restY, 3 * (1 - cues.land));
  return { x, y };
}
