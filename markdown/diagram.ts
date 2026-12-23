import type { Element, ElementContent } from "hast";

/**
 * Draws the two Mermaid forms of Pitu's documents while the site is built, so a visitor loads no Mermaid and a drawing
 * cannot differ from its document. The connections also stand in the page as a list: it is what a screen reader reads,
 * and for a sequence it is what a phone shows. Anything that the drawing does not know stops the build.
 */

type Child = ElementContent | string;
const el = (tagName: string, properties: Record<string, string | number | string[]>, ...children: Child[]): Element => ({
  type: "element",
  tagName,
  properties,
  children: children.map((c) => (typeof c === "string" ? { type: "text", value: c } : c)),
});
const css = (className: string) => ({ className: className.split(" ") });
const n = (value: number) => String(Math.round(value * 10) / 10);

/* Text: SVG does not wrap, so widths are estimated from the kind of letter. */
const wide = (text: string, size: number) =>
  [...text].reduce((sum, c) => sum + (/[ilj.,:·'|()[\] ]/.test(c) ? 0.3 : /[A-Z0-9mw]/.test(c) ? 0.65 : 0.53), 0) * size;
function wrap(text: string, width: number, size = 13) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const next = lines.at(-1) ? lines.at(-1) + " " + word : word;
    if (wide(next, size) <= width || !lines.at(-1)) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  return lines;
}
const write = (lines: string[], x: number, y: number, className: string, anchor = "middle", step = 16) =>
  el(
    "text",
    { ...css(className), x: n(x), y: n(y), textAnchor: anchor },
    ...lines.map((line, i) => el("tspan", { x: n(x), dy: i ? step : 0 }, line)),
  );
const box = (x: number, y: number, width: number, height: number, className: string, rx = 11) =>
  el("rect", { ...css(className), x: n(x), y: n(y), width: n(width), height: n(height), rx });
const path = (d: string, className: string) => el("path", { ...css(className), d });
const head = (x: number, y: number, to: "right" | "left" | "down" | "up", className = "tip") => {
  const [a, b] = { right: ["-7 -4", "0 8"], left: ["7 -4", "0 8"], down: ["-4 -7", "8 0"], up: ["-4 7", "8 0"] }[to];
  return path(`M${n(x)} ${n(y)}l${a}l${b}z`.replace("l" + a + "l", `l${a} l`), className);
};
const svg = (width: number, height: number, className: string, ...children: Child[]) =>
  el("svg", { ...css(className), viewBox: `0 0 ${n(width)} ${n(height)}`, ariaHidden: "true" }, ...children);

const step = (from: string, to: string, message: string) =>
  el(
    "li",
    {},
    el("span", css("who"), ...(from === to ? [from] : [from, el("span", css("to"), " to "), to])),
    el("span", css("what"), message),
  );

interface Node {
  id: string;
  title: string;
  detail?: string;
  group?: string;
}
interface Edge {
  from: string;
  to: string;
  label?: string;
  planned: boolean;
}

/** `flowchart LR`: one chain of nodes, with at most one source and one end beside it. */
function flowchart(lines: string[]): Element[] {
  const nodes = new Map<string, Node>();
  const edges: Edge[] = [];
  let group: { id: string; title: string } | undefined;
  let drawn: { id: string; title: string } | undefined;
  const node = (source: string) => {
    const match = source.match(/^(\w+)(?:\["?(.+?)"?\])?$/);
    if (!match) throw new Error(`Mermaid: a node that the site cannot draw: ${source}`);
    const [, id, label] = match;
    const known = nodes.get(id) ?? { id, title: id };
    if (label) [known.title, known.detail] = label.split(/<br\s*\/?>/);
    if (group && label) known.group = group.id;
    nodes.set(id, known);
    return id;
  };
  for (const line of lines) {
    const start = line.match(/^subgraph (\w+) \[(.+)\]$/);
    if (start && !drawn) group = drawn = { id: start[1], title: start[2] };
    else if (line === "end") group = undefined;
    else {
      const parts = line.split(/\s*(-->|-\.->)(?:\|"?(.+?)"?\|)?\s*/);
      if (parts.length < 4) throw new Error(`Mermaid: a line that the site cannot draw: ${line}`);
      for (let i = 0; i + 3 < parts.length; i += 3)
        edges.push({
          from: node(parts[i]),
          to: node(parts[i + 3]),
          label: parts[i + 2]?.replace(/<br\s*\/?>/g, " "),
          planned: parts[i + 1] === "-.->",
        });
    }
  }
  const longest = (id: string): string[] => {
    const tails = edges.filter((e) => e.from === id).map((e) => longest(e.to));
    return [id, ...tails.reduce((a, b) => (b.length > a.length ? b : a), [])];
  };
  const chain = [...nodes.keys()].map(longest).reduce((a, b) => (b.length > a.length ? b : a));
  const beside = [...nodes.keys()].filter((id) => !chain.includes(id));
  const source = edges.filter((e) => beside.includes(e.from));
  const sink = edges.filter((e) => beside.includes(e.to));
  if (source.length !== 1 || sink.length !== 1 || beside.length !== 2 || edges.length !== chain.length + 1)
    throw new Error("Mermaid: a flowchart of another shape. Extend markdown/diagram.ts.");
  const at = (id: string) => nodes.get(id)!;
  const inside = (id: string) => at(id).group !== undefined;
  const between = (i: number) => edges.find((e) => e.from === chain[i] && e.to === chain[i + 1])!;
  const card = (id: string, x: number, y: number, width: number, height: number) => {
    const { title, detail } = at(id);
    const middle = y + height / 2;
    return el(
      "g",
      css(inside(id) ? "box ours" : "box"),
      box(x, y, width, height, "card"),
      write([title], x + width / 2, detail ? middle - 4 : middle + 5, "title"),
      ...(detail ? [write([detail], x + width / 2, middle + 14, "detail")] : []),
    );
  };

  // Wide: from left to right.
  const h = 58;
  const top = 34;
  const low = top + h + 78;
  const widths = chain.map((id) => Math.max(wide(at(id).title, 13.5), wide(at(id).detail ?? "", 12.5), 48) + 22);
  const xs: number[] = [];
  let x = 1;
  chain.forEach((id, i) => {
    xs.push(x);
    x += widths[i] + (inside(id) && chain[i + 1] && inside(chain[i + 1]) ? 26 : 62);
  });
  const width = xs.at(-1)! + widths.at(-1)! + 1;
  const first = chain.findIndex(inside);
  const last = chain.length - 1 - [...chain].reverse().findIndex(inside);
  const line = (e: Edge) => (e.planned ? "line planned" : "line");
  const wideChildren: Element[] = [
    box(xs[first] - 14, 1, xs[last] + widths[last] - xs[first] + 28, top + h + 13, "core", 16),
    write([drawn!.title], xs[first], 21, "name", "start"),
  ];
  for (let i = 0; i + 1 < chain.length; i++) {
    const from = xs[i] + widths[i];
    const edge = between(i);
    wideChildren.push(path(`M${n(from)} ${top + h / 2}H${n(xs[i + 1] - 3)}`, line(edge)));
    wideChildren.push(head(xs[i + 1] - 1, top + h / 2, "right"));
    if (edge.label)
      wideChildren.push(
        write([edge.label], inside(chain[i]) ? from + 38 : from + 24, top + h / 2 - 9, "label"),
      );
  }
  const [inEdge] = source;
  const [outEdge] = sink;
  const w = 104;
  const inX = xs[chain.indexOf(inEdge.to)] + widths[chain.indexOf(inEdge.to)] / 2 - 16;
  const outX = xs[chain.indexOf(outEdge.from)] + widths[chain.indexOf(outEdge.from)] / 2 + 16;
  const rail = low + h / 2;
  wideChildren.push(
    path(`M${w} ${rail}H${n(inX - 12)}Q${n(inX)} ${rail} ${n(inX)} ${rail - 12}V${top + h + 3}`, line(inEdge)),
    head(inX, top + h + 1, "up"),
    path(`M${n(outX)} ${top + h}V${rail - 12}Q${n(outX)} ${rail} ${n(outX + 12)} ${rail}H${n(width - w - 4)}`, line(outEdge)),
    head(width - w - 2, rail, "right"),
    write([inEdge.label ?? ""], (w + inX) / 2, rail - 9, "label"),
    write([outEdge.label ?? ""], (outX + width - w) / 2, rail - 9, "label"),
    ...chain.map((id, i) => card(id, xs[i], top, widths[i], h)),
    card(inEdge.from, 1, low, w - 1, h),
    card(outEdge.to, width - w, low, w - 1, h),
  );

  // Narrow: from top to bottom, with the two others at the right.
  const nw = 134;
  const nx = 11;
  const right = 172;
  const ys: number[] = [];
  let y = 1;
  chain.forEach((id, i) => {
    ys.push(y);
    const following = chain[i + 1];
    if (following) y += h + (inside(id) && inside(following) ? 24 : inside(following) ? 62 : 48);
  });
  const bottom = ys.at(-1)! + h + 1;
  const mid = nx + nw / 2;
  const tall: Element[] = [
    box(1, ys[first] - 28, nw + 20, ys[last] + h - ys[first] + 38, "core", 16),
    write([drawn!.title], nx + 2, ys[first] - 10, "name", "start"),
  ];
  for (let i = 0; i + 1 < chain.length; i++) {
    const edge = between(i);
    tall.push(path(`M${mid} ${ys[i] + h}V${ys[i + 1] - 3}`, line(edge)), head(mid, ys[i + 1] - 1, "down"));
    if (edge.label)
      tall.push(write([edge.label], mid + 9, inside(chain[i]) ? ys[i] + h + 32 : ys[i] + h + 20, "label", "start"));
  }
  const lineX = right + 14;
  const inY = ys[chain.indexOf(inEdge.to)] + 18;
  const outY = ys[chain.indexOf(outEdge.from)] + 40;
  tall.push(
    path(`M${lineX} ${ys[0] + h}V${inY - 10}Q${lineX} ${inY} ${lineX - 10} ${inY}H${nx + nw + 3}`, line(inEdge)),
    head(nx + nw + 1, inY, "left"),
    path(`M${nx + nw} ${outY}H${lineX - 10}Q${lineX} ${outY} ${lineX} ${outY + 10}V${ys.at(-1)! - 3}`, line(outEdge)),
    head(lineX, ys.at(-1)! - 1, "down"),
    write(wrap(inEdge.label ?? "", 92), lineX + 9, ys[0] + h + 28, "label", "start"),
    write(wrap(outEdge.label ?? "", 92), lineX + 9, outY + 52, "label", "start"),
    ...chain.map((id, i) => card(id, nx, ys[i], nw, h)),
    card(inEdge.from, right, ys[0], 113, h),
    card(outEdge.to, right, ys.at(-1)!, 113, h),
  );

  const seen = new Set<string>();
  const name = (id: string) => {
    const { title, detail } = at(id);
    if (!detail || seen.has(id)) return title;
    seen.add(id);
    return `${title} (${detail})`;
  };
  return [
    svg(width, low + h + 1, "wide", ...wideChildren),
    svg(286, bottom, "tall", ...tall),
    el("ul", css("steps-list"), ...edges.map((e) => step(name(e.from), name(e.to), e.label ?? "goes on"))),
  ];
}

type Item = { from: string; to: string; text: string; reply: boolean } | { branches: { label: string; items: Item[] }[] };

/** `sequenceDiagram`: one column for each participant, and a frame for each `alt`. */
function sequence(lines: string[]): Element[] {
  const people = new Map<string, string>();
  const root: Item[] = [];
  const open: { branches: { label: string; items: Item[] }[] }[] = [];
  const list = () => open.at(-1)?.branches.at(-1)!.items ?? root;
  for (const line of lines) {
    let match;
    if ((match = line.match(/^participant (\w+)(?: as (.+))?$/))) people.set(match[1], match[2] ?? match[1]);
    else if ((match = line.match(/^(\w+)(--?)>>(\w+): (.+)$/)) && people.has(match[1]) && people.has(match[3]))
      list().push({ from: match[1], to: match[3], text: match[4], reply: match[2] === "--" });
    else if ((match = line.match(/^alt (.+)$/))) {
      const frame = { branches: [{ label: match[1], items: [] }] };
      list().push(frame);
      open.push(frame);
    } else if ((match = line.match(/^else (.+)$/)) && open.length) open.at(-1)!.branches.push({ label: match[1], items: [] });
    else if (line === "end" && open.length) open.pop();
    else throw new Error(`Mermaid: a line that the site cannot draw: ${line}`);
  }
  if (open.length || people.size !== 4) throw new Error("Mermaid: a sequence of another shape. Extend markdown/diagram.ts.");

  const width = 690;
  const gap = 180;
  const ids = [...people.keys()];
  const column = (id: string) => 74 + ids.indexOf(id) * gap;
  const back: Element[] = [];
  const front: Element[] = [];
  let y = 78;
  const draw = (items: Item[], depth: number) => {
    for (const item of items) {
      if ("branches" in item) {
        const inset = 2 + depth * 9;
        const start = y;
        const frame = box(inset, start, width - 2 * inset, 0, "branch-frame", 14);
        back.push(frame);
        item.branches.forEach(({ label, items: inner }, i) => {
          if (i) back.push(path(`M${inset} ${y}H${width - inset}`, "divide"));
          const chip = wide(label, 13) + 20;
          front.push(
            box(inset + 9, y + 9, chip, 24, i ? "chip else" : "chip", 7),
            write([label], inset + 9 + chip / 2, y + 25.5, i ? "chip-text else" : "chip-text"),
          );
          y += 40;
          draw(inner, depth + 1);
          y += 10;
        });
        frame.properties.height = n(y - start);
        y += 12;
        continue;
      }
      const a = column(item.from);
      const b = column(item.to);
      if (a === b) {
        const text = wrap(item.text, gap - 30);
        front.push(
          path(`M${a} ${y + 8}h14q8 0 8 8v6q0 8 -8 8h-11`, "line"),
          head(a + 1, y + 30, "left"),
          write(text, a + 32, y + 19 - (text.length - 1) * 8 + 4, "label", "start"),
        );
        y += 44;
        continue;
      }
      const text = wrap(item.text, Math.abs(b - a) - 18);
      const at = y + text.length * 16 + 6;
      front.push(
        write(text, (a + b) / 2, y + 13, "label"),
        path(`M${a} ${at}H${b > a ? b - 3 : b + 3}`, item.reply ? "line reply" : "line"),
        head(b > a ? b - 1 : b + 1, at, b > a ? "right" : "left"),
      );
      y = at + 14;
    }
  };
  draw(root, 0);
  const end = y;
  const columns = ids.map((id) => path(`M${column(id)} 54V${end}`, "life"));
  const cards = ids.map((id) => {
    const [title, detail] = people.get(id)!.split(/ (?=\()/);
    return el(
      "g",
      css(id === "Pitu" ? "box core-node" : "box"),
      box(column(id) - 66, 1, 132, 52, "card"),
      write([title], column(id), detail ? 24 : 32, "title"),
      ...(detail ? [write([detail], column(id), 42, "detail")] : []),
    );
  });

  const rows = (items: Item[]): Element[] =>
    items.flatMap((item) =>
      "branches" in item
        ? item.branches.map(({ label, items: inner }, i) =>
            el("li", css(i ? "branch else" : "branch"), el("strong", {}, label), el("ol", {}, ...rows(inner))),
          )
        : [step(people.get(item.from)!, people.get(item.to)!, item.text)],
    );
  return [svg(width, end + 2, "wide", ...back, ...columns, ...front, ...cards), el("ol", css("steps-list"), ...rows(root))];
}

/** A Mermaid block as a figure. Throws for a form that it does not know. */
export function diagram(source: string): { kind: string; children: Element[] } {
  const [kind, ...lines] = source
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (kind === "flowchart LR") return { kind: "flowchart", children: flowchart(lines) };
  if (kind === "sequenceDiagram") return { kind: "sequence", children: sequence(lines) };
  throw new Error(`Mermaid: the site cannot draw "${kind}"`);
}
