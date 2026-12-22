import mdx from "@mdx-js/rollup";
import rehypeShiki from "@shikijs/rehype";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from "rehype-slug";
import gfm from "remark-gfm";
import { defineConfig } from "vite";
import { rehypeHeadings, rehypeTables, remarkPitu } from "./markdown/pitu.ts";

export default defineConfig({
  plugins: [
    mdx({
      providerImportSource: "@mdx-js/react",
      remarkPlugins: [gfm, remarkPitu],
      rehypePlugins: [
        // Highlight at build time; colours come from CSS variables, so no highlighter ships to the browser.
        [
          rehypeShiki,
          {
            themes: { light: "github-light-default", dark: "github-dark-default" },
            defaultColor: false,
          },
        ],
        rehypeSlug,
        rehypeHeadings,
        rehypeTables,
      ],
    }),
    tailwindcss(),
    reactRouter(),
  ],
  resolve: { tsconfigPaths: true },
});
