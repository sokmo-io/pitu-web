/** A document as the search knows it. The first section has no heading: it is the text above the first one. */
export interface SearchPage {
  path: string;
  title: string;
  description: string;
  section: string;
  sections: { id: string; label: string; text: string }[];
}

export interface Hit {
  /** The address, with the heading. */
  to: string;
  title: string;
  /** Where it stands: the group for a guide, the guide for a heading. */
  place: string;
  section: string;
  snippet: string;
  page: boolean;
}

/** Words that people type and the documents call something else. */
const meanings: Record<string, string[]> = {
  acme: ["certificate"],
  cdn: ["proxy"],
  cert: ["certificate"],
  cloudflare: ["cdn"],
  daemon: ["service"],
  dns: ["domain"],
  install: ["build"],
  letsencrypt: ["encrypt"],
  proxy: ["application"],
  reverb: ["websocket"],
  signal: ["sighup"],
  sse: ["event"],
  ssl: ["https", "certificate"],
  systemd: ["service"],
  timeout: ["seconds"],
  tls: ["https"],
  upgrade: ["update"],
  vhost: ["site"],
};
const later = new Set(["Project", "Design"]);
const small = new Set<string>(
  "a an and are can do does for from how i in is it my of on or the to what when where why with you".split(" "),
);

/** Lower case with straight apostrophes. The length stays, so that a place in it is a place in the text. */
const plain = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'");
const words = (text: string): string[] => plain(text).match(/[\p{L}\p{N}]+(?:[-'.][\p{L}\p{N}]+)*/gu) ?? [];

/** Where a word of the text starts with these letters, or -1. */
function startOf(text: string, letters: string, from = 0): number {
  for (let at = text.indexOf(letters, from); at >= 0; at = text.indexOf(letters, at + 1))
    if (at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1])) return at;
  return -1;
}

/** Whether one typing mistake (a letter wrong, missing, extra or swapped) turns one word into the other. */
function oneMistake(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1 || a === b) return a === b;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < Math.min(a.length, b.length) - start && a.at(-1 - end) === b.at(-1 - end)) end++;
  const left = a.slice(start, a.length - end);
  const right = b.slice(start, b.length - end);
  return (
    (left.length <= 1 && right.length <= 1) ||
    (left.length === 2 && right.length === 2 && left[0] === right[1] && left[1] === right[0])
  );
}

interface Term {
  letters: string;
  weight: number;
}

export function createSearch(pages: SearchPage[]) {
  const entries = pages.flatMap((page) =>
    page.sections.map((section, index) => ({
      page,
      section,
      first: index === 0,
      title: plain(index === 0 ? page.title : section.label),
      text: index === 0 ? page.description + " " + section.text : section.text,
      above: plain(index === 0 ? page.section : page.title),
    })),
  );
  const plainText = entries.map((entry) => plain(entry.text));
  const known = new Set(entries.flatMap((entry) => words(`${entry.title} ${entry.text} ${entry.above}`)));

  /** The ways one typed word may stand in a guide. */
  function terms(word: string): Term[] {
    const list: Term[] = [{ letters: word, weight: 1 }];
    for (const other of meanings[word] ?? []) list.push({ letters: other, weight: 0.7 });
    if (word.length >= 4 && ![...known].some((one) => one.startsWith(word)))
      for (const one of known) if (oneMistake(word, one)) list.push({ letters: one, weight: 0.6 });
    return list;
  }

  return function search(query: string, limit = 20): Hit[] {
    const typed = words(query);
    const useful = typed.filter((word) => !small.has(word));
    const wanted = (useful.length ? useful : typed).map(terms);
    if (!wanted.length) return [];
    const whole = plain(query).trim();

    const found = entries.flatMap((entry, index) => {
      const text = plainText[index];
      let score = 0;
      for (const ways of wanted) {
        let best = 0;
        for (const { letters, weight } of ways) {
          if (startOf(entry.title, letters) >= 0)
            best = Math.max(best, weight * (words(entry.title).includes(letters) ? 12 : 10));
          else if (startOf(entry.above, letters) >= 0 && !entry.first) best = Math.max(best, weight * 3);
          if (startOf(text, letters) >= 0) best = Math.max(best, weight * (best ? best + 1 : 4));
        }
        if (!best) return [];
        score += best;
      }
      if (entry.title.startsWith(whole)) score += 8;
      if (startOf(text, whole) >= 0) score += 3;
      if (entry.first) score += 2;
      // Most people want to use Pitu. How it is made comes after that.
      if (later.has(entry.page.section)) score *= 0.5;
      return [{ entry, score, index }];
    });
    found.sort((a, b) => b.score - a.score || a.index - b.index);

    // A long guide must not push the others off the list.
    const taken = new Map<string, number>();
    const letters = wanted.flat().map((term) => term.letters);
    return found
      .filter(({ entry }) => {
        const count = taken.get(entry.page.path) ?? 0;
        taken.set(entry.page.path, count + 1);
        return count < 4;
      })
      .slice(0, limit)
      .map(({ entry, index }) => ({
        to: entry.page.path + (entry.first ? "" : "#" + entry.section.id),
        title: entry.first ? entry.page.title : entry.section.label,
        place: entry.first ? entry.page.section : entry.page.title,
        section: entry.page.section,
        snippet: snippet(entry.text, plainText[index], letters),
        page: entry.first,
      }));
  };
}

/** About a line and a half of the text, from a little before the first word that was found. */
function snippet(text: string, lower: string, letters: string[]): string {
  const places = letters.map((word) => startOf(lower, word)).filter((at) => at >= 0);
  const at = places.length ? Math.min(...places) : 0;
  let from = 0;
  if (at > 50) from = text.indexOf(" ", at - 40) + 1;
  const cut = text.slice(from, from + 150);
  return (from ? "… " : "") + (from + 150 < text.length ? cut.replace(/\s+\S*$/, " …") : cut);
}

/** Cuts a text into parts, and says which of them were searched for. */
export function mark(text: string, query: string): [string, boolean][] {
  const typed = words(query).filter((word, _, all) => !small.has(word) || all.every((one) => small.has(one)));
  const lower = plain(text);
  const parts: [string, boolean][] = [];
  let done = 0;
  while (done < text.length) {
    let at = -1;
    let length = 0;
    for (const word of typed.flatMap((one) => [one, ...(meanings[one] ?? [])])) {
      const place = startOf(lower, word, done);
      if (place >= 0 && (at < 0 || place < at || (place === at && word.length > length))) {
        at = place;
        length = word.length;
      }
    }
    if (at < 0) break;
    if (at > done) parts.push([text.slice(done, at), false]);
    parts.push([text.slice(at, at + length), true]);
    done = at + length;
  }
  if (done < text.length) parts.push([text.slice(done), false]);
  return parts;
}
