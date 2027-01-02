// The questions of /builder and the pitu.toml that they give. No page and no browser in here, so the tests and
// scripts/check-builder.mjs read the same code as the page.

/** The version of Pitu that the settings below belong to. */
export const version = "0.0.2";

export interface Site {
  /** Stays the same while the domain changes, so the page can tell the sites apart. */
  key: number;
  app: "php" | "port";
  host: string;
  www: boolean;
  /** The public folder of an app with PHP, and the socket of PHP-FPM. */
  folder: string;
  socket: string;
  port: string;
  /** All of these can stay empty. `files` is the public folder of an app with its own port. */
  processes: string;
  files: string;
  storage: string;
  bodyMib: string;
  requests: string;
}
export interface Answers {
  certificates: "pitu" | "files";
  email: string;
  sites: Site[];
}
export type Field = Exclude<keyof Site, "key" | "app" | "www">;
export interface Problem {
  /** Nothing for the email address, which belongs to the whole server. */
  site?: number;
  field: Field | "email";
  text: string;
}

export function newSite(key: number): Site {
  const name = key === 1 ? "example" : key === 2 ? "shop" : `site${key}`;
  return {
    key,
    app: "php",
    host: key === 1 ? "example.com" : `${name}.example.com`,
    www: key === 1,
    folder: `/srv/${name}/current/public`,
    socket: `/run/${name}.sock`,
    port: String(8000 + key),
    processes: "",
    files: "",
    storage: "",
    bodyMib: "",
    requests: "",
  };
}
export const start: Answers = { certificates: "pitu", email: "", sites: [newSite(1)] };

/** The name in what a person typed or pasted: an address becomes its name, and an international name its xn-- form. */
export function domain(typed: string) {
  const address = typed.trim().toLowerCase();
  // Somebody types an address and has not come to the name yet.
  if (/^https?:\/{0,2}$/.test(address)) return address;
  const name = address.replace(/^https?:\/\//, "").replace(/(?<=.)[/?#].*$/s, "");
  if (!/[^\x00-\x7f]/.test(name) || /[\s@:\\%]/.test(name)) return name;
  try {
    return new URL("http://" + name).hostname;
  } catch {
    return name;
  }
}
/** The answers as the check and the file use them. The fields keep what was typed, also while it is half a name. */
export const clean = ({ certificates, email, sites }: Answers): Answers => ({
  certificates,
  email: email.trim(),
  sites: sites.map((site) => ({
    ...site,
    host: domain(site.host),
    folder: site.folder.trim(),
    socket: site.socket.trim(),
    port: site.port.trim(),
    processes: site.processes.trim(),
    files: site.files.trim(),
    storage: site.storage.trim(),
    bodyMib: site.bodyMib.trim(),
    requests: site.requests.trim(),
  })),
});
/** With www the name without it, and the other way round. */
export const otherName = (host: string) => (host.startsWith("www.") ? host.slice(4) : "www." + host);

/** Pitu names the files of a certificate after the site, which leaves 245 characters. */
const isName = (name: string) =>
  name.length <= 245 &&
  /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/.test(name) &&
  !/^\d+$/.test(name.slice(name.lastIndexOf(".") + 1));
/** One address without the characters that Pitu refuses in it. */
const isEmail = (email: string) => {
  const [user, host, ...more] = email.split("@");
  return email.length <= 254 && !more.length && /^[!$'*+\-.0-9=A-Z^_`a-z{|}~]+$/.test(user) && isName((host ?? "").toLowerCase());
};
const isPath = (path: string) =>
  /^(\/[^/]+)+\/?$/.test(path) && !/\/\.\.?(\/|$)/.test(path) && !/[\p{Cc}\p{Cs}]/u.test(path);
const bytes = (text: string) => new TextEncoder().encode(text).length;
const isNumber = (text: string, most: number) => /^[1-9]\d{0,7}$/.test(text) && Number(text) <= most;

const wholePath = "Write the whole path, from / on.";
const number = (most: number) => `Write a whole number from 1 to ${most.toLocaleString("en")}.`;

const publicFolder = (site: Site) => (site.app === "php" ? site.folder : site.files);

function inSite(site: Site): [Field, string | false][] {
  const { app, socket, processes, storage } = site;
  const php = app === "php";
  return [
    ["host", !isName(site.host) && "Write a domain such as example.com."],
    ["host", site.www && !isName(otherName(site.host)) && "This domain has no second name. Take away the tick below."],
    ["folder", php && !isPath(site.folder) && wholePath],
    ["files", !php && site.files !== "" && !isPath(site.files) && wholePath],
    ["socket", php && (!isPath(socket) || socket.endsWith("/")) && wholePath],
    ["socket", php && bytes(socket) > 107 && "Linux allows at most 107 bytes here."],
    ["port", !php && !isNumber(site.port, 65535) && number(65535)],
    ["port", !php && /^(80|443)$/.test(site.port) && "Pitu itself uses 80 and 443. Write the port of the app."],
    ["processes", php && processes !== "" && !isNumber(processes, 1000) && number(1000)],
    ["storage", storage !== "" && !isPath(storage) && wholePath],
    ["storage", storage !== "" && publicFolder(site) === "" && "Pitu needs the public folder too."],
    ["bodyMib", site.bodyMib !== "" && !isNumber(site.bodyMib, 10240) && number(10240)],
    ["requests", site.requests !== "" && !isNumber(site.requests, 1000000) && number(1000000)],
  ];
}

const names = (site: Site) => [site.host, ...(site.www ? [otherName(site.host)] : [])];

/** What to change before there is a file, at most one for each field. */
export function problems(answers: Answers): Problem[] {
  const found: Problem[] = [];
  const add = (field: Problem["field"], text: string | false, site?: number) => {
    if (text && !found.some((old) => old.site === site && old.field === field)) found.push({ site, field, text });
  };
  const taken = new Map<string, number>();
  const pools = new Map<string, string>();
  for (const site of answers.sites) {
    for (const [field, text] of inSite(site)) add(field, text, site.key);
    for (const name of names(site)) {
      add("host", taken.has(name) && `Another site already has ${name}.`, site.key);
      taken.set(name, site.key);
    }
    if (site.app !== "php") continue;
    const processes = pools.get(site.socket);
    const isOther = processes !== undefined && processes !== site.processes;
    add("processes", isOther && "Write the same number as at the other site with this socket.", site.key);
    pools.set(site.socket, site.processes);
  }
  if (answers.certificates === "pitu" && answers.email !== "" && !isEmail(answers.email))
    add("email", "Write one address, or leave it empty.");
  return found;
}

export type Part = ["head" | "key" | "value" | "sign", string];
/** One line of the file. The id stays the same while its value changes. */
export interface Line {
  id: string;
  parts: Part[];
}

/** JSON writes a text like TOML does. What TOML wants otherwise, control characters, `problems` has refused. */
const text = (value: string): Part => ["value", JSON.stringify(value)];
const sign = (value: string): Part => ["sign", value];

/** The file for answers without a problem. A setting with its default value is left out. */
export function file({ certificates, email, sites }: Answers): Line[] {
  const lines: Line[] = [];
  if (certificates === "pitu") {
    lines.push({ id: "acme", parts: [["head", "[acme]"]] });
    if (email) lines.push({ id: "email", parts: [["key", "email"], sign(" = "), text(email)] });
  }
  for (const site of sites) {
    const add = (key: string, ...parts: Part[]) =>
      lines.push({ id: `${site.key} ${key}`, parts: [["key", key], sign(" = "), ...parts] });
    if (lines.length) lines.push({ id: `${site.key} space`, parts: [] });
    lines.push({ id: `${site.key} site`, parts: [["head", "[[sites]]"]] });
    add("host", text(site.host));
    if (site.www) add("redirect_from", sign("["), text(otherName(site.host)), sign("]"));
    if (site.app === "port") add("port", ["value", site.port]);
    if (publicFolder(site)) add("public", text(publicFolder(site)));
    if (site.storage) add("storage", text(site.storage));
    if (site.app === "php") {
      const processes: Part[] = site.processes ? [sign(", processes = "), ["value", site.processes]] : [];
      add("php", sign("{ socket = "), text(site.socket), ...processes, sign(" }"));
    }
    if (site.bodyMib && site.bodyMib !== "64") add("limits", sign("{ body_mib = "), ["value", site.bodyMib], sign(" }"));
    if (site.requests)
      add("rate", sign("{ requests = "), ["value", site.requests], sign(", per_seconds = 60, burst = 0 }"));
  }
  return lines;
}
export const asText = (lines: Line[]) => lines.map((line) => line.parts.map(([, part]) => part).join("") + "\n").join("");
