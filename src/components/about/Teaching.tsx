import { useEffect, useRef } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import Award from "./Award";
import { onMotion, prefersReducedMotion } from "@/lib/motion";

const aboutTalk = "/images/me/about-talk.webp";

/* TODO(Mohamed): the date of the talk, and whether you give it outside Moharb Marketing Agency. */
const steps: { name: string; use: string; brand?: BrandName[] }[] = [
  { name: "Vibe coding", use: "Say what the site has to do, in plain words" },
  { name: "Claude", use: "Think the build through first", brand: ["claude"] },
  { name: "Claude Code", use: "Write it, file by file, with review", brand: ["claudecode"] },
  { name: "VS Code + GitHub", use: "Read it, commit it, ship it", brand: ["github"] },
];

/** A light bulb, drawn in the icon set's line style. */
function Bulb() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
    </svg>
  );
}

/**
 * The talk: the whole photograph, portrait and uncropped, in a glass frame that
 * drifts a little slower than the page; beside it the talk's name, the flow it
 * teaches on a line the scroll draws, and the award.
 */
export default function Teaching() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let revert = () => {};
    const cancel = onMotion(({ gsap, ScrollTrigger }) => {
      const ctx = gsap.context(() => {
        const frame = el.querySelector<HTMLElement>(".talk__frame")!;
        const line = el.querySelector<HTMLElement>(".flow__line")!;
        const steps = [...el.querySelectorAll<HTMLElement>(".flow__step")];
        const flow = el.querySelector<HTMLElement>(".flow")!;

        gsap.from(el.querySelectorAll("[data-enter]"), {
          autoAlpha: 0,
          y: 40,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: el, start: "top 72%", once: true },
        });
        gsap.fromTo(
          frame,
          { y: 36 },
          { y: -36, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );

        flow.dataset.draw = "";
        const light = (p: number) =>
          steps.forEach((s, i) => s.toggleAttribute("data-on", p >= (i / (steps.length - 1)) * 0.98 && p > 0));
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            onUpdate() {
              light(this.progress());
            },
            scrollTrigger: { trigger: flow, start: "top 75%", end: "bottom 55%", scrub: true },
          },
        );
        return () => delete flow.dataset.draw;
      }, el);
      ScrollTrigger.refresh();
      revert = () => ctx.revert();
    });
    return () => {
      cancel();
      revert();
    };
  }, []);

  return (
    <section ref={root} aria-labelledby="teach-title" className="py-(--section-y)">
      <Container className="talk">
        <figure className="talk__figure" data-enter>
          <div className="talk__frame">
            <div className="talk__photo">
              <Img
                src={aboutTalk}
                alt="Mohamed Hisham beside a screen showing the closing slide of his vibe coding talk at Moharb Marketing Agency"
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 34rem, calc(100vw - 4rem)"
                className="object-cover"
              />
            </div>
          </div>
        </figure>

        <div className="talk__text">
          <div data-enter>
            <h2 id="teach-title" className="talk__title">
              I teach this too
            </h2>
            <p className="talk__sub">
              “Vibe Coding and Claude Code: from an idea to a working site”, an internal talk at Moharb Marketing
              Agency.
            </p>
          </div>
          <ol className="flow" aria-label="What the talk walks through">
            <li className="flow__track" aria-hidden="true">
              <span className="flow__line" />
            </li>
            {steps.map((s) => (
              <li key={s.name} className="flow__step">
                <span className="flow__node" aria-hidden="true">
                  {s.brand ? <BrandIcon name={s.brand[0]} className="size-5" /> : <Bulb />}
                </span>
                <span className="flow__name">{s.name}</span>
                <span className="flow__use">{s.use}</span>
              </li>
            ))}
          </ol>
          <div data-enter>
            <Award />
          </div>
        </div>
      </Container>
    </section>
  );
}
