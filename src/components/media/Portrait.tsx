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
  /** Shown on hover / keyboard focus; always shown on touch. */
  caption: string;
  /** Above the fold: load eagerly at high priority and reveal when the page is ready. */
  hero?: boolean;
  /** CSS object-position, to keep the face in frame. */
  position?: string;
  className?: string;
};

/**
 * A photograph in full colour. It arrives the way pages do here: a sheet lifting
 * into place. Hover: a 3% zoom and the caption rises. The reveal only plays when
 * it can be seen from its start (the hero while the page is covered, others while
 * still below the fold). Reduced motion: the picture is simply there.
 */
export default function Portrait({ src, alt, sizes, caption, hero = false, position = "50% 30%", className = "" }: PortraitProps) {
  const root = useRef<HTMLElement>(null);

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const el = root.current;
      if (!el || !(hero ? isCovered() : !inView(el))) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const sheet = el.querySelector("[data-sheet]");
        const reveal = gsap
          .timeline({ paused: true })
          .from(sheet, { clipPath: "inset(100% 0% 0% 0% round 2rem)", duration: 1, ease: "mh-in-out" })
          .from(sheet?.firstElementChild ?? null, { yPercent: 10, duration: 1.2, ease: "mh-out" }, 0.1)
          .set(sheet, { clearProps: "clipPath" });
        let off = () => {};
        if (hero) off = onPageReady(() => reveal.play());
        else ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => reveal.play() });
        return () => off();
      });
      return () => mm.revert();
    },
    [hero],
    root,
  );

  return (
    <figure ref={root} tabIndex={0} className={`zoom relative rounded-xl [contain:paint] ${className}`}>
      <div data-sheet className="absolute inset-0 overflow-hidden rounded-xl bg-surface-2">
        <div className="absolute inset-0">
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            quality={90}
            placeholder="blur"
            loading={hero ? "eager" : "lazy"}
            fetchPriority={hero ? "high" : "auto"}
            className="object-cover"
            style={{ objectPosition: position }}
          />
        </div>
      </div>
      <figcaption className="zoom__caption absolute inset-x-3 bottom-3 w-fit max-w-[calc(100%-1.5rem)] rounded-md bg-bg/85 px-3 py-2 text-sm">
        {caption}
      </figcaption>
    </figure>
  );
}
