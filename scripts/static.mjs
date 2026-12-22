import { createHash } from "node:crypto";
import { copyFileSync, globSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = "build/client";
// A static host serves 404.html with a 404 status for unknown paths.
copyFileSync(join(root, "404/index.html"), join(root, "404.html"));
rmSync(join(root, "404"), { recursive: true });
const urls = [];
const scripts = new Set();
for (const file of globSync("**/*.html", { cwd: root }).sort()) {
  const html = readFileSync(join(root, file), "utf8");
  if (file.endsWith("index.html")) {
    const dir = file.replace(/\/?index\.html$/, "");
    const path = dir ? "/" + dir + "/" : "/";
    urls.push("https://pitu.sokmo.io" + path);
  }
  // Authorize only the exact inline scripts emitted during static rendering.
  // JSON-LD is data, never executed, so it needs no script-src hash.
  for (const [, attrs, source] of html.matchAll(/<script\b([^>]*)>(.*?)<\/script>/gs)) {
    if (source && !attrs.includes("application/ld+json")) scripts.add("'sha256-" + createHash("sha256").update(source).digest("base64") + "'");
  }
}
if (!urls.includes("https://pitu.sokmo.io/") || !scripts.size) throw new Error("Missing prerendered site");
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
