/**
 * Mini Mohamed: everything the assistant says, in English and Arabic.
 *
 * No AI and no network: the assistant walks the tree of `nodes` below (each one
 * says a few lines and offers chips), and typed questions are matched to a node by
 * `intents` (keywords and synonyms, Arabic and English). Edit the words here; the
 * component (src/components/assistant) only draws them.
 *
 * Rules for the copy: facts only from the site (services, platforms, projects.json,
 * the FAQ, the process). No figures except 2,000+ websites and 5+ years
 * (src/lib/stats.ts). Never a price.
 *
 * Arabic: Egyptian colloquial, the way Mohamed talks to clients: friendly, short,
 * confident, a little funny, never cheesy (يا باشا، تمام كده، ولا يهمك، بص بقى).
 */
import type { BrandName } from "@/components/icons/BrandIcon";
import { totals } from "@/lib/stats";

export type Lang = "en" | "ar";
export type Text = Record<Lang, string>;

export type Action =
  /** Go to another node of the conversation. */
  | { type: "node"; id: string }
  /** Open a page of the site with the page transition (closes the panel). */
  | { type: "go"; href: string }
  /** WhatsApp with a prefilled first line, in a new tab. */
  | { type: "whatsapp" }
  /** Copy the email address (a toast confirms). */
  | { type: "email" }
  /** Open the leave-a-message form inside the chat. */
  | { type: "message" };

export type Chip = { label: Text; action: Action; mark?: BrandName };
/** `alt`: other ways to say the same thing, picked at random so it does not repeat itself. */
export type Node = { say: Text[]; chips: Chip[]; alt?: Text[][] };

const t = (en: string, ar: string): Text => ({ en, ar });
const go = (href: string): Action => ({ type: "go", href });
/** Variants of a reply, one line each. */
const alts = (...lines: [en: string, ar: string][]): Text[][] => lines.map(([en, ar]) => [t(en, ar)]);
const to = (id: string): Action => ({ type: "node", id });

/** The contact form, with the project type (and platform) already picked. */
const brief = (type: string, platform?: string) =>
  go(`/contact?${new URLSearchParams({ type, ...(platform ? { platform } : {}) })}#start`);

/* ------------------------------------------------------------------ copy */

export const ui = {
  name: t("Mohamed's assistant", "مساعد محمد"),
  note: t("Scripted answers, no AI", "ردود جاهزة، من غير ذكاء اصطناعي"),
  greeting: t("Hi, I'm Mohamed's assistant. Need a hand?", "أهلاً يا باشا، أنا مساعد محمد. تحب أساعدك؟"),
  open: t("Open Mohamed's assistant", "افتح مساعد محمد"),
  close: t("Close the assistant", "اقفل المساعد"),
  dismiss: t("Dismiss", "خبّيه"),
  restart: t("Start over", "من الأول"),
  placeholder: t("Ask about stores, platforms, the work…", "اسأل عن المتاجر، المنصات، الشغل…"),
  send: t("Send", "ابعت"),
  you: t("You", "إنت"),
  log: t("Conversation", "الكلام"),
  copied: t("Email copied", "الإيميل اتنسخ يا باشا"),
  /** The first line of a WhatsApp message started from the chat. */
  whatsappText: t("Hi Mohamed, I found you through your portfolio.", "أهلاً يا محمد، جايلك من البورتفوليو بتاعك."),
  form: {
    title: t("Ask Mohamed directly", "اسأل محمد مباشرة"),
    whatsapp: t("Send on WhatsApp", "ابعت على الواتساب"),
    name: t("Your name", "اسمك"),
    contact: t("Email or WhatsApp number", "إيميلك أو رقم الواتساب"),
    contactHint: t("WhatsApp with the country code, like +966…", "الواتساب بكود الدولة، زي ‎+966…"),
    message: t("Your question", "سؤالك"),
    submit: t("Email it to Mohamed", "ابعته لمحمد على الإيميل"),
    sending: t("Sending…", "بيتبعت…"),
    cancel: t("Cancel", "بلاش"),
    errors: {
      name: t("Add your name.", "اكتب اسمك الأول."),
      contact: t("An email, or a WhatsApp number with its country code.", "محتاج إيميل، أو رقم واتساب بكود الدولة."),
      message: t("A few more words, please.", "زوّد كلمتين كمان لو سمحت."),
    },
    sent: t(
      "Sent. Mohamed reads every message himself and usually replies within a day.",
      "وصلت يا باشا. محمد بيقرا كل رسالة بنفسه، وغالباً بيرد في خلال يوم.",
    ),
    failed: t("That didn't go through. WhatsApp or email always work:", "الرسالة ماوصلتش. ولا يهمك، الواتساب والإيميل شغالين دايماً:"),
  },
} as const;

/* ------------------------------------------------------------- shared chips */

const chip = {
  whatsapp: {
    label: t("WhatsApp Mohamed", "كلّم محمد واتساب"),
    action: { type: "whatsapp" },
    mark: "whatsapp",
  },
  email: { label: t("Copy email", "انسخ الإيميل"), action: { type: "email" } },
  message: {
    label: t("Ask Mohamed directly", "اسأل محمد مباشرة"),
    action: { type: "message" },
  },
  home: { label: t("Something else", "حاجة تانية"), action: to("start") },
  work: { label: t("See the work", "شوف الشغل"), action: to("work") },
  quiz: {
    label: t("Which platform suits me?", "أنهي منصة تنفعني؟"),
    action: to("quiz"),
  },
  start: {
    label: t("Start a project", "ابدأ مشروع"),
    action: to("start-type"),
  },
  process: {
    label: t("How does a project run?", "المشروع بيمشي إزاي؟"),
    action: go("/#process"),
  },
} satisfies Record<string, Chip>;

/** Offered after any typed question. */
export const forward: Chip = chip.message;

/** A recommendation: the platform, why, an example, then the next step. */
const rec = (lines: Text[], example: { href: string; label: Text }, start: Action, mark?: BrandName): Node => ({
  say: lines,
  chips: [
    {
      label: example.label,
      action: go(example.href),
      ...(mark ? { mark } : {}),
    },
    { label: t("Start a project", "ابدأ مشروع"), action: start },
    chip.whatsapp,
    { label: t("Ask again", "اسألني تاني"), action: to("quiz") },
  ],
});

/* ------------------------------------------------------------------- nodes */

const nodeTable = {
  start: {
    say: [
      t(
        "Hi, I'm Mohamed's assistant. I answer from a script, so I'm quick but simple. What can I help with?",
        "أنا مساعد محمد. ردودي جاهزة، يعني سريع بس على قدّي. أقدر أساعدك في إيه؟",
      ),
    ],
    chips: [
      { label: t("What do you build?", "محمد بيعمل إيه؟"), action: to("services") },
      chip.quiz,
      { label: t("Platforms", "المنصات"), action: to("platforms") },
      { label: t("How long does it take?", "بياخد وقت قد إيه؟"), action: to("time") },
      { label: t("Arabic, right-to-left stores?", "بتعملوا متاجر عربي؟"), action: to("arabic") },
      { label: t("Support after launch?", "فيه دعم بعد الإطلاق؟"), action: to("support") },
      { label: t("Portfolio sites", "مواقع بورتفوليو"), action: to("svc-portfolio") },
      { label: t("Custom or vibe-coded apps", "تطبيقات على المقاس و Vibe coding"), action: to("svc-custom") },
      { label: t("How do I start?", "أبدأ إزاي؟"), action: to("start-how") },
      { label: t("See work by platform", "الشغل حسب المنصة"), action: to("work") },
      chip.message,
      chip.whatsapp,
      chip.email,
    ],
  },

  platforms: {
    say: [t("Which one do you want to hear about?", "عايز تعرف عن أنهي منصة؟")],
    chips: [
      { label: t("Salla", "سلة"), action: to("salla"), mark: "salla" },
      { label: t("Zid", "زد"), action: to("zid"), mark: "zid" },
      { label: t("Shopify", "شوبيفاي"), action: to("shopify"), mark: "shopify" },
      { label: t("WordPress", "ووردبريس"), action: to("wordpress"), mark: "wordpress" },
      { label: t("EasyOrder", "إيزي أوردر"), action: to("easyorder"), mark: "easyorder" },
      { label: t("Rekaz", "ركاز"), action: to("rekaz"), mark: "rekaz" },
      { label: t("Custom code", "برمجة خاصة"), action: to("custom"), mark: "claudecode" },
      chip.quiz,
      chip.home,
    ],
  },

  "start-how": {
    say: [
      t(
        "Send a few lines: what you sell or do, the platform if you have one, and when you need it. Mohamed replies with a plan and a quote.",
        "ابعت كام سطر: بتبيع أو بتقدّم إيه، والمنصة لو عندك، وعايزه إمتى. ومحمد يرد عليك بخطة وعرض سعر.",
      ),
    ],
    chips: [chip.start, chip.message, chip.whatsapp, chip.process, chip.home],
  },

  /* ---------------------------------------------------------------- work */
  work: {
    say: [
      t(
        "Pick a platform. Each project is shown in its own brand colours, with a live link.",
        "اختار المنصة. كل مشروع معروض بألوان البراند بتاعه، ومعاه لينك الموقع لايف.",
      ),
    ],
    chips: [
      { label: t("Salla", "سلة"), action: go("/work#salla"), mark: "salla" },
      { label: t("Zid", "زد"), action: go("/work#zid"), mark: "zid" },
      {
        label: t("Shopify", "شوبيفاي"),
        action: go("/work#shopify"),
        mark: "shopify",
      },
      {
        label: t("WordPress", "ووردبريس"),
        action: go("/work#wordpress"),
        mark: "wordpress",
      },
      {
        label: t("Portfolio sites", "مواقع بورتفوليو"),
        action: go("/work#portfolios"),
        mark: "html5",
      },
      {
        label: t("Custom code", "برمجة خاصة"),
        action: go("/work#custom-code"),
        mark: "claudecode",
      },
      {
        label: t("EasyOrder", "إيزي أوردر"),
        action: go("/work#easyorder"),
        mark: "easyorder",
      },
      {
        label: t("Rekaz", "ركاز"),
        action: go("/work#rekaz"),
        mark: "rekaz",
      },
      { label: t("All the work", "كل الشغل"), action: go("/work") },
    ],
  },

  /* ------------------------------------------------------------ services */
  services: {
    say: [
      t(
        "Stores and sites on the platform that fits, and custom code when none does. Which one?",
        "متاجر ومواقع على المنصة اللي تنفعك، ولو مفيش منصة تنفع بنبرمجها مخصوص. تحب أنهي؟",
      ),
    ],
    chips: [
      { label: t("Online stores", "متاجر إلكترونية"), action: to("svc-store") },
      {
        label: t("WordPress sites", "مواقع ووردبريس"),
        action: to("svc-wordpress"),
      },
      {
        label: t("Custom code & vibe coding", "برمجة خاصة و Vibe coding"),
        action: to("svc-custom"),
      },
      {
        label: t("Portfolio sites", "مواقع بورتفوليو"),
        action: to("svc-portfolio"),
      },
      { label: t("Redesigns", "إعادة تصميم"), action: to("svc-redesign") },
      chip.home,
    ],
  },
  "svc-store": {
    say: [
      t(
        "Stores on Salla, Zid and Shopify: the theme customised to the brand, and the home, category, product and checkout pages laid out for the phone first.",
        "متاجر على سلة وزد وشوبيفاي: الثيم بيتظبط على هوية البراند، والرئيسية والأقسام والمنتج والدفع متصممين للموبايل الأول.",
      ),
      t(
        "Arabic right-to-left is checked on a phone and a desktop.",
        "والعربي من اليمين للشمال بيتراجع على الموبايل والكمبيوتر.",
      ),
    ],
    chips: [
      {
        label: t("Show me an example", "وريني مثال"),
        action: go("/work/coffeeoriginsa"),
        mark: "salla",
      },
      {
        label: t("Another one, on Zid", "مثال تاني على زد"),
        action: go("/work/lamabed"),
        mark: "zid",
      },
      { label: t("Start a store", "ابدأ متجرك"), action: brief("New store") },
      chip.home,
    ],
  },
  "svc-wordpress": {
    say: [
      t(
        "Company sites on WordPress that your team can edit, and WooCommerce stores when you want full control of the content.",
        "مواقع شركات على ووردبريس فريقك يعدّلها بنفسه، ومتاجر WooCommerce لو عايز تتحكم في المحتوى كله.",
      ),
    ],
    chips: [
      {
        label: t("Show me an example", "وريني مثال"),
        action: go("/work/alansaf"),
        mark: "wordpress",
      },
      {
        label: t("A WooCommerce store", "متجر WooCommerce"),
        action: go("/work/elovyn"),
        mark: "woocommerce",
      },
      {
        label: t("Start a WordPress site", "ابدأ موقع ووردبريس"),
        action: brief("WordPress site", "WordPress"),
      },
      chip.home,
    ],
  },
  "svc-custom": {
    say: [
      t(
        "Websites and web apps built from scratch when a store platform is not the right fit: platforms with accounts and an admin, service sites, dashboards and landing pages.",
        "مواقع وتطبيقات ويب من الصفر لما منصات المتاجر ماتكفيش: منصات بحسابات ولوحة تحكم، مواقع خدمات، داشبوردات وlanding pages.",
      ),
      t("Built in code, with Claude Code. This site is one.", "معمولة بالكود مع Claude Code. والموقع ده واحد منهم."),
    ],
    chips: [
      {
        label: t("Show me an example", "وريني مثال"),
        action: go("/work#custom-code"),
        mark: "claudecode",
      },
      {
        label: t("Start a custom build", "ابدأ مشروع على المقاس"),
        action: brief("Custom or vibe-coded app", "Custom code"),
      },
      chip.home,
    ],
  },
  "svc-portfolio": {
    say: [
      t(
        "A site of your own that shows your work and gets you contacted, for any profession.",
        "موقع بتاعك يعرض شغلك ويخلّي العملا يكلموك، لأي مهنة.",
      ),
    ],
    chips: [
      {
        label: t("Show me an example", "وريني مثال"),
        action: go("/work#portfolios"),
        mark: "html5",
      },
      {
        label: t("Start a portfolio", "ابدأ موقعك"),
        action: brief("Portfolio site"),
      },
      chip.home,
    ],
  },
  "svc-redesign": {
    say: [
      t(
        "A store or site that needs a new look: new theme work and page layouts, on the platform you already use.",
        "متجر أو موقع محتاج نيو لوك: شغل على الثيم وتصميم الصفحات، على نفس المنصة اللي عندك.",
      ),
    ],
    chips: [
      {
        label: t("Show me an example", "وريني مثال"),
        action: go("/work/talapearll"),
      },
      {
        label: t("Start a redesign", "ابدأ إعادة التصميم"),
        action: brief("Redesign"),
      },
      chip.home,
    ],
  },

  /* ---------------------------------------------------------------- quiz */
  quiz: {
    say: [t("Three quick questions. First: what are you building?", "تلات أسئلة في السريع. أول سؤال: عايز تعمل إيه؟")],
    chips: [
      { label: t("An online store", "متجر إلكتروني"), action: to("quiz-size") },
      {
        label: t("A company or service site", "موقع شركة أو خدمات"),
        action: to("quiz-bookings"),
      },
      {
        label: t("A web app, something unusual", "تطبيق ويب أو حاجة مختلفة"),
        action: to("rec-custom"),
      },
      { label: t("A portfolio", "بورتفوليو"), action: to("rec-portfolio") },
    ],
  },
  "quiz-size": {
    say: [t("How many products, roughly?", "عندك كام منتج تقريباً؟")],
    chips: [
      { label: t("A handful", "كام منتج كده"), action: to("quiz-market-small") },
      {
        label: t("A full catalogue", "كتالوج كامل"),
        action: to("quiz-market-large"),
      },
      { label: t("Not sure yet", "لسه مش متأكد"), action: to("quiz-market-small") },
    ],
  },
  "quiz-market-small": {
    say: [t("Where do you sell, and how do people pay?", "بتبيع فين، والعملا بيدفعوا إزاي؟")],
    chips: [
      {
        label: t("Saudi / the Gulf, Arabic and local payments", "السعودية والخليج، عربي ودفع محلي"),
        action: to("rec-salla"),
      },
      {
        label: t("Several countries", "أكتر من دولة"),
        action: to("rec-shopify"),
      },
      {
        label: t("Egypt, mostly through ads", "مصر، أغلبه من الإعلانات"),
        action: to("rec-easyorder"),
      },
    ],
  },
  "quiz-market-large": {
    say: [t("Where do you sell, and how do people pay?", "بتبيع فين، والعملا بيدفعوا إزاي؟")],
    chips: [
      {
        label: t("Saudi / the Gulf, Arabic and local payments", "السعودية والخليج، عربي ودفع محلي"),
        action: to("rec-salla-zid"),
      },
      {
        label: t("Several countries", "أكتر من دولة"),
        action: to("rec-shopify"),
      },
      {
        label: t("Egypt, with full control of the content", "مصر، وعايز أتحكم في المحتوى كله"),
        action: to("rec-woo"),
      },
    ],
  },
  "quiz-bookings": {
    say: [t("Do your clients book appointments or services on the site?", "العملا بيحجزوا مواعيد أو خدمات من الموقع؟")],
    chips: [
      { label: t("Yes, bookings", "أيوه، حجوزات"), action: to("rec-rekaz") },
      {
        label: t("No, it presents the company", "لأ، بيعرّف بالشركة"),
        action: to("rec-wordpress"),
      },
    ],
  },
  "rec-salla": rec(
    [
      t("My pick: Salla.", "بص بقى، رشّحتلك سلة."),
      t(
        "It fits stores selling mainly in Saudi Arabia: an Arabic storefront, local payments and shipping run from one dashboard, and you manage it day to day without a developer.",
        "حلوة للمتاجر اللي أغلب بيعها في السعودية: واجهة عربي، والدفع والشحن المحلي من لوحة واحدة، وتديرها كل يوم من غير مبرمج.",
      ),
    ],
    {
      href: "/work/coffeeoriginsa",
      label: t("See a Salla store", "شوف متجر على سلة"),
    },
    brief("New store", "Salla"),
    "salla",
  ),
  "rec-salla-zid": rec(
    [
      t("My pick: Salla or Zid.", "بص بقى، يا سلة يا زد."),
      t(
        "Both fit stores selling mainly in Saudi Arabia, with Arabic storefronts and local payments. With a full catalogue, Mohamed compares the two on your products before you choose.",
        "الاتنين ينفعوا للبيع في السعودية، بواجهة عربي ودفع محلي. ومع كتالوج كامل، محمد بيقارن بينهم على منتجاتك قبل ما تختار.",
      ),
    ],
    { href: "/work/lamabed", label: t("See a Zid store", "شوف متجر على زد") },
    brief("New store", "Not sure yet"),
    "zid",
  ),
  "rec-shopify": rec(
    [
      t("My pick: Shopify.", "بص بقى، رشّحتلك شوبيفاي."),
      t(
        "It fits selling across several countries, and it can run an Arabic right-to-left storefront too.",
        "جامد لو بتبيع في أكتر من دولة، وبيشغّل واجهة عربي من اليمين للشمال كمان.",
      ),
    ],
    {
      href: "/work/rainbowtoy-store",
      label: t("See a Shopify store", "شوف متجر على شوبيفاي"),
    },
    brief("New store", "Shopify"),
    "shopify",
  ),
  "rec-easyorder": rec(
    [
      t("My pick: EasyOrder.", "بص بقى، رشّحتلك إيزي أوردر."),
      t(
        "It suits campaign-driven selling: a few products pushed through ads, with ordering kept short.",
        "حلو أوي للبيع بالإعلانات: منتجات قليلة، والأوردر بيتعمل في السريع.",
      ),
    ],
    {
      href: "/work/artrea",
      label: t("See an EasyOrder store", "شوف متجر على إيزي أوردر"),
    },
    brief("New store", "EasyOrder"),
    "easyorder",
  ),
  "rec-woo": rec(
    [
      t("My pick: WordPress with WooCommerce.", "بص بقى، رشّحتلك ووردبريس مع WooCommerce."),
      t(
        "It fits when you want full control of the content and the catalogue, on a site you own.",
        "ينفعك لو عايز تتحكم في المحتوى والكتالوج كله، على موقع ملكك.",
      ),
    ],
    {
      href: "/work/elovyn",
      label: t("See a WooCommerce store", "شوف متجر WooCommerce"),
    },
    brief("New store", "WordPress"),
    "woocommerce",
  ),
  "rec-wordpress": rec(
    [
      t("My pick: WordPress.", "بص بقى، رشّحتلك ووردبريس."),
      t(
        "A company site with custom page design and a structure your team can edit, in Arabic right-to-left if you need it.",
        "موقع شركة بتصميم خاص، فريقك يقدر يعدّل فيه، وبالعربي لو محتاج.",
      ),
    ],
    {
      href: "/work/alansaf",
      label: t("See a WordPress site", "شوف موقع ووردبريس"),
    },
    brief("WordPress site", "WordPress"),
    "wordpress",
  ),
  "rec-rekaz": rec(
    [
      t("My pick: Rekaz.", "بص بقى، رشّحتلك ركاز."),
      t(
        "It suits services and bookings: clients pick a service and a time.",
        "معمول للخدمات والحجوزات: العميل يختار الخدمة والميعاد.",
      ),
    ],
    {
      href: "/work/sparkle-cw",
      label: t("See a Rekaz site", "شوف موقع على ركاز"),
    },
    brief("WordPress site", "Rekaz"),
    "rekaz",
  ),
  "rec-custom": rec(
    [
      t("My pick: custom code.", "بص بقى، انت محتاج برمجة خاصة."),
      t(
        "When no store platform models the business, it is built from scratch, with accounts, data and an admin where needed.",
        "لما مفيش منصة على مقاس شغلك، بنبنيه من الصفر، بحسابات وداتا ولوحة تحكم لو محتاج.",
      ),
    ],
    {
      href: "/work#custom-code",
      label: t("See custom code", "شوف البرمجة الخاصة"),
    },
    brief("Custom or vibe-coded app", "Custom code"),
    "claudecode",
  ),
  "rec-portfolio": rec(
    [
      t("My pick: a portfolio built in code.", "بص بقى، رشّحتلك بورتفوليو معمول بالكود."),
      t("Your own site, with your work and a way to reach you.", "موقعك انت، فيه شغلك وطريقة الناس توصلك بيها."),
    ],
    {
      href: "/work#portfolios",
      label: t("See portfolio sites", "شوف مواقع البورتفوليو"),
    },
    brief("Portfolio site", "Custom code"),
    "html5",
  ),

  /* ------------------------------------------------------- start a project */
  "start-type": {
    say: [t("What are you planning? The form on Contact opens with it picked.", "ناوي على إيه؟ هفتحلك فورم التواصل وهو متعلّم عليه.")],
    chips: [
      { label: t("New store", "متجر جديد"), action: brief("New store") },
      { label: t("Redesign", "إعادة تصميم"), action: brief("Redesign") },
      {
        label: t("WordPress site", "موقع ووردبريس"),
        action: brief("WordPress site", "WordPress"),
      },
      {
        label: t("Custom or vibe-coded app", "تطبيق مخصص أو Vibe coding"),
        action: brief("Custom or vibe-coded app", "Custom code"),
      },
      {
        label: t("Portfolio site", "موقع بورتفوليو"),
        action: brief("Portfolio site"),
      },
      chip.message,
    ],
  },

  /* ------------------------------------------------- answers to typed questions */
  price: {
    say: [
      t(
        "There's no fixed price list: it depends on the scope, the platform and how ready your content is.",
        "مفيش قايمة أسعار ثابتة يا فندم: السعر على حسب حجم الشغل والمنصة والمحتوى جاهز ولا لأ.",
      ),
      t(
        "Send Mohamed a few lines about the project and he replies with a quote.",
        "ابعت لمحمد على الواتساب كام سطر عن مشروعك، ويرد عليك بعرض سعر.",
      ),
    ],
    chips: [chip.whatsapp, chip.email, chip.message, chip.start],
  },
  time: {
    say: [
      t(
        "It depends on the size and on how ready your content is. A store on a ready theme, with products and photos in hand, is usually a matter of weeks; a custom build takes longer.",
        "على حسب حجم المشروع والمحتوى. متجر على ثيم جاهز ومنتجاتك وصورك جاهزة غالباً بيخلص في أسابيع، والبرمجة الخاصة بتاخد أكتر.",
      ),
      t("You get a date with the plan, before any work starts.", "وميعاد التسليم بتاخده مع الخطة، قبل ما نبدأ أي حاجة."),
    ],
    chips: [chip.process, chip.start, chip.whatsapp],
  },
  process: {
    say: [
      t(
        "Brief, design, build, QA on real phones, launch, then support. It's drawn on the home page.",
        "البريف، التصميم، التنفيذ، التجربة على موبايلات حقيقية، الإطلاق، وبعدها الدعم. ومرسومة في الصفحة الرئيسية.",
      ),
    ],
    chips: [{ ...chip.process, label: t("Show me", "وريني") }, chip.start, chip.home],
  },
  arabic: {
    say: [
      t(
        "Yes. Layout, fonts, forms and checkout are checked right-to-left, on a phone as well as a desktop. Bilingual Arabic and English stores are possible where the platform supports them.",
        "أكيد طبعاً. التصميم والخطوط والفورمز وصفحة الدفع بتتراجع من اليمين للشمال، موبايل وكمبيوتر. وعربي وإنجليزي مع بعض لو المنصة تسمح.",
      ),
    ],
    chips: [chip.work, chip.start, chip.home],
  },
  support: {
    say: [
      t(
        "You get a short hand-over so you can add products and edit pages yourself. Faults in what Mohamed built are fixed during an agreed period after launch.",
        "هتاخد شرح في السريع عشان تضيف منتجاتك وتعدّل صفحاتك بنفسك. وأي غلطة في الشغل بتتصلّح في فترة بنتفق عليها بعد الإطلاق، متقلقش.",
      ),
    ],
    chips: [chip.process, chip.start, chip.home],
  },
  about: {
    say: [
      t(
        `Mohamed Hisham builds online stores and fast front-ends on WordPress, Shopify, Salla, Zid and custom code. ${totals.yearsLabel} years, ${totals.sitesLabel} websites and stores, based in Egypt and working remote.`,
        `محمد هشام بيعمل متاجر إلكترونية ومواقع سريعة على ووردبريس وشوبيفاي وسلة وزد وبرمجة خاصة. خبرته ${totals.yearsLabel} سنين، وعامل أكتر من ${totals.sitesLabel.replace("+", "")} موقع ومتجر، من مصر وبيشتغل أونلاين.`,
      ),
    ],
    chips: [{ label: t("About Mohamed", "عن محمد"), action: go("/about") }, chip.work, chip.home],
  },
  contact: {
    say: [
      t(
        "WhatsApp is the fastest. Email works too, or leave a message here.",
        "الواتساب أسرع حاجة. والإيميل شغال، أو سيب رسالة هنا.",
      ),
    ],
    chips: [chip.whatsapp, chip.email, chip.message, { label: t("Contact page", "صفحة التواصل"), action: go("/contact") }],
  },
  hello: {
    say: [t("Hi! What can I help with?", "يا أهلاً يا باشا! تؤمرني بإيه؟")],
    chips: [chip.work, chip.quiz, chip.start, chip.whatsapp],
  },
  thanks: {
    say: [t("You're welcome. Anything else?", "العفو يا باشا، على راسي. تحب حاجة تانية؟")],
    chips: [chip.work, chip.start, chip.whatsapp],
  },
  unknown: {
    say: [
      t(
        "I can't answer that from my script. Send it to Mohamed: by email here, or on WhatsApp.",
        "مش فاهمك أوي يا باشا، بس أقدر أساعدك في الشغل والمنصات والمدة والسعر. أو ابعت سؤالك لمحمد من هنا.",
      ),
    ],
    chips: [chip.whatsapp, chip.email, chip.message, chip.home],
  },

  /* ----------------------------------------------------------- small talk */
  howareyou: {
    say: [t("All good, thanks! What can I help with?", "الحمد لله، تمام التمام يا باشا. وإنت عامل إيه؟ قولّي محتاج إيه.")],
    alt: alts(
      ["Doing well. What are you after?", "زي الفل والله. تحب أساعدك في إيه؟"],
      ["Great, and ready to help.", "تمام كده، وجاهز لأي سؤال. اؤمرني."],
    ),
    chips: [chip.work, chip.quiz, chip.start],
  },
  morning: {
    say: [t("Good morning! What can I help with?", "صباح الفل يا باشا! تحب نبدأ منين؟")],
    alt: alts(
      ["Morning! Ask away.", "صباح النور والسرور. اسأل براحتك."],
      ["Good morning. Want to see the work?", "صباح الورد! تحب أوريك الشغل؟"],
    ),
    chips: [chip.work, chip.quiz, chip.start],
  },
  evening: {
    say: [t("Good evening! What can I help with?", "مساء الفل يا باشا! تحب أساعدك في إيه؟")],
    alt: alts(
      ["Evening! Ask away.", "مساء النور. قول ومتتكسفش."],
      ["Good evening. Want to see the work?", "مساء الورد! تعالى أوريك الشغل."],
    ),
    chips: [chip.work, chip.quiz, chip.start],
  },
  who: {
    say: [t("I'm Mohamed's assistant, a small scripted version of him.", "أنا Mini Mohamed، مساعد محمد. نسخة صغيرة منه بس أقصر شوية.")],
    alt: alts(
      ["Mohamed's assistant. I know his work and how to reach him.", "أنا مساعد محمد يا فندم: أعرف شغله وأوصّلك ليه."],
      ["His assistant. Ask me about stores, platforms and the work.", "مساعده. اسألني عن المتاجر والمنصات والشغل وأنا معاك."],
    ),
    chips: [{ label: t("About Mohamed", "عن محمد"), action: go("/about") }, chip.work, chip.whatsapp],
  },
  bot: {
    say: [t("Yes, a scripted one: no AI. For anything else, Mohamed himself answers.", "أيوه بوت، وردودي متكتبة، من غير ذكاء اصطناعي. اللي مش عندي محمد بيرد عليه بنفسه.")],
    alt: alts(
      ["A scripted helper. The human is one message away.", "بصراحة آه. بس محمد بني آدم حقيقي ورسالة واحدة وتوصله."],
      ["Guilty. Scripted answers only.", "قفشتني. ردود جاهزة، بس بحاول أبقى خفيف."],
    ),
    chips: [chip.whatsapp, chip.message, chip.work],
  },
  joke: {
    say: [t("A little. The work is serious though.", "شوية هزار مايضرش. بس في الشغل مبنهزرش.")],
    alt: alts(
      ["Only between projects.", "ههه على خفيف كده. تعالى بقى أوريك الجد."],
      ["Maybe. Want to see something real?", "بفك بس يا باشا. تحب تشوف حاجة جامدة؟"],
    ),
    chips: [chip.work, chip.quiz, chip.home],
  },
  bye: {
    say: [t("Bye! Come back any time.", "مع السلامة يا باشا، منوّرنا.")],
    alt: alts(
      ["See you. WhatsApp is there if you need it.", "سلام! ولو احتجت حاجة الواتساب موجود."],
      ["Take care.", "تشرفنا. ترجعلنا بالسلامة."],
    ),
    chips: [chip.whatsapp, chip.email, chip.home],
  },
  "want-site": {
    say: [t("Great. What kind of site?", "من عينيا. عايز موقع من أنهي نوع؟")],
    alt: alts(
      ["Let's do it. Which kind?", "على راسي. قولّي الموقع ده لإيه؟"],
      ["Happy to. Pick the closest one.", "متقلقش، هنظبطهولك. اختار أقرب حاجة."],
    ),
    chips: [
      { label: t("WordPress site", "موقع ووردبريس"), action: brief("WordPress site", "WordPress") },
      { label: t("Portfolio site", "موقع بورتفوليو"), action: brief("Portfolio site") },
      { label: t("Custom or vibe-coded app", "تطبيق مخصص أو Vibe coding"), action: brief("Custom or vibe-coded app", "Custom code") },
      chip.quiz,
      chip.whatsapp,
    ],
  },
  "want-store": {
    say: [t("Great. Let's find the platform that suits you.", "حلو أوي. خلّينا نشوف أنهي منصة تنفع متجرك.")],
    alt: alts(
      ["Let's build it. Do you have a platform in mind?", "جامد! في دماغك منصة معينة ولا أرشّحلك؟"],
      ["Happy to. Start here.", "من عينيا، هعملهولك. ابدأ من هنا."],
    ),
    chips: [chip.quiz, { label: t("Start a store", "ابدأ متجرك"), action: brief("New store") }, chip.work, chip.whatsapp],
  },

  /* ----------------------------------------------------- one platform, typed */
  salla: platform("Salla", "سلة", "salla", "/work#salla", "Salla", [
    "Store setup, theme customisation and a storefront built for the phone first, with right-to-left Arabic.",
    "أيوه طبعاً بنشتغل على سلة: تجهيز المتجر وتظبيط الثيم، وواجهة متصممة للموبايل الأول وعربي.",
  ]),
  zid: platform("Zid", "زد", "zid", "/work#zid", "Zid", [
    "Store setup and theme customisation, with a mobile-first storefront.",
    "أيوه، زد: تجهيز المتجر وتظبيط الثيم، وواجهة متصممة للموبايل الأول.",
  ]),
  shopify: platform("Shopify", "شوبيفاي", "shopify", "/work#shopify", "Shopify", [
    "Store setup and theme customisation, including Arabic right-to-left storefronts.",
    "أيوه، شوبيفاي: تجهيز المتجر وتظبيط الثيم، وكمان واجهات عربي من اليمين للشمال.",
  ]),
  wordpress: platform("WordPress", "ووردبريس", "wordpress", "/work#wordpress", "WordPress", [
    "Company sites and WooCommerce stores: custom page design, a structure the team can edit, and right-to-left Arabic.",
    "مواقع شركات ومتاجر WooCommerce: تصميم خاص، فريقك يعدّل فيها بنفسه، وعربي من اليمين للشمال.",
  ]),
  easyorder: platform("EasyOrder", "إيزي أوردر", "easyorder", "/work#easyorder", "EasyOrder", [
    "Stores on EasyOrder, set up and styled to the brand.",
    "متاجر على إيزي أوردر، بنجهزها ونظبطها على هوية البراند.",
  ]),
  rekaz: platform("Rekaz", "ركاز", "rekaz", "/work#rekaz", "Rekaz", [
    "Sites on Rekaz, set up and styled to the brand.",
    "مواقع على ركاز، بنجهزها ونظبطها على هوية البراند.",
  ]),
  custom: platform("custom code", "البرمجة الخاصة", "claudecode", "/work#custom-code", "Custom code", [
    "Sites and web apps built from scratch when a store platform is not the right fit. This site is one.",
    "مواقع وتطبيقات ويب من الصفر لما منصات المتاجر ماتكفيش. والموقع ده واحد منهم.",
  ]),
} satisfies Record<string, Node>;

function platform(en: string, ar: string, mark: BrandName, href: string, formPlatform: string, intro: [string, string]): Node {
  return {
    say: [t(intro[0], intro[1])],
    chips: [
      {
        label: t(`See the ${en} work`, `شوف أعمال ${ar}`),
        action: go(href),
        mark,
      },
      {
        label: t("Is it right for me?", "تنفعني؟"),
        action: { type: "node", id: "quiz" },
      },
      {
        label: t(`Start on ${en}`, `ابدأ على ${ar}`),
        action: brief("New store", formPlatform),
      },
      chip.home,
    ],
  };
}

export type NodeId = keyof typeof nodeTable;
export const nodes: Record<NodeId, Node> = nodeTable;

nodes.price.alt = [
  [t("It depends on the project. Send a few lines on WhatsApp and Mohamed replies with a quote.", "السعر على حسب المشروع يا باشا. كلّم محمد واتساب وهو يظبطك بعرض سعر.")],
  [t("Every project is priced on its own. The quickest way is WhatsApp.", "كل مشروع وليه حسبته. أسرع حاجة ابعتله على الواتساب وتاخد عرض السعر.")],
];
nodes.time.alt = [
  [t("It depends on size and content. You get the date with the plan, before work starts.", "على حسب الحجم والمحتوى. وهتعرف ميعاد التسليم مع الخطة، قبل ما نبدأ.")],
  [t("A ready theme with your content is usually weeks; custom takes longer.", "لو الثيم جاهز والمحتوى عندك، غالباً أسابيع. البرمجة الخاصة بتطوّل شوية.")],
];
nodes.work.alt = [
  [t("Of course. Pick a platform; every project has a live link.", "طبعاً، خليني أوريك. اختار منصة، وكل مشروع ليه لينك لايف.")],
  [t("Sure. Which platform first?", "من عينيا. تحب نبدأ بأنهي منصة؟")],
];
nodes.salla.alt = [
  [t("Yes, Salla: setup, theme work and a phone-first Arabic storefront.", "طبعاً يا باشا، سلة ملعبنا: تجهيز وثيم وواجهة عربي للموبايل الأول.")],
  [t("Yes. Have a look at the Salla work.", "آه طبعاً. بص على شغل سلة كده وقولّي رأيك.")],
];
nodes.thanks.alt = [
  [t("Any time.", "تسلم يا باشا، ده واجبنا.")],
  [t("Happy to help.", "ولا يهمك، أنا تحت أمرك.")],
];
nodes.hello.alt = [
  [t("Hello! What are you looking for?", "أهلاً وسهلاً! بتدوّر على إيه؟")],
  [t("Hey! Ask me anything about the work.", "منوّر يا فندم! اسألني على أي حاجة في الشغل.")],
];
nodes.unknown.alt = [
  [t("That one isn't in my script. Send it to Mohamed, or pick something below.", "دي مش عندي يا باشا، بس أقدر أساعدك في الشغل والمنصات والمدة. أو ابعتها لمحمد.")],
];

/** A chip's target, checked (the data is typed loosely to keep the table readable). */
export const isNode = (id: string): id is NodeId => id in nodes;

/* ----------------------------------------------------------------- intents */

/**
 * Typed questions: each intent lists words that point to a node. Arabic words are
 * matched after normalising (no diacritics, one alef, ى -> ي, ة -> ه), and inside
 * words, so "بسلة" or "والسعر" still match. English words match at a word start.
 * The intent with the most hits wins; a tie goes to the one listed first.
 */
export const intents: { node: NodeId; words: string[] }[] = [
  { node: "howareyou", words: ["how are you", "ازيك", "ازيكم", "عامل ايه", "اخبارك", "عامله ايه", "كيف حالك", "شلونك"] },
  { node: "morning", words: ["good morning", "صباح الخير", "صباح الفل", "صباح النور"] },
  { node: "evening", words: ["good evening", "مساء الخير", "مساء الفل", "مساء النور"] },
  { node: "who", words: ["who are you", "انت مين", "مين انت", "من انت", "انتا مين"] },
  { node: "bot", words: ["bot", "robot", "are you human", "are you real", "بوت", "انت انسان", "ذكاء اصطناعي"] },
  { node: "joke", words: ["joke", "kidding", "lol", "بتهزر", "تهزر", "هههه", "نكته"] },
  { node: "bye", words: ["bye", "goodbye", "see you", "باي", "مع السلامه", "سلام يا"] },
  {
    node: "want-site",
    words: ["i need a site", "i want a site", "i need a website", "i want a website", "عايز موقع", "عاوز موقع", "محتاج موقع", "ابي موقع", "ابغي موقع"],
  },
  {
    node: "want-store",
    words: ["i want a store", "i need a store", "عايز متجر", "عاوز متجر", "محتاج متجر", "ابي متجر", "ابغي متجر"],
  },
  {
    node: "price",
    words: [
      "price",
      "pricing",
      "cost",
      "quote",
      "budget",
      "how much",
      "fee",
      "rate",
      "سعر",
      "اسعار",
      "تكلف",
      "بكم",
      "بكام",
      "كم يكلف",
      "كم سعر",
      "ميزاني",
      "فلوس",
      "عرض سعر",
    ],
  },
  {
    node: "time",
    words: [
      "how long",
      "time",
      "timeline",
      "duration",
      "deadline",
      "weeks",
      "days",
      "when",
      "مده",
      "المده كام",
      "وقت",
      "كم يوم",
      "متي",
      "كم ياخذ",
      "اسبوع",
      "تسليم",
    ],
  },
  {
    node: "quiz",
    words: [
      "which platform",
      "best platform",
      "recommend",
      "suit",
      "should i",
      "choose",
      "اي منصه",
      "انهي منصه",
      "افضل منصه",
      "انسب",
      "تنصح",
      "اختار",
      "تناسبني",
    ],
  },
  { node: "salla", words: ["salla", "سله"] },
  { node: "zid", words: ["zid", "زد"] },
  { node: "shopify", words: ["shopify", "شوبيفاي", "شوبفاي", "شوبي فاي"] },
  {
    node: "wordpress",
    words: ["wordpress", "woocommerce", "woo", "wp", "elementor", "ووردبريس", "وردبريس", "ووكومرس", "الووردبريس"],
  },
  {
    node: "easyorder",
    words: ["easyorder", "easy order", "ايزي اوردر", "ايزي"],
  },
  { node: "rekaz", words: ["rekaz", "ركاز"] },
  {
    node: "custom",
    words: ["custom", "vibe", "web app", "react", "code", "dashboard", "برمجه", "كود", "تطبيق", "داشبورد", "مخصص", "فايب"],
  },
  {
    node: "process",
    words: [
      "process",
      "steps",
      "how does it work",
      "how do you work",
      "workflow",
      "stages",
      "مراحل",
      "خطوات",
      "طريقه الشغل",
      "كيف تشتغل",
      "كيف يمشي",
    ],
  },
  {
    node: "arabic",
    words: ["arabic", "rtl", "right to left", "bilingual", "عربي", "يمين", "لغتين"],
  },
  {
    node: "support",
    words: ["support", "after launch", "maintenance", "hand over", "handover", "دعم", "صيانه", "بعد الاطلاق", "بعد التسليم"],
  },
  {
    node: "work",
    words: [
      "work",
      "portfolio",
      "projects",
      "examples",
      "samples",
      "clients",
      "اعمال",
      "شغل",
      "مشاريع",
      "بورتفوليو",
      "امثله",
      "نماذج",
      "سابقه",
    ],
  },
  {
    node: "services",
    words: [
      "services",
      "what do you do",
      "what do you build",
      "build",
      "offer",
      "خدمات",
      "وش تسوي",
      "ايش تسوي",
      "بتعمل ايه",
      "تعمل ايه",
      "وش يسوي",
    ],
  },
  {
    node: "start-type",
    words: [
      "start",
      "new project",
      "hire",
      "ابدا",
      "مشروع جديد",
    ],
  },
  {
    node: "svc-store",
    words: ["store", "shop", "ecommerce", "e-commerce", "متجر", "متاجر", "تجاره"],
  },
  {
    node: "svc-redesign",
    words: ["redesign", "new look", "اعاده تصميم", "تجديد", "شكل جديد"],
  },
  {
    node: "svc-portfolio",
    words: ["portfolio site", "personal site", "موقع شخصي"],
  },
  {
    node: "contact",
    words: ["contact", "email", "whatsapp", "phone", "call", "reach", "talk", "تواصل", "ايميل", "واتس", "رقم", "اكلم", "اتصل"],
  },
  {
    node: "about",
    words: ["who is", "about you", "about mohamed", "mohamed", "experience", "background", "مين", "محمد", "خبره"],
  },
  {
    node: "thanks",
    words: ["thanks", "thank you", "thx", "شكرا", "متشكر", "ميرسي", "مشكور", "يعطيك العافيه", "تسلم"],
  },
  {
    node: "hello",
    words: ["hi", "hello", "hey", "salam", "السلام", "مرحبا", "هلا", "اهلا", "هاي"],
  },
];

/** Lower-case, strip Arabic diacritics and tatweel, fold alef / ya / ta marbuta. */
export function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s+-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const ARABIC = /[؀-ۿ]/;
export const isArabic = (s: string) => ARABIC.test(s);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The node a typed question points to, or "unknown". */
export function match(input: string): NodeId {
  const text = ` ${normalise(input)} `;
  let best: NodeId = "unknown";
  let score = 0;
  for (const intent of intents) {
    let hits = 0;
    for (const raw of intent.words) {
      const w = normalise(raw);
      if (!w) continue;
      const found = isArabic(w) ? text.includes(w) : new RegExp(`\\s${escape(w)}`).test(text);
      // Longer phrases count for more than single words ("how much" over "much").
      if (found) hits += w.includes(" ") ? 2 : 1;
    }
    if (hits > score) {
      best = intent.node;
      score = hits;
    }
  }
  return best;
}
