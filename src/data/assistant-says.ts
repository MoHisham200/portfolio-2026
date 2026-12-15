/*
 * What Mini Mohamed says as he stands on each page: `page` when it opens, then
 * one line when a section comes into view (matched by CSS selector). Arabic first
 * (Egyptian, short, warm); English when the visitor switches the panel's language.
 */
export type Lang = "ar" | "en";
export type Line = Record<Lang, string>;
type Say = { page: Line; sections?: [selector: string, line: Line][] };

const home: Say = {
  page: { ar: "أهلاً! ده محمد، بيعمل متاجر ومواقع", en: "Hi! That's Mohamed. He builds stores and websites." },
  sections: [
    ['[aria-label="In numbers"]', { ar: "دي عينة من 2000+ موقع", en: "A sample of 2,000+ websites." }],
    ["#process", { ar: "كده بيتبني المتجر خطوة بخطوة", en: "This is how a store gets built." }],
    ["#build", { ar: "عايز متجر زي ده؟ دوس عليّا", en: "Want a store like this? Click me." }],
  ],
};

const work: Say = {
  page: { ar: "دي عينة من 2000+ موقع", en: "These are a few of 2,000+ sites." },
  sections: [[".work-card:nth-of-type(6)", { ar: "كل موقع ليه ألوانه وهويته", en: "Each one keeps its own colours." }]],
};

const project: Say = { page: { ar: "افتحه لايف، ده شغل حقيقي", en: "Open it live. It's a real one." } };

const about: Say = {
  page: { ar: "ده محمد. الرسمة أقصر منه شوية", en: "That's Mohamed. The drawing is shorter." },
  sections: [
    [".mosaic__stage", { ar: "كل مربع ده موقع حقيقي", en: "Every tile is a real site." }],
    [".talk__figure", { ar: "دي الجلسة اللي قدّمها", en: "That's the talk he gave." }],
    ["#toolkit", { ar: "وقّف على أي علامة وشوف بتعمل إيه", en: "Point at a mark to see what it's for." }],
  ],
};

const contact: Say = {
  page: { ar: "اسألني وأنا أوصّل سؤالك لمحمد", en: "Ask me anything, I'll pass it to Mohamed." },
};

export function saysFor(path: string): Say {
  if (path === "/") return home;
  if (path === "/work") return work;
  if (path.startsWith("/work/")) return project;
  if (path === "/about") return about;
  if (path === "/contact") return contact;
  return { page: { ar: "تايه؟ اسألني عن أي حاجة", en: "Lost? Ask me where things are." } };
}
