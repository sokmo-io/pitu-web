import type { IconName } from "~/components/icons";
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

/** `quiet`: how Pitu is made. The list keeps these closed until somebody reads one. */
const looks: Record<string, { icon: IconName; quiet?: boolean }> = {
  "Get started": { icon: "flag" },
  Guides: { icon: "book" },
  Reference: { icon: "sliders" },
  Project: { icon: "road" },
  Design: { icon: "layers", quiet: true },
};
export interface Group {
  title: string;
  id: string;
  icon: IconName;
  quiet?: boolean;
  pages: Page[];
}
export const groups: Group[] = docs.groups.map((group) => {
  const look = looks[group.title];
  if (!look) throw new Error(`No icon for the group "${group.title}"`);
  return { ...group, ...look, id: group.title.toLowerCase().replaceAll(" ", "-") };
});
export const groupIcon = (title: string): IconName => looks[title]?.icon ?? "book";

/** The pages of this site in reading order. Entries without a path are files on GitHub. */
export const pages = groups.flatMap((g) => g.pages).flatMap((p) => (p.path ? [{ ...p, path: p.path }] : []));

const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const longDate = (iso: string) => long.format(new Date(iso + "T00:00:00Z"));
