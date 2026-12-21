import Img from "@/components/media/Img";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent, type UIEvent } from "react";
import Button from "@/components/ui/Button";
import TransitionLink from "@/components/transition/TransitionLink";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import ProjectName from "@/components/work/ProjectName";
import { useMotion } from "@/lib/motion";
import { scrollToTarget } from "@/lib/lenis";
import { setRailOn } from "@/lib/scroll";
import { useNear } from "@/lib/use-near";
import { onPageReady } from "@/lib/page-events";

export type RailProject = {
  slug: string;
  name: string;
  nameAr?: string;
  industry: string;
  platform: string;
  host: string;
  ground: string;
  glow: string;
  desktop: string;
  mobile: string;
};

const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * Selected work. Desktop: the section holds the screen and the cards travel
 * sideways with the scroll; the rail can also be dragged. Phone and reduced
 * motion: a native swipe row with a position count. The section's height comes
 * from CSS (styles/home.css), so nothing shifts when the script arrives.
 */
export default function WorkRail({ projects, total }: { projects: RailProject[]; total: number }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(null);
  const count = useRef<HTMLSpanElement>(null);
  const nearby = useNear(root);
  // Desktop: the pictures mount in idle time once the page is ready, long before the sheet
  // arrives, and are decoded there, so nothing decodes while the rail is sliding.
  const [early, setEarly] = useState(false);
  const near = nearby || early;
  useEffect(() => {
    if (!window.matchMedia(PINNED).matches) return;
    let idle = 0;
    let wait = 0;
    const off = onPageReady(() => {
      wait = window.setTimeout(() => {
        const run = () => setEarly(true);
        idle = window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 2000 }) : window.setTimeout(run, 200);
      }, 1500);
    });
    return () => {
      off();
      window.clearTimeout(wait);
      if (idle) (window.cancelIdleCallback ?? window.clearTimeout)(idle);
    };
  }, []);
  useEffect(() => {
    if (!near) return;
    // Decode every rail picture ahead of time (a failure only means it decodes later).
    root.current?.querySelectorAll<HTMLImageElement>(".rail__media img").forEach((img) => void img.decode().catch(() => {}));
  }, [near]);

  const distance = () => {
    const list = track.current;
    return list ? Math.max(0, list.scrollWidth - document.documentElement.clientWidth) : 0;
  };
  const pinned = () => window.matchMedia(PINNED).matches;

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(PINNED, () => {
        gsap
          .timeline({
            scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
          })
          .to(track.current, { x: () => -distance(), ease: "none", force3D: true }, 0)
          .fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
        // While the rail is on screen the page behind it (backgrounds, strings) stops drawing during the scroll.
        ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: (self) => setRailOn(self.isActive) });
      });
      return () => {
        setRailOn(false);
        mm.revert();
      };
    },
    [],
    root,
  );

  // A card reached with the keyboard may be off to the side: scroll to its place.
  const onFocus = (e: FocusEvent) => {
    const el = root.current;
    const card = (e.target as HTMLElement).closest<HTMLElement>("li");
    if (!el || !card || !pinned() || !(e.target as HTMLElement).matches(":focus-visible")) return;
    const travel = distance();
    if (!travel) return;
    const centre = card.offsetLeft - (document.documentElement.clientWidth - card.offsetWidth) / 2;
    const progress = Math.min(1, Math.max(0, centre / travel));
    const top = el.getBoundingClientRect().top + window.scrollY;
    // At once, not a glide: a glide still running when Tab leaves the rail would
    // drag the page back and strand the next control off screen.
    scrollToTarget(top + progress * (el.offsetHeight - window.innerHeight), true);
  };

  // Dragging the pinned rail is dragging the page's scroll.
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !pinned()) return;
    drag.current = { x: e.clientX, scroll: window.scrollY, moved: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    scrollToTarget(d.scroll - dx * 1.2 * 0.75, true);
  };
  const onPointerUp = () => {
    // Left in place until the click that follows has been stopped.
    window.setTimeout(() => (drag.current = null), 0);
  };

  // Phone: which card is in front.
  const onSwipe = (e: UIEvent<HTMLDivElement>) => {
    const box = e.currentTarget;
    const max = box.scrollWidth - box.clientWidth;
    if (max <= 0 || !count.current) return;
    const text = `${Math.round((box.scrollLeft / max) * (projects.length - 1)) + 1} / ${projects.length}`;
    if (count.current.textContent !== text) count.current.textContent = text;
  };

  return (
    <section ref={root} aria-labelledby="rail-title" className="rail" style={{ "--n": projects.length } as CSSProperties}>
      <div className="rail__stage">
        <div className="rail__head">
          <h2 id="rail-title" className="text-4xl">
            <span className="mk">
              <span>Selected work</span>
            </span>
          </h2>
          <p className="text-muted">
            <span className="mk">
              <span>
                {projects.length} of the {total} live projects shown on this site
              </span>
            </span>
          </p>
          <Button href="/work" variant="ghost" arrow className="md:ml-auto">
            All {total}
          </Button>
        </div>

        <div className="rail__window no-scrollbar" onScroll={onSwipe}>
          <ul
            ref={track}
            className="rail__track"
            data-cursor="drag"
            onFocus={onFocus}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClickCapture={(e) => {
              if (drag.current?.moved) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            onDragStart={(e) => e.preventDefault()}
          >
            {projects.map((p) => {
              const brand = brandFor(p.platform);
              return (
                <li key={p.slug} className="rail__card">
                  <TransitionLink
                    href={`/work/${p.slug}`}
                    data-cursor="drag · view"
                    className="group flex h-full flex-col rounded-xl outline-offset-4"
                  >
                    <div className="rail__media" style={{ "--ground": p.ground, "--glow": p.glow } as CSSProperties}>
                      <div className="device-browser rail__browser">
                        <div className="device-browser__bar" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <span className="ml-2 truncate font-mono text-[10px] leading-none text-subtle">{p.host}</span>
                        </div>
                        <div className="device-browser__screen">
                          {near && <Img src={p.desktop} alt="" fill decoding="async" loading={early ? "eager" : undefined} sizes="(min-width: 1024px) 36vw, 78vw" className="object-cover object-top" />}
                        </div>
                      </div>
                      <div className="device-phone rail__phone">
                        <div className="device-phone__screen">
                          {near && <Img src={p.mobile} alt="" fill decoding="async" loading={early ? "eager" : undefined} sizes="(min-width: 1024px) 9vw, 22vw" className="object-cover object-top" />}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-display text-xl leading-tight font-bold">
                          <ProjectName name={p.name} nameAr={p.nameAr} arClassName="font-semibold" />
                        </h3>
                        <p className="mt-1 text-sm text-muted">{p.industry}</p>
                      </div>
                      <p className="flex shrink-0 items-center gap-2 text-sm text-muted">
                        {brand && <BrandIcon name={brand} className="size-4" />}
                        {p.platform}
                      </p>
                    </div>
                  </TransitionLink>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rail__foot" aria-hidden="true">
          <span className="rail__rule">
            <span ref={bar} />
          </span>
          <span ref={count} className="font-mono text-xs text-subtle tabular-nums lg:hidden">
            {`1 / ${projects.length}`}
          </span>
        </div>
      </div>
    </section>
  );
}
