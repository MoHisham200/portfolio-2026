import Hero from "@/components/home/Hero";
import Proof from "@/components/home/Proof";
import Platforms from "@/components/home/Platforms";
import SelectedWork from "@/components/home/SelectedWork";
import LiveSamples from "@/components/home/LiveSamples";
import ServiceList from "@/components/home/ServiceList";
import GitLog from "@/components/home/GitLog";
import PortfolioTeaser from "@/components/home/PortfolioTeaser";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import { PlatformBand, StackBand } from "@/components/ui/Bands";
import { pageMeta } from "@/lib/metadata";
import { site } from "@/lib/site";

export const meta = () =>
  pageMeta({ description: site.description, path: "/" });

/**
 * Home. Each section has its own grid, density and background so the page never
 * repeats itself: the orbit hero, proof, the platform switcher, a band of the
 * platforms, work, live samples, a band of the code, the glass service deck, the
 * git log, the portfolio carousel, then the closing call in the footer.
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

      <PlatformBand className="my-[clamp(1rem,3vw,2.5rem)]" />
      <SelectedWork />
      <LiveSamples />
      <StackBand className="my-[clamp(1rem,3vw,2.5rem)]" />
      <ServiceList />
      <GitLog />
      <div className="bg-surface-1">
        <PortfolioTeaser />
      </div>
    </>
  );
}
