import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Magnetic from "@/components/ui/Magnetic";
import SplitReveal from "@/components/ui/SplitReveal";
import Portrait from "@/components/media/Portrait";
import hero from "../../../public/images/me/hero.webp";
import HeroIntro from "./HeroIntro";

const roles = ["E-commerce & WordPress developer", "Front-end", "Vibe coder"];

/**
 * Home hero. The name is the one authored moment (masked line reveal); the portrait
 * clears out of the background's pixel grid. The supporting lines settle in after.
 */
export default function Hero() {
  return (
    <section
      className="relative flex min-h-svh flex-col justify-end pt-28 pb-8 md:pt-32 lg:pb-10"
    >
      <Container className="relative grid items-end gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="relative z-10 flex flex-col gap-8 lg:col-span-7 lg:pb-6">
          <SplitReveal
            as="h1"
            delay={0.05}
            className="text-[clamp(3.5rem,2rem+6.4vw,6rem)] leading-[0.9] tracking-[-0.03em]"
          >
            Mohamed
            <br />
            Hisham
          </SplitReveal>

          <HeroIntro className="flex flex-col gap-6 md:gap-8">
            <ul
              aria-label="Roles"
              data-hero-item
              className="flex flex-col gap-1 font-mono text-xs text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3"
            >
              {roles.map((r, i) => (
                <li key={r} className="flex items-center gap-3">
                  {i > 0 && (
                    <span aria-hidden="true" className="hidden text-subtle sm:inline">
                      /
                    </span>
                  )}
                  {r}
                </li>
              ))}
            </ul>
            <p data-hero-item className="max-w-[40ch] text-xl text-muted">
              I build online stores and front-ends that load fast and sell.{" "}
              <span className="text-text">Five years of Salla, Zid, Shopify and WordPress</span>, plus
              custom code when a platform is not enough.
            </p>
            <div data-hero-item className="flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button href="/work" size="lg" arrow>
                  View work
                </Button>
              </Magnetic>
              <Button href="/contact" variant="ghost" size="lg">
                Let&apos;s talk
              </Button>
            </div>
          </HeroIntro>
        </div>

        <div className="relative lg:col-span-5 lg:pl-[8%]">
          <Portrait
            hero
            src={hero}
            alt="Mohamed Hisham, smiling, hands in pockets"
            sizes="(min-width: 1440px) 480px, (min-width: 1024px) 34vw, calc(100vw - 2.5rem)"
            position="50% 22%"
            className="aspect-[5/6] w-full sm:aspect-[16/11] lg:aspect-[3/4]"
          />
        </div>
      </Container>

      <Container className="mt-8 flex items-center justify-between font-mono text-xs text-subtle lg:mt-10">
        <span>Egypt / working remote</span>
        <span className="flex items-center gap-3" aria-hidden="true">
          Scroll
          <span className="scroll-cue__line relative block h-8 w-px overflow-hidden bg-line-strong" />
        </span>
      </Container>
    </section>
  );
}
