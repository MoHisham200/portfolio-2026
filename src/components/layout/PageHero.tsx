import type { ReactNode } from "react";
import Container from "@/components/ui/Container";
import SplitReveal from "@/components/ui/SplitReveal";

type Props = {
  title: string;
  lead: string;
  children?: ReactNode;
};

/**
 * Placeholder page hero (scaffold only): fills the first screen, headline set
 * large at the bottom-left, lead and actions underneath. Real heroes replace this.
 */
export default function PageHero({ title, lead, children }: Props) {
  return (
    <section className="relative flex min-h-svh items-end pt-32 pb-[clamp(3rem,8vh,6rem)]">
      <Container>
        <SplitReveal as="h1" className="max-w-[16ch] text-display">
          {title}
        </SplitReveal>
        <div className="mt-8 flex max-w-2xl flex-col gap-8 md:mt-10">
          <p className="max-w-[56ch] text-lg text-muted">{lead}</p>
          {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
        </div>
      </Container>
    </section>
  );
}
