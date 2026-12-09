"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { onPageReady } from "@/lib/page-events";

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

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tiles = el.querySelectorAll<HTMLElement>("[data-tile]");
        const img = el.querySelector<HTMLElement>("[data-photo]");
        let unsubscribe = () => {};

        const reveal = gsap.timeline({ paused: true });
        reveal
          .to(tiles, {
            opacity: 0,
            duration: 0.5,
            ease: "mh-out",
            stagger: { grid: [rows, cols], from: "random", amount: 0.9 },
          })
          .from(img, { scale: 1.18, duration: 1.8, ease: "mh-out" }, 0)
          .set(tiles, { display: "none" });

        if (hero) {
          unsubscribe = onPageReady(() => reveal.play());
        } else {
          ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => reveal.play() });
        }

        gsap.fromTo(
          img,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        return () => unsubscribe();
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [hero, rows, cols] },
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
        className="portrait__tiles pointer-events-none absolute inset-0 grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
      >
        {Array.from({ length: cols * rows }, (_, i) => (
          <span key={i} data-tile className="-m-px bg-bg" />
        ))}
      </div>
    </div>
  );
}
