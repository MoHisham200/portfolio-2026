/*
 * What Mini Mohamed says as he stands on each page: `page` when it opens, then
 * one line when a section comes into view (matched by CSS selector). Arabic first
 * (Egyptian, short, warm); English when the visitor switches the panel's language.
 */
export type Lang = "ar" | "en";
export type Line = Record<Lang, string>;
type Say = { page: Line; hint: Line; sections?: [selector: string, line: Line][] };

/** By the visitor's own clock. */
export const greeting = (hour = new Date().getHours()): Line =>
  hour >= 5 && hour < 12 ? { ar: "صباح الفل", en: "Good morning" } : { ar: "مساء الفل", en: "Good evening" };

/** Said now and then, about what the visitor just did. */
export const reactions = {
  card: { ar: "ده من أحلى المتاجر اللي اشتغلت عليها", en: "One of the nicest stores I've worked on." },
  fast: { ar: "براحة يا باشا، الموقع مش هيهرب", en: "Easy, the site isn't going anywhere." },
  back: { ar: "رجعت؟ تعالى أوريك حاجة", en: "Back? Come, let me show you something." },
} satisfies Record<string, Line>;

const home: Say = {
  page: { ar: "يا أهلاً! ده محمد، بيعمل متاجر ومواقع جامدة", en: "Hi! That's Mohamed. He builds stores and websites." },
  hint: { ar: "تايه يا باشا؟ دوس عليّا وأنا أدلّك", en: "Need a hand? Click me." },
  sections: [
    ['[aria-label="In numbers"]', { ar: "دي عينة بس من 2000+ موقع", en: "A sample of 2,000+ websites." }],
    ["#process", { ar: "بص بقى، المتجر بيتبني كده خطوة خطوة", en: "This is how a store gets built." }],
    ["#build", { ar: "عايز متجر زي ده؟ دوس عليّا وأنا أظبطك", en: "Want a store like this? Click me." }],
  ],
};

const work: Say = {
  page: { ar: "دول شوية من 2000+ موقع، اتفرج براحتك", en: "These are a few of 2,000+ sites." },
  hint: { ar: "اختار منصة من القايمة، وكل مشروع ليه لينك لايف", en: "Pick a platform; every project has a live link." },
  sections: [[".work-card:nth-of-type(6)", { ar: "كل موقع ليه ألوانه وشخصيته", en: "Each one keeps its own colours." }]],
};

const project: Say = {
  page: { ar: "افتحه لايف، ده شغل حقيقي", en: "Open it live. It's a real one." },
  hint: { ar: "دوس على اللينك وجرّبه من موبايلك كمان", en: "Open the live link and try it on your phone." },
};

const about: Say = {
  page: { ar: "ده محمد. أنا الرسمة، وأقصر منه شوية", en: "That's Mohamed. The drawing is shorter." },
  hint: { ar: "انزل كمان شوية، الحكاية حلوة", en: "Keep scrolling, there's more to the story." },
  sections: [
    [".mosaic__stage", { ar: "كل مربع هنا موقع حقيقي", en: "Every tile is a real site." }],
    [".talk__figure", { ar: "دي السيشن اللي قدّمها", en: "That's the talk he gave." }],
    ["#toolkit", { ar: "وقّف على أي علامة وشوف بيستخدمها في إيه", en: "Point at a mark to see what it's for." }],
  ],
};

const contact: Say = {
  page: { ar: "اسألني وأنا أوصّل سؤالك لمحمد", en: "Ask me anything, I'll pass it to Mohamed." },
  hint: { ar: "اكتب كام سطر ومتقلقش، محمد بيرد بنفسه", en: "A few lines are enough. Mohamed replies himself." },
};

export function saysFor(path: string): Say {
  if (path === "/") return home;
  if (path === "/work") return work;
  if (path.startsWith("/work/")) return project;
  if (path === "/about") return about;
  if (path === "/contact") return contact;
  return {
    page: { ar: "تايه؟ اسألني عن أي حاجة", en: "Lost? Ask me where things are." },
    hint: { ar: "دوس عليّا وأنا أرجّعك للطريق", en: "Click me and I'll point the way." },
  };
}
