import type { CSSProperties, ReactNode } from "react";
import type { Route } from "./+types/page";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import TransitionLink from "@/components/transition/TransitionLink";
import Img from "@/components/media/Img";
import CaseDevices from "@/components/work/CaseDevices";
import NextCase from "@/components/work/NextCase";
import PlatformMark from "@/components/work/PlatformMark";
import { ArrowLeft, ArrowRight, External } from "@/components/icons/ui";
import ProjectName from "@/components/work/ProjectName";
import NotFound from "@/app/not-found";
import { arabic } from "@/lib/arabic-font";
import { pageMeta } from "@/lib/metadata";
import { builtOn, getProject, heroTheme, hostOf, neighbours, platformLabel } from "@/lib/work";

/*
 * Every project in data/projects.json is prerendered at build time
 * (react-router.config.ts). An unknown slug renders the 404 page.
 */
export function meta({ params }: Route.MetaArgs) {
  const p = getProject(params.slug);
  if (!p) return pageMeta({ title: "Page not found", noindex: true });
  return pageMeta({
    title: p.name,
    description: p.description,
    path: `/work/${p.slug}`,
    image: { url: p.ogImage, width: 1200, height: 630, alt: `${p.name}, ${platformLabel(p)} ${p.industry.toLowerCase()} site` },
  });
}

/**
 * A case study in the client's colours: name and live link on a ground made from
 * the brand's darkest colour, the home page on a desktop and a phone (scroll them),
 * the facts, what was built, the palette and fonts, then the next project.
 */
export default function ProjectPage({ params }: Route.ComponentProps) {
  const p = getProject(params.slug);
  if (!p) return <NotFound />;

  const theme = heroTheme(p);
  const { prev, next } = neighbours(p.slug);
  const label = platformLabel(p);
  const host = hostOf(p.url);
  const nextTheme = heroTheme(next);

  const facts: { term: string; value: ReactNode }[] = [
    {
      term: "Platform",
      value: (
        <span className="group flex items-center gap-2">
          <PlatformMark name={label} />
          {label}
        </span>
      ),
    },
    { term: "Industry", value: p.industry },
    { term: "Market", value: p.country },
  ];

  return (
    <>
      <div className="relative z-10 bg-bg">
        <section
          aria-labelledby="case-title"
          className="relative isolate overflow-hidden pt-24 pb-10 md:pt-28"
          style={{
            background: `radial-gradient(70% 70% at 88% 8%, color-mix(in oklab, ${theme.glow} 34%, transparent), transparent 70%), radial-gradient(60% 60% at 0% 100%, color-mix(in oklab, ${theme.glow2} 18%, transparent), transparent 70%), ${theme.ground}`,
          }}
        >
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-bg" />
          <Container>
            <TransitionLink
              href="/work"
              kind="back"
              className="group inline-flex min-h-10 items-center gap-2 text-sm text-text/80 transition-colors hover:text-text"
            >
              <ArrowLeft className="size-3.5" />
              <span className="link-draw">All work</span>
            </TransitionLink>

            <div className="mt-5 grid gap-6 md:grid-cols-12 md:items-end">
              <h1 id="case-title" className="text-[clamp(2.75rem,1.4rem+4.6vw,5.75rem)] leading-[0.98] wrap-break-word md:col-span-7">
                {p.nameAr && (
                  <span lang="ar" dir="rtl" className={`${arabic.className} mb-2 block w-fit text-[0.62em] leading-[1.25] font-semibold`}>
                    {p.nameAr}
                  </span>
                )}
                <span className="block">{p.name}</span>
              </h1>
              <div className="flex flex-col items-start gap-5 md:col-span-5">
                <p className="max-w-[48ch] text-text/85">{p.description}</p>
                <Button href={p.url} data-cursor="open ↗" className="!shadow-md" style={{ background: theme.button, color: theme.ink }}>
                  Open live site
                  <External className="ml-2 inline size-4" />
                </Button>
              </div>
            </div>

            <div className="mt-8 md:mt-10">
              <CaseDevices
                name={p.name}
                host={host}
                desktop={{ fold: p.images.desktop, full: p.images.desktopFull }}
                mobile={{ fold: p.images.mobile, full: p.images.mobileFull }}
              />
              <p className="mt-4 text-sm text-text/70">Scroll inside the screens to see the whole page</p>
            </div>
          </Container>
        </section>

        <Container>
          <dl className="case-facts" style={{ "--facts": facts.length } as CSSProperties}>
            {facts.map((f) => (
              <div key={f.term}>
                <dt className="text-sm text-subtle">{f.term}</dt>
                <dd className="mt-2 text-lg">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Container>

        <section aria-labelledby="built-title" className="py-(--section-y)">
          <Container className="grid gap-12 md:grid-cols-12 md:gap-6">
            <div className="md:col-span-7">
              <h2 id="built-title" className="text-3xl">
                What I built
              </h2>
              <ul className="mt-6 border-t border-line">
                {builtOn(p).map((line) => (
                  <li key={line} className="flex gap-4 border-b border-line py-4">
                    <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0" style={{ background: theme.button }} />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <dl className="grid content-start gap-8 md:col-span-4 md:col-start-9">
              <div>
                <dt className="text-sm text-subtle">Brand colours</dt>
                <dd className="mt-3">
                  <ul className="flex flex-wrap gap-3">
                    {p.brand.colors.map((c) => (
                      <li key={c} className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="size-9 rounded-md shadow-[inset_0_0_0_1px_var(--device-edge)]"
                          style={{ background: c }}
                        />
                        <span className="font-mono text-xs text-muted">{c}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              {p.brand.fonts.length > 0 && (
                <div>
                  <dt className="text-sm text-subtle">Fonts on the site</dt>
                  <dd className="mt-2">{p.brand.fonts.join(", ")}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-subtle">Live site</dt>
                <dd className="mt-2">
                  <a href={p.url} target="_blank" rel="noopener noreferrer" data-cursor="open ↗" className="group -my-3 inline-flex min-h-11 items-center">
                    <span className="link-draw wrap-anywhere">{host}</span>
                  </a>
                </dd>
              </div>
            </dl>
          </Container>
        </section>
      </div>

      <NextCase next={`/work/${next.slug}`} prev={`/work/${prev.slug}`}>
        <div
          className="flex min-h-[min(34rem,70svh)] flex-col justify-center border-t border-line py-14"
          style={{ background: `radial-gradient(70% 100% at 100% 50%, color-mix(in oklab, ${nextTheme.glow} 32%, transparent), transparent 70%), ${nextTheme.ground}` }}
        >
          <Container>
            <TransitionLink
              href={`/work/${next.slug}`}
              kind="swipe"
              data-cursor="next case"
              className="group grid items-center gap-8 md:grid-cols-12"
            >
              <span className="flex min-w-0 flex-col gap-4 md:col-span-6">
                <span className="text-sm text-text/70">Next project</span>
                <span className="font-display text-4xl font-bold tracking-[-0.02em] wrap-break-word">
                  <ProjectName name={next.name} nameAr={next.nameAr} arClassName="font-semibold" />
                </span>
                <span className="flex items-center gap-3 text-text/80">
                  {platformLabel(next)}, {next.industry}
                  <ArrowRight className="size-5 transition-transform duration-300 ease-out group-hover:translate-x-2" />
                </span>
              </span>
              <span className="zoom relative block aspect-[16/10] overflow-hidden rounded-lg shadow-lg md:col-span-5 md:col-start-8">
                <Img src={next.thumbs.desktop} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover object-top" />
              </span>
            </TransitionLink>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
              <TransitionLink href={`/work/${prev.slug}`} kind="back" className="group inline-flex min-h-11 items-center gap-2 text-sm text-text/70 hover:text-text">
                <ArrowLeft className="size-3.5" />
                <span className="link-draw">Previous: {prev.name}</span>
              </TransitionLink>
              <p className="next-case__hint text-sm text-text/60">
                Swipe for the next project, or use <kbd>←</kbd> <kbd>→</kbd>
              </p>
            </div>
          </Container>
        </div>
      </NextCase>
    </>
  );
}
