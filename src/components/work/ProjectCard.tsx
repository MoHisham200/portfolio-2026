"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import TransitionLink from "@/components/transition/TransitionLink";
import { FINE_POINTER_QUERY, prefersReducedMotion } from "@/lib/motion";
import type { CardData } from "@/lib/work-card";
import ProjectName from "./ProjectName";

export type CardSize = "lg" | "md" | "sm";

type Props = {
  card: CardData;
  size?: CardSize;
  /** Above the fold: load eagerly. Everything else is lazy. */
  priority?: boolean;
  className?: string;
  /** Heading level for the name (h3 in lists, h2 when the list has no h2). */
  headingLevel?: 2 | 3;
};

/* Frame placement per card shape, as % of the media box (see work.css). */
const LAYOUT: Record<CardSize, { aspect: string; browser: CSSProperties; phone: CSSProperties; sizes: [string, string] }> = {
  lg: {
    aspect: "aspect-[16/10]",
    browser: { left: "6%", top: "10%", width: "74%" },
    phone: { right: "6%", top: "22%", width: "17%" },
    sizes: ["(min-width: 768px) 42vw, 80vw", "(min-width: 768px) 10vw, 22vw"],
  },
  md: {
    aspect: "aspect-[16/10] md:aspect-[8/7]",
    browser: { left: "7%", top: "12%", width: "80%" },
    phone: { right: "6%", top: "30%", width: "26%" },
    sizes: ["(min-width: 768px) 34vw, 80vw", "(min-width: 768px) 11vw, 22vw"],
  },
  sm: {
    aspect: "aspect-[16/10] md:aspect-[4/3]",
    browser: { left: "6%", top: "10%", width: "82%" },
    phone: { right: "5%", top: "26%", width: "24%" },
    sizes: ["(min-width: 768px) 28vw, 80vw", "(min-width: 768px) 8vw, 22vw"],
  },
};

/** Pixels per second the full-page screenshot scrolls at on hover. */
const SCROLL_SPEED = 260;

/**
 * A project in its own colours: desktop screenshot in a browser frame with the
 * phone overlapping it, on a wash of the brand's colours.
 * Hover (mouse only, motion allowed): the frames shift apart with the pointer
 * (parallax, no tilt), the full page scrolls slowly inside the browser, and a
 * "View" label follows the pointer. Touch: everything is visible, nothing hides
 * behind hover. The full-page image is only fetched on the first hover.
 */
export default function ProjectCard({ card, size = "sm", priority = false, className = "", headingLevel = 3 }: Props) {
  const root = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [wantFull, setWantFull] = useState(false);
  const L = LAYOUT[size];
  const Heading = headingLevel === 2 ? "h2" : "h3";

  const interactive = () => window.matchMedia(FINE_POINTER_QUERY).matches && !prefersReducedMotion();

  const startScroll = (img: HTMLImageElement) => {
    const el = root.current;
    const s = screen.current;
    if (!el || !s || !el.matches(":hover")) return;
    const distance = Math.max(0, img.getBoundingClientRect().height - s.getBoundingClientRect().height);
    if (distance < 8) return;
    el.style.setProperty("--scroll-y", `${-distance}px`);
    el.style.setProperty("--scroll-dur", `${Math.min(14, Math.max(3, distance / SCROLL_SPEED))}s`);
    el.setAttribute("data-scrolling", "");
  };

  const enter = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !interactive()) return;
    if (!wantFull) setWantFull(true);
    else {
      const img = root.current?.querySelector<HTMLImageElement>(".work-card__scroll");
      if (img?.complete) startScroll(img);
    }
  };

  const move = (e: PointerEvent<HTMLElement>) => {
    const el = root.current;
    if (!el || e.pointerType !== "mouse" || !interactive()) return;
    const media = el.querySelector<HTMLElement>(".work-card__media");
    if (!media) return;
    const r = media.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--px", (x * 2 - 1).toFixed(3));
    el.style.setProperty("--py", (y * 2 - 1).toFixed(3));
    el.style.setProperty("--vx", `${e.clientX - r.left}px`);
    el.style.setProperty("--vy", `${e.clientY - r.top}px`);
    el.toggleAttribute("data-pointer", x >= 0 && x <= 1 && y >= 0 && y <= 1);
  };

  const leave = () => {
    const el = root.current;
    if (!el) return;
    el.removeAttribute("data-scrolling");
    el.removeAttribute("data-pointer");
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
  };

  return (
    <article
      ref={root}
      className={`work-card group ${className}`}
      style={{ "--brand": card.accent, "--brand-2": card.second } as CSSProperties}
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <TransitionLink
        href={`/work/${card.slug}`}
        className="block rounded-xl outline-offset-4 transition-transform duration-200 ease-out-soft active:scale-[0.99]"
      >
        <div className={`work-card__media ${L.aspect}`}>
          <div
            className="device-browser z-[1]"
            style={{ ...L.browser, "--depth-x": "-10px", "--depth-y": "-8px" } as CSSProperties}
            data-depth
          >
            <div className="device-browser__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="ml-2 truncate font-mono text-[10px] leading-none text-subtle">{card.host}</span>
            </div>
            <div ref={screen} className="device-browser__screen">
              <Image
                src={card.thumbs.desktop}
                alt=""
                fill
                sizes={L.sizes[0]}
                className="object-cover object-top"
                priority={priority}
                loading={priority ? "eager" : "lazy"}
              />
              {wantFull && (
                // Already an 800px WebP; Next optimisation would only re-encode it.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={card.thumbs.desktopFull}
                  alt=""
                  decoding="async"
                  className="work-card__scroll"
                  onLoad={(e) => startScroll(e.currentTarget)}
                />
              )}
            </div>
          </div>

          <div
            className="device-phone z-[2]"
            style={{ ...L.phone, "--depth-x": "14px", "--depth-y": "10px" } as CSSProperties}
            data-depth
          >
            <div className="device-phone__screen">
              <Image
                src={card.thumbs.mobile}
                alt=""
                fill
                sizes={L.sizes[1]}
                className="object-cover object-top"
                priority={priority}
                loading={priority ? "eager" : "lazy"}
              />
            </div>
          </div>

          <span
            aria-hidden="true"
            className="work-card__view inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink shadow-md"
          >
            View
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 12 12 4M6 4h6v6" strokeLinecap="square" />
            </svg>
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <Heading className="font-display text-xl leading-tight font-bold tracking-[-0.01em]">
              <ProjectName name={card.name} nameAr={card.nameAr} arClassName="font-semibold" />
            </Heading>
            <p className="mt-1.5 text-sm text-muted">
              {card.industry}
              <span aria-hidden="true" className="mx-2 text-subtle">
                /
              </span>
              <abbr title={card.country} className="no-underline">
                {card.countryCode}
              </abbr>
            </p>
          </div>
          <span className="inline-flex min-h-7 shrink-0 items-center gap-2 rounded-full px-3 font-mono text-xs text-muted shadow-[inset_0_0_0_1px_var(--line-strong)]">
            <span aria-hidden="true" className="size-1.5 rounded-[1px]" style={{ background: "var(--brand-lit)" }} />
            {card.platformLabel}
          </span>
        </div>
      </TransitionLink>
    </article>
  );
}
