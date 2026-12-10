import type { Metadata } from "next";
import { Stack, StackOver, StackUnder } from "@/components/motion/Stack";
import CustomCode from "@/components/work/CustomCode";
import PortfolioShowcase from "@/components/work/PortfolioShowcase";
import WorkHero from "@/components/work/WorkHero";
import WorkIndex from "@/components/work/WorkIndex";
import { pageMetadata } from "@/lib/metadata";
import { toCard } from "@/lib/work-card";
import { filters, projects, stats } from "@/lib/work";

const platformNames = "Salla, Zid, Shopify and WordPress";

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description: `${stats.projects} live stores and sites by Mohamed Hisham on ${platformNames}, each shown in its own brand with desktop and mobile views.`,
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
  const markets = stats.countries.join(" · ");

  return (
    <>
      <Stack>
        <StackUnder>
          <WorkHero
            lead={`Online stores and company sites for brands in Saudi Arabia and the UK, built on ${platformNames}. Every one is live. Each is shown in its own colours.`}
            markets={`Markets: ${markets}`}
            counters={[
              { value: stats.projects, label: "Live projects" },
              { value: stats.platforms, label: "Platforms" },
              { value: stats.countries.length, label: "Markets" },
            ]}
          />
        </StackUnder>
        <StackOver>
          <WorkIndex
            cards={cards}
            filters={filters}
            allLine={`${stats.projects} projects across ${stats.platforms} platforms. Pick a platform to see what I do on it.`}
          />
          <PortfolioShowcase />
        </StackOver>
      </Stack>
      <CustomCode />
    </>
  );
}
