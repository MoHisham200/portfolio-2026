import { useEffect, useRef, type CSSProperties } from "react";
import Button from "@/components/ui/Button";
import Img from "@/components/media/Img";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import blur from "@/generated/hero-blur.json";
import { totals } from "@/lib/stats";
import { useHeroMotion } from "./hero-motion";

const PORTRAIT = "/images/me/hero-portrait-cutout.webp";
const ALT = "Mohamed Hisham smiling, arms crossed, in a dark T-shirt";
/** Rendered width of the portrait: its height is 76svh (desktop), ratio 0.54. */
const SIZES = "(min-width: 1024px) 41vh, 66vw";

const PLATFORMS = ["Salla", "Zid", "Shopify", "WordPress", "EasyOrder", "Rekaz"];

/*
 * The headline drawn as letter holes, in its own units. Each line is stretched to
 * a fixed width (textLength), so the prerendered page lays it out with no script.
 * Font sizes are close to the face's natural width, so nothing is distorted.
 */
type Line = { text: string; y: number; size: number; width: number };
const WIDE: Line[] = [
  { text: "I BUILD STORES", y: 120, size: 136, width: 1000 },
  { text: "THAT SELL.", y: 290, size: 190, width: 940 },
];
const TALL: Line[] = [
  { text: "I BUILD", y: 240, size: 280, width: 1000 },
  { text: "STORES", y: 505, size: 300, width: 1000 },
  { text: "THAT SELL.", y: 700, size: 196, width: 930 },
];

/** A faint field of code characters, seeded so server and client agree. */
const GLYPHS = "{}<>/;=()[]*+:._#$&|";
const FIELD = Array.from({ length: 40 }, (_, row) =>
  Array.from({ length: 200 }, (_, col) => {
    const v = Math.abs(Math.sin(row * 127.1 + col * 311.7) * 43758.5453) % 1;
    return v > 0.74 ? GLYPHS[Math.floor(((v - 0.74) / 0.26) * GLYPHS.length)] : " ";
  }).join(""),
).join("\n");

function Text({ lines }: { lines: Line[] }) {
  return lines.map((l) => (
    <text key={l.text} x="0" y={l.y} fontSize={l.size} textLength={l.width} lengthAdjust="spacingAndGlyphs">
      {l.text}
    </text>
  ));
}

/** The blinking caret, on a layer of its own: a blink must not redraw the knockout. */
function Caret({ lines, viewBox, className }: { lines: Line[]; viewBox: string; className: string }) {
  const last = lines[lines.length - 1];
  return (
    <svg className={`${className} hero__caretbox`} viewBox={viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <rect className="hero__caret" x={last.width + 18} y={last.y - last.size * 0.68} width={last.size * 0.11} height={last.size * 0.7} />
    </svg>
  );
}

/** One knockout: the page ground with the headline cut out of it. */
function Knockout({ id, lines, viewBox, className }: { id: string; lines: Line[]; viewBox: string; className: string }) {
  return (
    <svg className={className} viewBox={viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <rect className="hero__ink" x="-4000" y="-4000" width="9000" height="9000" mask={`url(#${id})`} />
      <g className="hero__measure">
        <Text lines={lines} />
      </g>
    </svg>
  );
}

function Mask({ id, lines, counter }: { id: string; lines: Line[]; counter?: boolean }) {
  return (
    <mask id={id} maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="9000" height="9000">
      <rect x="-4000" y="-4000" width="9000" height="9000" fill="white" />
      <g className="hero__holes">
        <Text lines={lines} />
        {/* Opens the counter of the O (placed by hero-motion.ts); plugged until the flight. */}
        {counter && <ellipse className="hero__counter" />}
      </g>
    </mask>
  );
}

/**
 * Home hero, "through the letters". The screen opens on the headline, whose
 * letters are a window onto a lit stage with the portrait. Desktop: the stage
 * holds for 160vh while the camera flies into the O of STORES and the full
 * composition is revealed (hero-motion.ts). Phone: headline window and portrait
 * stacked, a short scale, no hold. Reduced motion: the final composition, still.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const me = useRef<HTMLDivElement>(null);
  useHeroMotion(root);

  // Drop the blurred placeholder once the see-through portrait has arrived.
  useEffect(() => {
    const box = me.current;
    const img = box?.querySelector("img");
    if (!box || !img) return;
    const done = () => box.setAttribute("data-loaded", "");
    if (img.complete) done();
    else img.addEventListener("load", done, { once: true });
    return () => img.removeEventListener("load", done);
  }, []);

  return (
    <section ref={root} aria-labelledby="hero-title" className="hero">
      <div className="hero__stage">
        <svg width="0" height="0" aria-hidden="true" focusable="false" className="hero__defs">
          <Mask id="hero-cut" lines={WIDE} counter />
          {/* The plug: that ellipse minus the letter, so it is exactly the counter. */}
          <mask id="hero-plug" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="9000" height="9000">
            <ellipse className="hero__counter" fill="white" />
            <g className="hero__holes">
              <Text lines={WIDE} />
            </g>
          </mask>
          <Mask id="hero-cut-tall" lines={TALL} />
        </svg>

        <div className="hero__glyphs" aria-hidden="true">
          <pre>{FIELD}</pre>
        </div>
        <div className="hero__light" aria-hidden="true" />

        <div className="hero__window">
          <div className="hero__peek" aria-hidden="true">
            <Img src={PORTRAIT} alt="" sizes="100vw" loading="eager" />
          </div>
          <div className="hero__knock">
            <div className="hero__level">
              <Knockout id="hero-cut" lines={WIDE} viewBox="-50 -45 1100 500" className="hero__cut hero__cut--wide" />
              <svg className="hero__cut hero__cut--wide hero__plug" viewBox="-50 -45 1100 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
                <rect className="hero__ink" x="-4000" y="-4000" width="9000" height="9000" mask="url(#hero-plug)" />
              </svg>
            </div>
            <Knockout id="hero-cut-tall" lines={TALL} viewBox="-25 -10 1050 760" className="hero__cut hero__cut--tall" />
            <Caret lines={WIDE} viewBox="-50 -45 1100 500" className="hero__cut hero__cut--wide" />
            <Caret lines={TALL} viewBox="-25 -10 1050 760" className="hero__cut hero__cut--tall" />
          </div>
        </div>

        <div className="hero__figure">
          <div className="hero__figure-pointer">
            <div ref={me} className="hero__figure-in" style={{ "--blur": `url("${blur}")` } as CSSProperties}>
              <div className="hero__halo" aria-hidden="true" />
              <Img src={PORTRAIT} alt={ALT} priority sizes={SIZES} className="hero__portrait" />
              <div className="hero__rim" aria-hidden="true" />
              {/* The veil lifts the dark clothes while they are only seen through letters. */}
              <div className="hero__veil" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="hero__who">
          <h1 id="hero-title" className="hero__title">
            I build stores that sell.
          </h1>
          <p className="hero__name" translate="no">
            Mohamed Hisham
          </p>
          <p className="hero__role">WordPress &amp; E-commerce Developer · Vibe&nbsp;coder</p>
        </div>

        <ul className="hero__platforms" aria-label="Platforms I build on">
          {PLATFORMS.map((label) => {
            const brand = brandFor(label);
            return (
              <li key={label} translate="no">
                {brand && <BrandIcon name={brand} className="size-4" />}
                {label}
              </li>
            );
          })}
          <li>Custom code</li>
        </ul>

        <p className="hero__path" aria-hidden="true">
          ~/mohamed-hisham
        </p>
        <p className="hero__stats">
          <span>{totals.sitesLabel} websites</span> · <span>{totals.yearsLabel} years</span>
        </p>
        <div className="hero__act">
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
