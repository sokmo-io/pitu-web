import type { ReactNode } from "react";
import { Icon } from "~/components/icons";
import { servers, type Figures } from "~/data/compare";
import "./compare.css";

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
    <details id={id}>
      <summary>
        <h3>{title}</h3>
        {count && <span>{count}</span>}
        <Icon name="chevron" size={18} />
      </summary>
      <div className="closed-body">
        <div>{children}</div>
      </div>
    </details>
  );
}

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
    <section className="table-scroll" aria-label={label} tabIndex={0}>
      <table className="four">
        <thead>
          <tr>
            <th scope="col">{first}</th>
            {columns.map((column) => (
              <th scope="col" key={column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, note, best, figures, before }, i) => (
            <tr key={i}>
              <th scope="row">
                {name}
                {note && <span className="range">{note}</span>}
              </th>
              {columns.map((column) => {
                const [middle, low, high] = figures[column] ?? ["Not counted"];
                return (
                  <td key={column} data-server={column}>
                    <span className={column === best ? "figure lead" : "figure"}>
                      {before?.[column] && <span className="before">{before[column][0]} / </span>}
                      {middle}
                    </span>
                    {high && low !== high && (
                      <span className="range">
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
