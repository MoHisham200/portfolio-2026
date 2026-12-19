import { useEffect, type ReactNode } from "react";
import type Lenis from "lenis";
import { REDUCED_MOTION_QUERY, isLite, onMotion, refreshAll, refreshWhenSettled } from "@/lib/motion";
import { setLenis } from "@/lib/lenis";

/** Places that scroll on their own: menus, dialogs and inner scrollers. */
const prevent = (node: HTMLElement) => Boolean(node.closest?.("dialog, [data-lenis-prevent]"));

/**
 * Global Lenis smooth scroll, driven by gsap.ticker and synced with ScrollTrigger.
 * Loaded after the motion runtime, and only where it does something: never on lite
 * devices (touch scrolling is native anyway; small screens, Save-Data, slow links)
 * and never under reduced motion. Until it arrives the page scrolls natively.
 * Route changes are handled by <TransitionProvider> (scroll reset + ScrollTrigger.refresh).
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    let alive = true;
    let lenis: Lenis | null = null;
    let stopLenis = () => {};
    let cleanup = () => {};

    const cancelMotion = onMotion(({ gsap, ScrollTrigger }) => {
      const start = async () => {
        if (lenis || isLite()) return;
        const { default: LenisCtor } = await import("lenis");
        if (!alive || lenis || mq.matches) return;
        const instance = new LenisCtor({ duration: 1.15, smoothWheel: true, prevent, autoRaf: false });
        const tick = (time: number) => instance.raf(time * 1000);
        instance.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        lenis = instance;
        setLenis(instance);
        stopLenis = () => {
          gsap.ticker.remove(tick);
          instance.destroy();
          lenis = null;
          setLenis(null);
          gsap.ticker.lagSmoothing(500, 33);
          stopLenis = () => {};
        };
      };
      const sync = () => (mq.matches ? stopLenis() : start());
      sync();
      mq.addEventListener("change", sync);

      // Trigger positions depend on layout: ONE debounced refresh once the fonts and
      // the pictures above the fold are in (lenis.resize() happens inside it).
      refreshWhenSettled();
      const onLoad = () => alive && refreshWhenSettled();
      if (document.readyState !== "complete") window.addEventListener("load", onLoad, { once: true });
      // Lenis may arrive after the first refresh: measure its limit once more.
      refreshAll(200);

      cleanup = () => {
        mq.removeEventListener("change", sync);
        window.removeEventListener("load", onLoad);
      };
    });

    return () => {
      alive = false;
      cancelMotion();
      cleanup();
      stopLenis();
    };
  }, []);

  return <>{children}</>;
}
