import Container from "@/components/ui/Container";
import SplitReveal from "@/components/ui/SplitReveal";
import Portrait from "@/components/media/Portrait";
import contactPhoto from "../../../public/images/me/contact.webp";
import CairoClock from "@/components/layout/CairoClock";
import HeroIntro from "@/components/home/HeroIntro";

export default function ContactHero() {
  return (
    <section className="relative pt-32 pb-(--section-y) md:pt-40">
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
              <p className="glass inline-flex min-h-10 items-center gap-3 rounded-full px-4 text-sm">
                <span className="live-dot relative size-2 rounded-full bg-accent" aria-hidden="true" />
                Available for new projects
              </p>
              <p className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm text-muted shadow-[inset_0_0_0_1px_var(--line-strong)]">
                <CairoClock className="text-text" />
                in Cairo, GMT+2
              </p>
            </div>
          </HeroIntro>
        </div>
        <div className="hidden md:col-span-4 md:block">
          <Portrait
            hero
            src={contactPhoto}
            alt="Mohamed Hisham in a black suit"
            sizes="(min-width: 1440px) 440px, 32vw"
            position="50% 20%"
            cols={5}
            className="aspect-[4/5] w-full"
          />
        </div>
      </Container>
    </section>
  );
}
