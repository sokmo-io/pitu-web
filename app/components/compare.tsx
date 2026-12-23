import type { ReactNode } from "react";
import { Icon } from "~/components/icons";
import { best, of, servers, value, type Figure, type Group } from "~/data/compare";
import "./bars.css";
import "./compare.css";

/** A square in the colour of the server, always beside its name. */
export function ServerName({ name }: { name: string }) {
  return (
    <span className={"server " + name.toLowerCase()}>
      <i aria-hidden="true" />
      {name}
    </span>
  );
}

/**
 * One bar for each server, from zero, with the name before it and the figure after it. The groups of a chart
 * share one scale. The thin line goes from the lowest to the highest round.
 */
export function CompareBars({
  title,
  better,
  unit,
  groups,
  children,
}: {
  title: string;
  better: "higher" | "lower";
  unit?: string;
  groups: Group[];
  children?: ReactNode;
}) {
  const top = Math.max(...groups.flatMap((g) => g.figures.flatMap((f) => f.map(value))));
  const share = (figure: string) => `${((value(figure) / top) * 100).toFixed(2)}%`;
  return (
    <section className="chart versus">
      <div className="chart-head">
        <h3>{title}</h3>
        <span>{better === "higher" ? "More is better" : "Less is better"}</span>
      </div>
      <div className="chart-groups">
        {groups.map(({ label, figures }) => {
          const lead = best(figures, better);
          return (
            <div className="chart-group" key={label ?? title}>
              {label && <h4>{label}</h4>}
              <dl>
                {servers.map((server, i) => {
                  const [middle, low, high] = figures[i];
                  return (
                    <div key={server} className={server.toLowerCase()}>
                      <dt>
                        <ServerName name={server} />
                      </dt>
                      <dd>
                        <span className="track">
                          {value(middle) > 0 && <span className="bar" style={{ width: share(middle) }} />}
                          {high && low !== high && (
                            <svg className="spread" aria-hidden="true">
                              <line x1={share(low)} x2={share(high)} y1="50%" y2="50%" />
                            </svg>
                          )}
                        </span>
                        <span className={server === lead ? "value lead" : "value"}>
                          {middle}
                          {unit && <small> {unit}</small>}
                        </span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          );
        })}
      </div>
      {children}
    </section>
  );
}

export interface Choice {
  name: string;
  legend: string;
  options: { value: string; label: string }[];
  chosen: string;
  /** This choice belongs to one value of the choice before it, and is out of sight for the others. */
  state?: string;
}

/** Plain radio buttons. The style sheet shows the chart that fits them, so this works without JavaScript. */
export function Choices({ choices }: { choices: Choice[] }) {
  return (
    <div className="choices">
      {choices.map(({ name, legend, options, chosen, state }) => (
        <fieldset key={name} data-state={state}>
          <legend>{legend}</legend>
          <div>
            {options.map((option) => (
              <label key={option.value}>
                <input type="radio" name={name} value={option.value} defaultChecked={option.value === chosen} />
                <span>{option.label.replaceAll(" KB", "\u00a0KB")}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export function Verdict({ lead, text }: { lead: string; text: string }) {
  return (
    <p className="verdict">
      <strong>{lead}</strong> {text}
    </p>
  );
}

/** Two servers beside each other: a bar and a figure for each. */
export function Pair({
  what,
  unit,
  figures,
  first,
}: {
  what: ReactNode;
  unit?: string;
  figures: Figure[];
  first: "Pitu" | "nginx";
}) {
  const both = [first, first === "Pitu" ? "nginx" : "Pitu"] as const;
  const top = Math.max(...both.map((server) => value(of(figures, server))));
  return (
    <div className="pair">
      <h3>{what}</h3>
      <dl>
        {both.map((server) => (
          <div key={server} className={server.toLowerCase()}>
            <dt>{server}</dt>
            <dd>
              <span className="track">
                {value(of(figures, server)) > 0 && (
                  <span
                    className="bar"
                    style={{ width: `${((value(of(figures, server)) / top) * 100).toFixed(2)}%` }}
                  />
                )}
              </span>
              <span className={server === first ? "value lead" : "value"}>
                {of(figures, server)}
                {unit && <small> {unit}</small>}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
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
    <details id={id}>
      <summary>
        <h3>{title}</h3>
        {count && <span>{count}</span>}
        <Icon name="chevron" size={18} />
      </summary>
      <div>{children}</div>
    </details>
  );
}

/** The figures of one table: the middle, and below it the lowest and the highest round. */
export function FigureTable({
  label,
  first,
  rows,
}: {
  label: string;
  first: string;
  rows: { name: string; note?: string; better?: "higher" | "lower"; figures: Figure[]; before?: Figure[] }[];
}) {
  return (
    <>
      <p className="table-note">
        The middle of the rounds, with the lowest and the highest beside it. The best of each row is bold.
      </p>
      <section className="table-scroll" aria-label={label} tabIndex={0}>
        <table className="four">
          <thead>
            <tr>
              <th scope="col">{first}</th>
              {servers.map((server) => (
                <th scope="col" key={server}>
                  <ServerName name={server} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ name, note, better, figures, before }) => {
              const lead = better && best(figures, better);
              return (
                <tr key={name}>
                  <th scope="row">
                    {name}
                    {note && <span className="range">{note}</span>}
                  </th>
                  {servers.map((server, i) => {
                    const [middle, low, high] = figures[i];
                    return (
                      <td key={server} data-server={server} className={server.toLowerCase()}>
                        <span className={server === lead ? "figure lead" : "figure"}>
                          {before && <span className="before">{before[i][0]} / </span>}
                          {middle}
                        </span>
                        {high && (
                          <span className="range">
                            {low} to {high}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </>
  );
}
