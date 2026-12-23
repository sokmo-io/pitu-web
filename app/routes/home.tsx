import { Link } from "react-router";
import { Additions } from "~/components/additions";
import { Bars, Failures } from "~/components/bars";
import { Code } from "~/components/code";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Github, Icon } from "~/components/icons";
import { Mark, type State } from "~/components/marks";
import { Phases } from "~/components/phases";
import { Plan } from "~/components/plan";
import { Routing } from "~/components/routing";
import { ReleaseSwitch } from "~/components/switch";
import { failures, requests, run } from "~/data/benchmark";
import { commit, date, longDate } from "~/docs/library";
import Example from "~/generated/example.md";
import project from "~/generated/project.json";
import { organization, pageMeta, repo, site } from "~/seo";
import "./home.css";

const description =
  "Pitu is a web server and reverse proxy in Rust for the Laravel sites on a Sokmo server. It is in development and not ready for production.";

export function meta() {
  return pageMeta("/", "Pitu · The web server for Laravel apps", description, [
    {
      "@context": "https://schema.org",
      "@graph": [
        organization,
        { "@type": "WebSite", "@id": site + "/#website", url: site + "/", name: "Pitu" },
        {
          "@type": "SoftwareSourceCode",
          name: "Pitu",
          url: site + "/",
          description,
          codeRepository: repo,
          programmingLanguage: "Rust",
          license: "https://opensource.org/license/mit",
          creativeWorkStatus: "In development",
          publisher: { "@id": organization["@id"] },
        },
      ],
    },
  ]);
}

/** Short forms of what the README says works today. A changed sentence there needs a new one here. */
const works = [
  ["A server for HTTP/1.1 and HTTP/2 that sends each request to the right site", "Sends HTTP/1.1 and HTTP/2 requests to the right site"],
  ["HTTPS with automatic certificates", "Gets and renews HTTPS certificates by itself"],
  ["Request checks that refuse malformed", "Refuses malformed requests"],
  ["A configuration check that names the line", "Reloads its file with connections open"],
  ["Quiet connections that give their memory back", "Gives memory back when a connection is quiet"],
  ["Limits on size, time and connections", "Limits size, time and connections"],
].map(([start, short], i) => {
  if (!project.works[i]?.startsWith(start) || project.works.length !== 6)
    throw new Error("What works today has changed: " + project.works[i]);
  return short;
});
const next = project.next
  .replace(" come next.", "")
  .split(/, | and /)
  .map((text) => text[0].toUpperCase() + text.slice(1));

function Standing() {
  return (
    <section className="wrap standing" aria-labelledby="state-title">
      <div>
        <h2 id="state-title">Where it stands</h2>
        <p>
          Version {project.version}, {longDate(date)}, commit{" "}
          <a href={`${repo}/commit/${commit}`}>{commit.slice(0, 7)}</a>
        </p>
      </div>
      <div>
        <h3>Works today</h3>
        <ul>
          {works.map((text) => (
            <li key={text}>
              <Mark state="yes" />
              {text}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3>Comes next</h3>
        <ul className="standing-next">
          {next.map((text) => (
            <li key={text}>
              <Mark state="next" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const words: Record<"yes" | "partly" | "no", RegExp> = {
  yes: /^(Yes|`nginx -t`)/,
  partly: /^(Partly|Optional|Experimental|Paid)/,
  no: /^No\b/,
};
function stateOf(cell: string) {
  const state = (["yes", "partly", "no"] as const).find((name) => words[name].test(cell));
  if (!state) throw new Error("The comparison has a new kind of answer: " + cell);
  return state;
}

/** The survey marks what it did not check again with [K]. */
function Cell({ children, planned }: { children: string; planned?: boolean }) {
  const [text, unchecked] = children.split(" [K]");
  const state = stateOf(children);
  return (
    <td>
      <span className="cell">
        <Mark state={planned && state === "yes" ? "planned" : state} />
        <span>
          {state === "partly" && text !== "Partly" && <span className="sr-only">Partly: </span>}
          {text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}
          {unchecked !== undefined && <span className="unchecked">*</span>}
        </span>
      </span>
    </td>
  );
}

function Comparison() {
  return (
    <>
      <section className="table-scroll" aria-labelledby="compare-title" tabIndex={0}>
        <table className="compare">
          <caption id="compare-title">nginx and Caddy today, Pitu as planned</caption>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">nginx</th>
              <th scope="col">Caddy</th>
              <th scope="col">Pitu, planned</th>
            </tr>
          </thead>
          <tbody>
            {project.compared.map((row) => (
              <tr key={row.feature}>
                <th scope="row">{row.feature}</th>
                <Cell>{row.nginx}</Cell>
                <Cell>{row.caddy}</Cell>
                <Cell planned>{row.pitu}</Cell>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <ul className="legend">
        {(
          [
            ["yes", "Yes"],
            ["partly", "In part"],
            ["no", "No"],
            ["planned", "Planned"],
          ] as const
        ).map(([state, text]) => (
          <li key={state}>
            <Mark state={state} /> {text}
          </li>
        ))}
        <li>
          <span>
            * Known before the <Link to="/docs/research/existing-servers">survey of 22 December 2026</Link>, not checked
            again
          </span>
        </li>
      </ul>
    </>
  );
}

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="home">
        <div className="wrap intro">
          <div>
            <h1>
              The web server for Laravel apps. <span>Built in Rust.</span>
            </h1>
            <p className="lede">
              Pitu stands in front of the Laravel sites on one server and sends each request to the right one.
            </p>
            <p>
              It is being built for servers with <a href="https://sokmo.io">Sokmo</a>, the open-source server panel, as a
              choice beside Caddy and nginx.
            </p>
            <p className="warning">Do not use it in production yet. It is in early development.</p>
            <div className="actions">
              <Link className="button primary" to="/docs/getting-started">
                Try it on your machine
              </Link>
              <a className="button" href={repo}>
                <Github /> GitHub
              </a>
            </div>
          </div>
          <Plan />
        </div>
        <Standing />

        <section id="switch" className="wrap block">
          <header>
            <h2>How a release switch works</h2>
            <p>
              Planned for phase 1 (<a href={repo + "/issues/15"}>#15</a>). The <Link to="/docs/research/engine-prototypes">prototype</Link> does
              it already, and no request failed in its tests.
            </p>
          </header>
          <ReleaseSwitch />
        </section>

        <section id="configuration" className="wrap block">
          <header>
            <h2>A site is a name and a port</h2>
            <p>
              This file is complete, and it works today. <Link to="/docs/configuration">Configuration</Link> lists every
              setting. Pitu names the line and column of a mistake.
            </p>
          </header>
          <div className="config">
            <div className="file">
              <span className="mono">pitu.toml</span>
              <Example components={{ pre: Code }} />
            </div>
            <Routing />
          </div>
        </section>

        <section id="different" className="wrap block">
          <header>
            <h2>What it adds to nginx and Caddy</h2>
            <p>All of this is planned, for phases 1 and 3. The drawings are examples.</p>
          </header>
          <Additions />
          <Comparison />
        </section>

        <section id="speed" className="wrap block">
          <header>
            <h2>Speed so far</h2>
            <p>
              This is an early prototype, not Pitu itself, and nginx answers more requests. A tuned prototype was ahead
              over HTTP/1.1 and level over HTTP/2.
            </p>
          </header>
          <div className="charts">
            <Bars {...requests} servers={run.servers} />
            <Failures title="Failed requests in 24 release switches" row={failures} servers={run.servers} />
          </div>
          <Link className="text-link" to="/speed">
            All figures, and where nginx is better <Icon name="arrow" size={16} />
          </Link>
        </section>

        <section id="roadmap" className="wrap block">
          <header>
            <h2>Roadmap</h2>
            <p>Five phases, without dates. Each one is done when its checks pass.</p>
          </header>
          <Phases />
        </section>

        <section id="help" className="wrap block">
          <div className="follow">
            <h2>Follow it, or help</h2>
            <ul>
              <li>
                <a href={repo + "/blob/main/CHANGELOG.md"}>Read the changelog</a>
              </li>
              <li>
                <a href={repo + "/issues"}>Open an issue</a>
              </li>
              <li>
                <a href={repo + "/blob/main/CONTRIBUTING.md"}>Contribute code</a>
              </li>
              <li>
                <a href={repo + "/security/advisories/new"}>Report a vulnerability</a>
              </li>
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
