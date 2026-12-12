import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, inView, useMotion } from "@/lib/motion";
import { site } from "@/lib/site";

const words = site.name.split(" ");

/** The name, one span per letter, so the three layers reveal in step. */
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
 * horizontal slats (micro-slats); under the pointer the letters close up solid,
 * edged with a lime glow (electric-logo). Its letters rise one by one as the
 * footer scrolls in, tied to the scroll. Touch: slats only. Reduced motion: no
 * rise, no light.
 */
export default function Wordmark() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = useLocation().pathname;

  useMotion(
    ({ gsap }) => {
      const el = root.current;
      if (!el || inView(el)) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // One scrubbed reveal per layer, with identical timing: they stay aligned.
        el.querySelectorAll(".wordmark__layer").forEach((layer) => {
          gsap.from(layer.querySelectorAll(".wordmark__char"), {
            yPercent: 110,
            ease: "none",
            stagger: 0.06,
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom 92%", scrub: 0.6 },
          });
        });
      });
      return () => mm.revert();
    },
    [pathname],
    root,
  );

  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia(FINE_POINTER_QUERY).matches || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--lx", `${e.clientX - r.left}px`);
        el.style.setProperty("--ly", `${e.clientY - r.top}px`);
      });
    };
    const enter = () => el.setAttribute("data-lit", "");
    const leave = () => el.removeAttribute("data-lit");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} className="wordmark-box @container select-none" aria-hidden="true" translate="no">
      <p className="wordmark wordmark__layer wordmark__slats">
        <Letters />
      </p>
      <p className="wordmark wordmark__layer wordmark__solid">
        <Letters />
      </p>
      <p className="wordmark wordmark__layer wordmark__edge">
        <Letters />
      </p>
    </div>
  );
}
