import Container from "@/components/ui/Container";
import CopyEmail from "@/components/ui/CopyEmail";
import TransitionLink from "@/components/transition/TransitionLink";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { Copy, External } from "@/components/icons/ui";
import BackToTop from "./BackToTop";
import CairoClock from "./CairoClock";
import FooterStatement from "./FooterStatement";
import Wordmark from "./Wordmark";
import Year from "./Year";
import { nav, site, socials } from "@/lib/site";
import { deliveries, formatCount, totals } from "@/lib/stats";

const REPO = "https://github.com/MoHisham200/portfolio-2026";
const rowClass = "group flex min-h-10 items-center gap-3 text-muted transition-colors duration-200 hover:text-text";

function Heading({ children }: { children: string }) {
  return <h3 className="mb-3 font-sans text-sm font-semibold tracking-normal text-text">{children}</h3>;
}

export default function Footer() {
  return (
    <footer className="relative">
      <FooterStatement />

      <div className="rounded-t-[clamp(1.25rem,3vw,2.5rem)] border-t border-line bg-surface-1">
        <Container className="pt-[clamp(3rem,6vw,5rem)] pb-6">
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12">
            <nav aria-label="Footer" className="lg:col-span-2">
              <Heading>Pages</Heading>
              <ul>
                {nav.map((n) => (
                  <li key={n.href}>
                    <TransitionLink href={n.href} className={rowClass}>
                      <span className="link-draw">{n.label}</span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Work by platform" className="lg:col-span-3">
              <Heading>{`${totals.sitesLabel} delivered`}</Heading>
              <ul>
                {deliveries.map((d) => (
                  <li key={d.id}>
                    <TransitionLink href={`/work?platform=${d.id}`} className={rowClass}>
                      <BrandIcon name={d.id === "custom" ? "claudecode" : d.id} className="size-4" />
                      <span className="link-draw">{d.short}</span>
                      <span className="font-mono text-xs text-subtle tabular-nums">{formatCount(d.count)}</span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="col-span-2 lg:col-span-4">
              <Heading>Contact</Heading>
              <CopyEmail className="group flex min-h-11 max-w-full items-center gap-3 text-left text-lg break-all">
                <span className="link-draw [--link-line:var(--accent)]">{site.email}</span>
                <Copy className="size-4 text-subtle group-hover:text-accent" />
              </CopyEmail>
              <ul className="mt-3 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor={`${s.label} ↗`}
                      className="group flex size-11 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--line-strong)]"
                    >
                      <BrandIcon name={brandFor(s.label)!} label={s.label} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 lg:col-span-3">
              <Heading>Cairo, right now</Heading>
              <p className="font-display text-4xl leading-none font-bold">
                <CairoClock />
              </p>
              <p className="mt-3 text-muted">GMT+2, replies within 24h</p>
              <p className="text-muted">Based in Egypt, working remote</p>
            </div>
          </div>

          <div className="mt-[clamp(3rem,6vw,5rem)]">
            <Wordmark />
          </div>

          <div className="mt-6 flex flex-col gap-x-8 gap-y-2 border-t border-line pt-4 text-sm text-subtle md:flex-row md:items-center">
            <p>
              © <Year /> {site.name}
            </p>
            <p className="font-mono text-xs md:mr-auto">
              built with Next.js · GSAP · Lenis<span className="max-sm:hidden"> —</span>{" "}
              <a href={REPO} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 py-2 text-muted hover:text-text max-sm:flex">
                <span className="link-draw">view source</span>
                <External className="size-3" />
              </a>
            </p>
            <BackToTop />
          </div>
        </Container>
      </div>
    </footer>
  );
}
