import type { ReactNode } from "react";
import { Link } from "react-router";
import { Pair } from "~/components/compare";
import { best, memoryCase, of, overviews, reload, run, speed as cases, speedCase, value, type Figure } from "~/data/compare";
import { longDate } from "~/docs/library";
import { Icon } from "./icons";

const speed = overviews.speed;
const ahead = speed.filter((row) => row.ahead === "Pitu").length;
const closed = reload("Connections closed, HTTP/1.1");
const empty = memoryCase("none").now;
const load = memoryCase("busy-1");
const largest = memoryCase("busy-h1").now;
const many = speedCase("HTTP/2", "1 KB", false);

const sooner = cases
  .filter((c) => !c.few)
  .every(({ waiting: [pitu, nginx] }) => value(nginx.p50[0]) < value(pitu.p50[0]));
// The words of this block name a winner. A new run that changes one stops the build.
for (const [figures, better, winner] of [
  [closed, "lower", "Pitu"],
  [empty, "lower", "Pitu"],
  [load.later!, "lower", "Pitu"],
  [load.now, "lower", "nginx"],
  [largest, "lower", "nginx"],
  [many.requests, "higher", "nginx"],
] as const)
  if (!sooner || best(figures, better) !== winner)
    throw new Error("The numbers on the front page have another winner now.");

/** One column for each case. It grows up from nginx where Pitu answers more, and down where it answers fewer. */
function Cases() {
  const scale = 0.92;
  return (
    <svg className="cases-chart" viewBox="0 0 200 64" preserveAspectRatio="xMinYMid" aria-hidden="true">
      {speed.map(({ percent, ahead, name, detail }, i) => {
        const height = Math.abs(percent - 100) * scale;
        return (
          <rect
            key={name + detail}
            className={ahead?.toLowerCase() ?? "level"}
            x={i * 25.6}
            y={percent > 100 ? 44 - height : 45.5}
            width="20"
            height={height.toFixed(1)}
            rx="2.5"
          />
        );
      })}
      <path d="M0 44.75H200" />
    </svg>
  );
}

function Two({ figures, unit = "" }: { figures: Figure[]; unit?: string }) {
  const top = Math.max(value(of(figures, "Pitu")), value(of(figures, "nginx")));
  return (
    <dl className="two">
      {(["Pitu", "nginx"] as const).map((server) => (
        <div key={server} className={server.toLowerCase()}>
          <dt>{server}</dt>
          <dd>
            <span className="track">
              {value(of(figures, server)) > 0 && (
                <span className="bar" style={{ width: `${((value(of(figures, server)) / top) * 100).toFixed(1)}%` }} />
              )}
            </span>
            {of(figures, server)}
            {unit}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Two measured moments: under full load, and one minute later. Pitu starts above nginx and ends far below it. */
function After() {
  const y = (figures: Figure[], server: "Pitu" | "nginx") => 60 - value(of(figures, server)) * 0.8;
  return (
    <div className="after">
      <svg viewBox="0 0 200 64" preserveAspectRatio="none" aria-hidden="true">
        {(["nginx", "Pitu"] as const).map((server) => (
          <g key={server} className={server.toLowerCase()}>
            <path d={`M4 ${y(load.now, server)}L196 ${y(load.later!, server)}`} />
            <path className="dots" d={`M4 ${y(load.now, server)}h0M196 ${y(load.later!, server)}h0`} />
          </g>
        ))}
      </svg>
      <p>
        <span className="nginx">
          nginx <strong>{of(load.later!, "nginx")}</strong>
        </span>
        <span className="pitu">
          Pitu <strong>{of(load.later!, "Pitu")}</strong>
        </span>
      </p>
    </div>
  );
}

const cards: { figure: ReactNode; title: string; text: string; to: string; source: string; chart: ReactNode }[] = [
  {
    figure: (
      <>
        {ahead} <small>of {speed.length}</small>
      </>
    ),
    title: "speed cases ahead of nginx",
    text: "One is level, and nginx is ahead in one.",
    to: "/benchmarks#requests",
    source: "Speed",
    chart: <Cases />,
  },
  {
    figure: of(closed, "Pitu"),
    title: "connections closed by ten reloads",
    text: "100 clients stay connected while the file changes.",
    to: "/benchmarks#reloads",
    source: "Reloads",
    chart: <Two figures={closed} />,
  },
  {
    figure: (
      <>
        {of(empty, "Pitu")} <small>MiB</small>
      </>
    ),
    title: "of memory at rest",
    text: "One site, and no connection.",
    to: "/benchmarks#memory",
    source: "Memory",
    chart: <Two figures={empty} unit=" MiB" />,
  },
  {
    figure: (
      <>
        {of(load.later!, "Pitu")} <small>MiB</small>
      </>
    ),
    title: "one minute after a load",
    text: `Under 1,000 busy HTTP/2 connections it was ${of(load.now, "Pitu")}.`,
    to: "/benchmarks#memory",
    source: "Memory after a load",
    chart: <After />,
  },
];

export function Numbers() {
  return (
    <section id="numbers" className="wrap numbers" aria-labelledby="numbers-title">
      <h2 id="numbers-title" className="sr-only">
        Measured
      </h2>
      <ul className="numbers-cards">
        {cards.map(({ figure, title, text, to, source, chart }) => (
          <li key={title} className="surface arrive">
            <p className="number">{figure}</p>
            <h3>{title}</h3>
            <p className="number-text">{text}</p>
            <div className="number-chart">{chart}</div>
            <Link className="source" to={to}>
              {source} <Icon name="arrow" size={15} />
            </Link>
          </li>
        ))}
      </ul>
      <div className="surface behind arrive">
        <div>
          <h3>Where nginx is ahead</h3>
          <p>
            With 1,000 busy connections nginx needs less memory and answers most requests sooner.
          </p>
        </div>
        <Pair first="nginx" what={<>Requests a second <small>1,000 HTTP/2 connections, 1 KB</small></>} figures={many.requests} />
        <Pair first="nginx" what={<>Memory <small>1,000 HTTP/1.1 connections, 100 KB</small></>} unit="MiB" figures={largest} />
      </div>
      <p className="numbers-from">
        Measured on {longDate(run.date)}, on one small shared server. Differences below 10% say little.{" "}
        <Link to="/benchmarks#repeat">Method and commands</Link>
      </p>
    </section>
  );
}
