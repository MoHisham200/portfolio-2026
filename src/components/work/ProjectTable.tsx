import { External } from "@/components/icons/ui";
import TransitionLink from "@/components/transition/TransitionLink";
import { formatCount } from "@/lib/stats";
import type { PlatformGroup } from "@/lib/work";
import type { CardData } from "@/lib/work-card";
import PlatformMark from "./PlatformMark";
import ProjectName from "./ProjectName";

type Props = {
  groups: { group: PlatformGroup; cards: CardData[] }[];
  visible: (c: CardData) => boolean;
};

/**
 * The index view: the same projects as a dense ruled table, one row each, grouped
 * by platform (each group keeps the section anchor). On a phone the industry moves
 * under the name and the live link shrinks to its arrow.
 */
export default function ProjectTable({ groups, visible }: Props) {
  // The year column appears once at least one project has a year.
  const withYear = groups.some((g) => g.cards.some((c) => c.year));

  return (
    <table className="work-table">
      <caption className="sr-only">Selected projects by platform</caption>
      <thead>
        <tr>
          <th scope="col" className="max-md:w-full">
            Project
          </th>
          <th scope="col">
            <span className="max-md:sr-only">Platform</span>
          </th>
          <th scope="col" className="max-md:hidden">
            Industry
          </th>
          {withYear && (
            <th scope="col" className="max-md:hidden">
              Year
            </th>
          )}
          <th scope="col" className="whitespace-nowrap">
            Live<span className="max-md:sr-only"> site</span>
          </th>
        </tr>
      </thead>
      {groups.map(({ group, cards }) => {
        const rows = cards.filter(visible);
        if (!rows.length) return null;
        return (
          <tbody key={group.id} id={group.id} className="work-anchor">
            <tr className="work-table__group">
              <th scope="rowgroup" colSpan={withYear ? 5 : 4}>
                <span className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-display text-lg font-bold text-text">{group.label}</span>
                  <span className="font-mono text-xs text-subtle tabular-nums">
                    {rows.length} shown, {formatCount(group.delivered)} delivered
                  </span>
                </span>
              </th>
            </tr>
            {rows.map((c) => (
              <tr key={c.slug}>
                <th scope="row">
                  <TransitionLink href={`/work/${c.slug}`} data-cursor="view case" className="group flex min-h-11 items-center gap-3">
                    <span aria-hidden="true" className="work-table__swatch" style={{ background: c.accent }} />
                    <span className="min-w-0">
                      <span className="link-draw font-medium">
                        <ProjectName name={c.name} nameAr={c.nameAr} stacked />
                      </span>
                      <span className="block text-xs text-muted md:hidden">{c.industry}</span>
                    </span>
                  </TransitionLink>
                </th>
                <td>
                  <span className="flex items-center gap-2 text-muted">
                    <PlatformMark name={c.platformLabel} />
                    <span className="max-md:sr-only">{c.platformLabel}</span>
                  </span>
                </td>
                <td className="text-muted max-md:hidden">{c.industry}</td>
                {withYear && <td className="font-mono text-xs text-muted tabular-nums max-md:hidden">{c.year}</td>}
                <td>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="open ↗"
                    aria-label={`Open ${c.host} in a new tab`}
                    className="inline-flex min-h-11 min-w-11 items-center justify-end gap-2 font-mono text-xs text-muted transition-colors duration-200 hover:text-accent"
                  >
                    <span className="max-lg:hidden">{c.host}</span>
                    <External className="size-4" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        );
      })}
    </table>
  );
}
