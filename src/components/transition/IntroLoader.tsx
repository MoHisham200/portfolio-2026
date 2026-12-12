import { useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/Logo";
import { loadMotion } from "@/lib/motion";
import { lockScroll } from "@/lib/lenis";
import { markIntroDone } from "@/lib/page-events";

export const INTRO_KEY = "mh-intro-seen";

/**
 * Inline head script: runs before first paint.
 * - data-lite: touch / small screens, Save-Data or a 2G connection. These get the
 *   short intro, no smooth-scroll library, and animation code loaded late.
 *   Not "3g": Chrome's effectiveType is an RTT estimate and reports "3g" on ordinary
 *   desktop broadband with a high round trip, which silently turned the intro and
 *   smooth scroll off on fast machines.
 * - data-intro="play" on desktop, first visit this session, no reduced motion: the
 *   full intro (GSAP draws the logo, the bar fills, the panel lifts).
 * - data-intro="short" everywhere else (repeat visits, lite devices, reduced motion):
 *   a calm CSS-only version, the logo holds for a beat and the panel fades. No
 *   movement, and it needs no animation code, so it costs lite devices nothing.
 * - data-intro="skip" only if this script throws (CSS hides .intro-loader).
 * - data-fonts once the web fonts are ready (used by .await-fonts).
 */
export const introHeadScript = `try{var d=document.documentElement;d.dataset.js="";addEventListener("DOMContentLoaded",function(){requestAnimationFrame(function(){document.fonts?document.fonts.ready.then(function(){d.dataset.fonts=""}):d.dataset.fonts=""})});var c=navigator.connection,lite=matchMedia("(pointer: coarse)").matches||innerWidth<768||!!(c&&(c.saveData||/2g/.test(c.effectiveType||"")));if(lite)d.dataset.lite="";if(lite||sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="short"}else{d.dataset.intro="play"}}catch(e){document.documentElement.dataset.intro="skip"}`;

/** Short version: the CSS fade in base.css ends at ~0.75s; unmount just after it. */
const SHORT_MS = 900;

/** The intro: full on a first desktop visit, short and calm everywhere else. */
export default function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);
  const [play] = useState(
    () => typeof document !== "undefined" && document.documentElement.dataset.intro === "play",
  );

  useEffect(() => {
    if (!play) {
      // The page under the fading panel is final: entrances need not wait for it.
      markIntroDone();
      const id = window.setTimeout(() => setGone(true), SHORT_MS);
      return () => window.clearTimeout(id);
    }
    lockScroll(true);
    let alive = true;
    let kill = () => {};
    // The page is covered, so the motion runtime is needed now, not at idle.
    loadMotion().then(({ gsap }) => {
      if (!alive) return;
      const tl = gsap
        .timeline({
          onComplete: () => {
            try {
              sessionStorage.setItem(INTRO_KEY, "1");
            } catch {
              // Storage blocked (private mode): the intro simply plays again next visit.
            }
            setGone(true);
          },
        })
        .fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "mh-in-out" }, 0.1)
        .to(root.current, { yPercent: -100, duration: 0.9, ease: "mh-in-out" }, 1.55)
        .call(
          () => {
            lockScroll(false);
            markIntroDone();
          },
          [],
          1.85,
        );
      kill = () => tl.kill();
    });
    return () => {
      alive = false;
      kill();
      lockScroll(false);
    };
  }, [play]);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="intro-loader fixed inset-0 z-(--z-loader) flex flex-col items-center justify-center gap-8 bg-bg"
      aria-hidden="true"
    >
      <Logo className="h-auto w-[min(64vw,22rem)]" animate={play} replayOnHover={false} delay={0.05} />
      <span className="relative block h-px w-[min(64vw,22rem)] overflow-hidden bg-line">
        <span ref={bar} className="intro-loader__bar absolute inset-0 origin-left scale-x-0 bg-accent" />
      </span>
    </div>
  );
}
