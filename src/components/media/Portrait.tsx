"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";
import { inView, useMotion } from "@/lib/motion";
import { isCovered, onPageReady } from "@/lib/page-events";

type PortraitProps = {
  /** A static import, so Next knows the size and generates the blur placeholder. */
  src: StaticImageData;
  alt: string;
  sizes: string;
  /** Above the fold: load eagerly at high priority and reveal when the page is ready. */
  hero?: boolean;
  /** CSS object-position, to keep the face in frame. */
  position?: string;
  className?: string;
  /** Pixel columns in the reveal grid (rows follow the frame's aspect). */
  cols?: number;
};

const ROWS_PER_COL = 1.25;

/**
 * Photograph graded into the site's palette (monochrome, lifted blacks, a faint lime
 * tint in the highlights), revealed through a grid of square pixels that clear in a
 * random order: the same square pixel as the background field. On scroll the
 * picture drifts inside its frame (slow parallax), the frame itself never moves.
 * The tiles only appear when the reveal can be seen from the start: the hero while
 * the intro / route curtain covers the page, any other portrait while still below
 * the fold. A portrait already on screen when the motion runtime arrives stays as is.
 * Reduced motion: no tiles, no drift; the picture is simply there.
 */
export default function Portrait({
  src,
  alt,
  sizes,
  hero = false,
  position = "50% 30%",
  className = "",
  cols = 6,
}: PortraitProps) {
  const root = useRef<HTMLDivElement>(null);
  const rows = Math.round(cols * ROWS_PER_COL);

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tiles = el.querySelectorAll<HTMLElement>("[data-tile]");
        const grid = el.querySelector<HTMLElement>("[data-tiles]");
        const img = el.querySelector<HTMLElement>("[data-photo]");
        const onScreen = inView(el);
        let unsubscribe = () => {};

        if (hero ? isCovered() : !onScreen) {
          gsap.set(grid, { display: "grid" });
          const reveal = gsap.timeline({ paused: true });
          reveal
            .to(tiles, {
              opacity: 0,
              duration: 0.5,
              ease: "mh-out",
              stagger: { grid: [rows, cols], from: "random", amount: 0.9 },
            })
            .from(img, { scale: 1.18, duration: 1.8, ease: "mh-out" }, 0)
            .set(grid, { display: "none" });
          if (hero) unsubscribe = onPageReady(() => reveal.play());
          else ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => reveal.play() });
        }

        // Drift across the pass (8% of travel). Set up while on screen, it is anchored
        // at the picture's current place (0), so nothing jumps when the runtime arrives.
        let from = -4;
        let to = 4;
        if (onScreen) {
          const r = el.getBoundingClientRect();
          const vh = window.innerHeight;
          const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
          from = -4 * p;
          to = 4 * (1 - p);
        }
        gsap.fromTo(
          img,
          { yPercent: from },
          {
            yPercent: to,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        return () => unsubscribe();
      });
      return () => mm.revert();
    },
    [hero, rows, cols],
    root,
  );

  return (
    <div
      ref={root}
      className={`portrait relative overflow-hidden rounded-xl bg-surface-2 [contain:paint] ${className}`}
    >
      <div data-photo className="absolute inset-[-5%]">
        <Image
          src={src}
          alt={alt}
          sizes={sizes}
          quality={90}
          placeholder="blur"
          loading={hero ? "eager" : "lazy"}
          fetchPriority={hero ? "high" : "auto"}
          className="portrait__img size-full object-cover"
          style={{ objectPosition: position }}
        />
      </div>
      {/* Grade: lime tint in the highlights + a vignette into the page ground */}
      <div aria-hidden="true" className="portrait__grade pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        data-tiles
        className="pointer-events-none absolute inset-0 hidden"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
      >
        {Array.from({ length: cols * rows }, (_, i) => (
          <span key={i} data-tile className="-m-px bg-bg" />
        ))}
      </div>
    </div>
  );
}
