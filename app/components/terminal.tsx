import { highlighted } from "./code";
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

/** Two files or terminals in one frame, with one line between them. */
export function Panes({
  stacked,
  className = "",
  children,
}: {
  /** One above the other on a wide page too. */
  stacked?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const wide = stacked ? "" : "lg:grid-cols-2 lg:divide-x lg:divide-y-0";
  return (
    <div
      className={`grid grid-cols-1 divide-y divide-line rounded-[10px] border border-line bg-panel ${wide} ${className}`}
    >
      {children}
    </div>
  );
}

/** A file or a terminal, with its name above it. */
export function Pane({
  name,
  className = "",
  children,
}: {
  name: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="px-4.5 pt-4 text-[14px] leading-[1.6] text-fg-subtle lg:px-6">{name}</p>
      {children}
    </div>
  );
}

/** What stands in a pane. Long lines wrap on a narrow page. */
export function Printed({ large, children }: { large?: boolean; children: ReactNode }) {
  return (
    <pre
      tabIndex={0}
      className={`overflow-x-auto overscroll-x-contain px-4.5 text-[13px] leading-[1.8] wrap-normal max-lg:whitespace-pre-wrap
        lg:px-6 [&_code]:text-[length:inherit] ${highlighted} ${large ? "pt-3 pb-5.5 lg:text-[15px]" : "pt-3.5 pb-6.5 lg:text-[14px]"}`}
    >
      {children}
    </pre>
  );
}

/** The colours are ours, Pitu prints none. What was added or worked, what changes, where a mistake is, and the values. */
const colours: [string, RegExp][] = [
  ["text-accent", /^(?:Added|HTTP\/2 200)/],
  ["text-warn", /\bchange[sd]\b/],
  ["text-bad", /^[\w.-]+:\d+:\d+/],
  ["text-fg", /[\w-]+(?:\.[a-z]\w*)+|(?<![\w-])\d+\b/],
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

export function Terminal({ runs, large }: { runs: Run[]; large?: boolean }) {
  return (
    <Printed large={large}>
      {runs.map(({ command, output }) => (
        <code key={command} className="block text-fg-muted not-first:mt-[1.8em]">
          <span className="text-fg-subtle select-none">$ </span>
          <b className="font-medium text-fg">{command}</b>
          {"\n"}
          {coloured(output)}
          {"\n"}
        </code>
      ))}
    </Printed>
  );
}
