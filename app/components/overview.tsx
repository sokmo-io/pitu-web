import type { ReactNode } from "react";
import { overviews, type Overview as Row } from "~/data/compare";
import { Icon } from "./icons";
import "./bars.css";
import "./compare.css";

const { speed, memory } = overviews;

/**
 * Pitu against nginx in every case, on one line where nginx is 100%. nginx is always on the left and Pitu on the
 * right, so the side of a bar says who is ahead, for speed and for memory.
 */
function Against({
  heading: Heading,
  title,
  better,
  sides,
  rows,
  position,
  ticks,
  minor = [],
  note,
}: {
  heading: "h2" | "h3";
  title: string;
  better: string;
  sides: [string, string];
  rows: Row[];
  position: (percent: number) => number;
  ticks: number[];
  /** Without a place on a narrow screen. */
  minor?: number[];
  note: string;
}) {
  const at = (percent: number) => `${position(percent).toFixed(2)}%`;
  const line = position(100);
  return (
    <section className="chart against">
      <div className="chart-head">
        <Heading>{title}</Heading>
        <span>{better}</span>
      </div>
      <div className="against-row against-sides">
        <div>
          <p className="nginx" style={{ width: at(100) }}>
            <strong>nginx is ahead</strong>
            <span>{sides[0]}</span>
          </p>
          <p className="pitu">
            <strong>Pitu is ahead</strong>
            <span>{sides[1]}</span>
          </p>
        </div>
      </div>
      <ul>
        {rows.map(({ name, detail, percent, label, range, ahead }) => {
          const end = position(percent);
          // The label stands past the bar and past the range.
          const edge = [end, ...(range ?? []).map(position)].reduce((a, b) =>
            end < line ? Math.min(a, b) : Math.max(a, b),
          );
          return (
            <li key={name + detail} className={"against-row " + (ahead?.toLowerCase() ?? "level")}>
              <span className="against-name">
                {name.replace(" KB", "\u00a0KB")} <small>{detail}</small>
              </span>
              <span className="sr-only">
                Pitu: {label} of nginx{range && `, rounds from ${range[0]}% to ${range[1]}%`}
              </span>
              <svg aria-hidden="true">
                <line className="nginx-line" x1={at(100)} x2={at(100)} y1="0" y2="100%" />
                <rect
                  x={`${Math.min(end, line).toFixed(2)}%`}
                  width={`${Math.abs(end - line).toFixed(2)}%`}
                  y="50%"
                  height="12"
                  rx="2"
                />
                {range && <line className="rounds" x1={at(range[0])} x2={at(range[1])} y1="50%" y2="50%" />}
                <text
                  x={`${edge.toFixed(2)}%`}
                  y="50%"
                  dx={end < line ? -7 : 7}
                  dy="5"
                  textAnchor={end < line ? "end" : "start"}
                >
                  {label}
                </text>
              </svg>
            </li>
          );
        })}
      </ul>
      <div className="against-row against-scale" aria-hidden="true">
        <svg>
          {ticks.map((tick) => (
            <text
              key={tick}
              className={minor.includes(tick) ? "minor" : undefined}
              x={at(tick)}
              y="14"
              textAnchor="middle"
            >
              {tick}%
            </text>
          ))}
        </svg>
      </div>
      <p className="chart-note">{note}</p>
    </section>
  );
}

const linear = (percent: number) => ((percent - 45) / 135) * 100;
// Half as much and twice as much are equally far from the line. Less memory is on the right.
const doubling = (percent: number) => ((5.1 - Math.log2(percent / 100)) / 9.7) * 100;

const ahead = (rows: typeof speed, server: "Pitu" | "nginx") =>
  `${server} is ahead in ${rows.filter((row) => row.ahead === server).length} of ${rows.length} cases`;

/** On the front page of a phone each chart opens on a tap (front.css). */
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
    <div className="overview">
      <Fold folded={folded} title="Requests per second" text={ahead(speed, "Pitu")}>
        <Against
          heading={heading}
          title="Requests per second"
          better="More is better"
          sides={["Pitu answers fewer", "Pitu answers more"]}
          rows={speed}
          position={linear}
          ticks={[75, 100, 125, 150]}
          note="Pitu in percent of nginx, which is the line at 100%. The thin line goes from the lowest to the highest round."
        />
      </Fold>
      <Fold folded={folded} title="Memory" text={ahead(memory, "nginx")}>
        <Against
          heading={heading}
          title="Memory"
          better="Less is better"
          sides={["Pitu needs more", "Pitu needs less"]}
          rows={memory}
          position={doubling}
          ticks={[800, 400, 200, 100, 50, 25]}
          minor={[800, 200, 50]}
          note="Pitu in percent of nginx. Each step of the scale is half or twice as much. All but the first site have 1,000 connections."
        />
      </Fold>
    </div>
  );
}
