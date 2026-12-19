import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Img from "@/components/media/Img";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { ArrowLeft, ArrowRight, External } from "@/components/icons/ui";
import { heroTheme, hostOf, showcase } from "@/lib/work";
import { prefersReducedMotion } from "@/lib/motion";
import { onFrame } from "@/lib/ticker";
import type { ShowcaseItem } from "@/types/project";

function Mockup({ item }: { item: ShowcaseItem }) {
  const theme = heroTheme(item);
  return (
    <div className="folio__media" style={{ "--ground": theme.ground, "--glow": theme.glow } as CSSProperties}>
      <div className="device-browser folio__browser">
        <div className="device-browser__bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="ml-2 truncate font-mono text-[10px] leading-none text-subtle">{item.url ? hostOf(item.url) : item.slug}</span>
        </div>
        <div className="device-browser__screen">
          <Img src={item.thumbs.desktop} alt={`${item.name}'s portfolio on desktop`} fill sizes="(min-width: 1024px) 40vw, 80vw" className="object-cover object-top" draggable={false} />
        </div>
      </div>
      <div className="device-phone folio__phone">
        <div className="device-phone__screen">
          <Img src={item.thumbs.mobile} alt={`${item.name}'s portfolio on a phone`} fill sizes="(min-width: 1024px) 10vw, 22vw" className="object-cover object-top" draggable={false} />
        </div>
      </div>
    </div>
  );
}

/**
 * Portfolio websites as a service: a carousel of the portfolios I built, in their
 * devices, then the offer. Drag it with a mouse (it carries on a little after you
 * let go), swipe it on touch, scroll it with the keyboard or the arrows. The slide
 * in the middle is full size; the others sit back a step.
 */
export default function PortfolioTeaser() {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ x: 0, left: 0, v: 0, t: 0, moved: 0, id: -1 });
  const count = showcase.length + 1;

  // Depth by distance from the middle, and which slide is current.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let dirty = true;
    let current = -1;
    // Sizes are read when they change, never while the strip scrolls.
    let width = 0;
    let centers: number[] = [];
    const measure = () => {
      width = el.clientWidth;
      centers = Array.from(el.children, (node) => (node as HTMLElement).offsetLeft + (node as HTMLElement).offsetWidth / 2);
      dirty = true;
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(el);
    const paint = () => {
      if (!dirty || !width) return;
      dirty = false;
      const mid = el.scrollLeft + width / 2;
      let best = 0;
      let bestD = Infinity;
      Array.from(el.children).forEach((node, i) => {
        const d = (centers[i] - mid) / width;
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d);
          best = i;
        }
        (node as HTMLElement).style.setProperty("--d", Math.min(1, Math.abs(d)).toFixed(3));
      });
      // React hears about it only when the current slide actually changes.
      if (best !== current) {
        current = best;
        setAt(best);
      }
    };
    const mark = () => {
      dirty = true;
    };
    // The strip scrolls on its own; the shared ticker repaints it, only while it is on screen.
    const stop = onFrame(paint, el);
    el.addEventListener("scroll", mark, { passive: true });
    return () => {
      stop();
      sizes.disconnect();
      el.removeEventListener("scroll", mark);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    const slide = el?.children[Math.max(0, Math.min(count - 1, i))] as HTMLElement | undefined;
    if (!el || !slide) return;
    el.scrollTo({
      left: slide.offsetLeft - (el.clientWidth - slide.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  // Mouse drag (touch scrolls natively). Momentum, then the nearest slide.
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !track.current) return;
    drag.current = { x: e.clientX, left: track.current.scrollLeft, v: 0, t: performance.now(), moved: 0, id: e.pointerId };
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (d.id !== e.pointerId || !el) return;
    const dx = e.clientX - d.x;
    if (!dragging && Math.abs(dx) > 4) {
      setDragging(true);
      el.setPointerCapture(e.pointerId);
    }
    const now = performance.now();
    const next = d.left - dx;
    d.v = (el.scrollLeft - next) / Math.max(1, now - d.t);
    d.t = now;
    d.moved = Math.max(d.moved, Math.abs(dx));
    el.scrollLeft = next;
  };
  const onUp = (e: PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (d.id !== e.pointerId || !el) return;
    d.id = -1;
    if (!dragging) return;
    setDragging(false);
    // Carry on in the throw direction: a fast throw goes one slide further.
    const width = (el.children[0] as HTMLElement).offsetWidth || el.clientWidth;
    const throwBy = Math.abs(d.v) > 0.6 ? Math.sign(-d.v) : 0;
    const near = Math.round((el.scrollLeft - (el.children[0] as HTMLElement).offsetLeft) / width);
    go(near + throwBy);
  };

  return (
    <section aria-labelledby="folio-title" className="folio py-(--section-y)">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="folio-title" className="max-w-[14ch] text-4xl">
              A site like this for your profession
            </h2>
            <p className="mt-4 max-w-[40ch] text-muted">
              Doctors, designers, lawyers, engineers: one page that shows your work and gets you contacted.
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="folio__arrow" aria-label="Previous" disabled={at === 0} onClick={() => go(at - 1)}>
              <ArrowLeft className="size-4" />
            </button>
            <button type="button" className="folio__arrow" aria-label="Next" disabled={at === count - 1} onClick={() => go(at + 1)}>
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </Container>

      <ul
        ref={track}
        className="folio__track no-scrollbar"
        data-dragging={dragging ? "" : undefined}
        aria-label="Portfolios I built"
        tabIndex={0}
        data-lenis-prevent-horizontal
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClickCapture={(e) => {
          // A drag is not a click on the slide under it.
          if (drag.current.moved > 6) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = 0;
          }
        }}
      >
        {showcase.map((item, i) => (
          <li key={item.slug} className="folio__slide" aria-current={at === i ? "true" : undefined}>
            <Mockup item={item} />
            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <p className="font-display text-xl font-bold">{item.name}</p>
              <p className="text-sm text-muted">{item.profession}</p>
            </div>
            {item.url && (
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-medium" draggable={false}>
                <span className="link-draw">Open the live site</span>
                <External className="size-3.5 text-accent" />
              </a>
            )}
          </li>
        ))}
        <li className="folio__slide folio__slide--offer" aria-current={at === count - 1 ? "true" : undefined}>
          <div className="folio__offer">
            <p className="font-display text-3xl leading-tight font-bold">Yours could be the next one here</p>
            <p className="max-w-[34ch] text-muted">Design, build, publishing and a link you can send.</p>
            <Button href="/contact" arrow>
              Ask for yours
            </Button>
          </div>
        </li>
      </ul>
    </section>
  );
}
