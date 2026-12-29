import type { ReactNode } from "react";

/** One command and what it printed. */
export interface Run {
  command: string;
  output: string;
}

/**
 * What Pitu 0.0.2 printed on Ubuntu 24.04 on 29 December 2026, for the file beside it, a Laravel application and
 * PHP-FPM 8.5. Only the date header of curl is left out. Record it again when one of these lines changes in Pitu.
 */
export const answer: Run[] = [
  {
    command: "curl --head https://example.com/",
    output: "HTTP/2 200\ncontent-type: text/html; charset=utf-8\ncache-control: no-cache, private",
  },
];
export const plan: Run[] = [
  {
    command: "pitu plan pitu.toml next.toml",
    output:
      "Added name docs.example.com. It serves site docs.example.com.\nAdded site docs.example.com on port 8002.\nSite example.com changed.\n  php.processes changes from 8 to 12.",
  },
];
export const mistake: Run[] = [
  {
    command: "pitu --check broken.toml",
    output: "broken.toml:16:8: Site 3: choose a port between 1 and 65535.",
  },
];

/** A file or a terminal, with its name above it. Two of them share one frame. */
export function Pane({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="pane">
      <p className="pane-name">{name}</p>
      {children}
    </div>
  );
}

/** The colours are ours, Pitu prints none. What was added or worked, what changes, where a mistake is, and the values. */
const colours: [string, RegExp][] = [
  ["good", /^(?:Added|HTTP\/2 200)/],
  ["changes", /\bchange[sd]\b/],
  ["mistake", /^[\w.-]+:\d+:\d+/],
  ["value", /[\w-]+(?:\.[a-z]\w*)+|(?<![\w-])\d+\b/],
];
const anyColour = new RegExp(colours.map(([, { source }]) => `(${source})`).join("|"), "gm");

function coloured(output: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of output.matchAll(anyColour)) {
    const [name] = colours[match.slice(1).findIndex((group) => group !== undefined)];
    parts.push(
      output.slice(end, match.index),
      <span key={match.index} className={name}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  return [...parts, output.slice(end)];
}

export function Terminal({ runs }: { runs: Run[] }) {
  return (
    <pre tabIndex={0}>
      {runs.map(({ command, output }) => (
        <code key={command}>
          <span className="prompt">$ </span>
          <b>{command}</b>
          {"\n"}
          {coloured(output)}
          {"\n"}
        </code>
      ))}
    </pre>
  );
}
