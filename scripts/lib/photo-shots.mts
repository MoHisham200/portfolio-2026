/* The photo proposed for each spot, and how it is cropped. Fractions of the original. */
export type Shot = {
  id: "hero" | "about" | "talk" | "contact";
  /** The time part of the WhatsApp file name in raw/. */
  raw: string;
  crop: { x: number; y: number; w: number; h: number };
  cutout: boolean;
  /** "mask": grade the background found by the cut-out. "red": grade saturated reds only. */
  grade: "mask" | "red";
};

export const shots: Shot[] = [
  { id: "hero", raw: "9.05.22 PM (1)", crop: { x: 0.12, y: 0.14, w: 0.74, h: 0.66 }, cutout: true, grade: "mask" },
  { id: "about", raw: "9.05.22 PM (2)", crop: { x: 0.08, y: 0.17, w: 0.76, h: 0.64 }, cutout: true, grade: "mask" },
  { id: "talk", raw: "9.05.20 PM", crop: { x: 0, y: 0, w: 1, h: 1 }, cutout: true, grade: "red" },
  { id: "contact", raw: "9.02.47 PM (1)", crop: { x: 0.2, y: 0.12, w: 0.6, h: 0.56 }, cutout: true, grade: "mask" },
];

export const rawPath = (s: Shot) => `raw/WhatsApp Image 2026-12-09 at ${s.raw}.jpeg`;
