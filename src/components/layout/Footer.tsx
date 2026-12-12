import Container from "@/components/ui/Container";
import CopyEmail from "@/components/ui/CopyEmail";
import TransitionLink from "@/components/transition/TransitionLink";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { Copy } from "@/components/icons/ui";
import { ServiceBand } from "@/components/ui/Bands";
import BackToTop from "./BackToTop";
import FooterCta from "./FooterCta";
import Wordmark from "./Wordmark";
import Year from "./Year";
import { nav, site, socials } from "@/lib/site";
import { deliveryPlatforms } from "@/lib/platforms";
import { workHref } from "@/lib/work";

const rowClass = "group flex min-h-10 items-center gap-3 text-muted transition-colors duration-200 hover:text-text";

function Heading({ children }: { children: string }) {
  return <h2 className="mb-3 font-sans text-sm font-semibold tracking-normal text-text">{children}</h2>;
}

/**
 * The footer: the closing call (FooterCta), a band of what the work is, then the
 * sheet with the pages, the work by platform and the ways to reach me, the name
 * as wide as the page and one quiet row.
 */
export default function Footer() {
  return (
    <footer className="relative">
      <FooterCta />
      <ServiceBand className="border-y border-line" />

      <div className="bg-surface-1">
        <Container className="pt-[clamp(3rem,6vw,5rem)] pb-6">
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-12">
            <nav aria-label="Footer" className="lg:col-span-3">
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

            <nav aria-label="Work by platform" className="lg:col-span-4">
              <Heading>Work by platform</Heading>
              <ul className="grid gap-x-6 sm:grid-cols-2">
                {deliveryPlatforms.map((d) => (
                  <li key={d.id}>
                    <TransitionLink href={workHref(d.id)} className={rowClass}>
                      <BrandIcon name={d.id === "custom" ? "claudecode" : d.id} className="size-4" />
                      <span className="link-draw">{d.short}</span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="col-span-2 lg:col-span-5">
              <Heading>Contact</Heading>
              <CopyEmail className="group flex min-h-11 max-w-full items-center gap-3 text-left text-lg break-all">
                <span className="link-draw [--link-line:var(--accent)]">{site.email}</span>
                <Copy className="size-4 text-subtle group-hover:text-accent" />
              </CopyEmail>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="group mt-1 flex min-h-11 items-center gap-3 text-muted hover:text-text">
                <BrandIcon name="whatsapp" className="size-4" />
                <span className="link-draw">WhatsApp {site.phone}</span>
              </a>
              <ul className="mt-4 flex flex-wrap gap-2">
                {socials
                  .filter((s) => s.label !== "WhatsApp") // already a line of its own above
                  .map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor={`${s.label} ↗`}
                      className="social-btn group"
                    >
                      <BrandIcon name={brandFor(s.label)!} label={s.label} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-[clamp(3rem,6vw,5rem)]">
            <Wordmark />
          </div>

          <div className="mt-6 flex flex-col gap-x-8 gap-y-2 border-t border-line pt-4 text-sm text-subtle md:flex-row md:items-center">
            <p>
              © <Year /> {site.name}
            </p>
            <p className="md:mr-auto">Built with React · Vite · GSAP · Lenis</p>
            <BackToTop />
          </div>
        </Container>
      </div>
    </footer>
  );
}
