"use client";

import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import type { Snippet, SnippetId } from "@/lib/snippets";
import Preview from "./WorkbenchPreview";

/**
 * A small editor: file tabs, the code with line numbers, and a preview that runs
 * the same logic. Pointing at (or tapping, or tabbing to) a line lights the part
 * of the preview it produces, and pointing at the preview lights its lines.
 */
export default function Workbench({ snippets }: { snippets: Snippet[] }) {
  const [id, setId] = useState<SnippetId>(snippets[0].id);
  const [part, setPart] = useState<string | null>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const current = snippets.find((s) => s.id === id) ?? snippets[0];

  const select = useCallback((next: SnippetId) => {
    setId(next);
    setPart(null);
  }, []);

  const onKey = (e: KeyboardEvent) => {
    const i = snippets.findIndex((s) => s.id === id);
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = snippets[(i + step + snippets.length) % snippets.length].id;
    select(next);
    tabs.current?.querySelector<HTMLElement>(`#bench-tab-${next}`)?.focus();
  };

  return (
    <div className="bench">
      <div ref={tabs} role="tablist" aria-label="Platform code samples" onKeyDown={onKey} className="bench__tabs no-scrollbar">
        {snippets.map((s) => {
          const on = s.id === id;
          const brand = brandFor(s.label);
          return (
            <button
              key={s.id}
              id={`bench-tab-${s.id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="bench-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => select(s.id)}
              className="bench__tab group"
            >
              {brand && <BrandIcon name={brand} className="size-4 max-sm:hidden" />}
              <span className="max-sm:hidden">{s.file}</span>
              <span className="sm:hidden">{s.label}</span>
            </button>
          );
        })}
      </div>

      <div id="bench-panel" role="tabpanel" aria-labelledby={`bench-tab-${id}`} className="bench__body">
        <div className="bench__code" data-lenis-prevent-horizontal>
          <pre aria-label={`${current.label} sample, ${current.file}`} tabIndex={0}>
            <code>
              {current.lines.map((line, i) => (
                <span
                  key={`${current.id}-${i}`}
                  className="bench__line"
                  data-linked={line.part ? "" : undefined}
                  data-lit={part && line.part === part ? "" : undefined}
                  onPointerEnter={() => setPart(line.part ?? null)}
                  onClick={() => setPart(line.part ?? null)}
                >
                  <span aria-hidden="true" className="bench__no">
                    {i + 1}
                  </span>
                  {line.tokens.map(([kind, text], j) => (
                    <span key={j} className={`tk-${kind}`}>
                      {text}
                    </span>
                  ))}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
        </div>

        <div className="bench__preview">
          <Preview key={current.id} id={current.id} part={part} onPart={setPart} />
        </div>
      </div>

      <div className="bench__status">
        <span>{current.languageLabel}</span>
        <span className="max-sm:hidden">{current.lines.length} lines</span>
        <span className="ml-auto" aria-live="polite">
          {part ? `Lit in preview: ${part}` : "Point at a line to find it in the preview"}
        </span>
      </div>
    </div>
  );
}
