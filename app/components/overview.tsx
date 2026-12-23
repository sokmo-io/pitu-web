import type { ReactNode } from "react";
import { of, situations, summary, value, type Situation } from "~/data/compare";
import { Icon } from "./icons";
import "./bars.css";
import "./compare.css";

const { speed, memory } = situations;
const both = ["Pitu", "nginx"] as const;

/** One situation: who is ahead and by how much, in words, and two bars from zero with the measured figures. */
function Against({ situation, unit, heading: Heading }: { situation: Situation; unit?: string; heading: "h3" | "h4" }) {
  const { title, detail, figures, ahead, words } = situation;
  const top = Math.max(...both.map((server) => value(of(figures, server))));
  return (
    <li>
      <Heading>{title}</Heading>
      <p className="against-detail">{detail.replaceAll(" KB", "\u00a0KB")}</p>
      <p className={"against-words " + (ahead?.toLowerCase() ?? "level")}>
        {ahead && <span>{ahead} is ahead</span>} <strong>{words}</strong>
      </p>
      <dl>
        {both.map((server) => (
          <div key={server} className={server.toLowerCase()}>
            <dt>{server}</dt>
            <dd>
              <span className="track">
                <span className="bar" style={{ width: `${((value(of(figures, server)) / top) * 100).toFixed(2)}%` }} />
              </span>
              <span className={server === ahead ? "value lead" : "value"}>
                {of(figures, server)}
                {unit && <small> {unit}</small>}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

function Board({
  title,
  text,
  rows,
  unit,
  heading: Heading,
}: {
  title: string;
  text: string;
  rows: Situation[];
  unit?: string;
  heading: "h2" | "h3";
}) {
  return (
    <section className="chart against">
      <Heading>{title}</Heading>
      <p>{text}</p>
      <ul>
        {rows.map((situation) => (
          <Against key={situation.title} situation={situation} unit={unit} heading={Heading === "h2" ? "h3" : "h4"} />
        ))}
      </ul>
    </section>
  );
}

const count = (rows: Situation[]) =>
  both
    .map((server) => [server, rows.filter((row) => row.ahead === server).length] as const)
    .filter(([, n]) => n)
    .map(([server, n]) => `${server} is ahead in ${n}`)
    .join(", ") + ` of ${rows.length}`;

/** On the front page of a phone each board opens on a tap (front.css). */
function Fold({ folded, title, text, children }: { folded?: boolean; title: string; text: string; children: ReactNode }) {
  if (!folded) return children;
  return (
    <details className="fold">
      <summary>
        <strong>{title}</strong> {text}
        <Icon name="chevron" size={18} />
      </summary>
      {children}
    </details>
  );
}

export function Overview({ heading, folded }: { heading: "h2" | "h3"; folded?: boolean }) {
  return (
    <>
      <div className="overview">
        <Fold folded={folded} title="Speed" text={count(speed)}>
          <Board heading={heading} title="Speed" text="Requests answered in one second. Longer is better. The percentages compare the two round by round, so they can differ a little from the bars." rows={speed} />
        </Fold>
        <Fold folded={folded} title="Memory" text={count(memory)}>
          <Board heading={heading} title="Memory" text="Memory in use. Shorter is better. Each figure is the middle of several rounds." rows={memory} unit="MiB" />
        </Fold>
      </div>
      <p className="overview-note">
        Everything here is over HTTP/2, which browsers use on HTTPS sites. The connections come from a test program, not
        from visitors: “many” is 1,000, and “few” is {summary.few.connections} with {summary.few.streams} requests at a
        time in each.
      </p>
    </>
  );
}
