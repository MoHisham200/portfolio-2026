"use client";

export type Option<T extends string> = { id: T; letter: string; name: string; idea: string };

/** A / B / C picker with the one-line idea of the selected candidate. */
export default function Switcher<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (id: T) => void;
}) {
  const current = options.find((o) => o.id === value);
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
            className="lab-chip"
          >
            <b className="font-mono">{o.letter}</b> {o.name}
          </button>
        ))}
      </div>
      <p className="min-h-[3em] max-w-[70ch] text-muted" aria-live="polite">
        {current?.idea}
      </p>
    </div>
  );
}
