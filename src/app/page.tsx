import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import Proof from "@/components/home/Proof";
import Platforms from "@/components/home/Platforms";
import SelectedWork from "@/components/home/SelectedWork";
import UnderTheHood from "@/components/home/UnderTheHood";
import ServiceList from "@/components/home/ServiceList";
import GitLog from "@/components/home/GitLog";
import PortfolioTeaser from "@/components/home/PortfolioTeaser";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

/**
 * Home. Each section has its own grid, density and background so the page never
 * repeats itself: offer, proof, platforms, work, code, services, process,
 * portfolios, then the closing call in the footer.
 */
export default function HomePage() {
  return (
    <>
      <Stack>
        <StackUnder>
          <Hero />
        </StackUnder>
        <StackOver className="rounded-b-[clamp(1.25rem,3vw,2.5rem)]">
          <Proof />
          <Platforms />
        </StackOver>
      </Stack>

      <SelectedWork />
      <UnderTheHood />
      <div className="bg-surface-1">
        <ServiceList />
      </div>
      <GitLog />
      <div className="bg-surface-1">
        <PortfolioTeaser />
      </div>
    </>
  );
}
