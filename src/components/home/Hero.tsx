import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { getProject } from "@/lib/work";
import { totals } from "@/lib/stats";
import HeroIntro from "./HeroIntro";
import TypedPlatform from "./TypedPlatform";
import Orbit, { type OrbitCard } from "./Orbit";

const shot = (slug: string, platform: string): OrbitCard[] => {
  const p = getProject(slug);
  return p ? [{ kind: "shot", key: slug, src: p.thumbs.desktop, name: p.name, platform }] : [];
};

/** Eight from 768px up, the first six on a phone. */
const cards: OrbitCard[] = [
  { kind: "brand", key: "salla", brand: "salla", label: "Salla" },
  ...shot("mujaddid", "Salla"),
  { kind: "brand", key: "wordpress", brand: "wordpress", label: "WordPress" },
  { kind: "vibe", key: "vibe" },
  { kind: "brand", key: "shopify", brand: "shopify", label: "Shopify" },
  ...shot("elovyn", "WordPress"),
  { kind: "brand", key: "zid", brand: "zid", label: "Zid" },
  { kind: "code", key: "code" },
];

const platforms: [BrandName, string][] = [
  ["salla", "Salla"],
  ["zid", "Zid"],
  ["shopify", "Shopify"],
  ["wordpress", "WordPress"],
  ["easyorder", "EasyOrder"],
  ["rekaz", "Rekaz"],
];

/**
 * Home hero: the offer on the left, and on the right the cut-out portrait with the
 * work orbiting him. Phone: the stage first (smaller ring, six cards), then the
 * offer, so the face and the action are both on the first screen.
 */
export default function Hero() {
  return (
    <section data-scene="field" data-pointer aria-labelledby="hero-title" className="hero flex min-h-svh flex-col justify-center pt-20 pb-8 md:pt-28">
      <Container className="hero__grid">
        <div className="hero__stage">
          <Orbit
            cards={cards}
            side={{
              left: (
                <>
                  <p className="font-display text-3xl leading-none font-bold tracking-[-0.02em] tabular-nums">{totals.sitesLabel}</p>
                  <p className="mt-1 text-sm text-muted">websites and stores delivered</p>
                </>
              ),
              right: (
                <>
                  <p className="text-sm text-muted">Built on</p>
                  <ul aria-label="Platforms" className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
                    {platforms.map(([brand, label]) => (
                      <li key={brand} className="flex items-center gap-1.5 text-sm whitespace-nowrap">
                        <BrandIcon name={brand} className="size-3.5" />
                        {label}
                      </li>
                    ))}
                  </ul>
                </>
              ),
            }}
          />
        </div>

        <HeroIntro className="hero__copy" delay={0.1}>
          <h1 id="hero-title" data-hero-item className="hero__title">
            Stores that sell,
            <br />
            built on <TypedPlatform />
          </h1>
          <p data-hero-item className="max-w-[42ch] text-lg text-muted">
            I&rsquo;m Mohamed Hisham: stores and company sites for brands in Saudi Arabia, Egypt and the Gulf.
          </p>
          <div data-hero-item className="flex flex-wrap items-center gap-3">
            <Button href="/contact" size="lg" arrow>
              Start a project
            </Button>
            <Button href="/work" variant="ghost" size="lg">
              See the work
            </Button>
          </div>
        </HeroIntro>
      </Container>
    </section>
  );
}
