import type { ReactNode } from "react";
import { repo } from "~/seo";

/** Two releases on one line of time. The full bar never stops, so there is always one that serves. */
function Overlap() {
  return (
    <svg viewBox="0 0 340 168" role="img" aria-label="Pitu checks the new release while the old one serves, switches, and checks again. The old release finishes its requests after the switch.">
      <path className="thin" d="M168 26L142 150" />
      <text x="170" y="16" textAnchor="middle" className="strong">
        Switch
      </text>
      <text x="0" y="46">
        Old release
      </text>
      <path className="solid old" d="M0 56H161L157 74H0Z" />
      <path className="hollow" d="M164.5 56.75H246L242.3 73.25H161Z" />
      <text x="256" y="70">
        finishes
      </text>
      <path className="hollow accent" d="M88.5 100.75H151L147.3 117.25H85Z" />
      <path className="solid" d="M154.5 100H340V118H150.5Z" />
      <text x="0" y="114">
        New release
      </text>
      <g className="ticked">
        <circle cx="118" cy="109" r="9" />
        <path d="m114 109.3 2.8 2.8 5-5.4" />
        <circle cx="206" cy="109" r="9" />
        <path d="m202 109.3 2.8 2.8 5-5.4" />
      </g>
      <text x="118" y="140" textAnchor="middle">
        check
      </text>
      <text x="206" y="140" textAnchor="middle">
        confirm
      </text>
    </svg>
  );
}

/** One wall with a door for each kind of request, and none for the files nobody may see. */
function Rules() {
  const rows = [
    { from: "/.env", to: "stops here", blocked: true },
    { from: "/app/…", to: "Reverb" },
    { from: "/build/assets/…", to: "kept for a year" },
    { from: "app is down", to: "maintenance page", plain: true },
  ];
  const y = (i: number) => 21 + i * 42;
  return (
    <svg viewBox="0 0 340 168" role="img" aria-label="A request for .env stops at Pitu. WebSockets under /app go to Reverb. Browsers keep the files of /build/assets for a year. When the application is down, visitors get a maintenance page.">
      <path className="wall" d={`M170 0H180V${y(1) - 11}H170ZM170 ${y(1) + 11}H180V${y(2) - 11}H170ZM170 ${y(2) + 11}H180V${y(3) - 11}H170ZM170 ${y(3) + 11}H180V168H170Z`} />
      {rows.map(({ from, to, blocked, plain }, i) => (
        <g key={from}>
          <text x="0" y={y(i) + 4} className={plain ? "strong" : "code-text"}>
            {from}
          </text>
          {blocked ? (
            <>
              <path className="stopped" d={`M52 ${y(i)}H154`} />
              <path className="cross" d={`m150 ${y(i) - 5} 10 10m0-10-10 10`} />
            </>
          ) : (
            <>
              <path className="passes" d={`M${[0, 62, 124, 88][i]} ${y(i)}H212`} />
              <path className="passes" d={`m207 ${y(i) - 5} 5 5-5 5`} />
            </>
          )}
          <text x={blocked ? 194 : 222} y={y(i) + 4}>
            {to}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Marks of a count, in groups of five, with the slant of the logo. */
function Tally({ x, y, count }: { x: number; y: number; count: number }) {
  const at = (i: number) => x + Math.floor(i / 5) * 36 + (i % 5) * 6;
  return (
    <path
      className="tally"
      d={Array.from({ length: count }, (_, i) =>
        i % 5 === 4 ? `M${at(i) - 28} ${y + 3}L${at(i) + 1} ${y - 11}` : `M${at(i)} ${y + 4}L${at(i) + 3} ${y - 12}`,
      ).join("")}
    />
  );
}

function Counts() {
  return (
    <svg viewBox="0 0 340 168" role="img" aria-label="Example: requests for example.com and its alias example.org are counted together as site 1, and those for shop.example.com as site 2, by status code.">
      <text x="0" y="29" className="code-text">
        example.com
      </text>
      <text x="0" y="69" className="code-text">
        example.org
      </text>
      <text x="0" y="137" className="code-text">
        shop.example.com
      </text>
      <path className="passes" d="M92 25H112L132 45M92 65H112L132 45H152M126 133H152" />
      <path className="thin" d="M162 8V82M162 104V162" />
      <text x="174" y="19" className="strong">
        Site 1
      </text>
      <text x="174" y="47">
        200
      </text>
      <Tally x={210} y={46} count={17} />
      <text x="174" y="77">
        404
      </text>
      <Tally x={210} y={76} count={3} />
      <text x="174" y="115" className="strong">
        Site 2
      </text>
      <text x="174" y="143">
        200
      </text>
      <Tally x={210} y={142} count={9} />
    </svg>
  );
}

const additions: { title: string; text: string; issues: number[]; drawing: ReactNode }[] = [
  {
    title: "A release is one operation",
    text: "A reload does not say whether the new release works. Pitu checks, switches and confirms.",
    issues: [15],
    drawing: <Overlap />,
  },
  {
    title: "Laravel’s rules are the defaults",
    text: "The rules a Laravel site needs are there already, or are one switch.",
    issues: [17, 20, 22, 23],
    drawing: <Rules />,
  },
  {
    title: "Numbers for each site",
    text: "Requests, status codes and latency, for all names and releases of a site together.",
    issues: [19, 38],
    drawing: <Counts />,
  },
];

export function Additions() {
  return (
    <ul className="additions">
      {additions.map((item) => (
        <li key={item.title}>
          {item.drawing}
          <h3>{item.title}</h3>
          <p>
            {item.text}{" "}
            <span className="issues">
              {item.issues.map((n) => (
                <a key={n} href={`${repo}/issues/${n}`}>
                  #{n}
                </a>
              ))}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}
