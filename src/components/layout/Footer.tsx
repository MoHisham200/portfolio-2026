import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Magnetic from "@/components/ui/Magnetic";
import BackToTop from "./BackToTop";
import CairoClock from "./CairoClock";
import Year from "./Year";
import { site, socials } from "@/lib/site";

function ExternalArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-3.5 opacity-50 transition-[transform,opacity] duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M5 11l6-6M6 5h5v5" strokeLinecap="square" />
    </svg>
  );
}

export default function Footer() {
  const whatsapp = socials.find((s) => s.label === "WhatsApp")!;
  const elsewhere = socials.filter((s) => s.label !== "WhatsApp");

  return (
    <footer className="relative border-t border-line bg-surface-1">
      <Container className="pt-(--section-y) pb-8">
        {/* Statement CTA */}
        <div className="flex flex-col gap-10 border-b border-line pb-16 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-[14ch] text-4xl">
            Got a store that should sell more? <span className="text-muted">Let&apos;s build it.</span>
          </h2>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Magnetic>
              <Button href="/contact" size="lg" arrow>
                Start a project
              </Button>
            </Magnetic>
            <Button href={whatsapp.href} variant="ghost" size="lg">
              WhatsApp me
            </Button>
          </div>
        </div>

        {/* Details */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs font-normal tracking-normal text-subtle">Email</h3>
            <a
              href={`mailto:${site.email}`}
              className="group inline-flex min-h-11 items-center gap-2 break-all text-lg text-text decoration-accent hover:underline"
            >
              {site.email}
            </a>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs font-normal tracking-normal text-subtle">Elsewhere</h3>
            <ul className="flex flex-col">
              {[whatsapp, ...elsewhere].map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-11 items-center gap-1.5 text-muted transition-colors duration-200 hover:text-text"
                  >
                    {s.label}
                    <ExternalArrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-mono text-xs font-normal tracking-normal text-subtle">Local time</h3>
            <p className="flex min-h-11 items-center gap-3 text-lg">
              <CairoClock />
              <span className="text-sm text-muted">Cairo, GMT+2</span>
            </p>
            <p className="text-sm text-muted">Based in Egypt, working remote.</p>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            <h3 className="font-mono text-xs font-normal tracking-normal text-subtle">Page</h3>
            <BackToTop />
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-6 text-sm text-subtle sm:flex-row sm:justify-between">
          <p>
            © <Year /> {site.name}
          </p>
          <p className="font-mono text-xs">Built with Next.js, GSAP and Lenis</p>
        </div>
      </Container>
    </footer>
  );
}
