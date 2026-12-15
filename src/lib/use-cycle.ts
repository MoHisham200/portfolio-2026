import { useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type RefObject } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** Live `prefers-reduced-motion`, safe to render with (the server assumes reduced). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => true,
  );
}

/**
 * An idle auto-advance through `count` items, for switchers. The timer itself is a
 * CSS animation on the active item's progress bar (`animationPlayState` from
 * `running`, `onAnimationEnd` = `next`), so it pauses exactly where it is.
 * It runs only while the section is on screen (any part of it: threshold 0 inside a
 * viewport shrunk by 20% top and bottom, so a tall section or a phone still starts it),
 * nothing inside it is hovered or focused, the visitor has not paused it, and motion
 * is allowed. After the pointer or focus leaves it waits 2s before moving on.
 */
export function useCycle(root: RefObject<HTMLElement | null>, count: number) {
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const release = useRef(0);
  const holdNow = () => {
    window.clearTimeout(release.current);
    setHold(true);
  };
  const holdSoon = () => {
    window.clearTimeout(release.current);
    release.current = window.setTimeout(() => setHold(false), 2000);
  };
  useEffect(() => () => window.clearTimeout(release.current), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0, rootMargin: "-20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [root]);

  return {
    index,
    select: setIndex,
    next: () => setIndex((i) => (i + 1) % count),
    /** The visitor's own pause switch (WCAG 2.2.2). */
    paused,
    setPaused,
    /** Whether auto-advance exists at all (not under reduced motion). */
    auto: !reduced,
    running: !reduced && visible && !hold && !paused,
    holdProps: {
      onPointerEnter: holdNow,
      onPointerLeave: holdSoon,
      onFocus: holdNow,
      onBlur: (e: FocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) holdSoon();
      },
    },
  };
}
