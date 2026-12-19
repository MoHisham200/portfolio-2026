import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { time } from "@/lib/motion-tokens";
import { swapChapter } from "./chapter-swap";

export type RailItem = { id: string; label: string; mark: ReactNode };

const WIDE = "(min-width: 64rem)";

/**
 * The platforms as a rail: a column stuck beside the chapters on wide screens, a
 * strip stuck under the header on phones. It follows the chapter in view (one lime
 * line slides to it) and its links are plain #anchors; a click swaps chapters
 * (./chapter-swap.ts). Reduced motion: an instant jump with a short fade.
 */
export default function WorkRail({ items }: { items: RailItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  // Scrollspy: the chapter crossing a line a third of the way down the screen.
  useEffect(() => {
    const chapters = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const current = chapters.find((c) => seen.get(c.id));
        if (current) setActive(current.id);
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    chapters.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [items]);

  // Slide the line to the active link; on phones also bring the link into the strip.
  useLayoutEffect(() => {
    const ol = list.current;
    const bar = line.current;
    const link = ol?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!ol || !bar || !link) return;
    const place = () => {
      const wide = window.matchMedia(WIDE).matches;
      bar.style.transform = wide
        ? `translate3d(0, ${link.offsetTop}px, 0) scaleY(${link.offsetHeight})`
        : `translate3d(${link.offsetLeft}px, 0, 0) scaleX(${link.offsetWidth})`;
      if (!wide) {
        // The active chip goes to the middle of the strip (the strip only, never the page).
        const strip = ol.parentElement!;
        const to = link.offsetLeft - (strip.clientWidth - link.offsetWidth) / 2;
        if (Math.abs(to - strip.scrollLeft) > 4) {
          strip.scrollTo({ left: to, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        }
      }
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(ol);
    return () => ro.disconnect();
  }, [active]);

  const choose = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const to = document.getElementById(id);
    if (!to) return;
    if (prefersReducedMotion()) {
      // The document-wide anchor handler makes the jump.
      to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time.crossfade, easing: "linear" });
      return;
    }
    e.preventDefault();
    swapChapter(document.getElementById(active), to);
    setActive(id);
  };

  return (
    <nav aria-label="Platforms" className="work-rail">
      <div className="work-rail__strip no-scrollbar">
        <ol ref={list} className="work-rail__list">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                data-id={item.id}
                onClick={(e) => choose(e, item.id)}
                aria-current={item.id === active ? "true" : undefined}
                className="work-rail__link group"
              >
                <span className="work-rail__mark">{item.mark}</span>
                <span className="work-rail__label">{item.label}</span>
              </a>
            </li>
          ))}
        </ol>
        <span ref={line} aria-hidden="true" className="work-rail__line" />
      </div>
    </nav>
  );
}
