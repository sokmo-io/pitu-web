import { createHash } from "node:crypto";
import { copyFileSync, globSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { documents, llms, markdown, searchPages } from "./docs.mjs";

const root = "build/client";
// A static host serves 404.html with a 404 status for unknown paths.
copyFileSync(join(root, "404/index.html"), join(root, "404.html"));
rmSync(join(root, "404"), { recursive: true });
const urls = [];
const scripts = new Set();
/**
 * Puts the styles of a page into the page, so that its look never depends on a second file. The links stay for React,
 * which looks for them, and `disabled` keeps the browser from loading them. root.tsx removes a style with its link.
 */
function withStyles(html, file) {
  let found = 0;
  const page = html.replace(/<link rel="stylesheet" href="(\/assets\/[\w.-]+\.css)"\/>/g, (link, href) => {
    const css = readFileSync(join(root, href), "utf8").trim();
    // Inside a page, an address in the file would start from the page, and this text would end the element.
    if (/<\/style|@import|url\((?!["']?(?:data:|\/|#))/i.test(css)) throw new Error(`${href} cannot stand in a page`);
    found++;
    return `${link.slice(0, -2)} disabled=""/><style data-file="${href}">${css}</style>`;
  });
  if (!found || found !== html.match(/rel="stylesheet"/g).length) throw new Error(`${file} has a style link of a new form`);
  return page;
}
/**
 * Cloudflare replaces what looks like an email address with "[email protected]", also the example.com addresses that
 * people copy from the documents. These comments stop it, and React passes over them.
 */
function withAddresses(html, file) {
  const page = html.replace(/<body\b[^>]*>/, "$&<!--email_off-->").replace("</body>", "<!--/email_off--></body>");
  if (page.split("email_off-->").length !== 3) throw new Error(`${file} has no body to mark`);
  return page;
}
/**
 * React Router writes the start of a page into it as a module script, another one for each route. As a file it needs no
 * hash in the header, which has room for 2,000 characters and would be full after a few more documents.
 */
function withStart(html, file) {
  const scripts = [...html.matchAll(/<script type="module"([^>]*)>(import [^<]*)<\/script>/g)];
  if (scripts.length !== 1) throw new Error(`${file} has ${scripts.length} module scripts, and this step knows one`);
  const [whole, attributes, source] = scripts[0];
  if (/from ?"\.|import\("\./.test(source)) throw new Error(`${file} imports from its own place`);
  const name = `/assets/start-${createHash("sha256").update(source).digest("hex").slice(0, 12)}.js`;
  writeFileSync(join(root, name), source);
  // React takes a script with `src` and `async` for one that it manages itself, and then misses this one. A module waits
  // for the page without it.
  const rest = attributes.replace(/ async(="")?/, "");
  return html.replace(whole, () => `<script type="module"${rest} src="${name}"></script>`);
}
const ids = new Map();
for (const file of globSync("**/*.html", { cwd: root }).sort()) {
  const html = withStart(withAddresses(withStyles(readFileSync(join(root, file), "utf8"), file), file), file);
  writeFileSync(join(root, file), html);
  if (file.endsWith("index.html")) {
    const dir = file.replace(/\/?index\.html$/, "");
    const path = dir ? "/" + dir + "/" : "/";
    urls.push("https://pitu.sokmo.io" + path);
    ids.set(path, new Set([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)));
  }
  // Authorize only the exact inline scripts emitted during static rendering.
  // JSON-LD is data, never executed, so it needs no script-src hash.
  for (const [, attrs, source] of html.matchAll(/<script\b([^>]*)>(.*?)<\/script>/gs)) {
    if (source && !attrs.includes("application/ld+json")) scripts.add("'sha256-" + createHash("sha256").update(source).digest("base64") + "'");
  }
}
if (!urls.includes("https://pitu.sokmo.io/") || !scripts.size) throw new Error("Missing prerendered site");
// The search knows the headings from the text of a document, and the page has them from its build.
for (const page of searchPages())
  for (const { id } of page.sections)
    if (id && !ids.get(page.path + "/")?.has(id)) throw new Error(`The search leads to ${page.path}#${id}, which is not there`);
// Each document as plain Markdown beside its page, and the list of them.
for (const page of documents()) writeFileSync(join(root, page.path + ".md"), markdown(page));
writeFileSync(join(root, "llms.txt"), llms());
const headers = readFileSync("public/_headers", "utf8").replace(
  "script-src 'self'",
  "script-src 'self' " + [...scripts].join(" "),
);
if (headers.split("\n").some((line) => line.length > 2000))
  throw new Error("A header line is longer than 2,000 characters");
writeFileSync(join(root, "_headers"), headers);
writeFileSync(
  join(root, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => "  <url><loc>" + url + "</loc></url>").join("\n")}
</urlset>
`,
);
console.log(
  `Sitemap includes ${urls.length} routes. Added ${scripts.size} inline script hashes to CSP.`,
);
