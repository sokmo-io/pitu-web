import docs from "~/generated/docs.json";

export const { commit, date, groups } = docs;

/** The pages of this site in reading order. Entries without a path are files on GitHub. */
export const pages = groups.flatMap((g) => g.pages).flatMap((p) => (p.path ? [{ ...p, path: p.path }] : []));

const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const longDate = (iso: string) => long.format(new Date(iso + "T00:00:00Z"));
