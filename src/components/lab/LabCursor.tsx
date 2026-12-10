"use client";

import { useEffect, useRef } from "react";
import { FINE_POINTER_QUERY, prefersReducedMotion } from "@/lib/motion";

export type CursorVariant = "caret" | "inspector" | "tag" | "off";

const TARGET = "a[href], button, input, select, textarea, summary, [data-cursor]";
const TEXT_FIELD = "input:not([type='submit']), textarea";
const PROSE = "p, h1, h2, h3, h4, li, dd, dt, figcaption, blockquote";

/** What devtools would call the element. */
function describe(el: Element) {
  const tag = el.tagName.toLowerCase();
  if (el instanceof HTMLAnchorElement) return `<a> ${el.getAttribute("href")}`;
  if (el instanceof HTMLInputElement) return `input[type=${el.type}]`;
  const hook = el.getAttribute("data-inspect");
  return hook ? `${tag}.${hook}` : tag;
}

/** The words in the context pill (candidate C). */
function verb(el: Element) {
  const custom = el.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
  if (custom) return custom;
  if (el instanceof HTMLAnchorElement) return el.target === "_blank" ? "open ↗" : "view";
  return "press";
}

/**
 * One component for the three cursor candidates. Positions are written straight to
 * the DOM from a single rAF loop; React only renders the empty nodes.
 * Touch: no pointer glyph, but a tap shows the same decoration on the element.
 * Reduced motion: follows 1:1, no blink, no stretch, no trail.
 */
export default function LabCursor({ variant }: { variant: CursorVariant }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = root.current;
    if (!box || variant === "off") return;
    const part = (name: string) => box.querySelector<HTMLElement>(`[data-part="${name}"]`);
    const fine = window.matchMedia(FINE_POINTER_QUERY).matches;
    const reduced = prefersReducedMotion();
    const html = document.documentElement;
    if (fine) html.classList.add("lab-cursor");
    box.dataset.fine = String(fine);

    let mx = -100;
    let my = -100;
    let px = -100;
    let py = -100;
    let fx = -100;
    let fy = -100;
    let vx = 0;
    let vy = 0;
    let lastMove = 0;
    let target: Element | null = null;
    let prose = false;
    let arrive = 0;
    let raf = 0;
    let touchTimer = 0;

    const setTarget = (el: Element | null) => {
      const next = el?.closest(TARGET) ?? null;
      prose = !next && !!el?.closest(PROSE);
      if (next?.matches(TEXT_FIELD)) prose = true;
      if (next === target) return;
      target = next;
      arrive = reduced ? 1 : 0;
      const tagEl = part("box-tag");
      const pill = part("pill");
      if (next && tagEl) {
        const r = next.getBoundingClientRect();
        tagEl.textContent = `${describe(next)}  ${Math.round(r.width)} × ${Math.round(r.height)}`;
      }
      if (next && pill) pill.textContent = verb(next);
    };

    const move = (e: PointerEvent) => {
      if (!fine || e.pointerType !== "mouse") return;
      if (mx < 0) {
        fx = px = e.clientX;
        fy = py = e.clientY;
      }
      mx = e.clientX;
      my = e.clientY;
      lastMove = performance.now();
      box.dataset.visible = "true";
      setTarget(e.target as Element);
    };
    const tap = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      setTarget(e.target as Element);
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(() => setTarget(null), 1100);
    };
    const down = () => (box.dataset.down = "true");
    const up = () => (box.dataset.down = "false");
    const leave = (e: PointerEvent) => {
      // A finger "leaves" as soon as it lifts; that must not clear the tap decoration.
      if (e.pointerType !== "mouse") return;
      box.dataset.visible = "false";
      setTarget(null);
    };

    const place = (el: HTMLElement | null, x: number, y: number, extra = "") => {
      if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0) ${extra}`;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const follow = reduced ? 1 : 0.22;
      fx += (mx - fx) * follow;
      fy += (my - fy) * follow;
      vx += (mx - px - vx) * 0.25;
      vy += (my - py - vy) * 0.25;
      px = mx;
      py = my;
      arrive += (1 - arrive) * 0.28;

      if (target && !target.isConnected) setTarget(null);
      const decorate = target && !target.matches(TEXT_FIELD) ? target.getBoundingClientRect() : null;
      box.dataset.mode = prose ? "text" : decorate ? "target" : "idle";
      box.dataset.idle = String(!reduced && now - lastMove > 450);

      if (variant === "caret") {
        const sx = reduced ? 1 : 1 + Math.min(Math.abs(vx) / 22, 2);
        const sy = reduced ? 1 : 1 + Math.min(Math.abs(vy) / 45, 0.7);
        place(part("caret"), mx - 5, my - 10, decorate ? "scale(0.45)" : `scale(${sx}, ${sy})`);
        place(part("ibeam"), mx - 5, my - 12);
        if (decorate) {
          const spread = (1 - arrive) * 10;
          const h = `${decorate.height + 10}px`;
          const left = part("br-l")!;
          const right = part("br-r")!;
          left.style.height = right.style.height = h;
          place(left, decorate.left - 11 - spread, decorate.top - 5);
          place(right, decorate.right + 3 + spread, decorate.top - 5);
        }
      } else if (variant === "inspector") {
        place(part("cross"), mx - 14, my - 14);
        const read = part("read")!;
        read.textContent = `${Math.max(0, Math.round(mx))}, ${Math.max(0, Math.round(my))}`;
        place(read, mx + (mx > innerWidth - 110 ? -80 : 12), my + (my > innerHeight - 60 ? -28 : 14));
        if (decorate) {
          const frameEl = part("box")!;
          frameEl.style.width = `${decorate.width}px`;
          frameEl.style.height = `${decorate.height}px`;
          place(frameEl, decorate.left, decorate.top);
          const tagEl = part("box-tag")!;
          const below = decorate.top < 30;
          place(tagEl, Math.max(4, Math.min(decorate.left, innerWidth - tagEl.offsetWidth - 4)), below ? decorate.bottom + 6 : decorate.top - 28);
        }
      } else {
        place(part("dot"), mx - 4, my - 4);
        place(part("ring"), fx - 17, fy - 17);
        const pill = part("pill")!;
        const anchorX = fine ? fx + 14 : decorate ? decorate.left + decorate.width / 2 - pill.offsetWidth / 2 : 0;
        const anchorY = fine ? fy + 14 : decorate ? decorate.top - 40 : 0;
        place(pill, Math.max(4, Math.min(anchorX, innerWidth - pill.offsetWidth - 4)), anchorY);
      }
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", tap, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    html.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(touchTimer);
      html.classList.remove("lab-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", tap);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      html.removeEventListener("pointerleave", leave);
    };
  }, [variant]);

  if (variant === "off") return null;

  return (
    <div key={variant} ref={root} aria-hidden="true" className="lc" data-visible="false" data-mode="idle">
      {variant === "caret" && (
        <>
          <i data-part="caret" className="lc-glyph lc-caret">
            <i />
          </i>
          <i data-part="ibeam" className="lc-glyph lc-ibeam" />
          <i data-part="br-l" className="lc-deco lc-bracket lc-bracket--l" />
          <i data-part="br-r" className="lc-deco lc-bracket lc-bracket--r" />
        </>
      )}
      {variant === "inspector" && (
        <>
          <i data-part="cross" className="lc-glyph lc-cross" />
          <span data-part="read" className="lc-glyph lc-read" />
          <i data-part="box" className="lc-deco lc-box" />
          <span data-part="box-tag" className="lc-deco lc-box-tag" />
        </>
      )}
      {variant === "tag" && (
        <>
          <i data-part="dot" className="lc-glyph lc-dot" />
          <i data-part="ring" className="lc-glyph lc-ring" />
          <span data-part="pill" className="lc-deco lc-pill" />
        </>
      )}
    </div>
  );
}
