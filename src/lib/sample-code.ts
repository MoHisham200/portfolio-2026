import { highlight, type Language, type Line } from "./highlight";

/*
 * The code on the back of each live sample on Home: a short, real piece of the
 * platform code that renders what the front shows.
 *
 * Salla: Twig with the documented <salla-products-list> and <salla-cart-summary>
 * web components. Shopify: Liquid with the `form 'product'` tag. WordPress: a
 * shortcode that lists a custom post type. Portfolio: a React component.
 */
export type SampleId = "store" | "product" | "landing" | "portfolio";

export type SampleCode = { file: string; language: Language; label: string; lines: Line[] };

const STORE = `{# Home: the bar, a banner, then the merchant's own pick #}
<header class="store-bar">
  <a href="{{ link('/') }}">{{ store.name }}</a>
  <salla-cart-summary></salla-cart-summary>
</header>

<section class="banner">
  <h1>{{ banner.title }}</h1>
  <a href="{{ banner.url }}" class="btn">{{ banner.button }}</a>
</section>

<section class="s-block container">
  <h2>{{ title }}</h2>
  <salla-products-list
    source="{{ source }}"
    source-value="{{ source_value|json_encode }}"
    limit="4">
  </salla-products-list>
</section>`;

const PRODUCT = `{%- assign current = product.selected_or_first_available_variant -%}
<h1>{{ product.title }}</h1>
<p class="price">{{ current.price | money }}</p>

{% form 'product', product %}
  {%- for option in product.options_with_values -%}
    <fieldset>
      <legend>{{ option.name }}</legend>
      {%- for value in option.values -%}
        <label>
          <input type="radio" name="options[{{ option.name }}]"
            value="{{ value }}" {% if option.selected_value == value %}checked{% endif %}>
          {{ value }}
        </label>
      {%- endfor -%}
    </fieldset>
  {%- endfor -%}
  <input type="hidden" name="id" value="{{ current.id }}">
  <input type="number" name="quantity" value="1" min="1">
  <button type="submit" {% unless current.available %}disabled{% endunless %}>
    Add to bag
  </button>
{% endform %}`;

const LANDING = `<?php
// The class schedule on the landing page, edited from the WordPress admin.
add_shortcode( 'pulse_schedule', function ( $atts ) {
	$day     = sanitize_key( $atts['day'] ?? 'mon' );
	$classes = get_posts( array(
		'post_type'  => 'pulse_class',
		'meta_query' => array( array( 'key' => 'day', 'value' => $day ) ),
		'meta_key'   => 'time',
		'orderby'    => 'meta_value',
		'order'      => 'ASC',
	) );

	ob_start();
	echo '<ul class="schedule">';
	foreach ( $classes as $class ) {
		printf(
			'<li><time>%s</time> %s</li>',
			esc_html( get_post_meta( $class->ID, 'time', true ) ),
			esc_html( get_the_title( $class ) )
		);
	}
	echo '</ul>';
	return ob_get_clean();
} );`;

const PORTFOLIO = `const TAGS = ["Residential", "Interiors", "Public"] as const;
type Tag = (typeof TAGS)[number];

export function Projects({ items }: { items: Project[] }) {
  const [tag, setTag] = useState<Tag | "All">("All");
  const shown = tag === "All" ? items : items.filter((p) => p.tag === tag);

  return (
    <section>
      <div role="group" aria-label="Filter projects">
        {(["All", ...TAGS] as const).map((t) => (
          <button key={t} aria-pressed={tag === t} onClick={() => setTag(t)}>
            {t}
          </button>
        ))}
      </div>
      <ul className="grid">
        {shown.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}`;

export const sampleCode: Record<SampleId, SampleCode> = {
  store: { file: "home.twig", language: "twig", label: "Salla, Twig", lines: highlight(STORE, "twig") },
  product: { file: "main-product.liquid", language: "liquid", label: "Shopify, Liquid", lines: highlight(PRODUCT, "liquid") },
  landing: { file: "schedule.php", language: "php", label: "WordPress, PHP", lines: highlight(LANDING, "php") },
  portfolio: { file: "Projects.tsx", language: "tsx", label: "React, TSX", lines: highlight(PORTFOLIO, "tsx") },
};
