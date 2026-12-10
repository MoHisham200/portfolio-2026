"use client";

import { useRef } from "react";
import { useMotion } from "@/lib/motion";
import { isCovered } from "@/lib/page-events";

type LogoProps = {
  /** Tailwind classes for size/position, e.g. "h-8 w-auto" */
  className?: string;
  /** Play the draw-in when the page is covered by the intro (default: true) */
  animate?: boolean;
  /** Replay the animation when hovered (default: true) */
  replayOnHover?: boolean;
  /** Delay before the intro starts, in seconds */
  delay?: number;
};

const ACCENT = "#B9F26B";
const WHITE = "#F2F4F0";

/**
 * <MH/> brand logo. Pure SVG (no font needed), animated with GSAP once the motion
 * runtime has loaded. It only draws itself in while the intro covers the page;
 * otherwise it stays exactly as rendered (the finished state) and replays on hover.
 * Respects prefers-reduced-motion: shows the final logo with no motion.
 */
export default function Logo({
  className = "h-8 w-auto",
  animate = true,
  replayOnHover = true,
  delay = 0,
}: LogoProps) {
  const root = useRef<SVGSVGElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const draw = animate && isCovered();
        tl.current = gsap
          .timeline({ paused: true, delay: draw ? delay : 0 })
          .fromTo(
            q(".mh-l"),
            { opacity: 0, y: 180, fill: ACCENT },
            { opacity: 1, y: 0, fill: WHITE, duration: 0.6, ease: "power3.out", stagger: 0.16 },
          )
          .fromTo(q(".mh-bl"), { x: 360, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.45)
          .fromTo(q(".mh-br"), { x: -360, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "back.out(2.2)" }, 0.45)
          .fromTo(
            q(".mh-sl"),
            { strokeDashoffset: 1.05, opacity: 0 },
            { strokeDashoffset: 0, opacity: 1, duration: 0.45, ease: "power2.inOut" },
            0.9,
          );
        // Not covered: jump to the end, which is identical to the rendered SVG (no flash).
        if (draw) tl.current.play(0);
        else tl.current.progress(1);
      });
      return () => {
        mm.revert();
        tl.current = null;
      };
    },
    [animate, delay],
    root,
  );

  const replay = () => {
    if (replayOnHover && tl.current && !tl.current.isActive()) tl.current.restart(true);
  };

  return (
    <svg
      ref={root}
      viewBox="-10 -63 3714 875"
      className={className}
      role="img"
      aria-label="Mohamed Hisham"
      onMouseEnter={replay}
      onFocus={replay}
    >
      <title>Mohamed Hisham</title>
      <g fill="none" stroke={ACCENT} strokeWidth={92} strokeLinecap="square" strokeLinejoin="miter">
        <path className="mh-bl" d="M328 26 L82 375 L328 724" />
        <path className="mh-sl" d="M2956 764 L3182 -14" pathLength={1} strokeDasharray="1 3" />
        <path className="mh-br" d="M3366 26 L3612 375 L3366 724" />
      </g>
      <g fill={WHITE}>
        <path className="mh-l" d="M1716 0V750H1519V74L1563 79L1273 750H1063L772 81L817 76V750H620V0H940L1209 644H1129L1396 0Z" />
        <path className="mh-l" d="M1866 0H2073V750H1866ZM2456 0H2664V750H2456ZM1982 277H2542V461H1982Z" />
      </g>
    </svg>
  );
}
