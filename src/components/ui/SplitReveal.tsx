"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { onPageReady } from "@/lib/page-events";

type SplitRevealProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Split into lines (default) or words. */
  by?: "lines" | "words";
  /** Extra delay in seconds after the page is ready. */
  delay?: number;
  /** Play when the page is ready (hero) or when scrolled into view. */
  trigger?: "load" | "scroll";
};

/**
 * Masked line/word reveal with GSAP SplitText. Re-splits on resize and font load
 * (autoSplit). Waits for the intro loader / page transition before playing.
 * Reduced motion: the text is simply shown, never hidden.
 * For one authored moment per screen (heroes, statements) - not every heading.
 */
export default function SplitReveal({
  as: Tag = "div",
  children,
  className = "",
  by = "lines",
  delay = 0,
  trigger = "load",
}: SplitRevealProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let unsubscribe = () => {};
        const split = SplitText.create(el, {
          type: by === "lines" ? "lines" : "words,lines",
          mask: "lines",
          autoSplit: true,
          linesClass: "split-line",
          onSplit(self) {
            const targets = by === "lines" ? self.lines : self.words;
            gsap.set(el, { visibility: "visible" });
            const tween = gsap.from(targets, {
              yPercent: 110,
              duration: 1.1,
              stagger: by === "lines" ? 0.09 : 0.035,
              ease: "mh-out",
              paused: trigger === "load",
              scrollTrigger:
                trigger === "scroll" ? { trigger: el, start: "top 85%", once: true } : undefined,
            });
            if (trigger === "load") {
              unsubscribe();
              unsubscribe = onPageReady(() => {
                if (delay > 0) gsap.delayedCall(delay, () => tween.play());
                else tween.play();
              });
            }
            return tween;
          },
        });
        return () => {
          unsubscribe();
          split.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [by, delay, trigger] },
  );

  return (
    <Tag ref={root} className={className} data-split="">
      {children}
    </Tag>
  );
}
