// Every figure on the speed page comes from this file.
//
// When a newer run is published, replace `run` and `variants`, and set `result` on the targets it answers.
// The page marks the best figure of each row, whoever has it.
// Copy figures as published. Do not round them.

import { repo } from "~/seo";

export interface Figure {
  median: number;
  low?: number;
  high?: number;
}
export interface Row {
  measure: string;
  scenario: string;
  unit: string;
  better: "higher" | "lower";
  /** One figure for each server, in the order of `servers`. Null means not measured. */
  figures: (Figure | null)[];
  note?: string;
}
export interface Target {
  metric: string;
  target: string;
  result: string | null;
  met?: boolean;
}

const f = (median: number, low?: number, high?: number): Figure => ({ median, low, high });
const research = "/docs/research/engine-prototypes";

/** From docs/benchmarks.md, "Targets", and the prototype's results in docs/research/engine-prototypes.md. */
export const targets: Target[] = [
  { metric: "Proxy throughput against nginx", target: "At least 90%", result: "83% over HTTP/1.1, 78% over HTTP/2", met: false },
  { metric: "Proxy throughput against Caddy", target: "At least 130%", result: "252% and 354%", met: true },
  { metric: "Added p99 latency", target: "No more than nginx + 0.3 ms", result: "+ 0.07 ms and + 0.16 ms", met: true },
  { metric: "New TLS connections against nginx", target: "At least 90%", result: "167%, without the P-384 curve", met: true },
  {
    metric: "Memory, 20 sites and 1,000 connections",
    target: "50 MB or less, and lower than Caddy",
    result: "27 to 39 MiB quiet, 414 MiB busy over HTTP/2",
    met: false,
  },
  { metric: "Failed requests during a release switch", target: "0", result: "0 of 180,000", met: true },
  { metric: "Configuration reload", target: "100 ms or less, with no dropped connections", result: null },
  { metric: "Cold start", target: "50 ms or less", result: "4.8 ms", met: true },
];

/** From docs/research/engine-prototypes.md, "Linux results". */
export const run = {
  id: "linux",
  date: "2026-12-22",
  machine:
    "2 vCPU, 4 GB, Ubuntu 26.04. The load came from a second machine with 8 vCPU in the same private network.",
  method:
    "Speed, p99 and CPU are medians of three runs of 60 seconds. A cold start is the median of 20 starts. The client for cold starts and memory ran on the server itself. The application returns 1 KB of JSON and runs beside the server, as on a small Sokmo server. All servers use TLS. Access logs are off.",
  versions: "hyper 1.13.1, rustls 0.23.49, tokio 1.55.0, nginx 1.30.9, Caddy 2.11.9",
  repeat: repo + "/blob/main/bench/README.md#two-machines",
  raw: repo + "/tree/main/bench/results/2026-12-22-linux",
  explained: research + "#linux-results",
  servers: ["Pitu prototype", "nginx", "Caddy"],
};

export const rows: Row[] = [
  {
    measure: "Requests per second, HTTP/1.1",
    scenario: "S1",
    unit: "",
    better: "higher",
    figures: [f(19389, 19235, 19451), f(23488, 23396, 23642), f(7696, 7684, 7730)],
  },
  {
    measure: "Requests per second, HTTP/2",
    scenario: "S1",
    unit: "",
    better: "higher",
    figures: [f(21015, 20822, 21327), f(26788, 25849, 26797), f(5936, 5924, 6000)],
  },
  {
    measure: "New TLS connections per second",
    scenario: "S2",
    unit: "",
    better: "higher",
    figures: [f(3111, 3094, 3130), f(1865, 1858, 1868), f(1729, 1698, 1731)],
  },
  {
    measure: "p99 latency at 5,000 req/s, HTTP/1.1",
    scenario: "S1",
    unit: "µs",
    better: "lower",
    figures: [f(997, 957, 1007), f(925, 916, 981), f(47301, 29475, 117986)],
  },
  {
    measure: "p99 latency at 5,000 req/s, HTTP/2",
    scenario: "S1",
    unit: "µs",
    better: "lower",
    figures: [f(1249, 1208, 1266), f(1089, 1018, 1152), f(177230, 110186, 270736)],
  },
  {
    measure: "Failed requests of 180,000, 24 switches",
    scenario: "S5",
    unit: "",
    better: "lower",
    figures: [f(0), f(16), f(30)],
    note: "nginx and Caddy have no release switch, so they reload their configuration.",
  },
  {
    measure: "Memory, idle, 20 sites",
    scenario: "S4",
    unit: "MiB",
    better: "lower",
    figures: [f(7.0, 6.9, 7.1), f(51.8, 51.7, 51.9), f(47.6, 46.8, 48.9)],
    note: "nginx uses 25 MiB when memory that its processes share counts once.",
  },
  {
    measure: "Memory, 1,000 busy HTTP/2 connections",
    scenario: "S3",
    unit: "MiB",
    better: "lower",
    figures: [f(414, 403, 417), f(88, 88, 89), f(197, 190, 199)],
    note: "The prototype keeps whole read buffers for each connection. The cause is known, and Pitu must not repeat it.",
  },
  {
    measure: "Cold start",
    scenario: "S7",
    unit: "ms",
    better: "lower",
    figures: [f(4.8, 4.5, 5.0), f(33.7, 32.7, 36.6), f(72.9, 68.7, 97.8)],
  },
];

export interface Chart {
  title: string;
  /** Rows of one unit, drawn on one scale. */
  rows: { label?: string; row: Row }[];
}
const row = (measure: string) => {
  const found = rows.find((r) => r.measure === measure);
  if (!found) throw new Error("No figures for: " + measure);
  return found;
};
const chart = (title: string, ...parts: [measure: string, label?: string][]): Chart => ({
  title,
  rows: parts.map(([measure, label]) => ({ label, row: row(measure) })),
});

/** The charts above the table. */
export const requests = chart(
  "Requests per second",
  ["Requests per second, HTTP/1.1", "HTTP/1.1"],
  ["Requests per second, HTTP/2", "HTTP/2"],
);
export const memory = chart(
  "Memory",
  ["Memory, idle, 20 sites", "Idle, 20 sites"],
  ["Memory, 1,000 busy HTTP/2 connections", "1,000 busy HTTP/2 connections"],
);
export const latency = chart(
  "p99 latency at 5,000 requests per second",
  ["p99 latency at 5,000 req/s, HTTP/1.1", "HTTP/1.1"],
  ["p99 latency at 5,000 req/s, HTTP/2", "HTTP/2"],
);
export const connections = chart("New TLS connections per second", ["New TLS connections per second"]);
export const start = chart("Cold start", ["Cold start"]);
export const failures = row("Failed requests of 180,000, 24 switches");

/** From "Faster variants of hyper": the variant percore+lean+lto beside nginx in the same session. */
export const variants = {
  servers: ["Tuned prototype", "nginx"],
  raw: repo + "/tree/main/bench/results/2026-12-22-linux-variants",
  explained: research + "#faster-variants-of-hyper",
  rows: [
    {
      measure: "Requests per second, HTTP/1.1",
      scenario: "S1",
      unit: "",
      better: "higher",
      figures: [f(25572, 25513, 26183), f(23526, 22675, 23626)],
    },
    {
      measure: "Requests per second, HTTP/2",
      scenario: "S1",
      unit: "",
      better: "higher",
      figures: [f(26483, 25162, 26622), f(26513, 26217, 26824)],
    },
  ] satisfies Row[],
};

export const tuned: Chart = {
  title: "Requests per second",
  rows: variants.rows.map((row) => ({ label: row.measure.split(", ")[1], row })),
};

/** What nginx does better, each with its source. */
export const nginxAhead: { title: string; text: string; source: [label: string, href: string] }[] = [
  {
    title: "It proxies faster",
    text: "nginx answered 21% more requests over HTTP/1.1 and 27% more over HTTP/2 than the plain prototype.",
    source: ["Linux results", research + "#linux-results"],
  },
  {
    title: "It needs less memory when busy",
    text: "With 1,000 busy HTTP/2 connections nginx used 88 MiB, and the prototype 414 MiB.",
    source: ["Why memory grows", research + "#memory-grows-with-busy-http2-connections"],
  },
  {
    title: "It speaks more protocols today",
    text: "Pitu serves HTTP/1.1 and HTTP/2. nginx also has HTTP/3, which it still calls experimental.",
    source: ["Existing servers", "/docs/research/existing-servers#nginx-and-nginx-plus"],
  },
  {
    title: "It is proven with PHP",
    text: "nginx is known for static files and PHP-FPM on small servers. PHP-FPM behind Pitu is a first step, and neither PHP nor files are measured.",
    source: ["Existing servers", "/docs/research/existing-servers#nginx-and-nginx-plus"],
  },
];

/** The figure as published, with the same number of decimals across a row. */
export function format(value: number, row: Row) {
  const all = row.figures.flatMap((f) => (f ? [f.median, f.low ?? 0, f.high ?? 0] : []));
  const digits = all.some((n) => !Number.isInteger(n)) ? 1 : 0;
  return value.toLocaleString("en-GB", { minimumFractionDigits: digits, maximumFractionDigits: 3 });
}

/** The index of the best server in a row, or -1 when only one was measured. */
export function best(row: Row) {
  const values = row.figures.map((f) => f?.median);
  const measured = values.filter((v) => v !== undefined);
  if (measured.length < 2) return -1;
  return values.indexOf(row.better === "higher" ? Math.max(...measured) : Math.min(...measured));
}
