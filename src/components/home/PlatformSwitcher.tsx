import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from "react";
import Img from "@/components/media/Img";
import Button from "@/components/ui/Button";
import CycleToggle from "@/components/ui/CycleToggle";
import TransitionLink from "@/components/transition/TransitionLink";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { ArrowRight, External } from "@/components/icons/ui";
import { useCycle } from "@/lib/use-cycle";
import { useNear } from "@/lib/use-near";

export type SwitchEntry = {
  id: string;
  label: string;
  /** Where its work lives on /work. */
  href: string;
  brand: BrandName;
  does: string;
  projects: { slug: string; name: string; url: string; host: string; shot: string }[];
};

const INTERVAL = 3.5; // seconds per platform while idle

/**
 * Platform switcher: every platform is a large tile (a tab); the panel beside it
 * turns into a small showcase of real stores built on that platform, each with its
 * case study and its live site. Idle, it moves to the next platform every few
 * 3.5 seconds (a bar fills on the active tile); pointing at or focusing anything in it
 * holds it, and a switch stops it. Platforms without public projects say so.
 */
export default function PlatformSwitcher({ entries, titleId }: { entries: SwitchEntry[]; titleId: string }) {
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const near = useNear(panel, 400);
  const cycle = useCycle(root, entries.length);
  const current = entries[cycle.index];
  const strip = useRef<HTMLDivElement>(null);

  // On a phone the tiles are a horizontal strip: it carries the active one to the middle.
  // The strip alone moves (never the page), so this never fights the visitor's scroll.
  useEffect(() => {
    const box = strip.current;
    const tab = tabs.current[cycle.index];
    if (!box || !tab || box.scrollWidth <= box.clientWidth + 1) return;
    const left = tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2;
    box.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [cycle.index]);

  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let to: number | undefined;
    if (e.key in keys) to = (cycle.index + keys[e.key] + entries.length) % entries.length;
    if (e.key === "Home") to = 0;
    if (e.key === "End") to = entries.length - 1;
    if (to === undefined) return;
    e.preventDefault();
    cycle.select(to);
    tabs.current[to]?.focus();
  };

  return (
    <div ref={root} className="pswitch" {...cycle.holdProps}>
      <div className="pswitch__head">
        <h2 id={titleId} className="max-w-[18ch] text-4xl">
          Whichever platform you sell on
        </h2>
        {cycle.auto && <CycleToggle paused={cycle.paused} onToggle={() => cycle.setPaused(!cycle.paused)} what="platform tour" />}
      </div>

      <div className="pswitch__body">
        <div ref={strip} role="tablist" aria-label="Platforms" aria-orientation="vertical" className="pswitch__tiles" onKeyDown={onKey}>
          {entries.map((e, i) => {
            const on = i === cycle.index;
            return (
              <button
                key={e.id}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`ptab-${e.id}`}
                aria-selected={on}
                aria-controls="ppanel"
                tabIndex={on ? 0 : -1}
                data-tilt
                className="ptile"
                onClick={() => cycle.select(i)}
              >
                <BrandIcon name={e.brand} className="ptile__mark" />
                <span className="ptile__name">{e.label}</span>
                {on && cycle.auto && (
                  <span
                    aria-hidden="true"
                    className="ptile__timer"
                    style={{ "--cycle": `${INTERVAL}s`, animationPlayState: cycle.running ? "running" : "paused" } as CSSProperties}
                    onAnimationEnd={cycle.next}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div ref={panel} id="ppanel" role="tabpanel" aria-labelledby={`ptab-${current.id}`} className="pswitch__panel">
          <div key={current.id} className="pswitch__in">
            <div className="pswitch__intro">
              <BrandIcon name={current.brand} className="pswitch__brand" />
              <div className="min-w-0">
                <p className="pswitch__label">{current.label}</p>
                <p className="mt-2 max-w-[44ch] text-muted">{current.does}</p>
              </div>
            </div>

            {current.projects.length > 0 ? (
              <ul className="pswitch__shots" data-count={current.projects.length}>
                {current.projects.map((p, i) => (
                  <li key={p.slug} className="pshot" style={{ "--i": i } as CSSProperties}>
                    <TransitionLink href={`/work/${p.slug}`} className="pshot__media zoom" aria-label={`${p.name} case study`}>
                      {near && <Img src={p.shot} alt="" fill sizes="(min-width: 1024px) 26vw, 90vw" className="object-cover object-top" />}
                    </TransitionLink>
                    <div className="pshot__foot">
                      <TransitionLink href={`/work/${p.slug}`} className="font-medium">
                        <span className="link-draw">{p.name}</span>
                      </TransitionLink>
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="pshot__live">
                        <span className="link-draw">{p.host}</span>
                        <External className="size-3.5 text-accent" />
                        <span className="sr-only">(opens the live site in a new tab)</span>
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="pswitch__empty">
                <p className="font-display text-2xl font-bold">Examples on request</p>
                <p className="max-w-[40ch] text-muted">
                  No {current.label} projects in the public selection yet. Ask, and I&rsquo;ll send the examples closest
                  to what you&rsquo;re building.
                </p>
                <Button href="/contact" variant="ghost" arrow>
                  Ask for {current.label} examples
                </Button>
              </div>
            )}

            {current.projects.length > 0 && (
              <TransitionLink href={current.href} className="group mt-auto inline-flex min-h-11 w-fit items-center gap-2 font-medium">
                <span className="link-draw">All {current.label} work</span>
                <ArrowRight className="size-4 text-accent" />
              </TransitionLink>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
