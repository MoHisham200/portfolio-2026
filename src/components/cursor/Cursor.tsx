import { useEffect, useRef, useState } from "react";
import { perfOff } from "@/lib/perf";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from "@/lib/motion";
import { onSettled } from "@/lib/idle";
import { onFrame } from "@/lib/ticker";
import { isScrolling, onScroll, onScrollEnd } from "@/lib/scroll";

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
    const sync = () => setEnabled(fine.matches && !reduced.matches && !perfOff("nocursor"));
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
    let rect: DOMRect | null = null;
    let dirty = true;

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
        rect = null;
        arrive = 0;
      }
      dirty = true;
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
      dirty = true;
    };
    // Targets come from delegated pointerover: the browser fires it again, after a
    // scroll settles, for whatever now sits under a resting pointer, so nothing here
    // hit-tests (no elementFromPoint, no layout read).
    let over: Element | null = null;
    const hover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      over = e.target as Element;
      if (!isScrolling()) read(over);
    };
    const rescan = () => {
      rect = null;
      if (mx >= 0 && over?.isConnected) read(over);
    };
    const letGo = () => {
      if (!target) return;
      target = null;
      rect = null;
      mode = "idle";
      label.textContent = "";
      dirty = true;
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") box.dataset.visible = "false";
    };
    const down = () => (box.dataset.down = "true");
    const up = () => {
      box.dataset.down = "false";
      window.setTimeout(rescan, 60);
    };

    const set = (key: "mode" | "bracket" | "idle", value: string) => {
      if (box.dataset[key] !== value) box.dataset[key] = value;
    };
    const frame = (now: number) => {
      set("idle", String(now - lastMove > 450));
      // At rest nothing is written.
      if (!dirty) return;
      vx += (mx - px - vx) * 0.25;
      vy += (my - py - vy) * 0.25;
      px = mx;
      py = my;
      arrive += (1 - arrive) * 0.28;

      if (target && !target.isConnected) rescan();
      if (target && !rect) rect = target.getBoundingClientRect();
      const r = target ? rect : null;
      const bracket = !!r && r.height <= MAX_BRACKET && r.width > 0;
      set("mode", mode);
      set("bracket", String(bracket));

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
      dirty = Math.abs(vx) + Math.abs(vy) > 0.2 || (!!target && arrive < 0.995);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", hover, { passive: true });
    const offScroll = onScroll(letGo);
    const offEnd = onScrollEnd(rescan);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    html.addEventListener("pointerleave", leave);
    const stopFrames = onFrame(frame);

    return () => {
      stopFrames();
      offScroll();
      offEnd();
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", hover);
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
