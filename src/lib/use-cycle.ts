import { useEffect, useState, useSyncExternalStore, type FocusEvent, type RefObject } from "react";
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
 * It runs only while the section is on screen, nothing inside it is hovered or
 * focused, the visitor has not paused it, and motion is allowed.
 */
export function useCycle(root: RefObject<HTMLElement | null>, count: number) {
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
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
      onPointerEnter: () => setHold(true),
      onPointerLeave: () => setHold(false),
      onFocus: () => setHold(true),
      onBlur: (e: FocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
      },
    },
  };
}
