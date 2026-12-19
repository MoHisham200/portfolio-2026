import HeroSheet from "@/components/hero/HeroSheet";
import HeroSource from "@/components/hero/HeroSource";
import { PORTRAIT, PORTRAIT_BW, PORTRAIT_SIZES, portraitSet } from "@/components/hero/portrait";
import Proof from "@/components/home/Proof";
import Platforms from "@/components/home/Platforms";
import SelectedWork from "@/components/home/SelectedWork";
import RealWork from "@/components/home/RealWork";
import ServiceList from "@/components/home/ServiceList";
import Process from "@/components/home/Process";
import PortfolioTeaser from "@/components/home/PortfolioTeaser";
import { PlatformBand, StackBand } from "@/components/ui/Bands";
import { pageMeta } from "@/lib/metadata";
import { site } from "@/lib/site";

export const meta = () =>
  pageMeta({ description: site.description, path: "/" });

/** The hero portrait is the largest paint: both prints are asked for with the document. */
export const links = () =>
  [PORTRAIT_BW, PORTRAIT].map((src) => ({
    rel: "preload",
    as: "image" as const,
    type: "image/avif",
    imageSrcSet: portraitSet(src, "avif"),
    imageSizes: PORTRAIT_SIZES,
    fetchPriority: "high" as const,
  }));

/**
 * Home. Each section has its own grid, density and background so the page never
 * repeats itself: the portrait that takes its colour (components/hero), the work rail, proof,
 * the platform switcher, a band of the platforms, live samples, a band of the code,
 * the glass service deck, the git log, the portfolio carousel, then the closing
 * call in the footer.
 */
export default function HomePage() {
  return (
    <>
      <HeroSource />
      <HeroSheet>
        <SelectedWork />
      </HeroSheet>

      <div className="overflow-clip rounded-[clamp(1.25rem,3vw,2.5rem)] bg-surface-1">
        <Proof />
        <Platforms />
      </div>
      <PlatformBand className="my-[clamp(1rem,3vw,2.5rem)]" />
      <RealWork />
      <StackBand className="my-[clamp(1rem,3vw,2.5rem)]" />
      <ServiceList />
      <Process />
      <div className="bg-surface-1">
        <PortfolioTeaser />
      </div>
    </>
  );
}
