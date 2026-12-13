import Container from "@/components/ui/Container";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";

/*
 * TODO(Mohamed): check every bullet. The ones marked "confirm" are written from
 * what the site already says, not from you: correct or replace them.
 */
type Role = {
  where: string;
  mark: string;
  roles: string[];
  when: string;
  current?: boolean;
  did: [string, string, string];
  platforms: { brand: BrandName; label: string }[];
};

const roles: Role[] = [
  {
    where: "Moharb Marketing Agency",
    mark: "Mo",
    roles: ["WordPress Developer", "Vibe coder"],
    when: "Aug 2025 to now",
    current: true,
    did: [
      "Build WordPress sites for the agency's clients.",
      "Build sites and tools with Claude Code, reviewed in Git before they ship.",
      "Gave the team an internal talk on vibe coding, and was named Top Achiever.",
    ],
    platforms: [
      { brand: "wordpress", label: "WordPress" },
      { brand: "claudecode", label: "Claude Code" },
      { brand: "github", label: "GitHub" },
    ],
  },
  {
    where: "On Air Marketing Agency",
    mark: "OA",
    roles: ["WordPress Developer"],
    when: "Sep 2024 to Jun 2025",
    did: [
      "Built WordPress sites for the agency's clients.",
      // confirm
      "Turned the agency's designs into pages the client could edit.",
      // confirm
      "Checked every page on a phone before handing it over.",
    ],
    platforms: [{ brand: "wordpress", label: "WordPress" }],
  },
  {
    where: "Freelance",
    mark: "{ }",
    roles: ["Store developer"],
    when: "Before Sep 2024",
    did: [
      "Built online stores for clients, starting while at university.",
      "Theme work, product structure and checkout for brands in Saudi Arabia, Egypt and the Gulf.",
      "Learned where each platform stops, and what needs code.",
    ],
    platforms: [
      { brand: "salla", label: "Salla" },
      { brand: "zid", label: "Zid" },
      { brand: "shopify", label: "Shopify" },
      { brand: "wordpress", label: "WordPress" },
      { brand: "easyorder", label: "EasyOrder" },
      { brand: "rekaz", label: "Rekaz" },
    ],
  },
];

/**
 * Roles as cards: a wordmark, the role(s) and dates, the first thing I did there.
 * Hover or focus draws the rest over the card (its size never changes, so nothing
 * below moves), with a lime light running round the edge; on touch everything
 * shows in place.
 */
export default function Experience() {
  return (
    <section id="experience" aria-labelledby="xp-title" className="scroll-mt-24 py-(--section-y)">
      <Container>
        <h2 id="xp-title" className="text-4xl">
          Experience
        </h2>
        <ol className="roles">
          {roles.map((r) => (
            <li key={r.where} className="role" tabIndex={0} data-current={r.current || undefined}>
              <div className="role__top">
                <span className="role__mark" aria-hidden="true">
                  {r.mark}
                </span>
                <p className="role__when">
                  {r.when}
                  {r.current && <span className="role__now">Current</span>}
                </p>
              </div>
              <h3 className="role__where">{r.where}</h3>
              <ul className="role__roles" aria-label="Roles">
                {r.roles.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className="role__lead">{r.did[0]}</p>
              <div className="role__more">
                <p className="role__again" aria-hidden="true">
                  {r.where}
                </p>
                <ul className="role__did">
                  {r.did.slice(1).map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <ul aria-label={`Platforms, ${r.where}`} className="role__platforms">
                  {r.platforms.map((p) => (
                    <li key={p.label} className="group">
                      <BrandIcon name={p.brand} className="size-4" />
                      {p.label}
                    </li>
                  ))}
                </ul>
              </div>
              <span className="role__beam" aria-hidden="true">
                <i />
              </span>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
