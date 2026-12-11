import Container from "@/components/ui/Container";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";

type Skill = [brand: BrandName, name: string, use: string];

/*
 * TODO(Mohamed): check each "used for" line. VS Code is left out because its mark is
 * not in the icon set; send the official SVG to add it. Cursor and PHP have marks
 * but were never confirmed as skills, so they are not listed.
 */
const groups: { name: string; items: Skill[] }[] = [
  {
    name: "Store platforms",
    items: [
      ["salla", "Salla", "Stores for Saudi brands"],
      ["zid", "Zid", "Store setup and theme changes"],
      ["shopify", "Shopify", "Liquid themes, right-to-left included"],
      ["wordpress", "WordPress", "Company sites a team can edit"],
      ["woocommerce", "WooCommerce", "Stores on top of WordPress"],
      ["elementor", "Elementor", "Pages the client can edit visually"],
      ["easyorder", "EasyOrder", "Product pages for ad campaigns"],
      ["rekaz", "Rekaz", "Service and booking pages"],
    ],
  },
  {
    name: "Front-end",
    items: [
      ["html5", "HTML", "Structure that holds without styling"],
      ["javascript", "JavaScript", "Theme tweaks and storefront behaviour"],
      ["typescript", "TypeScript", "Custom builds that stay maintainable"],
      ["react", "React", "Interfaces with real state"],
      ["nextjs", "Next.js", "Custom sites, this one included"],
    ],
  },
  {
    name: "Motion & UI",
    items: [
      ["css", "CSS", "Layout, theming and responsive fixes"],
      ["tailwind", "Tailwind CSS", "A consistent system, written quickly"],
      ["gsap", "GSAP", "Scroll and page motion"],
      ["figma", "Figma", "Reading and shaping the design"],
    ],
  },
  {
    name: "Tools",
    items: [
      ["git", "Git", "A history to go back to"],
      ["github", "GitHub", "Keeping and reviewing the code"],
      ["chrome", "Chrome DevTools", "Finding why a page is slow or broken"],
      ["vercel", "Vercel", "Deploying custom builds"],
    ],
  },
  {
    name: "AI",
    items: [
      ["claude", "Claude", "Thinking a build through first"],
      ["claudecode", "Claude Code", "Idea to working site, with review"],
    ],
  },
];

/** A glossary, not a score sheet: no bars, no percentages. */
export default function Toolkit() {
  return (
    <section id="toolkit" data-scene="grid-calm" aria-labelledby="skills-title" className="scroll-mt-24 py-(--section-y)">
      <Container>
        <h2 id="skills-title" className="max-w-[16ch] text-4xl">
          Skills and stack
        </h2>
        <div className="mt-10 md:mt-14">
          {groups.map((g) => (
            <div key={g.name} className="about-group">
              <h3 className="text-xl">{g.name}</h3>
              <ul className="about-skills">
                {g.items.map(([brand, name, use]) => (
                  <li key={name} tabIndex={0} className="about-skill group">
                    {/* WooCommerce is a wordmark: drawn larger so it reads at all. */}
                    <BrandIcon name={brand} className={brand === "woocommerce" ? "size-6 scale-150" : "size-6"} />
                    <span className="about-skill__name">{name}</span>
                    <span className="about-skill__use">{use}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
