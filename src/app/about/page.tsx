import Opening from "@/components/about/Opening";
import WorkLoop from "@/components/about/WorkLoop";
import Chapters from "@/components/about/Chapters";
import Mosaic from "@/components/about/Mosaic";
import Experience from "@/components/about/Experience";
import Teaching from "@/components/about/Teaching";
import Toolkit from "@/components/about/Toolkit";
import Closing from "@/components/about/Closing";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import { pageMeta } from "@/lib/metadata";
import { totals } from "@/lib/stats";

export const meta = () =>
  pageMeta({
  title: "About",
  description: `Mohamed Hisham: WordPress, e-commerce and front-end developer in Egypt. ${totals.sitesLabel} sites and stores, ${totals.yearsLabel} years, remote for KSA, Egypt and the Gulf.`,
  path: "/about",
});

/**
 * A long read: the opening, real stores drifting by, the story as chapters, the
 * figure built from screenshots, the roles, the talk sliding over them, the
 * skills as rings, and how I work.
 */
export default function AboutPage() {
  return (
    <>
      <Opening />
      <WorkLoop />
      <Chapters />
      <Mosaic />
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
