import { useRef } from "react";
import { best, format, type Chart, type Row } from "~/data/benchmark";
import { usePlayOnce } from "./seen";
import "./bars.css";
import "./compare.css";

function Head({ title, better }: { title: string; better: Row["better"] }) {
  return (
    <div className="chart-head">
      <h3>{title}</h3>
      <span>{better === "higher" ? "More is better" : "Less is better"}</span>
    </div>
  );
}

/**
 * Bars from zero. All rows of a chart have one unit and one scale, and every track has the same width,
 * so any two bars can be compared. Each figure is in the text, so nothing depends on colour.
 */
export function Bars({ title, rows, servers }: Chart & { servers: string[] }) {
  const chart = useRef<HTMLElement>(null);
  usePlayOnce(chart, 0.4);
  const top = Math.max(...rows.flatMap(({ row }) => row.figures.map((figure) => figure?.median ?? 0)));
  return (
    <section className="chart surface" ref={chart}>
      <Head title={title} better={rows[0].row.better} />
      {rows.map(({ label, row }) => (
        <div className="chart-group" key={row.measure}>
          {label && <h4>{label}</h4>}
          <dl>
            {row.figures.map(
              (figure, i) =>
                figure && (
                  <div key={servers[i]} className={i === 0 ? "ours" : undefined}>
                    <dt>{servers[i]}</dt>
                    <dd>
                      <span className="track">
                        <span className="bar" style={{ width: `${(figure.median / top) * 100}%` }} />
                      </span>
                      <span className={best(row) === i ? "value lead" : "value"}>
                        {format(figure.median, row)}
                        {row.unit && <small> {row.unit}</small>}
                      </span>
                    </dd>
                  </div>
                ),
            )}
          </dl>
        </div>
      ))}
      {rows.map(
        ({ row }) =>
          row.note && (
            <p className="chart-note" key={row.measure}>
              {row.note}
            </p>
          ),
      )}
    </section>
  );
}

/** One mark for each failed request. */
export function Failures({ title, row, servers }: { title: string; row: Row; servers: string[] }) {
  return (
    <section className="chart surface">
      <Head title={title} better="lower" />
      <dl className="failures">
        {row.figures.map(
          (figure, i) =>
            figure && (
              <div key={servers[i]} className={i === 0 ? "ours" : undefined}>
                <dt>{servers[i]}</dt>
                <dd>
                  <span className="slips" aria-hidden="true">
                    {Array.from({ length: figure.median }, (_, slip) => (
                      <i key={slip} />
                    ))}
                  </span>
                  <span className={best(row) === i ? "value lead" : "value"}>{figure.median}</span>
                </dd>
              </div>
            ),
        )}
      </dl>
      <p className="chart-note">{row.note} Each mark is one failed request.</p>
    </section>
  );
}
