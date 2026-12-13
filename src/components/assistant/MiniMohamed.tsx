/**
 * Mini Mohamed, drawn: curly dark hair, short beard, a smile and a black
 * T-shirt, in the site's own greys with lime shoes. Every part that moves is its
 * own group (styles/assistant.css): legs and arms for the walk and the wave,
 * head and pupils for looking at the pointer, lids for the blink, brows, and
 * four mouths for talking.
 */
export default function MiniMohamed({ head = false, className = "" }: { head?: boolean; className?: string }) {
  return (
    <svg viewBox={head ? "10 0 60 62" : "0 0 80 122"} className={`toon ${className}`} aria-hidden="true">
      {!head && (
        <>
          <ellipse className="toon-floor" cx="40" cy="116" rx="20" ry="3.5" />
          <g className="toon-leg toon-leg--l">
            <path className="toon-jeans" d="M30 86h10v24h-9z" />
            <path className="toon-shoe" d="M28 108h12v7H27c-2 0-2-6 1-7z" />
          </g>
          <g className="toon-leg toon-leg--r">
            <path className="toon-jeans" d="M40 86h10l-1 24h-9z" />
            <path className="toon-shoe" d="M40 108h12c3 1 3 7 1 7H40z" />
          </g>
        </>
      )}
      <g className="toon-upper">
        {!head && (
          <g className="toon-arm toon-arm--l">
            <path className="toon-skin" d="M22 72l-4 17c-1 4 5 6 6 2l5-17z" />
            <path className="toon-shirt" d="M29 62c-5 1-8 5-9 13l9 3 4-11z" />
          </g>
        )}
        <path className="toon-shade" d="M35 52h10v12c-3 3-7 3-10 0z" />
        <path className="toon-shirt" d="M34 61c4 4 8 4 12 0l9 4-2 26H27l-2-26z" />
        <path className="toon-mark" d="M37 72l-3 3 3 3M43 72l3 3-3 3" />
        {!head && (
          <g className="toon-arm toon-arm--r">
            <path className="toon-skin" d="M58 72l4 17c1 4-5 6-6 2l-5-17z" />
            <path className="toon-shirt" d="M51 62c5 1 8 5 9 13l-9 3-4-11z" />
          </g>
        )}
        <g className="toon-head">
          <circle className="toon-skin" cx="20" cy="36" r="5" />
          <circle className="toon-skin" cx="60" cy="36" r="5" />
          <path className="toon-skin" d="M21 27c0-12 8-18 19-18s19 6 19 18v10c0 13-9 21-19 21s-19-8-19-21z" />
          {/* Short beard and moustache. */}
          <path
            className="toon-beard"
            d="M21 34c1 5 3 7 5 9 3 3 7 1 14 1s11 2 14-1c2-2 4-4 5-9v5c0 12-8 19-19 19s-19-7-19-19z"
          />
          <path className="toon-skin" d="M30 45c3-2 7-1 10-1s7-1 10 1c0 6-4 9-10 9s-10-3-10-9z" />
          <path className="toon-beard" d="M32 45.5c3-2.5 6-2 8-1 2-1 5-1.500 8 1-3 0-5 0-8 .5-3-.5-5-.5-8-.5z" />
          {/* Curls: a mop of circles, with a few light strokes through it. */}
          <g className="toon-hair">
            <circle cx="22" cy="25" r="6.5" />
            <circle cx="23" cy="17" r="8" />
            <circle cx="31" cy="11" r="8.500" />
            <circle cx="41" cy="9" r="9" />
            <circle cx="51" cy="12" r="8.5" />
            <circle cx="58" cy="19" r="7.5" />
            <circle cx="58" cy="26" r="5.500" />
            <circle cx="34" cy="19" r="7" />
            <circle cx="46" cy="18" r="7.500" />
            <path d="M21 26c2-9 9-12 19-12s17 3 19 12l-4-4-4 3-4-4-5 4-5-4-5 4-4-3-3 4z" />
          </g>
          <path
            className="toon-curl"
            d="M20 17c1-3 4-3 4 0M29 9c2-3 5-2 4 1M39 6c3-2 5 1 3 2M50 9c3 0 3 4 0 4M58 17c2 1 1 4-1 3M33 18c1-3 5-2 3 1M46 16c3-2 4 2 2 3"
          />
          <g className="toon-brows">
            <path d="M27 30.500c3-2.500 6-2.500 9-1M44 29.500c3-1.500 6-1.500 9 1" />
          </g>
          <g className="toon-eyes">
            <ellipse className="toon-white" cx="32" cy="36" rx="4" ry="3.6" />
            <ellipse className="toon-white" cx="48" cy="36" rx="4" ry="3.600" />
            <g className="toon-pupils">
              <circle className="toon-ink" cx="32" cy="36.3" r="2.3" />
              <circle className="toon-ink" cx="48" cy="36.3" r="2.3" />
              <circle className="toon-white" cx="32.8" cy="35.400" r=".8" />
              <circle className="toon-white" cx="48.8" cy="35.400" r=".8" />
            </g>
          </g>
          <path className="toon-line" d="M40 36.500c-1 3-2 5-1 5.500.8.500 2 .500 3 0" />
          <g className="toon-mouth">
            <g className="toon-mouth__smile">
              <path className="toon-ink" d="M33.500 47c4 1 9 1 13 0-1 4-3.500 5.500-6.500 5.500s-5.500-1.500-6.500-5.500z" />
              <path className="toon-white" d="M34.800 47.600c3.500.6 7 .6 10.400 0l-.8 1.600c-3 .5-6 .5-8.800 0z" />
            </g>
            <ellipse className="toon-ink toon-mouth__a" cx="40" cy="49.500" rx="4.500" ry="3.800" />
            <ellipse className="toon-ink toon-mouth__o" cx="40" cy="49.500" rx="2.400" ry="2.800" />
            <path className="toon-line toon-mouth__m" d="M35 48.500c3 1.500 7 1.500 10 0" />
          </g>
        </g>
      </g>
    </svg>
  );
}
