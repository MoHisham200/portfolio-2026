import BrandIcon, { brandFor } from "@/components/icons/BrandIcon";

type Props = { name: string; className?: string; label?: string };

/** A platform's logo. Custom code and vibe coding take the Claude Code mark, as in the footer. */
export default function PlatformMark({ name, className = "size-4", label }: Props) {
  const brand = brandFor(name) ?? "claudecode";
  // The WooCommerce wordmark is much wider than tall: enlarged to match the others.
  return <BrandIcon name={brand} className={`${className} ${brand === "woocommerce" ? "mx-1.5 scale-[1.9]" : ""}`} label={label} />;
}
