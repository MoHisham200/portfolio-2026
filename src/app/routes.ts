import { type RouteConfig, index, route } from "@react-router/dev/routes";

/*
 * The same files as the Next App Router build, mapped explicitly. Every path is
 * prerendered (react-router.config.ts); "*" is the 404 page.
 */
export default [
  index("./page.tsx"),
  route("work", "./work/page.tsx"),
  route("work/:slug", "./work/[slug]/page.tsx"),
  route("about", "./about/page.tsx"),
  route("contact", "./contact/page.tsx"),
  route("*", "./not-found.tsx"),
] satisfies RouteConfig;
