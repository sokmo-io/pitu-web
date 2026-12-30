import { Link } from "react-router";
import { Closed, FigureTable } from "~/components/compare";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Icon } from "~/components/icons";
import { Overview } from "~/components/overview";
import { Rig } from "~/components/rig";
import { Reloads } from "~/components/versus";
import { date, each, fact, first, memoryTitle, raw, reloadCase, run, second, speedCase, speedTitle, system } from "~/data/compare";
import { longDate } from "~/docs/library";
import { breadcrumbs, pageMeta, repo } from "~/seo";
import "./home.css";
import "./benchmarks.css";

export function meta() {
  return pageMeta(
    "/benchmarks",
    "Benchmarks · Pitu",
    "Pitu, nginx, Apache and Caddy on the same server over HTTPS: requests per second, waiting time, memory and reloads, and where nginx is better.",
    [
      breadcrumbs([
        ["Pitu", "/"],
        ["Benchmarks", "/benchmarks"],
      ]),
    ],
  );
}

const document = "/docs/research/engine-prototypes";
const both = [first, second];
/** The names of the facts in the table of both servers. */
const facts = Object.keys(first.facts);

const waits = (c: (typeof run.speed)[number]) => ({
  name: speedTitle(c),
  note: `The p99 of Pitu in percent of nginx: ${c.p99.ofBase[0]} (${c.p99.ofBase[1]} to ${c.p99.ofBase[2]})`,
  best: c.p99.best,
  figures: each(c, "p99"),
  before: each(c, "p50"),
});

const measures: [string, string, number?][] = [
  ["Connections closed", "reopened"],
  ["Requests lost", "failed"],
  ["Requests sent again", "retried"],
  ["p99 without a reload, in ms", "p99", 0],
  ["p99 with ten reloads, in ms", "p99"],
  ["Answers to 40,000 requests", "done"],
];
const reloads = measures.flatMap(([title, measure, count]) =>
  ["HTTP/1.1", "HTTP/2"].map((protocol) => {
    const { best, servers } = reloadCase(protocol, measure, count);
    return { name: `${title}, ${protocol}`, best, figures: servers };
  }),
);

export default function Benchmarks() {
  return (
    <>
      <Header />
      <main id="main" className="home benchmarks">
        <div className="wrap speed-intro">
          <h1>Benchmarks</h1>
          <p className="lede">Pitu beside nginx on the same server, over HTTPS.</p>
          <Overview />
          <p className="overview-note">
            Measured on {longDate(date)} with HTTP/2 on {system()}. A server is better only when it wins every round on{" "}
            <a href="#servers">both test servers</a>. Each test has its own scale.
          </p>
        </div>

        <section className="wrap block" id="reloads">
          <header>
            <h2>Ten configuration reloads, 100 clients</h2>
            <p>Each square is one client at one reload. It is full when the connection stayed open.</p>
          </header>
          <Reloads />
        </section>

        <section className="wrap block" id="figures">
          <header>
            <h2>All figures</h2>
            <p>All four servers. Bold is the best in every round on {system()}.</p>
          </header>
          <div className="closed">
            <Closed id="figures-requests" title="Requests per second" count="full load">
              <FigureTable
                label="Requests per second"
                first="Case"
                rows={run.speed.map((c) => ({
                  name: speedTitle(c),
                  note: `Pitu in percent of nginx: ${c.requests.ofBase[0]} (${c.requests.ofBase[1]} to ${c.requests.ofBase[2]})`,
                  best: c.requests.best,
                  figures: each(c, "requests"),
                }))}
              />
            </Closed>
            <Closed id="figures-waiting" title="Waiting time, in ms" count="full load">
              <p className="table-note">
                p50 / p99: half of the requests are faster than the first number, and 99 of 100 faster than the second. The range is
                that of the p99. A request that still waits at the end of a run is not counted, which flatters a server that lets
                some clients wait. <Link to={document + "#speed-in-the-common-run"}>The document</Link> has the averages.
              </p>
              <FigureTable label="Waiting time at full load" first="Case" rows={run.speed.map(waits)} />
            </Closed>
            <Closed id="figures-steady" title="Waiting time, in ms" count="1,000 requests a second">
              <p className="table-note">
                p50 / p99 with 1,000 connections that send 1,000 requests a second together, which is less than each server can
                answer.
              </p>
              <FigureTable label="Waiting time at 1,000 requests a second" first="Case" rows={run.steady.map(waits)} />
            </Closed>
            <Closed id="figures-uploads" title="Uploads of 100 KB per second" count="full load">
              <p className="table-note">
                nginx writes an upload of this size to a file by default. With other settings it stays in memory, or goes to
                the application as it arrives, as in Pitu.
              </p>
              <FigureTable
                label="Uploads per second"
                first="Case"
                columns={["Pitu", ...Object.keys(run.uploads[0].servers).filter((name) => name !== "Pitu")]}
                rows={run.uploads.map((c) => ({
                  name: `${c.protocol}, ${c.connections} connections${c.streams === "1" ? "" : `, ${c.streams} uploads each`}`,
                  best: c.requests.best,
                  figures: each(c, "requests"),
                }))}
              />
            </Closed>
            <Closed id="figures-memory" title="Memory, in MiB">
              <p className="table-note">
                All processes of a server together. A quiet connection is open and waits. A busy one asks again as soon as it has its
                answer. Memory that Linux itself holds for the connections is not included. With large answers over HTTP/1.1, Pitu
                uses more of that than nginx.
              </p>
              <FigureTable
                label="Memory in MiB"
                first="Case"
                rows={run.memory.map((m) => ({
                  name: memoryTitle(m),
                  best: m.best,
                  figures: m.servers,
                }))}
              />
            </Closed>
            <Closed id="figures-reloads" title="Ten reloads">
              <p className="table-note">
                100 connections send 2,000 requests a second for 20 seconds, while the configuration changes ten times. The client
                sends a request again when its connection closes before the answer. A client that may not do that, for example for an
                order form, sees an error. Only one to three runs count for each figure.
              </p>
              <FigureTable label="Ten reloads" first="Measure" rows={reloads} />
            </Closed>
            <Closed id="figures-second" title={`Pitu and nginx on ${system()} and ${system(second)}`}>
              <p className="table-note">
                The same run on a second server of the same size. Pitu in percent of nginx at full load, round by round: above 100 is
                better for requests, and below 100 for the waiting time (p99). The raw results have all other figures of the second
                server.
              </p>
              <FigureTable
                label="Pitu in percent of nginx on two servers"
                first="Case"
                columns={both.flatMap((on) => [`Requests, ${system(on)}`, `p99, ${system(on)}`])}
                rows={run.speed.map((c) => ({
                  name: speedTitle(c),
                  figures: Object.fromEntries(
                    both.flatMap((on) => {
                      const found = speedCase(c.cell, on.run);
                      return [
                        [`Requests, ${system(on)}`, found.requests.ofBase],
                        [`p99, ${system(on)}`, found.p99.ofBase],
                      ];
                    }),
                  ),
                }))}
              />
            </Closed>
          </div>
        </section>

        <section className="wrap block" id="repeat">
          <header>
            <h2>How it was measured</h2>
            <p>
              We make Pitu and we ran the tests. The scripts and results are public, so you can{" "}
              <a href={`${repo}/blob/main/${raw}/full.sh`}>repeat them</a>.
            </p>
          </header>
          <Rig />
          <div className="closed">
            <Closed id="rounds" title="Rounds and settings">
              <dl className="facts">
                <div>
                  <dt>Rounds</dt>
                  <dd>
                    Seven for speed, three for memory and reloads. The servers take turns for speed. A speed run warms up for 3 seconds and
                    measures for 6.
                  </dd>
                </div>
                <div>
                  <dt>Not counted</dt>
                  <dd>
                    {run.runs.notCounted} of {run.runs.made} speed runs, because other machines on the same host took too much of the
                    processor. They are marked in the raw results. Where a table says “Not counted”, that happened to every run.
                  </dd>
                </div>
                <div>
                  <dt>Settings</dt>
                  <dd>
                    The same certificate and application for all, TLS 1.3, no access logs. The{" "}
                    <a href={repo + "/tree/main/bench/servers"}>configurations</a> say why a setting differs from its default.
                  </dd>
                </div>
                <div>
                  <dt>Plan</dt>
                  <dd>
                    <a href={`${repo}/blob/main/${raw}/plan.md`}>Written before the run</a>.
                  </dd>
                </div>
              </dl>
            </Closed>
            <Closed id="servers" title="Specifications and versions" count="both servers">
              <section className="table-scroll" aria-label="Specifications and versions" tabIndex={0}>
                <table className="specs">
                  <thead>
                    <tr>
                      <th scope="col">Part</th>
                      <th scope="col">First server</th>
                      <th scope="col">Second server</th>
                    </tr>
                  </thead>
                  <tbody>
                    {facts.map((name) => (
                      <tr key={name}>
                        <th scope="row">{name}</th>
                        {both.map((on, i) => (
                          <td key={i}>{fact(name, on)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </Closed>
          </div>
          <div className="links">
            <a className="text-link" href={`${repo}/tree/main/${raw}`}>
              Raw results <Icon name="external" size={16} />
            </a>
            <Link className="text-link" to={document + "#four-servers-in-one-run"}>
              The document behind this page <Icon name="arrow" size={16} />
            </Link>
          </div>
        </section>

        <section className="wrap block" id="not-measured">
          <header>
            <h2>Not measured yet</h2>
          </header>
          <ul className="not-yet">
            <li>
              <Icon name="code" size={26} />
              <strong>PHP</strong>
              <a href={repo + "/issues/39"}>Issue 39</a>
            </li>
            <li>
              <Icon name="file" size={26} />
              <strong>Files from the disk</strong>
              <a href={repo + "/issues/68"}>Issue 68</a>
            </li>
            <li>
              <Icon name="layers" size={26} />
              <strong>A network, more processors</strong>
              <Link to="/docs/benchmarks">Plan</Link>
            </li>
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
