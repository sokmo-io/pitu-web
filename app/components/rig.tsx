import type { ReactNode } from "react";
import { fact, system } from "~/data/compare";

const note = "text-[15px] text-fg-subtle";

function Place({
  name,
  on,
  server,
  children,
}: {
  name: string;
  on: string;
  server?: boolean;
  children?: ReactNode;
}) {
  return (
    <li
      className={`grid min-h-19 content-center justify-items-center gap-0.5 rounded-lg border bg-raised p-3 text-center
        md:min-h-29 md:p-4 ${server ? "border-brand" : "border-line-strong"}`}
    >
      <strong className="text-[17px] font-semibold tracking-[-0.015em]">{name}</strong>
      <span className={note}>{on}</span>
      {children && <small className={note}>{children}</small>}
    </li>
  );
}

/** An arrow with a word beside it: to the right, and on a phone downwards. */
function Arrow({ children }: { children: string }) {
  return (
    <li
      className="relative flex h-8.5 w-px items-center justify-self-center bg-fg-subtle text-[14px] leading-none text-fg-muted
        after:absolute after:-right-0.75 after:bottom-px after:size-1.5 after:rotate-135 after:border-t-[1.5px]
        after:border-r-[1.5px] after:border-fg-subtle
        md:h-px md:w-auto md:items-end md:justify-center md:justify-self-stretch md:after:-top-0.75 md:after:right-px md:after:bottom-auto
        md:after:rotate-45"
    >
      <span className="pl-3.5 whitespace-nowrap md:pb-2 md:pl-0">{children}</span>
    </li>
  );
}

/** How the test is built: one server, its two processors, and what runs on each. */
export function Rig() {
  return (
    <figure className="rounded-[10px] border border-line-strong bg-panel px-4.5 pt-4.5 pb-5 md:px-7 md:pt-6 md:pb-8">
      <figcaption className={`flex flex-wrap gap-x-6 gap-y-1 ${note}`}>
        <strong className="font-semibold text-fg">One shared server</strong>
        <span>{system()}</span>
        <span>{fact("Processors")} processors</span>
        <span>{fact("Memory")} memory</span>
      </figcaption>
      <ol
        className="mt-4 grid items-center md:mt-6
          md:grid-cols-[minmax(0,1fr)_minmax(60px,0.5fr)_minmax(0,1.3fr)_minmax(60px,0.5fr)_minmax(0,1fr)]"
      >
        <Place name="Test program" on="Processor 2" />
        <Arrow>HTTPS</Arrow>
        <Place name="Web server" on="Processor 1" server>
          Pitu, nginx, Apache or Caddy
        </Place>
        <Arrow>HTTP</Arrow>
        <Place name="Application" on="Processor 2" />
      </ol>
    </figure>
  );
}
