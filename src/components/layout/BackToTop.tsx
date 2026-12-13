import { useEffect, useRef } from "react";
import { ArrowUp } from "@/components/icons/ui";
import { scrollToTarget } from "@/lib/lenis";
import { onScroll } from "@/lib/scroll";

/** The ring's circumference (r = 19 in a 44 box). */
const C = 2 * Math.PI * 19;

/** Back to the top, with a ring that fills as the page is read. */
export default function BackToTop({ className = "" }: { className?: string }) {
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const circle = ring.current;
    const button = circle?.closest("button");
    if (!circle || !button) return;
    // The ring is at the foot of the page: it is only drawn while it can be seen.
    let off: (() => void) | null = null;
    const io = new IntersectionObserver(([e]) => {
      off?.();
      off = e.isIntersecting
        ? onScroll(({ y, max }) => circle.setAttribute("stroke-dashoffset", (C * (1 - (max ? Math.min(1, y / max) : 0))).toFixed(1)))
        : null;
    });
    io.observe(button);
    return () => {
      io.disconnect();
      off?.();
    };
  }, []);


  return (
    <button
      type="button"
      onClick={() => {
        scrollToTarget(0);
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      className={`group inline-flex min-h-11 items-center gap-3 text-sm text-muted transition-colors duration-200 hover:text-text ${className}`}
    >
      <span className="link-draw">Back to top</span>
      <span className="relative grid size-11 place-items-center">
        <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="22" cy="22" r="19" fill="none" strokeWidth="1.5" style={{ stroke: "var(--line-strong)" }} />
          <circle
            ref={ring}
            cx="22"
            cy="22"
            r="19"
            fill="none"
            strokeWidth="1.5"
            style={{ stroke: "var(--accent)" }}
            strokeLinecap="round"
            strokeDasharray={C.toFixed(1)}
            strokeDashoffset={C.toFixed(1)}
          />
        </svg>
        <ArrowUp className="size-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5" />
      </span>
    </button>
  );
}
