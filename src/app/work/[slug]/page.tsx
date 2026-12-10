import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import TransitionLink from "@/components/transition/TransitionLink";
import DeviceShowcase from "@/components/work/DeviceShowcase";
import ProjectName from "@/components/work/ProjectName";
import { arabic } from "@/lib/arabic-font";
import { pageMetadata } from "@/lib/metadata";
import { brandTint, getProject, heroTheme, hostOf, neighbours, platformLabel, projects } from "@/lib/work";

/*
 * Every block on this page is the project's own (name, colours, screenshots), so
 * there is no shared shell worth prefetching across projects; the route curtain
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
 * is and what was delivered, its palette and fonts, then the next project.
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

  return (
    <>
      <section
        className="relative isolate flex min-h-[78svh] items-end overflow-hidden pt-32 pb-[clamp(2.5rem,7vh,5rem)]"
        style={
          {
            background: `radial-gradient(70% 90% at 88% 8%, color-mix(in oklab, ${theme.glow} 34%, transparent), transparent 70%), radial-gradient(60% 70% at 0% 100%, color-mix(in oklab, ${theme.glow2} 18%, transparent), transparent 70%), ${theme.ground}`,
          } as CSSProperties
        }
      >
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-bg" />
        <Container>
          <TransitionLink
            href="/work"
            className="group inline-flex min-h-10 items-center gap-2 font-mono text-xs text-text/80 transition-colors hover:text-text"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M13 8H3M7 4 3 8l4 4" strokeLinecap="square" />
            </svg>
            ~/work
          </TransitionLink>

          <h1 className="mt-8 max-w-[18ch] text-display">
            {p.nameAr && (
              <span lang="ar" dir="rtl" className={`${arabic.className} mb-2 block w-fit text-[0.62em] leading-[1.25] font-semibold`}>
                {p.nameAr}
              </span>
            )}
            <span className="block">{p.name}</span>
          </h1>

          <div className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[56ch] text-lg text-text/80">{p.description}</p>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Button
                href={p.url}
                arrow
                className="!shadow-md"
                style={{ background: theme.button, color: theme.ink } as CSSProperties}
              >
                Visit live site
              </Button>
            </div>
          </div>

          <ul className="mt-10 flex flex-wrap gap-2 font-mono text-xs" aria-label="Project facts">
            {[label, p.industry, p.country, host].map((f) => (
              <li key={f} className="inline-flex min-h-8 items-center rounded-full bg-black/25 px-3 text-text/85 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]">
                {f}
              </li>
            ))}
          </ul>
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

      <nav aria-label="More projects" className="border-t border-line bg-surface-1 py-(--section-y)">
        <Container>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              { p: prev, dir: "Previous" },
              { p: next, dir: "Next" },
            ].map(({ p: n, dir }) => (
              <TransitionLink
                key={dir}
                href={`/work/${n.slug}`}
                className="group relative flex items-center gap-4 overflow-hidden rounded-xl bg-surface-2 p-4 shadow-[inset_0_0_0_1px_var(--line)] transition-[transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--line-strong)] active:scale-[0.99] md:p-5 lg:gap-5"
              >
                <span className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-md sm:w-32 md:w-28 lg:w-44">
                  <Image
                    src={n.thumbs.desktop}
                    alt=""
                    fill
                    sizes="176px"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </span>
                <span className="flex min-w-0 flex-col gap-1.5">
                  <span className="font-mono text-xs text-subtle">{dir}</span>
                  <span className="font-display text-xl leading-tight font-bold wrap-anywhere">
                    <ProjectName name={n.name} nameAr={n.nameAr} arClassName="font-semibold" />
                  </span>
                  <span className="text-sm text-muted">{platformLabel(n)}</span>
                </span>
              </TransitionLink>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Button href="/work" variant="ghost" arrow>
              Back to all work
            </Button>
          </div>
        </Container>
      </nav>
    </>
  );
}
