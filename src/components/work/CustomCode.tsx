import BrandIcon from "@/components/icons/BrandIcon";
import { External } from "@/components/icons/ui";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { delivery, formatCount } from "@/lib/stats";
import { services } from "@/lib/work";
import DeviceStage from "./DeviceStage";

const entry = services.find((s) => s.id === "custom-code-vibe-coding");
const REPO = "https://github.com/MoHisham200/portfolio-2026";

const STACK = [
  ["nextjs", "Next.js"],
  ["react", "React"],
  ["typescript", "TypeScript"],
  ["tailwind", "Tailwind CSS"],
  ["gsap", "GSAP"],
  ["claudecode", "Claude Code"],
] as const;

/**
 * Custom code and vibe coding: this very site on a laptop and a phone as the
 * example, the stack it is built with, and what gets built, as a ruled list.
 */
export default function CustomCode() {
  if (!entry) return null;
  return (
    <section id="custom-code" data-scene="rain" aria-labelledby="custom-title" className="work-anchor border-t border-line py-(--section-y)">
      <Container>
        <div className="grid gap-5 md:grid-cols-12 md:items-end md:gap-6">
          <h2 id="custom-title" className="text-4xl md:col-span-7">
            {entry.title}
          </h2>
          <div className="flex flex-col gap-3 md:col-span-5">
            <p className="max-w-[44ch] text-muted">{entry.summary}</p>
            <p className="font-mono text-xs text-subtle tabular-nums">{formatCount(delivery("custom").count)} delivered</p>
          </div>
        </div>

        <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:gap-6">
          <figure className="lg:col-span-7">
            <DeviceStage
              accent="#b9f26b"
              second="#b9f26b"
              desktop={{ src: "/showcase/this-site/desktop-800.webp", alt: "This portfolio's home page on a laptop" }}
              mobile={{ src: "/showcase/this-site/mobile-400.webp", alt: "This portfolio's home page on a phone" }}
            />
            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <span className="text-muted">This site, designed and vibe coded by me</span>
              <a
                href={REPO}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open ↗"
                className="group inline-flex min-h-11 items-center gap-2 font-medium"
              >
                <BrandIcon name="github" className="size-4" />
                <span className="link-draw">View the source</span>
                <External className="size-4" />
              </a>
            </figcaption>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-3 border-t border-line pt-5 font-mono text-xs text-muted" aria-label="Stack">
              {STACK.map(([icon, label]) => (
                <li key={icon} className="group inline-flex items-center gap-2">
                  <BrandIcon name={icon} className="size-4" />
                  {label}
                </li>
              ))}
            </ul>
          </figure>

          <div className="lg:col-span-5">
            <dl className="border-t border-line">
              {entry.offerings.map((o) => (
                <div key={o.title} className="border-b border-line py-4">
                  <dt className="font-medium">{o.title}</dt>
                  <dd className="mt-1 max-w-[52ch] text-sm text-muted">{o.body}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <Button href="/contact" arrow>
                Tell me what you need built
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
