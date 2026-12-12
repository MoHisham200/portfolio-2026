import Container from "@/components/ui/Container";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";

/*
 * TODO(Mohamed): the "did" lines are deliberately short. Add real duties and results
 * for each role, and correct the platform list of each one.
 */
const roles = [
  {
    where: "Moharb Marketing Agency",
    role: "WordPress Developer & vibe coder",
    when: "Aug 2025 to now",
    did: [
      "Build WordPress sites for the agency's clients.",
      "Build with AI as well: sites and tools made with Claude Code, reviewed in Git.",
      "Gave the team an internal talk on vibe coding with Claude Code.",
    ],
    // TODO(Mohamed): do you also work with WooCommerce, Elementor or store platforms here?
    platforms: ["WordPress", "Claude Code"],
  },
  {
    where: "On Air Marketing Agency",
    role: "WordPress Developer",
    when: "Sep 2024 to Jun 2025",
    did: ["Built WordPress sites for the agency's clients."],
    // TODO(Mohamed): confirm the platforms used at On Air.
    platforms: ["WordPress"],
  },
  {
    where: "Freelance",
    role: "Store developer",
    when: "Before Sep 2024",
    did: ["Built online stores for clients, starting while at university."],
    // TODO(Mohamed): confirm this list, and say whether you still freelance alongside Moharb Marketing Agency.
    platforms: ["Salla", "Zid", "Shopify", "WordPress", "EasyOrder", "Rekaz"],
  },
];

export default function Experience() {
  return (
    <section id="experience" data-scene="blueprint" aria-labelledby="xp-title" className="scroll-mt-24 py-(--section-y)">
      <Container>
        <h2 id="xp-title" className="text-4xl">
          Experience
        </h2>
        <ol className="mt-10 md:mt-14">
          {roles.map((r) => (
            <li key={r.where} className="about-role">
              <p className="about-role__when">{r.when}</p>
              <div>
                <h3 className="text-3xl">{r.where}</h3>
                <p className="mt-2 text-muted">{r.role}</p>
              </div>
              <div className="flex flex-col gap-5">
                <ul className="flex flex-col gap-1 text-lg">
                  {r.did.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <ul aria-label={`Platforms, ${r.where}`} className="flex flex-wrap gap-x-5 gap-y-2">
                  {r.platforms.map((p) => (
                    <li key={p} className="group flex items-center gap-2 text-sm text-muted">
                      <BrandIcon name={brandFor(p)!} className="size-4" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
