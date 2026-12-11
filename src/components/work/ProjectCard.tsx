"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import TransitionLink from "@/components/transition/TransitionLink";
import { FINE_POINTER_QUERY, prefersReducedMotion } from "@/lib/motion";
import type { CardData } from "@/lib/work-card";
import PlatformMark from "./PlatformMark";
import ProjectName from "./ProjectName";

/** Pixels per second the full-page screenshot scrolls at on hover. */
const SCROLL_SPEED = 180;

/**
 * A project in its own colour: the desktop page in a browser frame with the phone
 * over its edge, on a ground tinted with the brand. Hover (mouse, motion allowed):
 * the brand colour washes up and the full page scrolls slowly inside the browser.
 * Touch shows everything; nothing hides behind hover. The full-page image is only
 * fetched on first hover. The browser frame travels into the project page.
 */
export default function ProjectCard({ card, priority = false }: { card: CardData; priority?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [wantFull, setWantFull] = useState(false);

  const startScroll = (img: HTMLImageElement) => {
    const el = root.current;
    const s = screen.current;
    if (!el || !s || !el.matches(":hover")) return;
    const distance = Math.max(0, img.getBoundingClientRect().height - s.getBoundingClientRect().height);
    if (distance < 8) return;
    el.style.setProperty("--scroll-y", `${-distance}px`);
    el.style.setProperty("--scroll-dur", `${Math.min(18, Math.max(4, distance / SCROLL_SPEED))}s`);
    el.setAttribute("data-scrolling", "");
  };

  const enter = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !window.matchMedia(FINE_POINTER_QUERY).matches || prefersReducedMotion()) return;
    if (!wantFull) setWantFull(true);
    else {
      const img = root.current?.querySelector<HTMLImageElement>(".work-card__scroll");
      if (img?.complete) startScroll(img);
    }
  };

  return (
    <article
      ref={root}
      className="work-card group"
      style={{ "--brand": card.accent, "--brand-2": card.second } as CSSProperties}
      onPointerEnter={enter}
      onPointerLeave={() => root.current?.removeAttribute("data-scrolling")}
    >
      <TransitionLink
        href={`/work/${card.slug}`}
        data-cursor="view case"
        className="block rounded-xl outline-offset-4 transition-transform duration-200 ease-out-soft active:scale-[0.99]"
      >
        <div data-tilt className="work-card__media aspect-[4/3] md:aspect-[16/11]">
          <div data-shared className="device-browser z-[1]" style={{ left: "6%", top: "10%", width: "78%" }}>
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
                sizes="(min-width: 768px) 36vw, 78vw"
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

          <div className="device-phone z-[2]" style={{ right: "5%", top: "24%", width: "21%" }}>
            <div className="device-phone__screen">
              <Image
                src={card.thumbs.mobile}
                alt=""
                fill
                sizes="(min-width: 768px) 10vw, 22vw"
                className="object-cover object-top"
                priority={priority}
                loading={priority ? "eager" : "lazy"}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display text-xl leading-tight font-bold tracking-[-0.01em]">
              <ProjectName name={card.name} nameAr={card.nameAr} arClassName="font-semibold" />
            </h3>
            <p className="mt-1 text-sm text-muted">
              {card.industry}
              <span aria-hidden="true" className="mx-2 text-subtle">
                /
              </span>
              <abbr title={card.country} className="no-underline">
                {card.countryCode}
              </abbr>
              {card.year && <span className="ml-3 font-mono text-xs text-subtle">{card.year}</span>}
            </p>
          </div>
          <PlatformMark name={card.platformLabel} label={card.platformLabel} className="mt-1 size-5" />
        </div>
      </TransitionLink>
    </article>
  );
}
