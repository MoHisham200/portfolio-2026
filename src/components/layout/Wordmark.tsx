import { useRef } from "react";
import { useLocation } from "react-router";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMotion } from "@/lib/motion";
import { followPointer } from "@/lib/ticker";
import { site } from "@/lib/site";

const words = site.name.split(" ");

/** The name, one span per letter, so every copy reveals in step. */
function Letters() {
  return (
    <>
      {words.map((word) => (
        <span key={word} className="wordmark__word">
          {word.split("").map((c, i) => (
            <span key={i} className="wordmark__char">
              {c}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

/**
 * The name, as wide as the page, at the very bottom. At rest it is cut into fine
 * horizontal slats. Under the pointer the letters close up SOLID inside a soft round
 * area, and around it a ring of letters gets a 1.5px lime outline, fading out
 * softly. The area grows in when the pointer enters and shrinks when it leaves.
 *
 * Drawn as a lens, so nothing repaints while the pointer moves: two round elements
 * (the solid area and the ring), each with a STATIC soft-edge mask, moved with
 * transform only. Inside each is a copy of the name moved the opposite way, so its
 * letters stay exactly over the slats beneath. Enter/leave scale the lens (and
 * un-scale the copy). The letters rise one by one, once, when the footer is 30% in
 * view (always ending fully visible). Touch: slats only. Reduced motion: no rise,
 * no light.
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
        // Every copy of the name rises with the same timing: they stay aligned.
        const rise = gsap.timeline({ paused: true });
        el.querySelectorAll(".wordmark").forEach((layer) => {
          rise.from(layer.querySelectorAll(".wordmark__char"), { yPercent: 110, duration: 0.95, ease: "mh-out", stagger: 0.045 }, 0);
        });
        const trigger = ScrollTrigger.create({
          trigger: el,
          start: "clamp(top 94%)", // 30% of the name is in view; clamp: always reachable at the very bottom
          once: true,
          onEnter: () => rise.play(),
        });
        // Already past the trigger at setup (landed at the bottom, back button): the name is simply there, complete.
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

      // The lens: fine pointers only, never under reduced motion.
      if (!window.matchMedia(FINE_POINTER_QUERY).matches || window.matchMedia(REDUCED_MOTION_QUERY).matches) {
        return () => mm.revert();
      }
      const lenses = [...el.querySelectorAll<HTMLElement>(".wordmark__lens")];
      const parts = lenses.map((lens) => ({ lens, copy: lens.firstElementChild as HTMLElement }));
      const p = { x: 0, y: 0, s: 0 };
      const render = () => {
        const shown = p.s > 0.004;
        const s = Math.max(p.s, 0.004);
        for (const { lens, copy } of parts) {
          lens.style.visibility = shown ? "visible" : "hidden";
          lens.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${s})`;
          // The copy goes the opposite way, so its letters sit exactly where the slats' are.
          copy.style.transform = `scale(${1 / s}) translate3d(${-p.x}px, ${-p.y}px, 0)`;
        }
      };
      const qx = gsap.quickTo(p, "x", { duration: 0.08, ease: "power2.out", onUpdate: render });
      const qy = gsap.quickTo(p, "y", { duration: 0.08, ease: "power2.out", onUpdate: render });
      // The copies are as wide as the box: measured when it resizes, never per move.
      const ro = new ResizeObserver(([entry]) => el.style.setProperty("--bw", `${entry.contentRect.width}px`));
      ro.observe(el);
      let grow: gsap.core.Tween | null = null;
      const light = (to: number) => {
        grow?.kill();
        parts.forEach(({ lens }) => (lens.style.willChange = to ? "transform" : ""));
        grow = gsap.to(p, {
          s: to,
          duration: 0.65,
          ease: "mh-out",
          onUpdate: render,
          onComplete: () => {
            if (!to) parts.forEach(({ lens }) => (lens.style.willChange = ""));
          },
        });
      };
      let first = true;
      const stop = followPointer(
        el,
        (x, y) => {
          if (first) {
            first = false;
            gsap.set(p, { x, y });
            render();
          } else {
            qx(x);
            qy(y);
          }
        },
        {
          onEnter: () => {
            first = true;
            light(1);
          },
          onLeave: () => light(0),
        },
      );
      render();
      return () => {
        stop();
        ro.disconnect();
        grow?.kill();
        gsap.killTweensOf(p);
        parts.forEach(({ lens, copy }) => {
          lens.removeAttribute("style");
          copy.removeAttribute("style");
        });
        mm.revert();
      };
    },
    [pathname],
    root,
  );

  return (
    <div ref={root} className="wordmark-box @container select-none" aria-hidden="true" translate="no">
      <p className="wordmark wordmark__slats">
        <Letters />
      </p>
      {/* The solid area, then the ring with the lime outline. */}
      <span className="wordmark__lens wordmark__lens--solid">
        <p className="wordmark wordmark__copy">
          <Letters />
        </p>
      </span>
      <span className="wordmark__lens wordmark__lens--ring">
        <p className="wordmark wordmark__copy wordmark__copy--edge">
          <Letters />
        </p>
      </span>
    </div>
  );
}
