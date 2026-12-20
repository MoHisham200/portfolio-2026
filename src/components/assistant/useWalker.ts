import { useEffect, useRef, useState, type RefObject } from "react";
import { saysFor, type Lang } from "@/data/assistant-says";
import { onMotion, prefersReducedMotion } from "@/lib/motion";
import { onPageReady } from "@/lib/page-events";
import { isScrolling, onScroll } from "@/lib/scroll";
import { onFrame } from "@/lib/ticker";

const DESKTOP = "(min-width: 64rem)";
/** Walking pace, px per second. */
const PACE = 52;
/** A pointer this close stops him. */
const NEAR = 170;
const SAY_MS = 5200;
/** Shorter on a small screen, where the bubble sits over the page. */
const SAY_MS_SMALL = 3600;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Where he stands and what he does. He lives in the bottom-left corner. Now and
 * then he walks a short way along the foot of the screen, stops, looks at the
 * pointer, waves, and walks back home. Positions are measured when the layout
 * changes, never while moving, and the walk is one transform tween with CSS doing
 * the legs. Returns the line in his speech bubble ("" for none), in `lang`.
 */
export function useWalker(
  ref: RefObject<HTMLDivElement | null>,
  pathname: string,
  present: boolean,
  open: boolean,
  lang: Lang,
) {
  const [line, setLine] = useState("");
  const langRef = useRef(lang);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  // Walking and looking.
  useEffect(() => {
    const el = ref.current;
    if (!el || !present) return;
    const still = prefersReducedMotion();
    let min = 0;
    let max = 0;
    let x = 0;
    let y = 0;
    let near = false;
    let next = 0;
    let waveTimer = 0;
    let outTimer = 0;
    let walk: { kill: () => void } | null = null;
    let look: ((dx: number, dy: number) => void) | null = null;
    let gsapApi: typeof import("gsap").gsap | null = null;

    const place = () => (el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`);

    const stop = () => {
      walk?.kill();
      walk = null;
      window.clearTimeout(outTimer);
      el.removeAttribute("data-walk");
    };

    // Sizes are read when the window changes, never while moving.
    let w = 0;
    let h = 0;
    let vw = 0;

    /** Home is the bottom-left corner; the walk never goes further than a short stroll. */
    const lane = () => {
      min = 12;
      max = Math.max(min, Math.min(vw - w - 12, min + Math.max(140, Math.min(300, vw * 0.36))));
      el.dataset.lane = "floor";
      y = window.innerHeight - h * 0.66;
      x = x ? Math.min(max, Math.max(min, x)) : min;
      place();
    };
    const measure = () => {
      w = el.offsetWidth;
      h = el.offsetHeight;
      vw = document.documentElement.clientWidth;
      stop();
      lane();
      el.dataset.ready = "";
    };

    const wave = () => {
      window.clearTimeout(waveTimer);
      el.dataset.wave = "";
      waveTimer = window.setTimeout(() => el.removeAttribute("data-wave"), 1600);
    };
    const walkTo = (to: number, then?: () => void) => {
      if (!gsapApi || Math.abs(to - x) < 2) return then?.();
      const pos = { x };
      el.dataset.walk = to > x ? "right" : "left";
      walk = gsapApi.to(pos, {
        x: to,
        duration: Math.abs(to - x) / PACE,
        ease: "none",
        onUpdate: () => {
          x = pos.x;
          place();
        },
        onComplete: () => {
          stop();
          then?.();
        },
      });
    };
    /** Out along the floor, a wave, a pause, and back home. */
    const outing = () => {
      const to = min + (max - min) * rand(0.5, 1);
      walkTo(to, () => {
        wave();
        outTimer = window.setTimeout(() => walkTo(min), 2400);
      });
    };
    const think = () => {
      window.clearTimeout(next);
      next = window.setTimeout(
        () => {
          if (!walk && !near && !document.hidden && !isScrolling() && !el.closest("[data-open]") && !document.querySelector("dialog[open]")) {
            if (x > min + 4) walkTo(min);
            else if (Math.random() < 0.72) outing();
            else wave();
          }
          think();
        },
        rand(4500, 9000),
      );
    };

    const move = (e: PointerEvent) => {
      const cx = x + w / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - y;
      const close = Math.hypot(dx, dy) < NEAR;
      if (close && !near) {
        stop();
        wave();
      }
      near = close;
      look?.(Math.max(-1, Math.min(1, dx / 320)), Math.max(-1, Math.min(1, dy / 320)));
    };

    measure();
    const later = window.setTimeout(measure, 900); // fonts and the intro settle
    window.addEventListener("resize", measure);
    // A blink now and then, not an animation that ticks every frame.
    let blink = 0;
    const blinkNext = () => {
      blink = window.setTimeout(() => {
        el.toggleAttribute("data-blink", true);
        window.setTimeout(() => el.removeAttribute("data-blink"), 130);
        blinkNext();
      }, rand(3200, 6000));
    };
    // He stands while the page moves: scrolling gets the whole frame.
    const offScroll = onScroll(() => {
      if (walk) stop();
      // On a phone the bubble sits over the page: scrolling takes it away, so it
      // never covers a card title the visitor is reading.
      if (!window.matchMedia(DESKTOP).matches) setLine("");
    });
    let cancel = () => {};
    let stopBreath = () => {};
    if (!still) {
      blinkNext();
      cancel = onMotion(({ gsap }) => {
        gsapApi = gsap;
        const head = el.querySelector<SVGGElement>(".toon-head")!;
        const pupils = el.querySelector<SVGGElement>(".toon-pupils")!;
        gsap.set(head, { svgOrigin: "50 60" });
        const tilt = gsap.quickTo(head, "rotation", { duration: 0.5, ease: "power3" });
        const ex = gsap.quickTo(pupils, "x", { duration: 0.3, ease: "power3" });
        const ey = gsap.quickTo(pupils, "y", { duration: 0.3, ease: "power3" });
        look = (dx, dy) => {
          tilt(dx * 9);
          ex(dx * 1.6);
          ey(dy * 1.1);
        };
        // Idle breathing, on the shared loop: paused off-screen and in a hidden tab.
        // A scale on his own layer (the button): composited, no repaint of the drawing.
        const man = el.querySelector<HTMLElement>(".mm-man")!;
        stopBreath = onFrame((now) => {
          if (isScrolling()) return; // the page moving gets the whole frame
          man.style.transform = `scaleY(${(1 + Math.sin(now / 780) * 0.012).toFixed(4)})`;
        }, el);
        think();
      });
      window.addEventListener("pointermove", move, { passive: true });
    }

    return () => {
      cancel();
      stopBreath();
      stop();
      offScroll();
      window.clearTimeout(blink);
      window.clearTimeout(next);
      window.clearTimeout(later);
      window.clearTimeout(waveTimer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", move);
    };
  }, [ref, present]);

  // Speaking: a line for the page, then one for each marked section, once each.
  useEffect(() => {
    if (!present || open) return;
    const says = saysFor(pathname);
    let hide = 0;
    let wait = 0;
    let io: IntersectionObserver | null = null;
    const speak = (text: string) => {
      window.clearTimeout(hide);
      setLine(text);
      // Longer lines stay longer: the bubble types them out first.
      const base = window.matchMedia(DESKTOP).matches ? SAY_MS : SAY_MS_SMALL;
      hide = window.setTimeout(() => setLine(""), base + text.length * 45);
    };
    const off = onPageReady(() => {
      wait = window.setTimeout(() => {
        speak(says.page[langRef.current]);
        const found = (says.sections ?? []).flatMap(([sel, text]) => {
          const node = document.querySelector(sel);
          return node ? [[node, text] as const] : [];
        });
        if (!found.length) return;
        io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              speak(found.find(([n]) => n === e.target)![1][langRef.current]);
              io?.unobserve(e.target);
            }
          },
          { rootMargin: "-30% 0px -30% 0px" },
        );
        found.forEach(([n]) => io!.observe(n));
      }, 1600);
    });
    return () => {
      off();
      io?.disconnect();
      window.clearTimeout(wait);
      window.clearTimeout(hide);
      setLine("");
    };
  }, [pathname, present, open]);

  return line;
}
