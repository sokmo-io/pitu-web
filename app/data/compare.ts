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
const ahead = speed.filter((c) => Number(c.pituOfNginx[0]) >= 100 + level).length;
const behind = speed.filter((c) => Number(c.pituOfNginx[0]) <= 100 - level).map((c) => c.cell);
const slower = speed.every((c) =>
  (["Apache", "Caddy"] as const).every((s) =>
    (["Pitu", "nginx"] as const).every((t) => value(of(c.requests, s)) < value(of(c.requests, t))),
  ),
);
if (ahead !== 6 || speed.length !== 8 || behind.join() !== "h2:1:1000:1" || !slower)
  throw new Error("The introduction of the Benchmarks page does not fit the figures any more.");

export function speedVerdict({ pituOfNginx }: SpeedCase) {
  const middle = Number(pituOfNginx[0]);
  const apart = Math.abs(middle - 100);
  const lead =
    middle >= 100 + level
      ? "Pitu is ahead of nginx."
      : middle <= 100 - level
        ? "nginx is ahead of Pitu."
        : "Pitu and nginx are level.";
  return {
    lead,
    text:
      apart < level
        ? `The difference is ${apart}%, which is too small to count.`
        : `Round by round, Pitu answers ${apart}% ${middle > 100 ? "more" : "fewer"} requests than nginx.`,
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
      ? `${least(now)} needs the least under load, ${least(later)} one minute later.`
      : `${least(now)} needs the least.`,
    text: `Pitu needs ${words(ratio(now))}${later ? ` under load, and ${words(ratio(later))} one minute later` : ""}.`,
  };
}

/** Pitu in percent of nginx, for one case, with the best cases of nginx first. Only the speed runs have a published range of this. */
export interface Overview {
  name: string;
  detail: string;
  percent: number;
  label: string;
  range?: [number, number];
  ahead?: "Pitu" | "nginx";
}

function ofNginx(figures: Figure[]) {
  const percent = (value(of(figures, "Pitu")) / value(of(figures, "nginx"))) * 100;
  // Two digits are as much as the published figures carry here.
  return { percent, label: `${percent >= 200 ? Math.round(percent / 10) * 10 : Math.round(percent)}%` };
}
const memoryOverview = (name: string, detail: string, figures: Figure[]): Overview => {
  const { percent, label } = ofNginx(figures);
  return {
    name,
    detail,
    percent,
    label,
    ahead: percent >= 100 + level ? "nginx" : percent <= 100 - level ? "Pitu" : undefined,
  };
};
export const overviews: Record<"speed" | "memory", Overview[]> = {
  speed: speed
    .map((c): Overview => {
      const [percent, low, high] = c.pituOfNginx.map(Number);
      return {
        name: `${c.protocol}, ${c.answer}`,
        detail: `${c.connections} connections`,
        percent,
        label: `${percent}%`,
        range: [low, high],
        ahead: percent >= 100 + level ? "Pitu" : percent <= 100 - level ? "nginx" : undefined,
      };
    })
    .sort((a, b) => a.percent - b.percent),
  memory: memory
    .flatMap((m) => [
      memoryOverview(m.short[0], m.short[1], m.now),
      ...(m.later ? [memoryOverview(m.short[0], "one minute later", m.later)] : []),
    ])
    .sort((a, b) => b.percent - a.percent),
};
export function reload(measure: string) {
  const row = run.reload.find((r) => r.measure === measure);
  if (!row) throw new Error(`No figures for: ${measure}`);
  return row.figures;
}
