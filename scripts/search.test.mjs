// What people type and the document they should land on. Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createSearch, mark } from "../app/docs/search.ts";
import { documents, llms, markdown, searchPages } from "./docs.mjs";

const search = createSearch(searchPages());
const first = (query, count = 3) => search(query).slice(0, count).map((hit) => hit.to);

for (const [query, to] of [
  ["install", "/docs/guides/server#1-build-and-install-it"],
  ["systemd", "/docs/guides/server#4-add-the-service"],
  ["502", "/docs/guides/troubleshooting#502-the-application-is-not-there"],
  ["413", "/docs/guides/troubleshooting#413-the-upload-is-too-large"],
  ["larger uploads", "/docs/guides/limits#allow-larger-uploads"],
  ["websocket", "/docs/guides/websockets"],
  ["reverb", "/docs/guides/websockets"],
  ["certificate", "/docs/guides/https"],
  ["ssl", "/docs/guides/https"],
  ["reload", "/docs/guides/reload"],
  ["body_mib", "/docs/configuration#limits-of-a-site-body_mib"],
  ["redirect_from", "/docs/configuration#sites-redirect_from"],
  ["roadmap", "/docs/roadmap"],
  // With a typing mistake.
  ["certifcate", "/docs/guides/https"],
])
  test(`"${query}" finds ${to}`, () => assert.ok(first(query).includes(to), first(query).join("\n")));

test("every word must be found", () => assert.deepEqual(search("reload zebra"), []));

test("signs and spaces alone find nothing", () => {
  for (const query of ["", "  ", "?", "()[*", "\\"]) assert.deepEqual(search(query), []);
});

test("one document does not fill the list", () => {
  const count = new Map();
  for (const hit of search("site")) {
    const page = hit.to.split("#")[0];
    count.set(page, (count.get(page) ?? 0) + 1);
  }
  assert.ok(Math.max(...count.values()) <= 4);
});

test("the found letters are marked and no letter is lost", () => {
  const parts = mark("Don’t reload a site twice", "reload si");
  assert.equal(parts.map(([text]) => text).join(""), "Don’t reload a site twice");
  assert.deepEqual(parts.filter(([, on]) => on).map(([text]) => text), ["reload", "si"]);
});

test("the Markdown of a document has only links that work from anywhere", () => {
  for (const page of documents()) {
    const text = markdown(page).replace(/```.*?```/gs, "").replace(/`[^`]*`/g, "");
    assert.doesNotMatch(text, /\]\((?!https?:|mailto:|#)/, page.file);
    assert.ok(llms().includes(`${page.path}.md)`));
  }
});
