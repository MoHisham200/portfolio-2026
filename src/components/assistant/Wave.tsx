/** The small waveform shown while a reply types out (static under reduced motion). */
export default function Wave({ on, className = "" }: { on: boolean; className?: string }) {
  return (
    <span className={`mm-wave ${className}`} data-on={on ? "" : undefined} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}
