import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import GlassPanel from "@/components/ui/GlassPanel";
import { services } from "@/lib/work";

const entry = services.find((s) => s.id === "custom-code-vibe-coding");

/**
 * Custom code & vibe coding: what gets built from scratch, as glass panels over
 * the live background (same pattern as Services on Home).
 */
export default function CustomCode() {
  if (!entry) return null;
  return (
    <section aria-labelledby="custom-title" className="py-(--section-y)">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs text-subtle">~/custom</p>
            <h2 id="custom-title" className="mt-4 max-w-[16ch] text-4xl">
              {entry.title}.
            </h2>
          </div>
          <p className="max-w-[44ch] text-muted">{entry.summary}</p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 md:gap-5 lg:grid-cols-3">
          {entry.offerings.map((o, i) => (
            <li key={o.title}>
              <GlassPanel
                as="article"
                blur={false}
                className="group flex h-full flex-col gap-8 rounded-lg p-6 transition-[transform,box-shadow] duration-500 ease-out-soft hover:-translate-y-1 hover:shadow-lg md:p-7"
              >
                <span className="font-mono text-xs text-subtle transition-colors duration-200 group-hover:text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="mt-auto flex flex-col gap-3">
                  <h3 className="text-xl">{o.title}</h3>
                  <p className="text-muted">{o.body}</p>
                </div>
              </GlassPanel>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap items-center gap-4 md:mt-16">
          <Button href="/contact" arrow>
            Tell me what you need built
          </Button>
          <span className="font-mono text-xs text-subtle">Next.js · React · Claude Code</span>
        </div>
      </Container>
    </section>
  );
}
