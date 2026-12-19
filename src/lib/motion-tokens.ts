/**
 * THE ONE PLACE for page-transition timing. Change a number here and both the script
 * and the CSS follow (the values are published as custom properties). Milliseconds.
 */
export const time = {
  // Page change: starts on the click, about 1.2s in all.
  pageCover: 470,
  pageHold: 170,
  pageReveal: 560,
  pageSettle: 140, // the new page lands this long after the bars have left
  pageFade: 150, // reduced motion: the new page fades in, nothing moves
  // The other transitions (components/transition/effects.ts).
  expand: 620, // a card's screenshot flies into its project, and back
  expandDim: 160, // the page being left steps back first
  expandHandOff: 120, // the flying copy gives way to the real frame
  deploy: 560, // next / previous project
  chapter: 520, // platform to platform on Work
  crossfade: 200, // reduced motion, for the three above
  routeTimeout: 2500, // a route that takes longer is shown without waiting
};

export const ease = {
  out: "cubic-bezier(.22, .7, .2, 1)", // soft landing
  inOut: "cubic-bezier(.6, .02, .3, 1)",
  // Visible from the very first frame, so a click never feels ignored.
  cover: "cubic-bezier(.36, .22, .22, 1)",
};

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

if (typeof document !== "undefined") {
  const root = document.documentElement;
  Object.entries(time).forEach(([name, value]) => root.style.setProperty(`--t-${kebab(name)}`, `${value}ms`));
  Object.entries(ease).forEach(([name, value]) => root.style.setProperty(`--e-${kebab(name)}`, value));
}
