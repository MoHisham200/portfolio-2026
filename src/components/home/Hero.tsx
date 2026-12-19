import { useRef } from "react";
import Button from "@/components/ui/Button";
import { imageSources } from "@/components/media/Img";
import { totals } from "@/lib/stats";
import { useHeroMotion } from "./hero-motion";
import { PORTRAIT, PORTRAIT_SIZES } from "./hero-portrait";

/** Each pin names a layer of the work; `key` places it (styles/hero.css). */
const PINS = [
  { key: "salla", label: "Salla · Zid" },
  { key: "shopify", label: "Shopify" },
  { key: "wordpress", label: "WordPress" },
  { key: "sites", label: `${totals.sitesLabel} websites` },
];

/**
 * Home hero, "inspect": the portrait is an element under devtools. On scroll it
 * comes apart into its box-model layers, pins name what gets built, and it all
 * closes up again as the next section slides over (hero-motion.ts). The markup is
 * the finished, composed layout: script only animates from it and back to it.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  useHeroMotion(root);
  const picture = imageSources(PORTRAIT);

  return (
    <section ref={root} aria-labelledby="hero-title" className="hero">
      <div className="hero__pin" data-scene="grid-calm">
        <div className="hero__copy">
          <p className="hero__eyebrow" data-in="fade">
            &lt;developer /&gt; · Egypt · remote
          </p>
          <h1 id="hero-title" className="hero__name" translate="no">
            <span className="hero__line">
              <span data-in="name">Mohamed</span>
            </span>{" "}
            <span className="hero__line">
              <span data-in="name">Hisham</span>
            </span>
          </h1>
          <p className="hero__role" data-in="fade">
            WordPress &amp; e-commerce developer · vibe&nbsp;coder
          </p>
          <p className="hero__count" data-in="fade">
            {totals.sitesLabel} websites built
          </p>
        </div>

        <div className="hero__stack">
          <div className="hero__tilt">
            <div className="hero__box">
              <div className="hero__layer hero__layer--margin" aria-hidden="true">
                <div className="hero__skin" data-in="layer">
                  <span className="hero__tag">margin</span>
                </div>
              </div>
              <div className="hero__layer hero__layer--padding" aria-hidden="true">
                <div className="hero__skin" data-in="layer">
                  <span className="hero__tag">padding</span>
                </div>
              </div>
              <div className="hero__layer hero__layer--content">
                <div className="hero__shot" data-in="layer">
                  <picture>
                    {picture.avif && <source type="image/avif" srcSet={picture.avif} sizes={PORTRAIT_SIZES} />}
                    <img
                      src={picture.src}
                      srcSet={picture.srcSet}
                      sizes={PORTRAIT_SIZES}
                      width={picture.width}
                      height={picture.height}
                      alt="Mohamed Hisham smiling, arms crossed, in a dark T-shirt"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </picture>
                  <span className="hero__frame" aria-hidden="true" />
                  <span className="hero__chip" aria-hidden="true">
                    img.mohamed
                  </span>
                  <span className="hero__dim" aria-hidden="true">
                    1020 × 1890
                  </span>
                </div>
              </div>
            </div>
          </div>
          <ul className="hero__pins" aria-label="What I build">
            {PINS.map((pin) => (
              <li key={pin.key} className={`hero__pin-item hero__pin-item--${pin.key}`}>
                <span className="hero__note">{pin.label}</span>
                <svg className="hero__lead" viewBox="0 0 72 2" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <line x1="0" y1="1" x2="72" y2="1" pathLength="1" />
                </svg>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__act" data-in="fade">
          <Button href="/contact" size="lg" arrow className="hero__cta">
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
