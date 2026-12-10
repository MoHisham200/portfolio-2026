"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import type { CardData } from "@/lib/work-card";
import { site } from "@/lib/site";
import LabCursor, { type CursorVariant } from "./LabCursor";
import Switcher, { type Option } from "./Switcher";

const options: Option<CursorVariant>[] = [
  { id: "caret", letter: "A", name: "Caret", idea: "Your pointer is an editor caret: it blinks at rest, stretches with speed, wraps links in [ ] and turns into an I-beam over text." },
  { id: "inspector", letter: "B", name: "Inspector", idea: "Your pointer is devtools: a crosshair with live x, y, and an outline with the element's selector and size on hover." },
  { id: "tag", letter: "C", name: "Pointer + tag", idea: "A lime dot with a trailing ring that says what a click will do: open, view case, copy email, drag." },
  { id: "off", letter: "–", name: "Native", idea: "The system pointer, for comparison." },
];

export default function CursorLab({ cards }: { cards: CardData[] }) {
  const [variant, setVariant] = useState<CursorVariant>("caret");
  const [copied, setCopied] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    drag.current = { x: e.clientX, left: strip.current!.scrollLeft };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) strip.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(site.email).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section id="cursor" aria-labelledby="cursor-title" className="scroll-mt-6 py-12">
      <h2 id="cursor-title" className="mb-5 text-3xl">
        1. Cursor
      </h2>
      <Switcher label="Cursor candidate" options={options} value={variant} onChange={setVariant} />
      <p className="mt-2 text-sm text-subtle">On a touch screen there is no pointer: tap an element to see its decoration.</p>

      <div className="mt-6 grid gap-8 rounded-xl border border-line bg-surface-1 p-5 md:grid-cols-12 md:p-8">
        <div className="flex flex-col items-start gap-6 md:col-span-6">
          <ul className="flex gap-6">
            {["/work", "/about", "/contact"].map((href) => (
              <li key={href}>
                <a href={href} onClick={(e) => e.preventDefault()} className="inline-flex min-h-11 items-center font-mono">
                  {href.slice(1)}
                </a>
              </li>
            ))}
          </ul>
          <p className="max-w-[48ch] text-lg">
            Move across this paragraph to see how the candidate behaves over text. I build online stores and front-ends
            that load fast and sell.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" data-inspect="primary" className="min-h-12 rounded-full bg-accent px-6 font-medium text-accent-ink">
              Start a project
            </button>
            <button type="button" data-inspect="copy" data-cursor="copy email" onClick={copy} className="lab-chip">
              {copied ? "Copied" : "Copy email"}
            </button>
            <a href="https://github.com/MoHisham200" target="_blank" rel="noopener noreferrer" className="link-draw">
              GitHub
            </a>
          </div>
          <label className="flex w-full max-w-sm flex-col gap-2 text-sm">
            Email
            <input type="email" className="field" placeholder="you@company.com" />
          </label>
        </div>

        <a
          href={`/work/${cards[0].slug}`}
          onClick={(e) => e.preventDefault()}
          data-cursor="view case"
          className="block self-start md:col-span-6"
        >
          <span className="relative block aspect-[16/10] overflow-hidden rounded-lg">
            <Image src={cards[0].thumbs.desktop} alt="" fill sizes="(min-width: 768px) 40vw, 90vw" quality={90} loading="eager" className="object-cover object-top" />
          </span>
          <span className="mt-3 block font-display text-xl font-bold">{cards[0].name}</span>
        </a>

        <div
          ref={strip}
          data-cursor="drag"
          data-inspect="strip"
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={() => (drag.current = null)}
          className="no-scrollbar flex gap-4 overflow-x-auto select-none md:col-span-12"
        >
          {[...cards, ...cards].map((c, i) => (
            <span key={i} className="relative block aspect-[16/10] w-64 shrink-0 overflow-hidden rounded-md">
              <Image src={c.thumbs.desktop} alt="" fill sizes="256px" draggable={false} className="object-cover object-top" />
            </span>
          ))}
        </div>
      </div>
      <LabCursor variant={variant} />
    </section>
  );
}
