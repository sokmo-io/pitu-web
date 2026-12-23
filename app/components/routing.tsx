import { useRef, type MouseEvent, type ReactNode } from "react";

/** What Pitu answers with the file in the middle. The lines that decide it light up in front.css. */
const answers = [
  { title: "Port 8001", text: "The first app answers.", app: true },
  { title: "308", text: "Redirects to example.com." },
  { title: "Port 8002", text: "The second app answers.", app: true },
  { title: "421", text: "No site has this name." },
];
/** `asks` is the line of the file that has the name, `gives` the line that decides the answer. */
const requests = [
  { host: "example.com", answer: 0, asks: 2, gives: 5 },
  { host: "example.org", answer: 0, asks: 3, gives: 5 },
  { host: "www.example.com", answer: 1, asks: 4, gives: 2 },
  { host: "shop.example.com", answer: 2, asks: 8, gives: 9 },
  { host: "other.test", answer: 3 },
];
/** The request that belongs to a line of the file. */
const requestOf = [, , 0, 1, 2, 0, , , 3, 3];

// The picture has the height of the file: a bar of 44, then nine lines of 26 with 18 around them.
const height = 314;
const line = (n?: number) => (n ? 44 + 18 + 26 * (n - 0.5) : 301);
const hostY = (i: number) => 44 + ((height - 44) / requests.length) * (i + 0.5);
const answerY = (i: number) => 44 + ((height - 44) / answers.length) * (i + 0.5);
const curve = (from: number, to: number) => `M0 ${from}C36 ${from} 28 ${to} 64 ${to}`;

/** One layer for each request, so its way can be uncovered from the left. */
function Wires({ side, paths }: { side: "in" | "out"; paths: string[] }) {
  return (
    <span className={"wires wires-" + side} aria-hidden="true">
      {paths.map((d, i) => (
        <svg key={i} viewBox={`0 0 64 ${height}`} preserveAspectRatio="none">
          <path d={d} />
          <path className="lit" d={d} />
        </svg>
      ))}
    </span>
  );
}

/** A request, the lines of the file that decide about it, and the answer. A click on a line chooses its request. */
export function Routing({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  function choose(event: MouseEvent) {
    const row = (event.target as Element).closest(".line");
    if (!row || !getSelection()?.isCollapsed) return;
    const n = [...row.parentElement!.querySelectorAll(":scope > .line")].indexOf(row) + 1;
    const request = requestOf[n];
    if (request !== undefined) root.current!.querySelectorAll<HTMLInputElement>("input")[request].checked = true;
  }
  return (
    <div className="routing" ref={root}>
      <fieldset className="hosts">
        <legend>Request for</legend>
        {requests.map(({ host, answer }, i) => (
          <label key={host} data-request={i}>
            <input type="radio" name="request" defaultChecked={i === 0} aria-describedby={`answer-${answer}`} />
            <span className="mono">{host}</span>
          </label>
        ))}
      </fieldset>
      <Wires side="in" paths={requests.map((r, i) => curve(hostY(i), line(r.asks)))} />
      <div className="file" onClick={choose}>
        <p className="file-name mono">pitu.toml</p>
        {children}
      </div>
      <Wires side="out" paths={requests.map((r) => curve(line(r.gives), answerY(r.answer)))} />
      <div className="answers">
        <p>Answer</p>
        <ul>
          {answers.map(({ title, text, app }, i) => (
            <li key={title} id={`answer-${i}`} className={app ? "app" : undefined}>
              <strong>{title}</strong> <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
