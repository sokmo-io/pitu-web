// The second common run, for the front page and the Benchmarks page. The figures come from the raw results in Pitu's
// repository, through `npm run sync`. Nothing here repeats one of them, and who is better is decided there, not here.

import bench from "~/generated/bench.json";

export type Server = "Pitu" | "nginx" | "Apache" | "Caddy";
export const servers: Server[] = ["Pitu", "nginx", "Apache", "Caddy"];
/** The middle round, the lowest and the highest. Digits as published. */
export type Figure = string[];
export type Figures = Record<string, Figure | null>;

/** What all rounds agree on: the best of all, and the better one of Pitu and nginx. Null when they do not agree. */
interface Judged {
  best: string | null;
  ahead: string | null;
}
interface SpeedCase {
  cell: string;
  protocol: string;
  answer: string;
  connections: string;
  streams: string;
  servers: Record<string, { rounds: number; requests: Figure | null; p50: Figure | null; p99: Figure | null }>;
  /** `ofBase` is Pitu in percent of nginx, round by round. */
  requests: Judged & { ofBase: Figure };
  p99: Judged & { ofBase: Figure };
}
type MemoryCase = Judged & { case: string; later: boolean; servers: Figures };
type ReloadCase = Judged & { protocol: string; reloads: number; measure: string; servers: Figures };
export interface Run {
  speed: SpeedCase[];
  steady: SpeedCase[];
  uploads: SpeedCase[];
  memory: MemoryCase[];
  reload: ReloadCase[];
  runs: { made: number; notCounted: number };
}

export const { date, raw } = bench;
export const [first, second] = bench.machines as unknown as { facts: Record<string, string>; run: Run }[];
const { run } = first;
/** A fact of the first server, as Pitu's raw results name it. */
export function fact(name: string, { facts } = first) {
  if (!facts[name]) throw new Error(`The raw results do not name: ${name}`);
  return facts[name];
}
/** "Ubuntu 26.04.1 LTS" becomes "Ubuntu 26.04". */
export const system = (machine = first) => fact("System", machine).match(/^\w+ \d+\.\d+/)![0];
export { run };

export const value = (figure: string) => Number(figure.replaceAll(",", ""));
/** One measure of a speed case, by server. */
export const each = (c: SpeedCase, key: "requests" | "p50" | "p99"): Figures =>
  Object.fromEntries(Object.entries(c.servers).map(([name, figures]) => [name, figures[key]]));

function one<T>(list: T[], fits: (entry: T) => boolean, what: string) {
  const found = list.filter(fits);
  if (found.length !== 1) throw new Error(`${found.length} results for ${what}`);
  return found[0];
}
export const speedCase = (cell: string, { speed, steady, uploads }: Run = run) =>
  one([...speed, ...steady, ...uploads], (c) => c.cell === cell, cell);
export const memoryCase = (name: string, later = false, { memory }: Run = run) =>
  one(memory, (m) => m.case === name && m.later === later, name);
export const reloadCase = (protocol: string, measure: string, reloads = 10, { reload }: Run = run) =>
  one(reload, (r) => r.protocol === protocol && r.measure === measure && r.reloads === reloads, measure);

export const speedTitle = (c: SpeedCase) =>
  `${c.protocol}, ${c.answer}, ${c.connections} connections${c.streams === "1" ? "" : `, ${c.streams} requests each`}`;

const memoryTitles: Record<string, string> = {
  "sites:1": "One site, no connection",
  "idle:h1:1000": "1,000 quiet HTTP/1.1 connections",
  "idle:h2:1000": "1,000 quiet HTTP/2 connections",
  "full:h1:1:1000:1": "1,000 busy HTTP/1.1 connections, 1 KB",
  "full:h1:100:1000:1": "1,000 busy HTTP/1.1 connections, 100 KB",
  "full:h2:1:1000:1": "1,000 busy HTTP/2 connections, 1 KB",
  "full:h2:100:1000:1": "1,000 busy HTTP/2 connections, 100 KB",
};
export function memoryTitle(m: MemoryCase) {
  const title = memoryTitles[m.case];
  if (!title) throw new Error(`No name for the memory of ${m.case}`);
  return m.later ? "One minute after that" : title;
}

/** Pitu beside nginx in one test. Who is better holds in every round and on both servers. The rest is of the first one. */
export interface Versus {
  title: string;
  detail: string;
  figures: Figures;
  /** Null when the rounds or the two servers do not agree, or when the difference is below 1%. */
  ahead: string | null;
  /** How many times as good the better one is, from the two figures that the page shows. */
  factor: number;
  words: string;
}

/** More is better for requests, and less for time and memory. */
function versus(title: string, detail: string, figures: Figures, judged: (string | null)[], more: boolean): Versus {
  const ratio = value(figures.Pitu![0]) / value(figures.nginx![0]);
  const factor = Math.max(ratio, 1 / ratio);
  const shown = ratio > 1 === more ? "Pitu" : "nginx";
  const percent = Math.round((more ? factor - 1 : 1 - 1 / factor) * 100);
  return {
    title,
    detail,
    figures,
    ahead: percent > 0 && judged.every((who) => who === shown) ? shown : null,
    factor,
    words: !more ? `${percent}% less` : factor < 2 ? `${percent}% more` : `${factor.toFixed(1)} times as many`,
  };
}
const speed = (title: string, detail: string, cell: string, key: "requests" | "p99") => {
  const [c, again] = [speedCase(cell), speedCase(cell, second.run)];
  return versus(title, detail, each(c, key), [c[key].ahead, again[key].ahead], key === "requests");
};
export const requests = (title: string, detail: string, cell: string) => speed(title, detail, cell, "requests");
/** Against the nginx that keeps an upload in memory, the faster of its settings. */
export function uploads(title: string, detail: string, cell: string) {
  const memory = "nginx, in memory";
  const [c, again] = [speedCase(cell), speedCase(cell, second.run)];
  const { Pitu, [memory]: nginx } = each(c, "requests");
  const judged = [c, again].map(({ requests: { ahead } }) => (ahead === memory ? "nginx" : ahead));
  return versus(title, detail, { Pitu, nginx }, judged, true);
}
export const waiting = (title: string, detail: string, cell: string) => speed(title, detail, cell, "p99");
export function memory(title: string, detail: string, name: string, later = false) {
  const [c, again] = [memoryCase(name, later), memoryCase(name, later, second.run)];
  return versus(title, detail, c.servers, [c.ahead, again.ahead], false);
}
