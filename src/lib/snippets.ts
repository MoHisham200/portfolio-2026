import { highlight, type Language, type Line } from "./highlight";

/*
 * The code shown in the Home editor. Each snippet is real, working code for its
 * platform; the preview beside it runs the same logic. `@@part` ties a line to
 * the part of the preview it produces.
 *
 * Salla: follows the Twig theme component pattern in SallaApp/theme-raed and the
 * documented <salla-products-slider> attributes.
 */
export type SnippetId = "salla" | "shopify" | "wordpress" | "nextjs";

export type Snippet = {
  id: SnippetId;
  label: string;
  file: string;
  language: Language;
  languageLabel: string;
  lines: Line[];
};

const SALLA = `{# A home page block the merchant fills in #}
<section class="s-block container">  @@frame
  {% if products|length %}  @@frame
    <salla-products-slider  @@grid
      block-title="{{ title }}"  @@title
      source="{{ products.source }}"  @@grid
      source-value="{{ products.source_value|json_encode }}"  @@grid
      limit="{{ limit }}"  @@limit
      display-all-url="{{ display_all_url }}">  @@all
    </salla-products-slider>
  {% endif %}
</section>`;

const SHOPIFY = `<section style="padding-block: {{ section.settings.padding }}px">  @@frame
  <h2>{{ section.settings.heading }}</h2>  @@title

  <ul class="grid">  @@grid
    {% for product in section.settings.collection.products limit: 4 %}  @@grid
      <li>
        <a href="{{ product.url }}">
          {{ product.featured_image | image_url: width: 600 | image_tag }}  @@image
          <span>{{ product.title }}</span>  @@name
          <span>{{ product.price | money }}</span>  @@price
        </a>
      </li>
    {% endfor %}
  </ul>
</section>

{% schema %}
{
  "name": "Featured grid",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading" },  @@title
    { "type": "collection", "id": "collection", "label": "Collection" },  @@grid
    { "type": "range", "id": "padding", "label": "Padding",  @@frame
      "min": 0, "max": 64, "step": 8, "unit": "px", "default": 24 }  @@frame
  ],
  "presets": [{ "name": "Featured grid" }]
}
{% endschema %}`;

const WORDPRESS = `<?php
// Free-shipping progress on the classic cart page.
add_action( 'woocommerce_before_cart', 'mh_free_shipping_notice' );  @@frame

function mh_free_shipping_notice() {
	$goal = 300;  @@goal
	$left = $goal - (float) WC()->cart->get_subtotal();  @@total

	if ( $left <= 0 ) {  @@done
		wc_print_notice( __( 'Your order ships free.', 'mh' ), 'success' );  @@done
		return;
	}

	wc_print_notice(  @@notice
		sprintf(  @@notice
			__( 'Add %s more for free shipping.', 'mh' ),  @@notice
			wc_price( $left )  @@left
		),
		'notice'
	);
}`;

const NEXTJS = `"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

type Product = { id: string; name: string };

export function ProductRow({ products }: { products: Product[] }) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {  @@motion
      gsap.from("li", { y: 32, opacity: 0, stagger: 0.08 });  @@motion
    }, root);
  }, { scope: root });

  return (
    <ul ref={root}>  @@frame
      {products.map((p) => (  @@grid
        <li key={p.id}>{p.name}</li>  @@name
      ))}
    </ul>
  );
}`;

const source: [SnippetId, string, string, Language, string, string][] = [
  ["salla", "Salla", "products-slider.twig", "twig", "Twig", SALLA],
  ["shopify", "Shopify", "featured-grid.liquid", "liquid", "Liquid", SHOPIFY],
  ["wordpress", "WordPress", "free-shipping.php", "php", "PHP", WORDPRESS],
  ["nextjs", "Next.js", "product-row.tsx", "tsx", "TSX", NEXTJS],
];

export const snippets: Snippet[] = source.map(([id, label, file, language, languageLabel, code]) => ({
  id,
  label,
  file,
  language,
  languageLabel,
  lines: highlight(code, language),
}));
