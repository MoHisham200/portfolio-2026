import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Img from "@/components/media/Img";
import { ArrowRight, External } from "@/components/icons/ui";
import TransitionLink from "@/components/transition/TransitionLink";
import { FINE_POINTER_QUERY, onMotion, prefersReducedMotion } from "@/lib/motion";
import type { CardData } from "@/lib/work-card";
import ProjectName from "./ProjectName";

/**
 * The list view of one chapter: dense rows, one per project, each opening its case
 * study, with the live site at the end. With a mouse, the hovered row's home page
 * follows the pointer in a small frame in the brand colour (gsap.quickTo); touch,
 * keyboard and reduced motion get the rows alone.
 */
export default function ProjectList({ cards }: { cards: CardData[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const peek = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<CardData | null>(null);
  const [open, setOpen] = useState(false);
  const follow = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  const enabled = useRef(false);

  useEffect(() => {
    enabled.current = window.matchMedia(FINE_POINTER_QUERY).matches && !prefersReducedMotion();
    if (!enabled.current) return;
    let kill = () => {};
    const cancel = onMotion(({ gsap }) => {
      const el = peek.current;
      if (!el) return;
      const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
      follow.current = { x, y };
      kill = () => {
        x.tween.kill();
        y.tween.kill();
      };
    });
    return () => {
      cancel();
      kill();
      follow.current = null;
    };
  }, []);

  const move = (e: PointerEvent) => {
    if (!enabled.current || e.pointerType !== "mouse") return;
    const box = wrap.current!.getBoundingClientRect();
    follow.current?.x(e.clientX - box.left + 24);
    follow.current?.y(e.clientY - box.top - 80);
  };

  return (
    <div ref={wrap} className="work-list" onPointerMove={move} onPointerLeave={() => setOpen(false)}>
      <ul>
        {cards.map((c) => (
          <li
            key={c.slug}
            className="work-row"
            style={{ "--brand": c.accent } as CSSProperties}
            onPointerEnter={(e) => {
              if (!enabled.current || e.pointerType !== "mouse") return;
              setShown(c);
              setOpen(true);
            }}
          >
            <TransitionLink href={`/work/${c.slug}`} data-cursor="view case" className="work-row__link group">
              <span aria-hidden="true" className="work-row__swatch" />
              <span className="work-row__name">
                <ProjectName name={c.name} nameAr={c.nameAr} arClassName="font-semibold" stacked />
              </span>
              <span className="work-row__meta">{c.industry}</span>
              <span className="work-row__meta work-row__market">{c.country}</span>
              <ArrowRight className="work-row__go size-4" />
            </TransitionLink>
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open ↗"
              aria-label={`Open ${c.host} in a new tab`}
              className="work-row__live"
            >
              <External className="size-4" />
            </a>
          </li>
        ))}
      </ul>

      <div ref={peek} aria-hidden="true" className="work-peek" data-on={open || undefined}>
        {shown && (
          <div className="work-peek__frame" style={{ "--brand": shown.accent } as CSSProperties}>
            <Img key={shown.slug} src={shown.thumbs.desktop} alt="" fill sizes="20rem" loading="eager" className="object-cover object-top" />
          </div>
        )}
      </div>
    </div>
  );
}
