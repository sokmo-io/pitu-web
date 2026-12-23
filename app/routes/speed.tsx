import { Link } from "react-router";
import { Bars, Failures } from "~/components/bars";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Icon } from "~/components/icons";
import { Mark } from "~/components/marks";
import {
  best,
  connections,
  failures,
  format,
  latency,
  memory,
  nginxAhead,
  requests,
  rows,
  run,
  start,
  targets,
  tuned,
  variants,
  type Figure,
  type Row,
} from "~/data/benchmark";
import { longDate } from "~/docs/library";
import { breadcrumbs, pageMeta } from "~/seo";
import "./home.css";
import "./speed.css";

export function meta() {
  return pageMeta(
    "/speed",
    "Speed · Pitu",
    "Pitu’s prototype against nginx and Caddy on Linux: throughput, latency, TLS, memory and release switches, and where nginx is better.",
    [
      breadcrumbs([
        ["Pitu", "/"],
        ["Speed", "/speed"],
      ]),
    ],
  );
}

function Value({ figure, row, lead }: { figure: Figure | null; row: Row; lead: boolean }) {
  if (!figure) return <td className="quiet">Not measured</td>;
  const { median, low, high } = figure;
  return (
    <td>
      <span className={lead ? "figure lead" : "figure"}>
        {format(median, row)}
        {row.unit && <small> {row.unit}</small>}
      </span>
      {low !== undefined && high !== undefined && (
        <span className="range">
          {format(low, row)} to {format(high, row)}
        </span>
      )}
    </td>
  );
}

function Result({ met, children }: { met?: boolean; children: string | null }) {
  return (
    <span className="cell">
      <Mark state={met === undefined ? "next" : met ? "yes" : "missed"} />
      <span>
        {children && <span className="result">{children}</span>}
        <span className={met === false ? "missed" : "quiet"}>
          {met === undefined ? "Not measured yet" : met ? "Met" : "Missed"}
        </span>
      </span>
    </span>
  );
}

export default function Speed() {
  return (
    <>
      <Header />
      <main id="main" className="home speed">
        <div className="wrap speed-intro">
          <Link to="/benchmarks" className="earlier">
            <span>
              <strong>These are earlier runs.</strong> They measured a prototype. The newest run measures Pitu itself.
            </span>
            <span className="earlier-to">
              Benchmarks <Icon name="arrow" size={16} />
            </span>
          </Link>
          <h1>Speed of the prototype</h1>
          <p className="lede">
            The goal is to be faster than nginx. The first prototype is not there yet, and a tuned one is ahead over
            HTTP/1.1.
          </p>
          <p>
            These are figures of a small prototype of Pitu’s engine, not of Pitu itself. They were measured on{" "}
            {longDate(run.date)} with load from a second machine.
          </p>
        </div>

        <section className="wrap block" id="linux">
          <header>
            <h2>Against nginx and Caddy</h2>
            <p>
              nginx was ahead on requests, on latency and on memory when busy. The prototype was ahead on new
              connections, idle memory, release switches and cold start.
            </p>
          </header>
          <div className="charts">
            {[requests, memory, latency].map((chart) => (
              <Bars key={chart.title} {...chart} servers={run.servers} />
            ))}
            <Failures title="Failed requests in 24 release switches" row={failures} servers={run.servers} />
            {[connections, start].map((chart) => (
              <Bars key={chart.title} {...chart} servers={run.servers} />
            ))}
          </div>
        </section>

        <section className="wrap block" id="tuned">
          <header>
            <h2>After tuning</h2>
            <p>
              One runtime for each processor, fewer allocations and link-time optimisation. nginx ran again beside the
              tuned prototype. Over HTTP/2 the two are level. This work now goes into Pitu.
            </p>
          </header>
          <Bars {...tuned} servers={variants.servers} />
          <div className="links">
            <a className="text-link" href={variants.raw}>
              Raw results <Icon name="external" size={16} />
            </a>
            <Link className="text-link" to={variants.explained}>
              Every variant, and what was not measured <Icon name="arrow" size={16} />
            </Link>
          </div>
        </section>

        <section className="wrap block" id="nginx">
          <header>
            <h2>Where nginx is better</h2>
            <p>If you need a web server today, these are good reasons to choose it.</p>
          </header>
          <dl className="ruled">
            {nginxAhead.map((item) => (
              <div key={item.title}>
                <dt>{item.title}</dt>
                <dd>{item.text}</dd>
                <dd className="where">
                  <Link to={item.source[1]}>{item.source[0]}</Link>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap block" id="targets">
          <header>
            <h2>Targets</h2>
            <p>
              Pitu has to meet these before Sokmo recommends it. The results are the plain prototype’s. The{" "}
              <Link to="/docs/benchmarks">benchmark plan</Link> describes each scenario.
            </p>
          </header>
          <div className="surface">
            <table className="targets">
              <thead>
                <tr>
                  <th scope="col">Measure</th>
                  <th scope="col">Target</th>
                  <th scope="col">Prototype</th>
                </tr>
              </thead>
              <tbody>
                {targets.map((t) => (
                  <tr key={t.metric}>
                    <th scope="row">{t.metric}</th>
                    <td>{t.target}</td>
                    <td>
                      <Result met={t.met}>{t.result}</Result>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="wrap block" id="figures">
          <header>
            <h2>All figures</h2>
            <p>The median, then the full range. The best figure of each row is bold.</p>
          </header>
          <div className="surface">
            <section className="table-scroll" aria-label="All figures" tabIndex={0}>
              <table className="results stack">
                <thead>
                  <tr>
                    <th scope="col">Measure</th>
                    {run.servers.map((server) => (
                      <th scope="col" key={server}>
                        {server}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.measure}>
                      <th scope="row">
                        {row.measure}
                        {row.note && <span className="range">{row.note}</span>}
                      </th>
                      {row.figures.map((figure, i) => (
                        <Value key={run.servers[i]} figure={figure} row={row} lead={best(row) === i} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
          <dl className="facts">
            <div>
              <dt>Machines</dt>
              <dd>{run.machine}</dd>
            </div>
            <div>
              <dt>Method</dt>
              <dd>{run.method}</dd>
            </div>
            <div>
              <dt>Versions</dt>
              <dd>{run.versions}</dd>
            </div>
          </dl>
          <div className="links">
            <a className="text-link" href={run.repeat}>
              Repeat the run <Icon name="external" size={16} />
            </a>
            <a className="text-link" href={run.raw}>
              Raw results <Icon name="external" size={16} />
            </a>
            <Link className="text-link" to={run.explained}>
              What they show, and what not <Icon name="arrow" size={16} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
