import { Pause, Play } from "@/components/icons/ui";

/** The pause switch for anything that advances on its own (WCAG 2.2.2). */
export default function CycleToggle({ paused, onToggle, what }: { paused: boolean; onToggle: () => void; what: string }) {
  return (
    <button
      type="button"
      className="cycle-toggle"
      aria-pressed={paused}
      aria-label={paused ? `Play the ${what}` : `Pause the ${what}`}
      onClick={onToggle}
    >
      {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
      <span aria-hidden="true">{paused ? "Play" : "Pause"}</span>
    </button>
  );
}
