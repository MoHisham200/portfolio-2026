import { useEffect, useRef } from "react";
import { ArrowUp } from "@/components/icons/ui";
import { scrollToTarget } from "@/lib/lenis";

/** The ring's circumference (r = 19 in a 44 box). */
const C = 2 * Math.PI * 19;

/** Back to the top, with a ring that fills as the page is read. */
export default function BackToTop({ className = "" }: { className?: string }) {
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        ring.current?.setAttribute("stroke-dashoffset", (C * (1 - p)).toFixed(1));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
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
