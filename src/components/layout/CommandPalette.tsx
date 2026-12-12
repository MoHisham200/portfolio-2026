import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";
import { ArrowRight, Close, Copy, External, Search } from "@/components/icons/ui";
import { usePageTransition } from "@/components/transition/TransitionProvider";
import { lockScroll } from "@/lib/lenis";
import { nav, site } from "@/lib/site";
import { copyEmail } from "@/lib/toast";
import type { PaletteScope } from "@/lib/page-events";

export type PaletteProject = {
  slug: string;
  name: string;
  nameAr?: string;
  platform: string;
  industry: string;
  country: string;
};

type Item = {
  id: string;
  group: "Pages" | "Actions" | "Projects";
  label: string;
  labelAr?: string;
  meta: string;
  /** What typing is matched against. */
  words: string;
  icon: ReactNode;
  run: () => void;
};

type Props = { open: boolean; onClose: () => void; projects: PaletteProject[]; scope?: PaletteScope };

/** Fold what people do not type: accents, Arabic vowel marks, alef, ta marbuta and alef maqsura forms. */
const fold = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase();

/**
 * Ctrl+K: pages, every project by name, platform or industry, and the two ways to
 * reach me. A modal <dialog> (the page behind is inert), a combobox with its list,
 * arrows and Enter, Esc to close, Tab kept inside.
 */
export default function CommandPalette({ open, onClose, projects, scope = "all" }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const { navigate } = usePageTransition();

  const items = useMemo<Item[]>(() => {
    // Close first, so the transition does not photograph the palette.
    const go = (href: string) => () => requestAnimationFrame(() => navigate(href));
    return [
      ...nav.map((n) => ({
        id: `page-${n.href}`,
        group: "Pages" as const,
        label: n.label,
        meta: n.href === "/" ? "~" : `~${n.href}`,
        words: `${n.label} ${n.href} page`,
        icon: <ArrowRight />,
        run: go(n.href),
      })),
      {
        // Availability lives here and on Contact, not in the header bar.
        id: "available",
        group: "Actions" as const,
        label: "Available for new projects",
        meta: "Start a project",
        words: "available availability hire work with start project free book",
        icon: <ArrowRight />,
        run: go("/contact"),
      },
      {
        id: "copy-email",
        group: "Actions" as const,
        label: "Copy email address",
        meta: site.email,
        words: "copy email mail contact address",
        icon: <Copy />,
        run: () => void copyEmail(),
      },
      {
        id: "whatsapp",
        group: "Actions" as const,
        label: "Open WhatsApp",
        meta: site.phone,
        words: "open whatsapp chat message contact phone",
        icon: <External />,
        run: () => void window.open(site.whatsapp, "_blank", "noopener,noreferrer"),
      },
      ...projects.map((p) => {
        const brand = brandFor(p.platform);
        return {
          id: `project-${p.slug}`,
          group: "Projects" as const,
          label: p.name,
          labelAr: p.nameAr,
          meta: p.platform,
          words: `${p.name} ${p.nameAr ?? ""} ${p.slug} ${p.platform} ${p.industry} ${p.country}`,
          icon: brand ? <BrandIcon name={brand} className="size-4" /> : <ArrowRight />,
          run: go(`/work/${p.slug}`),
        };
      }),
    ];
  }, [projects, navigate]);

  const results = useMemo(() => {
    const terms = fold(query).split(/\s+/).filter(Boolean);
    const pool = scope === "projects" ? items.filter((i) => i.group === "Projects") : items;
    return pool.filter((i) => terms.every((t) => fold(i.words).includes(t)));
  }, [items, query, scope]);
  const selected = Math.min(index, Math.max(0, results.length - 1));

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      lockScroll(true);
      input.current?.focus();
    } else if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    return () => {
      lockScroll(false);
      setQuery("");
      setIndex(0);
    };
  }, [open]);

  useEffect(() => {
    document.getElementById(`cmd-${results[selected]?.id}`)?.scrollIntoView({ block: "nearest" });
  }, [results, selected]);

  const choose = (item: Item | undefined) => {
    if (!item) return;
    onClose();
    item.run();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Tab") {
      // Two stops: the field and the close button.
      e.preventDefault();
      const close = dialog.current?.querySelector<HTMLElement>("[data-close]");
      (document.activeElement === input.current ? close : input.current)?.focus();
      return;
    }
    if (document.activeElement !== input.current) return;
    const n = results.length;
    if (e.key === "ArrowDown" && n) setIndex((selected + 1) % n);
    else if (e.key === "ArrowUp" && n) setIndex((selected - 1 + n) % n);
    else if (e.key === "Enter") choose(results[selected]);
    else return;
    e.preventDefault();
  };

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Search and commands"
      onClose={onClose}
      onKeyDown={onKey}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="flex items-center gap-3 border-b border-line pr-2 pl-4">
        <Search className="size-4 text-subtle" />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="cmd-list"
          aria-activedescendant={results[selected] ? `cmd-${results[selected].id}` : undefined}
          aria-label={scope === "projects" ? "Search projects" : "Search pages, projects and actions"}
          placeholder={scope === "projects" ? "Project name, in English or Arabic" : "Page, project, platform or action"}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
        />
        <button
          type="button"
          data-close
          onClick={onClose}
          aria-label="Close"
          className="flex size-11 items-center justify-center rounded-full text-muted hover:text-text"
        >
          <Close />
        </button>
      </div>

      <ul id="cmd-list" role="listbox" aria-label="Results" data-lenis-prevent className="min-h-0 overflow-y-auto overscroll-contain p-2">
        {results.map((item, i) => (
          <li key={item.id} role="presentation">
            {item.group !== results[i - 1]?.group && (
              <p role="presentation" className="px-3 pt-3 pb-1 font-mono text-xs text-subtle">
                {item.group}
              </p>
            )}
            <div
              id={`cmd-${item.id}`}
              role="option"
              aria-selected={i === selected}
              onPointerMove={() => setIndex(i)}
              onClick={() => choose(item)}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3"
            >
              <span className="flex w-4 justify-center text-muted">{item.icon}</span>
              <span className="min-w-0 flex-1 truncate">
                {item.label}
                {item.labelAr && (
                  <span lang="ar" dir="rtl" className="ml-3 text-muted">
                    {item.labelAr}
                  </span>
                )}
              </span>
              <span className="hidden max-w-[45%] truncate font-mono text-xs text-subtle sm:block">{item.meta}</span>
            </div>
          </li>
        ))}
      </ul>
      {results.length === 0 && (
        <p role="status" className="px-5 pb-6 text-sm text-muted">
          Nothing matches “{query}”. Try a platform such as Salla or Zid.
        </p>
      )}
      <p className="hidden gap-5 border-t border-line px-4 py-2.5 font-mono text-xs text-subtle sm:flex">
        <span>↑↓ move</span>
        <span>↵ open</span>
        <span>esc close</span>
      </p>
    </dialog>
  );
}
