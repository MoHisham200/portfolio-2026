import type { Metadata } from "next";
import AboutHero from "@/components/about/AboutHero";
import Story from "@/components/about/Story";
import Timeline from "@/components/about/Timeline";
import Skills from "@/components/about/Skills";
import HowIWork from "@/components/about/HowIWork";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Mohamed Hisham: WordPress, e-commerce and front-end developer from Egypt. Mansoura University graduate, WordPress Developer at Moharb, 5+ years of building online stores.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <Stack>
        <StackUnder>
          <AboutHero />
        </StackUnder>
        <StackOver className="rounded-b-[clamp(1.25rem,3vw,2.5rem)]">
          <Story />
        </StackOver>
      </Stack>

      <Timeline />

      <Stack>
        <StackUnder>
          <Skills />
        </StackUnder>
        <StackOver>
          <HowIWork />
        </StackOver>
      </Stack>
    </>
  );
}
