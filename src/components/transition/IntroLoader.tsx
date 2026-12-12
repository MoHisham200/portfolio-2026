import { useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/Logo";
import { loadMotion } from "@/lib/motion";
import { lockScroll } from "@/lib/lenis";
import { markIntroDone } from "@/lib/page-events";

export const INTRO_KEY = "mh-intro-seen";

/**
 * Inline head script: runs before first paint.
 * - data-lite: touch / small screens, Save-Data or a slow connection. These get the
 *   page with no intro, no smooth-scroll library, and animation code loaded late.
 * - data-intro="skip" for lite devices, repeat visits this session and reduced
 *   motion (CSS hides .intro-loader); "play" otherwise (desktop, first visit).
 * - data-fonts once the web fonts are ready (used by .await-fonts).
 */
export const introHeadScript = `try{var d=document.documentElement;d.dataset.js="";addEventListener("DOMContentLoaded",function(){requestAnimationFrame(function(){document.fonts?document.fonts.ready.then(function(){d.dataset.fonts=""}):d.dataset.fonts=""})});var c=navigator.connection,lite=matchMedia("(pointer: coarse)").matches||innerWidth<768||!!(c&&(c.saveData||/2g|3g/.test(c.effectiveType||"")));if(lite)d.dataset.lite="";if(lite||sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="skip"}else{d.dataset.intro="play"}}catch(e){document.documentElement.dataset.intro="skip"}`;

/** First-visit intro (desktop): the logo draws itself, a line fills, the panel lifts away. */
export default function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);
  const [play] = useState(
    () => typeof document !== "undefined" && document.documentElement.dataset.intro === "play",
  );

  useEffect(() => {
    if (!play) {
      markIntroDone();
      const id = requestAnimationFrame(() => setGone(true));
      return () => cancelAnimationFrame(id);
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
        <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-accent" />
      </span>
    </div>
  );
}
