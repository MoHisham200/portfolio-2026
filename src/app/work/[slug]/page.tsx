import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import TransitionLink from "@/components/transition/TransitionLink";
import DeviceShowcase from "@/components/work/DeviceShowcase";
import NextCase from "@/components/work/NextCase";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { ArrowLeft, ArrowRight, External } from "@/components/icons/ui";
import ProjectName from "@/components/work/ProjectName";
import { arabic } from "@/lib/arabic-font";
import { pageMetadata } from "@/lib/metadata";
import { brandTint, getProject, heroTheme, hostOf, neighbours, platformLabel, projects } from "@/lib/work";

/*
 * Every block on this page is the project's own (name, colours, screenshots), so
 * there is no shared shell worth prefetching across projects; the page transition
 * covers the navigation. Each page is still prerendered from generateStaticParams.
 */
export const instant = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return pageMetadata({
    title: p.name,
    description: p.description,
    path: `/work/${p.slug}`,
    image: { url: p.ogImage, width: 1200, height: 630, alt: `${p.name}, ${platformLabel(p)} ${p.industry.toLowerCase()} site` },
  });
}

/**
 * A project in its own colours: a hero on a ground made from the brand's darkest
 * colour, the full pages in a browser and a phone (scrubbed), what the business
 * is and what was delivered, its palette and fonts, then the next project. The
 * hero screenshot is where a project card's image lands ([data-shared-target]).
 */
export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const theme = heroTheme(p);
  const tint = brandTint(p);
  const { prev, next } = neighbours(p.slug);
  const label = platformLabel(p);
  const host = hostOf(p.url);
  const brand = brandFor(label);
  const nextTheme = heroTheme(next);

  return (
    <>
      <div className="relative z-10 bg-bg">
      <section
        className="relative isolate overflow-hidden pt-28 pb-[clamp(2.5rem,7vh,5rem)] md:pt-36"
        style={
          {
            background: `radial-gradient(70% 90% at 88% 8%, color-mix(in oklab, ${theme.glow} 34%, transparent), transparent 70%), radial-gradient(60% 70% at 0% 100%, color-mix(in oklab, ${theme.glow2} 18%, transparent), transparent 70%), ${theme.ground}`,
          } as CSSProperties
        }
      >
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-bg" />
        <Container className="grid gap-x-8 gap-y-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 lg:self-end">
            <TransitionLink
              href="/work"
              kind="back"
              className="group inline-flex min-h-10 items-center gap-2 text-sm text-text/80 transition-colors hover:text-text"
            >
              <ArrowLeft className="size-3.5" />
              <span className="link-draw">All work</span>
            </TransitionLink>

            <h1 className="mt-5 text-4xl wrap-break-word">
              {p.nameAr && (
                <span lang="ar" dir="rtl" className={`${arabic.className} mb-2 block w-fit text-[0.62em] leading-[1.25] font-semibold`}>
                  {p.nameAr}
                </span>
              )}
              <span className="block">{p.name}</span>
            </h1>
          </div>

          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1"
          >
            <div data-shared-target data-tilt className="device-browser device-browser--static">
              <div className="device-browser__bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span className="ml-2 truncate font-mono text-xs leading-none text-subtle">{host}</span>
              </div>
              <div className="device-browser__screen zoom">
                <Image
                  src={p.images.desktop}
                  alt={`${p.name}, desktop home page`}
                  fill
                  sizes="(min-width: 1440px) 780px, (min-width: 1024px) 55vw, calc(100vw - 2.5rem)"
                  loading="eager"
                  fetchPriority="high"
                  className="object-cover object-top"
                />
              </div>
            </div>
            <span className="sr-only">Open {host} in a new tab</span>
          </a>

          <div className="lg:col-span-5 lg:self-start">
            <p className="max-w-[48ch] text-lg text-text/80">{p.description}</p>
            <div className="mt-6">
              <Button href={p.url} className="!shadow-md" style={{ background: theme.button, color: theme.ink } as CSSProperties}>
                Visit live site
                <External className="ml-2 inline size-4" />
              </Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2 font-mono text-xs" aria-label="Project facts">
              {[label, p.industry, p.country].map((f, i) => (
                <li key={f} className="group inline-flex min-h-8 items-center gap-2 rounded-full bg-black/25 px-3 text-text/85 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]">
                  {i === 0 && brand && <BrandIcon name={brand} className="size-3.5" />}
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <DeviceShowcase
        name={p.name}
        host={host}
        accent={tint.accent}
        desktop={{ full: p.images.desktopFull, small: p.thumbs.desktopFull }}
        mobile={{ full: p.images.mobileFull }}
      />

      <section aria-labelledby="details-title" className="py-(--section-y)">
        <Container className="grid gap-12 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-6">
            <h2 id="details-title" className="text-3xl">
              The project
            </h2>
            <p className="mt-6 max-w-[56ch] text-muted">{p.description}</p>
            <h3 className="mt-12 font-mono text-xs text-subtle">What I delivered</h3>
            <ul className="mt-4 border-t border-line">
              {p.delivered.map((d) => (
                <li key={d} className="flex items-center gap-4 border-b border-line py-4">
                  <span aria-hidden="true" className="size-1.5 shrink-0" style={{ background: "var(--accent)" }} />
                  {d}
                </li>
              ))}
            </ul>
          </div>

          <dl className="grid content-start gap-x-6 gap-y-8 sm:grid-cols-2 md:col-span-5 md:col-start-8">
            <div>
              <dt className="font-mono text-xs text-subtle">Platform</dt>
              <dd className="mt-2">{label}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-subtle">Industry</dt>
              <dd className="mt-2">{p.industry}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-subtle">Market</dt>
              <dd className="mt-2">{p.country}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-subtle">Live site</dt>
              <dd className="mt-2">
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="link-draw wrap-anywhere">
                  {host}
                </a>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-mono text-xs text-subtle">Brand colours</dt>
              <dd className="mt-3">
                <ul className="flex flex-wrap gap-3">
                  {p.brand.colors.map((c) => (
                    <li key={c} className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="size-9 rounded-md shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]"
                        style={{ background: c }}
                      />
                      <span className="font-mono text-xs text-muted uppercase">{c}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            {p.brand.fonts.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="font-mono text-xs text-subtle">Fonts on the site</dt>
                <dd className="mt-2">{p.brand.fonts.join(", ")}</dd>
              </div>
            )}
          </dl>
        </Container>
      </section>

      </div>

      <NextCase>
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
                <Image src={next.thumbs.desktop} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover object-top" />
              </span>
            </TransitionLink>
            <p className="mt-10">
              <TransitionLink href={`/work/${prev.slug}`} kind="back" className="group inline-flex min-h-11 items-center gap-2 text-sm text-text/70 hover:text-text">
                <ArrowLeft className="size-3.5" />
                <span className="link-draw">Previous: {prev.name}</span>
              </TransitionLink>
            </p>
          </Container>
        </div>
      </NextCase>
    </>
  );
}
