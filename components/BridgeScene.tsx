"use client";

import { useEffect, useRef } from "react";
import type { BridgeAnimation, BridgeMode } from "./bridge-animation";
import styles from "./BridgeScene.module.css";
import masonry from "./bridge-masonry.module.css";

export default function BridgeScene({ mode }: { mode: BridgeMode }) {
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = scene.current;
    const surface = canvas.current;
    if (!element || !surface) return;

    const controller = new AbortController();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: BridgeAnimation | undefined;
    let inView = false;
    let started = false;

    function sync() {
      const active = inView && !reducedMotion.matches && !document.hidden;
      if (reducedMotion.matches && element) element.dataset.animation = "static";
      animation?.setPlaying(active);
      if (started || !active || !surface || !element) return;

      started = true;
      element.dataset.animation = "loading";
      void import("./bridge-animation")
        .then(({ createBridgeAnimation }) => createBridgeAnimation(surface, mode, controller.signal, (ready) => {
          element.dataset.animation = ready && !reducedMotion.matches ? "ready" : "static";
        }))
        .then((result) => {
          if (controller.signal.aborted) {
            result?.dispose();
            return;
          }
          animation = result;
          sync();
        })
        .catch(() => {
          if (!controller.signal.aborted) element.dataset.animation = "static";
        });
    }

    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.17;
      sync();
    }, { threshold: 0.17 });
    const measure = () => animation?.resize();
    const sizing = new ResizeObserver(measure);
    visibility.observe(element);
    sizing.observe(element);
    element.parentElement?.querySelectorAll("[data-bridge-sign], [data-bridge-post]")
      .forEach(marker => sizing.observe(marker));
    document.fonts.addEventListener("loadingdone", measure);
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      controller.abort();
      visibility.disconnect();
      sizing.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      animation?.dispose();
      delete element.dataset.animation;
    };
  }, [mode]);

  return (
    <div ref={scene} aria-hidden="true" className={styles.scene} data-mode={mode}>
      <div className={styles.fallback}>
        <div className={styles.landscape} />
        <div className={masonry.masonry} />
        <div className={masonry.sleeper} />
      </div>
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}
