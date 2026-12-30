import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";
import { Code } from "~/components/code";
import { Features } from "~/components/features";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Github } from "~/components/icons";
import { Overview } from "~/components/overview";
import { Roadmap } from "~/components/roadmap";
import { answer, mistake, Pane, plan, Terminal } from "~/components/terminal";
import { fact, system } from "~/data/compare";
import Build from "~/generated/start/build.md";
import { organization, pageMeta, repo, site } from "~/seo";
import { Way } from "~/components/way";
import File from "~/snippets/front/file.md";
import "./home.css";
import "./front.css";

const description =
  "Pitu is an open source web server and reverse proxy in Rust for Laravel apps, by Sokmo. It is in development and not ready for production.";

export function meta() {
  return pageMeta("/", "Pitu · A web server for Laravel apps", description, [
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

function Part({ id, title, text, children }: { id: string; title: string; text?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="wrap part">
      <header>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </header>
      {children}
    </section>
  );
}

export default function Home() {
  // The entrance plays once. Somebody who comes back from another page of the website has seen it.
  useEffect(
    () => () => {
      document.documentElement.dataset.entered = "";
    },
    [],
  );
  return (
    <>
      <Header />
      <main id="main" className="home front">
        <div className="wrap hero">
          <div className="hero-text">
            <h1>A web server for Laravel apps</h1>
            <p className="lede">
              HTTPS for every site, PHP through PHP-FPM, and one file to set it up. Open source, written in Rust.
            </p>
            <div className="actions">
              <Link className="button primary" to="/docs/getting-started">
                Get started
              </Link>
              <a className="button" href={repo}>
                <Github /> View on GitHub
              </a>
            </div>
            <p className="hero-status">Pitu is in early development. Do not use it in production yet.</p>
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
          text="PHP, Rust and Go apps, side by side on the same machine."
        >
          <Way />
        </Part>

        <Part
          id="speed"
          title="Measured against nginx"
          text={
            <>
              HTTP/2 to a small test application, not PHP. {fact("Processors")} processors, {fact("Memory")} of memory, {system()}.{" "}
              <Link to="/benchmarks">All results</Link>
            </>
          }
        >
          <Overview />
        </Part>

        <Part
          id="works"
          title="What it does today"
          text={
            <>
              There is no release yet, so you build it from its source. <Link to="/docs/configuration">All settings</Link>
            </>
          }
        >
          <Features />
        </Part>

        <Part
          id="configuration"
          title="See a change before you make it"
          text={
            <>
              Pitu lists what a reload would change, and names the line of a mistake. No file yet?{" "}
              <Link to="/builder">Build your pitu.toml</Link>
            </>
          }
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
        >
          <Roadmap />
        </Part>

        <Part
          id="try"
          title="Try it on your machine"
          text={
            <>
              Rust 1.85 or newer, on Linux or macOS. <Link to="/docs/getting-started">The guide</Link> has every step.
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
