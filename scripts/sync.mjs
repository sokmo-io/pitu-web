// Reads the documents, example and logo from a Pitu checkout: npm run sync -- <path> [ref]
// It reads the committed files at <ref> (default HEAD), so the commit shown on the site is exact.
// Nothing is copied by hand. A document that changes shape stops the script.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { must, section, slices, table, tasks } from "./document.mjs";

const [repo, ref = "HEAD"] = process.argv.slice(2);
if (!repo) throw new Error("Usage: npm run sync -- <path to the Pitu repository> [git ref]");

const git = (...args) => execFileSync("git", ["-C", repo, ...args], { maxBuffer: 1 << 26 });
const commit = git("rev-parse", "--verify", ref + "^{commit}").toString().trim();
const read = (file) => git("show", `${commit}:${file}`);
const text = (file) => read(file).toString("utf8");
const tree = git("ls-tree", "-r", "--name-only", commit).toString().trim().split("\n");

const out = "app/generated";
rmSync(out, { recursive: true, force: true });
function write(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
const json = (file, value) => write(join(out, file), JSON.stringify(value, null, 2) + "\n");

const plain = (md) => md.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "");
const link = (md) => md.match(/\[([^\]]+)\]\(([^)]+)\)/)?.slice(1);

// Documents: the index decides the groups, the order and the descriptions.
const index = text("docs/README.md");
must(
  index.includes("Pages marked **plan** describe what it will do. Everything else describes what it does today."),
  "the meaning of the marks in docs/README.md",
);

/**
 * The mark of a document: works today, partly, plan, research or decision. The index and the folder decide. Where the
 * document itself limits what the index says, the sentence stands here, and the script stops when it is gone.
 */
const limits = {
  "docs/status.md": ["partly", "What Pitu does today, what it has to do before Sokmo recommends it"],
  "docs/guides/php.md": ["partly", "This is new, and not for production yet."],
  "docs/architecture.md": ["partly", "The rest of this document describes the intended server."],
  "docs/benchmarks.md": ["plan", "Every Pitu figure below is a target until a published run says otherwise."],
};
const count = (done) => ({ done: done.filter(Boolean).length, all: done.length });
function mark(file, plan) {
  if (!file.startsWith("docs/")) return {};
  const source = text(file);
  if (file.startsWith("docs/rfcs/")) {
    const state = must(source.split("\n")[2].match(/^\*\*([^*]+)\*\*/), `the state of ${file}`)[1];
    return { kind: "decision", state };
  }
  if (file.startsWith("docs/research/")) return { kind: "research" };
  if (file === "docs/roadmap.md") return { kind: "plan", progress: { ...count(tasks(source)), of: "items" } };
  if (file.startsWith("docs/plans/"))
    return { kind: "plan", progress: { ...count(slices(source).map((s) => s.done)), of: "slices" } };
  if (limits[file]) {
    const [kind, sentence] = limits[file];
    must(source.replace(/\s+/g, " ").includes(sentence), `"${sentence}" in ${file}`);
    return { kind };
  }
  return { kind: plan ? "plan" : "today" };
}
const files = tree.filter((f) => /^docs\/.*\.md$/.test(f));
const groups = index
  .split(/^## /m)
  .slice(1)
  .filter((part) => part.includes("\n|"))
  .map((part) => {
    const title = part.slice(0, part.indexOf("\n"));
    return {
      title,
      pages: table(part, title).rows.map(([page, description]) => {
        const [name, href] = must(link(page), `a link in "${page}"`);
        const file = posix.join("docs", href);
        must(tree.includes(file), file);
        return {
          title: name,
          description: plain(description),
          plan: /·\s*plan/.test(page),
          ...mark(file, /·\s*plan/.test(page)),
          file,
          path: file.startsWith("docs/") ? "/" + file.slice(0, -3) : null,
        };
      }),
    };
  });
const listed = new Set(groups.flatMap((g) => g.pages.map((p) => p.file)));
for (const file of files)
  if (file !== "docs/README.md" && !listed.has(file)) throw new Error(`${file} is not in docs/README.md`);
for (const file of files) write(join(out, file), read(file));
const date = git("show", "-s", "--format=%cs", commit).toString().trim();
json("docs.json", { commit, date, groups });
json("tree.json", tree); // Used by the build to check links, never sent to the browser.

// The run on the Benchmarks page. Its figures are worked out beside the raw results (tables.py --json).
const raw = must(
  section(text("docs/research/engine-prototypes.md"), "### Four servers in one run").match(/bench\/results\/[\w-]+/),
  "the raw output of the common run",
)[0];
const machine = (folder) => {
  const facts = text(`${raw}/${folder}/machine.txt`);
  return {
    facts: Object.fromEntries(must(facts.match(/^[\w ]+: .+$/gm), `the facts of ${folder}`).map((line) => line.split(/: (.+)/, 2))),
    run: JSON.parse(text(`${raw}/${folder}/figures.json`)),
  };
};
json("bench.json", {
  date: must(raw.match(/\d{4}-\d\d-\d\d/), "the date of the common run")[0],
  raw,
  machines: ["ubuntu-26.04", "ubuntu-24.04"].map(machine),
});

// The schemas for editors, one for each version. Every version stays at its address, so none is removed here.
for (const file of must(tree.filter((f) => /^docs\/schema\/[^/]+\/pitu\.json$/.test(f)), "the schema for editors"))
  write(join("public", file.slice("docs/".length)), read(file));

// Facts on the front page.
const state = text("docs/status.md");
const status = section(state, "## Status");
const roadmap = text("docs/roadmap.md");
const compared = table(section(state, "### Compared with other web servers"), "the comparison");
const column = (name) => {
  const i = compared.head.findIndex((h) => h.startsWith(name));
  must(i >= 0, `the column ${name}`);
  return i;
};
json("project.json", {
  version: must(text("Cargo.toml").match(/^version = "(.+)"/m), "the version")[1],
  works: must(status.match(/^- .+$/gm), "what works today").map((l) => plain(l.slice(2))),
  next: must(status.match(/^.* come next\./m), "what comes next")[0],
  phases: table(roadmap, "the roadmap").rows.map(([name, goal, state]) => {
    const [title, hash] = link(name);
    const items = section(roadmap, "## Phase " + title.replace(". ", ": ")).match(/^- \[[x ]\] .+$/gm);
    return {
      number: title[0],
      title: title.slice(3),
      goal: plain(goal),
      state,
      hash,
      items: must(items, `the work of phase ${title}`).map((l) => l[3] === "x"),
    };
  }),
  compared: compared.rows.map((r) => ({
    feature: r[0],
    nginx: r[column("nginx")],
    caddy: r[column("Caddy")],
    pitu: r[column("Pitu")],
  })),
});

// The commands under "Try it" on the front page are those of the guide. As Markdown, so the build colours them
// like the documents.
const build = section(text("docs/getting-started.md"), "## 1. Build it").match(/^```sh\n[\s\S]*?^```$/m);
write(join(out, "start/build.md"), must(build, "the commands that build Pitu")[0] + "\n");

// The logo and the banner.
for (const [from, to] of [
  ["design/logo/svg/favicon.svg", "favicon.svg"],
  ["design/logo/favicon.ico", "favicon.ico"],
  ["design/logo/png/icon-tile-dark-180.png", "apple-touch-icon.png"],
  ["design/logo/png/icon-tile-dark-192.png", "images/icon-192.png"],
  ["design/logo/png/icon-tile-dark-512.png", "images/icon-512.png"],
  ["design/banner/pitu-banner-dark.png", "images/social.png"],
])
  write(join("public", to), read(from));

console.log(`Pitu ${commit.slice(0, 7)}: ${files.length} documents, ${groups.length} groups.`);
