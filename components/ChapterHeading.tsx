import { useEffect, useState, type MouseEvent } from "react";
import TypedText from "@/components/TypedText";

const chapterSignEvent = "yosh:chapter-sign-activated";
const maxScrollWait = 2000;

export function activateChapterSign(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  window.dispatchEvent(new CustomEvent(chapterSignEvent, { detail: event.currentTarget.hash }));
}

export default function ChapterHeading({ chapter, id, text }: { chapter: string; id: string; text: string }) {
  const [play, setPlay] = useState(0);

  useEffect(() => {
    let frame = 0;
    let activation = 0;

    function onChapterSign(event: Event) {
      cancelAnimationFrame(frame);
      if (!(event instanceof CustomEvent) || event.detail !== `#${chapter}`) {
        setPlay(0);
        return;
      }

      const section = document.getElementById(chapter);
      const page = document.scrollingElement;
      if (!section || !page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const padding = parseFloat(getComputedStyle(page).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const startedAt = performance.now();
      setPlay(-1);

      function waitForArrival(now: number) {
        if (!section || !page) return;
        const target = window.scrollY + section.getBoundingClientRect().top - padding - margin;
        const reachable = Math.max(0, Math.min(target, page.scrollHeight - page.clientHeight));
        if (window.location.hash === `#${chapter}` && Math.abs(window.scrollY - reachable) < 2) {
          activation += 1;
          setPlay(activation);
        } else if (now - startedAt < maxScrollWait) {
          frame = requestAnimationFrame(waitForArrival);
        } else {
          setPlay(0);
        }
      }

      frame = requestAnimationFrame(waitForArrival);
    }

    window.addEventListener(chapterSignEvent, onChapterSign);
    return () => {
      window.removeEventListener(chapterSignEvent, onChapterSign);
      cancelAnimationFrame(frame);
    };
  }, [chapter]);

  return <TypedText as="h2" id={id} className="editorial-title chapter-typed-heading" text={text} play={play} />;
}
