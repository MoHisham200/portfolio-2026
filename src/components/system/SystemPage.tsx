import type { ReactNode } from "react";
import Container from "@/components/ui/Container";
import SplitReveal from "@/components/ui/SplitReveal";
import HeroIntro from "@/components/home/HeroIntro";
import Terminal from "./Terminal";

/** Shared layout for the 404 and error pages: statement on the left, a working terminal on the right. */
export default function SystemPage({
  title,
  lead,
  actions,
  variant,
}: {
  title: string;
  lead: string;
  actions: ReactNode;
  variant: "not-found" | "error";
}) {
  return (
    <section data-scene="field" className="flex min-h-svh items-center pt-32 pb-(--section-y)">
      <Container className="await-fonts grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-6">
        {/* Same entrance as the page heroes: the headline reveal, then the rest
            settles in, which also keeps the web-font swap from moving visible text. */}
        <div className="flex flex-col gap-8 lg:col-span-6">
          <SplitReveal as="h1" className="max-w-[12ch] text-display">
            {title}
          </SplitReveal>
          <HeroIntro className="flex flex-col gap-8" delay={0.35}>
            <p data-hero-item className="max-w-[40ch] text-xl text-muted">
              {lead}
            </p>
            <div data-hero-item className="flex flex-wrap items-center gap-3">
              {actions}
            </div>
          </HeroIntro>
        </div>
        <HeroIntro className="lg:col-span-6" delay={0.55}>
          <div data-hero-item>
            <Terminal variant={variant} label={variant === "error" ? "Error terminal" : "Page not found terminal"} />
          </div>
        </HeroIntro>
      </Container>
    </section>
  );
}
