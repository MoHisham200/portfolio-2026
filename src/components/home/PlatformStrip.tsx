const platforms = [
  "Salla",
  "Zid",
  "Shopify",
  "WordPress",
  "WooCommerce",
  "EasyOrder",
  "Rekaz",
  "Next.js",
  "React",
];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {platforms.map((p) => (
        <li key={p} className="flex items-center">
          <span className="px-[clamp(1.25rem,3vw,2.75rem)] font-mono text-[clamp(1.125rem,0.9rem+1vw,1.75rem)] tracking-tight text-muted transition-colors duration-200 hover:text-text">
            {p}
          </span>
          <span aria-hidden="true" className="size-1.5 bg-accent/70" />
        </li>
      ))}
    </ul>
  );
}

/**
 * The platforms Mohamed ships on, as a slow mono strip. Pauses on hover/focus;
 * under reduced motion it stops and the first row stays readable.
 */
export default function PlatformStrip() {
  return (
    <section aria-label="Platforms I build on" className="border-b border-line py-8 md:py-10">
      <div className="marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="marquee__track flex w-max">
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}
