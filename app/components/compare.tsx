import type { ReactNode } from "react";
import { Icon } from "~/components/icons";
import { servers, type Figures } from "~/data/compare";

/** Tables that are closed until somebody opens them, one below the other. */
export function ClosedList({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`divide-y divide-line border-y border-line-strong ${className}`}>{children}</div>;
}

/** A table that opens on request, without JavaScript. */
export function Closed({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count?: string;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      className="group motion-safe:details-content:grid
        motion-safe:details-content:transition-[grid-template-rows,content-visibility]
        motion-safe:details-content:transition-discrete motion-safe:details-content:duration-240
        motion-safe:details-content:ease-(--ease) motion-safe:details-content:[grid-template:0fr/minmax(0,1fr)]
        motion-safe:open:details-content:grid-rows-[1fr]"
    >
      <summary className="relative flex min-h-13.5 list-none flex-wrap items-center gap-x-3 py-2.5 pr-7.5 focus-visible:rounded-md sm:min-h-15 [&::-webkit-details-marker]:hidden">
        <h3 className="text-[18px] font-semibold tracking-[-0.02em]">{title}</h3>
        {count && <span className="text-[15px] text-fg-subtle">{count}</span>}
        <Icon
          name="chevron"
          size={18}
          className="absolute top-[calc(50%-9px)] right-0 text-fg-subtle transition-[rotate] duration-240 ease-(--ease) group-open:rotate-90"
        />
      </summary>
      <div className="min-h-0 overflow-hidden">
        <div className="pb-5">{children}</div>
      </div>
    </details>
  );
}

/** What the reader of a table should know first. */
export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2.5 max-w-[76ch] text-[15px] leading-[1.6] text-pretty text-fg-muted">{children}</p>
  );
}

/** The look of a table with lines between its rows. */
export const table = {
  scroll: "overflow-x-auto overscroll-x-contain",
  whole: "w-full text-left",
  top: "border-b border-line-strong",
  column: "pr-5 pb-2.5 align-top text-[14px] leading-[1.45] font-medium text-fg-subtle last:pr-0",
  rows: "divide-y divide-line",
  row: "py-3.25 pr-5 align-top leading-[1.45] font-[550]",
  cell: "py-3.25 pr-5 align-top leading-[1.45] text-fg-muted last:pr-0",
};

export interface TableRow {
  name: string;
  note?: string;
  /** Better than all others in every round. */
  best?: string | null;
  figures: Figures;
  /** A figure in front of the others, such as the p50. */
  before?: Figures;
}

/** The figures of one table: the middle, then the lowest and the highest round. */
export function FigureTable({
  label,
  first,
  rows,
  columns = servers,
}: {
  label: string;
  first: string;
  rows: TableRow[];
  columns?: string[];
}) {
  return (
    <section className={table.scroll} aria-label={label} tabIndex={0}>
      <table className={`${table.whole} max-md:block`}>
        <thead className="max-md:sr-only">
          <tr className={table.top}>
            <th scope="col" className={table.column}>
              {first}
            </th>
            {columns.map((column) => (
              <th scope="col" key={column} className={table.column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={`${table.rows} max-md:block`}>
          {rows.map(({ name, note, best, figures, before }, i) => (
            <tr key={i} className="max-md:block max-md:py-3.5">
              <th
                scope="row"
                className={`${table.row} max-md:mb-1.5 max-md:block max-md:p-0 max-md:text-[15px]`}
              >
                {name}
                {note && <span className="mt-0.75 block text-[14px] font-normal text-fg-subtle">{note}</span>}
              </th>
              {columns.map((column) => {
                const [middle, low, high] = figures[column] ?? ["Not counted"];
                return (
                  <td
                    key={column}
                    data-server={column}
                    className={`${table.cell} w-[16.5%] max-md:grid max-md:min-h-6.5 max-md:w-auto
                      max-md:grid-cols-[60px_minmax(0,1fr)_auto] max-md:items-center max-md:gap-2 max-md:p-0
                      max-md:before:text-[14px] max-md:before:text-fg-subtle max-md:before:content-[attr(data-server)]`}
                  >
                    <span
                      className={`whitespace-nowrap text-fg md:mr-2.5 md:text-[18px] ${column === best ? "font-[640]" : ""}`}
                    >
                      {before?.[column] && <span className="font-normal">{before[column][0]} / </span>}
                      {middle}
                    </span>
                    {high && low !== high && (
                      <span className="text-[13px] text-fg-subtle md:mt-0.75 md:block md:text-[14px]">
                        {low} to {high}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
