"use client";

import { useEffect, useRef, useState } from "react";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from "@/lib/motion";
import { onSettled } from "@/lib/idle";

const TARGET = "a[href], button, summary, label, [data-cursor]";
const NATIVE = "input, textarea, select, [contenteditable='true'], dialog";
const PROSE = "p, h1, h2, h3, h4, li, dd, dt, figcaption, blockquote";
/** Taller targets (cards) get the label only: brackets that size read as noise. */
const MAX_BRACKET = 96;

function labelFor(el: Element | null): string {
  if (!el) return "";
  const own = el.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
  if (own) return own;
  const link = el.closest("a[href]");
  return link?.getAttribute("target") === "_blank" ? "open ↗" : "";
}

/**
 * The caret: the logo's own language. A lime block that blinks when it rests and
 * stretches with speed, wraps [ ] around what can be clicked, turns into an I-beam
 * over prose and prints a short label from `data-cursor`.
 * Mouse and trackpad only; off under reduced motion. Over form fields and dialogs
 * it steps aside and the native cursor and caret stay.
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER_QUERY);
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const sync = () => setEnabled(fine.matches && !reduced.matches);
    const cancel = onSettled(sync);
    fine.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      cancel();
      fine.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const box = root.current;
    if (!enabled || !box) return;
    const part = (name: string) => box.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
    const caret = part("caret");
    const ibeam = part("ibeam");
    const left = part("left");
    const right = part("right");
    const label = part("label");
    const html = document.documentElement;

    let mx = -100;
    let my = -100;
    let px = -100;
    let py = -100;
    let vx = 0;
    let vy = 0;
    let lastMove = 0;
    let target: Element | null = null;
    let mode = "idle";
    let arrive = 0;
    let raf = 0;

    const place = (el: HTMLElement, x: number, y: number, extra = "") => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0) ${extra}`;
    };

    const read = (el: Element | null) => {
      const native = el?.closest(NATIVE);
      const next = native ? null : (el?.closest(TARGET) ?? null);
      mode = native ? "native" : next ? "target" : el?.closest(PROSE) ? "text" : "idle";
      const text = native ? "" : labelFor(el);
      if (label.textContent !== text) label.textContent = text;
      if (next !== target) {
        target = next;
        arrive = 0;
      }
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (mx < 0) {
        px = e.clientX;
        py = e.clientY;
      }
      mx = e.clientX;
      my = e.clientY;
      lastMove = performance.now();
      html.classList.add("has-cursor");
      box.dataset.visible = "true";
      read(e.target as Element);
    };
    // The page moves under a resting pointer: look again at what is there.
    const rescan = () => {
      if (mx >= 0) read(document.elementFromPoint(mx, my));
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") box.dataset.visible = "false";
    };
    const down = () => (box.dataset.down = "true");
    const up = () => {
      box.dataset.down = "false";
      window.setTimeout(rescan, 60);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      vx += (mx - px - vx) * 0.25;
      vy += (my - py - vy) * 0.25;
      px = mx;
      py = my;
      arrive += (1 - arrive) * 0.28;

      if (target && !target.isConnected) rescan();
      const r = target?.getBoundingClientRect();
      const bracket = !!r && r.height <= MAX_BRACKET && r.width > 0;
      box.dataset.mode = mode;
      box.dataset.bracket = String(bracket);
      box.dataset.idle = String(now - lastMove > 450);

      const sx = 1 + Math.min(Math.abs(vx) / 22, 2);
      const sy = 1 + Math.min(Math.abs(vy) / 45, 0.7);
      place(caret, mx - 5, my - 10, target ? "scale(0.45)" : `scale(${sx}, ${sy})`);
      place(ibeam, mx - 5, my - 12);
      if (r && bracket) {
        const spread = (1 - arrive) * 10;
        left.style.height = right.style.height = `${r.height + 10}px`;
        place(left, r.left - 11 - spread, r.top - 5);
        place(right, r.right + 3 + spread, r.top - 5);
      }
      if (label.textContent) {
        const x = mx + 14 + label.offsetWidth > window.innerWidth - 4 ? mx - 14 - label.offsetWidth : mx + 14;
        place(label, x, my + 16);
      }
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", rescan, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    html.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", rescan);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      html.removeEventListener("pointerleave", leave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={root} aria-hidden="true" className="cur" data-visible="false" data-mode="idle">
      <i data-part="caret" className="cur-caret">
        <i />
      </i>
      <i data-part="ibeam" className="cur-ibeam" />
      <i data-part="left" className="cur-bracket cur-bracket--l" />
      <i data-part="right" className="cur-bracket cur-bracket--r" />
      <span data-part="label" className="cur-label" />
    </div>
  );
}
