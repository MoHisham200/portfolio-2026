/* The photo proposed for each spot, and how it is cropped. Fractions of the original. */
export type Shot = {
  id: "hero" | "about" | "talk" | "contact";
  /** The time part of the WhatsApp file name in raw/. */
  raw: string;
  crop: { x: number; y: number; w: number; h: number };
  /**
   * "mask": grade the background found by the cut-out. "red": grade saturated reds only.
   * "natural": the whole frame as shot, shadows lifted and lightly denoised (for the
   * dark, WhatsApp-compressed night photos). Needs no cut-out.
   */
  grade: "mask" | "red" | "natural";
  /** "natural" only: the shadow-lift gamma (lower lifts more; 1 = none). */
  lift?: number;
};

export const shots: Shot[] = [
  // Beach at night, black T-shirt. Headroom above the hair; cut at the thigh.
  { id: "hero", raw: "9.08.51 PM", crop: { x: 0.165, y: 0.26, w: 0.62, h: 0.645 }, grade: "natural", lift: 0.8 },
  // Black suit at the event, purple-lit arches behind. Full length, face well inside.
  { id: "about", raw: "9.02.47 PM (2)", crop: { x: 0.106, y: 0.22, w: 0.8, h: 0.75 }, grade: "natural", lift: 0.93 },
  { id: "talk", raw: "9.05.20 PM", crop: { x: 0, y: 0, w: 1, h: 1 }, grade: "red" },
  { id: "contact", raw: "9.02.47 PM (1)", crop: { x: 0.2, y: 0.12, w: 0.6, h: 0.56 }, grade: "mask" },
];

export const rawPath = (s: Shot) => `raw/WhatsApp Image 2026-12-09 at ${s.raw}.jpeg`;
