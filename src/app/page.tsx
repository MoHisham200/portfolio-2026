import Hero from "@/components/home/Hero";
import Proof from "@/components/home/Proof";
import Platforms from "@/components/home/Platforms";
import SelectedWork from "@/components/home/SelectedWork";
import LiveSamples from "@/components/home/LiveSamples";
import ServiceList from "@/components/home/ServiceList";
import Process from "@/components/home/Process";
import PortfolioTeaser from "@/components/home/PortfolioTeaser";
import { PlatformBand, StackBand } from "@/components/ui/Bands";
import { pageMeta } from "@/lib/metadata";
import { site } from "@/lib/site";

export const meta = () =>
  pageMeta({ description: site.description, path: "/" });

/**
 * Home. Each section has its own grid, density and background so the page never
 * repeats itself: the fly-through hero, which lands in the work rail, then proof,
 * the platform switcher, a band of the platforms, live samples, a band of the code,
 * the glass service deck, the git log, the portfolio carousel, then the closing
 * call in the footer.
 */
export default function HomePage() {
  return (
    <>
      {/* The hero hands its last screenshot to the rail: keep these two siblings. */}
      <Hero />
      <SelectedWork />

      <div className="rounded-[clamp(1.25rem,3vw,2.5rem)] bg-surface-1">
        <Proof />
        <Platforms />
      </div>
      <PlatformBand className="my-[clamp(1rem,3vw,2.5rem)]" />
      <LiveSamples />
      <StackBand className="my-[clamp(1rem,3vw,2.5rem)]" />
      <ServiceList />
      <Process />
      <div className="bg-surface-1">
        <PortfolioTeaser />
      </div>
    </>
  );
}
