import { useEffect, useState, type RefObject } from "react";
import { saysFor } from "@/data/assistant-says";
import { onMotion, prefersReducedMotion } from "@/lib/motion";
import { onPageReady } from "@/lib/page-events";
import { isScrolling, onScroll } from "@/lib/scroll";

/** From here up there is a header pill to walk under. */
const DESKTOP = "(min-width: 64rem)";
/** Walking pace, px per second. */
const PACE = 46;
/** A pointer this close stops him. */
const NEAR = 170;
const SAY_MS = 5200;
/** Shorter on a small screen, where the bubble sits over the page. */
const SAY_MS_SMALL = 3600;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Where he stands and what he does: strolls, stops, waves, turns his head to the
 * pointer, and speaks. Positions are measured when the layout changes, never
 * while moving, and the walk is one transform tween with CSS doing the legs.
 * Returns the line in his speech bubble ("" for none).
 */
export function useWalker(ref: RefObject<HTMLDivElement | null>, pathname: string, present: boolean, open: boolean) {
  const [line, setLine] = useState("");

  // Walking and looking.
  useEffect(() => {
    const el = ref.current;
    if (!el || !present) return;
    const still = prefersReducedMotion();
    const desk = window.matchMedia(DESKTOP);
    let min = 0;
    let max = 0;
    let x = 0;
    let y = 0;
    let near = false;
    let next = 0;
    let waveTimer = 0;
    let walk: { kill: () => void } | null = null;
    let look: ((dx: number, dy: number) => void) | null = null;
    let gsapApi: typeof import("gsap").gsap | null = null;

    const place = () => (el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`);

    const stop = () => {
      walk?.kill();
      walk = null;
      el.removeAttribute("data-walk");
    };

    // Sizes are read when the window changes, never while moving.
    let w = 0;
    let h = 0;
    let vw = 0;
    let header: DOMRect | null = null;
    const pill = document.querySelector<HTMLElement>("header .glass");
    /** The pill is a clip on a full-width layer: its edges are the inline insets the header writes. */
    const inset = (name: string) => parseFloat(pill?.style.getPropertyValue(name) ?? "") || 0;

    const lane = () => {
      if (desk.matches && header?.width) {
        const left = header.left + inset("--gl");
        const right = header.right - inset("--gr");
        const bottom = header.bottom - inset("--gb");
        // Once the pill narrows there is free room beside it: he walks there, on the
        // header's own bottom line, over no content. At the top of a page the header
        // is the whole width, and he walks along its underside.
        const beside = vw - right > w + 32;
        min = beside ? right + 8 : left + 8;
        max = beside ? vw - w - 8 : right - w - 8;
        el.style.top = `${Math.round(beside ? Math.max(0, bottom - h + 2) : bottom - 2)}px`;
        el.style.bottom = "auto";
        el.dataset.lane = beside ? "gutter" : "header";
        y = beside ? bottom - h / 2 : bottom + h / 3;
        x = x ? Math.min(max, Math.max(min, x)) : max;
      } else {
        min = 6;
        max = Math.max(min, vw - w - 6);
        el.style.top = "auto";
        el.style.bottom = "";
        el.dataset.lane = "floor";
        y = window.innerHeight - h * 0.66;
        x = x ? Math.min(max, Math.max(min, x)) : min;
      }
      place();
    };
    const measure = () => {
      w = el.offsetWidth;
      h = el.offsetHeight;
      vw = document.documentElement.clientWidth;
      header = pill?.getBoundingClientRect() ?? null;
      stop();
      lane();
      el.dataset.ready = "";
    };

    const wave = () => {
      window.clearTimeout(waveTimer);
      el.dataset.wave = "";
      waveTimer = window.setTimeout(() => el.removeAttribute("data-wave"), 1600);
    };
    const stroll = () => {
      if (!gsapApi) return;
      // Somewhere else on the lane, a good few steps away.
      const span = max - min;
      let to = rand(min, max);
      if (Math.abs(to - x) < span * 0.2) to = x > min + span / 2 ? x - span * 0.3 : x + span * 0.3;
      to = Math.min(max, Math.max(min, to));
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
        onComplete: stop,
      });
    };
    const think = () => {
      window.clearTimeout(next);
      next = window.setTimeout(
        () => {
          if (!walk && !near && !document.hidden && !isScrolling() && !el.closest("[data-open]")) {
            if (Math.random() < 0.72) stroll();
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
    const later = window.setTimeout(measure, 900); // the header settles after the intro
    window.addEventListener("resize", measure);
    // The pill narrows once the page scrolls: his lane follows it.
    const follow = new MutationObserver(() => {
      const before = el.dataset.lane;
      lane();
      if (el.dataset.lane !== before) stop();
    });
    if (pill) follow.observe(pill, { attributes: true, attributeFilter: ["style"] });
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
    });
    let cancel = () => {};
    if (!still) {
      blinkNext();
      cancel = onMotion(({ gsap }) => {
        gsapApi = gsap;
        const head = el.querySelector<SVGGElement>(".toon-head")!;
        const pupils = el.querySelector<SVGGElement>(".toon-pupils")!;
        gsap.set(head, { svgOrigin: "40 56" });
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
      stop();
      offScroll();
      window.clearTimeout(blink);
      window.clearTimeout(next);
      window.clearTimeout(later);
      window.clearTimeout(waveTimer);
      window.removeEventListener("resize", measure);
      follow.disconnect();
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
      hide = window.setTimeout(() => setLine(""), window.matchMedia(DESKTOP).matches ? SAY_MS : SAY_MS_SMALL);
    };
    const off = onPageReady(() => {
      wait = window.setTimeout(() => {
        speak(says.page);
        const found = (says.sections ?? []).flatMap(([sel, text]) => {
          const node = document.querySelector(sel);
          return node ? [[node, text] as const] : [];
        });
        if (!found.length) return;
        io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              speak(found.find(([n]) => n === e.target)![1]);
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
