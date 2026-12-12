export const site = {
  name: "Mohamed Hisham",
  role: "WordPress & E-commerce / Front-end Developer",
  description:
    "Mohamed Hisham builds online stores and fast front-ends on WordPress, Shopify, Salla, Zid and custom code. 5+ years, based in Egypt, working remote.",
  // Set VITE_SITE_URL at build time (.env / Vercel env). `?.` keeps this module
  // importable from Node scripts, where import.meta.env does not exist.
  url: ((import.meta.env?.VITE_SITE_URL as string | undefined) || "http://localhost:3000").replace(/\/$/, ""),
  email: "mohisham260@gmail.com",
  phone: "+20 109 142 6346",
  whatsapp: "https://wa.me/201091426346",
  timeZone: "Africa/Cairo",
  ogImage: "/images/me/og.jpg",
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const socials = [
  { label: "WhatsApp", href: "https://wa.me/201091426346" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mohamed-hisham-186441315/" },
  { label: "GitHub", href: "https://github.com/MoHisham200" },
  { label: "Facebook", href: "https://www.facebook.com/mohamedhisham.mohamedhisham.5" },
  { label: "Instagram", href: "https://www.instagram.com/moohamed._.hisham/" },
] as const;

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
