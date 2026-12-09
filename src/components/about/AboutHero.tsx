import Button from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";
import Container from "@/components/ui/Container";
import SplitReveal from "@/components/ui/SplitReveal";
import Portrait from "@/components/media/Portrait";
import aboutMain from "../../../public/images/me/about-main.webp";
import HeroIntro from "@/components/home/HeroIntro";

const facts = [
  { k: "Based in", v: "Egypt, working remote" },
  { k: "Studied", v: "Computers & Information, Mansoura University, 2025" },
  { k: "Now", v: "WordPress Developer at Moharb" },
];

export default function AboutHero() {
  return (
    <section className="relative pt-32 pb-(--section-y) md:pt-40">
      <Container>
        <SplitReveal as="h1" className="max-w-[15ch] text-display">
          Developer by degree. Store builder by trade.
        </SplitReveal>

        <div className="mt-12 grid gap-10 md:mt-20 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-5">
            <Portrait
              hero
              src={aboutMain}
              alt="Mohamed Hisham, standing with his hands behind his back"
              sizes="(min-width: 1440px) 570px, (min-width: 768px) 40vw, calc(100vw - 2.5rem)"
              position="50% 25%"
              className="aspect-[4/5] w-full"
            />
          </div>
          <HeroIntro className="flex flex-col justify-end gap-10 md:col-span-6 md:col-start-7" delay={0.4}>
            <p data-hero-item className="max-w-[34ch] text-2xl leading-[1.25] text-text">
              I&apos;m Mohamed, a WordPress and e-commerce developer. For five years I&apos;ve built online
              stores that people actually buy from.
            </p>
            <dl data-hero-item className="border-t border-line">
              {facts.map((f) => (
                <div key={f.k} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[8rem_1fr] sm:gap-6">
                  <dt className="font-mono text-xs leading-6 text-subtle">{f.k}</dt>
                  <dd className="text-muted">{f.v}</dd>
                </div>
              ))}
            </dl>
            <div data-hero-item>
              <Magnetic>
                <Button href="/contact" arrow>
                  Work with me
                </Button>
              </Magnetic>
            </div>
          </HeroIntro>
        </div>
      </Container>
    </section>
  );
}
