import type { Metadata } from "next";
import Opening from "@/components/about/Opening";
import Numbers from "@/components/about/Numbers";
import Story from "@/components/about/Story";
import Experience from "@/components/about/Experience";
import Teaching from "@/components/about/Teaching";
import Toolkit from "@/components/about/Toolkit";
import Closing from "@/components/about/Closing";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import { pageMetadata } from "@/lib/metadata";
import { totals } from "@/lib/stats";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: `Mohamed Hisham: WordPress, e-commerce and front-end developer in Egypt. ${totals.sitesLabel} sites and stores, ${totals.yearsLabel} years, remote for KSA, Egypt and the Gulf.`,
  path: "/about",
});

/** A long read. The one layering moment is the talk sliding over the career. */
export default function AboutPage() {
  return (
    <>
      <Opening />
      <Numbers />
      <Story />
      <Stack>
        <StackUnder>
          <Experience />
        </StackUnder>
        <StackOver className="rounded-b-[clamp(1.25rem,3vw,2.5rem)]">
          <Teaching />
        </StackOver>
      </Stack>
      <Toolkit />
      <Closing />
    </>
  );
}
