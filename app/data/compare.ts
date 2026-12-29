// What the Benchmarks page says about the common run. The figures are in common-run.json, which
// `npm run benchmarks` makes from Pitu's document. Nothing here repeats one of them.

import run from "./common-run.json";

export { run };

/** The middle, and the lowest and the highest round if there are several. Digits as published. */
export type Figure = string[];

export const servers = run.servers as Server[];
export type Server = "Pitu" | "nginx" | "Apache" | "Caddy";

export const value = (figure: string) => Number(figure.replaceAll(",", ""));
export const of = (figures: Figure[], server: Server) => figures[servers.indexOf(server)][0];

/** The lowest or highest figure of a row, or undefined when the best two are the same. */
export function best(figures: Figure[], better: "higher" | "lower"): Server | undefined {
  const order = servers
    .map((server) => ({ server, n: value(of(figures, server)) }))
    .sort((a, b) => (better === "higher" ? b.n - a.n : a.n - b.n));
  return order[0].n === order[1].n ? undefined : order[0].server;
}

export interface Group {
  label?: string;
  figures: Figure[];
}

export type SpeedCase = (typeof run.speed)[number] & { few: boolean; title: string; cell: string };

export const speed: SpeedCase[] = run.speed.map((row) => {
  const few = value(row.connections) < 100;
  const streams = row.streams === "1" ? "" : ` with ${row.streams} requests each`;
  return {
    ...row,
    few,
    title: `${row.protocol}, answers of ${row.answer}, ${row.connections} connections${streams}`,
    // The name of the case for the scripts in bench/https.
    cell: [row.protocol === "HTTP/2" ? "h2" : "h1", parseInt(row.answer), value(row.connections), row.streams].join(
      ":",
    ),
  };
});

export function speedCase(protocol: string, answer: string, few: boolean) {
  const found = speed.find((c) => c.protocol === protocol && c.answer === answer && c.few === few);
  if (!found) throw new Error(`No case for ${protocol}, ${answer}`);
  return found;
}

/** Below this distance in percent, two servers count as level: rounds of the same server differ by as much. */
export const level = 10;

// The first sentences of the page say this in words. A new run that changes it stops the build.
const leads = speed.filter((c) => Number(c.pituOfNginx[0]) >= 100 + level).length;
const behind = speed.filter((c) => Number(c.pituOfNginx[0]) <= 100 - level).map((c) => c.cell);
const slower = speed.every((c) =>
  (["Apache", "Caddy"] as const).every((s) =>
    (["Pitu", "nginx"] as const).every((t) => value(of(c.requests, s)) < value(of(c.requests, t))),
  ),
);
if (leads !== 6 || speed.length !== 8 || behind.join() !== "h2:1:1000:1" || !slower)
  throw new Error("The introduction of the Benchmarks page does not fit the figures any more.");

export function speedVerdict({ pituOfNginx }: SpeedCase) {
  const middle = Number(pituOfNginx[0]);
  const apart = Math.abs(middle - 100);
  const lead =
    middle >= 100 + level
      ? "Pitu answers more."
      : middle <= 100 - level
        ? "nginx answers more."
        : "Pitu and nginx are level.";
  return {
    lead,
    text:
      apart < level
        ? `The difference is ${apart}%, which is too small to count.`
        : middle > 100
          ? `Compared round by round, ${apart}% more requests than nginx.`
          : `Compared round by round, Pitu answers ${apart}% fewer requests.`,
  };
}

const states = [
  {
    id: "none",
    state: "none",
    choice: "No connection",
    short: ["No connection", "one site"],
    first: "1 site, no connection",
  },
  {
    id: "quiet-1",
    state: "quiet",
    choice: "HTTP/1.1",
    short: ["HTTP/1.1", "quiet"],
    first: "1,000 quiet HTTP/1.1 connections",
  },
  {
    id: "quiet-2",
    state: "quiet",
    choice: "HTTP/2",
    short: ["HTTP/2", "quiet"],
    first: "1,000 quiet HTTP/2 connections",
  },
  {
    id: "busy-1",
    state: "busy",
    choice: "HTTP/2, 1 KB",
    short: ["HTTP/2, 1 KB", "busy"],
    first: "HTTP/2, 1 KB, 1,000 × 1, full load",
    later: true,
  },
  {
    id: "busy-100",
    state: "busy",
    choice: "HTTP/2, 100 KB",
    short: ["HTTP/2, 100 KB", "busy"],
    first: "HTTP/2, 100 KB, 1,000 × 1, full load",
    later: true,
  },
  {
    id: "busy-h1",
    state: "busy",
    choice: "HTTP/1.1, 100 KB",
    short: ["HTTP/1.1, 100 KB", "busy"],
    first: "HTTP/1.1, 100 KB, 1,000, full load",
  },
];
const titles: Record<string, string> = {
  none: "One site, no connection",
  "quiet-1": "1,000 quiet HTTP/1.1 connections",
  "quiet-2": "1,000 quiet HTTP/2 connections",
  "busy-1": "1,000 busy HTTP/2 connections, answers of 1 KB",
  "busy-100": "1,000 busy HTTP/2 connections, answers of 100 KB",
  "busy-h1": "1,000 busy HTTP/1.1 connections, answers of 100 KB",
};

export interface MemoryCase {
  id: string;
  state: string;
  choice: string;
  short: string[];
  title: string;
  now: Figure[];
  later?: Figure[];
}
export const memory: MemoryCase[] = states.map(({ id, state, choice, short, first, later }) => {
  const at = run.memory.findIndex((row) => row.measure === first);
  if (at < 0) throw new Error(`No figures for: ${first}`);
  const next = run.memory[at + 1];
  if (later && next?.measure !== "One minute later") throw new Error(`No figures one minute after: ${first}`);
  return {
    id,
    state,
    choice,
    short,
    title: titles[id],
    now: run.memory[at].figures,
    later: later ? next.figures : undefined,
  };
});

export function memoryCase(id: string) {
  return memory.find((m) => m.id === id)!;
}

export function memoryVerdict({ now, later }: MemoryCase) {
  const ratio = (figures: Figure[]) => value(of(figures, "Pitu")) / value(of(figures, "nginx"));
  const words = (r: number) =>
    r >= 1.95
      ? `${r.toFixed(1)} times as much as nginx`
      : r >= 1
        ? `${Math.round(r * 100 - 100)}% more than nginx`
        : `${Math.round(100 - r * 100)}% less than nginx`;
  const least = (figures: Figure[]) => best(figures, "lower");
  return {
    lead: later
      ? `${least(now)} uses the least under load, ${least(later)} one minute later.`
      : `${least(now)} uses the least.`,
    text: `Pitu uses ${words(ratio(now))}${later ? ` under load, and ${words(ratio(later))} one minute later` : ""}.`,
  };
}

/** Pitu against nginx, for the columns on the front page. The case where nginx is furthest ahead comes first. */
export const against = speed
  .map((c) => {
    const percent = Number(c.pituOfNginx[0]);
    return { cell: c.cell, percent, ahead: ahead(percent, "higher") };
  })
  .sort((a, b) => a.percent - b.percent);

/** Who does better when Pitu reaches this many percent of nginx, or undefined when they are level. */
export function ahead(percent: number, better: "higher" | "lower") {
  if (Math.abs(percent - 100) < level) return undefined;
  return percent > 100 === (better === "higher") ? ("Pitu" as const) : ("nginx" as const);
}

/** One everyday situation: what happens in it, and what the figures of Pitu and nginx mean in words. */
export interface Situation {
  title: string;
  detail: string;
  figures: Figure[];
  ahead?: "Pitu" | "nginx";
  /** What the server that is ahead does better. */
  lead: string;
  /** How far apart they are, with nginx as the measure. */
  words: string;
}

const speedSituation = (title: string, answer: string, few: boolean): Situation => {
  const found = speedCase("HTTP/2", answer, few);
  const percent = Number(found.pituOfNginx[0]);
  const winner = ahead(percent, "higher");
  return {
    title,
    detail: `${answer}, ${found.connections} connections`,
    figures: found.requests,
    ahead: winner,
    lead: "answers more",
    words: !winner
      ? "About the same"
      : percent > 100
        ? `${percent - 100}% more requests than nginx`
        : `Pitu answers ${100 - percent}% fewer requests`,
  };
};
export const ofNginx = (figures: Figure[]) => (value(of(figures, "Pitu")) / value(of(figures, "nginx"))) * 100;
const memorySituation = (title: string, detail: string, figures: Figure[]): Situation => {
  const percent = ofNginx(figures);
  const winner = ahead(percent, "lower");
  const apart = Math.round(Math.abs(percent - 100));
  return {
    title,
    detail,
    figures,
    ahead: winner,
    lead: "uses less memory",
    words: !winner
      ? "About the same"
      : percent >= 195
        ? `Pitu uses ${(percent / 100).toFixed(1)} times as much`
        : percent > 100
          ? `Pitu uses ${apart}% more`
          : `${apart}% less than nginx`,
  };
};

const largest = memoryCase("busy-100");
export const situations = {
  speed: [
    speedSituation("Small answers, few connections", "1 KB", true),
    speedSituation("Small answers, many connections", "1 KB", false),
    speedSituation("Large answers, few connections", "100 KB", true),
    speedSituation("Large answers, many connections", "100 KB", false),
  ],
  memory: [
    memorySituation("At rest", "one site, no connections", memoryCase("none").now),
    memorySituation("Open connections, no requests", "1,000 connections", memoryCase("quiet-2").now),
    memorySituation("Sending large answers", "100 KB each, 1,000 connections", largest.now),
    memorySituation("One minute after the load", "all 1,000 connections are closed", largest.later!),
  ],
};

const more = against.filter((c) => c.ahead === "Pitu").map((c) => c.percent - 100);
const fewer = against.filter((c) => c.ahead === "nginx").map((c) => 100 - c.percent);
const underLoad = memory.filter((m) => m.state === "busy").map((m) => ofNginx(m.now));
const afterwards = memory.flatMap((m) => (m.later ? [100 - ofNginx(m.later)] : []));
if (Math.min(...underLoad) <= 100 || Math.min(...afterwards) <= 0)
  throw new Error("The summary of the memory does not fit the figures any more.");
/** The figures of the summary, worked out from the run. */
const few = speedCase("HTTP/2", "1 KB", true);
export const summary = {
  few: { connections: few.connections, streams: few.streams },
  cases: speed.length,
  ahead: more.length,
  more: [Math.min(...more), Math.max(...more)],
  fewer: fewer[0], // one case, checked above
  underLoad: Math.max(...underLoad) / 100,
  afterwards: Math.round(Math.min(...afterwards)),
};

export function reload(measure: string) {
  const row = run.reload.find((r) => r.measure === measure);
  if (!row) throw new Error(`No figures for: ${measure}`);
  return row.figures;
}
