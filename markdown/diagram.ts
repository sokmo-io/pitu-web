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
  /** Written in braces: a question with more than one way on. */
  question?: boolean;
}
interface Edge {
  from: string;
  to: string;
  label?: string;
  planned: boolean;
}

/** The wide and the tall picture have the same words, so a list says them once for everybody who cannot see them. */
function connections(nodes: Map<string, Node>, edges: Edge[]): Element {
  const seen = new Set<string>();
  const name = (id: string) => {
    const { title, detail } = nodes.get(id)!;
    if (!detail || seen.has(id)) return title;
    seen.add(id);
    return `${title} (${detail})`;
  };
  return el("ul", css("steps-list"), ...edges.map((e) => step(name(e.from), name(e.to), e.label ?? "goes on")));
}

const longest = (id: string, edges: Edge[]): string[] => {
  const tails = edges.filter((e) => e.from === id).map((e) => longest(e.to, edges));
  return [id, ...tails.reduce((a, b) => (b.length > a.length ? b : a), [])];
};
const longestOf = (ids: string[], edges: Edge[]) =>
  ids.map((id) => longest(id, edges)).reduce((a, b) => (b.length > a.length ? b : a));

/** One chain of nodes, one way back to an earlier one, and at most one node beside it. */
function loop(nodes: Map<string, Node>, edges: Edge[], back: Edge): Element[] {
  const chain = longestOf(
    [...nodes.keys()],
    edges.filter((e) => e !== back),
  );
  const beside = [...nodes.keys()].filter((id) => !chain.includes(id));
  const side = edges.find((e) => beside.includes(e.to));
  if (beside.length > 1 || beside.length !== (side ? 1 : 0) || edges.length !== chain.length + beside.length)
    throw new Error("Mermaid: a loop of another shape. Extend markdown/diagram.ts.");
  const place = (id: string) => chain.indexOf(id);
  const card = (id: string, x: number, y: number, width: number, height: number) => {
    const { title, detail, question } = nodes.get(id)!;
    const middle = y + height / 2;
    return el(
      "g",
      css("box"),
      box(x, y, width, height, "card", question ? height / 2 : 11),
      write([title], x + width / 2, detail ? middle - 4 : middle + 5, "title"),
      ...(detail ? [write([detail], x + width / 2, middle + 14, "detail")] : []),
    );
  };
  const h = 58;

  // Wide: from left to right, with the way back above.
  const top = 46;
  const low = top + h + 46;
  const sizes = new Map(
    [...nodes.values()].map((o) => [
      o.id,
      Math.max(wide(o.title, 13.5), wide(o.detail ?? "", 12.5), 48) + (o.question ? 44 : 26),
    ]),
  );
  const xs: number[] = [];
  let x = 1;
  const label = (i: number) => edges.find((e) => e.from === chain[i] && e.to === chain[i + 1])?.label;
  chain.forEach((id, i) => {
    xs.push(x);
    x += sizes.get(id)! + (label(i) ? 56 : 34);
  });
  const width = xs.at(-1)! + sizes.get(chain.at(-1)!)! + 1;
  const middle = (id: string) => xs[place(id)] + sizes.get(id)! / 2;
  const [a, b] = [middle(back.from), middle(back.to)];
  const row: Element[] = [
    path(`M${n(a)} ${top}V26Q${n(a)} 14 ${n(a - 12)} 14H${n(b + 12)}Q${n(b)} 14 ${n(b)} 26V${top - 3}`, "line"),
    head(b, top - 1, "down"),
    write([back.label ?? ""], a + 9, 32, "label", "start"),
  ];
  for (let i = 0; i + 1 < chain.length; i++) {
    const from = xs[i] + sizes.get(chain[i])!;
    row.push(path(`M${n(from)} ${top + h / 2}H${n(xs[i + 1] - 3)}`, "line"), head(xs[i + 1] - 1, top + h / 2, "right"));
    if (label(i)) row.push(write([label(i)!], (from + xs[i + 1]) / 2 - 2, top + h / 2 - 9, "label"));
  }
  if (side) {
    const at = middle(side.from);
    row.push(
      path(`M${n(at)} ${top + h}V${low - 3}`, "line"),
      head(at, low - 1, "down"),
      write([side.label ?? ""], at + 9, top + h + 27, "label", "start"),
      card(side.to, at - sizes.get(side.to)! / 2, low, sizes.get(side.to)!, h),
    );
  }
  row.push(...chain.map((id, i) => card(id, xs[i], top, sizes.get(id)!, h)));

  // Narrow: from top to bottom, with the way back at the left.
  const nw = 142;
  const nx = 30;
  const gap = 34;
  const ys = chain.map((_, i) => 1 + i * (h + gap));
  const mid = nx + nw / 2;
  const [c, d] = [ys[place(back.from)] + h / 2, ys[place(back.to)] + h / 2];
  const tall: Element[] = [
    path(`M${nx} ${c}H20Q8 ${c} 8 ${c - 12}V${d + 12}Q8 ${d} 20 ${d}H${nx - 3}`, "line"),
    head(nx - 1, d, "right"),
    write([back.label ?? ""], 14, c - 34, "label", "start"),
  ];
  for (let i = 0; i + 1 < chain.length; i++) {
    tall.push(path(`M${mid} ${ys[i] + h}V${ys[i + 1] - 3}`, "line"), head(mid, ys[i + 1] - 1, "down"));
    if (label(i)) tall.push(write([label(i)!], mid + 9, ys[i] + h + 20, "label", "start"));
  }
  if (side) {
    const at = ys[place(side.from)] + h / 2;
    tall.push(
      path(`M${nx + nw} ${at}H209`, "line"),
      head(211, at, "right"),
      write([side.label ?? ""], nx + nw + 18, at - 9, "label"),
      card(side.to, 212, at - h / 2, 73, h),
    );
  }
  tall.push(...chain.map((id, i) => card(id, nx, ys[i], nw, h)));
  return [
    svg(width, (side ? low : top) + h + 1, "wide", ...row),
    svg(286, ys.at(-1)! + h + 1, "tall", ...tall),
    connections(nodes, edges),
  ];
}

/** Nodes in columns, each after the ones that lead to it: a plain chain, or one that ends in several. No groups. */
function columns(nodes: Map<string, Node>, edges: Edge[]): Element[] {
  const order = [...nodes.keys()];
  const depth = (id: string): number => Math.max(-1, ...edges.filter((e) => e.to === id).map((e) => depth(e.from))) + 1;
  // A second start stands right before its target, not at the far end.
  const rank = (id: string): number => {
    const next = edges.filter((e) => e.from === id);
    return next.length && !edges.some((e) => e.to === id) ? Math.min(...next.map((e) => depth(e.to))) - 1 : depth(id);
  };
  const joins = (e: Edge) => edges.some((other) => other !== e && other.to === e.to);
  const ranks: string[][] = [];
  for (const id of order) (ranks[rank(id)] ??= []).push(id);
  if (ranks.some((ids) => ids.length > 2) || edges.some((e) => rank(e.to) !== rank(e.from) + 1))
    throw new Error("Mermaid: a flowchart of another shape. Extend markdown/diagram.ts.");
  const h = 58;
  const card = (id: string, x: number, y: number, width: number) => {
    const { title, detail } = nodes.get(id)!;
    return el(
      "g",
      css("box"),
      box(x, y, width, h, "card"),
      write([title], x + width / 2, y + (detail ? 25 : 34), "title"),
      ...(detail ? [write([detail], x + width / 2, y + 43, "detail")] : []),
    );
  };
  const line = (e: Edge) => (e.planned ? "line planned" : "line");

  // Wide: from left to right, the nodes of a column one above the other.
  const most = Math.max(...ranks.map((ids) => ids.length));
  const height = most * h + (most - 1) * 34 + 2;
  const at = new Map<string, { x: number; y: number; width: number }>();
  let x = 1;
  ranks.forEach((ids, i) => {
    const size = (id: string) => Math.max(wide(nodes.get(id)!.title, 13.5), wide(nodes.get(id)!.detail ?? "", 12.5), 60) + 28;
    const width = Math.max(...ids.map(size));
    const tall = ids.length * h + (ids.length - 1) * 34;
    ids.forEach((id, j) => at.set(id, { x, y: (height - tall) / 2 + j * (h + 34), width }));
    const labels = edges.filter((e) => ids.includes(e.from)).map((e) => wide(e.label ?? "", 13));
    x += width + (i + 1 < ranks.length ? Math.max(48, ...labels.map((w) => w + 52)) : 1);
  });
  const row = edges.flatMap((e) => {
    const [a, b] = [at.get(e.from)!, at.get(e.to)!];
    const [ax, ay, bx, by] = [a.x + a.width, a.y + h / 2, b.x, b.y + h / 2];
    // Arrows that join turn at their end, so that each label has a line of its own.
    const turn = joins(e) ? bx - 26 : ax + 18;
    const d =
      ay === by
        ? `M${n(ax)} ${n(ay)}H${n(bx - 3)}`
        : `M${n(ax)} ${n(ay)}H${n(turn - 8)}Q${n(turn)} ${n(ay)} ${n(turn)} ${n(ay + (by > ay ? 8 : -8))}V${n(by + (by > ay ? -10 : 10))}Q${n(turn)} ${n(by)} ${n(turn + 10)} ${n(by)}H${n(bx - 3)}`;
    const middle = joins(e) ? (ax + turn) / 2 : ay === by ? (ax + bx) / 2 - 2 : (turn + bx) / 2 + 2;
    return [path(d, line(e)), head(bx - 1, by, "right"), write([e.label ?? ""], middle, (joins(e) ? ay : by) - 9, "label")];
  });
  row.push(...order.map((id) => card(id, at.get(id)!.x, at.get(id)!.y, at.get(id)!.width)));

  // Narrow: from top to bottom, two nodes of a row beside each other.
  const gap = 56;
  const half = 136;
  const place = (id: string) => {
    const ids = ranks[rank(id)];
    return { x: ids.length === 1 ? 143 : ids.indexOf(id) * (half + 12) + half / 2 + 1, y: 1 + rank(id) * (h + gap) };
  };
  const down = edges.flatMap((e) => {
    const [a, b] = [place(e.from), place(e.to)];
    const [top, end, turn] = [a.y + h, b.y, joins(e) ? b.y - 16 : a.y + h + 14];
    const way = b.x > a.x ? 1 : -1;
    const d =
      a.x === b.x
        ? `M${a.x} ${top}V${end - 3}`
        : `M${a.x} ${top}V${turn - 8}Q${a.x} ${turn} ${a.x + 8 * way} ${turn}H${b.x - 10 * way}Q${b.x} ${turn} ${b.x} ${turn + 10}V${end - 3}`;
    // Two arrows beside each other leave no room for a label next to one, so it stands on its line.
    const half = wide(e.label ?? "", 13) / 2 + 2;
    const text = joins(e)
      ? // Each label on its own line, the left one higher, and none beyond the edge.
        write([e.label ?? ""], Math.min(Math.max(a.x, half), 286 - half), top + (a.x < b.x ? 15 : 33), "label on-line")
      : a.x === b.x && b.x + 9 + 2 * half < 286
        ? write([e.label ?? ""], b.x + 9, top + 32, "label", "start")
        : write([e.label ?? ""], b.x, top + 37, "label on-line");
    return [path(d, line(e)), head(b.x, end - 1, "down"), text];
  });
  const cards = order.map((id) => {
    const width = ranks[rank(id)].length === 1 ? 190 : half;
    return card(id, place(id).x - width / 2, place(id).y, width);
  });
  return [
    svg(x, height, "wide", ...row),
    svg(286, ranks.length * h + (ranks.length - 1) * gap + 2, "tall", ...down, ...cards),
    connections(nodes, edges),
  ];
}

/** `flowchart LR`: a chain through one group with a source and an end beside it, a loop, or plain columns. */
function flowchart(lines: string[]): Element[] {
  const nodes = new Map<string, Node>();
  const edges: Edge[] = [];
  let group: { id: string; title: string } | undefined;
  let drawn: { id: string; title: string } | undefined;
  const node = (source: string) => {
    const match = source.match(/^(\w+)(?:\["?(.+?)"?\]|\{"?(.+?)"?\})?$/);
    if (!match) throw new Error(`Mermaid: a node that the site cannot draw: ${source}`);
    const [, id, plain, question] = match;
    const label = plain ?? question;
    const known = nodes.get(id) ?? { id, title: id };
    if (label) [known.title, known.detail] = label.split(/<br\s*\/?>/);
    if (question) known.question = true;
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
  const order = [...nodes.keys()];
  // A way back goes to a node that leads here. A second start may stand below its target and is none.
  const leads = (from: string, to: string, seen = new Set<string>()): boolean =>
    from === to ||
    edges.some((e) => e.from === from && !seen.has(e.to) && leads(e.to, to, seen.add(e.to)));
  const back = edges.find((e) => !drawn && order.indexOf(e.to) < order.indexOf(e.from) && leads(e.to, e.from));
  if (back) return loop(nodes, edges, back);
  if (!drawn) return columns(nodes, edges);
  const chain = longestOf(order, edges);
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

  return [
    svg(width, low + h + 1, "wide", ...wideChildren),
    svg(286, bottom, "tall", ...tall),
    connections(nodes, edges),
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
  if (open.length || people.size < 2 || people.size > 4) throw new Error("Mermaid: a sequence of another shape. Extend markdown/diagram.ts.");

  const gap = 180;
  const ids = [...people.keys()];
  const width = 150 + (ids.length - 1) * gap;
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
