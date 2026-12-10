import type { Metadata } from "next";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import CustomCode from "@/components/work/CustomCode";
import PortfolioShowcase from "@/components/work/PortfolioShowcase";
import WorkHero from "@/components/work/WorkHero";
import WorkIndex from "@/components/work/WorkIndex";
import { pageMetadata } from "@/lib/metadata";
import { toCard } from "@/lib/work-card";
import { filters, projects, stats } from "@/lib/work";
import { totals } from "@/lib/stats";

const platformNames = "Salla, Zid, Shopify and WordPress";

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description: `${totals.sitesLabel} stores and sites delivered by Mohamed Hisham. ${stats.projects} live ones on ${platformNames}, each shown in its own brand.`,
  path: "/work",
});

/**
 * Work: the most important page. The hero stays under while the index slides
 * over it; each project card carries its own brand colours. Portfolio sites
 * follow on the same sheet; custom code sits on the live field (its glass
 * panels need something behind them).
 */
export default function WorkPage() {
  const cards = projects.map(toCard);
  const countries = stats.countries.join(", ");

  return (
    <>
      <Stack>
        <StackUnder>
          <WorkHero
            lead={`A selection of ${stats.projects} from ${totals.sitesLabel} delivered. Every one here is live and shown in its own colours.`}
            markets={`In this selection: ${countries}`}
            counters={[
              { value: Math.floor(totals.sites / 100) * 100, suffix: "+", label: "Delivered" },
              { value: stats.projects, label: "Shown here" },
              { value: totals.platforms, label: "Platforms" },
            ]}
          />
        </StackUnder>
        <StackOver>
          <WorkIndex
            cards={cards}
            filters={filters}
            allLine={`${stats.projects} selected projects. Pick a platform to see what I do on it.`}
          />
          <PortfolioShowcase />
        </StackOver>
      </Stack>
      <CustomCode />
    </>
  );
}
