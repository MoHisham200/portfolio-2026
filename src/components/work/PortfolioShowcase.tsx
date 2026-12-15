import BrandIcon from "@/components/icons/BrandIcon";
import { External } from "@/components/icons/ui";
import Button from "@/components/ui/Button";
import ChapterHead from "./ChapterHead";
import { brandTint, showcase } from "@/lib/work";
import DeviceStage from "./DeviceStage";

const BUILT_WITH = [
  ["html5", "HTML"],
  ["css", "CSS"],
  ["javascript", "JavaScript"],
] as const;

/**
 * Work chapter. Portfolio sites as a service: each one in its own identity on a laptop and a
 * phone, side by side like the project gallery, with a live link when deployed.
 */
export default function PortfolioShowcase() {
  return (
    <section id="portfolios" aria-labelledby="portfolios-title" className="work-chapter">
      <ChapterHead id="portfolios" mark={<BrandIcon name="html5" className="size-6" />} title="Portfolio sites">
        One site that shows your work and gets you contacted, designed around the person. Hand-coded in{" "}
        {BUILT_WITH.map(([, label]) => label).join(", ").replace(/, ([^,]*)$/, " and $1")}.
      </ChapterHead>

        <ul className="work-grid">
          {showcase.map((s) => {
            const tint = brandTint(s);
            return (
              <li key={s.slug} className="flex flex-col">
                <DeviceStage
                  accent={tint.accent}
                  second={tint.second}
                  sizes="(min-width: 768px) 38vw, 82vw"
                  desktop={{ src: s.thumbs.desktop, alt: `${s.name}'s portfolio on a laptop`, full: s.thumbs.desktopFull }}
                  mobile={{ src: s.thumbs.mobile, alt: `${s.name}'s portfolio on a phone`, full: s.images.mobileFull }}
                />
                <h3 className="mt-5 font-display text-2xl leading-tight font-bold tracking-[-0.01em]">{s.name}</h3>
                <p className="mt-1 text-sm text-muted">{s.profession}</p>
                <p className="mt-3 max-w-[52ch] text-muted">{s.description}</p>
                <div className="mt-auto pt-3">
                  {s.url ? (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="open ↗"
                      className="group inline-flex min-h-11 items-center gap-2 font-medium"
                    >
                      <span className="link-draw">Open live site</span>
                      <External className="size-4" />
                      <span className="sr-only">of {s.name} (new tab)</span>
                    </a>
                  ) : (
                    <p className="flex min-h-11 items-center text-sm text-subtle">Live link coming soon</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-14 flex flex-col items-start gap-5 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[30ch] font-display text-2xl font-bold tracking-[-0.01em]">
            Doctor, lawyer, designer, photographer?
          </p>
          <Button href="/contact" variant="ghost" arrow>
            Ask for a portfolio
          </Button>
        </div>
    </section>
  );
}
