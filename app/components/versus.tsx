import type { CSSProperties } from "react";
import { reloadCase, value, type Server, type Versus } from "~/data/compare";
import "./versus.css";

/** How far a bar goes. Even steps for even factors: twice as good is as far from the middle on both sides. */
const along = (factor: number, longest: number) => (Math.log(factor) / Math.log(longest)).toFixed(3);

/** Who is better and by how much. The bar leaves the middle towards the better server, so it needs no colour. */
function Bar({ ahead, factor, words, longest }: Versus & { longest: number }) {
  if (!ahead) return <span className="versus-even">No clear difference</span>;
  return (
    <span className={ahead === "Pitu" ? "versus-bar right" : "versus-bar left"}>
      <span className="sr-only">{ahead} is better: </span>
      <i style={{ "--along": along(factor, longest) } as CSSProperties} />
      <b>{words}</b>
    </span>
  );
}

export function VersusChart({ label, groups }: { label: string; groups: { title: string; unit: string; rows: Versus[] }[] }) {
  const won = groups.flatMap(({ rows }) => rows).filter(({ ahead }) => ahead);
  const longest = Math.max(4, ...won.map(({ factor }) => factor));
  const words = Math.max(...won.map((row) => row.words.length));
  return (
    <table className="versus" style={{ "--words": `${words * 9 + 26}px` } as CSSProperties}>
      <caption className="sr-only">{label}</caption>
      <thead>
        <tr>
          <th scope="col">
            <span className="sr-only">Test</span>
          </th>
          <th scope="col">nginx</th>
          <th scope="col" className="versus-sides">
            <span className="sr-only">Difference</span>
            <span aria-hidden="true">nginx is better</span>
            <span aria-hidden="true">Pitu is better</span>
          </th>
          <th scope="col">Pitu</th>
        </tr>
      </thead>
      {groups.map(({ title, unit, rows }) => (
        <tbody key={title}>
          <tr className="versus-group">
            <th scope="rowgroup" colSpan={4}>
              {title}
              <span className="sr-only">, </span> <small>{unit}</small>
            </th>
          </tr>
          {rows.map((row) => (
            <tr key={row.title + row.detail}>
              <th scope="row">
                {row.title}
                <span className="sr-only">, </span> <small>{row.detail}</small>
              </th>
              <td className={row.ahead === "nginx" ? "figure lead" : "figure"}>{row.figures.nginx![0]}</td>
              <td className="versus-way">
                <Bar {...row} longest={longest} />
              </td>
              <td className={row.ahead === "Pitu" ? "figure lead" : "figure"}>{row.figures.Pitu![0]}</td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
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
