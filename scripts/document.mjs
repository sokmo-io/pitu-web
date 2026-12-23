// Reads parts of Pitu's documents. A part that is missing stops the script.

export function must(value, what) {
  if (!value || value.length === 0) throw new Error(`Cannot find ${what}. Did the document change?`);
  return value;
}

/** The text under a heading, up to the next heading of the same or a higher level. */
export function section(source, heading) {
  const level = heading.match(/^#+/)[0].length;
  const lines = source.split("\n");
  const start = lines.indexOf(heading);
  must(start >= 0, `the heading "${heading}"`);
  const end = lines.findIndex((l, i) => i > start && new RegExp(`^#{1,${level}} `).test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
}

const cells = (line) => line.split("|").slice(1, -1).map((c) => c.trim());

/** Every table in a text, in order. */
export function tables(source, what) {
  const found = must(source.match(/(?:^\|.*(?:\n|$))+/gm), `the table in ${what}`);
  return found.map((block) => {
    const rows = block.trimEnd().split("\n");
    return { head: cells(rows[0]), rows: rows.slice(2).map(cells) };
  });
}

export const table = (source, what) => tables(source, what)[0];

/** The state of each item in the task lists of a text. */
export const tasks = (source) => must(source.match(/^- \[[x ]\] .+$/gm), "the task lists").map((l) => l[3] === "x");

/** The slices of a phase plan, with the features that each one completes. */
export function slices(source) {
  const { head, rows } = table(section(source, "## Slices"), "the slices");
  must(head.join() === "#,Slice,Status,Features it completes,Done when", "the columns of the slices");
  return rows.map(([number, , status, features]) => ({
    number,
    done: /^\[?Done\b/.test(status),
    features: features === "None" ? [] : features.replace(/ \(both phase 0\)$/, "").split(", "),
  }));
}
