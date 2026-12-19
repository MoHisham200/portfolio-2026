import { useEffect, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { createRibbon } from "@/lib/ribbon";
import { onFrame } from "@/lib/ticker";

export type MarqueeItem = { key: string; label: string; icon?: ReactNode };

type Props = {
  items: MarqueeItem[];
  /** What the band lists, for screen readers ("Platforms I build on"). */
  label: string;
  /** Seconds for one full loop at rest. */
  duration?: number;
  /** -1 runs right to left (default), 1 left to right. */
  direction?: 1 | -1;
  size?: "md" | "lg";
  className?: string;
};

/**
 * A slow band of names that moves by itself. Two identical groups side by side;
 * the track slides by one group's width (a Web Animations transform) and wraps, so the loop has no seam.
 * - Scrolling speeds it up and turns it with the scroll direction, then it eases
 *   back to its resting pace.
 * - Hovering it (or focusing inside it) brings it to a stop.
 * - Off screen it is paused. Reduced motion: it does not move at all.
 * Screen readers get the list once; the moving copies are hidden from them.
 */
export default function Marquee({ items, label, duration = 40, direction = -1, size = "md", className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  // Moving content needs a way to stop it (WCAG 2.2.2): hover holds it for a mouse,
  // this switch (shown on keyboard focus) stops it for everyone else.
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const el = root.current;
    const t = track.current;
    const set = t?.firstElementChild as HTMLElement | null;
    if (!el || !t || !set || prefersReducedMotion()) return;
    // The strip itself runs off the main thread (lib/ribbon); here only its speed changes.
    let loop: ReturnType<typeof createRibbon> | null = null;
    let way = 1; // the last scroll direction
    let velocity: number = 1; // current speed, in multiples of the resting pace
    let scrollSpeed = 0;
    let lastY = window.scrollY;
    let hovered = false;
    let shown = false;
    const forward = direction < 0 ? 1 : -1;

    const sizes = new ResizeObserver(() => {
      const width = set.offsetWidth;
      if (!width) return;
      loop ??= createRibbon(t, width / duration);
      loop.size(width);
    });
    sizes.observe(set);

    const step = onFrame((_now, ms) => {
      if (!shown || !loop) return;
      const dt = Math.min(0.1, Math.max(0.001, ms / 1000));
      const y = window.scrollY;
      const raw = (y - lastY) / dt;
      lastY = y;
      // Jumps (page changes) are not scrolling.
      scrollSpeed += ((Math.abs(raw) > 9000 ? 0 : raw) - scrollSpeed) * (1 - Math.exp(-dt * 8));
      if (Math.abs(raw) > 1 && Math.abs(raw) <= 9000) way = Math.sign(raw);
      const held = hovered || el.hasAttribute("data-stopped");
      // Rest pace; scroll pushes it faster, in the scroll's direction.
      const target = held ? 0 : way * (1 + Math.min(Math.abs(scrollSpeed) / 300, 5));
      velocity += (target - velocity) * (1 - Math.exp(-dt * (Math.abs(target) > Math.abs(velocity) ? 10 : 4)));
      loop.rate(Math.abs(velocity) < 0.02 ? 0 : velocity * forward);
    });

    const visibility = new IntersectionObserver(([entry]) => {
      shown = entry.isIntersecting;
      lastY = window.scrollY;
      scrollSpeed = 0;
      if (!shown) loop?.rate(0);
    });
    visibility.observe(el);

    const hold = () => (hovered = true);
    const release = () => (hovered = false);
    el.addEventListener("pointerenter", hold);
    el.addEventListener("pointerleave", release);
    el.addEventListener("focusin", hold);
    el.addEventListener("focusout", release);
    return () => {
      step();
      sizes.disconnect();
      visibility.disconnect();
      loop?.destroy();
      el.removeEventListener("pointerenter", hold);
      el.removeEventListener("pointerleave", release);
      el.removeEventListener("focusin", hold);
      el.removeEventListener("focusout", release);
    };
  }, [duration, direction]);

  const group = (copy: number) => (
    <ul className="marquee__group" aria-hidden="true" key={copy}>
      {items.map((item) => (
        <li key={item.key} className="marquee__item">
          {item.icon}
          <span>{item.label}</span>
          <span className="marquee__sep">/</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={root} className={`marquee marquee--${size} ${className}`} data-stopped={stopped ? "" : undefined} translate="no">
      <p className="sr-only">
        {label}: {items.map((i) => i.label).join(", ")}
      </p>
      <button type="button" className="marquee__toggle" aria-pressed={stopped} onClick={() => {
          root.current?.toggleAttribute("data-stopped", !stopped);
          setStopped(!stopped);
        }}>
        {stopped ? "Play the moving band" : "Pause the moving band"}
      </button>
      <div ref={track} className="marquee__track">
        {group(0)}
        {group(1)}
      </div>
    </div>
  );
}
