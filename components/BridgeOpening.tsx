"use client";

import { useEffect, useId, useRef } from "react";
import { useLanguage } from "./LanguageProvider";
import type { createBridgePerformance } from "./bridge-performance";
import styles from "./BridgeScene.module.css";
import masonry from "./bridge-masonry.module.css";

export default function BridgeOpening() {
  const { t } = useLanguage();
  const description = useId();
  const scenery = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sleeper = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const art = scenery.current;
    const area = stage.current;
    const surface = canvas.current;
    const handle = sleeper.current;
    if (!art || !area || !surface || !handle) return;
    const controller = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let player: Awaited<ReturnType<typeof createBridgePerformance>> | undefined;
    let visible = false;
    let started = false;

    const display = (rendered: boolean) => {
      if (controller.signal.aborted) return;
      art.dataset.animation = rendered ? "ready" : "static";
      area.dataset.animation = rendered ? "ready" : "static";
    };

    const load = async () => {
      try {
        const { createBridgePerformance } = await import("./bridge-performance");
        if (controller.signal.aborted) return;
        player = await createBridgePerformance(area, surface, handle, controller.signal, display);
      } catch {
        if (controller.signal.aborted) return;
        display(false);
        // Keep the sleeping illustration draggable if WebGL or its asset is unavailable.
        const { createStaticSleeper } = await import("./bridge-static-sleeper");
        if (controller.signal.aborted) return;
        player = createStaticSleeper(area, handle);
        art.dataset.animation = "ready";
      }
      if (controller.signal.aborted) {
        player?.dispose();
        return;
      }
      player?.resize();
      player?.setReducedMotion(reduced.matches);
      player?.setPlaying(visible && !document.hidden);
    };

    const sync = () => {
      const playing = visible && !document.hidden;
      player?.setReducedMotion(reduced.matches);
      player?.setPlaying(playing);
      if (started || !playing) return;
      started = true;
      void load().catch(() => display(false));
    };

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const measure = () => player?.resize();
    const resize = new ResizeObserver(measure);
    intersection.observe(area);
    resize.observe(area);
    area.parentElement?.querySelectorAll("[data-bridge-sign], [data-bridge-post]").forEach(marker => resize.observe(marker));
    document.fonts.addEventListener("loadingdone", measure);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      controller.abort();
      intersection.disconnect();
      resize.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      player?.dispose();
    };
  }, []);

  return (
    <>
      <div ref={scenery} className={styles.scene} data-mode="hero" data-opening-art aria-hidden="true">
        <div className={styles.fallback}>
          <div className={styles.landscape} />
          <div className={masonry.masonry} />
          <div className={masonry.sleeper} />
          <noscript><div className={masonry.sleeper} style={{ visibility: "visible" }} /></noscript>
        </div>
      </div>
      <div ref={stage} className={styles.performance}>
        <canvas ref={canvas} className={styles.performer} aria-hidden="true" />
        <button ref={sleeper} type="button" hidden className={styles.grip} data-yosh-sleeper
          aria-label={t.accessibility.grabSleeper} aria-describedby={description} />
        <span className="visually-hidden" id={description}>{t.accessibility.dragSleeper}</span>
      </div>
    </>
  );
}
