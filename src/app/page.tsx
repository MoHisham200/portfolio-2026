import Hero from "@/components/home/Hero";
import { PORTRAIT, PORTRAIT_SIZES } from "@/components/home/hero-portrait";
import { imageSources } from "@/components/media/Img";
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

/** The hero portrait is the largest paint: asked for with the document. */
export const links = () => {
  const s = imageSources(PORTRAIT);
  return [
    {
      rel: "preload",
      as: "image" as const,
      type: s.avif ? "image/avif" : "image/webp",
      imageSrcSet: s.avif ?? s.srcSet,
      imageSizes: PORTRAIT_SIZES,
      fetchPriority: "high" as const,
    },
  ];
};

/**
 * Home. Each section has its own grid, density and background so the page never
 * repeats itself: the inspected portrait, which the work rail slides over, then proof,
 * the platform switcher, a band of the platforms, live samples, a band of the code,
 * the glass service deck, the git log, the portfolio carousel, then the closing
 * call in the footer.
 */
export default function HomePage() {
  return (
    <>
      {/* The rail slides up over the end of the hero: keep these two siblings. */}
      <Hero />
      <SelectedWork />

      <div className="rounded-[clamp(1.25rem,3vw,2.5rem)] bg-surface-1">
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
