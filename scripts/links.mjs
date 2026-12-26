import { posix } from "node:path";

const github = "https://github.com/sokmo-io/pitu";

/** Where a relative link in a document leads: a page of this site, or the file on GitHub. */
export function resolve(href, from, tree) {
  const [path, hash] = href.split("#");
  const file = posix.join(posix.dirname(from), path).replace(/\/$/, "");
  const suffix = hash ? "#" + hash : "";
  if (file === "docs/README.md" || file === "docs") return "/docs" + suffix;
  if (/^docs\/.*\.md$/.test(file) && tree.has(file)) return "/" + file.slice(0, -3) + suffix;
  if (tree.has(file)) return `${github}/blob/main/${file}${suffix}`;
  if ([...tree].some((f) => f.startsWith(file + "/"))) return `${github}/tree/main/${file}${suffix}`;
  throw new Error(`${from}: "${href}" leads to nothing in the repository`);
}
