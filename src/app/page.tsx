import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import PlatformStrip from "@/components/home/PlatformStrip";
import Stats from "@/components/home/Stats";
import Services from "@/components/home/Services";
import FeaturedWork from "@/components/home/FeaturedWork";
import Process from "@/components/home/Process";
import FinalCta from "@/components/home/FinalCta";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

/**
 * Home. Sections layer on scroll: each <Stack> keeps its first layer sticky while
 * the next slides over it on an opaque ground, so the page reads as sheets of
 * paper rather than a long strip.
 */
export default function HomePage() {
  return (
    <>
      <Stack>
        <StackUnder>
          <Hero />
        </StackUnder>
        <StackOver className="rounded-b-[clamp(1.25rem,3vw,2.5rem)]">
          <PlatformStrip />
          <Stats />
        </StackOver>
      </Stack>

      <Stack>
        <StackUnder>
          <Services />
        </StackUnder>
        <StackOver>
          <FeaturedWork />
        </StackOver>
      </Stack>

      <Process />
      <FinalCta />
    </>
  );
}
