import Container from "@/components/ui/Container";
import Odometer from "@/components/ui/Odometer";
import { totals } from "@/lib/stats";

const figures = [
  { value: totals.sitesLabel, label: "websites and stores delivered", span: "lg:col-span-7" },
  { value: totals.yearsLabel, label: "years of experience", span: "lg:col-span-5" },
];

/** The proof, as one dense ruled strip. */
export default function Proof() {
  return (
    <section data-scene="wave" aria-label="In numbers">
      <Container>
        <dl className="grid grid-cols-2 lg:grid-cols-12">
          {figures.map((f) => (
            <div key={f.label} className={`flex flex-col justify-between gap-3 bg-surface-1 py-8 pr-4 not-first:border-l not-first:border-line not-first:pl-4 lg:px-6 lg:py-12 ${f.span}`}>
              <dt className="order-2 max-w-[30ch] text-sm text-muted">{f.label}</dt>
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
