import type { ReactNode } from "react";
import { Link } from "react-router";
import { Code } from "~/components/code";
import { Choices, Closed, CompareBars, FigureTable, Pair, Verdict } from "~/components/compare";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Icon } from "~/components/icons";
import { Overview } from "~/components/overview";
import {
  memory,
  memoryCase,
  memoryVerdict,
  reload,
  run,
  speed,
  speedCase,
  speedVerdict,
  type Figure,
} from "~/data/compare";
import { longDate } from "~/docs/library";
import { breadcrumbs, pageMeta, repo } from "~/seo";
import "./home.css";
import "./speed.css";
import "./benchmarks.css";

export function meta() {
  return pageMeta(
    "/benchmarks",
    "Benchmarks · Pitu",
    "Pitu, nginx, Apache and Caddy on the same server over HTTPS: requests per second, memory and reloads, and where nginx is ahead.",
    [
      breadcrumbs([
        ["Pitu", "/"],
        ["Benchmarks", "/benchmarks"],
      ]),
    ],
  );
}

const document = "/docs/research/engine-prototypes";
const manyConnections = speedCase("HTTP/2", "1 KB", false);
const fewConnections = speedCase("HTTP/1.1", "100 KB", true);
const large = memoryCase("busy-100");
const files = memoryCase("busy-h1");
const closed = reload("Connections closed, HTTP/1.1");

/** Both sides have the same size, whoever is ahead. */
function Ahead({ who, children }: { who: "Pitu" | "nginx"; children: ReactNode }) {
  return (
    <section className="surface">
      <h2>Where {who} is ahead</h2>
      {children}
    </section>
  );
}

const servers = "nginx,pitu-main,apache,caddy";
const commands = `# speed: 5 rounds, 3 s to warm up, 6 s to measure
python3 run.py speed.jsonl 5 3 6 ${servers} \\
  ${speed.map((c) => c.cell).join(",")}
python3 report.py speed.jsonl nginx

# memory: one round
python3 memory.py memory.jsonl ${servers} \\
  sites:1,idle:h1:1000,idle:h2:1000,full:h2:1:1000:1,full:h2:100:1000:1

# reloads: 3 rounds
python3 reload.py reload.jsonl 3 ${servers} \\
  h1:1:100:1:2000,h2:1:100:1:2000
`;

const reloadRow = (measure: string, name: string, better?: "lower") => ({ name, better, figures: reload(measure) });

export default function Benchmarks() {
  return (
    <>
      <Header />
      <main id="main" className="home speed benchmarks">
        <div className="wrap speed-intro">
          <h1>Benchmarks</h1>
          <p className="lede">
            We measured four web servers as an HTTPS proxy on one small server: Pitu answers more requests than nginx in
            six of eight cases, and nginx is ahead with 1,000 busy HTTP/2 connections and small answers, and needs less
            memory under load.
          </p>
          <p>
            Measured on {longDate(run.date)}. Apache and Caddy answer fewer requests than both in every case. Pitu is in
            development, and this page belongs to it, so <a href="#repeat">repeat the run</a> before you rely on it.
          </p>
          <Overview heading="h2" />
          <div className="ahead">
            <Ahead who="nginx">
              <Pair
                first="nginx"
                what="Requests a second, 1,000 busy HTTP/2 connections, 1 KB"
                figures={manyConnections.requests}
              />
              <Pair
                first="nginx"
                what="Memory while 1,000 HTTP/1.1 connections load 100 KB"
                unit="MiB"
                figures={files.now}
              />
            </Ahead>
            <Ahead who="Pitu">
              <Pair
                first="Pitu"
                what="Requests a second, 16 HTTP/1.1 connections, 100 KB"
                figures={fewConnections.requests}
              />
              <Pair
                first="Pitu"
                what="Memory one minute after 1,000 HTTP/2 connections loaded 100 KB"
                unit="MiB"
                figures={large.later!}
              />
            </Ahead>
          </div>
        </div>

        <section className="wrap block" id="requests">
          <header>
            <h2>Requests per second</h2>
            <p>
              How many requests each server answers when it works alone at full load. Each bar is the middle of several
              rounds. The percentage compares Pitu with nginx round by round, so it can differ a little from the bars.
            </p>
          </header>
          <div className="chooser surface">
            <Choices
              choices={[
                {
                  name: "protocol",
                  legend: "Protocol",
                  chosen: "HTTP/1.1",
                  options: ["HTTP/1.1", "HTTP/2"].map((p) => ({ value: p, label: p })),
                },
                {
                  name: "answer",
                  legend: "Size of an answer",
                  chosen: "1 KB",
                  options: ["1 KB", "100 KB"].map((a) => ({ value: a, label: a })),
                },
                {
                  name: "connections",
                  legend: "Connections",
                  chosen: "few",
                  options: [
                    { value: "few", label: "Few" },
                    { value: "many", label: "1,000" },
                  ],
                },
              ]}
            />
            <div className="cases">
              {speed.map((c) => (
                <div
                  key={c.cell}
                  data-protocol={c.protocol}
                  data-answer={c.answer}
                  data-connections={c.few ? "few" : "many"}
                >
                  <CompareBars title={c.title} better="higher" groups={[{ figures: c.requests }]}>
                    <Verdict {...speedVerdict(c)} />
                  </CompareBars>
                </div>
              ))}
            </div>
          </div>
          <div className="closed surface">
            <Closed id="figures-requests" title="All speed figures" count="8 cases">
              <FigureTable
                label="Requests per second"
                first="Case"
                rows={speed.map((c) => ({
                  name: c.title,
                  note: `Pitu round by round: ${c.pituOfNginx[0]}% of nginx (${c.pituOfNginx[1]} to ${c.pituOfNginx[2]})`,
                  better: "higher",
                  figures: c.requests,
                }))}
              />
            </Closed>
            <Closed id="figures-waiting" title="All waiting times, in ms" count="8 cases">
              <p className="table-note">
                p50 / p99: half of the requests are faster than the first number, and 99 of 100 faster than the second.
                The range is that of the p99. With 1,000 connections, a request that still waits at the end of a run is
                not counted, which flatters a server that lets some clients wait. nginx does that, so it is quicker for
                most requests then and much slower for the others. Pitu treats all alike.{" "}
                <Link to={document + "#speed-in-the-common-run"}>The document has the averages.</Link>
              </p>
              <FigureTable
                label="Waiting time at full load"
                first="Case"
                rows={speed.map((c) => ({
                  name: c.title,
                  better: "lower",
                  figures: c.waiting.map((w) => w.p99),
                  before: c.waiting.map((w) => w.p50),
                }))}
              />
            </Closed>
          </div>
        </section>

        <section className="wrap block" id="memory">
          <header>
            <h2>Memory</h2>
            <p>
              All processes of a server together, in MiB. A quiet connection is open and waits. A busy one asks again as
              soon as it has its answer.
            </p>
          </header>
          <div className="chooser surface">
            <Choices
              choices={[
                {
                  name: "state",
                  legend: "1,000 connections",
                  chosen: "busy",
                  options: [
                    { value: "none", label: "None" },
                    { value: "quiet", label: "Quiet" },
                    { value: "busy", label: "Busy" },
                  ],
                },
                ...["quiet", "busy"].map((state) => {
                  const cases = memory.filter((m) => m.state === state);
                  return {
                    name: state,
                    state,
                    legend: state === "busy" ? "Protocol and size of an answer" : "Protocol",
                    chosen: cases[0].id,
                    options: cases.map((m) => ({ value: m.id, label: m.choice })),
                  };
                }),
              ]}
            />
            <div className="cases">
              {memory.map((m) => (
                <div key={m.id} data-state={m.state} data-memory={m.id}>
                  <CompareBars
                    title={m.title}
                    better="lower"
                    unit="MiB"
                    groups={
                      m.later
                        ? [
                            { label: "Under load", figures: m.now },
                            { label: "One minute later", figures: m.later },
                          ]
                        : [{ figures: m.now }]
                    }
                  >
                    <Verdict {...memoryVerdict(m)} />
                  </CompareBars>
                </div>
              ))}
            </div>
          </div>
          <div className="closed surface">
            <Closed id="figures-memory" title="All memory figures, in MiB" count="8 cases">
              <FigureTable
                label="Memory in MiB"
                first="Case"
                rows={memory.flatMap((m) => [
                  {
                    name: m.title,
                    note: m.id === "busy-h1" ? "From the speed runs, published without a range" : undefined,
                    better: "lower" as const,
                    figures: m.now,
                  },
                  ...(m.later
                    ? [
                        {
                          name: `One minute after them, answers of ${m.id === "busy-1" ? 1 : 100} KB`,
                          better: "lower" as const,
                          figures: m.later,
                        },
                      ]
                    : []),
                ])}
              />
            </Closed>
          </div>
        </section>

        <section className="wrap block" id="reloads">
          <header>
            <h2>Reloads</h2>
            <p>
              100 connections send 2,000 requests a second for 20 seconds, while the configuration changes ten times. A
              server that closes every connection at each reload closes 1,000.
            </p>
          </header>
          <div className="surface">
            <CompareBars
              title="Connections closed in ten reloads"
              better="lower"
              groups={[
                { label: "HTTP/1.1", figures: closed },
                { label: "HTTP/2", figures: reload("Connections closed, HTTP/2") },
              ]}
            >
              <p className="verdict">
                <strong>No server lost a request,</strong> because the client sends it again on a new connection. A
                client that may not do that, for example for an order form, sees an error.
              </p>
            </CompareBars>
          </div>
          <div className="closed surface">
            <Closed id="figures-reloads" title="All figures of ten reloads" count="9 measures">
              <p className="table-note">
                Over HTTP/2, 2,000 requests a second are close to the most that Apache and Caddy can do here. Their
                waiting times show a full server as well as a reload.
              </p>
              <FigureTable
                label="Ten reloads"
                first="Measure"
                rows={[
                  reloadRow("Connections closed, HTTP/1.1", "Connections closed, HTTP/1.1", "lower"),
                  reloadRow("Connections closed, HTTP/2", "Connections closed, HTTP/2", "lower"),
                  reloadRow("Requests lost", "Requests lost"),
                  reloadRow("Requests sent again, HTTP/1.1", "Requests sent again, HTTP/1.1", "lower"),
                  reloadRow("Requests sent again, HTTP/2", "Requests sent again, HTTP/2", "lower"),
                  reloadRow("p99 without a reload, HTTP/1.1 (ms)", "p99 without a reload, HTTP/1.1, in ms", "lower"),
                  reloadRow("p99 with ten reloads, HTTP/1.1 (ms)", "p99 with ten reloads, HTTP/1.1, in ms", "lower"),
                  reloadRow("p99 without a reload, HTTP/2 (ms)", "p99 without a reload, HTTP/2, in ms", "lower"),
                  reloadRow("p99 with ten reloads, HTTP/2 (ms)", "p99 with ten reloads, HTTP/2, in ms", "lower"),
                ]}
              />
            </Closed>
          </div>
        </section>

        <section className="wrap block" id="repeat">
          <header>
            <h2>How it was measured</h2>
            <p>
              One run on one shared server. Differences below about 10% say little, and another machine gives other
              numbers.
            </p>
          </header>
          <dl className="facts">
            <div>
              <dt>Runs</dt>
              <dd>
                {run.runs.notCounted} of {run.runs.made} speed runs do not count, because other machines on the same
                host took more than {run.runs.steal}% of the server’s processor. They are marked in the raw results.{" "}
                {run.runs.http1} rounds count over HTTP/1.1, and {run.runs.http2} over HTTP/2. Memory and reloads have
                three rounds.
              </dd>
            </div>
          </dl>
          <div className="closed surface">
            <Closed id="machine" title="Machine, versions and settings">
              <dl className="facts">
                <div>
                  <dt>Date</dt>
                  <dd>{longDate(run.date)}</dd>
                </div>
                <div>
                  <dt>Versions</dt>
                  <dd>
                    nginx {run.versions.nginx} with OpenSSL {run.versions.openssl}, Apache httpd {run.versions.apache}{" "}
                    with the event MPM, Caddy {run.versions.caddy}, and Pitu built from its repository on that day
                  </dd>
                </div>
                <div>
                  <dt>Machine</dt>
                  <dd>
                    {run.machine.processors} shared virtual processors and {run.machine.memory} of memory,{" "}
                    {run.machine.system}. The web server has one processor. The application and the load share the
                    other, so there is no network in these numbers.
                  </dd>
                </div>
                <div>
                  <dt>Settings</dt>
                  <dd>
                    The same certificate, the same application and TLS 1.3 for all. No access logs, because Pitu has
                    none yet. The <a href={repo + "/tree/main/bench/servers"}>configurations</a> say why a setting
                    differs from its default.
                  </dd>
                </div>
              </dl>
            </Closed>
            <Closed id="commands" title="Commands to repeat it">
              <p>
                On a Linux server with two processors, as root, after the{" "}
                <a href={repo + "/blob/main/bench/README.md#https-on-one-small-server"}>preparation</a>. The build of
                Pitu is the file <code>pitu-main</code>.
              </p>
              <Code>
                <code>{commands}</code>
              </Code>
            </Closed>
          </div>
          <div className="links">
            <a className="text-link" href={`${repo}/tree/main/${run.raw}`}>
              Raw results <Icon name="external" size={16} />
            </a>
            <Link className="text-link" to={document + "#four-servers-in-one-run"}>
              The document behind this page <Icon name="arrow" size={16} />
            </Link>
            <Link className="text-link" to="/speed">
              Earlier runs with a prototype <Icon name="arrow" size={16} />
            </Link>
          </div>
        </section>

        <section className="wrap block" id="not-measured">
          <header>
            <h2>Not measured yet</h2>
            <p>There is no estimate for these. They get numbers when there is a run.</p>
          </header>
          <dl className="ruled open">
            <div>
              <dt>PHP</dt>
              <dd>
                Not measured yet. Pitu does not speak to PHP-FPM, so it cannot run the same Laravel application as nginx
                and Apache.
              </dd>
              <dd className="where">
                <a href={repo + "/issues/39"}>Issue 39</a>
              </dd>
            </div>
            <div>
              <dt>
                Files and <code>.htaccess</code>
              </dt>
              <dd>
                Not measured yet. Pitu does not serve files from a folder and does not read <code>.htaccess</code>.
              </dd>
              <dd className="where">
                <a href={repo + "/issues/68"}>Issue 68</a>
              </dd>
            </div>
            <div>
              <dt>More processors, and a network</dt>
              <dd>Not measured yet with these four servers. Each web server had one processor.</dd>
              <dd className="where">
                <Link to="/docs/benchmarks">Plan</Link>
              </dd>
            </div>
          </dl>
        </section>
      </main>
      <Footer />
    </>
  );
}
