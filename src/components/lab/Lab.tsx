"use client";

import type { CardData } from "@/lib/work-card";
import CursorLab from "./CursorLab";
import PhotoLab, { type PhotoDims } from "./PhotoLab";
import TransitionLab from "./TransitionLab";

export default function Lab({ cards, dims }: { cards: CardData[]; dims: PhotoDims }) {
  return (
    <div data-lab className="mx-auto max-w-(--container) px-(--gutter) pt-8 pb-24">
      <header className="flex flex-col gap-5 border-b border-line pb-8">
        <h1 className="text-4xl">Three picks</h1>
        <p className="max-w-[60ch] text-muted">
          Try each candidate, then reply with a letter for each, for example: cursor B, transition C, photos A.
        </p>
        <nav aria-label="Lab sections">
          <ul className="flex flex-wrap gap-2 font-mono text-sm">
            {[
              ["#cursor", "1 cursor"],
              ["#transition", "2 transition"],
              ["#photos", "3 photos"],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="lab-chip">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <CursorLab cards={cards} />
      <TransitionLab cards={cards} />
      <PhotoLab dims={dims} />
    </div>
  );
}
