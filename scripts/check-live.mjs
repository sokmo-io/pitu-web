// Looks at the live site after a publish: npm run build && npm run check:live
// It only reads. Every build of one commit is the same, so build/client says what has to be there. The check waits for
// this version, asks for every page and every file, also those kept for old pages, and is done when two rounds in a
// row find all of them. After three minutes it stops and names what is missing.
import { createHash } from "node:crypto";
import { existsSync, globSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = "build/client";
const site = process.argv[2] ?? "https://pitu.sokmo.io";
const LIMIT = 3 * 60_000;
const PAUSE = 10_000;
const AT_ONCE = 6;

if (!existsSync(join(root, "files.json"))) throw new Error("No build/client/files.json. Run `npm run build` first.");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
/** The files that a page names. The host may change the text of a page, for example an address of e-mail. */
const names = (page) => page.toString().match(/\/assets\/[\w.-]+/g)?.join() ?? "";
const { own } = JSON.parse(readFileSync(join(root, "files.json"), "utf8"));
const pages = globSync("**/index.html", { cwd: root }).map((file) => ({
  path: "/" + file.slice(0, -"index.html".length),
  names: names(readFileSync(join(root, file))),
}));

const end = AbortSignal.timeout(LIMIT);
async function get(path) {
  const signal = AbortSignal.any([end, AbortSignal.timeout(15_000)]);
  const response = await fetch(new URL(path, site), { signal, cache: "no-store" });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/** What is wrong with one file, or nothing. */
async function look(file) {
  const { path } = file;
  try {
    const bytes = await get(path);
    const same = file.names ? names(bytes) === file.names : sha256(bytes) === file.sha256;
    return same ? null : `${path}: not of this version`;
  } catch (error) {
    return `${path}: ${error.message}`;
  }
}

async function round() {
  let kept = [];
  try {
    ({ kept } = JSON.parse(await get("/files.json")));
  } catch (error) {
    return [`/files.json: ${error.message}`];
  }
  const files = [...pages, ...own, ...kept];
  const wrong = [];
  const worker = async () => {
    for (let file; (file = files.pop()); ) {
      const problem = await look(file);
      if (problem) wrong.push(problem);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return wrong.sort();
}

const start = Date.now();
const seconds = () => Math.round((Date.now() - start) / 1000);
let wrong = [];
let good = 0;
while (!end.aborted) {
  const found = await round();
  // The end of the time cuts a round short, and that says nothing about the files.
  if (end.aborted) break;
  wrong = found;
  good = wrong.length ? 0 : good + 1;
  console.log(`${seconds()} s: ${wrong.length ? `${wrong.length} not right, such as ${wrong[0]}` : "all there"}`);
  if (good === 2) {
    console.log(`${pages.length} pages and ${own.length} files of this version are on ${site}.`);
    process.exit(0);
  }
  await new Promise((done) => setTimeout(done, Math.min(PAUSE, Math.max(0, LIMIT - (Date.now() - start)))));
}
console.error(`Not complete after ${seconds()} s:\n${wrong.join("\n") || "one good round, and no time for a second"}`);
process.exit(1);
