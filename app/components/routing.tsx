import type { CSSProperties } from "react";
import { Wordmark } from "./icons";

/** What Pitu answers with the file beside the drawing. The lines that decide it light up in home.css. */
const answers = [
  { title: "Port 8001", text: "the first app", app: true },
  { title: "308", text: "to example.com" },
  { title: "Port 8002", text: "the second app", app: true },
  { title: "421", text: "no such site" },
];
const requests = [
  { host: "example.com", answer: 0 },
  { host: "example.org", answer: 0, why: "It is an alias." },
  { host: "www.example.com", answer: 1 },
  { host: "shop.example.com", answer: 2 },
  { host: "other.test", answer: 3 },
];

const height = 260;
const center = height / 2;
const hostY = (i: number) => (height / requests.length) * (i + 0.5);
const answerY = (i: number) => (height / answers.length) * (i + 0.5);

/** One layer for each line, so a lit line can be uncovered from the left. */
function Wires({ lines, name }: { lines: string[]; name: "h" | "a" }) {
  const svg = { viewBox: `0 0 100 ${height}`, preserveAspectRatio: "none", "aria-hidden": true } as const;
  return (
    <span className={"wires wires-" + name}>
      <svg {...svg}>
        <path d={lines.join("")} />
      </svg>
      {lines.map((d, i) => (
        <svg key={d} {...svg} className="lit" style={{ "--lit": `var(--${name}${i}, 0)` } as CSSProperties}>
          <path d={d} />
        </svg>
      ))}
    </span>
  );
}

export function Routing() {
  return (
    <fieldset className="routing">
      <legend>Choose a request, and see where it goes</legend>
      <span className="routing-head">Request for</span>
      <span className="routing-logo">
        <Wordmark width={50} height={26} />
      </span>
      <span className="routing-head">Answer</span>

      <div className="hosts">
        {requests.map(({ host, answer, why }, i) => (
          <label key={host} data-request={i}>
            <input type="radio" name="request" defaultChecked={i === 0} aria-describedby={`answer-${answer} why-${i}`} />
            <span className="mono">{host}</span>
            <i aria-hidden="true" />
            <span id={`why-${i}`} hidden>
              {why}
            </span>
          </label>
        ))}
      </div>
      <Wires name="h" lines={requests.map((_, i) => `M0 ${hostY(i)}C55 ${hostY(i)} 45 ${center} 100 ${center}`)} />
      <span className="routing-wall" aria-hidden="true" />
      <Wires name="a" lines={answers.map((_, i) => `M0 ${center}C55 ${center} 45 ${answerY(i)} 100 ${answerY(i)}`)} />
      <ul className="routing-answers">
        {answers.map(({ title, text, app }, i) => (
          <li
            key={title}
            id={`answer-${i}`}
            className={app ? "app" : undefined}
            style={{ "--lit": `var(--a${i}, 0)` } as CSSProperties}
          >
            <strong>{title}</strong> <span>{text}</span>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
