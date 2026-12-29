import type { ReactNode } from "react";
import { Link } from "react-router";
import { Code } from "~/components/code";
import { Features } from "~/components/features";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Github } from "~/components/icons";
import { Measured } from "~/components/measured";
import { Roadmap } from "~/components/roadmap";
import { answer, mistake, Pane, plan, Terminal } from "~/components/terminal";
import { run } from "~/data/compare";
import { longDate } from "~/docs/library";
import project from "~/generated/project.json";
import Build from "~/generated/start/build.md";
import { organization, pageMeta, repo, site } from "~/seo";
import { Way } from "~/components/way";
import File from "~/snippets/front/file.md";
import "./home.css";
import "./front.css";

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

function Part({ id, title, text, children }: { id: string; title: string; text: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="wrap part">
      <header>
        <h2>{title}</h2>
        <p>{text}</p>
      </header>
      {children}
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="home front">
        <div className="wrap hero">
          <div className="hero-text">
            <h1>The web server for Laravel apps</h1>
            <p className="lede">
              Pitu gives your sites HTTPS, runs PHP through PHP-FPM and sends requests to your Rust and Go apps. It is open
              source and written in Rust.
            </p>
            <div className="actions">
              <Link className="button primary" to="/docs/getting-started">
                Get started
              </Link>
              <a className="button" href={repo}>
                <Github /> View on GitHub
              </a>
            </div>
            <p className="hero-status">Version {project.version} is for testing. Do not use it in production yet.</p>
          </div>
          <div className="panes stacked">
            <Pane name="pitu.toml">
              <File components={{ pre: ({ children }: { children?: ReactNode }) => <pre tabIndex={0}>{children}</pre> }} />
            </Pane>
            <Pane name="Terminal">
              <Terminal runs={answer} />
            </Pane>
          </div>
        </div>

        <Part
          id="way"
          title="One server in front of every site"
          text="Each host name has its own application. PHP, Rust and Go sites run side by side on the same machine."
        >
          <Way />
        </Part>

        <Part
          id="speed"
          title="Measured against nginx"
          text={
            <>
              The same application on the same small server, measured on {longDate(run.date)}. The{" "}
              <Link to="/benchmarks">Benchmarks page</Link> has every result, with Apache, Caddy and the commands.
            </>
          }
        >
          <Measured />
        </Part>

        <Part
          id="works"
          title="What it does today"
          text={
            <>
              Everything here is in version {project.version}. The <Link to="/docs/configuration">reference</Link> has
              every setting.
            </>
          }
        >
          <Features />
        </Part>

        <Part
          id="configuration"
          title="See a change before you make it"
          text="Pitu compares the file in use with your next one. If a file has a mistake, a reload keeps the one that works, and open connections stay open."
        >
          <div className="panes">
            <Pane name="What a reload would change">
              <Terminal runs={plan} />
            </Pane>
            <Pane name="A mistake, with its line and column">
              <Terminal runs={mistake} />
            </Pane>
          </div>
        </Part>

        <Part
          id="roadmap"
          title="Roadmap"
          text="Next comes a release switch with a health check, and HTTP/3 follows. There are no dates: a phase is done when its checks pass."
        >
          <Roadmap />
        </Part>

        <Part
          id="try"
          title="Try it on your machine"
          text={
            <>
              You need Rust 1.85 or newer, on Linux or macOS. The <Link to="/docs/getting-started">guide</Link> goes on
              with a first site, HTTPS and a reload.
            </>
          }
        >
          <Build components={{ pre: Code }} />
        </Part>
      </main>
      <Footer />
    </>
  );
}
