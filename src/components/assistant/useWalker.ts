import { useEffect, useRef, useState, type RefObject } from "react";
import { greeting, reactions, saysFor, type Lang, type Line } from "@/data/assistant-says";
import { onMotion, prefersReducedMotion } from "@/lib/motion";
import { onPageReady } from "@/lib/page-events";
import { isScrolling, onScroll, onScrollEnd } from "@/lib/scroll";

const DESKTOP = "(min-width: 64rem)";
/** Walking pace, px per second. */
const PACE = 52;
/** A pointer this close stops him. */
const NEAR = 170;
const SAY_MS = 5200;
/** Shorter on a small screen, where the bubble sits over the page. */
const SAY_MS_SMALL = 3600;

/** Reactions: never closer together than this. */
const REACT_GAP = 20000;
const HOVER_MS = 1500;
const IDLE_MS = 25000;
/** px per second that counts as very fast scrolling. */
const FAST = 6000;
const CARDS = '.work-card, .rail__card, a[href^="/work/"]';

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
  const greeted = useRef(false);
  const reactedAt = useRef(-Infinity);
  const hinted = useRef("");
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
    let from = 0;
    let goal = 0;
    let near = false;
    let next = 0;
    let waveTimer = 0;
    let outTimer = 0;
    let walk: Animation | null = null;
    let breath: Animation | null = null;
    let look: ((dx: number, dy: number) => void) | null = null;

    const place = () => (el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`);

    const stop = () => {
      if (walk) {
        // Stay where the walk had got to.
        const done = walk.effect?.getComputedTiming().progress ?? 1;
        x = from + (goal - from) * done;
        walk.cancel();
        walk = null;
        place();
      }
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
    const at = (v: number) => ({ transform: `translate3d(${v.toFixed(1)}px,0,0)` });
    const walkTo = (to: number, then?: () => void) => {
      if (still || Math.abs(to - x) < 2) return then?.();
      from = x;
      goal = to;
      el.dataset.walk = to > x ? "right" : "left";
      walk = el.animate([at(from), at(to)], { duration: (Math.abs(to - from) / PACE) * 1000, easing: "linear" });
      // The resting place is set underneath, so nothing jumps when the animation ends.
      x = to;
      place();
      walk.onfinish = () => {
        walk = null;
        stop();
        then?.();
      };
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
      const here = walk ? from + (goal - from) * (walk.effect?.getComputedTiming().progress ?? 1) : x;
      const cx = here + w / 2;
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
      breath?.pause(); // the page moving gets the whole frame
      // On a phone the bubble sits over the page: scrolling takes it away, so it
      // never covers a card title the visitor is reading.
      if (!window.matchMedia(DESKTOP).matches) setLine("");
    });
    const offRest = onScrollEnd(() => breath?.play());
    let cancel = () => {};
    if (!still) {
      blinkNext();
      // Idle breathing: a scale on his own layer (the button), 4.9s a breath, on the compositor.
      breath = el.querySelector<HTMLElement>(".mm-man")!.animate([{ transform: "scaleY(0.988)" }, { transform: "scaleY(1.012)" }], {
        duration: 2450,
        iterations: Infinity,
        direction: "alternate",
        easing: "cubic-bezier(0.37, 0, 0.63, 1)", // a sine
      });
      cancel = onMotion(({ gsap }) => {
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
        think();
      });
      window.addEventListener("pointermove", move, { passive: true });
    }

    return () => {
      cancel();
      breath?.cancel();
      stop();
      offRest();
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
    /* Reactions to what the visitor does. The panel being open ends this whole effect. */
    let waiting = 0;
    const react = (text: Line): boolean => {
      // A reaction waits for the page to rest.
      if (isScrolling()) {
        window.clearTimeout(waiting);
        waiting = window.setTimeout(() => react(text), 200);
        return true;
      }
      const now = performance.now();
      if (document.hidden || now - reactedAt.current < REACT_GAP) return false;
      if (document.activeElement?.matches("input, textarea, select, [contenteditable='true']")) return false;
      reactedAt.current = now;
      speak(text[langRef.current]);
      return true;
    };

    let card: Element | null = null;
    let hover = 0;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const next = (e.target as Element).closest?.(CARDS) ?? null;
      if (next === card) return;
      card = next;
      window.clearTimeout(hover);
      if (next) hover = window.setTimeout(() => react(reactions.card), HOVER_MS);
    };

    let idle = 0;
    const rest = () => {
      window.clearTimeout(idle);
      if (hinted.current === pathname) return;
      idle = window.setTimeout(() => {
        if (react(says.hint)) hinted.current = pathname;
      }, IDLE_MS);
    };

    let lastY = window.scrollY;
    let lastT = performance.now();
    let quick = 0;
    const offScroll = onScroll(({ y, vh }) => {
      const now = performance.now();
      const moved = Math.abs(y - lastY);
      // A jump (a link, a page change) is not scrolling.
      if (moved < vh * 2 && (moved / Math.max(16, now - lastT)) * 1000 > FAST) quick += 1;
      lastY = y;
      lastT = now;
      rest();
    });
    // Said once the page stops, so a phone's scroll does not sweep it away at once.
    const offEnd = onScrollEnd(() => {
      if (quick >= 3) react(reactions.fast);
      quick = 0;
    });

    let away = false;
    let back = 0;
    const visibility = () => {
      if (document.hidden) away = true;
      else if (away) {
        away = false;
        back = window.setTimeout(() => react(reactions.back), 600);
      }
    };

    const activity = ["pointermove", "pointerdown", "keydown"] as const;
    activity.forEach((type) => window.addEventListener(type, rest, { passive: true }));
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    rest();

    const off = onPageReady(() => {
      wait = window.setTimeout(() => {
        const first = says.page[langRef.current];
        speak(greeted.current ? first : `${greeting()[langRef.current]}! ${first}`);
        greeted.current = true;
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
      offScroll();
      offEnd();
      activity.forEach((type) => window.removeEventListener(type, rest));
      document.removeEventListener("pointerover", over);
      document.removeEventListener("visibilitychange", visibility);
      window.clearTimeout(hover);
      window.clearTimeout(idle);
      window.clearTimeout(back);
      window.clearTimeout(waiting);
      io?.disconnect();
      window.clearTimeout(wait);
      window.clearTimeout(hide);
      setLine("");
    };
  }, [pathname, present, open]);

  return line;
}
