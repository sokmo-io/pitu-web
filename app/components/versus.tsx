import type { CSSProperties } from "react";
import { reloadCase, value, type Server, type Versus } from "~/data/compare";
import "./versus.css";

const pair = ["Pitu", "nginx"] as const;

/** Two bars from the same start, so the longer one is the larger figure. The words say who is better. */
function Test({ title, detail, figures, ahead, words }: Versus) {
  const longest = Math.max(...pair.map((name) => value(figures[name]![0])));
  return (
    <li>
      <p className="versus-test">
        <strong>{title}</strong> <small>{detail}</small>
      </p>
      <dl>
        {pair.map((name) => (
          <div key={name} className={name === "Pitu" ? "versus-bar own" : "versus-bar"}>
            <dt>{name}</dt>
            <dd className={ahead === name ? "lead" : undefined}>
              <i style={{ "--share": (value(figures[name]![0]) / longest).toFixed(3) } as CSSProperties} />
              {figures[name]![0]}
            </dd>
          </div>
        ))}
      </dl>
      <p className={ahead ? "versus-result" : "versus-result even"}>{ahead ? `${ahead} ${words}` : "No clear difference"}</p>
    </li>
  );
}

export interface Group {
  title: string;
  unit: string;
  /** Which bar is the better one. */
  better: "Longer" | "Shorter";
  rows: Versus[];
}

export function VersusChart({ label, groups }: { label: string; groups: Group[] }) {
  return (
    <div className="versus" role="group" aria-label={label}>
      {groups.map(({ title, unit, better, rows }) => (
        <section key={title} aria-label={title}>
          <p className="versus-group">
            <strong>{title}</strong> <small>{unit}</small>
            <span>{better} is better</span>
          </p>
          <ul>
            {rows.map((row) => (
              <Test key={row.title + row.detail} {...row} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** One square for each client and each reload. A full one is a connection that stayed open. */
function Squares({ server, closed, columns }: { server: Server; closed: number; columns: number }) {
  const id = `squares-${server}-${columns}`;
  const height = (1000 / columns) * 6;
  const gone = Math.min(closed, 1000);
  const [rows, rest] = [Math.floor(gone / columns) * 6, (gone % columns) * 6];
  const width = columns * 6;
  return (
    <svg className={`squares ${server} of-${columns}`} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        {["kept", "gone"].map((kind) => (
          <pattern key={kind} id={`${id}-${kind}`} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect x="1.2" y="1.2" width="3.6" height="3.6" className={kind} />
          </pattern>
        ))}
      </defs>
      {gone < 1000 && <path fill={`url(#${id}-kept)`} d={`M${rest} ${rows}H${width}V${height}H0V${rows + 6}H${rest}z`} />}
      {gone > 0 && <path fill={`url(#${id}-gone)`} d={`M0 0H${width}V${rows}H${rest}V${rows + 6}H0z`} />}
    </svg>
  );
}

const reload = reloadCase("HTTP/2", "reopened");

/** What a reload does to clients that stay connected. */
export function Reloads() {
  return (
    <div className="reloads">
      {(["Pitu", "nginx"] as const).map((server) => {
        const closed = value(reload.servers[server]![0]);
        return (
          <figure key={server}>
            <figcaption>
              <strong>{server}</strong>
              <span>
                <b>{reload.servers[server]![0]}</b> closed
              </span>
            </figcaption>
            {/* The same 1,000 squares, in a shape for each width. */}
            {[100, 40].map((columns) => (
              <Squares key={columns} server={server} closed={closed} columns={columns} />
            ))}
          </figure>
        );
      })}
    </div>
  );
}
