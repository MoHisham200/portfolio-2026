"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { getMotion, loadMotion, prefersReducedMotion } from "@/lib/motion";
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { setCovering } from "@/lib/page-events";

type TransitionContextValue = { navigate: (href: string) => void };

const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/**
 * Route transitions: a calm curtain rises over the page (with the destination
 * path printed in mono), the route changes underneath, then the curtain lifts off
 * the top while the new page settles up into place.
 * Reduced motion, or before the motion runtime has arrived: plain instant navigation.
 */
export default function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pending = useRef(false);
  const busy = useRef(false);
  const firstPath = useRef(true);
  // Scroll memory per path, for back/forward (the browser's own restoration fights
  // Lenis and the sticky layers, so it is switched to manual).
  const positions = useRef(new Map<string, number>());
  const currentPath = useRef(pathname);
  const popping = useRef(false);

  useEffect(() => {
    history.scrollRestoration = "manual";
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // The router scrolls to the top after the URL has changed but before the new
        // path is recorded here: that scroll must not overwrite the page being left.
        if (popping.current || window.location.pathname !== currentPath.current) return;
        positions.current.set(currentPath.current, window.scrollY);
      });
    };
    const onPop = () => {
      popping.current = true;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  const navigate = useCallback(
    (href: string) => {
      const target = new URL(href, window.location.href);
      if (target.pathname === window.location.pathname) {
        if (target.hash) scrollToTarget(target.hash);
        else scrollToTarget(0);
        return;
      }
      if (busy.current) return;

      const motion = getMotion();
      if (prefersReducedMotion() || !curtain.current || !motion) {
        if (!motion) loadMotion();
        router.push(href);
        return;
      }
      const { gsap } = motion;

      busy.current = true;
      pending.current = true;
      setCovering(true);
      if (label.current) label.current.textContent = `~${target.pathname === "/" ? "/home" : target.pathname}`;

      const page = document.querySelector<HTMLElement>("[data-page]");
      gsap
        .timeline({ onComplete: () => router.push(href) })
        .set(curtain.current, { visibility: "visible" })
        .fromTo(
          curtain.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "mh-in-out" },
        )
        .to(page, { y: -40, opacity: 0.4, duration: 0.7, ease: "mh-in-out" }, 0)
        .fromTo(
          label.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.4, ease: "mh-out" },
          0.35,
        );
    },
    [router],
  );

  // New route committed: reset scroll, refresh triggers, lift the curtain.
  useEffect(() => {
    currentPath.current = pathname;
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    const lenis = getLenis();
    if (!pending.current) {
      // Back/forward (or a plain Link): no curtain. Measure the new page, then
      // return to where this page was left (top if never visited).
      const target = popping.current ? (positions.current.get(pathname) ?? 0) : 0;
      const raf = requestAnimationFrame(() => {
        const st = getMotion()?.ScrollTrigger;
        lenis?.resize();
        st?.refresh();
        scrollToTarget(target, true);
        st?.update();
        popping.current = false;
      });
      return () => cancelAnimationFrame(raf);
    }
    pending.current = false;
    scrollToTarget(0, true);
    // A curtain only rises once the runtime is loaded, so it is here.
    const { gsap, ScrollTrigger } = getMotion()!;

    const page = document.querySelector<HTMLElement>("[data-page]");
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        lenis?.resize();
        ScrollTrigger.refresh();
        // Release the "covering" flag a beat before the curtain clears, so hero reveals start in view.
        gsap
          .timeline({
            onComplete: () => {
              busy.current = false;
              gsap.set(curtain.current, { visibility: "hidden" });
              gsap.set(page, { clearProps: "transform,opacity" });
            },
          })
          .to(label.current, { opacity: 0, y: -8, duration: 0.25, ease: "mh-out" })
          .to(curtain.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, ease: "mh-in-out" }, 0.1)
          .fromTo(page, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "mh-out" }, 0.3)
          .call(() => setCovering(false), [], 0.45);
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <div
        ref={curtain}
        aria-hidden="true"
        className="invisible fixed inset-0 z-(--z-transition) flex items-center justify-center bg-surface-1"
        style={{ clipPath: "inset(100% 0% 0% 0%)" }}
      >
        <span className="absolute inset-x-0 top-0 h-px bg-accent/40" />
        <span ref={label} className="font-mono text-sm text-muted opacity-0" />
      </div>
    </TransitionContext.Provider>
  );
}
