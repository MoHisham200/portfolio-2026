import { useEffect, useRef, useState, type CSSProperties } from "react";
import Button from "@/components/ui/Button";
import Img from "@/components/media/Img";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import blur from "@/generated/hero-blur.json";
import { onSettled } from "@/lib/idle";
import { totals } from "@/lib/stats";
import { getProject, heroTheme, hostOf, platformLabel, projects } from "@/lib/work";
import { useHeroMotion } from "./hero-motion";

/** The screenshot that grows at the end and lands as Selected Work's first card. */
export const FEATURED = "elovyn";

/*
 * Where each screenshot rests: [x, y] is where it APPEARS, in % of the screen from
 * the centre, z its depth in px, then whether it is a phone shot. Fourteen on a
 * desktop; the first six are the ones a phone keeps.
 */
const PLACES: [number, number, number, boolean][] = [
  [-38, -27, -500, false],
  [37, -30, -900, false],
  [-30, 17, -1100, true],
  [33, 10, -350, true],
  [-44, 2, -1500, false],
  [45, -4, -1300, false],
  [-17, -34, -1900, false],
  [19, 27, -1600, false],
  [-27, -19, -800, false],
  [31, -17, -600, false],
  [8, -37, -2100, false],
  [-23, -12, -2300, true],
  [25, -15, -1800, true],
  [-12, 34, -2000, false],
];
const PERSPECTIVE = 1200;

const cards = projects
  .filter((p) => p.slug !== FEATURED)
  .slice(0, PLACES.length)
  .map((p, i) => {
    const [sx, sy, z, phone] = PLACES[i];
    // Pushed deeper than the table says, so the fourteen last through the whole flight.
    const deep = Math.round(z * 1.2 - 250);
    const spread = (PERSPECTIVE - deep) / PERSPECTIVE;
    return {
      slug: p.slug,
      name: p.name,
      brand: brandFor(platformLabel(p)),
      color: heroTheme(p).glow,
      src: phone ? p.thumbs.mobile : p.thumbs.desktop,
      phone,
      x: sx * spread,
      y: sy * spread,
      z: deep,
      sx,
      sy,
    };
  });

/**
 * Home hero, "through the work": the name set across the screen with the portrait
 * in front of it and real project screenshots hanging in depth behind. Desktop:
 * the screen holds for 180vh while the scroll flies through them, and the last one
 * lands as the first card of Selected Work (hero-motion.ts). Phone: no hold. Reduced
 * motion: the first frame, still.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const me = useRef<HTMLDivElement>(null);
  // The screenshots wait until the page has loaded, so they never compete with the portrait.
  const [ready, setReady] = useState(false);
  const featured = getProject(FEATURED);

  useEffect(() => onSettled(() => setReady(true), 1500), []);

  useEffect(() => {
    const box = me.current;
    const img = box?.querySelector("img");
    if (!box || !img) return;
    const done = () => box.setAttribute("data-loaded", "");
    if (img.complete) done();
    else img.addEventListener("load", done, { once: true });
    return () => img.removeEventListener("load", done);
  }, []);

  useHeroMotion(root);

  return (
    <section ref={root} aria-labelledby="hero-title" className="hero">
      <div className="hero__stage">
        <div className="hero__ground" data-scene="field" data-pointer aria-hidden="true" />

        <div className="hero__field" data-ready={ready ? "" : undefined} aria-hidden="true">
          <div className="hero__tilt">
            {cards.map((c) => (
              <div
                key={c.slug}
                className={`hero__card${c.phone ? " hero__card--phone" : ""}`}
                data-x={c.x}
                data-y={c.y}
                data-z={c.z}
                style={
                  {
                    "--x": `${c.x}vw`,
                    "--y": `${c.y}svh`,
                    "--z": `${c.z}px`,
                    "--sx": c.sx,
                    "--sy": c.sy,
                    "--brand": c.color,
                  } as CSSProperties
                }
              >
                <div className="hero__face">
                  <div className="hero__shot">{ready && <Img src={c.src} alt="" fill sizes={c.phone ? "(min-width: 1024px) 128px, 17vw" : "(min-width: 1024px) 320px, 34vw"} className="object-cover object-top" />}</div>
                  {c.brand && (
                    <span className="hero__mark">
                      <BrandIcon name={c.brand} className="size-3.5" />
                    </span>
                  )}
                  <span className="hero__label" translate="no">{c.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <h1 id="hero-title" className="hero__name" translate="no">
          <span className="hero__word" data-word="first">
            Mohamed
          </span>{" "}
          <span className="hero__word" data-word="last">
            Hisham
          </span>
        </h1>

        {featured && (
          <div className="hero__feature device-browser" aria-hidden="true">
            <div className="device-browser__bar">
              <i />
              <i />
              <i />
              <span className="hero__host">{hostOf(featured.url)}</span>
            </div>
            <div className="device-browser__screen">{ready && <Img src={featured.images.desktop} alt="" fill sizes="100vw" className="object-cover object-top" />}</div>
          </div>
        )}

        <p className="hero__typed" aria-hidden="true">
          <span className="hero__typed-text" data-text={`${totals.sitesLabel} websites`} />
          <i className="hero__caret" />
        </p>

        <div ref={me} className="hero__me" style={{ "--blur": `url("${blur}")` } as CSSProperties}>
          <div className="hero__me-in">
            <Img
              src="/images/me/hero-cutout.webp"
              alt="Mohamed Hisham smiling on a beach at night, in a black T-shirt with a white collar"
              priority
              sizes="(min-width: 1024px) 330px, 72vw"
              className="hero__portrait"
            />
          </div>
        </div>

        <div className="hero__copy hero__copy--who">
          <p className="hero__role">WordPress &amp; E-commerce Developer · Vibe&nbsp;coder</p>
          <p className="hero__count">
            <strong>{totals.sitesLabel}</strong> websites built
          </p>
        </div>
        <div className="hero__copy hero__copy--act">
          <Button href="/contact" size="lg" arrow>
            Start a project
          </Button>
          <Button href="/work" variant="ghost" size="lg">
            See the work
          </Button>
        </div>
      </div>
    </section>
  );
}
