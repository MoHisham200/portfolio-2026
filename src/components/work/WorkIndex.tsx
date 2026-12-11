"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { SEARCH_EVENT } from "@/components/transition/TransitionProvider";
import Container from "@/components/ui/Container";
import { scrollToTarget } from "@/lib/lenis";
import { getMotion, onMotion, prefersReducedMotion, type Motion } from "@/lib/motion";
import { formatCount, totals, type DeliveryId } from "@/lib/stats";
import type { PlatformGroup } from "@/lib/work";
import type { CardData } from "@/lib/work-card";
import PlatformMark from "./PlatformMark";
import ProjectCard from "./ProjectCard";
import ProjectTable from "./ProjectTable";

type View = "gallery" | "index";

type FlipPlugin = typeof import("gsap/Flip").Flip;
type FlipState = ReturnType<FlipPlugin["getState"]>;

let flipModule: Promise<FlipPlugin> | null = null;
function loadFlip(m: Motion): Promise<FlipPlugin> {
  flipModule ??= import("gsap/Flip").then(({ Flip }) => {
    m.gsap.registerPlugin(Flip);
    return Flip;
  });
  return flipModule;
}

/* The URL is the state of the filter and the view: links, back and reload keep it. */
const URL_EVENT = "mh:work-url";
const URL_EVENTS = ["popstate", "hashchange", SEARCH_EVENT, URL_EVENT] as const;
const subscribe = (onChange: () => void) => {
  URL_EVENTS.forEach((e) => window.addEventListener(e, onChange));
  return () => URL_EVENTS.forEach((e) => window.removeEventListener(e, onChange));
};
const readUrl = () => window.location.search + window.location.hash;
const serverUrl = () => "";

/** Fold what people do not type: accents, Arabic vowel marks, alef and ta marbuta forms. */
const fold = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .trim();

type Props = { cards: CardData[]; groups: PlatformGroup[] };

/**
 * Work: the header, the platform split as a filter bar, search and the view
 * toggle, then the selected projects as a gallery (one section per platform) or as
 * a dense index. Changing platform re-flows the gallery with GSAP Flip; typing in
 * the search does not animate. Reduced motion: it simply re-renders.
 */
export default function WorkIndex({ cards, groups }: Props) {
  const url = useSyncExternalStore(subscribe, readUrl, serverUrl);
  const [search, hash = ""] = url.split("#");
  const params = new URLSearchParams(search);
  // ?platform= filters. So does a #platform that has no section of its own.
  const requested = params.get("platform") ?? (groups.some((g) => g.id === hash && !g.shown) ? hash : null);
  const named = requested === "woocommerce" ? "wordpress" : requested;
  const platform: DeliveryId | null = groups.find((g) => g.id === named)?.id ?? null;
  const view: View = params.get("view") === "index" ? "index" : "gallery";
  const [query, setQuery] = useState("");

  const results = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const flip = useRef<FlipPlugin | null>(null);
  const pending = useRef<FlipState | null>(null);

  useEffect(() => onMotion((m) => void loadFlip(m).then((F) => (flip.current = F))), []);

  // A chosen platform that sits off the side of the strip (phone, shared link) is brought in.
  useEffect(() => {
    const strip = toolbar.current?.querySelector<HTMLElement>(".work-chips");
    const chip = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !chip) return;
    const box = strip.getBoundingClientRect();
    const at = chip.getBoundingClientRect();
    if (at.left < box.left || at.right > box.right) strip.scrollLeft += at.left - box.left - 8;
  }, [platform]);

  // Play the FLIP after React has re-rendered the gallery.
  useLayoutEffect(() => {
    const state = pending.current;
    const m = getMotion();
    pending.current = null;
    if (!state || !m || !flip.current) {
      m?.ScrollTrigger.refresh();
      return;
    }
    flip.current.from(state, {
      duration: 0.6,
      ease: "mh-out",
      absolute: false,
      scale: true,
      prune: true,
      onEnter: (els) =>
        m.gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: "mh-out", stagger: 0.03 }),
      onComplete: () => m.ScrollTrigger.refresh(),
    });
  }, [platform, view]);

  const needle = fold(query);
  const matchesQuery = (c: CardData) => !needle || fold(`${c.name} ${c.nameAr ?? ""} ${c.host}`).includes(needle);
  const visible = (c: CardData) => (!platform || c.platform === platform) && matchesQuery(c);
  const count = cards.filter(visible).length;
  const sections = groups
    .map((group) => ({ group, cards: cards.filter((c) => c.platform === group.id) }))
    .filter((s) => s.cards.length > 0);
  const current = groups.find((g) => g.id === platform);
  const largest = Math.max(...groups.map((g) => g.delivered));

  const go = (next: { platform?: DeliveryId | null; view?: View }) => {
    const p = next.platform !== undefined ? next.platform : platform;
    const v = next.view ?? view;
    if (p === platform && v === view) return;

    // Far down the list, a new choice starts again from the first result, without a FLIP.
    const top = results.current?.getBoundingClientRect().top ?? 0;
    const edge = toolbar.current?.getBoundingClientRect().bottom ?? 0;
    const deep = top < edge - 8;
    if (!deep && view === "gallery" && v === "gallery" && flip.current && !prefersReducedMotion()) {
      pending.current = flip.current.getState(results.current!.querySelectorAll("[data-card]"));
    }

    const target = new URL(window.location.href);
    target.hash = "";
    if (p) target.searchParams.set("platform", p);
    else target.searchParams.delete("platform");
    if (v === "index") target.searchParams.set("view", v);
    else target.searchParams.delete("view");
    window.history.replaceState(window.history.state, "", target);
    window.dispatchEvent(new Event(URL_EVENT));
    if (deep) requestAnimationFrame(() => scrollToTarget(Math.max(0, window.scrollY + top - edge - 16), true));
  };

  const chips = [
    { id: null, label: "All", total: totals.sitesLabel, share: 1 },
    ...groups.map((g) => ({ id: g.id, label: g.label, total: formatCount(g.delivered), share: g.delivered / largest })),
  ];

  let rendered = 0;

  return (
    <section data-scene="rain" aria-labelledby="work-title" className="pt-28 pb-(--section-y) md:pt-36">
      <Container>
        <header className="grid gap-5 md:grid-cols-12 md:items-end md:gap-6">
          <h1 id="work-title" className="work-title md:col-span-8">
            <span className="text-accent tabular-nums">{totals.sitesLabel}</span> websites and stores{" "}
            {totals.since ? `since ${totals.since}` : `in ${totals.yearsLabel} years`}
          </h1>
          <p className="max-w-[40ch] text-muted md:col-span-4">
            {cards.length} selected, the rest are under NDA or retired. Each one links to its live site.
          </p>
        </header>

        <div ref={toolbar} className="work-toolbar mt-8 md:mt-12">
          <div role="group" aria-label="Filter by platform, with sites delivered" className="work-chips no-scrollbar">
            {chips.map((c) => (
              <button
                key={c.id ?? "all"}
                type="button"
                aria-pressed={c.id === platform}
                onClick={() => go({ platform: c.id })}
                className="work-chip group"
              >
                <span className="flex items-center gap-2">
                  {c.id && <PlatformMark name={c.label} />}
                  <span className="text-sm font-medium whitespace-nowrap">{c.label}</span>
                </span>
                <span className="work-chip__count">{c.total}</span>
                <span aria-hidden="true" className="work-chip__share">
                  <span style={{ transform: `scaleX(${Math.max(0.04, c.share)})` }} />
                </span>
              </button>
            ))}
          </div>

          <div className="mt-2 flex items-center gap-2 md:gap-4">
            <label className="min-w-0 flex-1 md:max-w-sm">
              <span className="sr-only">Search projects by name</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name"
                autoComplete="off"
                spellCheck={false}
                dir="auto"
                className="work-search"
              />
            </label>
            <p role="status" className="min-w-0 font-mono text-xs text-subtle max-md:sr-only">
              {needle
                ? `${count} ${count === 1 ? "match" : "matches"} for “${query.trim()}”`
                : current
                  ? `${current.label}: ${current.shown} shown, ${formatCount(current.delivered)} delivered`
                  : `Showing all ${cards.length} selected`}
            </p>
            <div role="group" aria-label="View" className="work-view">
              {(["gallery", "index"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => go({ view: v })}>
                  {v === "gallery" ? "Gallery" : "Index"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={results} className="mt-8 md:mt-12">
          {count === 0 && (
            <div className="flex flex-col items-start gap-4 border-y border-line py-12">
              <p className="max-w-[48ch] text-lg">
                {current && current.shown === 0
                  ? `${formatCount(current.delivered)} delivered on ${current.label}, none in this selection.`
                  : `No project in this selection is called “${query.trim()}”${current ? ` on ${current.label}` : ""}.`}
              </p>
              <div className="flex flex-wrap gap-x-6">
                <button
                  type="button"
                  className="link-draw min-h-11 text-sm text-accent"
                  onClick={() => {
                    setQuery("");
                    go({ platform: null });
                  }}
                >
                  Show all {cards.length}
                </button>
                {platform === "custom" && (
                  <a href="#custom-code" className="link-draw inline-flex min-h-11 items-center text-sm text-muted">
                    What I build in custom code
                  </a>
                )}
              </div>
            </div>
          )}

          {view === "index" ? (
            count > 0 && <ProjectTable groups={sections} visible={visible} />
          ) : (
            <div className="flex flex-col">
              {sections.map(({ group, cards: list }) => {
                const shown = list.some(visible);
                const solo = list.length === 1;
                return (
                  <section
                    key={group.id}
                    id={group.id}
                    aria-labelledby={`${group.id}-title`}
                    className={`work-anchor work-group ${shown ? "" : "hidden"} ${solo ? "md:grid md:grid-cols-12 md:gap-6" : ""}`}
                  >
                    <div className={solo ? "flex flex-col gap-3 md:col-span-4" : "grid gap-3 md:grid-cols-12 md:items-baseline md:gap-6"}>
                      <h2 id={`${group.id}-title`} className={`flex items-center gap-3 text-3xl ${solo ? "" : "md:col-span-4"}`}>
                        <PlatformMark name={group.label} className="size-7" />
                        {group.label}
                      </h2>
                      <p className={`max-w-[52ch] text-muted ${solo ? "" : "md:col-span-5"}`}>{group.intro}</p>
                      <p className={`font-mono text-xs text-subtle tabular-nums ${solo ? "" : "md:col-span-3 md:text-right"}`}>
                        {list.length} shown, {formatCount(group.delivered)} delivered
                      </p>
                    </div>
                    <ul
                      className={
                        solo
                          ? "mt-6 md:col-span-8 md:mt-0"
                          : "mt-6 grid gap-x-5 gap-y-10 md:mt-10 md:grid-cols-2 md:gap-x-6 md:gap-y-14"
                      }
                    >
                      {list.map((c) => (
                        <li key={c.slug} data-card data-flip-id={c.slug} className={visible(c) ? "" : "hidden"}>
                          <ProjectCard card={c} priority={rendered++ < 2} />
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
