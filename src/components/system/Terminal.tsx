"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { usePageTransition } from "@/components/transition/TransitionProvider";
import { nav, site } from "@/lib/site";

type Line = { id: number; kind: "in" | "out" | "err"; text: ReactNode };

const PAGES = nav.map((n) => ({ name: n.label.toLowerCase(), href: n.href }));
const PROMPT = "~/mohamed-hisham $";

type Props = {
  /** What happened: a missing page, or a page that failed to render. */
  variant: "not-found" | "error";
  /** Accessible name of the terminal region. */
  label: string;
};

const INTROS: Record<Props["variant"], (path: string) => { kind: Line["kind"]; text: string }[]> = {
  "not-found": (path) => [
    { kind: "in", text: `cd ${path}` },
    { kind: "err", text: `cd: no such page: ${path}` },
    { kind: "out", text: "Type ls to see the pages that do exist, or help." },
  ],
  error: (path) => [
    { kind: "in", text: `render ${path}` },
    { kind: "err", text: "error: this page failed to render." },
    { kind: "out", text: "Try again above, or type ls to go somewhere else." },
  ],
};

/**
 * A small working shell for the 404 and error pages. Understands ls, cd <page>,
 * open <page>, whoami, contact, help and clear; page names in the output are links.
 * Navigation goes through the page transition. Typing is optional: every page is
 * reachable with a click or Tab, and the log is announced politely.
 */
export default function Terminal({ variant, label }: Props) {
  const { navigate } = usePageTransition();
  // The intro is rendered on the server with a blank path (same line count), then
  // the real path is filled in on mount, so the terminal never changes height.
  const [lines, setLines] = useState<Line[]>(() =>
    INTROS[variant]("/").map((l, i) => ({ ...l, id: -1 - i })),
  );
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  const id = () => nextId.current++;

  // The real path is only known in the browser (the page is prerendered once).
  useEffect(() => {
    const path = window.location.pathname;
    const first = INTROS[variant](path).map((l, i) => ({ ...l, id: -1 - i }));
    const t = window.setTimeout(() => setLines(first), 0);
    return () => window.clearTimeout(t);
  }, [variant]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [lines]);

  const pageLinks = (
    <span className="flex flex-wrap gap-x-5 gap-y-1">
      {PAGES.map((p) => (
        <button
          key={p.name}
          type="button"
          onClick={() => navigate(p.href)}
          className="text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-200 hover:decoration-accent"
        >
          {p.name}
        </button>
      ))}
    </span>
  );

  const run = (raw: string): Line[] => {
    const cmd = raw.trim();
    const [verb, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ").replace(/^\/+|\/+$/g, "").toLowerCase();
    switch ((verb || "").toLowerCase()) {
      case "":
        return [];
      case "help":
        return [
          { id: id(), kind: "out", text: "ls            list the pages" },
          { id: id(), kind: "out", text: "cd <page>     go to a page (cd work)" },
          { id: id(), kind: "out", text: "whoami        who built this" },
          { id: id(), kind: "out", text: "contact       how to reach me" },
          { id: id(), kind: "out", text: "clear         clear the screen" },
        ];
      case "ls":
        return [{ id: id(), kind: "out", text: pageLinks }];
      case "cd":
      case "open": {
        const target = arg === "" || arg === "~" || arg === "home" ? PAGES[0] : PAGES.find((p) => p.name === arg);
        if (!target) return [{ id: id(), kind: "err", text: `cd: no such page: ${arg}. Try ls.` }];
        navigate(target.href);
        return [{ id: id(), kind: "out", text: `opening ~/${target.name} ...` }];
      }
      case "whoami":
        return [{ id: id(), kind: "out", text: `${site.name}, ${site.role}. Egypt, working remote.` }];
      case "contact":
        return [
          {
            id: id(),
            kind: "out",
            text: (
              <a href={`mailto:${site.email}`} className="text-accent underline underline-offset-4">
                {site.email}
              </a>
            ),
          },
        ];
      case "sudo":
        return [{ id: id(), kind: "err", text: "Nice try. Permission denied." }];
      default:
        return [{ id: id(), kind: "err", text: `command not found: ${verb}. Type help.` }];
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (value.trim().toLowerCase() === "clear") {
      setLines([]);
    } else {
      const echo: Line = { id: id(), kind: "in", text: value };
      setLines((l) => [...l, echo, ...run(value)]);
    }
    if (value.trim()) setHistory((h) => [value, ...h].slice(0, 20));
    setCursor(-1);
    setValue("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const next = Math.min(cursor + 1, history.length - 1);
      setCursor(next);
      setValue(history[next]);
    } else if (e.key === "ArrowDown" && cursor >= 0) {
      e.preventDefault();
      const next = cursor - 1;
      setCursor(next);
      setValue(next >= 0 ? history[next] : "");
    } else if (e.key === "Tab" && value.trim().split(/\s+/).length === 2) {
      // complete page names after cd/open
      const [verb, part] = value.trim().split(/\s+/);
      const hit = PAGES.find((p) => p.name.startsWith(part.toLowerCase()));
      if (hit && hit.name !== part) {
        e.preventDefault();
        setValue(`${verb} ${hit.name}`);
      }
    }
  };

  return (
    <section
      aria-label={label}
      className="overflow-hidden rounded-lg bg-surface-1 [box-shadow:inset_0_0_0_1px_var(--line),var(--shadow-lg)] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-accent"
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("a,button")) input.current?.focus({ preventScroll: true });
      }}
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-3" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-surface-3" />
        <span className="size-2.5 rounded-full bg-surface-3" />
        <span className="size-2.5 rounded-full bg-surface-3" />
        <span className="ml-3 font-mono text-xs text-subtle">zsh</span>
      </div>
      <div
        ref={log}
        role="log"
        aria-live="polite"
        className="flex max-h-[min(22rem,45svh)] flex-col gap-1.5 overflow-y-auto px-4 pt-4 font-mono text-sm leading-relaxed wrap-anywhere sm:px-5"
        data-lenis-prevent
      >
        {lines.map((l) => (
          <div
            key={l.id}
            className={l.kind === "err" ? "text-danger" : l.kind === "in" ? "text-text" : "text-muted"}
          >
            {l.kind === "in" && <span className="mr-2 text-subtle">{PROMPT}</span>}
            {l.text}
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="flex items-center gap-2 px-4 pt-1.5 pb-4 font-mono text-sm sm:px-5">
        <label htmlFor="terminal-input" className="shrink-0 text-subtle">
          <span aria-hidden="true">{PROMPT}</span>
          <span className="sr-only">Type a command, for example ls or cd work</span>
        </label>
        <input
          ref={input}
          id="terminal-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="help"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-text caret-accent outline-none placeholder:text-subtle/70"
        />
      </form>
    </section>
  );
}
