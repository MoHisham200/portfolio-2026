import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import TransitionLink from "@/components/transition/TransitionLink";

/*
 * TODO(work-data): replace the platform index below with real featured projects
 * read from data/projects.json (typed by src/types/project.ts) once the scrape
 * lands: 3-4 picks, each in its own brand colours, desktop + mobile previews
 * from public/projects/<slug>/, and a live link. Keep the section heading and the
 * "All work" action. Do not import data/ until the scrape is final.
 */
const platforms = [
  { name: "Salla", note: "Saudi stores", hash: "salla" },
  { name: "Zid", note: "Saudi stores", hash: "zid" },
  { name: "Shopify", note: "Stores and themes", hash: "shopify" },
  { name: "WordPress", note: "Sites and WooCommerce", hash: "wordpress" },
  { name: "EasyOrder", note: "Fast-launch stores", hash: "easyorder" },
  { name: "Rekaz", note: "Booking and services", hash: "rekaz" },
  { name: "Custom code", note: "Next.js and React", hash: "custom" },
  { name: "Vibe coding", note: "AI-assisted builds", hash: "vibe-coding" },
];

/** Featured work. Placeholder until the project data is ready: an index of platforms into /work. */
export default function FeaturedWork() {
  return (
    <section aria-labelledby="work-title" className="py-(--section-y)">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="work-title" className="max-w-[14ch] text-4xl">
            Work, grouped by platform.
          </h2>
          <Button href="/work" variant="ghost" arrow>
            All work
          </Button>
        </div>

        <ul className="mt-12 border-t border-line md:mt-16">
          {platforms.map((p) => (
            <li key={p.hash} className="border-b border-line">
              <TransitionLink
                href={`/work#${p.hash}`}
                className="group relative flex min-h-16 items-center justify-between gap-6 py-5 transition-transform duration-150 ease-out active:scale-[0.995] md:py-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-bottom scale-y-0 bg-accent-soft transition-transform duration-500 ease-out group-hover:scale-y-100"
                />
                <span className="relative flex items-baseline gap-4 transition-transform duration-500 ease-out group-hover:translate-x-3">
                  <span className="font-display text-3xl font-bold tracking-[-0.02em]">{p.name}</span>
                </span>
                <span className="relative flex items-center gap-4 text-sm text-muted">
                  <span className="hidden sm:inline">{p.note}</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="size-4 -translate-x-1 text-subtle transition-[transform,color] duration-500 ease-out group-hover:translate-x-0 group-hover:text-accent"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="square" />
                  </svg>
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
