"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useMotion } from "@/lib/motion";

/**
 * Scroll layering. A <Stack> holds one <StackUnder> followed by one or more
 * sections on an opaque ground (<StackOver>). The under-layer is `position: sticky`
 * (so layering is native, smooth under Lenis, and needs no pin-spacer); when it is
 * taller than the screen it sticks by its bottom edge. While the next layer slides
 * over it, the under-layer recedes (scale + dim), scrubbed to the scroll.
 * Reduced motion: still layered (that is just scrolling), but nothing scales or dims.
 */
export function Stack({ className = "", ...rest }: ComponentPropsWithoutRef<"div">) {
  return <div className={`relative isolate ${className}`} {...rest} />;
}

type UnderProps = {
  children: ReactNode;
  className?: string;
  /** How far it shrinks while covered (default 0.06). */
  depth?: number;
};

export function StackUnder({ children, className = "", depth = 0.06 }: UnderProps) {
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  // Stick by the bottom edge when taller than the viewport. Layout, not motion:
  // runs at mount, without waiting for the motion runtime.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const setTop = () => {
      el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
    };
    setTop();
    const ro = new ResizeObserver(setTop);
    ro.observe(el);
    window.addEventListener("resize", setTop);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", setTop);
    };
  }, []);

  useMotion(
    ({ gsap }) => {
      const el = root.current;
      const content = inner.current;
      if (!el || !content) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const next = el.nextElementSibling as HTMLElement | null;
        if (!next) return;
        // Already part-way covered when the runtime arrives: ease into place, don't snap.
        const midway = next.getBoundingClientRect().top < window.innerHeight;
        gsap.fromTo(
          content,
          { scale: 1, opacity: 1 },
          {
            scale: 1 - depth,
            opacity: 0.15,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              // clamp: when the next layer already shows on the first screen (short pages,
              // phones), the under-layer starts undimmed at the top instead of part-faded.
              start: "clamp(top bottom)",
              end: "top top",
              scrub: midway ? 0.6 : true,
              // While receding, glass inside drops its live blur (see base.css): a
              // backdrop-filter under a scaling layer is re-rendered every frame.
              onUpdate: (self) => {
                el.toggleAttribute("data-receding", self.progress > 0.01);
                // Backgrounds stop drawing once the layer is all but covered.
                el.toggleAttribute("data-covered", self.progress > 0.97);
              },
              onLeaveBack: () => el.removeAttribute("data-receding"),
            },
          },
        );
      });

      return () => {
        el.removeAttribute("data-receding");
        el.removeAttribute("data-covered");
        mm.revert();
      };
    },
    [depth],
    root,
  );

  return (
    <div ref={root} className={`sticky top-0 z-0 ${className}`}>
      <div ref={inner} className="origin-[50%_100%]">
        {children}
      </div>
    </div>
  );
}

/** The layer that slides over: opaque ground, rounded top edge, a soft shadow cast upward. */
export function StackOver({
  className = "",
  tone = "surface-1",
  ...rest
}: ComponentPropsWithoutRef<"div"> & { tone?: "surface-1" | "bg" }) {
  return (
    <div
      className={`relative z-10 rounded-t-[clamp(1.25rem,3vw,2.5rem)] shadow-[0_-24px_64px_-24px_rgb(0_0_0/0.7)] ${
        tone === "bg" ? "bg-bg" : "bg-surface-1"
      } ${className}`}
      {...rest}
    />
  );
}
