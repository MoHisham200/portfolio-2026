import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import ProjectCard, { type CardSize } from "@/components/work/ProjectCard";
import { toCard } from "@/lib/work-card";
import { featuredProjects, stats } from "@/lib/work";

/* Editorial rhythm: wide/narrow, then flipped, then an even pair. */
const RHYTHM: { span: string; size: CardSize }[] = [
  { span: "md:col-span-7", size: "lg" },
  { span: "md:col-span-5 md:mt-16", size: "md" },
  { span: "md:col-span-5", size: "md" },
  { span: "md:col-span-7 md:mt-16", size: "lg" },
  { span: "md:col-span-6", size: "sm" },
  { span: "md:col-span-6 md:mt-16", size: "sm" },
];

/** Six picked projects, each in its own brand colours, using the /work card system. */
export default function FeaturedWork() {
  const cards = featuredProjects.map(toCard);
  return (
    <section data-scene="grid-calm" aria-labelledby="work-title" className="py-(--section-y)">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs text-subtle">~/work</p>
            <h2 id="work-title" className="mt-4 max-w-[14ch] text-4xl">
              Selected work, live and selling.
            </h2>
          </div>
          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="max-w-[40ch] text-muted md:text-right">
              Six of {stats.projects} live stores and sites. Each one is shown in its own colours.
            </p>
            <Button href="/work" variant="ghost" arrow>
              All work
            </Button>
          </div>
        </div>

        <ul className="mt-12 grid gap-x-5 gap-y-14 md:mt-16 md:grid-cols-12 md:gap-y-20">
          {cards.map((card, i) => {
            const r = RHYTHM[i % RHYTHM.length];
            return (
              <li key={card.slug} className={r.span}>
                <ProjectCard card={card} size={r.size} />
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
