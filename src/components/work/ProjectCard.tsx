import Img from "@/components/media/Img";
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
type Props = { card: CardData; priority?: boolean; feature?: boolean };

export default function ProjectCard({ card, priority = false, feature = false }: Props) {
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
      data-feature={feature || undefined}
      style={{ "--brand": card.accent, "--brand-2": card.second } as CSSProperties}
      onPointerEnter={enter}
      onPointerLeave={() => root.current?.removeAttribute("data-scrolling")}
    >
      <TransitionLink
        href={`/work/${card.slug}`}
        data-cursor="view case"
        className="block rounded-xl outline-offset-4 transition-transform duration-200 ease-out-soft active:scale-[0.99]"
      >
        <div data-tilt className="work-card__media">
          <div data-expand-source className="device-browser work-card__browser">
            <div className="device-browser__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="ml-2 truncate font-mono text-[10px] leading-none text-subtle">{card.host}</span>
            </div>
            <div ref={screen} className="device-browser__screen">
              <Img
                src={card.thumbs.desktop}
                alt=""
                fill
                sizes={feature ? "(min-width: 1024px) 50vw, 78vw" : "(min-width: 768px) 30vw, 78vw"}
                className="object-cover object-top"
                priority={priority}
                loading={priority ? "eager" : "lazy"}
              />
              {wantFull && (
                // Already an 800px WebP sized for this slot: used as is.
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

          <div className="device-phone work-card__phone">
            <div className="device-phone__screen">
              <Img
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
              <ProjectName name={card.name} nameAr={card.nameAr} arClassName="font-semibold" stacked />
            </h3>
            <p className="mt-1 text-sm text-muted">
              {card.industry}
              <span aria-hidden="true" className="mx-2 text-subtle">
                /
              </span>
              <abbr title={card.country} className="no-underline">
                {card.countryCode}
              </abbr>
            </p>
          </div>
          <span className="work-card__chip">
            <PlatformMark name={card.platformLabel} className="size-5" />
            <span className="md:sr-only">{card.platformLabel}</span>
          </span>
        </div>
      </TransitionLink>
    </article>
  );
}
