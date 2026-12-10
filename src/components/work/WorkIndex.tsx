"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import Container from "@/components/ui/Container";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { SEARCH_EVENT } from "@/components/transition/TransitionProvider";
import { getMotion, onMotion, prefersReducedMotion, type Motion } from "@/lib/motion";
import type { CardData } from "@/lib/work-card";
import type { FilterId } from "@/lib/work";
import { deliveries, formatCount, type DeliveryId } from "@/lib/stats";
import { scrollToTarget } from "@/lib/lenis";
import ProjectCard, { type CardSize } from "./ProjectCard";

type Filter = { id: FilterId; label: string; mark: string; intro: string; count: number };

type Props = {
  cards: CardData[];
  filters: Filter[];
  /** Line shown in the intro slot while "All" is selected. */
  allLine: string;
};

type FlipPlugin = typeof import("gsap/Flip").Flip;
type FlipState = ReturnType<FlipPlugin["getState"]>;

const matches = (c: CardData, f: FilterId) =>
  f === "all" ? true : f === "woocommerce" ? c.woo : c.platform === f;

/*
 * Editorial rhythm on a 12-column grid, repeating every ten cards:
 * a large card beside a tall one, three small (the middle one dropped), then the
 * same pair mirrored, then three small again.
 */
const RHYTHM: { span: string; size: CardSize; drop?: boolean }[] = [
  { span: "md:col-span-7", size: "lg" },
  { span: "md:col-span-5", size: "md" },
  { span: "md:col-span-4", size: "sm" },
  { span: "md:col-span-4", size: "sm", drop: true },
  { span: "md:col-span-4", size: "sm" },
  { span: "md:col-span-5", size: "md" },
  { span: "md:col-span-7", size: "lg" },
  { span: "md:col-span-4", size: "sm" },
  { span: "md:col-span-4", size: "sm", drop: true },
  { span: "md:col-span-4", size: "sm" },
];

let flipModule: Promise<FlipPlugin> | null = null;
function loadFlip(m: Motion): Promise<FlipPlugin> {
  flipModule ??= import("gsap/Flip").then(({ Flip }) => {
    m.gsap.registerPlugin(Flip);
    return Flip;
  });
  return flipModule;
}

/**
 * The project index: platform tabs (counts, sliding lime indicator, arrow keys,
 * ?platform= or #platform in the URL) over an editorial grid. Filtering re-flows the grid with
 * a FLIP animation; cards that leave fade, cards that arrive rise in.
 * Reduced motion or no runtime yet: the grid simply re-renders.
 */
export default function WorkIndex({ cards, filters, allLine }: Props) {
  const [active, setActive] = useState<FilterId>("all");
  // A platform that was asked for but has no project in this selection.
  const [absent, setAbsent] = useState<DeliveryId | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const flip = useRef<FlipPlugin | null>(null);
  const pending = useRef<FlipState | null>(null);

  // #platform or ?platform= on arrival (read after hydration; the server renders
  // "All"), and again when a link on this page (the footer) changes only the URL.
  useEffect(() => {
    let frame = 0;
    let timer = 0;
    const read = (arriving: boolean) => {
      const hash = window.location.hash.slice(1);
      const named = deliveries.find((d) => d.id === hash && d.id !== "custom");
      const q = named?.id ?? new URLSearchParams(window.location.search).get("platform");
      const next = filters.find((f) => f.id === q)?.id ?? "all";
      frame = requestAnimationFrame(() => {
        setActive(next);
        setAbsent(named && next === "all" ? named.id : null);
      });
      if (!named) return;
      timer = window.setTimeout(
        () => {
          // Coming back through history keeps the remembered position.
          const section = document.getElementById("projects");
          if (section && (!arriving || window.scrollY < 10)) scrollToTarget(section);
        },
        arriving ? 600 : 0,
      );
    };
    const onChange = () => read(false);
    read(true);
    window.addEventListener(SEARCH_EVENT, onChange);
    // The same hash typed into the address bar.
    window.addEventListener("hashchange", onChange);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener(SEARCH_EVENT, onChange);
      window.removeEventListener("hashchange", onChange);
    };
  }, [filters]);

  // Keep the lime indicator under the active tab.
  const placeIndicator = useCallback(() => {
    const tab = tabsRef.current?.querySelector<HTMLElement>(`[data-filter="${active}"]`);
    const bar = indicator.current;
    if (!tab || !bar) return;
    bar.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth / 100})`;
  }, [active]);

  useLayoutEffect(() => {
    placeIndicator();
    window.addEventListener("resize", placeIndicator);
    document.fonts?.ready.then(placeIndicator);
    return () => window.removeEventListener("resize", placeIndicator);
  }, [placeIndicator]);

  // Warm the Flip plugin once the motion runtime is here.
  useEffect(
    () =>
      onMotion((m) => {
        loadFlip(m).then((F) => (flip.current = F));
      }),
    [],
  );

  // Play the FLIP after React has re-rendered the grid.
  useLayoutEffect(() => {
    const state = pending.current;
    const m = getMotion();
    const F = flip.current;
    pending.current = null;
    if (!state || !m || !F) {
      getMotion()?.ScrollTrigger.refresh();
      return;
    }
    F.from(state, {
      duration: 0.7,
      ease: "mh-out",
      // The grid takes its final layout at once (inside the click's input window);
      // Flip only plays transforms from the old boxes, so nothing shifts later.
      // Cards that leave are simply gone; cards that arrive rise in.
      absolute: false,
      scale: true,
      prune: true,
      onEnter: (els) =>
        m.gsap.fromTo(els, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, ease: "mh-out", stagger: 0.04 }),
      onComplete: () => m.ScrollTrigger.refresh(),
    });
  }, [active]);

  const select = (id: FilterId) => {
    setAbsent(null);
    if (id === active) return;
    if (flip.current && grid.current && !prefersReducedMotion()) {
      pending.current = flip.current.getState(grid.current.querySelectorAll("[data-card]"));
    }
    setActive(id);
    const url = new URL(window.location.href);
    url.hash = "";
    if (id === "all") url.searchParams.delete("platform");
    else url.searchParams.set("platform", id);
    window.history.replaceState(window.history.state, "", url);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const ids = filters.map((f) => f.id);
    const i = ids.indexOf(active);
    const next =
      e.key === "ArrowRight" ? ids[(i + 1) % ids.length]
      : e.key === "ArrowLeft" ? ids[(i - 1 + ids.length) % ids.length]
      : e.key === "Home" ? ids[0]
      : e.key === "End" ? ids[ids.length - 1]
      : null;
    if (!next) return;
    e.preventDefault();
    select(next);
    tabsRef.current?.querySelector<HTMLElement>(`[data-filter="${next}"]`)?.focus();
  };

  const current = filters.find((f) => f.id === active) ?? filters[0];
  const delivered = deliveries.find((d) => d.id === current.id);
  const missing = deliveries.find((d) => d.id === absent);
  let visibleIndex = 0;

  return (
    <section id="projects" data-scene="rain" aria-labelledby="index-title" className="pt-[clamp(3rem,8vw,6rem)] pb-(--section-y)">
      <Container>
        <h2 id="index-title" className="sr-only">
          Projects
        </h2>

        <div className="sticky top-[calc(var(--header-h)+0.75rem)] z-20 -mx-(--gutter) bg-surface-1 px-(--gutter) py-2 shadow-[0_12px_24px_-16px_rgb(0_0_0/0.8)] md:static md:mx-0 md:bg-transparent md:px-0 md:py-0 md:shadow-none">
          <div className="overflow-x-auto no-scrollbar">
            <div
              ref={tabsRef}
              role="tablist"
              aria-label="Filter projects by platform"
              onKeyDown={onKey}
              className="relative inline-flex min-w-max gap-1 rounded-full border-b-0 bg-surface-1/90 p-1 md:bg-transparent md:p-0"
            >
              {filters.map((f) => {
                const on = f.id === active;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    id={`tab-${f.id}`}
                    data-filter={f.id}
                    aria-selected={on}
                    aria-controls="work-grid"
                    tabIndex={on ? 0 : -1}
                    onClick={() => select(f.id)}
                    onPointerEnter={() => {
                      const m = getMotion();
                      if (m) loadFlip(m).then((F) => (flip.current = F));
                    }}
                    className={`group relative inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm transition-colors duration-200 md:rounded-none md:px-5 md:pb-3 ${
                      on ? "bg-surface-3 text-text md:bg-transparent" : "text-muted hover:text-text"
                    }`}
                  >
                    {brandFor(f.label) && <BrandIcon name={brandFor(f.label)!} className="size-4" />}
                    <span className="font-medium">{f.label}</span>
                    <span
                      className={`font-mono text-xs tabular-nums transition-colors duration-200 ${
                        on ? "text-accent" : "text-subtle group-hover:text-muted"
                      }`}
                    >
                      {f.count}
                    </span>
                  </button>
                );
              })}
              <span ref={indicator} aria-hidden="true" className="work-tabs__indicator hidden md:block" />
            </div>
          </div>
          <div aria-hidden="true" className="hidden h-px bg-line md:block" />
        </div>

        {/* Fixed-height slot: switching filters never pushes the grid around. */}
        <div className="mt-8 grid min-h-[7.5rem] items-start gap-6 md:mt-10 md:min-h-[6rem] md:grid-cols-12" aria-live="polite">
          {current.id === "all" ? (
            <p className="max-w-[52ch] text-lg text-muted md:col-span-7">
              {missing
                ? `${formatCount(missing.count)} delivered on ${missing.label}, none in this selection yet. Here is everything that is.`
                : allLine}
            </p>
          ) : (
            <>
              <div className="flex items-center gap-4 md:col-span-4">
                <span className="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-surface-2 px-4 font-mono text-sm text-text shadow-[inset_0_0_0_1px_var(--line-strong)]">
                  <span aria-hidden="true" className="size-2 bg-accent" />
                  ~/{current.mark}
                </span>
                <span className="text-muted">
                  <span className="font-display text-3xl font-bold text-text tabular-nums">{current.count}</span>{" "}
                  {delivered ? `shown, ${formatCount(delivered.count)} delivered` : current.count === 1 ? "project" : "projects"}
                </span>
              </div>
              <p className="max-w-[56ch] text-muted md:col-span-8">{current.intro}</p>
            </>
          )}
        </div>

        <div
          ref={grid}
          id="work-grid"
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          className="mt-10 grid grid-cols-1 gap-x-5 gap-y-14 md:mt-14 md:grid-cols-12 md:gap-y-20"
        >
          {cards.map((c) => {
            const show = matches(c, active);
            const slot = RHYTHM[visibleIndex % RHYTHM.length];
            if (show) visibleIndex++;
            return (
              <div
                key={c.slug}
                data-card
                data-flip-id={c.slug}
                className={`${show ? "" : "hidden"} ${slot.span} ${slot.drop ? "md:mt-16" : ""}`}
              >
                <ProjectCard card={c} size={slot.size} />
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
