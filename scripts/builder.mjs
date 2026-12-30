// The files that the page /builder can give, and what was true when Pitu itself last read them.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { asText, file, newSite, problems, version } from "../app/builder/config.ts";

/** Every combination of the answers for one site, and each of them again beside a second site. */
export function combinations() {
  const choices = {
    certificates: ["pitu", "files"],
    email: ["", "admin@example.com"],
    app: ["php", "port"],
    www: [true, false],
    files: ["", "/srv/example/current/public"],
    storage: ["", "/srv/example/shared/storage/app/public"],
    bodyMib: ["", "64", "10240"],
    processes: ["", "1000"],
    requests: ["", "1000000"],
  };
  let all = [{}];
  for (const [key, values] of Object.entries(choices)) all = all.flatMap((one) => values.map((value) => ({ ...one, [key]: value })));
  return all.flatMap(({ certificates, email, ...site }) => {
    const first = { ...newSite(1), ...site };
    return [[first], [first, newSite(2)], [first, { ...newSite(2), app: "port" }]].map((sites) => ({ certificates, email, sites }));
  });
}

/** What a person can type or paste, for each field. The page refuses it, or Pitu reads exactly this from the file. */
const long = "a".repeat(63);
const domains = [
  "a.b", "xn--80ak6aa92e.com", "1.example.com", "a--b.example.com", `${long}.com`, `${long}a.com`, `${long}.${long}.${long}.com`,
  `${long}.${long}.${long}.${"a".repeat(53)}`, `${long}.${long}.${long}.${"a".repeat(54)}`, "localhost", "127.0.0.1", "1.2.3", "::1",
  "-a.com", "a-.com", "a..com", ".com", "com.", "*.example.com", "a_b.com", "a b.com", "www.example.org", "www.com", "WWW.EXAMPLE.COM",
];
const texts = [
  "", " ", "/", "//", "/a", "/a/", "/a//b", "/a/./b", "/a/../b", "/..", "/...", "a/b", "~/a", "C:\\a", "/a b", "/é", "/\u{1f600}",
  '/a"b', "/a\\b", "/a'b", '/a"\nport = 1\n#', "/a\n", "/a\t", "/a\0", "/a\x7f", "/a\x85", "/a\u2028", "/a\ud800", "/a]", "/a = { }",
  "/" + "a".repeat(106), "/" + "a".repeat(107), "/" + "é".repeat(53), "/" + "é".repeat(54),
];
const numbers = [
  "0", "1", "01", "+1", "-1", "1.5", "1e3", "0x10", "1_000", "１", "80", "443", "1000", "1001", "10240", "10241", "65535", "65536",
  "1000000", "1000001", "99999999999999999999", "NaN", " 1", "1 }", '"1"', "1\nport = 2",
];
const emails = [
  "a@b.co", "a.b+c@example.com", "{a}@example.com", "a@b", "a@@b.co", "@b.co", "a@", "a", "a b@c.co", "a,b@c.co", "a@b.co,c@d.co",
  "a@b.co?subject=x", "é@b.co", '"a"@b.co', "a\\@b.co", "a#b@c.co", "a/b@c.co", "a\n@b.co", "a@B.CO", "a".repeat(247) + "@b.co.uk", "a".repeat(246) + "@b.co.uk",
];
export function typed() {
  const both = (field, values) => values.flatMap((value) => ["php", "port"].map((app) => ({ app, [field]: value, ...(field === "storage" && app === "port" ? { files: "/srv/a" } : {}) })));
  const sites = [
    ...both("host", domains),
    ...both("host", domains).map((site) => ({ ...site, www: false })),
    ...["folder", "socket", "files", "storage"].flatMap((field) => both(field, texts)),
    ...["port", "processes", "bodyMib", "requests"].flatMap((field) => both(field, numbers)),
  ].map((site) => ({ certificates: "pitu", email: "", sites: [{ ...newSite(1), ...site }] }));
  const second = (changes) => ({ certificates: "files", email: "", sites: [newSite(1), { ...newSite(2), ...changes }] });
  return [
    ...sites,
    ...emails.map((email) => ({ certificates: "pitu", email, sites: [newSite(1)] })),
    second({ host: "example.com" }),
    second({ host: "www.example.com" }),
    second({ host: "www.example.com", www: true }),
    second({ socket: "/run/example.sock" }),
    second({ socket: "/run/example.sock", processes: "8" }),
    second({ app: "port", socket: "/run/example.sock", processes: "8" }),
    second({ storage: "/srv/a", app: "port" }),
  ];
}

/** The answers that give a file, with it. */
export const accepted = (all) => all.filter((answers) => !problems(answers).length).map((answers) => ({ answers, text: asText(file(answers)) }));

const sum = (text) => createHash("sha256").update(text).digest("hex");
export const now = () => ({
  version,
  schema: sum(readFileSync(new URL(`../public/schema/${version}/pitu.json`, import.meta.url))),
  files: sum(accepted([...combinations(), ...typed()]).map(({ text }) => text).join("\0")),
});
