import Reach from "@/components/contact/Reach";
import Builder from "@/components/contact/Builder";
import Examples from "@/components/contact/Examples";
import Faq from "@/components/contact/Faq";
import { pageMeta } from "@/lib/metadata";

export const meta = () =>
  pageMeta({
    title: "Contact",
    description:
      "Tell Mohamed Hisham what you want to build: WhatsApp, email, or a three-step project brief that lands in his inbox. Replies within 24h.",
    path: "/contact",
  });

/** A tool, not a landing page: reach, build the brief, see examples, ask. */
export default function ContactPage() {
  return (
    <>
      <Reach />
      <Builder />
      <Examples />
      <Faq />
    </>
  );
}
