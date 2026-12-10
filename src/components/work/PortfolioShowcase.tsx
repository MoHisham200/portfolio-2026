import Image from "next/image";
import type { CSSProperties } from "react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { brandTint, hostOf, showcase } from "@/lib/work";

/**
 * Portfolio sites as a service: each one in its own identity (its colours wash
 * the media box, as on the project cards), desktop + phone frames, its palette
 * and fonts, and a live link when the site is deployed.
 */
export default function PortfolioShowcase() {
  return (
    <section data-scene="grid-calm" aria-labelledby="portfolios-title" className="border-t border-line py-(--section-y)">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs text-subtle">~/portfolio</p>
            <h2 id="portfolios-title" className="mt-4 max-w-[14ch] text-4xl">
              Portfolios for any profession.
            </h2>
          </div>
          <p className="max-w-[44ch] text-muted">
            One site that shows your work and gets you contacted. Each is designed around the person, so no two
            look alike.
          </p>
        </div>

        <ul className="mt-12 flex flex-col gap-16 md:mt-20 md:gap-24">
          {showcase.map((s, i) => {
            const tint = brandTint(s);
            const flip = i % 2 === 1;
            return (
              <li
                key={s.slug}
                className="work-card grid items-center gap-8 md:grid-cols-12 md:gap-10"
                style={{ "--brand": tint.accent, "--brand-2": tint.second } as CSSProperties}
              >
                <div data-tilt className={`work-card__media zoom aspect-[16/11] md:col-span-7 ${flip ? "md:order-2" : ""}`}>
                  <div className="device-browser z-[1]" style={{ left: "6%", top: "11%", width: "76%" }}>
                    <div className="device-browser__bar" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <span className="ml-2 truncate font-mono text-[10px] leading-none text-subtle">
                        {s.url ? hostOf(s.url) : `${s.slug}.local`}
                      </span>
                    </div>
                    <div className="device-browser__screen">
                      <Image
                        src={s.thumbs.desktop}
                        alt={`${s.name}'s portfolio on desktop`}
                        fill
                        sizes="(min-width: 768px) 44vw, 80vw"
                        className="object-cover object-top"
                      />
                    </div>
                  </div>
                  <div className="device-phone z-[2]" style={{ right: "6%", top: "26%", width: "18%" }}>
                    <div className="device-phone__screen">
                      <Image
                        src={s.thumbs.mobile}
                        alt={`${s.name}'s portfolio on a phone`}
                        fill
                        sizes="(min-width: 768px) 11vw, 22vw"
                        className="object-cover object-top"
                      />
                    </div>
                  </div>
                </div>

                <div className={`flex flex-col gap-5 md:col-span-5 ${flip ? "md:order-1" : ""}`}>
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-muted">
                    <span aria-hidden="true" className="size-1.5 rounded-[1px]" style={{ background: "var(--brand-lit)" }} />
                    {s.profession}
                  </p>
                  <h3 className="font-display text-3xl leading-tight font-bold tracking-[-0.02em]">{s.name}</h3>
                  <p className="max-w-[46ch] text-muted">{s.description}</p>

                  <dl className="mt-1 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    <div>
                      <dt className="font-mono text-xs text-subtle">Palette</dt>
                      <dd className="mt-2 flex gap-1.5">
                        {s.brand.colors.map((c) => (
                          <span
                            key={c}
                            title={c}
                            className="size-5 rounded-[5px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]"
                            style={{ background: c }}
                          />
                        ))}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-xs text-subtle">Fonts</dt>
                      <dd className="mt-2 text-text">{s.brand.fonts.join(", ")}</dd>
                    </div>
                  </dl>

                  <div className="mt-2">
                    {s.url ? (
                      <Button href={s.url} variant="ghost" arrow>
                        Visit live site
                      </Button>
                    ) : (
                      <p className="font-mono text-xs text-subtle">Live link coming soon</p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-16 flex flex-col items-start gap-5 border-t border-line pt-10 md:mt-24 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[30ch] font-display text-2xl font-bold tracking-[-0.01em]">
            Doctor, lawyer, designer, photographer?
          </p>
          <Button href="/contact" arrow>
            Need a portfolio? Let&apos;s talk
          </Button>
        </div>
      </Container>
    </section>
  );
}
