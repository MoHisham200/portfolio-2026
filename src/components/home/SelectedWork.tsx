import { getProject, heroTheme, hostOf, platformLabel, projects } from "@/lib/work";
import WorkRail, { type RailProject } from "./WorkRail";

/** The eight strongest, mixed platforms. */
const PICKS = ["mujaddid", "elovyn", "lamabed", "ladhaa", "alansaf", "rainbowtoy-store", "taaboodk-sa", "noviq-sa"];

export default function SelectedWork() {
  const picked: RailProject[] = PICKS.flatMap((slug) => {
    const p = getProject(slug);
    if (!p) return [];
    const theme = heroTheme(p);
    return [
      {
        slug: p.slug,
        name: p.name,
        ...(p.nameAr ? { nameAr: p.nameAr } : {}),
        industry: p.industry,
        platform: platformLabel(p),
        host: hostOf(p.url),
        ground: theme.ground,
        glow: theme.glow,
        desktop: p.thumbs.desktop,
        mobile: p.thumbs.mobile,
      },
    ];
  });
  return <WorkRail projects={picked} total={projects.length} />;
}
