import { useEffect, useState, type RefObject } from "react";
import { saysFor } from "@/data/assistant-says";
import { onMotion, prefersReducedMotion } from "@/lib/motion";
import { onPageReady } from "@/lib/page-events";

/** From here up there is a header pill to walk under. */
const DESKTOP = "(min-width: 64rem)";
/** Walking pace, px per second. */
const PACE = 46;
/** A pointer this close stops him. */
const NEAR = 170;
const SAY_MS = 5200;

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

    const measure = () => {
      const w = el.offsetWidth;
      const pill = desk.matches ? document.querySelector<HTMLElement>("header .glass") : null;
      const box = pill?.getBoundingClientRect();
      if (box && box.width) {
        min = box.left + 8;
        max = box.right - w - 8;
        el.style.top = `${Math.round(box.bottom - 2)}px`;
        el.style.bottom = "auto";
        el.dataset.lane = "header";
        y = box.bottom + el.offsetHeight / 3;
        x = x ? Math.min(max, Math.max(min, x)) : max;
      } else {
        min = 6;
        max = Math.max(min, document.documentElement.clientWidth - w - 6);
        el.style.top = "auto";
        el.style.bottom = "";
        el.dataset.lane = "floor";
        y = window.innerHeight - el.offsetHeight * 0.66;
        x = x ? Math.min(max, Math.max(min, x)) : min;
      }
      place();
      el.dataset.ready = "";
    };

    const stop = () => {
      walk?.kill();
      walk = null;
      el.removeAttribute("data-walk");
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
          if (!walk && !near && !document.hidden && !el.closest("[data-open]")) {
            if (Math.random() < 0.72) stroll();
            else wave();
          }
          think();
        },
        rand(4500, 9000),
      );
    };

    const move = (e: PointerEvent) => {
      const cx = x + el.offsetWidth / 2;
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
    const ro = new ResizeObserver(measure);
    const pillEl = document.querySelector("header .glass");
    if (pillEl) ro.observe(pillEl);
    let cancel = () => {};
    if (!still) {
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
      window.clearTimeout(next);
      window.clearTimeout(later);
      window.clearTimeout(waveTimer);
      window.removeEventListener("resize", measure);
      ro.disconnect();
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
      hide = window.setTimeout(() => setLine(""), SAY_MS);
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
