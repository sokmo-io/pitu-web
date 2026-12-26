// Reads the documents at build time: for the search, for the Markdown copy of each one and for llms.txt.
import { readFileSync } from "node:fs";
import { createProcessor } from "@mdx-js/mdx";
import GithubSlugger from "github-slugger";
import gfm from "remark-gfm";
import { resolve } from "./links.mjs";

const site = "https://pitu.sokmo.io";
const root = "app/generated";
const processor = createProcessor({ format: "md", remarkPlugins: [gfm] });
const load = (file) => JSON.parse(readFileSync(`${root}/${file}`, "utf8"));

/** The words of a node, with a space between blocks, so that two table cells do not become one word. */
function words(node) {
  if (node.type === "html" || node.lang === "mermaid") return "";
  if (typeof node.value === "string") return node.value;
  const block = /^(root|list|listItem|table|tableRow|blockquote)$/.test(node.type);
  return (node.children ?? []).map(words).filter(Boolean).join(block ? " " : "");
}
const tidy = (text) => text.replace(/\s+/g, " ").trim();

/** The text of a document, cut at its headings. Each setting in a "Key" table is a part of its own, as on the page. */
function sections(source) {
  // The same IDs as rehype-slug and markdown/document.ts give.
  const slugger = new GithubSlugger();
  const parts = [{ id: "", label: "", text: "" }];
  let chapter = "";
  for (const node of processor.parse(source).children) {
    if (node.type === "heading") {
      const label = words(node);
      const id = slugger.slug(label);
      if (node.depth === 2) chapter = id;
      if (node.depth === 2 || node.depth === 3) parts.push({ id, label: label.replace(/^\d+\. /, ""), text: "" });
      continue;
    }
    const at = parts.at(-1);
    if (node.type === "table" && words(node.children[0].children[0]) === "Key") {
      const found = node.children.slice(1).map(({ children: [key, ...cells] }) => ({
        id: `${chapter}-${words(key).trim().replace(/[^\w-]+/g, "-")}`,
        label: words(key).trim(),
        text: tidy(cells.map(words).join(" ")),
      }));
      // They stand before the text that goes on after the table, which belongs to the heading.
      parts.splice(parts.length - 1, 0, ...found);
      continue;
    }
    const text = tidy(words(node));
    if (text) at.text += (at.text && " ") + text;
  }
  // The text above the first heading comes first, whatever stood in it.
  return [parts.find((part) => !part.id), ...parts.filter((part) => part.id)];
}

/** Every document of this site in reading order. */
export function documents() {
  return load("docs.json").groups.flatMap((group) =>
    group.pages
      .filter((page) => page.path)
      .map((page) => {
        const source = readFileSync(`${root}/${page.file}`, "utf8");
        return { ...page, group: group.title, source, sections: sections(source) };
      }),
  );
}

/** What the search in the browser loads. */
export function searchPages() {
  return documents().map(({ path, title, description, group, sections }) => ({
    path,
    title,
    description,
    section: group,
    sections,
  }));
}

/** One document as plain Markdown. Its links work from anywhere. */
export function markdown(page) {
  const tree = new Set(load("tree.json"));
  let code = false;
  const body = page.source
    .split("\n")
    .map((line) => {
      if (line.startsWith("```")) code = !code;
      if (code) return line;
      return line.replace(/\]\((?![a-z]+:|#)([^)\s]+)\)/gi, (_, href) => {
        const [path, hash] = resolve(href, page.file, tree).split("#");
        const full = path.startsWith("/") ? `${site}${path}/` : path;
        return `](${full}${hash ? "#" + hash : ""})`;
      });
    })
    .join("\n");
  return body.replace(/^(# .+)\n/, `$1\n\nSource: ${site}${page.path}/\n`);
}

/** The list of all documents that AI agents look for at /llms.txt. */
export function llms() {
  const all = documents();
  const groups = [...new Set(all.map((page) => page.group))].map(
    (group) =>
      `## ${group}\n\n` +
      all
        .filter((page) => page.group === group)
        .map((page) => `- [${page.title}](${site}${page.path}.md): ${page.description}`)
        .join("\n"),
  );
  return `# Pitu\n\n> Pitu is an open-source web server and reverse proxy in Rust for Laravel apps, by Sokmo. It is in early development and not for production yet.\n\n${groups.join("\n\n")}\n`;
}

const id = "virtual:docs-search";

/** Vite: the search text as a module of its own, and the Markdown files while developing. */
export function docs() {
  return {
    name: "docs",
    resolveId: (source) => (source === id ? "\0" + id : undefined),
    load(source) {
      if (source === "\0" + id) return `export default ${JSON.stringify(searchPages())}`;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.match(/^(\/docs\/[\w/-]+)\.md$/)?.[1];
        const page = path && documents().find((one) => one.path === path);
        const text = page ? markdown(page) : request.url === "/llms.txt" ? llms() : null;
        if (text === null) return next();
        response.setHeader("Content-Type", "text/plain; charset=utf-8");
        response.end(text);
      });
    },
  };
}
