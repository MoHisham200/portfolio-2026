/*
 * What Mini Mohamed says as he stands on each page: `page` when it opens, then
 * one line when a section comes into view (matched by CSS selector).
 */
type Say = { page: string; sections?: [selector: string, line: string][] };

const home: Say = {
  page: "Hi, I'm Mini Mohamed. Click me and ask anything.",
  sections: [
    ["#process", "This is how a store gets built."],
    ["#build", "Pick what you need. These are real."],
  ],
};

const work: Say = {
  page: "These are a few of 2,000+ sites.",
  sections: [[".work-card:nth-of-type(6)", "Each one keeps its own colours."]],
};

const project: Say = { page: "Open it live. It's a real one." };

const about: Say = {
  page: "That's Mohamed. The drawing is shorter.",
  sections: [
    [".mosaic__stage", "Every tile is a real site."],
    [".talk__figure", "That's the talk he gave."],
    ["#toolkit", "Point at a mark to see what it's for."],
  ],
};

const contact: Say = { page: "Ask me anything, I'll pass it to Mohamed." };

export function saysFor(path: string): Say {
  if (path === "/") return home;
  if (path === "/work") return work;
  if (path.startsWith("/work/")) return project;
  if (path === "/about") return about;
  if (path === "/contact") return contact;
  return { page: "Lost? Ask me where things are." };
}
