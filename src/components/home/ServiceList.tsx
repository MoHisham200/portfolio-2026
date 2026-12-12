import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import TransitionLink from "@/components/transition/TransitionLink";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { ArrowRight } from "@/components/icons/ui";
import { useMotion } from "@/lib/motion";
import { getProject, showcase } from "@/lib/work";
import ServiceFigure, { type FigureName } from "./ServiceFigure";

type Shot = { src: string; alt: string };

const projectShots = (...slugs: string[]): Shot[] =>
  slugs.flatMap((slug) => {
    const p = getProject(slug);
    return p ? [{ src: p.thumbs.desktop, alt: `${p.name} home page` }] : [];
  });

const services: {
  figure: FigureName;
  title: string;
  body: string;
  includes: string;
  marks: string[];
  shots: Shot[];
  link: { href: string; label: string };
}[] = [
  {
    figure: "store",
    title: "Online stores",
    body: "Setup, theme work, product structure and a checkout that keeps buyers moving. Arabic and English storefronts.",
    includes: "Theme setup, catalogue, payment and shipping wiring, handover",
    marks: ["Salla", "Zid", "Shopify", "EasyOrder", "Rekaz"],
    shots: projectShots("mujaddid", "lamabed"),
    link: { href: "/work?platform=salla", label: "See the stores" },
  },
  {
    figure: "editor",
    title: "WordPress and WooCommerce",
    body: "Company sites and stores your team can edit without calling a developer for every change.",
    includes: "Custom page design, editable blocks, WooCommerce, Arabic right-to-left",
    marks: ["WordPress", "WooCommerce", "Elementor", "PHP"],
    shots: projectShots("elovyn", "alansaf"),
    link: { href: "/work?platform=wordpress", label: "See the WordPress sites" },
  },
  {
    figure: "code",
    title: "Custom code and vibe coding",
    body: "Platforms, dashboards and stores built from scratch when a store builder does not fit, shipped with Claude Code and a real review step.",
    includes: "Web apps with accounts and an admin, landing pages, dashboards",
    marks: ["React", "TypeScript", "Tailwind CSS", "GSAP", "Claude Code"],
    shots: [],
    link: { href: "/contact", label: "Talk about your build" },
  },
  {
    figure: "portfolio",
    title: "Portfolio websites",
    body: "One fast site that shows your work and gets you contacted, designed around your profession.",
    includes: "Design, build, publishing and a link you can send",
    marks: ["React", "HTML", "CSS", "JavaScript"],
    shots: showcase.slice(0, 2).map((s) => ({ src: s.thumbs.desktop, alt: `${s.name}'s portfolio` })),
    link: { href: "/contact", label: "Ask for yours" },
  },
];

/** The specular follows the pointer across the glass. */
const shine = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/**
 * Services as a deck of frosted glass cards. Each card sticks and the next one
 * slides over it; the covered card settles back (scale, shade), scrubbed to the
 * scroll. Behind the deck, a giant blurred BUILD and a slow lime glow, so the glass
 * has something to refract. Each card draws its own figure when it arrives.
 * Phone: the cards follow each other without sticking. Reduced motion: no scrub.
 */
export default function ServiceList() {
  const root = useRef<HTMLElement>(null);

  // A card's figure draws once, the first time the card is on screen.
  useEffect(() => {
    const cards = root.current?.querySelectorAll<HTMLElement>(".build__card");
    if (!cards?.length) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }),
      { threshold: 0.35 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".build__card", root.current);
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const top = parseFloat(getComputedStyle(next).top) || 0;
          gsap
            .timeline({
              scrollTrigger: { trigger: next, start: "top bottom", end: `top ${top}px`, scrub: true },
            })
            .to(card.querySelector(".build__glass"), { scale: 0.94, ease: "none" }, 0)
            .to(card.querySelector(".build__shade"), { opacity: 1, ease: "none" }, 0);
        });
      });
      return () => mm.revert();
    },
    [],
    root,
  );

  return (
    <section ref={root} aria-labelledby="services-title" className="build">
      <div className="build__bg" aria-hidden="true">
        <div className="build__sky">
          <span className="build__word">BUILD</span>
          <i className="build__blob build__blob--a" />
          <i className="build__blob build__blob--b" />
        </div>
      </div>

      <Container className="build__fg">
        <h2 id="services-title" className="build__title">
          What I build
        </h2>
        <ol className="build__list">
          {services.map((s, i) => (
            <li key={s.title} className="build__card" style={{ "--i": i } as CSSProperties}>
              <article className="build__glass" onPointerMove={shine}>
                <div className="build__copy">
                  <h3 className="build__name">{s.title}</h3>
                  <p className="max-w-[48ch] text-lg">{s.body}</p>
                  <p className="max-w-[56ch] text-sm text-muted">{s.includes}</p>
                  <ul aria-label="Built with" className="build__marks">
                    {s.marks.map((m) => {
                      const brand = brandFor(m);
                      return (
                        <li key={m} className="group">
                          {brand && <BrandIcon name={brand} className="size-4" />}
                          {m}
                        </li>
                      );
                    })}
                  </ul>
                  <TransitionLink href={s.link.href} className="group mt-auto inline-flex min-h-11 w-fit items-center gap-2 font-medium">
                    <span className="link-draw">{s.link.label}</span>
                    <ArrowRight className="size-4 text-accent" />
                  </TransitionLink>
                </div>
                <div className="build__visual">
                  <ServiceFigure name={s.figure} />
                  {s.shots.length > 0 && (
                    <ul className="build__shots">
                      {s.shots.map((shot) => (
                        <li key={shot.src} className="zoom">
                          <Img src={shot.src} alt={shot.alt} fill sizes="(min-width: 1024px) 16vw, 40vw" className="object-cover object-top" />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <span aria-hidden="true" className="build__shade" />
              </article>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
