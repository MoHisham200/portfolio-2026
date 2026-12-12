import { useEffect, useRef, type ReactNode } from "react";
import { usePageTransition } from "@/components/transition/TransitionProvider";

type Props = { children: ReactNode; next: string; prev: string };

/** How far a drag has to travel, in pixels, to change project. */
const THRESHOLD = 90;

/**
 * The block at the end of a case study. It waits, stuck to the bottom of the
 * screen, behind the page above it, which slides away to uncover it. A keyboard
 * user who tabs into it is taken to the end of the page, where it is uncovered.
 *
 * Swipe it (finger or mouse) left for the next project, right for the previous;
 * the block follows the drag and springs back if it falls short. The arrow keys
 * do the same anywhere on the page.
 */
export default function NextCase({ children, next, prev }: Props) {
  const { navigate } = usePageTransition();
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; dx: number; on: boolean } | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], dialog")) return;
      if (e.key === "ArrowRight") navigate(next, { kind: "swipe" });
      else if (e.key === "ArrowLeft") navigate(prev, { kind: "back" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, next, prev]);

  const settle = (dx: number) => {
    const el = track.current;
    if (!el) return;
    el.style.transition = "";
    el.style.transform = "";
    if (dx <= -THRESHOLD) navigate(next, { kind: "swipe" });
    else if (dx >= THRESHOLD) navigate(prev, { kind: "back" });
  };

  return (
    <nav
      aria-label="More projects"
      className="next-case sticky bottom-0 z-0"
      onFocus={(e) => {
        const main = document.getElementById("main");
        if (!main || !e.target.matches(":focus-visible")) return;
        const end = main.offsetTop + main.offsetHeight - window.innerHeight;
        if (window.scrollY < end - 4) window.scrollTo({ top: end, behavior: "instant" });
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        drag.current = { x: e.clientX, y: e.clientY, dx: 0, on: false };
        moved.current = false;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        if (!d.on) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
            drag.current = null; // a vertical scroll: let it be
            return;
          }
          if (Math.abs(dx) < 10) return;
          d.on = true;
          moved.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }
        d.dx = dx;
        const el = track.current;
        if (el) {
          el.style.transition = "none";
          // Resistance past the threshold, so it reads as a pull.
          const pull = Math.sign(dx) * Math.min(Math.abs(dx), THRESHOLD + (Math.abs(dx) - THRESHOLD) * 0.25);
          el.style.transform = `translate3d(${Math.abs(dx) > THRESHOLD ? pull : dx}px, 0, 0)`;
        }
      }}
      onPointerUp={() => {
        const d = drag.current;
        drag.current = null;
        if (d?.on) settle(d.dx);
      }}
      onPointerCancel={() => {
        drag.current = null;
        settle(0);
      }}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        // A drag is not a click on the link under it.
        if (moved.current) {
          e.preventDefault();
          e.stopPropagation();
          moved.current = false;
        }
      }}
    >
      <div ref={track} className="next-case__track">
        {children}
      </div>
    </nav>
  );
}
