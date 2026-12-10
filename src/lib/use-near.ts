import { useEffect, useState, type RefObject } from "react";

/**
 * True once the element is close to the screen. For pictures far down a page:
 * the browser's own lazy loading starts them thousands of pixels early, in the
 * middle of the first paint.
 */
export function useNear(ref: RefObject<Element | null>, margin = 500): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: `${margin}px 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}
