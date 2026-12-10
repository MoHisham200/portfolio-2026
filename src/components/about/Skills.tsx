import Container from "@/components/ui/Container";
import Tag from "@/components/ui/Tag";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";

const groups = [
  {
    name: "Platforms",
    items: ["Salla", "Zid", "Shopify", "WordPress", "WooCommerce", "EasyOrder", "Rekaz"],
  },
  {
    name: "Front-end",
    items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS", "GSAP"],
  },
  {
    name: "Tools",
    items: ["Git", "GitHub", "VS Code", "Figma", "Chrome DevTools", "Vercel"],
  },
  {
    name: "AI & vibe coding",
    items: ["Claude Code", "Claude", "AI-assisted prototyping", "Prompt-driven refactors"],
  },
];

export default function Skills() {
  return (
    <section id="toolkit" data-scene="grid-calm" aria-labelledby="skills-title" className="py-(--section-y)">
      <Container>
        <h2 id="skills-title" className="max-w-[16ch] text-4xl">
          The toolkit, sorted by what it is for.
        </h2>
        <div className="mt-12 grid border-t border-line md:mt-16 md:grid-cols-2 lg:grid-cols-4">
          {groups.map((g, i) => (
            <div
              key={g.name}
              className={`flex flex-col gap-6 border-b border-line py-8 md:pr-6 lg:border-b-0 ${
                i > 0 ? "lg:border-l lg:pl-6" : ""
              } ${i % 2 === 1 ? "md:border-l md:pl-6 lg:pl-6" : ""}`}
            >
              <h3 className="text-xl">{g.name}</h3>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((s) => {
                  const brand = brandFor(s);
                  return (
                    <li key={s} className="group">
                      <Tag className="min-h-10 gap-2.5">
                        {brand && <BrandIcon name={brand} className="size-4" />}
                        {s}
                      </Tag>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
