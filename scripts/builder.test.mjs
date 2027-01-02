import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { asText, clean, domain, file, newSite, otherName, problems, start, version } from "../app/builder/config.ts";
import { accepted, combinations, now, typed } from "./builder.mjs";

const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const site = (changes) => ({ ...start, sites: [{ ...newSite(1), ...changes }] });
const fields = (answers) => problems(answers).map(({ field, site }) => (site ? `${field} ${site}` : field));

test("Pitu itself accepted every file that the page can give", () => {
  const versions = readdirSync(new URL("../public/schema", import.meta.url)).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  assert.equal(version, versions.at(-1), "Pitu has a newer version. Fit app/builder/config.ts to its settings.");
  assert.deepEqual(json("../app/builder/checked.json"), now(), "Run npm run check:builder -- <the pitu program>");
});

test("the usual answers give a short file", () => {
  assert.equal(
    asText(file(start)),
    `[acme]

[[sites]]
host = "example.com"
redirect_from = ["www.example.com"]
public = "/srv/example/current/public"
php = { socket = "/run/example.sock" }
`,
  );
  const sites = [{ ...newSite(1), app: "port", www: false }, { ...newSite(2), processes: "8", bodyMib: "100", requests: "600" }];
  assert.equal(
    asText(file({ certificates: "files", email: "admin@example.com", sites })),
    `[[sites]]
host = "example.com"
port = 8001

[[sites]]
host = "shop.example.com"
public = "/srv/shop/current/public"
php = { socket = "/run/shop.sock", processes = 8 }
limits = { body_mib = 100 }
rate = { requests = 600, per_seconds = 60, burst = 0 }
`,
  );
});

test("each combination gives a file, except uploads without a public folder", () => {
  for (const answers of combinations()) {
    const [{ app, files, storage, key }] = answers.sites;
    const isIncomplete = app === "port" && storage && !files;
    assert.deepEqual(problems(answers).map(({ site, field }) => [site, field]), isIncomplete ? [[key, "storage"]] : []);
  }
});

test("what a person types never leaves its place in the file", () => {
  for (const { answers, text } of accepted(typed())) {
    const usual = asText(file({ ...answers, email: answers.email && "a@b.co", sites: answers.sites.map((one) => ({ ...one, host: "a.b" })) }));
    assert.equal(text.split("\n").length, usual.split("\n").length, text);
    assert.doesNotMatch(text, /[\0-\x09\x0b-\x1f\x7f]/);
  }
});

test("a mistake is named at its field", () => {
  assert.deepEqual(fields(site({ host: "localhost" })), ["host 1"]);
  assert.deepEqual(fields(site({ folder: "/srv/../etc", socket: "run/a.sock" })), ["folder 1", "socket 1"]);
  assert.deepEqual(fields(site({ socket: "/" + "é".repeat(54) })), ["socket 1"]);
  assert.deepEqual(fields(site({ app: "port", port: "443" })), ["port 1"]);
  // What the page does not show at the moment cannot hold the file back.
  assert.deepEqual(fields(site({ app: "port", folder: "", socket: "", processes: "x" })), []);
  assert.deepEqual(fields(site({ port: "x", files: "x" })), []);
  assert.deepEqual(fields({ ...start, email: "a@b" }), ["email"]);
  assert.deepEqual(fields({ ...start, email: "a@b", certificates: "files" }), []);
  const two = (changes) => ({ ...start, sites: [newSite(1), { ...newSite(2), ...changes }] });
  assert.deepEqual(fields(two({ host: "www.example.com" })), ["host 2"]);
  assert.deepEqual(fields(two({ socket: "/run/example.sock", processes: "8" })), ["processes 2"]);
});

test("a pasted address becomes its name", () => {
  for (const [value, name] of [
    [" https://Shop.Example.com/cart?a=1 ", "shop.example.com"],
    ["http://example.com", "example.com"],
    ["example.com/", "example.com"],
    ["bücher.example", "xn--bcher-kva.example"],
    ["https:/", "https:/"],
    ["https://", "https://"],
    ["a@bü.de", "a@bü.de"],
  ])
    assert.equal(domain(value), name);
  assert.equal(otherName("example.com"), "www.example.com");
  assert.equal(otherName("www.example.com"), "example.com");
});

test("the file has what a person types, letter by letter or pasted", () => {
  const host = "münchen-müller.de";
  // The page keeps each letter as it is, and reads the whole name again every time.
  for (let end = 1; end <= host.length; end++) assert.equal(clean(site({ host: host.slice(0, end) })).sites[0].host, domain(host.slice(0, end)));
  const text = asText(file(clean(site({ host: ` ${host} `, folder: " /srv/my shop/public " }))));
  assert.match(text, /^host = "xn--mnchen-mller-dlbh\.de"$/m);
  assert.match(text, /^public = "\/srv\/my shop\/public"$/m);
  assert.deepEqual(clean(start), start);
});
