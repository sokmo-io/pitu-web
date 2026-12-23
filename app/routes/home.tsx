import { Link } from "react-router";
import { useArrive } from "~/components/arrive";
import { Code } from "~/components/code";
import { Compared } from "~/components/compared";
import { Flow } from "~/components/flow";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Github, Icon } from "~/components/icons";
import { Mark } from "~/components/marks";
import { Numbers } from "~/components/numbers";
import { Overview } from "~/components/overview";
import { Phases } from "~/components/phases";
import { Routing } from "~/components/routing";
import { Start } from "~/components/start";
import { PlannedForLaravel, ReleaseSwitch } from "~/components/switch";
import { Works, WorksIntro } from "~/components/works";
import Example from "~/generated/example.md";
import Mistake from "~/generated/start/mistake.md";
import project from "~/generated/project.json";
import { organization, pageMeta, repo, site } from "~/seo";
import "./home.css";
import "./front.css";
import "~/components/flow.css";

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

const help = [
  ["Changelog", repo + "/blob/main/CHANGELOG.md"],
  ["Issues", repo + "/issues"],
  ["Contribute", repo + "/blob/main/CONTRIBUTING.md"],
  ["Report a vulnerability", repo + "/security/advisories/new"],
] as const;

export default function Home() {
  useArrive();
  return (
    <>
      <Header />
      <main id="main" className="home front">
        <div className="wrap hero">
          <div className="hero-text">
            <h1>
              The web server for Laravel apps. <span>Built in Rust.</span>
            </h1>
            <div>
              <p className="lede">
                Pitu answers your visitors over HTTPS and sends each request to the right application on your server.
              </p>
              <p className="warning">
                <Icon name="warning" size={18} />
                Version {project.version}. Not for production yet.
              </p>
              <div className="actions">
                <Link className="button primary" to="/docs/getting-started">
                  Try it on your machine
                </Link>
                <a className="button" href={repo}>
                  <Github /> GitHub
                </a>
              </div>
            </div>
          </div>
          <Flow />
        </div>

        <Numbers />

        <section id="works" className="wrap block">
          <header>
            <h2>What works today</h2>
            <WorksIntro />
          </header>
          <Works />
        </section>

        <section id="configuration" className="wrap block">
          <header>
            <h2>One short file for your sites</h2>
            <p>Choose a request to see which lines decide about it.</p>
          </header>
          <Routing>
            <Example components={{ pre: Code }} />
          </Routing>
          <div className="mistake arrive">
            <Mistake />
            <p>Pitu names the line and column of a mistake, and keeps the file that worked.</p>
          </div>
        </section>

        <section id="speed" className="wrap block">
          <header>
            <h2>Speed and memory against nginx</h2>
            <p>
              The same application on the same small server. The <Link to="/benchmarks">Benchmarks page</Link> has every
              test, with Apache, Caddy and waiting times.
            </p>
          </header>
          <Overview heading="h3" folded />
        </section>

        <section id="switch" className="band">
          <div className="wrap">
            <header>
              <h2>Next: a release switch</h2>
              <div>
                <p className="planned-note">
                  <Mark state="planned" /> Planned for phase 1, <a href={repo + "/issues/15"}>issue 15</a>
                </p>
                <p>
                  Pitu will check a new release before visitors see it. If a check fails, they stay on the old one or go
                  back to it.
                </p>
              </div>
            </header>
            <ReleaseSwitch />
            <PlannedForLaravel repo={repo} />
          </div>
        </section>

        <section id="different" className="wrap block">
          <header>
            <h2>Compared with nginx and Caddy</h2>
            <p className="legend">
              {(
                [
                  ["yes", "Yes"],
                  ["partly", "In part"],
                  ["no", "No"],
                  ["planned", "Planned"],
                ] as const
              ).map(([state, text]) => (
                <span key={state}>
                  <Mark state={state} /> {text}
                </span>
              ))}
            </p>
          </header>
          <Compared />
        </section>

        <section id="roadmap" className="wrap block">
          <header>
            <h2>Roadmap</h2>
            <p>There are no dates. A phase is done when its checks pass.</p>
          </header>
          <Phases />
        </section>

        <section id="try" className="wrap block">
          <header>
            <h2>Try it on your machine</h2>
            <p>
              The <Link to="/docs/getting-started">guide</Link> goes on with HTTPS and a reload.
            </p>
          </header>
          <Start />
          <ul className="help" id="help">
            {help.map(([title, href]) => (
              <li key={title}>
                <a href={href}>
                  <strong>{title}</strong>
                  <Icon name="external" size={16} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
