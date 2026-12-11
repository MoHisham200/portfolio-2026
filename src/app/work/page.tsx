import type { Metadata } from "next";
import CustomCode from "@/components/work/CustomCode";
import PortfolioShowcase from "@/components/work/PortfolioShowcase";
import WorkIndex from "@/components/work/WorkIndex";
import { pageMetadata } from "@/lib/metadata";
import { totals } from "@/lib/stats";
import { platformGroups, projects } from "@/lib/work";
import { toCard } from "@/lib/work-card";

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description: `${totals.sitesLabel} websites and stores delivered by Mohamed Hisham. ${projects.length} selected ones on Salla, Zid, Shopify and WordPress, each shown in its own colours.`,
  path: "/work",
});

/**
 * Work: the most important page. The delivery split filters a selected sample,
 * shown as a gallery or a dense index; portfolio sites and custom code follow.
 */
export default function WorkPage() {
  return (
    <>
      <WorkIndex cards={projects.map(toCard)} groups={platformGroups} />
      <PortfolioShowcase />
      <CustomCode />
    </>
  );
}
