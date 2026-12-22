import type { Config } from "@react-router/dev/config";

// A static site: every page is rendered to HTML at build time. There is no server at runtime.
export default {
  ssr: false,
  prerender: ({ getStaticPaths }) => [...getStaticPaths(), "/404"],
} satisfies Config;
