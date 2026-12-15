/**
 * TEMPORARY bisect switch (perf round 2): `?perf=nobg,nocursor,nostack,nolenis,noheader,noavatar,nohero`
 * turns each subsystem off so its cost can be measured alone. Removed when the work is done.
 */
const flags: string[] =
  typeof location === "undefined" ? [] : (new URLSearchParams(location.search).get("perf") ?? "").split(",").filter(Boolean);

export const perfOff = (key: string) => flags.includes(key);

if (typeof document !== "undefined" && flags.length) document.documentElement.dataset.perf = flags.join(" ");
