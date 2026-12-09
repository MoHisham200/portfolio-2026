"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, FINE_POINTER_QUERY } from "@/lib/gsap";

type MagneticProps = {
  children: ReactNode;
  /** 0..1 - how far the child follows the pointer (default 0.3). */
  strength?: number;
  className?: string;
};

/**
 * Pulls its child gently toward the pointer while hovered, springs back on leave.
 * Fine pointers only, and off under reduced motion.
 */
export default function Magnetic({ children, strength = 0.3, className = "" }: MagneticProps) {
  const root = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${FINE_POINTER_QUERY} and (prefers-reduced-motion: no-preference)`, () => {
        const el = root.current;
        if (!el) return;
        const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "mh-out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "mh-out" });

        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * strength);
          yTo((e.clientY - (r.top + r.height / 2)) * strength);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
          gsap.set(el, { x: 0, y: 0 });
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [strength] },
  );

  return (
    <span ref={root} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  );
}
