// Makes app/data/common-run.json from "Four servers in one run" in Pitu's document: npm run benchmarks
// With --check it writes nothing and fails when the file and the document differ. Every build does that first.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { must, section, table } from "./document.mjs";

const root = "app/generated/";
const file = "app/data/common-run.json";
const commandsFile = "app/data/commands.md";
const source = "docs/research/engine-prototypes.md";
const heading = "### Four servers in one run";

const run = section(readFileSync(root + source, "utf8"), heading);
const speed = section(run, "#### Speed in the common run");
const memory = section(run, "#### Memory in the common run");
const reload = section(run, "#### Reload in the common run");
const trust = section(run, "#### Trust in the common run");
const find = (text, pattern, what) => must(text.match(pattern), what).slice(1);

const number = String.raw`\d[\d,]*(?:\.\d+)?`;
/** "**16,606** (16,306–17,769)" becomes ["16,606", "16,306", "17,769"]. The digits stay as published. */
function figure(cell) {
  const text = cell.replaceAll("**", "");
  return find(text, new RegExp(`^(${number})(?: \\((${number})–(${number})\\))?$`), `a figure in "${cell}"`).filter(Boolean);
}
/** "1.1 / **1.6** (1.4–3.6)" becomes the p50 and the p99 with its range. */
function waiting(cell) {
  const [p50, p99] = must(cell.split(" / "), "p50 and p99");
  return { p50: figure(p50), p99: figure(p99) };
}

const servers = ["Pitu", "nginx", "Apache", "Caddy"];
/** One figure for each server, found by the name of its column. */
function figures(table, row, read = figure) {
  return servers.map((server) => {
    const column = table.head.indexOf(server);
    must(column >= 0, `the column ${server}`);
    return read(row[column]);
  });
}
/** The first table after a line that starts with these words. */
function after(text, words) {
  const start = text.indexOf("\n" + words);
  must(start >= 0, `"${words}"`);
  return table(text.slice(start), words);
}

const requests = after("\n" + speed, "Requests per second at full load");
const percent = after(speed, "Percent of nginx in the same round");
const latency = after(speed, "p50 / p99 in milliseconds at full load");
const same = (a, b) => a.slice(0, 3).join() === b.slice(0, 3).join();
const cases = requests.rows.map((row, i) => {
  if (!same(row, percent.rows[i]) || !same(row, latency.rows[i])) throw new Error("The tables of the speed differ in their cases");
  const [protocol, answer, connections] = row;
  const [count, streams = "1"] = connections.split(" × ");
  const ofNginx = percent.head.indexOf("Pitu");
  return {
    protocol,
    answer,
    connections: count,
    streams,
    requests: figures(requests, row),
    pituOfNginx: figure(percent.rows[i][ofNginx]),
    waiting: figures(latency, latency.rows[i], waiting),
  };
});

const used = table(memory, "the memory");
const largest = find(
  memory,
  /1,000 HTTP\/1\.1 clients that load 100 KB take (\d+) MiB in Pitu, (\d+) in nginx, (\d+) in Apache and (\d+) in Caddy/,
  "the memory of 1,000 HTTP/1.1 clients that load 100 KB",
);
const closed = table(reload, "the reloads");

const versions = readFileSync(root + find(run, /(bench\/results\/[\w-]+)/, "the raw output")[0] + "/machines.txt", "utf8");
const [made, notCounted, onServer, steal, onLoad, loadSteal] = find(
  trust,
  /(\d+) speed runs were made and (\d+) of them do not count: in (\d+) other machines took more than ([\d.]+)% of the web server's processor, and in (\d+) more they took more than ([\d.]+)% of the load tool's/,
  "the runs that do not count, with both limits",
);
if (Number(onServer) + Number(onLoad) !== Number(notCounted)) throw new Error("The two reasons do not add up to the runs that do not count");
const [http1, http2] = find(speed, /(\w+) rounds over HTTP\/1\.1\. Over HTTP\/2 ([\w ]+),/, "the number of rounds");
const [day, month, year] = find(run, /(\d+) (\w+) (\d{4}), on the server/, "the date");

const data = {
  from: { file: source, heading: heading.slice(4) },
  date: new Date(`${day} ${month} ${year} UTC`).toISOString().slice(0, 10),
  raw: find(run, /(bench\/results\/[\w-]+)/, "the raw output")[0],
  runs: { made, notCounted, steal, loadSteal, http1, http2 },
  machine: {
    processors: find(versions, /^processors: (\d+)/m, "the processors")[0],
    memory: find(versions, /^memory: (\d+ MiB)/m, "the memory of the machine")[0],
    system: find(versions, /^system: (.+)$/m, "the system")[0],
  },
  versions: {
    nginx: find(versions, /^nginx (\S+)/m, "the version of nginx")[0],
    apache: find(versions, /^Apache httpd (\S+)/m, "the version of Apache")[0],
    caddy: find(versions, /^Caddy (\S+)/m, "the version of Caddy")[0],
    openssl: find(versions, /OpenSSL (\S+)/, "the version of OpenSSL")[0],
  },
  servers,
  speed: cases,
  memory: [
    ...used.rows.map((row) => ({ measure: row[0], figures: figures(used, row) })),
    { measure: "HTTP/1.1, 100 KB, 1,000, full load", figures: largest.map((n) => [n]) },
  ],
  reload: closed.rows.map((row) => ({ measure: row[0], figures: figures(closed, row) })),
};

// One line for each list of figures keeps a change easy to review.
const json = JSON.stringify(data, null, 2).replace(/\[\s+((?:"[^"]*",?\s*)+)\]/g, (_, list) => `[${list.trim().replace(/\s*\n\s*/g, " ")}]`) + "\n";

// The commands with the names of these cases for the scripts in bench/https, as Markdown, so the build colours them.
const names = "nginx,pitu-main,apache,caddy";
const cells = cases.map((c) =>
  [c.protocol === "HTTP/2" ? "h2" : "h1", parseInt(c.answer), c.connections.replace(",", ""), c.streams].join(":"),
);
const commands = `\`\`\`sh
# speed: 5 rounds, 3 s to warm up, 6 s to measure
python3 run.py speed.jsonl 5 3 6 ${names} \\
  ${cells.join(",")}
python3 report.py speed.jsonl nginx

# memory: run it three times. HTTP/1.1 with 100 KB and 1,000 connections is in the speed runs above
python3 memory.py memory.jsonl ${names} \\
  sites:1,idle:h1:1000,idle:h2:1000,full:h2:1:1000:1,full:h2:100:1000:1

# reloads: 3 rounds
python3 reload.py reload.jsonl 3 ${names} \\
  h1:1:100:1:2000,h2:1:100:1:2000
\`\`\`
`;
const outputs = [[file, json], [commandsFile, commands]];

if (process.argv.includes("--check")) {
  for (const [name, content] of outputs)
    if (!existsSync(name) || readFileSync(name, "utf8") !== content)
      throw new Error(`${name} and ${source} differ. Run \`npm run benchmarks\` and look at the change.`);
  console.log(`${file} has the figures of the document.`);
} else {
  for (const [name, content] of outputs) writeFileSync(name, content);
  console.log(`${file}: ${cases.length} cases for speed, ${data.memory.length} for memory, ${data.reload.length} rows for reloads.`);
}
