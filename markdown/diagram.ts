import type { Element, ElementContent } from "hast";

const el = (tagName: string, className: string | null, ...children: (ElementContent | string)[]): Element => ({
  type: "element",
  tagName,
  properties: className ? { className: className.split(" ") } : {},
  children: children.map((c) => (typeof c === "string" ? { type: "text", value: c } : c)),
});

const step = (from: string, to: string, message: string) =>
  el(
    "li",
    null,
    el("span", "who", ...(from === to ? [from] : [from, el("span", "to", " to "), to])),
    el("span", "what", message),
  );

/** `flowchart LR`: each connection becomes one row. The details of a node are shown where it first appears. */
function flowchart(lines: string[]): Element | null {
  const names = new Map<string, string>();
  const node = (source: string) => {
    const match = source.trim().match(/^(\w+)(?:\["?(.+?)"?\])?$/);
    if (!match) return null;
    if (match[2]) names.set(match[1], match[2]);
    return match[1];
  };
  const edges = [];
  for (const line of lines) {
    const match = line.match(/^(.+?)\s*-->\|(.+?)\|\s*(.+)$/);
    const from = match && node(match[1]);
    const to = match && node(match[3]);
    if (!match || !from || !to) return null;
    edges.push([from, to, match[2]]);
  }
  const seen = new Set<string>();
  const name = (id: string) => {
    const [title, details] = (names.get(id) ?? id).split(/<br\s*\/?>/);
    if (!details || seen.has(id)) return title;
    seen.add(id);
    return `${title} (${details})`;
  };
  return el("ul", "steps-list", ...edges.map(([from, to, label]) => step(name(from), name(to), label)));
}

/** `sequenceDiagram`: messages become numbered steps, and `alt` becomes nested lists. */
function sequence(lines: string[]): Element | null {
  const names = new Map<string, string>();
  const root = el("ol", "steps-list");
  const lists = [root];
  const branch = (label: string) => {
    const list = el("ol", null);
    lists.at(-1)!.children.push(el("li", "branch", el("strong", null, label), list));
    lists.push(list);
  };
  for (const line of lines) {
    let match;
    if ((match = line.match(/^participant (\w+)(?: as (.+))?$/))) names.set(match[1], match[2] ?? match[1]);
    else if ((match = line.match(/^(\w+)--?>>(\w+): (.+)$/))) {
      const name = (id: string) => names.get(id) ?? id;
      lists.at(-1)!.children.push(step(name(match[1]), name(match[2]), match[3]));
    } else if ((match = line.match(/^alt (.+)$/))) branch(match[1]);
    else if ((match = line.match(/^else (.+)$/)) && lists.length > 1) {
      lists.pop();
      branch(match[1]);
    } else if (line === "end" && lists.length > 1) lists.pop();
    else return null;
  }
  return lists.length === 1 ? root : null;
}

/** Turns the two Mermaid forms used in Pitu's documents into lists. Returns null for anything else. */
export function diagram(source: string): Element | null {
  const [kind, ...lines] = source
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (kind.startsWith("flowchart")) return flowchart(lines);
  if (kind === "sequenceDiagram") return sequence(lines);
  return null;
}
