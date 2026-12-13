import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import CycleToggle from "@/components/ui/CycleToggle";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { Desktop, External, Phone } from "@/components/icons/ui";
import TransitionLink from "@/components/transition/TransitionLink";
import { useCycle } from "@/lib/use-cycle";
import { useNear } from "@/lib/use-near";
import { getProject, platformLabel, showcase } from "@/lib/work";

/** Seconds per project while idle. */
const INTERVAL = 8;

type Slide = {
  key: string;
  name: string;
  platform: string;
  mark: BrandName;
  built: string[];
  desktop: string;
  mobile: string;
  live: string | null;
  caseHref: string | null;
};

const MARKS: Record<string, BrandName> = { salla: "salla", zid: "zid", shopify: "shopify", wordpress: "wordpress" };

function fromProject(slug: string): Slide {
  const p = getProject(slug)!;
  const label = platformLabel(p);
  return {
    key: p.slug,
    name: p.name,
    platform: label,
    mark: label === "WooCommerce" ? "woocommerce" : (MARKS[p.platform] ?? "claudecode"),
    built: p.delivered.slice(0, 3),
    desktop: p.thumbs.desktopFull,
    mobile: p.images.mobileFull ?? p.images.mobile,
    live: p.url,
    caseHref: `/work/${p.slug}`,
  };
}

/** The two portfolio sites, built in code. */
const BUILT: Record<string, string[]> = {
  "radwa-portfolio": ["Broadcast theme around a retro TV set", "News-style headlines", "Sections for her work and results"],
  "nabil-portfolio": ["One page in a network theme", "A live terminal and a network diagram", "Before and after project photos"],
};

function fromShowcase(slug: string): Slide {
  const s = showcase.find((x) => x.slug === slug)!;
  return {
    key: s.slug,
    name: s.name,
    platform: "Custom code",
    mark: "claudecode",
    built: BUILT[slug],
    desktop: s.thumbs.desktopFull,
    mobile: s.images.mobileFull ?? s.images.mobile,
    live: s.url,
    caseHref: null,
  };
}

const NEEDS: { id: string; label: string; note?: string; slides: Slide[] }[] = [
  { id: "store", label: "Online store", slides: ["mujaddid", "elovyn", "lamabed", "rainbowtoy-store"].map(fromProject) },
  { id: "company", label: "Company or service site", slides: ["alansaf", "devarcha-sa", "if-office-consult", "waqf-eco"].map(fromProject) },
  /* TODO(Mohamed): send a standalone landing page to show here. */
  {
    id: "landing",
    label: "Landing page",
    note: "The closest public one: a front page built around a single request.",
    slides: [fromProject("mam-taqeem")],
  },
  { id: "portfolio", label: "Portfolio", slides: ["radwa-portfolio", "nabil-portfolio"].map(fromShowcase) },
  { id: "custom", label: "Custom or vibe-coded app", slides: ["nabil-portfolio", "radwa-portfolio"].map(fromShowcase) },
];

/** Every (need, project) pair in order: the idle tour walks this list. */
const TOUR = NEEDS.flatMap((need, n) => need.slides.map((slide, s) => ({ n, s, need, slide })));

type Device = "desktop" | "phone";

/**
 * "What I can build for you", answered with real work: pick a need, and a device
 * frame shows live projects of that kind, the whole page scrolling through,
 * on a computer or a phone, with what was built and where to see it. Idle, it
 * tours them; anything in the section holds it and there is a pause switch.
 */
export default function RealWork() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cycle = useCycle(root, TOUR.length);
  const near = useNear(root);
  const [device, setDevice] = useState<Device>("desktop");
  const [onScreen, setOnScreen] = useState(false);
  const at = TOUR[cycle.index];
  // The picture before this one stays underneath while the new one fades in.
  const [pair, setPair] = useState({ now: cycle.index, before: -1 });
  if (pair.now !== cycle.index) setPair({ now: cycle.index, before: pair.now });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pickNeed = (n: number) => cycle.select(TOUR.findIndex((t) => t.n === n));
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const to = (at.n + step + NEEDS.length) % NEEDS.length;
    pickNeed(to);
    tabs.current[to]?.focus();
  };

  const layers = [pair.before, cycle.index].filter((i, k) => i >= 0 && (k === 1 || i !== cycle.index));

  return (
    <section ref={root} id="build" aria-labelledby="real-title" className="real py-(--section-y)" data-onscreen={onScreen ? "" : undefined} data-paused={cycle.paused ? "" : undefined} {...cycle.holdProps}>
      <Container>
        <div className="real__head">
          <h2 id="real-title" className="max-w-[16ch] text-4xl lg:max-w-none">
            What I can build for you
          </h2>
          {cycle.auto && <CycleToggle paused={cycle.paused} onToggle={() => cycle.setPaused(!cycle.paused)} what="project tour" />}
        </div>

        <div role="tablist" aria-label="What you need" className="real__needs no-scrollbar" onKeyDown={onKey}>
          {NEEDS.map((need, n) => (
            <button
              key={need.id}
              ref={(node) => {
                tabs.current[n] = node;
              }}
              type="button"
              role="tab"
              id={`need-${need.id}`}
              aria-selected={n === at.n}
              aria-controls="real-panel"
              tabIndex={n === at.n ? 0 : -1}
              className="real__need"
              onClick={() => pickNeed(n)}
            >
              {need.label}
            </button>
          ))}
        </div>

        <div id="real-panel" role="tabpanel" aria-labelledby={`need-${at.need.id}`} className="real__body">
          <div className="real__stage" data-device={device}>
            <div className="real__device">
              <div className="real__bar" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="real__screen">
                {near &&
                  layers.map((i) => (
                    <div key={`${device}-${i}`} className="real__shot" data-current={i === cycle.index ? "" : undefined}>
                      <Img
                        src={device === "desktop" ? TOUR[i].slide.desktop : TOUR[i].slide.mobile}
                        alt={i === cycle.index ? `${TOUR[i].slide.name}, the full page on a ${device === "desktop" ? "computer" : "phone"}` : ""}
                        sizes={device === "desktop" ? "(min-width: 1024px) 52rem, 92vw" : "18rem"}
                        className="real__page"
                      />
                    </div>
                  ))}
              </div>
            </div>
            <div role="group" aria-label="Screen size" className="real__devices">
              <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>
                <Desktop className="size-4" />
                Desktop
              </button>
              <button type="button" aria-pressed={device === "phone"} onClick={() => setDevice("phone")}>
                <Phone className="size-4" />
                Phone
              </button>
            </div>
          </div>

          <div className="real__info">
            <div key={at.slide.key + at.need.id} className="real__facts">
              <p className="real__platform group">
                <BrandIcon name={at.slide.mark} className="size-4" />
                {at.slide.platform}
              </p>
              <h3 className="real__name">{at.slide.name}</h3>
              <ul className="real__built">
                {at.slide.built.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              {at.need.note && <p className="real__note">{at.need.note}</p>}
              <p className="real__links">
                {at.slide.live && (
                  <a href={at.slide.live} target="_blank" rel="noopener noreferrer" className="real__live" data-cursor="link">
                    Open live
                    <External className="size-4" />
                  </a>
                )}
                {at.slide.caseHref && (
                  <TransitionLink href={at.slide.caseHref} className="real__case">
                    View the case
                  </TransitionLink>
                )}
              </p>
            </div>
            {at.need.slides.length > 1 && (
              <ul className="real__picks" aria-label="Projects of this kind">
                {at.need.slides.map((s, i) => (
                  <li key={s.key}>
                    <button type="button" aria-pressed={i === at.s} onClick={() => cycle.select(cycle.index - at.s + i)}>
                      {s.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {cycle.auto && (
              <span
                key={cycle.index}
                aria-hidden="true"
                className="real__timer"
                style={{ "--cycle": `${INTERVAL}s`, animationPlayState: cycle.running ? "running" : "paused" } as CSSProperties}
                onAnimationEnd={cycle.next}
              />
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
