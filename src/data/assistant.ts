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
 * Arabic: clear Gulf-friendly wording (وش، أبي، تبي) that an Egyptian reader also
 * reads easily.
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
export type Node = { say: Text[]; chips: Chip[] };

const t = (en: string, ar: string): Text => ({ en, ar });
const go = (href: string): Action => ({ type: "go", href });
const to = (id: string): Action => ({ type: "node", id });

/** The contact form, with the project type (and platform) already picked. */
const brief = (type: string, platform?: string) =>
  go(`/contact?${new URLSearchParams({ type, ...(platform ? { platform } : {}) })}#start`);

/* ------------------------------------------------------------------ copy */

export const ui = {
  name: t("Mohamed's assistant", "مساعد محمد"),
  note: t("Scripted answers, no AI", "ردود جاهزة، بدون ذكاء اصطناعي"),
  greeting: t("Hi, I'm Mohamed's assistant. Need a hand?", "هلا، أنا مساعد محمد. تبي مساعدة؟"),
  open: t("Open Mohamed's assistant", "افتح مساعد محمد"),
  close: t("Close the assistant", "سكّر المساعد"),
  dismiss: t("Dismiss", "إخفاء"),
  restart: t("Start over", "من البداية"),
  placeholder: t("Ask about stores, platforms, the work…", "اسأل عن المتاجر، المنصات، الأعمال…"),
  send: t("Send", "إرسال"),
  you: t("You", "أنت"),
  log: t("Conversation", "المحادثة"),
  copied: t("Email copied", "تم نسخ الإيميل"),
  /** The first line of a WhatsApp message started from the chat. */
  whatsappText: t("Hi Mohamed, I found you through your portfolio.", "هلا محمد، وصلت لك من موقعك."),
  form: {
    title: t("Ask Mohamed directly", "اسأل محمد مباشرة"),
    whatsapp: t("Send on WhatsApp", "أرسل على الواتساب"),
    name: t("Your name", "اسمك"),
    contact: t("Email or WhatsApp number", "الإيميل أو رقم الواتساب"),
    contactHint: t("WhatsApp with the country code, like +966…", "الواتساب مع رمز الدولة، مثل ‎+966…"),
    message: t("Your question", "سؤالك"),
    submit: t("Email it to Mohamed", "أرسله لمحمد بالإيميل"),
    sending: t("Sending…", "جاري الإرسال…"),
    cancel: t("Cancel", "إلغاء"),
    errors: {
      name: t("Add your name.", "اكتب اسمك."),
      contact: t("An email, or a WhatsApp number with its country code.", "إيميل، أو رقم واتساب مع رمز الدولة."),
      message: t("A few more words, please.", "زِد الرسالة كم كلمة لو سمحت."),
    },
    sent: t(
      "Sent. Mohamed reads every message himself and usually replies within a day.",
      "وصلت. محمد يقرأ كل رسالة بنفسه وعادة يرد خلال يوم.",
    ),
    failed: t("That didn't go through. WhatsApp or email always work:", "ما وصلت الرسالة. الواتساب أو الإيميل يوصلون دايم:"),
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
  home: { label: t("Something else", "شي ثاني"), action: to("start") },
  work: { label: t("See the work", "شوف الأعمال"), action: to("work") },
  quiz: {
    label: t("Which platform suits me?", "أي منصة تناسبني؟"),
    action: to("quiz"),
  },
  start: {
    label: t("Start a project", "ابدأ مشروع"),
    action: to("start-type"),
  },
  process: {
    label: t("How does a project run?", "كيف يمشي المشروع؟"),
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
    { label: t("Ask again", "أعد الأسئلة"), action: to("quiz") },
  ],
});

/* ------------------------------------------------------------------- nodes */

const nodeTable = {
  start: {
    say: [
      t(
        "Hi, I'm Mohamed's assistant. I answer from a script, so I'm quick but simple. What can I help with?",
        "هلا، أنا مساعد محمد. أرد من سكربت جاهز، سريع بس بسيط. وش أقدر أساعدك فيه؟",
      ),
    ],
    chips: [
      { label: t("What do you build?", "وش يسوّي محمد؟"), action: to("services") },
      chip.quiz,
      { label: t("Platforms", "المنصات"), action: to("platforms") },
      { label: t("How long does it take?", "كم ياخذ وقت؟"), action: to("time") },
      { label: t("Arabic, right-to-left stores?", "متاجر عربي من اليمين؟"), action: to("arabic") },
      { label: t("Support after launch?", "فيه دعم بعد الإطلاق؟"), action: to("support") },
      { label: t("Portfolio sites", "مواقع بورتفوليو"), action: to("svc-portfolio") },
      { label: t("Custom or vibe-coded apps", "تطبيقات مخصصة و Vibe coding"), action: to("svc-custom") },
      { label: t("How do I start?", "كيف أبدأ؟"), action: to("start-how") },
      { label: t("See work by platform", "الأعمال حسب المنصة"), action: to("work") },
      chip.message,
      chip.whatsapp,
      chip.email,
    ],
  },

  platforms: {
    say: [t("Which one do you want to hear about?", "عن أي منصة تبي تعرف؟")],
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
        "أرسل كم سطر: وش تبيع أو تقدّم، والمنصة لو عندك، ومتى تحتاجه. ومحمد يرد عليك بخطة وعرض سعر.",
      ),
    ],
    chips: [chip.start, chip.message, chip.whatsapp, chip.process, chip.home],
  },

  /* ---------------------------------------------------------------- work */
  work: {
    say: [
      t(
        "Pick a platform. Each project is shown in its own brand colours, with a live link.",
        "اختر المنصة. كل مشروع معروض بألوان علامته، ومعه رابط الموقع الحي.",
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
        label: t("EasyOrder & Rekaz", "إيزي أوردر و ركاز"),
        action: go("/work#on-request"),
      },
      { label: t("All the work", "كل الأعمال"), action: go("/work") },
    ],
  },

  /* ------------------------------------------------------------ services */
  services: {
    say: [
      t(
        "Stores and sites on the platform that fits, and custom code when none does. Which one?",
        "متاجر ومواقع على المنصة اللي تناسب، وبرمجة خاصة لما ما تناسب أي منصة. أي واحد؟",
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
        "متاجر على سلة وزد وشوبيفاي: الثيم يتعدّل على هوية البراند، وصفحات الرئيسية والأقسام والمنتج والدفع مصممة للجوال أول.",
      ),
      t(
        "Arabic right-to-left is checked on a phone and a desktop.",
        "والعربي من اليمين لليسار يتراجع على الجوال وعلى الكمبيوتر.",
      ),
    ],
    chips: [
      {
        label: t("Show me an example", "وريني مثال"),
        action: go("/work/coffeeoriginsa"),
        mark: "salla",
      },
      {
        label: t("Another one, on Zid", "مثال ثاني على زد"),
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
        "مواقع شركات على ووردبريس فريقك يقدر يعدّلها بنفسه، ومتاجر WooCommerce لما تبي تحكم كامل في المحتوى.",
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
        "مواقع وتطبيقات ويب مبنية من الصفر لما منصات المتاجر ما تناسب: منصات فيها حسابات ولوحة تحكم، مواقع خدمات، داشبوردات وصفحات هبوط.",
      ),
      t("Built in code, with Claude Code. This site is one.", "مبنية بالكود مع Claude Code. وهذا الموقع واحد منها."),
    ],
    chips: [
      {
        label: t("Show me an example", "وريني مثال"),
        action: go("/work#custom-code"),
        mark: "claudecode",
      },
      {
        label: t("Start a custom build", "ابدأ مشروع مخصص"),
        action: brief("Custom or vibe-coded app", "Custom code"),
      },
      chip.home,
    ],
  },
  "svc-portfolio": {
    say: [
      t(
        "A site of your own that shows your work and gets you contacted, for any profession.",
        "موقع خاص فيك يعرض شغلك ويخلي العملاء يتواصلون معك، لأي مهنة.",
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
        "متجر أو موقع يحتاج شكل جديد: شغل على الثيم وتصميم الصفحات، على نفس المنصة اللي عندك.",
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
    say: [t("Three quick questions. First: what are you building?", "ثلاث أسئلة سريعة. أول شي: وش تبي تسوي؟")],
    chips: [
      { label: t("An online store", "متجر إلكتروني"), action: to("quiz-size") },
      {
        label: t("A company or service site", "موقع شركة أو خدمات"),
        action: to("quiz-bookings"),
      },
      {
        label: t("A web app, something unusual", "تطبيق ويب أو شي مختلف"),
        action: to("rec-custom"),
      },
      { label: t("A portfolio", "بورتفوليو"), action: to("rec-portfolio") },
    ],
  },
  "quiz-size": {
    say: [t("How many products, roughly?", "كم منتج تقريباً؟")],
    chips: [
      { label: t("A handful", "شوية منتجات"), action: to("quiz-market-small") },
      {
        label: t("A full catalogue", "كتالوج كامل"),
        action: to("quiz-market-large"),
      },
      { label: t("Not sure yet", "مو متأكد"), action: to("quiz-market-small") },
    ],
  },
  "quiz-market-small": {
    say: [t("Where do you sell, and how do people pay?", "وين تبيع، وكيف العملاء يدفعون؟")],
    chips: [
      {
        label: t("Saudi / the Gulf, Arabic and local payments", "السعودية والخليج، عربي ودفع محلي"),
        action: to("rec-salla"),
      },
      {
        label: t("Several countries", "أكثر من دولة"),
        action: to("rec-shopify"),
      },
      {
        label: t("Egypt, mostly through ads", "مصر، أغلبه من الإعلانات"),
        action: to("rec-easyorder"),
      },
    ],
  },
  "quiz-market-large": {
    say: [t("Where do you sell, and how do people pay?", "وين تبيع، وكيف العملاء يدفعون؟")],
    chips: [
      {
        label: t("Saudi / the Gulf, Arabic and local payments", "السعودية والخليج، عربي ودفع محلي"),
        action: to("rec-salla-zid"),
      },
      {
        label: t("Several countries", "أكثر من دولة"),
        action: to("rec-shopify"),
      },
      {
        label: t("Egypt, with full control of the content", "مصر، وأبي تحكم كامل في المحتوى"),
        action: to("rec-woo"),
      },
    ],
  },
  "quiz-bookings": {
    say: [t("Do your clients book appointments or services on the site?", "عملاؤك يحجزون مواعيد أو خدمات من الموقع؟")],
    chips: [
      { label: t("Yes, bookings", "إيه، حجوزات"), action: to("rec-rekaz") },
      {
        label: t("No, it presents the company", "لا، يعرّف بالشركة"),
        action: to("rec-wordpress"),
      },
    ],
  },
  "rec-salla": rec(
    [
      t("My pick: Salla.", "اختياري لك: سلة."),
      t(
        "It fits stores selling mainly in Saudi Arabia: an Arabic storefront, local payments and shipping run from one dashboard, and you manage it day to day without a developer.",
        "تناسب المتاجر اللي تبيع أغلب شي في السعودية: واجهة عربية، والدفع والشحن المحلي من لوحة وحدة، وتقدر تديرها يومياً بدون مبرمج.",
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
      t("My pick: Salla or Zid.", "اختياري لك: سلة أو زد."),
      t(
        "Both fit stores selling mainly in Saudi Arabia, with Arabic storefronts and local payments. With a full catalogue, Mohamed compares the two on your products before you choose.",
        "الاثنين يناسبون المتاجر اللي تبيع في السعودية، بواجهة عربية ودفع محلي. ومع كتالوج كامل، محمد يقارن بينهم على منتجاتك قبل ما تختار.",
      ),
    ],
    { href: "/work/lamabed", label: t("See a Zid store", "شوف متجر على زد") },
    brief("New store", "Not sure yet"),
    "zid",
  ),
  "rec-shopify": rec(
    [
      t("My pick: Shopify.", "اختياري لك: شوبيفاي."),
      t(
        "It fits selling across several countries, and it can run an Arabic right-to-left storefront too.",
        "يناسب البيع في أكثر من دولة، ويقدر يشغّل واجهة عربية من اليمين لليسار بعد.",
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
      t("My pick: EasyOrder.", "اختياري لك: إيزي أوردر."),
      t(
        "It suits campaign-driven selling: a few products pushed through ads, with ordering kept short.",
        "يناسب البيع اللي يعتمد على الحملات: منتجات قليلة تنباع من الإعلانات، والطلب سريع.",
      ),
      t("EasyOrder projects are shown on request.", "مشاريع إيزي أوردر تنعرض عند الطلب."),
    ],
    {
      href: "/work#on-request",
      label: t("About on-request work", "عن الأعمال عند الطلب"),
    },
    brief("New store", "EasyOrder"),
    "easyorder",
  ),
  "rec-woo": rec(
    [
      t("My pick: WordPress with WooCommerce.", "اختياري لك: ووردبريس مع WooCommerce."),
      t(
        "It fits when you want full control of the content and the catalogue, on a site you own.",
        "يناسب لما تبي تحكم كامل في المحتوى والكتالوج، على موقع ملكك.",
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
      t("My pick: WordPress.", "اختياري لك: ووردبريس."),
      t(
        "A company site with custom page design and a structure your team can edit, in Arabic right-to-left if you need it.",
        "موقع شركة بتصميم صفحات خاص وهيكل فريقك يقدر يعدّله، وبالعربي من اليمين لليسار لو تحتاج.",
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
      t("My pick: Rekaz.", "اختياري لك: ركاز."),
      t(
        "It suits services and bookings: clients pick a service and a time.",
        "يناسب الخدمات والحجوزات: العميل يختار الخدمة والموعد.",
      ),
      t("Rekaz projects are shown on request.", "مشاريع ركاز تنعرض عند الطلب."),
    ],
    {
      href: "/work#on-request",
      label: t("About on-request work", "عن الأعمال عند الطلب"),
    },
    brief("WordPress site", "Rekaz"),
    "rekaz",
  ),
  "rec-custom": rec(
    [
      t("My pick: custom code.", "اختياري لك: برمجة خاصة."),
      t(
        "When no store platform models the business, it is built from scratch, with accounts, data and an admin where needed.",
        "لما ما فيه منصة تناسب طريقة شغلك، ينبني من الصفر، مع حسابات وبيانات ولوحة تحكم لو احتجت.",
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
      t("My pick: a portfolio built in code.", "اختياري لك: بورتفوليو مبني بالكود."),
      t("Your own site, with your work and a way to reach you.", "موقعك الخاص، فيه شغلك وطريقة للتواصل معك."),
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
    say: [t("What are you planning? The form on Contact opens with it picked.", "وش ناوي تسوي؟ نموذج التواصل بيفتح وهو مختار.")],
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
        "ما فيه أسعار ثابتة: السعر يعتمد على حجم الشغل والمنصة وجاهزية المحتوى.",
      ),
      t(
        "Send Mohamed a few lines about the project and he replies with a quote.",
        "أرسل لمحمد كم سطر عن مشروعك ويرد عليك بعرض سعر.",
      ),
    ],
    chips: [chip.whatsapp, chip.email, chip.message, chip.start],
  },
  time: {
    say: [
      t(
        "It depends on the size and on how ready your content is. A store on a ready theme, with products and photos in hand, is usually a matter of weeks; a custom build takes longer.",
        "يعتمد على حجم المشروع وجاهزية المحتوى. متجر على ثيم جاهز ومنتجاتك وصورك جاهزة، عادة يخلص في أسابيع؛ والبرمجة الخاصة تاخذ وقت أكثر.",
      ),
      t("You get a date with the plan, before any work starts.", "وتاخذ موعد التسليم مع الخطة، قبل ما يبدأ أي شغل."),
    ],
    chips: [chip.process, chip.start, chip.whatsapp],
  },
  process: {
    say: [
      t(
        "Brief, design, build, QA on real phones, launch, then support. It's drawn on the home page.",
        "البريف، التصميم، التنفيذ، الاختبار على جوالات حقيقية، الإطلاق، وبعدها الدعم. مرسومة في الصفحة الرئيسية.",
      ),
    ],
    chips: [{ ...chip.process, label: t("Show me", "وريني") }, chip.start, chip.home],
  },
  arabic: {
    say: [
      t(
        "Yes. Layout, fonts, forms and checkout are checked right-to-left, on a phone as well as a desktop. Bilingual Arabic and English stores are possible where the platform supports them.",
        "أكيد. التصميم والخطوط والنماذج وصفحة الدفع تتراجع من اليمين لليسار، على الجوال وعلى الكمبيوتر. ومتاجر عربي وإنجليزي ممكنة لو المنصة تدعمها.",
      ),
    ],
    chips: [chip.work, chip.start, chip.home],
  },
  support: {
    say: [
      t(
        "You get a short hand-over so you can add products and edit pages yourself. Faults in what Mohamed built are fixed during an agreed period after launch.",
        "تاخذ شرح سريع عشان تضيف منتجاتك وتعدّل صفحاتك بنفسك. وأي خلل في الشغل يتصلّح خلال فترة متفق عليها بعد الإطلاق.",
      ),
    ],
    chips: [chip.process, chip.start, chip.home],
  },
  about: {
    say: [
      t(
        `Mohamed Hisham builds online stores and fast front-ends on WordPress, Shopify, Salla, Zid and custom code. ${totals.yearsLabel} years, ${totals.sitesLabel} websites and stores, based in Egypt and working remote.`,
        `محمد هشام يبني متاجر إلكترونية وواجهات سريعة على ووردبريس وشوبيفاي وسلة وزد وبرمجة خاصة. خبرة ${totals.yearsLabel} سنوات، وأكثر من ${totals.sitesLabel.replace("+", "")} موقع ومتجر، من مصر ويشتغل عن بعد.`,
      ),
    ],
    chips: [{ label: t("About Mohamed", "عن محمد"), action: go("/about") }, chip.work, chip.home],
  },
  contact: {
    say: [
      t(
        "WhatsApp is the fastest. Email works too, or leave a message here.",
        "الواتساب أسرع شي. والإيميل بعد، أو اترك رسالة هنا.",
      ),
    ],
    chips: [chip.whatsapp, chip.email, chip.message, { label: t("Contact page", "صفحة التواصل"), action: go("/contact") }],
  },
  hello: {
    say: [t("Hi! What can I help with?", "هلا والله! وش أقدر أساعدك فيه؟")],
    chips: [chip.work, chip.quiz, chip.start, chip.whatsapp],
  },
  thanks: {
    say: [t("You're welcome. Anything else?", "العفو. تبي شي ثاني؟")],
    chips: [chip.work, chip.start, chip.whatsapp],
  },
  unknown: {
    say: [
      t(
        "I can't answer that from my script. Send it to Mohamed: by email here, or on WhatsApp.",
        "هذا ما عندي له رد جاهز. أرسله لمحمد: بالإيميل من هنا، أو على الواتساب.",
      ),
    ],
    chips: [chip.whatsapp, chip.email, chip.message, chip.home],
  },

  /* ----------------------------------------------------- one platform, typed */
  salla: platform("Salla", "سلة", "salla", "/work#salla", "Salla", [
    "Store setup, theme customisation and a storefront built for the phone first, with right-to-left Arabic.",
    "إعداد المتجر، تعديل الثيم، وواجهة مصممة للجوال أول، بالعربي من اليمين لليسار.",
  ]),
  zid: platform("Zid", "زد", "zid", "/work#zid", "Zid", [
    "Store setup and theme customisation, with a mobile-first storefront.",
    "إعداد المتجر وتعديل الثيم، مع واجهة مصممة للجوال أول.",
  ]),
  shopify: platform("Shopify", "شوبيفاي", "shopify", "/work#shopify", "Shopify", [
    "Store setup and theme customisation, including Arabic right-to-left storefronts.",
    "إعداد المتجر وتعديل الثيم، ومنها واجهات عربية من اليمين لليسار.",
  ]),
  wordpress: platform("WordPress", "ووردبريس", "wordpress", "/work#wordpress", "WordPress", [
    "Company sites and WooCommerce stores: custom page design, a structure the team can edit, and right-to-left Arabic.",
    "مواقع شركات ومتاجر WooCommerce: تصميم صفحات خاص، هيكل فريقك يعدّله بنفسه، وعربي من اليمين لليسار.",
  ]),
  easyorder: platform("EasyOrder", "إيزي أوردر", "easyorder", "/work#on-request", "EasyOrder", [
    "Stores on EasyOrder, set up and styled to the brand. Examples are shown on request.",
    "متاجر على إيزي أوردر، تنجهز وتتصمم على هوية البراند. الأمثلة تنعرض عند الطلب.",
  ]),
  rekaz: platform("Rekaz", "ركاز", "rekaz", "/work#on-request", "Rekaz", [
    "Sites on Rekaz, set up and styled to the brand. Examples are shown on request.",
    "مواقع على ركاز، تنجهز وتتصمم على هوية البراند. الأمثلة تنعرض عند الطلب.",
  ]),
  custom: platform("custom code", "البرمجة الخاصة", "claudecode", "/work#custom-code", "Custom code", [
    "Sites and web apps built from scratch when a store platform is not the right fit. This site is one.",
    "مواقع وتطبيقات ويب مبنية من الصفر لما منصات المتاجر ما تناسب. وهذا الموقع واحد منها.",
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
        label: t("Is it right for me?", "تناسبني؟"),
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
      "i want a store",
      "i need a site",
      "ابدا",
      "مشروع جديد",
      "ابي متجر",
      "ابغي متجر",
      "عايز متجر",
      "ابي موقع",
      "عايز موقع",
      "ابغي موقع",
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
    words: ["who are you", "who is", "about you", "about mohamed", "mohamed", "experience", "background", "مين", "من انت", "محمد", "خبره"],
  },
  {
    node: "thanks",
    words: ["thanks", "thank you", "thx", "شكرا", "مشكور", "يعطيك العافيه", "تسلم"],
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
