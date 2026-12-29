import { ahead, memoryCase, of, ofNginx, reload, speedCase, value, type Figure } from "~/data/compare";

const both = ["Pitu", "nginx"] as const;
interface Row {
  title: string;
  detail: string;
  unit?: string;
  figures: Figure[];
  winner?: (typeof both)[number];
}

function requests(title: string, answer: string, few: boolean): Row {
  const found = speedCase("HTTP/2", answer, few);
  const streams = found.streams === "1" ? "" : ` with ${found.streams} requests each`;
  return {
    title: "Requests a second, " + title,
    detail: `${answer}, ${found.connections} HTTP/2 connections${streams}`,
    figures: found.requests,
    winner: ahead(Number(found.pituOfNginx[0]), "higher"),
  };
}
function less(title: string, detail: string, figures: Figure[], unit?: string): Row {
  return { title, detail, unit, figures, winner: ahead(ofNginx(figures), "lower") };
}

const groups: { server: (typeof both)[number]; rows: Row[] }[] = [
  {
    server: "Pitu",
    rows: [
      less("Memory at rest", "One site, no connection", memoryCase("none").now, "MiB"),
      less("Memory with open connections", "1,000 quiet HTTP/1.1 connections", memoryCase("quiet-1").now, "MiB"),
      requests("large answers", "100 KB", true),
      less("Connections closed by ten reloads", "100 HTTP/1.1 clients that stay connected", reload("Connections closed, HTTP/1.1")),
    ],
  },
  {
    server: "nginx",
    rows: [
      requests("small answers", "1 KB", false),
      less("Memory under full load", "100 KB, 1,000 HTTP/1.1 connections", memoryCase("busy-h1").now, "MiB"),
    ],
  },
];
// The headings name a winner. A new run that changes one, or in which both are level, stops the build.
for (const { server, rows } of groups)
  for (const { title, winner } of rows)
    if (winner !== server) throw new Error("The front page names another winner than the run: " + title);

function Figures({ title, detail, unit, figures, winner }: Row) {
  const top = Math.max(...both.map((server) => value(of(figures, server))));
  return (
    <div className="measure">
      <h4>
        {title} <small>{detail}</small>
      </h4>
      <dl>
        {both.map((server) => (
          <div key={server} className={`${server.toLowerCase()}${server === winner ? " ahead" : ""}`}>
            <dt>{server}</dt>
            <dd>
              <span className="measure-track">
                <i style={{ width: `${((value(of(figures, server)) / top) * 100).toFixed(1)}%` }} />
              </span>
              <span>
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

export function Measured() {
  return groups.map(({ server, rows }) => (
    <section key={server} className="measured">
      <h3>{server} does better</h3>
      <div>
        {rows.map((row) => (
          <Figures key={row.title} {...row} />
        ))}
      </div>
    </section>
  ));
}
