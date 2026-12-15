import { useRef } from "react";
import { useLocation } from "react-router";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMotion } from "@/lib/motion";
import { site } from "@/lib/site";

const words = site.name.split(" ");

/**
 * The name, as wide as the page, at the very bottom. ONE text layer, cut into fine
 * horizontal slats by a single static mask. Under the pointer a soft lime light
 * (one pre-blurred element that only ever moves with transform, via quickTo) lights
 * the letters, and the letters themselves close up solid (an opacity transition).
 * The letters rise one by one, once, when the footer is 30% in view: no scrub, and
 * whatever the scroll position on load (bottom, anchor, back button) they always end
 * fully visible. Touch: slats only. Reduced motion: no rise, no light.
 */
export default function Wordmark() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = useLocation().pathname;

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const chars = el.querySelectorAll(".wordmark__char");
        const rise = gsap.from(chars, {
          yPercent: 110,
          duration: 0.95,
          ease: "mh-out",
          stagger: 0.045,
          paused: true,
        });
        const trigger = ScrollTrigger.create({
          trigger: el,
          start: "clamp(top 94%)", // 30% of the name is in view; clamp: always reachable at the very bottom
          once: true,
          onEnter: () => rise.play(),
        });
        // Already past the trigger at setup (landed at the bottom, back button): no
        // waiting for an event that may not come; the name is simply there, complete.
        if (trigger.progress > 0 || trigger.scroll() >= trigger.start) rise.progress(1);
        // A later re-measure can only move the trigger; never leave letters hidden.
        const onRefresh = () => {
          if (rise.progress() === 0 && trigger.scroll() >= trigger.start) rise.play();
        };
        ScrollTrigger.addEventListener("refresh", onRefresh);
        return () => {
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          trigger.kill();
          rise.revert();
        };
      });

      // The light follows the pointer: one element, transform only, quickTo.
      const light = el.querySelector<HTMLElement>(".wordmark__light");
      if (light && window.matchMedia(FINE_POINTER_QUERY).matches && !window.matchMedia(REDUCED_MOTION_QUERY).matches) {
        const x = gsap.quickTo(light, "x", { duration: 0.6, ease: "power3.out" });
        const y = gsap.quickTo(light, "y", { duration: 0.6, ease: "power3.out" });
        let box: DOMRect | null = null;
        const move = (e: PointerEvent) => {
          box ??= el.getBoundingClientRect();
          x(e.clientX - box.left);
          y(e.clientY - box.top);
        };
        const enter = (e: PointerEvent) => {
          box = el.getBoundingClientRect();
          gsap.set(light, { x: e.clientX - box.left, y: e.clientY - box.top });
          el.setAttribute("data-lit", "");
        };
        const leave = () => {
          box = null;
          el.removeAttribute("data-lit");
        };
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointermove", move, { passive: true });
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
          el.removeAttribute("data-lit");
          mm.revert();
        };
      }
      return () => mm.revert();
    },
    [pathname],
    root,
  );

  return (
    <div ref={root} className="wordmark-box @container select-none" aria-hidden="true" translate="no">
      <p className="wordmark">
        {words.map((word) => (
          <span key={word} className="wordmark__word">
            {word.split("").map((c, i) => (
              <span key={i} className="wordmark__char">
                {c}
              </span>
            ))}
          </span>
        ))}
      </p>
      <span className="wordmark__light" />
    </div>
  );
}
