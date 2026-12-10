"use client";

import Image from "next/image";
import { useState, type PointerEvent } from "react";
import SilhouetteField from "./SilhouetteField";

export type PhotoDims = Record<"hero" | "about" | "talk" | "contact", { w: number; h: number }>;
type Spot = keyof PhotoDims;

const spots: { id: Spot; label: string; alt: string; caption: string; note: string }[] = [
  { id: "hero", label: "Home hero", alt: "Mohamed Hisham smiling, hands in pockets", caption: "mohamed.hisham // developer", note: "Studio shot, cropped to the thighs so the face is large." },
  { id: "about", label: "About main", alt: "Mohamed Hisham standing, hands behind his back", caption: "about.tsx // Egypt, remote", note: "Second studio shot: calmer pose for reading beside text." },
  { id: "talk", label: "About: the talk", alt: "Mohamed Hisham beside the screen of his Vibe Coding talk", caption: "talk: vibe coding at Moharb", note: "Keep the screen: it is the proof. B removes it, so B does not suit this one." },
  { id: "contact", label: "Contact", alt: "Mohamed Hisham in a black suit", caption: "contact // say hello", note: "The only other setting with good light. A 960px source: show it small." },
];

const SIZES = "(min-width: 1024px) 28vw, calc(100vw - 2.5rem)";

export default function PhotoLab({ dims }: { dims: PhotoDims }) {
  const [spot, setSpot] = useState<Spot>("hero");
  const [on, setOn] = useState<string | null>(null);
  const s = spots.find((x) => x.id === spot)!;
  const { w, h } = dims[spot];
  const ratio = { aspectRatio: `${w} / ${h}` };

  const spotlight = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const resetSpotlight = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty("--mx");
    e.currentTarget.style.removeProperty("--my");
  };
  // Touch has no hover: a tap holds the hover state, a second tap releases it.
  const tap = (id: string) => (e: PointerEvent) => e.pointerType !== "mouse" && setOn((v) => (v === id ? null : id));

  return (
    <section id="photos" aria-labelledby="photos-title" className="scroll-mt-6 border-t border-line py-12">
      <h2 id="photos-title" className="mb-5 text-3xl">
        3. Photo treatment
      </h2>
      <div role="group" aria-label="Which photo" className="flex flex-wrap gap-2">
        {spots.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === spot} onClick={() => setSpot(x.id)} className="lab-chip">
            {x.label}
          </button>
        ))}
      </div>
      <p className="mt-3 max-w-[70ch] text-muted" aria-live="polite">
        {s.note}
      </p>

      <div key={spot} className="mt-6 grid items-start gap-8 lg:grid-cols-3 lg:gap-6">
        <figure>
          <div
            className="ph-natural relative overflow-hidden rounded-lg"
            style={ratio}
            data-on={on === "a" || undefined}
            onPointerUp={tap("a")}
          >
            <Image src={`/lab/${spot}-natural.webp`} alt={s.alt} fill quality={90} sizes={SIZES} className="ph-natural__img object-cover" />
            {["tl", "tr", "bl", "br"].map((c) => (
              <i key={c} aria-hidden="true" className={`ph-corner ph-corner--${c}`} />
            ))}
            <span className="ph-natural__caption">{s.caption}</span>
          </div>
          <figcaption className="mt-3">
            <b className="font-mono">A</b> Natural colour: the red curtain graded to deep wine, skin as shot. Hover draws
            lime corners and a caption.
          </figcaption>
        </figure>

        <figure>
          <div className="relative overflow-hidden rounded-lg bg-bg" style={ratio}>
            <SilhouetteField src={`/lab/${spot}-cutout.webp`} />
            <Image src={`/lab/${spot}-cutout.webp`} alt={s.alt} fill quality={90} sizes={SIZES} className="pointer-events-none object-cover" />
          </div>
          <figcaption className="mt-3">
            <b className="font-mono">B</b> Cut-out: you on the site&apos;s own ground with a lime rim light. Hover lights
            code around your outline.
          </figcaption>
        </figure>

        <figure>
          <div className="glass overflow-hidden rounded-lg">
            <p className="truncate border-b border-line px-4 py-2.5 font-mono text-xs text-muted">
              {spot}-frame.webp — {w}×{h}
            </p>
            <div
              className="ph-frame relative touch-pan-y overflow-hidden"
              style={ratio}
              data-on={on === "c" || undefined}
              onPointerMove={spotlight}
              onPointerDown={spotlight}
              onPointerUp={tap("c")}
              onPointerLeave={resetSpotlight}
            >
              <Image src={`/lab/${spot}-frame.webp`} alt={s.alt} fill quality={90} sizes={SIZES} className="ph-frame__soft object-cover" />
              <Image src={`/lab/${spot}-frame.webp`} alt="" aria-hidden="true" fill quality={90} sizes={SIZES} className="ph-frame__sharp object-cover" />
            </div>
          </div>
          <figcaption className="mt-3">
            <b className="font-mono">C</b> Frame: an editor window. A spotlight follows the pointer and sharpens what is
            under it.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
