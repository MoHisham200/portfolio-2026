import type { RefObject } from "react";
import { FINE_POINTER_QUERY, useMotion, type Motion } from "@/lib/motion";
import { isCovered, onPageReady } from "@/lib/page-events";
import { scrollToTarget } from "@/lib/lenis";
import { onFrame } from "@/lib/ticker";

/** Same query as the CSS that gives the hero its height (styles/hero.css). */
const HELD = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
/** Depth the camera travels, px, and the share of the scroll it takes. */
const TRAVEL = 3400;
const FLIGHT = 0.74;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * How visible a screenshot is at a depth: faint far away, gone once it passes the eye.
 * Returned in steps, never a continuous value: opacity is only written when the step
 * changes (and CSS eases between steps), not once per frame on every card.
 */
const STEPS = 6;
const seen = (z: number) => {
  const v = z < 100 ? clamp(0.3 + ((z + 2500) / 2600) * 0.55, 0.3, 0.85) : 0.85 * clamp(1 - (z - 100) / 500, 0, 1);
  return Math.round(v * STEPS) / STEPS;
};

export function useHeroMotion(root: RefObject<HTMLElement | null>) {
  useMotion(
    (motion) => {
      const el = root.current;
      if (!el) return;
      const mm = motion.gsap.matchMedia();
      mm.add(HELD, () => held(motion, el));
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        // Phone: no hold. The screenshots just drift up a little slower than the page.
        motion.gsap.to(el.querySelector(".hero__field"), {
          y: 64,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.8 },
        });
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => enter(motion, el));
      return () => mm.revert();
    },
    [],
    root,
  );
}

/** Entrance, only while the preloader or a page transition still covers the page. Under 1.2s. */
function enter({ gsap, SplitText }: Motion, el: HTMLElement) {
  if (!isCovered()) return;
  const split = SplitText.create(el.querySelectorAll(".hero__word"), { type: "chars" });
  const tl = gsap
    .timeline({ paused: true, onComplete: () => split.revert() })
    .from(split.chars, { yPercent: 40, autoAlpha: 0, duration: 0.6, stagger: 0.022 }, 0)
    .from(el.querySelector(".hero__me-in"), { y: 48, autoAlpha: 0, duration: 0.85 }, 0.1)
    .from(el.querySelectorAll(".hero__copy > *"), { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, 0.3);
  const off = onPageReady(() => tl.play());
  return () => {
    off();
    split.revert();
  };
}

/**
 * Desktop: the hero's stage is sticky for 180vh (height from CSS) and the scroll
 * scrubs one timeline, transform and opacity only: the name halves slide apart, the
 * portrait stays anchored at the bottom and sinks a little while it grows (the
 * camera moving past him), the screenshots rush toward the camera, a lime line types
 * in at 60%, the last screenshot fills the screen and then settles exactly where
 * Selected Work's first card will be.
 */
function held({ gsap }: Motion, el: HTMLElement) {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const stage = q(".hero__stage");
  const me = q(".hero__me");
  const feature = el.querySelector<HTMLElement>(".hero__feature");
  const typed = q(".hero__typed");
  const typedText = q(".hero__typed-text");
  const tilt = q(".hero__tilt");
  const cards = [...el.querySelectorAll<HTMLElement>(".hero__card")].map((node) => ({
    node,
    x: Number(node.dataset.x),
    y: Number(node.dataset.y),
    z: Number(node.dataset.z),
    step: -1,
  }));
  const rail = el.nextElementSibling as HTMLElement | null;
  const card = rail?.querySelector<HTMLElement>(".rail__browser") ?? null;

  // Selected Work starts one screen early, underneath, so the hand-over is in place.
  el.setAttribute("data-handoff", "");

  /* The featured shot is laid out large enough to cover the screen, then scaled DOWN
     into the card, so it is sharp at both ends. */
  const land = { x: 0, y: 0, scale: 0.4 };
  const measure = () => {
    if (!feature || !card) return;
    const track = card.closest<HTMLElement>(".rail__track")!;
    const hold = card.closest<HTMLElement>(".rail__stage")!;
    const c = card.getBoundingClientRect();
    const t = track.getBoundingClientRect();
    const h = hold.getBoundingClientRect();
    const w = card.offsetWidth;
    const height = card.offsetHeight;
    const k = Math.max(stage.offsetWidth / w, stage.offsetHeight / height);
    const bar = card.querySelector<HTMLElement>(".device-browser__bar")!.offsetHeight;
    feature.style.width = `${w * k}px`;
    feature.style.height = `${height * k}px`;
    feature.style.marginLeft = `${(-w * k) / 2}px`;
    feature.style.marginTop = `${(-height * k) / 2}px`;
    feature.style.setProperty("--k", String(k));
    feature.style.setProperty("--bar", `${bar * k}px`);
    // Measured inside the track and the held stage, so scroll position does not matter.
    land.x = c.left - t.left + w / 2 - stage.offsetWidth / 2;
    land.y = c.top - h.top + height / 2 - stage.offsetHeight / 2;
    land.scale = 1 / k;
  };
  measure();

  /* The lime line: written one letter at a time when the scroll passes 60%, and
     taken back out if it returns. A proxy tween, so it can run backwards. */
  const line = typedText.dataset.text ?? "";
  const type = { n: 0 };
  let shown = -1;
  const write = () => {
    const n = Math.round(type.n);
    if (n !== shown) typedText.textContent = line.slice(0, (shown = n));
  };
  const typing = gsap.to(type, { n: line.length, duration: 1.1, ease: "none", paused: true, onUpdate: write });
  let typedOn = false;

  const state = { progress: 0, show: isCovered() ? 0 : 1, px: 0, py: 0, tx: 0, ty: 0 };

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.8,
      invalidateOnRefresh: true,
      onRefreshInit: measure,
      onToggle: (self) => stage.toggleAttribute("data-live", self.isActive),
      onUpdate: (self) => {
        state.progress = self.progress;
        if (card) card.style.opacity = self.progress < 0.999 ? "0" : "";
        const on = self.progress >= 0.6;
        if (on !== typedOn) {
          typedOn = on;
          typing.timeScale(on ? 1 : 2.5);
          if (on) typing.play();
          else typing.reverse();
        }
      },
      onRefresh: (self) => {
        state.progress = self.progress;
        // A reload or resize in the middle of the scroll: the line is simply there, or not.
        typedOn = self.progress >= 0.6;
        type.n = typedOn ? line.length : 0;
        write();
        if (card) card.style.opacity = self.progress < 0.999 ? "0" : "";
        stage.toggleAttribute("data-live", self.isActive);
      },
    },
  });

  tl.to(q("[data-word='first']"), { x: () => -window.innerWidth * 0.55, y: -28, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0.04)
    .to(q("[data-word='last']"), { x: () => window.innerWidth * 0.55, y: -28, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0.04)
    .to(el.querySelectorAll(".hero__copy"), { y: 32, autoAlpha: 0, duration: 0.14, ease: "power1.in" }, 0.02)
    // Anchored at the bottom centre; the camera moves past him: a slow sink and a small grow.
    .to(me, { y: () => window.innerHeight * 0.1, scale: 1.06, duration: 0.74, ease: "none" }, 0)
    .to(typed, { autoAlpha: 0, duration: 0.06, ease: "power1.in" }, 0.74);

  if (feature) {
    tl.fromTo(
      feature,
      { x: () => window.innerWidth * 0.16, y: () => -window.innerHeight * 0.06, scale: 0.16 },
      { x: 0, y: 0, scale: 1, duration: 0.42, ease: "power2.in" },
      0.32,
    )
      .fromTo(feature, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.32).to(feature, { x: () => land.x, y: () => land.y, scale: () => land.scale, duration: 0.19, ease: "power2.inOut", immediateRender: false }, 0.8);
  }

  tl.to(me, { autoAlpha: 0, duration: 0.08 }, 0.77)
    .to([q(".hero__ground"), q(".hero__field")], { autoAlpha: 0, duration: 0.14 }, 0.8)
    // Selected Work is exactly underneath now: the whole stage steps aside.
    .set(stage, { autoAlpha: 0 }, 1);

  /* The rail sits under the hero until the hand-over: keyboard focus must not land
     there unseen, so jump to the end of the hero first. */
  const onRailFocus = () => {
    const end = tl.scrollTrigger?.end;
    if (end !== undefined && state.progress < 0.999) scrollToTarget(end, true);
  };
  rail?.addEventListener("focusin", onRailFocus);

  /* The screenshots: drift on their own, lean with the pointer, and fly past. */
  const paint = (now: number) => {
    if (state.progress > 0.9) return;
    const time = now / 1000;
    const flown = Math.pow(clamp(state.progress / FLIGHT, 0, 1), 1.15) * TRAVEL;
    cards.forEach((c, i) => {
      const z = c.z + flown + Math.sin(time * 0.35 + i * 1.7) * 45;
      const y = c.y + Math.sin(time * 0.28 + i * 2.3) * 0.7;
      c.node.style.transform = `translate(-50%, -50%) translate3d(${c.x}vw, ${y.toFixed(2)}svh, ${z.toFixed(1)}px)`;
      const step = Math.round(seen(z) * state.show * STEPS);
      if (step !== c.step) {
        c.step = step;
        c.node.style.opacity = String(step / STEPS);
        c.node.style.visibility = step === 0 ? "hidden" : "";
      }
    });
    state.px += (state.tx - state.px) * 0.06;
    state.py += (state.ty - state.py) * 0.06;
    tilt.style.transform = `rotateY(${(state.px * 5).toFixed(3)}deg) rotateX(${(-state.py * 3.5).toFixed(3)}deg)`;
  };
  // On the shared loop, and only while the hero is on screen.
  const stopPaint = onFrame(paint, el);
  const off = state.show ? () => {} : onPageReady(() => void gsap.to(state, { show: 1, duration: 1, delay: 0.1 }));

  const onMove = (e: PointerEvent) => {
    state.tx = (e.clientX / window.innerWidth) * 2 - 1;
    state.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (window.matchMedia(FINE_POINTER_QUERY).matches) window.addEventListener("pointermove", onMove, { passive: true });

  return () => {
    off();
    stopPaint();
    window.removeEventListener("pointermove", onMove);
    typing.kill();
    typedText.textContent = "";
    el.removeAttribute("data-handoff");
    stage.removeAttribute("data-live");
    if (card) card.style.opacity = "";
    rail?.removeEventListener("focusin", onRailFocus);
    feature?.removeAttribute("style");
    tilt.style.transform = "";
    cards.forEach((c) => {
      c.node.style.transform = "";
      c.node.style.opacity = "";
      c.node.style.visibility = "";
    });
  };
}
