import { readFileSync } from "node:fs";
import { relative } from "node:path";
import type { Element, ElementContent, Root, RootContent } from "hast";
import type { Code, Root as MdastRoot, RootContent as MdastContent } from "mdast";
import type { VFile } from "vfile";
import { toString } from "hast-util-to-string";
import { visit } from "unist-util-visit";
import { slices } from "../scripts/document.mjs";

/**
 * Gives a document of Pitu the shape of a page: a head, numbered steps, phases, settings, features and sections that
 * fold. Every word stays the one of the document. A part that the site expects and does not find stops the build.
 */

const root = "app/generated";
type Node = RootContent | ElementContent;
type Properties = Record<string, string | number | boolean | string[]>;

const el = (tagName: string, properties: Properties, ...children: (Node | string)[]): Element => ({
  type: "element",
  tagName,
  properties,
  children: children.map((c) => (typeof c === "string" ? { type: "text", value: c } : c)) as ElementContent[],
});
const cls = (...className: (string | false | undefined)[]) => ({ className: className.filter(Boolean) as string[] });
/** A component from app/routes/docs.tsx, with plain strings as its properties. */
const component = (name: string, attributes: Record<string, string | undefined> = {}, children: Node[] = []) =>
  ({
    type: "mdxJsxFlowElement",
    name,
    attributes: Object.entries(attributes)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => ({ type: "mdxJsxAttribute", name: key, value })),
    children,
  }) as unknown as Element;

const isElement = (node: Node | undefined, tagName?: string): node is Element =>
  node?.type === "element" && (!tagName || node.tagName === tagName);
const elements = (node: Element, tagName: string) => {
  const found: Element[] = [];
  visit(node, "element", (child) => {
    if (child.tagName === tagName) found.push(child);
  });
  return found;
};
const words = (nodes: Node[]) => nodes.map((n) => toString(n as Element)).join(" ").split(/\s+/).length;
const blank = (node: Node) => node.type === "text" && !node.value.trim();

/** The columns and the cells of a table. */
function read(table: Element) {
  const [head, ...rows] = elements(table, "tr").map((row) => row.children.filter((c) => isElement(c)) as Element[]);
  return { columns: head.map((cell) => toString(cell).trim()), rows };
}

/** The file of a block in ini: its first line can name it. What has no part of systemd is a pool of PHP-FPM. */
function iniFile(text: string) {
  const named = text.match(/^# \S*\/([\w.-]+)\n/)?.[1];
  return named ?? (/^\[(Unit|Service)\]$/m.test(text) ? "pitu.service" : "PHP-FPM pool");
}

/** Names above the blocks of code, in the order of the document: rehypeDocument gives them to the finished blocks. */
export function remarkLabels() {
  return (tree: MdastRoot, file: VFile) => {
    const from = relative(root, file.path);
    if (!from.startsWith("docs/")) return;
    const labels: string[] = [];
    const label = (node: Code, before?: MdastContent) => {
      if (node.lang === "mermaid") return;
      const named =
        before?.type === "paragraph"
          ? before.children.flatMap((c) => (c.type === "inlineCode" && /^[\w/-]+\.\w+$/.test(c.value) ? [c.value] : []))
          : [];
      const settings = /^docs\/(getting-started|configuration|guides\/[\w-]+)\.md$/.test(from);
      labels.push(
        node.lang === "sh" || node.lang === "console"
          ? "Terminal"
          : node.lang === "toml"
            ? settings
              ? "pitu.toml"
              : "TOML"
            : node.lang === "ini"
              ? iniFile(node.value)
              : node.lang === "text"
              ? "Message from Pitu"
              : (named[0] ?? ""),
      );
    };
    tree.children.forEach((node, i) => {
      if (node.type === "code") label(node, tree.children[i - 1]);
      // In a step of a list, only a language that names itself.
      else visit(node, "code", (inner) => (inner.lang === "toml" || inner.lang === "sh" ? label(inner) : undefined));
    });
    let all = 0;
    visit(tree, "code", (node) => {
      if (node.lang !== "mermaid") all++;
    });
    if (all !== labels.length) throw new Error(`${from}: a block of code inside a list or a quote needs a label`);
    file.data.labels = labels;
  };
}

/** Takes the first sentence out of a paragraph. */
function firstSentence(paragraph: Element) {
  const children = paragraph.children;
  for (const [i, node] of children.entries()) {
    if (node.type !== "text") continue;
    const closed = i > 0 && /[.?!]$/.test(toString(children[i - 1] as Element)) && /^\s/.test(node.value);
    const end = closed ? 0 : node.value.search(/[.?!](\s+[A-Z]|\s*$)/) + 1;
    if (!closed && !end) continue;
    const rest = [{ type: "text" as const, value: node.value.slice(end).trimStart() }, ...children.slice(i + 1)];
    return {
      first: [...children.slice(0, i), { type: "text" as const, value: node.value.slice(0, end) }],
      rest: rest.some((n) => !blank(n)) ? el("p", {}, ...rest) : undefined,
    };
  }
  return { first: children, rest: undefined };
}

interface Section {
  heading: Element;
  content: Node[];
}
/** The parts of a list of nodes that start with a heading of this level, and what stands before the first one. */
function split(nodes: Node[], tagName: string) {
  const before: Node[] = [];
  const sections: Section[] = [];
  for (const node of nodes)
    if (isElement(node, tagName)) sections.push({ heading: node, content: [] });
    else (sections.at(-1)?.content ?? before).push(node);
  return { before, sections };
}

const chevron = () =>
  el(
    "svg",
    { ...cls("part-sign"), viewBox: "0 0 24 24", width: 18, height: 18, ariaHidden: "true" },
    el("path", { d: "m9 6 6 6-6 6" }),
  );

/** Sections that fold. They are open in the page, so nothing depends on a script; DocBody closes them on a phone. */
function fold({ heading, content }: Section, level = 2): Element {
  let inner = content;
  if (level === 2 && words(content) > 900) {
    const { before, sections } = split(content, "h3");
    if (sections.length > 1) inner = [...before, ...sections.map((section) => fold(section, 3))];
  }
  return el(
    "details",
    { ...cls("part", level === 3 && "inner"), open: true },
    el("summary", {}, heading, chevron()),
    el("div", cls("part-body"), ...inner),
  );
}

/** "Key" tables: one entry for each setting, with its own address, default and range. */
function settings(table: Element, section: string, index: { id: string; name: string; section: string }[]) {
  const { columns, rows } = read(table);
  const known = ["Key", "Required", "Default", "Range", "Meaning", "When it is reached"];
  const strange = columns.find((c) => !known.includes(c));
  if (strange || !columns.includes("Meaning")) throw new Error(`Settings of ${section}: a column "${strange}"`);
  return el(
    "ul",
    cls("settings"),
    ...rows.map((cells) => {
      const at = (column: string) => {
        const cell = cells[columns.indexOf(column)];
        return cell && toString(cell).trim() ? cell.children : undefined;
      };
      const name = toString(cells[0]).trim();
      const id = `${section}-${name.replace(/[^\w-]+/g, "-")}`;
      index.push({ id, name, section });
      const required = toString(cells[columns.indexOf("Required")] ?? el("p", {})) === "Yes";
      const facts = (["Default", "Range", "When it is reached"] as const).flatMap((column) => {
        const value = at(column);
        return value
          ? [el("div", cls(column === "When it is reached" && "reached"), el("dt", {}, column), el("dd", {}, ...value))]
          : [];
      });
      return el(
        "li",
        { ...cls("setting"), id },
        el("p", cls("setting-name"), ...cells[0].children, ...(required ? [el("span", cls("chip"), "Required")] : [])),
        el("p", cls("setting-text"), ...at("Meaning")!),
        ...(facts.length ? [el("dl", {}, ...facts)] : []),
      );
    }),
  );
}

const inventory = ["Feature", "What Pitu will do", "Priority", "Phase", "Other servers"];

export function rehypeDocument() {
  return (tree: Root, file: VFile) => {
    const from = relative(root, file.path);
    if (!from.startsWith("docs/")) return;
    const read1 = (name: string) => readFileSync(`${root}/${name}`, "utf8");
    const fail = (what: string): never => {
      throw new Error(`${from}: ${what}. Did the document change?`);
    };

    // Blocks of code get their names, and rows of a table that say "Do not" become a warning.
    const labels = [...(file.data.labels as string[])];
    visit(tree, "element", (node) => {
      if (node.tagName !== "pre") return;
      if (!labels.length) fail("more blocks of code than names");
      node.properties.dataLabel = labels.shift()!;
    });
    if (labels.length) fail("fewer blocks of code than names");

    const code = tree.children.filter((n) => n.type !== "element" && n.type !== "text");
    const nodes = tree.children.filter((n) => n.type === "element" || (n.type === "text" && n.value.trim())) as Node[];
    // The head: the title, and the first sentence or the state of a decision.
    const title = nodes.shift();
    if (!isElement(title, "h1")) return fail("no title");
    const head: Node[] = [title];
    const body: Node[] = [];
    if (isElement(nodes[0], "p")) {
      const paragraph = nodes.shift() as Element;
      if (from.startsWith("docs/rfcs/")) head.push(el("p", cls("doc-state"), ...paragraph.children));
      else {
        const { first, rest } = firstSentence(paragraph);
        head.push(el("p", cls("lede"), ...first));
        if (rest) body.push(rest);
      }
    }

    const { before, sections } = split(nodes, "h2");
    const heading = (section: Section) => toString(section.heading).trim();
    const id = (section: Section) => String(section.heading.properties.id);
    let parts: Node[];
    /** What the drawing in the head shows, for the documents that have one. */
    let art: object | undefined;

    if (from === "docs/getting-started.md") {
      let step = 0;
      parts = sections.map((section) => {
        const match = heading(section).match(/^(\d+)\. (.+)$/);
        if (!match) return el("section", cls("after-steps"), section.heading, ...section.content);
        if (Number(match[1]) !== ++step) fail(`step ${step}`);
        section.heading.children = [
          el("span", cls("step-number"), match[1], el("span", cls("sr-only"), ".")),
          { type: "text", value: " " + match[2] },
        ];
        return el("section", cls("step"), section.heading, ...section.content);
      });
      if (step < 3) fail("the numbered steps");
    } else if (from === "docs/roadmap.md") {
      const at = before.findIndex((n) => isElement(n, "table"));
      if (at < 0) fail("the table of the phases");
      before[at] = component("Phases");
      const states = JSON.parse(read1("project.json")).phases as { number: string; state: string }[];
      parts = sections.map((section) => {
        const number = heading(section).match(/^Phase (\d): /)?.[1];
        if (!number) return el("section", cls("after-steps"), section.heading, ...section.content);
        const items = section.content.flatMap((n) => (isElement(n, "ul") ? elements(n, "li") : []));
        const done = items.filter((item) => elements(item, "input")[0]?.properties.checked);
        // The same count as above: a point inside another one is a part of it.
        const whole = section.content.flatMap((n) => (isElement(n, "ul") ? n.children.filter((c) => isElement(c, "li")) : []));
        const finished = whole.filter((item) => done.includes(item as Element));
        if (!items.length) fail(`the work of phase ${number}`);
        const now = states.find((s) => s.number === number)?.state === "In progress";
        for (const item of done) item.properties.className = ["done"];
        const next = now && items.find((item) => !done.includes(item));
        if (next) next.properties.className = ["next"];
        return el(
          "section",
          cls("phase-part", done.length === items.length ? "finished" : now ? "now" : "later"),
          section.heading,
          component("Progress", { done: String(finished.length), all: String(whole.length) }),
          ...section.content,
        );
      });
    } else {
      if (from === "docs/features.md") {
        const done = new Set(
          slices(read1("docs/plans/phase-1.md")).flatMap((s) => (s.done ? s.features : [])),
        );
        const counts: Record<string, number> = {};
        let first: Section | undefined;
        let finished = 0;
        for (const section of sections)
          section.content = section.content.map((node) => {
            if (!isElement(node, "table") || read(node).columns.join() !== inventory.join()) return node;
            first ??= section;
            return el(
              "ul",
              cls("features"),
              ...read(node).rows.map((cells) => {
                const [name, , priority, phase] = cells.map((cell) => toString(cell).trim());
                if (!/^(Must|Should|Could)$/.test(priority) || !/^[0-4]$/.test(phase)) fail(`the plan of "${name}"`);
                counts[`${priority}-${phase}`] = (counts[`${priority}-${phase}`] ?? 0) + 1;
                const works = done.delete(name);
                if (works) finished++;
                return el(
                  "li",
                  { ...cls("feature", works && "is-done"), dataPriority: priority, dataPhase: phase },
                  el("p", cls("feature-name"), ...cells[0].children),
                  el(
                    "p",
                    cls("feature-plan"),
                    ...(works ? [el("span", cls("chip", "is-done"), "Done")] : []),
                    el("span", cls("chip", priority.toLowerCase()), priority),
                    " ",
                    el("span", cls("chip"), `Phase ${phase}`),
                  ),
                  el("p", cls("feature-text"), ...cells[1].children),
                  el("p", cls("feature-others"), el("span", {}, "Other servers: "), ...cells[4].children),
                );
              }),
            );
          });
        if (!first || done.size) fail(`features of the finished slices: ${[...done].join(", ")}`);
        art = { counts };
        const at = sections.indexOf(first!);
        const total = Object.values(counts).reduce((a, b) => a + b, 0);
        parts = sections.map((section) => fold(section));
        parts.splice(at, 0, component("FeatureFilter", { counts: JSON.stringify(counts), done: `${finished}`, all: `${total}` }));
      } else {
        const found: { id: string; name: string; section: string }[] = [];
        for (const section of sections)
          section.content = section.content.map((node) => {
            if (!isElement(node, "table")) return node;
            const { columns, rows } = read(node);
            if (columns[0] === "Key") return settings(node, id(section), found);
            if (columns.join() === "#,Slice,Status,Features it completes,Done when") {
              const states = slices(read1("docs/plans/phase-1.md"));
              return el(
                "ol",
                cls("slices"),
                ...rows.map((cells, i) =>
                  el(
                    "li",
                    cls(states[i].done && "is-done", !states[i].done && states.findIndex((s) => !s.done) === i && "next"),
                    el("span", cls("slice-number"), ...cells[0].children),
                    el("p", cls("slice-name"), ...cells[1].children),
                    el("p", cls("slice-state"), ...cells[2].children),
                    el(
                      "dl",
                      {},
                      ...[3, 4].map((c) =>
                        el("div", {}, el("dt", {}, columns[c]), el("dd", {}, ...cells[c].children)),
                      ),
                    ),
                  ),
                ),
              );
            }
            return node;
          });
        if (from === "docs/configuration.md") {
          if (found.length < 10) fail("the settings");
          const example = read1(from).match(/^```toml\n([\s\S]+?)^```/m)![1];
          const sites = example.split("[[sites]]").flatMap((site) => {
            const [host, port] = [site.match(/^host = "(.+)"/m), site.match(/^port = (\d+)/m)];
            return host && port ? [{ host: host[1], port: port[1] }] : [];
          });
          if (sites.length !== 2) fail("the two sites of the example");
          art = { sites };
          const names = new Map(sections.map((s) => [id(s), heading(s)]));
          before.push(
            el(
              "nav",
              { ...cls("setting-index"), ariaLabel: "All settings" },
              ...[...new Set(found.map((s) => s.section))].map((section) =>
                el(
                  "div",
                  {},
                  el("p", {}, names.get(section)!),
                  el(
                    "ul",
                    {},
                    ...found
                      .filter((s) => s.section === section)
                      .map((s) => el("li", {}, el("a", { href: "#" + s.id }, el("code", {}, s.name)))),
                  ),
                ),
              ),
            ),
          );
        }
        if (from === "docs/benchmarks.md") {
          const { machines } = JSON.parse(readFileSync("app/generated/bench.json", "utf8")) as {
            machines: { run: { speed: { requests: { ofBase: string[] } }[] } }[];
          };
          art = { percent: machines[0].run.speed.map((c) => c.requests.ofBase.map(Number)).sort((a, b) => a[0] - b[0]) };
        }
        const long = words(nodes) > 1900;
        parts = long
          ? sections.map((section) => fold(section))
          : sections.map((section) => el("section", cls("plain-part"), section.heading, ...section.content));
      }
    }

    for (const node of [...body, ...before])
      if (isElement(node, "p")) {
        const first = node.children.find((c) => !blank(c));
        if (isElement(first, "strong") && /^do not/i.test(toString(first))) node.properties.className = ["note"];
      }

    tree.children = [
      ...code,
      component("DocHead", { art: art && JSON.stringify(art) }, head),
      component("DocBody", { folds: parts.some((part) => isElement(part, "details")) ? "yes" : undefined }, [
        ...body,
        ...before,
        ...parts,
      ]),
    ] as RootContent[];
  };
}
