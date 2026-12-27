import type { ReactNode } from "react";
import { Link } from "react-router";
import { memoryCase, of } from "~/data/compare";
import project from "~/generated/project.json";
import Answer from "~/snippets/answer.md";
import Request from "~/snippets/request.md";
import { Icon } from "./icons";

/** Two certificates of one site on one line of time. The second one arrives while the first is valid. */
function Certificates() {
  return (
    <div className="certs">
      <div className="certs-site">
        <Icon name="lock" size={17} />
        <span className="mono">example.com</span>
        <span className="status">valid</span>
      </div>
      <div className="certs-time" role="img" aria-label="Example: a certificate is valid from day 0 to day 90. The next one arrives on day 60.">
        <span className="cert first">
          <b>Certificate 1</b>
        </span>
        <span className="cert second">
          <b>Certificate 2</b>
        </span>
        <span className="certs-now">
          <b>Renewed, 30 days left</b>
        </span>
      </div>
      <p className="certs-days" aria-hidden="true">
        {["Day 0", "30", "60", "90", "120", "150"].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </p>
    </div>
  );
}

/** What a client sends, and the start of Pitu's answer to it, as Pitu 0.0.2 gives it. */
function Malformed() {
  return (
    <div className="wire-text">
      <p className="wire-head">Request</p>
      <div className="wire request">
        <Request />
      </div>
      <p className="wire-head">
        Answer <Icon name="down" size={14} />
      </p>
      <div className="wire answer">
        <Answer />
      </div>
      <p className="wire-app">
        <span>Your application</span> gets nothing
      </p>
      <p className="wire-head">Also refused</p>
      <ul>
        <li>
          <span>
            Two <code>Host</code> headers
          </span>
          <span className="status refused">400</span>
        </li>
        <li>
          <span>
            No <code>Host</code> header
          </span>
          <span className="status refused">400</span>
        </li>
      </ul>
    </div>
  );
}

/** Three connections that stay open while the file changes. */
function Reload() {
  return (
    <div className="reload" role="img" aria-label="Three open connections, HTTP/1.1, HTTP/2 and an event stream, continue through a reload.">
      <span className="reload-mark">
        <b className="mono">pkill -HUP pitu</b>
      </span>
      {["HTTP/1.1", "HTTP/2", "Event stream"].map((name) => (
        <span className="reload-row" key={name}>
          <span>{name}</span>
          <i />
        </span>
      ))}
      <p className="reload-files">
        <span>Old file</span>
        <span>New file</span>
      </p>
    </div>
  );
}

/** One cell for each connection. A busy one has a buffer, a quiet one gave it back. */
function Quiet() {
  const busy = [3, 4, 9, 17];
  const quiet = memoryCase("quiet-1").now;
  return (
    <div className="quiet-cells">
      <div role="img" aria-label="Of 24 open connections in this example, four are busy and hold a buffer. The others hold none.">
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} className={busy.includes(i) ? "busy" : undefined} />
        ))}
      </div>
      <p>
        <span>
          <i className="busy" /> Busy
        </span>
        <span>
          <i /> Quiet
        </span>
      </p>
      <p className="quiet-figure">
        1,000 quiet connections: <strong>{of(quiet, "Pitu")} MiB</strong>, nginx {of(quiet, "nginx")}
      </p>
    </div>
  );
}

const limits = [
  ["Request body", "64 MiB", "413"],
  ["Headers", "32 KiB", "431"],
  ["Slow upload", "500 bytes/s", "408"],
  ["Connections", "10,000", "503"],
];
function Limits() {
  return (
    <table className="limits">
      <thead className="sr-only">
        <tr>
          <th scope="col">Limit</th>
          <th scope="col">Default</th>
          <th scope="col">Answer</th>
        </tr>
      </thead>
      <tbody>
        {limits.map(([name, limit, answer]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{limit}</td>
            <td>
              <span className="status refused">{answer}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Each request waits until the application listens again. Times are an example, in percent of the width. */
function Restart() {
  const waits = [
    { name: "GET /", from: 36, to: 69 },
    { name: "POST /orders", from: 45, to: 72 },
    { name: "GET /cart", from: 57, to: 75 },
  ];
  return (
    <div className="restart" role="img" aria-label="Example: three requests arrive while the application restarts. They wait, and each one gets a 200 when the application is back.">
      <div className="restart-row">
        <span>Application</span>
        <span className="restart-time app-time">
          <i style={{ width: "32%" }} />
          <em>Restarts</em>
          <i style={{ width: "34%" }} />
        </span>
      </div>
      {waits.map(({ name, from, to }) => (
        <div className="restart-row" key={name}>
          <span className="mono">{name}</span>
          <span className="restart-time">
            <svg width="100%" height="24" aria-hidden="true">
              <line x1={from + "%"} x2={to + "%"} y1="12" y2="12" />
              <circle cx={from + "%"} cy="12" r="4" />
            </svg>
            <span className="restart-answer">
              <i style={{ width: to + "%" }} />
              <span className="status">200</span>
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

/** Who answers a request: the first two are files on the disk. */
function Files() {
  const requests = [
    { path: "/build/app-4f2c91.css", from: "Public folder", file: true },
    { path: "/storage/photo.webp", from: "Uploads", file: true },
    { path: "/orders", from: "Your application", file: false },
  ];
  return (
    <ul className="files">
      {requests.map(({ path, from, file }) => (
        <li key={path} className={file ? "from-disk" : undefined}>
          <span className="mono">
            <span className="files-get">GET </span>
            {path}
          </span>
          <i aria-hidden="true" />
          <span className="files-from">
            <Icon name={file ? "file" : "layers"} size={16} />
            {from}
          </span>
          <span className="status">200</span>
        </li>
      ))}
    </ul>
  );
}

/** What the application gets as the visitor's address, from a proxy that the site names and from anybody else. */
function Proxies() {
  const claims = [
    { from: "Cloudflare", visitor: "203.0.113.7", trusted: true },
    { from: "Anybody else", visitor: "198.51.100.20", trusted: false },
  ];
  return (
    <ul className="files claims">
      {claims.map(({ from, visitor, trusted }) => (
        <li key={from} className={trusted ? "from-disk" : undefined}>
          <span className="claims-from">
            <span className="files-get">{from} says </span>
            <span className="mono">203.0.113.7</span>
          </span>
          <i aria-hidden="true" />
          <span className="files-from">
            <Icon name="layers" size={16} />
            <span className="mono">{visitor}</span>
          </span>
          <span className={trusted ? "status" : "status refused"}>{trusted ? "believed" : "not believed"}</span>
        </li>
      ))}
    </ul>
  );
}

/** What happens to a request of a PHP site. Every address without a file runs the same script. */
function Php() {
  const requests = [
    { path: "/build/app-4f2c91.css", from: "Public folder", file: true },
    { path: "/orders", from: "index.php", file: false },
    { path: "/other.php", from: "index.php", file: false },
  ];
  return (
    <ul className="files">
      {requests.map(({ path, from, file }) => (
        <li key={path} className={file ? "from-disk" : undefined}>
          <span className="mono">
            <span className="files-get">GET </span>
            {path}
          </span>
          <i aria-hidden="true" />
          <span className="files-from">
            <Icon name={file ? "file" : "layers"} size={16} />
            {file ? from : <span className="mono">{from}</span>}
          </span>
          <span className="runs-by">{file ? "Pitu" : "PHP-FPM"}</span>
        </li>
      ))}
    </ul>
  );
}

interface Work {
  /** The start of the sentence in docs/status.md that this stands for. */
  readme: string;
  title: string;
  text: ReactNode;
  size: string;
  picture: ReactNode;
}

const works: Work[] = [
  {
    readme: "HTTPS with automatic certificates",
    title: "Certificates renew themselves",
    text: "Pitu orders them from Let’s Encrypt and replaces them with connections open. Your own files work too.",
    size: "wide",
    picture: <Certificates />,
  },
  {
    readme: "Request checks that refuse malformed",
    title: "Malformed requests are refused",
    text: "Fuzz tests in CI send hostile input.",
    size: "tall tap",
    picture: <Malformed />,
  },
  {
    readme: "A configuration check that names the line",
    title: "A reload keeps connections open",
    text: "Pitu checks the file, then changes all sites in one step.",
    size: "tap",
    picture: <Reload />,
  },
  {
    readme: "Quiet connections that give their memory back",
    title: "Quiet connections cost little",
    text: "An HTTP/1.1 connection gives its buffers back after 250 ms without a request.",
    size: "tap",
    picture: <Quiet />,
  },
  {
    readme: "Limits on size, time and connections",
    title: "Limits from the start",
    text: "Each one has a safe default.",
    size: "tap",
    picture: <Limits />,
  },
  {
    readme: "Limits on size, time and connections, and requests that wait while an application restarts",
    title: "Requests wait for a restart",
    text: "Up to 1,000 for each site, for 10 seconds or the time you set.",
    size: "wide tap",
    picture: <Restart />,
  },
  {
    readme: "Files from the public folder and uploads",
    title: "Files do not wait for the application",
    text: "Pitu sends styles, scripts and uploads itself, also while the application is stopped.",
    size: "full tap",
    picture: <Files />,
  },
  {
    readme: "Trusted proxies for each site",
    title: "The true address behind a proxy",
    text: "Pitu believes only the proxies that a site names. From anybody else, the application gets the address of the connection.",
    size: "full tap",
    picture: <Proxies />,
  },
  {
    readme: "PHP sites through PHP-FPM, built in",
    title: "PHP without a second web server",
    text: (
      <>
        Pitu sends the files and PHP-FPM runs the rest. A slow upload holds no PHP process. With a limit for the processes, visitors take turns when all are busy.{" "}
        <Link to="/docs/guides/php">Read the guide</Link>
      </>
    ),
    size: "full tap",
    picture: <Php />,
  },
];

// The first sentence, a server that sends each request to the right site, is the picture at the top of the page.
const known = ["A server for HTTP/1.1 and HTTP/2 that sends each request to the right site", ...works.map((w) => w.readme)];
for (const sentence of project.works)
  if (!known.some((start) => sentence.startsWith(start))) throw new Error("New in what works today: " + sentence);
for (const start of known)
  if (!project.works.some((sentence) => sentence.startsWith(start)))
    throw new Error("What works today has changed: " + start);

export function Works() {
  return (
    <ul className="works">
      {works.map(({ title, text, size, picture }) => (
        <li key={title} className={`surface arrive ${size}`}>
          <h3>{title}</h3>
          <p>{text}</p>
          <details className="picture">
            <summary>
              Show it <span className="sr-only">: {title}</span>
              <Icon name="chevron" size={16} />
            </summary>
            {picture}
          </details>
        </li>
      ))}
    </ul>
  );
}

export function WorksIntro() {
  return (
    <p>
      In version {project.version}. All settings are in <Link to="/docs/configuration">Configuration</Link>.
    </p>
  );
}
