"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, getMotion, onMotion } from "@/lib/motion";

const INTERACTIVE = "a, button, [role='button'], summary, label, [data-cursor]";
const TEXT_INPUT = "input, textarea, select, [contenteditable='true']";

/**
 * Custom cursor: a small dot that tracks the pointer 1:1 and a lime ring that
 * trails it. Over links/buttons the ring opens up and takes a soft lime wash;
 * over text fields our cursor steps aside for the native caret.
 * Mouse/trackpad only; never on touch; off under reduced motion.
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  // /lab shows the cursor candidates, so the site cursor stays out of the way there.
  const inLab = usePathname() === "/lab";
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER_QUERY);
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const update = () => setEnabled(fine.matches && !reduced.matches);
    // Not needed for the first paint: switch on once the motion runtime has arrived
    // (only fine pointers ever ask for it from here).
    let cancelIdle = () => {};
    const sync = () => {
      cancelIdle();
      cancelIdle = fine.matches && !reduced.matches ? onMotion(update) : (update(), () => {});
    };
    sync();
    fine.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      cancelIdle();
      fine.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const gsap = getMotion()?.gsap;
    if (inLab || !enabled || !gsap || !ring.current || !dot.current) return;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    const r = ring.current;
    const d = dot.current;
    gsap.set([r, d], { xPercent: -50, yPercent: -50, opacity: 0 });
    const ringX = gsap.quickTo(r, "x", { duration: 0.45, ease: "mh-out" });
    const ringY = gsap.quickTo(r, "y", { duration: 0.45, ease: "mh-out" });
    const dotX = gsap.quickTo(d, "x", { duration: 0.08, ease: "none" });
    const dotY = gsap.quickTo(d, "y", { duration: 0.08, ease: "none" });
    let visible = false;
    let mode: "idle" | "link" | "text" = "idle";

    const setMode = (next: typeof mode) => {
      if (next === mode) return;
      mode = next;
      gsap.to(r, {
        scale: next === "link" ? 1.7 : next === "text" ? 0.4 : 1,
        backgroundColor: next === "link" ? "rgba(185,242,107,0.10)" : "rgba(185,242,107,0)",
        borderColor: next === "link" ? "rgba(185,242,107,0.9)" : "rgba(185,242,107,0.45)",
        opacity: next === "text" ? 0 : 1,
        duration: 0.35,
        ease: "mh-out",
      });
      gsap.to(d, { opacity: next === "idle" ? 1 : 0, duration: 0.2 });
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!visible) {
        visible = true;
        gsap.set([r, d], { x: e.clientX, y: e.clientY });
        gsap.to(r, { opacity: mode === "text" ? 0 : 1, duration: 0.3 });
        gsap.to(d, { opacity: mode === "idle" ? 1 : 0, duration: 0.3 });
      }
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t?.closest) return;
      if (t.closest(TEXT_INPUT)) setMode("text");
      else if (t.closest(INTERACTIVE)) setMode("link");
      else setMode("idle");
    };
    const down = () => gsap.to(r, { scale: mode === "link" ? 1.45 : 0.8, duration: 0.15 });
    const up = () => gsap.to(r, { scale: mode === "link" ? 1.7 : 1, duration: 0.35, ease: "mh-out" });
    const leave = () => {
      visible = false;
      gsap.to([r, d], { opacity: 0, duration: 0.25 });
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);

    return () => {
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      gsap.killTweensOf([r, d]);
    };
  }, [enabled, inLab]);

  if (!enabled || inLab) return null;

  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-(--z-cursor) size-9 rounded-full border border-accent/45"
      />
      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-(--z-cursor) size-1.5 rounded-full bg-accent"
      />
    </>
  );
}
