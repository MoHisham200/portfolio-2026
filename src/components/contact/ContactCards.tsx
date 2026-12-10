import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { Copy, External } from "@/components/icons/ui";
import CopyEmail from "@/components/ui/CopyEmail";
import { site, socials } from "@/lib/site";

const linkedin = socials.find((s) => s.label === "LinkedIn")!;
const github = socials.find((s) => s.label === "GitHub")!;

const cards: { label: string; brand: BrandName; value: string; href: string; note: string }[] = [
  { label: "WhatsApp", brand: "whatsapp", value: site.phone, href: site.whatsapp, note: "Quick questions" },
  { label: "LinkedIn", brand: "linkedin", value: "Mohamed Hisham", href: linkedin.href, note: "Work history" },
  { label: "GitHub", brand: "github", value: "MoHisham200", href: github.href, note: "Code and experiments" },
];

const card = "group flex min-h-24 flex-col justify-between gap-4 rounded-lg bg-surface-2 p-5 shadow-sm";

export default function ContactCards() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      <li>
        <div data-tilt className={card}>
          <span className="text-sm text-subtle">Email, best for briefs and files</span>
          <a href={`mailto:${site.email}`} className="flex min-h-9 items-center text-lg break-all">
            <span className="link-draw [--link-line:var(--accent)]">{site.email}</span>
          </a>
          <CopyEmail className="inline-flex min-h-9 w-fit items-center gap-2 rounded-full px-3 text-sm text-muted shadow-[inset_0_0_0_1px_var(--line-strong)] hover:text-text">
            <Copy className="size-3.5" />
            Copy address
          </CopyEmail>
        </div>
      </li>
      {cards.map((c) => (
        <li key={c.label}>
          <a href={c.href} target="_blank" rel="noopener noreferrer" data-tilt className={card}>
            <span className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-3 text-sm text-subtle">
                <BrandIcon name={c.brand} />
                {c.label}
              </span>
              <External className="text-subtle group-hover:text-accent" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-lg break-all text-text">{c.value}</span>
              <span className="text-sm text-muted">{c.note}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
