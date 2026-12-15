/**
 * Mini Mohamed, drawn as a cartoon: a big head (about 42% of his height), a mop of
 * dark curls, a short trimmed beard and moustache, a wide friendly smile, warm
 * brown skin, a black T-shirt with a lime <MH/> on the chest, jeans and lime
 * shoes. Thick clean outlines, two or three flat shades per colour. Every part
 * that moves is its own group (styles/assistant.css): legs and arms for the walk
 * and the wave, head and pupils for looking at the pointer, lids for the blink,
 * brows, and four mouths for talking.
 */
export type Hair = "mop" | "quiff" | "puff";

const HAIR: Record<Hair, [number, number, number][]> = {
  // A round mop of curls.
  mop: [
    [29, 27, 8],
    [30, 19, 9],
    [37, 13, 9.5],
    [46, 9, 10],
    [56, 9.5, 10],
    [65, 14, 9.5],
    [71, 21, 9],
    [72, 28, 7.5],
    [40, 21, 9],
    [51, 19, 9],
    [62, 21, 9],
  ],
  // Swept up and forward, taller at the front.
  quiff: [
    [29, 28, 7.5],
    [31, 20, 8.5],
    [39, 14, 9],
    [49, 8, 10],
    [60, 5.5, 10.5],
    [69, 11, 9.5],
    [72, 21, 8.5],
    [72, 28, 7],
    [42, 21, 8.5],
    [53, 17, 9],
    [63, 19, 9],
  ],
  // Tight, voluminous, close to the head.
  puff: [
    [28, 30, 7],
    [28, 22, 8],
    [33, 15, 8.5],
    [41, 10.5, 9],
    [50, 8.5, 9.5],
    [59, 10.5, 9],
    [67, 15, 8.5],
    [72, 22, 8],
    [72, 30, 7],
    [41, 21, 8.5],
    [52, 20, 8.5],
    [62, 22, 8],
  ],
};

export default function MiniMohamed({ head = false, hair = "mop", className = "" }: { head?: boolean; hair?: Hair; className?: string }) {
  return (
    <svg viewBox={head ? "20 2 60 62" : "0 0 100 120"} className={`toon ${className}`} aria-hidden="true">
      {!head && (
        <>
          <ellipse className="toon-floor" cx="50" cy="116.500" rx="24" ry="3.500" />
          <g className="toon-leg toon-leg--l">
            <path className="toon-jeans" d="M34 91h15v19H35z" />
            <path className="toon-jeans-shade" d="M44 92h5v18h-5z" />
            <path className="toon-shoe" d="M33 108h16v7.500H31c-2.500 0-2-6 2-7.500z" />
          </g>
          <g className="toon-leg toon-leg--r">
            <path className="toon-jeans" d="M51 91h15l-1 19H51z" />
            <path className="toon-jeans-shade" d="M61 92h5l-1 18h-4z" />
            <path className="toon-shoe" d="M51 108h16c4 1.500 4.500 7.500 2 7.500H51z" />
          </g>
        </>
      )}
      <g className="toon-upper">
        {!head && (
          <g className="toon-arm toon-arm--l">
            <path className="toon-skin toon-o" d="M26 77l-5 14c-1.500 4 4.500 6 6 2l6-14z" />
            <circle className="toon-skin toon-o" cx="23.500" cy="94" r="4.200" />
            <path className="toon-shirt toon-o" d="M33 64c-6 1-10 6-11 14l9 4 6-12z" />
          </g>
        )}
        {/* Neck, then the T-shirt with its lime mark. */}
        <path className="toon-shade toon-o" d="M44 54h12v13c-4 3-8 3-12 0z" />
        <path className="toon-shirt toon-o" d="M33 66c5-4 11-5 17-3 6-2 12-1 17 3l5 26H28z" />
        <path className="toon-shirt-shade" d="M31 80l-3 12h8z" />
        <path className="toon-collar" d="M43 64c4 5 10 5 14 0" />
        <text className="toon-mark" x="50" y="82.500" textAnchor="middle" textLength="26" lengthAdjust="spacingAndGlyphs">
          {"<MH/>"}
        </text>
        {!head && (
          <g className="toon-arm toon-arm--r">
            <path className="toon-skin toon-o" d="M74 77l5 14c1.500 4-4.500 6-6 2l-6-14z" />
            <circle className="toon-skin toon-o" cx="76.500" cy="94" r="4.200" />
            <path className="toon-shirt toon-o" d="M67 64c6 1 10 6 11 14l-9 4-6-12z" />
          </g>
        )}
        <g className="toon-head">
          <circle className="toon-skin toon-o" cx="27.500" cy="40" r="4.800" />
          <circle className="toon-skin toon-o" cx="72.500" cy="40" r="4.800" />
          <path className="toon-ear" d="M26.500 38.500c1.500-.5 2.500.5 2 2.500M73.500 38.500c-1.500-.5-2.500.5-2 2.500" />
          <path className="toon-skin toon-o" d="M28 33c0-11 9-17 22-17s22 6 22 17v10c0 11-9 19-22 19s-22-8-22-19z" />
          {/* Short trimmed beard along the jaw, moustache over the lip. */}
          <path
            className="toon-beard"
            d="M28 38c0 5 1 8 3 11 3 5 9 9 19 9s16-4 19-9c2-3 3-6 3-11 0 6-4 9-8 10-4-3-9-3-14-3s-10 0-14 3c-4-1-8-4-8-10z"
          />
          <path className="toon-skin" d="M38 49c4-2 8-2.500 12-2.500s8 .5 12 2.500c0 7-5 10.500-12 10.500S38 56 38 49z" />
          <path className="toon-beard" d="M37 48c4-3.500 8-3 13-1.500 5-1.500 9-2 13 1.500-3 1.500-6.500 1-13-.5-6.500 1.500-10 2-13 .5z" />
          {/* Curls: a mop of circles, outlined, with light strokes through it. */}
          <g className="toon-hair toon-o">
            {HAIR[hair].map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
            ))}
            <path d="M28 33c1-10 9-14 22-14s21 4 22 14c-3-5-7-7-12-7-4 2-8 3-10 3s-6-1-10-3c-5 0-9 2-12 7z" className="toon-hair-fill" />
          </g>
          <path
            className="toon-curl"
            d="M28 21c1.500-3 5-3 5 0M38 11c2-3 6-2 5 1M50 7c3-2 6 0 4 2M62 10c3-1 5 2 3 4M70 19c2 1 2 4 0 4M43 21c1.500-2 5-1 3 2M57 20c2-2 5-1 4 2"
          />
          <g className="toon-brows">
            <path d="M33 29.500c3.500-3 7-3 10-1.500M57 28c3-1.500 6.500-1.500 10 1.500" />
          </g>
          <g className="toon-eyes">
            <ellipse className="toon-white toon-o-thin" cx="41" cy="37" rx="4.600" ry="5.100" />
            <ellipse className="toon-white toon-o-thin" cx="59" cy="37" rx="4.600" ry="5.100" />
            <g className="toon-pupils">
              <circle className="toon-ink" cx="41" cy="37.800" r="3" />
              <circle className="toon-ink" cx="59" cy="37.800" r="3" />
              <circle className="toon-white" cx="42" cy="36.600" r="1.100" />
              <circle className="toon-white" cx="60" cy="36.600" r="1.100" />
            </g>
          </g>
          <path className="toon-nose" d="M47.500 42.500c1.500 2 3.500 2 5 0" />
          <g className="toon-mouth">
            <g className="toon-mouth__smile">
              <path className="toon-ink" d="M39 51c7 2.500 15 2.500 22 0-1 6.500-5.500 9-11 9s-10-2.500-11-9z" />
              <path className="toon-white" d="M41 51.800c6 1.800 12 1.800 18 0l-.8 2.400c-5.500 1.200-11 1.200-16.400 0z" />
              <path className="toon-tongue" d="M44.500 57.500c3-2 8-2 11 0-1.500 1.800-3.500 2.600-5.500 2.600s-4-.8-5.500-2.600z" />
            </g>
            <ellipse className="toon-ink toon-mouth__a" cx="50" cy="55.500" rx="7" ry="5.200" />
            <ellipse className="toon-ink toon-mouth__o" cx="50" cy="55.500" rx="3.600" ry="4.200" />
            <path className="toon-line toon-mouth__m" d="M43 54.500c4 2 10 2 14 0" />
          </g>
        </g>
      </g>
    </svg>
  );
}
