import type { CSSProperties } from "react";
import { reloadCase, value, type Server, type Versus } from "~/data/compare";

const pair = ["Pitu", "nginx"] as const;

/** Two bars from the same start, so the longer one is the larger figure. The words say who is better. */
function Test({ title, detail, figures, ahead, words }: Versus) {
  const longest = Math.max(...pair.map((name) => value(figures[name]![0])));
  return (
    <li
      className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2.5 py-4
        lg:grid-cols-[27%_minmax(0,1fr)_190px] lg:items-center lg:gap-x-8 lg:gap-y-0 lg:py-4.5"
    >
      <p className="leading-[1.4]">
        <strong className="block font-[550]">{title}</strong>{" "}
        <small className="text-[15px] text-fg-subtle">{detail}</small>
      </p>
      <dl className="grid gap-1 max-lg:col-span-full max-lg:row-start-2">
        {pair.map((name) => (
          <div
            key={name}
            className="grid grid-cols-[52px_minmax(0,1fr)] items-center leading-6 text-fg-muted"
          >
            <dt>{name}</dt>
            <dd className={`flex items-center gap-2.5 ${ahead === name ? "font-semibold text-fg" : ""}`}>
              {/* The figure beside the longest bar keeps its place, so both bars have the same scale. */}
              <i
                className={`h-4.5 w-[calc((100%-76px)*var(--share))] min-w-0.5 flex-none rounded-r-sm forced-color-adjust-none
                  ${name === "Pitu" ? "bg-brand" : "bg-fg-subtle"}`}
                style={{ "--share": (value(figures[name]![0]) / longest).toFixed(3) } as CSSProperties}
              />
              {figures[name]![0]}
            </dd>
          </div>
        ))}
      </dl>
      <p className={`text-right leading-[1.4] ${ahead ? "font-semibold" : "text-fg-subtle"}`}>
        {ahead ? `${ahead} ${words}` : "No clear difference"}
      </p>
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
    <div className="grid gap-[clamp(44px,5vw,64px)]" role="group" aria-label={label}>
      {groups.map(({ title, unit, better, rows }) => (
        <section key={title} aria-label={title}>
          <p className="flex flex-wrap items-baseline gap-x-2.5 border-b border-line-strong pb-3 leading-[1.4]">
            <strong className="text-[20px] font-semibold tracking-[-0.02em]">{title}</strong>{" "}
            <small className="text-[15px] text-fg-subtle">{unit}</small>
            <span className="ml-auto text-[15px] max-sm:basis-full">{better} is better</span>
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
  const fills = {
    kept: server === "Pitu" ? "fill-brand" : "fill-fg-subtle",
    gone: "fill-none stroke-fg-subtle [stroke-width:0.8]",
  };
  return (
    <svg
      className={`h-auto w-full ${columns === 40 ? "sm:hidden" : "max-sm:hidden"}`}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <defs>
        {Object.entries(fills).map(([kind, look]) => (
          <pattern key={kind} id={`${id}-${kind}`} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect x="1.2" y="1.2" width="3.6" height="3.6" className={look} />
          </pattern>
        ))}
      </defs>
      {gone < 1000 && (
        <path fill={`url(#${id}-kept)`} d={`M${rest} ${rows}H${width}V${height}H0V${rows + 6}H${rest}z`} />
      )}
      {gone > 0 && <path fill={`url(#${id}-gone)`} d={`M0 0H${width}V${rows}H${rest}V${rows + 6}H0z`} />}
    </svg>
  );
}

const reload = reloadCase("HTTP/2", "reopened");

/** What a reload does to clients that stay connected. */
export function Reloads() {
  return (
    <div className="grid gap-7">
      {(["Pitu", "nginx"] as const).map((server) => {
        const closed = value(reload.servers[server]![0]);
        return (
          <figure key={server}>
            <figcaption className="mb-2 flex justify-between text-fg-muted">
              <strong className="font-semibold text-fg">{server}</strong>
              <span>
                <b className="font-semibold text-fg">{reload.servers[server]![0]}</b> closed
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
