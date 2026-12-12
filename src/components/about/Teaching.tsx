import { useEffect, useRef, type CSSProperties } from "react";
import Img from "@/components/media/Img";
import Container from "@/components/ui/Container";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import Award from "./Award";

const aboutTalk = "/images/me/about-talk.webp";

/* TODO(Mohamed): the date of the talk, and whether you give it outside Moharb Marketing Agency. */
const steps: { name: string; use: string; brand?: BrandName[] }[] = [
  { name: "Idea", use: "What the site has to do, in plain words" },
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
 * The talk: a wide, cinematic crop of the closing slide with the title over it,
 * then the flow the talk teaches as steps that light up one after another, and
 * the award in its own frame.
 */
export default function Teaching() {
  const flow = useRef<HTMLOListElement>(null);

  // The steps light in order the first time the flow is on screen.
  useEffect(() => {
    const el = flow.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.setAttribute("data-in", "");
        io.disconnect();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="teach-title" className="py-(--section-y)">
      <Container className="flex flex-col gap-10 md:gap-14">
        <figure className="talk">
          <div className="talk__photo">
            <Img
              src={aboutTalk}
              alt="Mohamed Hisham beside a screen showing the closing slide of his vibe coding talk at Moharb Marketing Agency"
              fill
              placeholder="blur"
              sizes="(min-width: 1440px) 1360px, calc(100vw - 2.5rem)"
              className="object-cover"
            />
          </div>
          <figcaption className="talk__over">
            <h2 id="teach-title" className="talk__title">
              I teach this too
            </h2>
            <p className="talk__sub">
              “Vibe Coding and Claude Code: from an idea to a working site”, an internal talk at Moharb Marketing
              Agency.
            </p>
          </figcaption>
        </figure>

        <div className="talk__row">
          <div className="talk__flow">
            <h3 className="text-2xl">What the talk walks through</h3>
            <ol ref={flow} className="flow">
              {steps.map((s, i) => (
                <li key={s.name} className="flow__step" style={{ "--i": i } as CSSProperties}>
                  <span className="flow__node" aria-hidden="true">
                    {s.brand ? <BrandIcon name={s.brand[0]} className="size-5" /> : <Bulb />}
                  </span>
                  <span className="flow__name">{s.name}</span>
                  <span className="flow__use">{s.use}</span>
                </li>
              ))}
            </ol>
          </div>
          <Award />
        </div>
      </Container>
    </section>
  );
}
