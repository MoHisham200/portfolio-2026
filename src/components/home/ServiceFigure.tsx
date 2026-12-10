/*
 * One line drawing per service, on a shared 200x140 grid: 1.5px strokes, square
 * ends, the one part that matters in lime.
 */
export type FigureName = "store" | "editor" | "code" | "portfolio";

const FIGURES: Record<FigureName, { lines: string; accent: string }> = {
  // A storefront on a phone, with its order button.
  store: {
    lines: "M62 8h76v124H62z M62 24h76 M72 34h24v28H72z M104 34h24v28h-24z M72 70h24 M104 70h24 M72 80h14 M104 80h14",
    accent: "M72 108h56v14H72z",
  },
  // A page of blocks the owner can rearrange.
  editor: {
    lines: "M24 14h152v112H24z M24 30h152 M36 42h82v34H36z M36 86h52v28H36z M98 86h20v28H98z M130 42h34v72h-34z",
    accent: "M104 66l24 22-11 1-6 10z",
  },
  // Angle brackets around a branch that merges back.
  code: {
    lines: "M52 40L20 70l32 30 M148 40l32 30-32 30 M76 106V34 M76 52c0 18 40 8 40 26s-40 8-40 26",
    accent: "M72 30h8v8h-8z M112 74h8v8h-8z M72 102h8v8h-8z",
  },
  // A one-page site: face, name, work, contact.
  portfolio: {
    lines: "M34 8h132v124H34z M100 24a13 13 0 1 1-.1 0 M72 60h56 M84 68h32 M46 80h32v22H46z M84 80h32v22H84z M122 80h32v22h-32z",
    accent: "M76 112h48v12H76z",
  },
};

export default function ServiceFigure({ name }: { name: FigureName }) {
  const f = FIGURES[name];
  return (
    <svg aria-hidden="true" viewBox="0 0 200 140" fill="none" strokeWidth="1.5" className="svc__figure">
      <path d={f.lines} stroke="var(--line-strong)" pathLength={1} />
      <path d={f.accent} stroke="var(--accent)" pathLength={1} />
    </svg>
  );
}
