import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Portrait from "@/components/media/Portrait";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import TransitionLink from "@/components/transition/TransitionLink";
import CairoClock from "@/components/layout/CairoClock";
import hero from "../../../public/images/me/hero.webp";
import HeroIntro from "./HeroIntro";
import TypedPlatform from "./TypedPlatform";

const marks: [BrandName, string, string][] = [
  ["salla", "Salla", "salla"],
  ["zid", "Zid", "zid"],
  ["shopify", "Shopify", "shopify"],
  ["wordpress", "WordPress", "wordpress"],
  ["woocommerce", "WooCommerce", "woocommerce"],
  ["easyorder", "EasyOrder", "easyorder"],
  ["rekaz", "Rekaz", "rekaz"],
  ["claudecode", "Claude Code", "custom"],
];

/**
 * Home hero. Desktop: the offer on the left, the portrait on the right. Phone:
 * a small portrait beside the name, then the offer, so the face and the action
 * are both on the first screen.
 */
export default function Hero() {
  return (
    <section data-scene="field" data-pointer className="flex min-h-svh flex-col justify-center pt-24 pb-6 md:pt-28">
      <Container className="hero-grid">
        <p className="hero-grid__who">
          <span className="block font-display text-xl font-bold">Mohamed Hisham</span>
          <span className="block text-sm text-muted">WordPress, e-commerce and front-end developer</span>
          <span className="hero-chip">
            <span aria-hidden="true" className="size-1.5 bg-accent" />
            Cairo <CairoClock className="text-text" />
          </span>
        </p>

        <div className="hero-grid__photo">
          <Portrait
            hero
            src={hero}
            alt="Mohamed Hisham, smiling, hands in pockets"
            caption="Egypt, working remote"
            sizes="(min-width: 1440px) 520px, (min-width: 1024px) 36vw, 112px"
            position="50% 20%"
            className="h-full w-full max-lg:[&_figcaption]:hidden"
          />
        </div>

        <h1 className="hero-grid__title">
          Stores that sell,
          <br />
          built on <TypedPlatform />
        </h1>

        <HeroIntro className="hero-grid__rest">
          <p data-hero-item className="max-w-[44ch] text-lg text-muted">
            For brands in Saudi Arabia, Egypt and the Gulf. Fast pages, clean theme code, custom work where the
            platform stops.
          </p>
          <div data-hero-item className="flex flex-wrap items-center gap-3">
            <Button href="/contact" size="lg" arrow>
              Start a project
            </Button>
            <Button href="/work" variant="ghost" size="lg">
              See the work
            </Button>
          </div>
          <ul data-hero-item aria-label="Platforms" className="grid grid-cols-8 items-center sm:flex sm:gap-1">
            {marks.map(([brand, label, id]) => (
              <li key={brand}>
                <TransitionLink
                  href={`/work?platform=${id}`}
                  title={label}
                  className="group flex h-11 w-full items-center justify-center rounded-md sm:w-11"
                >
                  <BrandIcon name={brand} label={label} className={brand === "woocommerce" ? "size-8" : "size-6"} />
                </TransitionLink>
              </li>
            ))}
          </ul>
        </HeroIntro>
      </Container>
    </section>
  );
}
