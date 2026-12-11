import Container from "@/components/ui/Container";

/*
 * TODO(Mohamed): every answer below is a generic draft written for you to review.
 * Check in particular: the delivery times, the support window and the payment terms
 * and methods.
 */
const faq = [
  {
    q: "How long does a project take?",
    a: "It depends on the size and on how ready your content is. A store on a ready theme, with products and photos in hand, is usually a matter of weeks; a custom build takes longer. You get a date with the plan, before any work starts.",
  },
  {
    q: "Which platform should I choose?",
    a: "Salla and Zid fit stores selling mainly in Saudi Arabia. Shopify fits selling across several countries. WordPress with WooCommerce fits when you want full control of the content. EasyOrder suits campaign-driven selling, and Rekaz suits services and bookings. Tell me what you sell and I'll recommend one.",
  },
  {
    q: "Do you build Arabic and right-to-left stores?",
    a: "Yes. Layout, fonts, forms and checkout are checked right-to-left, on a phone as well as on a desktop. Bilingual Arabic and English stores are possible where the platform supports them.",
  },
  {
    q: "What happens after launch?",
    a: "You get a short hand-over so you can add products and edit pages yourself. Faults in what I built are fixed during an agreed period after launch, and ongoing changes can be arranged separately.",
  },
  {
    q: "How does payment work?",
    a: "The price and the scope are agreed in writing first. Usually part is paid before work starts and the rest on delivery. The method is agreed with you, depending on where you are.",
  },
];

/** Native disclosure: keyboard support for free, and one answer open at a time. */
export default function Faq() {
  return (
    <section aria-labelledby="faq-title" className="border-t border-line py-(--section-y)">
      <Container className="grid gap-8 lg:grid-cols-12 lg:gap-6">
        <h2 id="faq-title" className="text-3xl lg:col-span-4">
          Before you write
        </h2>
        <div className="lg:col-span-8">
          {faq.map((f) => (
            <details key={f.q} name="faq" className="contact-faq">
              <summary>
                {f.q}
                <span aria-hidden="true" className="contact-faq__mark" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
