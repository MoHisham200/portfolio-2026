import { useEffect, useRef, useState, type CSSProperties } from "react";
import Container from "@/components/ui/Container";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { onMotion, prefersReducedMotion } from "@/lib/motion";

type Skill = { brand: BrandName; name: string; use: string };
type Ring = { name: string; speed: number; items: Skill[] };

/*
 * TODO(Mohamed): check each "used for" line. VS Code is left out because its mark is
 * not in the icon set; send the official SVG to add it.
 */
const rings: Ring[] = [
  {
    name: "Store platforms",
    speed: 7,
    items: [
      { brand: "salla", name: "Salla", use: "Stores for Saudi brands" },
      { brand: "zid", name: "Zid", use: "Store setup and theme changes" },
      { brand: "shopify", name: "Shopify", use: "Liquid themes, right-to-left included" },
      { brand: "wordpress", name: "WordPress", use: "Company sites a team can edit" },
      { brand: "woocommerce", name: "WooCommerce", use: "Stores on top of WordPress" },
      { brand: "elementor", name: "Elementor", use: "Pages the client can edit visually" },
      { brand: "easyorder", name: "EasyOrder", use: "Product pages for ad campaigns" },
      { brand: "rekaz", name: "Rekaz", use: "Service and booking pages" },
    ],
  },
  {
    name: "Front-end",
    speed: -4.5,
    items: [
      { brand: "html5", name: "HTML", use: "Structure that holds without styling" },
      { brand: "css", name: "CSS", use: "Layout, theming and responsive fixes" },
      { brand: "javascript", name: "JavaScript", use: "Theme tweaks and storefront behaviour" },
      { brand: "typescript", name: "TypeScript", use: "Custom builds that stay maintainable" },
      { brand: "react", name: "React", use: "Interfaces with real state" },
      { brand: "nextjs", name: "Next.js", use: "Custom sites and web apps" },
      { brand: "tailwind", name: "Tailwind CSS", use: "A consistent system, written quickly" },
      { brand: "gsap", name: "GSAP", use: "Scroll and page motion" },
      { brand: "figma", name: "Figma", use: "Reading and shaping the design" },
    ],
  },
  {
    name: "Tools and AI",
    speed: 3,
    items: [
      { brand: "git", name: "Git", use: "A history to go back to" },
      { brand: "github", name: "GitHub", use: "Keeping and reviewing the code" },
      { brand: "chrome", name: "Chrome DevTools", use: "Finding why a page is slow or broken" },
      { brand: "vercel", name: "Vercel", use: "Deploying custom builds" },
      { brand: "claude", name: "Claude", use: "Thinking a build through first" },
      { brand: "claudecode", name: "Claude Code", use: "Idea to working site, with review" },
    ],
  },
];

type Picked = Skill & { group: string };

/**
 * Skills as three rings of marks: store platforms inside, front-end in the
 * middle, tools and AI outside. The rings turn slowly on their own and further
 * with the scroll; pointing at a mark slows them and the centre names it and says
 * what I use it for. Phones: a row of cards to swipe. Reduced motion: the rings
 * stand still.
 */
export default function Toolkit() {
  const stage = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const hovering = useRef(false);

  useEffect(() => {
    const el = stage.current;
    if (!el || prefersReducedMotion()) return;
    const ringEls = [...el.querySelectorAll<HTMLElement>(".orbs__ring")];
    const drift = rings.map(() => 0);
    let scroll = 0;
    let slow = 0;
    let raf = 0;
    let visible = false;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      slow += ((hovering.current ? 1 : 0) - slow) * Math.min(1, dt * 5);
      ringEls.forEach((r, i) => {
        drift[i] += rings[i].speed * dt * (1 - slow * 0.9);
        const turn = drift[i] + scroll * 140 * Math.sign(rings[i].speed);
        r.style.setProperty("--rot", `${turn.toFixed(2)}deg`);
      });
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && el.offsetParent !== null;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);

    let kill = () => {};
    const cancel = onMotion(({ ScrollTrigger }) => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => (scroll = self.progress),
      });
      kill = () => st.kill();
    });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      cancel();
      kill();
    };
  }, []);

  const pick = (s: Skill, group: string) => {
    hovering.current = true;
    setPicked({ ...s, group });
  };
  const drop = () => {
    hovering.current = false;
  };

  return (
    <section id="toolkit" data-scene="grid-calm" aria-labelledby="skills-title" className="scroll-mt-24 py-(--section-y)">
      <Container>
        <h2 id="skills-title" className="max-w-[16ch] text-4xl">
          Skills and stack
        </h2>

        <div ref={stage} className="orbs" onPointerLeave={drop}>
          {rings.map((ring, ri) => (
            <ul
              key={ring.name}
              aria-label={ring.name}
              className="orbs__ring"
              style={{ "--ring": ri } as CSSProperties}
            >
              {ring.items.map((s, i) => (
                <li
                  key={s.name}
                  className="orbs__item"
                  style={{ "--a": `${(i / ring.items.length) * 360 + ri * 17}deg` } as CSSProperties}
                >
                  <button
                    type="button"
                    className="orbs__mark group"
                    aria-label={`${s.name}: ${s.use}`}
                    data-on={picked?.name === s.name || undefined}
                    onPointerEnter={() => pick(s, ring.name)}
                    onFocus={() => pick(s, ring.name)}
                    onBlur={drop}
                  >
                    <BrandIcon name={s.brand} className={s.brand === "woocommerce" ? "size-7 scale-125" : "size-6"} />
                  </button>
                </li>
              ))}
            </ul>
          ))}
          <div className="orbs__core" aria-hidden="true">
            {picked ? (
              <div key={picked.name} className="orbs__picked">
                <span className="orbs__group">{picked.group}</span>
                <span className="orbs__name">{picked.name}</span>
                <span className="orbs__use">{picked.use}</span>
              </div>
            ) : (
              <div className="orbs__picked">
                <span className="orbs__name">{rings.reduce((n, r) => n + r.items.length, 0)} tools</span>
                <span className="orbs__use">Point at a mark to see what I use it for</span>
              </div>
            )}
          </div>
        </div>

        <ul className="skill-swipe no-scrollbar" aria-label="Skills">
          {rings.flatMap((ring) =>
            ring.items.map((s) => (
              <li key={s.name} className="skill-card group">
                <BrandIcon name={s.brand} className={s.brand === "woocommerce" ? "size-8 scale-125" : "size-7"} />
                <span className="skill-card__group">{ring.name}</span>
                <span className="skill-card__name">{s.name}</span>
                <span className="skill-card__use">{s.use}</span>
              </li>
            )),
          )}
        </ul>
      </Container>
    </section>
  );
}
