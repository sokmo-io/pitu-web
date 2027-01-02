import type { ReactNode } from "react";
import { Link } from "react-router";
import { Closed, ClosedList, FigureTable, Note, table } from "~/components/compare";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Icon, type IconName } from "~/components/icons";
import { Overview } from "~/components/overview";
import { Rig } from "~/components/rig";
import { inText, Lede, PageTitle, Part } from "~/components/section";
import { TextLink } from "~/components/text-link";
import { Reloads } from "~/components/versus";
import {
  date,
  each,
  fact,
  first,
  memoryTitle,
  raw,
  reloadCase,
  run,
  second,
  speedCase,
  speedTitle,
  system,
} from "~/data/compare";
import { longDate } from "~/docs/library";
import { breadcrumbs, pageMeta, repo } from "~/seo";

/** One line of what is good to know about the run. */
function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 border-b border-line py-3.5 leading-[1.55] first:pt-0 last:border-0 md:grid-cols-[130px_minmax(0,1fr)]">
      <dt className="text-fg-subtle">{name}</dt>
      <dd className="text-fg-muted">{children}</dd>
    </div>
  );
}

function Missing({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <li className="grid justify-items-start gap-1.5 bg-panel p-6 text-[15px] text-fg-subtle">
      <Icon name={icon} size={26} className="mb-1.5" />
      <strong className="text-[17px] font-semibold text-fg">{title}</strong>
      {children}
    </li>
  );
}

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
      <main id="main">
        <div className="wrap pt-[clamp(40px,5vw,76px)]">
          <PageTitle>Benchmarks</PageTitle>
          <Lede className="mt-5 mb-[clamp(32px,4vw,52px)]">
            Pitu beside nginx on the same server, over HTTPS.
          </Lede>
          <Overview />
          <p className="mt-6 max-w-[68ch] text-[15px] leading-[1.6] text-pretty text-fg-subtle">
            Measured on {longDate(date)} with HTTP/2 on {system()}. A server is better only when it wins every
            round on{" "}
            <a className={inText} href="#servers">
              both test servers
            </a>
            . Each test has its own scale.
          </p>
        </div>

        <Part
          id="reloads"
          title="Ten configuration reloads, 100 clients"
          text={<>Each square is one client at one reload. It is full when the connection stayed open.</>}
        >
          <Reloads />
        </Part>

        <Part
          id="figures"
          title="All figures"
          text={<>All four servers. Bold is the best in every round on {system()}.</>}
        >
          <ClosedList>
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
              <Note>
                p50 / p99: half of the requests are faster than the first number, and 99 of 100 faster than
                the second. The range is that of the p99. A request that still waits at the end of a run is
                not counted, which flatters a server that lets some clients wait.{" "}
                <Link className={inText} to={document + "#speed-in-the-common-run"}>
                  The document
                </Link>{" "}
                has the averages.
              </Note>
              <FigureTable label="Waiting time at full load" first="Case" rows={run.speed.map(waits)} />
            </Closed>
            <Closed id="figures-steady" title="Waiting time, in ms" count="1,000 requests a second">
              <Note>
                p50 / p99 with 1,000 connections that send 1,000 requests a second together, which is less
                than each server can answer.
              </Note>
              <FigureTable
                label="Waiting time at 1,000 requests a second"
                first="Case"
                rows={run.steady.map(waits)}
              />
            </Closed>
            <Closed id="figures-uploads" title="Uploads of 100 KB per second" count="full load">
              <Note>
                nginx writes an upload of this size to a file by default. With other settings it stays in
                memory, or goes to the application as it arrives, as in Pitu.
              </Note>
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
              <Note>
                All processes of a server together. A quiet connection is open and waits. A busy one asks
                again as soon as it has its answer. Memory that Linux itself holds for the connections is not
                included. With large answers over HTTP/1.1, Pitu uses more of that than nginx.
              </Note>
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
              <Note>
                100 connections send 2,000 requests a second for 20 seconds, while the configuration changes
                ten times. The client sends a request again when its connection closes before the answer. A
                client that may not do that, for example for an order form, sees an error. Only one to three
                runs count for each figure.
              </Note>
              <FigureTable label="Ten reloads" first="Measure" rows={reloads} />
            </Closed>
            <Closed id="figures-second" title={`Pitu and nginx on ${system()} and ${system(second)}`}>
              <Note>
                The same run on a second server of the same size. Pitu in percent of nginx at full load, round
                by round: above 100 is better for requests, and below 100 for the waiting time (p99). The raw
                results have all other figures of the second server.
              </Note>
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
          </ClosedList>
        </Part>

        <Part
          id="repeat"
          title="How it was measured"
          text={
            <>
              We make Pitu and we ran the tests. The scripts and results are public, so you can{" "}
              <a className={inText} href={`${repo}/blob/main/${raw}/full.sh`}>
                repeat them
              </a>
              .
            </>
          }
        >
          <Rig />
          <ClosedList className="mt-7">
            <Closed id="rounds" title="Rounds and settings">
              <dl>
                <Fact name="Rounds">
                  Seven for speed, three for memory and reloads. The servers take turns for speed. A speed run
                  warms up for 3 seconds and measures for 6.
                </Fact>
                <Fact name="Not counted">
                  {run.runs.notCounted} of {run.runs.made} speed runs, because other machines on the same host
                  took too much of the processor. They are marked in the raw results. Where a table says “Not
                  counted”, that happened to every run.
                </Fact>
                <Fact name="Settings">
                  The same certificate and application for all, TLS 1.3, no access logs. The{" "}
                  <a className={inText} href={repo + "/tree/main/bench/servers"}>
                    configurations
                  </a>{" "}
                  say why a setting differs from its default.
                </Fact>
                <Fact name="Plan">
                  <a className={inText} href={`${repo}/blob/main/${raw}/plan.md`}>
                    Written before the run
                  </a>
                  .
                </Fact>
              </dl>
            </Closed>
            <Closed id="servers" title="Specifications and versions" count="both servers">
              <section className={table.scroll} aria-label="Specifications and versions" tabIndex={0}>
                <table className={table.whole}>
                  <thead className={table.top}>
                    <tr>
                      <th scope="col" className={`${table.column} w-[24%]`}>
                        Part
                      </th>
                      <th scope="col" className={table.column}>
                        First server
                      </th>
                      <th scope="col" className={table.column}>
                        Second server
                      </th>
                    </tr>
                  </thead>
                  <tbody className={table.rows}>
                    {facts.map((name) => (
                      <tr key={name}>
                        <th scope="row" className={table.row}>
                          {name}
                        </th>
                        {both.map((on, i) => (
                          <td key={i} className={table.cell}>
                            {fact(name, on)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </Closed>
          </ClosedList>
          <div className="mt-5 flex flex-wrap gap-x-7 gap-y-1">
            <TextLink to={`${repo}/tree/main/${raw}`}>Raw results</TextLink>
            <TextLink to={document + "#four-servers-in-one-run"}>The document behind this page</TextLink>
          </div>
        </Part>

        <Part id="not-measured" className="pb-[clamp(72px,9vw,128px)]" title="Not measured yet">
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-px overflow-hidden rounded-[10px] border border-line bg-line">
            <Missing icon="code" title="PHP">
              <a className={inText} href={repo + "/issues/39"}>
                Issue 39
              </a>
            </Missing>
            <Missing icon="file" title="Files from the disk">
              <a className={inText} href={repo + "/issues/68"}>
                Issue 68
              </a>
            </Missing>
            <Missing icon="layers" title="A network, more processors">
              <Link className={inText} to="/docs/benchmarks">
                Plan
              </Link>
            </Missing>
          </ul>
        </Part>
      </main>
      <Footer />
    </>
  );
}
