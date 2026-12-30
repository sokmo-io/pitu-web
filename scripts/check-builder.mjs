// Gives every file that /builder can make to Pitu itself: npm run check:builder -- <the pitu program>
// Pitu has to be of the version in app/builder/config.ts. What it accepted is noted in app/builder/checked.json, and
// `npm test` fails as soon as the page or the settings of Pitu are no longer those.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { accepted, combinations, now, typed } from "./builder.mjs";
import { version } from "../app/builder/config.ts";

const [pitu] = process.argv.slice(2);
if (!pitu) throw new Error("Usage: npm run check:builder -- <path to the pitu program>");
const said = execFileSync(pitu, ["--version"], { encoding: "utf8" }).trim();
if (said !== "pitu " + version) throw new Error(`The page is for Pitu ${version}, and this is "${said}"`);

const folder = mkdtempSync(join(tmpdir(), "builder-"));
const path = join(folder, "pitu.toml");
const files = [...new Set(accepted([...combinations(), ...typed()]).map(({ text }) => text))];
try {
  for (const text of files) {
    writeFileSync(path, text);
    const { status, stdout, stderr } = spawnSync(pitu, ["--check", path], { encoding: "utf8" });
    if (status !== 0) throw new Error(`Pitu refuses this file:\n\n${text}\n${stdout}${stderr}`);
  }
} finally {
  rmSync(folder, { recursive: true });
}
writeFileSync("app/builder/checked.json", JSON.stringify(now(), null, 2) + "\n");
console.log(`Pitu ${version} accepts all ${files.length} files.`);
