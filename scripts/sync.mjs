// Reads the documents, example and logo from a Pitu checkout: npm run sync -- <path> [ref]
// It reads the committed files at <ref> (default HEAD), so the commit shown on the site is exact.
// Nothing is copied by hand. A document that changes shape stops the script.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";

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

function must(value, what) {
  if (!value || value.length === 0) throw new Error(`Cannot find ${what}. Did the document change?`);
  return value;
}
/** The text under a heading, up to the next heading of the same or a higher level. */
function section(source, heading) {
  const level = heading.match(/^#+/)[0].length;
  const lines = source.split("\n");
  const start = lines.indexOf(heading);
  must(start >= 0, `the heading "${heading}"`);
  const end = lines.findIndex((l, i) => i > start && new RegExp(`^#{1,${level}} `).test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
}
const cells = (line) => line.split("|").slice(1, -1).map((c) => c.trim());
function table(source, what) {
  const rows = must(source.split("\n").filter((l) => l.startsWith("|")), `the table in ${what}`);
  return { head: cells(rows[0]), rows: rows.slice(2).map(cells) };
}
const plain = (md) => md.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "");
const link = (md) => md.match(/\[([^\]]+)\]\(([^)]+)\)/)?.slice(1);

// Documents: the index decides the groups, the order and the descriptions.
const index = text("docs/README.md");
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

// Facts on the front page.
const readme = text("README.md");
const status = section(readme, "## Status");
const roadmap = text("docs/roadmap.md");
const compared = table(section(readme, "### Compared with other web servers"), "the comparison");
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
// The drawing beside it on the home page lights these lines by number (home.css). `id` is optional, so it stays out.
const example = must(section(text("docs/configuration.md"), "## Sites").match(/^```toml\n(\[\[sites\]\][\s\S]*?)```$/m), "the example")[0].replace(/^id = .*\n/m, "");
const heads = [2, 3, 4, 5, 8, 9].map((n) => example.split("\n")[n].split(" ")[0]).join(" ");
must(heads === "host aliases redirect_from port host port" || null, "the lines of the example that the home page lights");
write(join(out, "example.md"), example + "\n");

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
