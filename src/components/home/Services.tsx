import Container from "@/components/ui/Container";
import GlassPanel from "@/components/ui/GlassPanel";
import Tag from "@/components/ui/Tag";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";

const services = [
  {
    path: "~/stores",
    title: "Stores on the platform you already use",
    body: "Setup, theme work, product structure and a checkout that does not leak buyers. Arabic and English storefronts.",
    tags: ["Salla", "Zid", "Shopify", "EasyOrder", "Rekaz"],
    wide: true,
  },
  {
    path: "~/wordpress",
    title: "WordPress and WooCommerce sites",
    body: "Company sites and WooCommerce stores your team can edit without calling a developer for every change.",
    tags: ["WordPress", "WooCommerce"],
  },
  {
    path: "~/custom",
    title: "Custom code and vibe coding",
    body: "Platforms, service sites and stores built from scratch when a store builder is not the right fit, shipped fast with AI-assisted workflows.",
    tags: ["Next.js", "React", "Claude Code"],
  },
  {
    path: "~/portfolio",
    title: "Portfolio sites for any profession",
    body: "One fast, well-made site that shows your work and gets you contacted. For designers, doctors, lawyers, photographers and anyone with work to show.",
    tags: ["Next.js", "WordPress"],
    wide: true,
  },
];

/**
 * Services as liquid-glass panels over the live background (the field shows
 * through, which is what earns the glass). Hover: the card tilts toward the
 * pointer with its light on the glass and the rim.
 */
export default function Services() {
  return (
    <section data-scene="grid-calm" aria-labelledby="services-title" className="py-(--section-y)">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="services-title" className="max-w-[16ch] text-4xl">
            What I build, and where it runs.
          </h2>
          <p className="max-w-[44ch] text-muted">
            Four kinds of work. Most projects start on a store platform and grow into custom code when the
            business needs it.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-12 md:gap-5">
          {services.map((s) => (
            <li key={s.path} className={s.wide ? "md:col-span-7" : "md:col-span-5"}>
              <GlassPanel
                as="article"
                blur={false}
                data-tilt
                className="group flex h-full flex-col gap-10 rounded-lg p-6 md:p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs text-subtle transition-colors duration-200 group-hover:text-accent">
                    {s.path}
                  </span>
                  <span
                    aria-hidden="true"
                    className="size-1.5 bg-line-strong transition-colors duration-200 group-hover:bg-accent"
                  />
                </div>
                <div className="mt-auto flex flex-col gap-4">
                  <h3 className="max-w-[20ch] text-2xl">{s.title}</h3>
                  <p className="max-w-[52ch] text-muted">{s.body}</p>
                  <ul className="mt-2 flex flex-wrap gap-2" aria-label="Platforms">
                    {s.tags.map((t) => {
                      const brand = brandFor(t);
                      return (
                        <li key={t}>
                          <Tag className="gap-2">
                            {brand && <BrandIcon name={brand} className="size-3.5" />}
                            {t}
                          </Tag>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </GlassPanel>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
