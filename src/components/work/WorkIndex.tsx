import { deliveryPlatform } from "@/lib/platforms";
import { useEffect, useSyncExternalStore } from "react";
import BrandIcon from "@/components/icons/BrandIcon";
import { Search } from "@/components/icons/ui";
import { jumpTo, SEARCH_EVENT } from "@/components/transition/TransitionProvider";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { openPalette } from "@/lib/page-events";
import { totals } from "@/lib/stats";
import type { PlatformGroup } from "@/lib/work";
import type { CardData } from "@/lib/work-card";
import ChapterHead from "./ChapterHead";
import CustomCode from "./CustomCode";
import PlatformMark from "./PlatformMark";
import PortfolioShowcase from "./PortfolioShowcase";
import ProjectCard from "./ProjectCard";
import ProjectList from "./ProjectList";
import WorkRail, { type RailItem } from "./WorkRail";

type View = "gallery" | "list";

/* The view lives in the URL (?view=list): links, back and reload keep it. */
const URL_EVENT = "mh:work-url";
const URL_EVENTS = ["popstate", SEARCH_EVENT, URL_EVENT] as const;
const subscribe = (onChange: () => void) => {
  URL_EVENTS.forEach((e) => window.addEventListener(e, onChange));
  return () => URL_EVENTS.forEach((e) => window.removeEventListener(e, onChange));
};
const readUrl = () => window.location.search;
const serverUrl = () => "";

/** Older links named a platform as ?platform=: they now land on its chapter. */
const LEGACY: Record<string, string> = { woocommerce: "wordpress", custom: "custom-code" };

type Props = { cards: CardData[]; groups: PlatformGroup[] };

/**
 * Work: one continuous scroll of chapters (one per platform with projects, then
 * portfolio sites, custom code and the platforms on request), with a rail of
 * platform marks that follows the chapter in view. Projects show as large cards
 * in their brand colours, or as a dense list. Search is the command palette.
 */
export default function WorkIndex({ cards, groups }: Props) {
  const search = useSyncExternalStore(subscribe, readUrl, serverUrl);
  const params = new URLSearchParams(search);
  // The platforms with no project to show yet: they share one "on request" note.
  const waiting = (["easyorder", "rekaz"] as const).filter((id) => !groups.some((g) => g.id === id));
  const waitingNames = waiting.map((id) => deliveryPlatform(id).short).join(" and ");
  const view: View = ["list", "index"].includes(params.get("view") ?? "") ? "list" : "gallery";

  // ?platform=salla (old links, the footer before this page had chapters): go to the chapter.
  useEffect(() => {
    const named = params.get("platform");
    if (!named) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("platform");
    url.hash = LEGACY[named] ?? ((waiting as readonly string[]).includes(named) ? "on-request" : named);
    window.history.replaceState(window.history.state, "", url);
    requestAnimationFrame(() => jumpTo(url.hash));
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const setView = (v: View) => {
    if (v === view) return;
    const url = new URL(window.location.href);
    if (v === "list") url.searchParams.set("view", v);
    else url.searchParams.delete("view");
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event(URL_EVENT));
  };

  const rail: RailItem[] = [
    ...groups.map((g) => ({ id: g.id, label: g.label, mark: <PlatformMark name={g.label} className="size-5" /> })),
    { id: "portfolios", label: "Portfolio sites", mark: <BrandIcon name="html5" className="size-5" /> },
    { id: "custom-code", label: "Custom code", mark: <BrandIcon name="claudecode" className="size-5" /> },
    ...(waiting.length
      ? [
          {
            id: "on-request",
            label: "On request",
            mark: (
              <span className="work-rail__pair">
                {waiting.map((id) => (
                  <BrandIcon key={id} name={id} className="size-4" />
                ))}
              </span>
            ),
          },
        ]
      : []),
  ];

  let rendered = 0;

  return (
    <section aria-labelledby="work-title" className="work-page">
      <Container>
        <header className="work-head">
          <h1 id="work-title" className="work-title">
            <span className="text-accent">{totals.sitesLabel}</span> websites and stores
          </h1>
          <p className="work-head__lead">
            A selection, by platform. The rest are under NDA or retired; every one here links to its live site.
          </p>
          <div className="work-tools">
            <button type="button" className="work-find" onClick={() => openPalette("projects")}>
              <Search className="size-4" />
              <span>Find a project</span>
              <kbd className="work-find__keys">Ctrl K</kbd>
            </button>
            <div role="group" aria-label="View" className="work-view" data-view={view}>
              {(["gallery", "list"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                  {v === "gallery" ? "Gallery" : "List"}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="work-body">
          <WorkRail items={rail} />

          <div className="work-chapters">
            {groups.map((group) => {
              const list = cards.filter((c) => c.platform === group.id);
              return (
                <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="work-chapter">
                  <ChapterHead id={group.id} mark={<PlatformMark name={group.label} className="size-6" />} title={group.label}>
                    {group.intro}
                  </ChapterHead>
                  <div key={view} className="work-chapter__body">
                    {view === "list" ? (
                      <ProjectList cards={list} />
                    ) : (
                      <ul className="work-grid">
                        {list.map((c, i) => {
                          const feature = i === 0 || (list.length % 2 === 0 && i === list.length - 1);
                          return (
                            <li key={c.slug} data-feature={feature || undefined}>
                              <ProjectCard card={c} feature={feature} priority={rendered++ < 1} />
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </section>
              );
            })}

            <PortfolioShowcase />
            <CustomCode />

            {waiting.length > 0 && (
              <section id="on-request" aria-labelledby="on-request-title" className="work-chapter work-chapter--quiet">
                <ChapterHead
                  id="on-request"
                  mark={
                    <span className="work-rail__pair">
                      {waiting.map((id) => (
                        <BrandIcon key={id} name={id} className="size-5" />
                      ))}
                    </span>
                  }
                  title={waitingNames}
                >
                  I build on {waiting.length > 1 ? "both" : "it too"}, for campaign stores and booking sites. None are in the public
                  selection yet: ask and I&rsquo;ll send the examples closest to what you need.
                </ChapterHead>
                <div>
                  <Button href="/contact" variant="ghost" arrow>
                    Ask for examples
                  </Button>
                </div>
              </section>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
