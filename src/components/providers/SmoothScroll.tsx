"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, REDUCED_MOTION_QUERY } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis";

/**
 * Global Lenis smooth scroll, driven by gsap.ticker and synced with ScrollTrigger.
 * Disabled entirely when the user prefers reduced motion (native scroll is used).
 * Route changes are handled by <TransitionProvider> (scroll reset + ScrollTrigger.refresh).
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    const start = () => {
      if (lenis) return;
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
    };

    const stop = () => {
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
      tick = null;
      setLenis(null);
      gsap.ticker.lagSmoothing(500, 33);
    };

    const sync = () => (mq.matches ? stop() : start());
    sync();
    mq.addEventListener("change", sync);

    // Trigger positions depend on layout: measure again once the web fonts have
    // swapped in and once every image has loaded.
    let alive = true;
    const refresh = () => {
      if (!alive) return;
      lenis?.resize();
      ScrollTrigger.refresh();
    };
    document.fonts?.ready.then(refresh);
    if (document.readyState === "complete") requestAnimationFrame(refresh);
    else window.addEventListener("load", refresh, { once: true });

    return () => {
      alive = false;
      window.removeEventListener("load", refresh);
      mq.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return <>{children}</>;
}
