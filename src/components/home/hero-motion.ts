import { useLayoutEffect, type RefObject } from "react";
// Imported eagerly on purpose: the pinned hero has to exist before the first scroll.
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { onPageReady } from "@/lib/page-events";
import { isScrolling } from "@/lib/scroll";

const DESKTOP = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const SMALL = "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)";
const MOTION = "(prefers-reduced-motion: no-preference)";

/**
 * Three pieces of motion for the Home hero (markup: Hero.tsx).
 * Intro: once the page is uncovered, layers rise, the name comes out of its mask.
 * Desktop: one pinned, scrubbed timeline takes the box apart and puts it back.
 * Small screens: the same idea flat, scrubbed, not pinned.
 * Reduced motion: none of it; the composed markup stands.
 */
export function useHeroMotion(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const hero = root.current;
    if (!hero) return;
    let alive = true;
    const mm = gsap.matchMedia(hero);
    const q = gsap.utils.selector(hero);

    mm.add(MOTION, () => {
      const intro = gsap
        .timeline({ paused: true, defaults: { ease: "power3.out", duration: 0.6 } })
        // 0.01, not 0: the portrait counts as painted from the first frame (it is the LCP).
        .fromTo(q('[data-in="layer"]'), { y: 30, opacity: 0.01 }, { y: 0, opacity: 1, stagger: 0.08 }, 0)
        .fromTo(q('[data-in="name"]'), { yPercent: 100, y: 0 }, { yPercent: 0, stagger: 0.08 }, 0.2)
        .fromTo(q('[data-in="fade"]'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.5 }, 0.34);
      // The from-states are on the elements now: the stylesheet's hiding can go.
      hero.dataset.played = "";
      const off = onPageReady(() => intro.play());
      return off;
    });

    mm.add(DESKTOP, () => {
      const pin = q(".hero__pin")[0];
      const box = q(".hero__box")[0];
      const layer = (name: string) => q(`.hero__layer--${name}`)[0];
      const layers = [layer("margin"), layer("padding"), layer("content")];
      const pins = q(".hero__pin-item");
      const leads = q(".hero__lead line");
      hero.dataset.pinned = "";

      gsap.set(pins, { autoAlpha: 0, y: 8 });
      gsap.set(leads, { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: hero,
          pin,
          start: "top top",
          end: "+=150%",
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1, // it adds height above everything else on the page
          onToggle: (self) => {
            hero.toggleAttribute("data-pin-active", self.isActive);
          },
        },
      });
      // Come apart.
      tl.to(box, { rotationY: -24, rotationX: 6, duration: 0.4 }, 0)
        .to(layers[0], { z: -160, duration: 0.4 }, 0)
        .to(layers[1], { z: -60, duration: 0.4 }, 0)
        .to(layers[2], { z: 90, duration: 0.4 }, 0)
        .to(q(".hero__copy"), { y: -40, opacity: 0.25, duration: 0.4 }, 0.1)
        .to(pins, { autoAlpha: 1, y: 0, duration: 0.05, stagger: 0.05 }, 0.2)
        .to(leads, { strokeDashoffset: 0, duration: 0.05, stagger: 0.05 }, 0.2)
        // Hold, never quite still.
        .to(box, { rotationY: -20, duration: 0.3, ease: "none" }, 0.4)
        .to(pins, { autoAlpha: 0, duration: 0.12, ease: "power1.inOut" }, 0.7)
        // Close up again.
        .to(box, { rotationY: 0, rotationX: 0, scale: 0.72, y: () => window.innerHeight * 0.08, duration: 0.3 }, 0.7)
        .to(layers, { z: 0, duration: 0.3 }, 0.7)
        .to(q(".hero__tag"), { opacity: 0, duration: 0.2 }, 0.7)
        .to(q(".hero__frame"), { opacity: 0.33, duration: 0.3 }, 0.7);

      // A small tilt with the pointer, on a wrapper the timeline never touches.
      let tiltOff = () => {};
      if (window.matchMedia("(pointer: fine)").matches) {
        const tilt = q(".hero__tilt")[0];
        const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.6, ease: "power3" });
        const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.6, ease: "power3" });
        const move = (e: PointerEvent) => {
          if (isScrolling()) return;
          ry((e.clientX / window.innerWidth - 0.5) * 6);
          rx((0.5 - e.clientY / window.innerHeight) * 6);
        };
        hero.addEventListener("pointermove", move, { passive: true });
        tiltOff = () => hero.removeEventListener("pointermove", move);
      }
      return () => {
        tiltOff();
        delete hero.dataset.pinned;
        hero.removeAttribute("data-pin-active");
      };
    });

    mm.add(SMALL, () => {
      const layer = (name: string) => q(`.hero__layer--${name}`)[0];
      const layers = [layer("margin"), layer("padding"), layer("content")];
      const pins = q(".hero__pin-item");
      gsap.set(pins, { autoAlpha: 0, y: 8 });
      gsap
        .timeline({
          defaults: { ease: "power1.inOut" },
          scrollTrigger: {
            trigger: q(".hero__stack")[0],
            start: "top 35%",
            end: "bottom 45%",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
        .to(layers[0], { y: -28, scale: 1.04, duration: 0.4 }, 0)
        .to(layers[1], { y: -12, scale: 1.02, duration: 0.4 }, 0)
        .to(layers[2], { y: 20, scale: 0.97, duration: 0.4 }, 0)
        .to(pins, { autoAlpha: 1, y: 0, duration: 0.15, stagger: 0.08 }, 0.2)
        .to(layers, { y: 0, scale: 1, duration: 0.3 }, 0.7);
    });

    // Positions depend on the portrait and the faces: measure once more when both are in.
    const img = hero.querySelector("img");
    void Promise.all([img?.decode().catch(() => {}), document.fonts?.ready]).then(() => {
      if (alive) ScrollTrigger.refresh();
    });

    return () => {
      alive = false;
      // Reverts every tween, trigger and pin spacer made above.
      mm.revert();
    };
  }, [root]);
}
