import Container from "@/components/ui/Container";
import SplitReveal from "@/components/ui/SplitReveal";
import Portrait from "@/components/media/Portrait";
import contactPhoto from "../../../public/images/me/contact.webp";
import CairoClock from "@/components/layout/CairoClock";
import HeroIntro from "@/components/home/HeroIntro";
import Button from "@/components/ui/Button";

export default function ContactHero() {
  return (
    <section data-scene="field" data-pointer className="pt-32 pb-(--section-y) md:pt-40">
      <Container className="grid items-end gap-10 md:grid-cols-12 md:gap-6">
        <div className="flex flex-col gap-10 md:col-span-8">
          <SplitReveal as="h1" className="max-w-[13ch] text-display">
            Tell me what you&apos;re building.
          </SplitReveal>
          <HeroIntro className="flex flex-col gap-8">
            <p data-hero-item className="max-w-[46ch] text-xl text-muted">
              A new store, a redesign, a site that needs fixing or an idea that needs a first version. Send a
              few lines and I&apos;ll reply with questions, a rough plan and a price range.
            </p>
            <div data-hero-item className="flex flex-wrap items-center gap-3">
              <Button href="#brief" arrow>
                Write the brief
              </Button>
              <p className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm text-muted shadow-[inset_0_0_0_1px_var(--line-strong)]">
                <CairoClock className="text-text" />
                in Cairo, GMT+2
              </p>
            </div>
          </HeroIntro>
        </div>
        <div className="hidden md:col-span-3 md:col-start-10 md:block">
          <Portrait
            hero
            src={contactPhoto}
            alt="Mohamed Hisham in a black suit"
            caption="Replies within 24h"
            sizes="288px"
            position="50% 20%"
            // The original is small: never drawn wider than half its pixels.
            className="ml-auto aspect-[4/5] w-full max-w-72"
          />
        </div>
      </Container>
    </section>
  );
}
