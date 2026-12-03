"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, type PointerEvent } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { drawGhost, ghostFrame, type GhostPose } from "./ghost-art";

const poses = {
  idle: "daydreaming",
  focused: "curious",
  waiting: "daydreaming",
  curious: "curious",
  notified: "greeting",
  sleeping: "sleeping",
} satisfies Record<string, GhostPose>;

export default function Spirit({
  state = "idle",
  floating = true,
  interactive = true,
}: {
  state?: keyof typeof poses;
  floating?: boolean;
  interactive?: boolean;
}) {
  const { t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const x = useSpring(0, { stiffness: 120, damping: 20, mass: .7 });
  const y = useSpring(0, { stiffness: 120, damping: 20, mass: .7 });
  const pose = poses[state];

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const paint = (time: number) => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      drawGhost(context, ghostFrame(pose, time));
    };
    paint(0);
    if (!floating || reducedMotion) return;

    let frame = 0;
    let elapsed = 0;
    let lastTime = 0;
    let visible = false;
    function tick(time: number) {
      if (lastTime) elapsed += Math.min((time - lastTime) / 1000, .05);
      lastTime = time;
      paint(elapsed);
      frame = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", update);
    };
  }, [floating, pose, reducedMotion]);

  function respond(event: PointerEvent<HTMLDivElement>) {
    if (!interactive || reducedMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - bounds.left) / bounds.width - .5) * 4);
    y.set(((event.clientY - bounds.top) / bounds.height - .5) * 4);
  }

  return (
    <div className="spirit" data-floating={floating}>
      <div className="spirit-interaction" onPointerMove={respond} onPointerLeave={() => { x.set(0); y.set(0); }}>
        <motion.div className="spirit-emergence" style={{ x, y }}>
          <canvas className="spirit-art" ref={canvasRef} width={160} height={160} style={{ objectFit: "contain" }} role="img" aria-label={t.accessibility.spirit[state]} />
        </motion.div>
      </div>
    </div>
  );
}
