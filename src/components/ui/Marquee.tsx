import { useRef, useState, type ReactNode } from "react";
import { useMotion } from "@/lib/motion";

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
 * the track slides by one group's width and wraps, so the loop has no seam.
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

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const el = root.current;
      const t = track.current;
      if (!el || !t) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const loop = gsap.fromTo(t, { xPercent: direction < 0 ? 0 : -50 }, { xPercent: direction < 0 ? -50 : 0, duration, ease: "none", repeat: -1 });
        // Far into the repeats, so a reversed loop (scrolling up) never runs out of past.
        loop.totalTime(duration * 1000);
        let held = el.hasAttribute("data-stopped");
        let way = 1;
        // Rest pace; scroll pushes it faster, in the scroll's direction.
        const settle = () => gsap.to(loop, { timeScale: held ? 0 : way, duration: 0.8, ease: "power2.out", overwrite: true });
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? loop.resume() : loop.pause()),
          onUpdate: (self) => {
            if (held || el.hasAttribute("data-stopped")) return;
            way = self.direction;
            const boost = Math.min(Math.abs(self.getVelocity()) / 300, 5);
            gsap.to(loop, { timeScale: way * (1 + boost), duration: 0.2, overwrite: true, onComplete: settle });
          },
        });
        if (!st.isActive) loop.pause();
        const hold = () => {
          held = true;
          settle();
        };
        const release = () => {
          held = el.hasAttribute("data-stopped");
          settle();
        };
        // The stop switch flips data-stopped, then tells the loop to settle.
        el.addEventListener("marquee:toggle", release);
        el.addEventListener("pointerenter", hold);
        el.addEventListener("pointerleave", release);
        el.addEventListener("focusin", hold);
        el.addEventListener("focusout", release);
        return () => {
          el.removeEventListener("marquee:toggle", release);
          el.removeEventListener("pointerenter", hold);
          el.removeEventListener("pointerleave", release);
          el.removeEventListener("focusin", hold);
          el.removeEventListener("focusout", release);
        };
      });
      return () => mm.revert();
    },
    [duration, direction],
    root,
  );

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
          root.current?.dispatchEvent(new Event("marquee:toggle"));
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
