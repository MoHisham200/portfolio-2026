"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import TransitionLink from "@/components/transition/TransitionLink";
import BrandIcon, { type BrandName } from "@/components/icons/BrandIcon";
import { ArrowRight } from "@/components/icons/ui";
import { useNear } from "@/lib/use-near";

export type BoardEntry = {
  id: string;
  label: string;
  brand: BrandName;
  count: number;
  countLabel: string;
  does: string;
  shots: { src: string; alt: string }[];
  /** How many of this platform are in the Work selection. */
  shown: number;
};

/**
 * Every platform with its delivered total. The bar behind each name is that
 * total against the largest one. Pointing at a row (or tapping it) fills the
 * panel; the row and the panel both lead to that platform on /work.
 */
export default function PlatformBoard({ entries }: { entries: BoardEntry[] }) {
  const [id, setId] = useState(entries[0].id);
  const panel = useRef<HTMLDivElement>(null);
  const near = useNear(panel, 300);
  const current = entries.find((e) => e.id === id) ?? entries[0];
  const most = Math.max(...entries.map((e) => e.count));

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <ul className="board lg:col-span-5">
        {entries.map((e) => (
          <li key={e.id}>
            <TransitionLink
              href={`/work?platform=${e.id}`}
              className="board__row group"
              data-on={e.id === id ? "" : undefined}
              style={{ "--share": e.count / most } as CSSProperties}
              onPointerEnter={(ev) => ev.pointerType === "mouse" && setId(e.id)}
              onFocus={() => setId(e.id)}
              onClick={(ev) => {
                // Touch has no hover: the first tap shows the platform, the panel link opens it.
                if (!window.matchMedia("(hover: none)").matches) return;
                ev.preventDefault();
                setId(e.id);
              }}
              aria-label={`${e.label}: ${e.countLabel} delivered`}
            >
              <BrandIcon name={e.brand} className="size-6" />
              <span className="board__name">{e.label}</span>
              <span className="board__count">{e.countLabel}</span>
            </TransitionLink>
          </li>
        ))}
      </ul>

      <div ref={panel} className="board__panel lg:col-span-7" aria-live="polite">
        <div key={current.id} className="board__in flex h-full flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <p className="font-display text-[clamp(3.5rem,2rem+6vw,7rem)] leading-[0.85] font-bold tracking-[-0.03em] tabular-nums [font-variation-settings:'opsz'_96]">
              {current.countLabel}
            </p>
            <p className="max-w-[30ch] text-lg text-muted">{current.does}</p>
          </div>

          {current.shots.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {current.shots.map((s, i) => (
                <li key={s.src} className={`zoom relative aspect-[4/3] overflow-hidden rounded-md bg-surface-3 ${i === 2 ? "max-sm:hidden" : ""}`}>
                  {near && <Image src={s.src} alt={s.alt} fill sizes="(min-width: 1024px) 18vw, 45vw" className="object-cover object-top" />}
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex aspect-[4/1] items-center justify-center rounded-md px-6 text-center text-sm text-subtle shadow-[inset_0_0_0_1px_var(--line)] max-sm:aspect-[2/1]">
              No {current.label} screenshots in this selection yet.
            </p>
          )}

          <TransitionLink href={`/work?platform=${current.id}`} className="group mt-auto inline-flex min-h-11 w-fit items-center gap-2 font-medium">
            <span className="link-draw">
              {current.shown > 0 ? `See ${current.shown} ${current.label} ${current.shown === 1 ? "project" : "projects"}` : `${current.label} on the work page`}
            </span>
            <ArrowRight className="size-4 text-accent" />
          </TransitionLink>
        </div>
      </div>
    </div>
  );
}
