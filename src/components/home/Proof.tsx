import Container from "@/components/ui/Container";
import Odometer from "@/components/ui/Odometer";
import { totals } from "@/lib/stats";

const figures = [
  { value: totals.sitesLabel, label: "sites and stores delivered", span: "col-span-2 lg:col-span-5" },
  { value: totals.yearsLabel, label: "years", span: "lg:col-span-2" },
  { value: String(totals.markets), label: "markets: Saudi Arabia, Egypt, the Gulf", span: "lg:col-span-3" },
  { value: String(totals.platforms), label: "platforms", span: "col-span-2 lg:col-span-2" },
];

/** The proof, as one dense ruled strip. */
export default function Proof() {
  return (
    <section data-scene="wave" aria-label="In numbers">
      <Container>
        <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-12">
          {figures.map((f) => (
            <div key={f.label} className={`flex flex-col justify-between gap-3 bg-surface-1 py-8 pr-4 lg:px-6 lg:py-12 ${f.span} max-lg:odd:pr-4 max-lg:even:pl-4`}>
              <dt className="order-2 max-w-[22ch] text-sm text-muted">{f.label}</dt>
              <dd className="order-1 font-display text-[clamp(3.5rem,2rem+5vw,6.5rem)] leading-none font-bold tracking-[-0.03em] [font-variation-settings:'opsz'_96]">
                <Odometer value={f.value} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
