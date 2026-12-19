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
