"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { onPageReady } from "@/lib/page-events";

/**
 * Supporting hero lines ([data-hero-item]) settle in right behind the headline
 * reveal: a short rise from an already-legible state, never from nothing.
 * Reduced motion: shown as they are.
 */
export default function HeroIntro({
  children,
  className = "",
  delay = 0.45,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = root.current?.querySelectorAll<HTMLElement>("[data-hero-item]");
        if (!items?.length) return;
        const tween = gsap.from(items, {
          y: 24,
          opacity: 0,
          filter: "blur(6px)",
          duration: 1.1,
          ease: "mh-out",
          stagger: 0.08,
          delay,
          paused: true,
          clearProps: "filter",
        });
        const off = onPageReady(() => tween.play());
        return () => off();
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [delay] },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
