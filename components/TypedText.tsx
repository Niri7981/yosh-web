import { useLayoutEffect, useRef } from "react";

const initialDelay = 280;
const blinkInterval = 620;
const hiddenTextHighlight = "yosh-untyped";

function characterDelay(character: string, index: number) {
  if (character === " ") return 26;
  if (character === "." || character === "。") return 320;
  return 48 + (index % 4) * 5;
}

export default function TypedText({ text, className, as: Element = "span", id, play, speed = 1 }: {
  text: string;
  className: string;
  as?: "span" | "h1" | "h2";
  id?: string;
  play?: number;
  speed?: number;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const textNode = textRef.current?.firstChild;
    const cursor = cursorRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (play === 0 || !text || !container || !textNode || !cursor || motion.matches || !CSS.highlights || !window.Highlight) return;

    const characters = Array.from(text);
    const hiddenRange = new Range();
    const cursorRange = new Range();
    hiddenRange.setStart(textNode, 0);
    hiddenRange.setEnd(textNode, text.length);
    let characterIndex = 0;
    let textOffset = 0;
    let previousOffset = 0;
    let timer: number | undefined;
    let cancelled = false;
    let started = false;
    let inView = false;
    let fontsReady = false;

    function maskText() {
      const highlight = CSS.highlights.get(hiddenTextHighlight) ?? new Highlight();
      highlight.add(hiddenRange);
      CSS.highlights.set(hiddenTextHighlight, highlight);
    }

    function revealText() {
      const highlight = CSS.highlights.get(hiddenTextHighlight);
      if (!highlight) return;
      highlight.delete(hiddenRange);
      if (highlight.size === 0) CSS.highlights.delete(hiddenTextHighlight);
    }

    function hideCursor() {
      if (!cursor) return;
      cursor.hidden = true;
      cursor.removeAttribute("data-blinking");
    }

    function positionCursor() {
      if (!container || !cursor || !textNode) return;
      cursorRange.setStart(textNode, previousOffset);
      cursorRange.setEnd(textNode, textOffset);
      const glyph = Array.from(cursorRange.getClientRects()).at(-1);
      if (!glyph) return;
      const bounds = container.getBoundingClientRect();
      const fontSize = Number.parseFloat(window.getComputedStyle(container).fontSize);
      const x = glyph.right - bounds.left + 2;
      const y = (glyph.top + glyph.bottom) / 2 - bounds.top - fontSize * 0.43;
      cursor.style.transform = `translate(${x}px, ${y}px)`;
    }

    function typeCharacter() {
      if (cancelled || !textNode || !cursor) return;
      const character = characters[characterIndex];
      previousOffset = textOffset;
      textOffset += character.length;
      hiddenRange.setStart(textNode, textOffset);
      positionCursor();
      const delay = characterDelay(character, characterIndex) / speed;
      characterIndex += 1;

      if (characterIndex < characters.length) {
        timer = window.setTimeout(typeCharacter, delay);
        return;
      }

      revealText();
      timer = window.setTimeout(() => {
        cursor.dataset.blinking = "true";
        timer = window.setTimeout(hideCursor, blinkInterval * 2);
      }, delay);
    }

    function startWhenReady() {
      if (play === -1 || !fontsReady || !inView || started || cancelled || !cursor) return;
      started = true;
      cursor.hidden = false;
      positionCursor();
      timer = window.setTimeout(typeCharacter, initialDelay);
    }

    function finish() {
      cancelled = true;
      window.clearTimeout(timer);
      revealText();
      hideCursor();
    }

    if (play !== undefined) maskText();
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !cancelled && !started) maskText();
      startWhenReady();
    });
    visibility.observe(container);
    const resize = new ResizeObserver(positionCursor);
    resize.observe(container);
    void document.fonts.ready.then(() => {
      fontsReady = true;
      startWhenReady();
    });
    motion.addEventListener("change", finish);

    return () => {
      finish();
      visibility.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", finish);
    };
  }, [play, speed, text]);

  return (
    <Element id={id} className={`typed-text ${className}`} ref={(element) => { containerRef.current = element; }}>
      <span ref={textRef}>{text}</span>
      <span className="engraved-cursor" ref={cursorRef} aria-hidden="true" hidden />
    </Element>
  );
}
