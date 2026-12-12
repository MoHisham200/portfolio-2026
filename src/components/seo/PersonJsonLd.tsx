import { site, socials } from "@/lib/site";

/** schema.org Person for search engines: who the site is about and where else he is. */
export default function PersonJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    description: site.description,
    email: `mailto:${site.email}`,
    url: site.url,
    image: new URL(site.ogImage, site.url).toString(),
    address: { "@type": "PostalAddress", addressCountry: "EG" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Mansoura University" },
    worksFor: { "@type": "Organization", name: "Moharb Marketing Agency" },
    knowsAbout: ["E-commerce", "WordPress", "WooCommerce", "Shopify", "Salla", "Zid", "Next.js", "React"],
    sameAs: socials.filter((s) => s.label !== "WhatsApp").map((s) => s.href),
  };
  return (
    <script
      type="application/ld+json"
      // "<" escaped so the payload can never close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
