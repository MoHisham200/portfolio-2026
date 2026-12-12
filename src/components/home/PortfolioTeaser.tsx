import Img from "@/components/media/Img";
import type { CSSProperties } from "react";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import { External } from "@/components/icons/ui";
import { heroTheme, hostOf, showcase } from "@/lib/work";
import type { ShowcaseItem } from "@/types/project";

function Device({ item, className }: { item: ShowcaseItem; className: string }) {
  const theme = heroTheme(item);
  const media = (
    <div data-tilt className="rail__media zoom" style={{ "--ground": theme.ground, "--glow": theme.glow } as CSSProperties}>
      <div className="device-browser rail__browser">
        <div className="device-browser__bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="ml-2 truncate font-mono text-[10px] leading-none text-subtle">
            {item.url ? hostOf(item.url) : item.slug}
          </span>
        </div>
        <div className="device-browser__screen">
          <Img src={item.thumbs.desktop} alt={`${item.name}'s portfolio on desktop`} fill sizes="(min-width: 1024px) 42vw, 80vw" className="object-cover object-top" />
        </div>
      </div>
      <div className="device-phone rail__phone">
        <div className="device-phone__screen">
          <Img src={item.thumbs.mobile} alt={`${item.name}'s portfolio on a phone`} fill sizes="(min-width: 1024px) 10vw, 22vw" className="object-cover object-top" />
        </div>
      </div>
    </div>
  );
  const caption = (
    <span className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <span className="font-display text-xl font-bold">{item.name}</span>
      <span className="text-sm text-muted">{item.profession}</span>
    </span>
  );
  return (
    <li className={className}>
      {item.url ? (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block rounded-xl outline-offset-4">
          {media}
          {caption}
          <span className="mt-1 flex items-center gap-2 text-sm font-medium">
            <span className="link-draw">Open the live site</span>
            <External className="size-3.5 text-accent" />
          </span>
        </a>
      ) : (
        <>
          {media}
          {caption}
        </>
      )}
    </li>
  );
}

/** Portfolio websites as a service: two that exist, and an offer for yours. */
export default function PortfolioTeaser() {
  return (
    <section aria-labelledby="folio-title" className="py-(--section-y)">
      <Container>
        <ul className="grid gap-x-6 gap-y-12 lg:grid-cols-12">
          {showcase.slice(0, 2).map((item, i) => (
            <Device key={item.slug} item={item} className={i === 0 ? "lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1" : "max-lg:ml-8 lg:col-span-5 lg:col-start-8 lg:row-start-2"} />
          ))}
          <li className="flex flex-col items-start justify-end gap-5 max-lg:order-first lg:col-span-5 lg:col-start-8 lg:row-start-1">
            <h2 id="folio-title" className="max-w-[14ch] text-4xl">
              A site like this for your profession
            </h2>
            <p className="max-w-[40ch] text-muted">
              Doctors, designers, lawyers, engineers: one page that shows your work and gets you contacted.
            </p>
            <Button href="/contact" variant="ghost" arrow>
              Ask for yours
            </Button>
          </li>
        </ul>
      </Container>
    </section>
  );
}
