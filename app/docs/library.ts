import docs from "~/generated/docs.json";

export interface Page {
  title: string;
  description: string;
  plan: boolean;
  /** What the document describes. Only the changelog, which is on GitHub, has none. */
  kind?: string;
  state?: string;
  progress?: { done: number; all: number; of: string };
  file: string;
  path: string | null;
}

export const { commit, date } = docs;
export const groups: { title: string; pages: Page[] }[] = docs.groups;

/** The pages of this site in reading order. Entries without a path are files on GitHub. */
export const pages = groups.flatMap((g) => g.pages).flatMap((p) => (p.path ? [{ ...p, path: p.path }] : []));

const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const longDate = (iso: string) => long.format(new Date(iso + "T00:00:00Z"));
