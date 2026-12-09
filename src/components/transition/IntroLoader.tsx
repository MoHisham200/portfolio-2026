"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/Logo";
import { gsap } from "@/lib/gsap";
import { lockScroll } from "@/lib/lenis";
import { markIntroDone } from "@/lib/page-events";

export const INTRO_KEY = "mh-intro-seen";

/**
 * Inline head script: runs before first paint. Skips the intro for repeat visits in
 * this session and for reduced motion (CSS hides .intro-loader on data-intro="skip").
 * Also marks data-fonts once the web fonts are ready (used by .await-fonts).
 */
export const introHeadScript = `try{var d=document.documentElement;d.dataset.js="";addEventListener("DOMContentLoaded",function(){requestAnimationFrame(function(){document.fonts?document.fonts.ready.then(function(){d.dataset.fonts=""}):d.dataset.fonts=""})});if(sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="skip"}else{d.dataset.intro="play"}}catch(e){document.documentElement.dataset.intro="skip"}`;

/** First-visit intro: the animated logo draws itself, a line fills, the panel lifts away. */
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
    const tl = gsap
      .timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem(INTRO_KEY, "1");
          } catch {}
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
    return () => {
      tl.kill();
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
