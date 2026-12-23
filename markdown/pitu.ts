import { existsSync, readFileSync } from "node:fs";
import { posix, relative } from "node:path";
import type { Element, Root as HastRoot } from "hast";
import type { Root } from "mdast";
import type { VFile } from "vfile";
import { valueToEstree } from "estree-util-value-to-estree";
import { toString } from "hast-util-to-string";
import { define } from "unist-util-mdx-define";
import { visit } from "unist-util-visit";
import { diagram } from "./diagram.ts";
import { languages, output } from "./output.ts";

const root = "app/generated";
const github = "https://github.com/sokmo-io/pitu";
const load = (file: string) => {
  if (!existsSync(`${root}/${file}`)) throw new Error("Run `npm run sync -- <path to the Pitu repository>` first.");
  return JSON.parse(readFileSync(`${root}/${file}`, "utf8"));
};

/** Where a relative link in a document leads: a page of this site, or the file on GitHub. */
function resolve(href: string, from: string, tree: Set<string>) {
  const [path, hash] = href.split("#");
  const file = posix.join(posix.dirname(from), path).replace(/\/$/, "");
  const suffix = hash ? "#" + hash : "";
  if (file === "docs/README.md" || file === "docs") return "/docs" + suffix;
  if (/^docs\/.*\.md$/.test(file) && tree.has(file)) return "/" + file.slice(0, -3) + suffix;
  if (tree.has(file)) return `${github}/blob/main/${file}${suffix}`;
  if ([...tree].some((f) => f.startsWith(file + "/"))) return `${github}/tree/main/${file}${suffix}`;
  throw new Error(`${from}: "${href}" leads to nothing in the repository`);
}

/** Links, diagrams and the few inline HTML tags in Pitu's documents. */
export function remarkPitu() {
  return (tree: Root, vfile: VFile) => {
    const from = relative(root, vfile.path);
    visit(tree, "code", (node) => {
      if (node.lang === "mermaid") return;
      if (node.lang === "text" || node.lang === "console") node.lang = output.name;
      else if (!(languages as readonly (string | null | undefined)[]).includes(node.lang))
        throw new Error(`${from}: a block of code without a language that the site can colour: ${node.lang ?? "none"}`);
    });
    if (!from.startsWith("docs/")) return;
    const files = new Set<string>(load("tree.json"));
    visit(tree, ["link", "definition"], (node) => {
      if ("url" in node && !/^([a-z]+:|#)/i.test(node.url)) node.url = resolve(node.url, from, files);
    });
    visit(tree, "code", (node) => {
      if (node.lang !== "mermaid") return;
      const { kind, children } = diagram(node.value);
      node.data = { hName: "figure", hProperties: { className: ["diagram", kind] }, hChildren: children };
      node.lang = null;
      Object.assign(node, { type: "diagram" });
    });
    visit(tree, "html", (node, index, parent) => {
      if (/^<!--/.test(node.value)) return;
      if (node.value !== "<kbd>") throw new Error(`${from}: HTML that the site does not know: ${node.value}`);
      const end = parent!.children.findIndex((n, i) => i > index! && n.type === "html" && n.value === "</kbd>");
      if (end < 0) throw new Error(`${from}: <kbd> is not closed`);
      const inner = parent!.children.slice(index! + 1, end);
      const kbd = { type: "emphasis", data: { hName: "kbd" }, children: inner };
      parent!.children.splice(index!, end - index! + 1, kbd as never);
    });
  };
}

/**
 * Tables scroll sideways on a phone, so each one is a region with its own name for screen readers. A table with three
 * columns or more and with sentences in it becomes rows there, so each cell gets the name of its column.
 */
export function rehypeTables() {
  return (tree: HastRoot) => {
    let heading = "";
    let number = 0;
    visit(tree, "element", (node) => {
      if (/^h[1-6]$/.test(node.tagName)) heading = toString(node);
      if (node.tagName !== "table") return;
      node.properties.ariaLabel = `Table ${++number}: ${heading}`;
      const names: string[] = [];
      const cells: Element[][] = [];
      visit(node, "element", (row) => {
        if (row.tagName !== "tr") return;
        const own = row.children.filter((cell) => cell.type === "element");
        if (own[0]?.tagName === "th") names.push(...own.map((cell) => toString(cell)));
        else cells.push(own);
      });
      const longest = Math.max(...cells.flatMap((row) => row.slice(1).map((cell) => toString(cell).length)));
      const first = Math.max(...cells.map((row) => toString(row[0]).length));
      // With two columns the second one needs no name, but it needs the whole width when either has much to say.
      if (names.length < 3 && (longest > 80 || first > 34)) node.properties.dataRows = "two";
      if (names.length < 3 || longest <= 28) return;
      node.properties.dataRows = "";
      for (const row of cells) row.forEach((cell, i) => i && (cell.properties.dataLabel = names[i]));
    });
  };
}

/** Exports the headings with the exact IDs from rehype-slug, for "On this page". */
export function rehypeHeadings() {
  return (tree: HastRoot, file: VFile) => {
    const headings = tree.children.flatMap((node) =>
      node.type === "element" && /^h[23]$/.test(node.tagName)
        ? [{ id: String(node.properties.id), label: toString(node), level: node.tagName }]
        : [],
    );
    define(tree, file, { handle: valueToEstree({ headings }) });
  };
}
