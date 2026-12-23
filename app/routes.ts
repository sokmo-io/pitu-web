import { readFileSync } from "node:fs";
import { type RouteConfig, index, route } from "@react-router/dev/routes";

// One route for each document, so a page only loads its own text.
const { groups } = JSON.parse(readFileSync("app/generated/docs.json", "utf8")) as {
  groups: { pages: { path: string | null; file: string }[] }[];
};
const documents = groups
  .flatMap((g) => g.pages)
  .flatMap((p) => (p.path ? [route(p.path.slice("/docs/".length), "generated/" + p.file)] : []));

export default [
  index("routes/home.tsx"),
  route("speed", "routes/speed.tsx"),
  route("benchmarks", "routes/benchmarks.tsx"),
  route("docs", "routes/docs.tsx", [index("generated/docs/README.md"), ...documents]),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
