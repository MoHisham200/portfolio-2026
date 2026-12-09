"use client";

import { useState } from "react";
import { site, socials } from "@/lib/site";

const linkedin = socials.find((s) => s.label === "LinkedIn")!;
const github = socials.find((s) => s.label === "GitHub")!;

const cards = [
  { label: "Email", value: site.email, href: `mailto:${site.email}`, note: "Best for briefs and files" },
  { label: "WhatsApp", value: site.phone, href: site.whatsapp, note: "Quick questions" },
  { label: "LinkedIn", value: "Mohamed Hisham", href: linkedin.href, note: "Work history" },
  { label: "GitHub", value: "MoHisham200", href: github.href, note: "Code and experiments" },
];

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4 text-subtle transition-[transform,color] duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M5 11l6-6M6 5h5v5" strokeLinecap="square" />
    </svg>
  );
}

export default function ContactCards() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the mailto link is still there */
    }
  };

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      {cards.map((c) => {
        const external = c.href.startsWith("http");
        return (
          <li key={c.label} className="relative">
            <a
              href={c.href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex min-h-24 flex-col justify-between gap-4 rounded-lg bg-surface-2 p-5 shadow-sm transition-[transform,background-color,box-shadow] duration-300 ease-out-soft hover:-translate-y-0.5 hover:bg-surface-3 hover:shadow-md active:scale-[0.99]"
            >
              <span className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-subtle">{c.label}</span>
                <Arrow />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-lg break-all text-text">{c.value}</span>
                <span className="text-sm text-muted">{c.note}</span>
              </span>
            </a>
            {c.label === "Email" && (
              <button
                type="button"
                onClick={copy}
                className="absolute right-12 top-3 inline-flex min-h-8 items-center rounded-full px-3 font-mono text-xs text-muted shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors duration-200 hover:bg-surface-3 hover:text-text active:scale-[0.97]"
              >
                <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
