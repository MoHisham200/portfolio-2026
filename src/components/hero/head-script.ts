/**
 * Inline head script for the Home hero, run before first paint.
 * - .hs: motion is allowed, so desktop chapters lie over the pinned screen (without it,
 *   or with scripting off, they stack as ordinary blocks).
 * - .hs-pre: Home only, hides what the entrance brings in. If the hero has not taken
 *   over within 3s, everything is shown as it is.
 */
export const heroHeadScript = `(function(){var d=document.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("hs");if(location.pathname!=="/")return;d.classList.add("hs-pre");setTimeout(function(){if(d.classList.contains("hs-pre")){d.classList.remove("hs-pre","hs");d.classList.add("hs-late")}},3000)})()`;
