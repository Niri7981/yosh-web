"use client";

import { useEffect, useRef, useState } from "react";
import { drawGhost, ghostFrame, ghostPoses, type GhostPose } from "@/components/ghost-art";

export default function CharacterPreview() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef<GhostPose>("daydreaming");
  const [pose, setPose] = useState<GhostPose>("daydreaming");

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.scale(2, 2);
    const start = performance.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let from = target.current;
    let to = from;
    let switchedAt = start;
    let frameId = 0;

    function tick(now: number) {
      if (!context) return;
      if (target.current !== to) {
        from = to;
        to = target.current;
        switchedAt = now;
      }
      context.clearRect(0, 0, 160, 160);
      const progress = Math.min(1, (now - switchedAt) / 440);
      drawGhost(context, reducedMotion.matches ? ghostFrame(to, 0) : ghostFrame(to, (now - start) / 1000, from, progress));
      frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      context.resetTransform();
    };
  }, []);

  return (
    <main style={{ width: "min(34rem, calc(100% - 2rem))", margin: "8vh auto", textAlign: "center" }}>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "3rem", fontWeight: 400 }}>Yosh character studies</h1>
      <canvas ref={canvas} width={320} height={320} role="img" aria-label={`Yosh, ${pose}`} style={{ width: "min(100%, 20rem)", height: "auto" }} />
      <label>
        Pose{" "}
        <select value={pose} onChange={(event) => {
          const next = ghostPoses.find((candidate) => candidate === event.target.value);
          if (!next) return;
          target.current = next;
          setPose(next);
        }}>
          {ghostPoses.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
    </main>
  );
}
