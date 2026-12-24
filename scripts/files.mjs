// Writes build/client/files.json, the scripts and styles of this version with their hashes. The build runs it.
// On Cloudflare Pages it also brings back the files that the version before had, so that a page that is still open
// finds them. A build has no old files at hand, so they come from the live site. Set KEEP_FROM to try it elsewhere.
import { createHash } from "node:crypto";
import { existsSync, globSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = "build/client";
const site = process.env.KEEP_FROM ?? (process.env.CF_PAGES ? "https://pitu.sokmo.io" : null);
/** Files stay at least until the next version, and this long if versions follow each other faster. */
const KEEP = 24 * 60 * 60 * 1000;
/** All downloads together. A site that does not answer must not stop a new version. */
const LIMIT = 60_000;
const MOST = 2_000;

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const own = globSync("assets/*", { cwd: root })
  .sort()
  .map((path) => ({ path: "/" + path, sha256: sha256(readFileSync(join(root, path))) }));
if (!own.length) throw new Error("No files in build/client/assets");

const signal = AbortSignal.timeout(LIMIT);
async function load(path) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(new URL(path, site), { signal, redirect: "error" });
      if (!response.ok) throw new Error(`status ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 3 || signal.aborted) throw error;
      await new Promise((done) => setTimeout(done, 1000));
    }
  }
}

/** The files of the live site that this version does not have, and since when they are not part of a version. */
async function old() {
  const now = Date.now();
  const list = JSON.parse(await load("/files.json"));
  const files = [...list.own, ...list.kept].map((file) => ({ ...file, since: file.since ?? new Date(now).toISOString() }));
  // The list names what is written here, so only plain names in assets pass.
  const valid = (file) => /^\/assets\/[\w-][\w.-]*$/.test(file.path) && /^[0-9a-f]{64}$/.test(file.sha256);
  if (files.length > MOST || !files.every(valid)) throw new Error("the list of the live site has a form that this script does not know");
  return files.filter((file) => now - Date.parse(file.since) < KEEP && !existsSync(join(root, file.path)));
}

const kept = [];
if (site) {
  try {
    for (const file of await old()) {
      try {
        const bytes = await load(file.path);
        if (sha256(bytes) !== file.sha256) throw new Error("other content than the list says");
        writeFileSync(join(root, file.path), bytes);
        kept.push(file);
      } catch (error) {
        console.warn(`Not kept: ${file.path}, ${error.message}`);
      }
    }
  } catch (error) {
    console.warn(`No files of the version before: ${error.message}`);
  }
}
// Not in assets, because browsers keep those for a year.
writeFileSync(join(root, "files.json"), JSON.stringify({ own, kept }, null, 1) + "\n");
console.log(`${own.length} files of this version, ${kept.length} kept from before.`);
