import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP);

/**
 * The handover after the hero: the next section rises over the pinned screen like a
 * sheet (desktop), or a short way up into place (small screens). Its `.mk` lines
 * rise out of their masks. Only the entrance lives here.
 */
export default function HeroSheet({ children }: { children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = sheet.current;
      if (!el) return;
      const lines = el.querySelectorAll(".mk>span");
      const mm = gsap.matchMedia();

      mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          lines,
          { yPercent: 110 },
          { yPercent: 0, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 70%", end: "top 10%", scrub: true } },
        );
        gsap.fromTo(
          el,
          { borderRadius: "28px 28px 0px 0px" },
          { borderRadius: "0px 0px 0px 0px", ease: "none", scrollTrigger: { trigger: el, start: "top 20%", end: "top top", scrub: true } },
        );
      });

      mm.add("(max-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        // "-=80": the trigger is measured where the sheet rests, not where it waits.
        const enter = { trigger: el, start: "top-=80 92%" };
        gsap.from(el, { y: 80, duration: 1, ease: "expo.out", scrollTrigger: enter });
        gsap.from(lines, { yPercent: 110, duration: 1, stagger: 0.08, ease: "expo.out", scrollTrigger: enter });
      });
    },
    { scope: sheet },
  );

  return (
    <div ref={sheet} className="hero-sheet">
      {children}
    </div>
  );
}
