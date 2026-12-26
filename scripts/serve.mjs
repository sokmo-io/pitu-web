// Serves build/client as a static host would, with the headers from _headers: npm start
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const root = "build/client";
const port = Number(process.env.PORT ?? 8851);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};
const shared = readFileSync(join(root, "_headers"), "utf8")
  .split("\n/*\n")[1]
  .split("\n\n")[0]
  .split("\n")
  .map((line) => line.trim().split(/: (.*)/s).slice(0, 2));

createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  let file = join(root, normalize(path));
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) return response.writeHead(308, { Location: path + "/" }).end();
    file = join(file, "index.html");
  }
  const found = existsSync(file);
  if (!found) file = join(root, "404.html");
  response.writeHead(found ? 200 : 404, {
    ...Object.fromEntries(shared),
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
  });
  response.end(readFileSync(file));
}).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}`));
