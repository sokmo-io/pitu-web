import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";
import { Code } from "~/components/code";
import { Features } from "~/components/features";
import { Footer } from "~/components/footer";
import { Actions, Button } from "~/components/button";
import { Header } from "~/components/header";
import { Github } from "~/components/icons";
import { Overview } from "~/components/overview";
import { Roadmap } from "~/components/roadmap";
import { inText, Lede, PageTitle, Part } from "~/components/section";
import { answer, mistake, Pane, Panes, plan, Printed, Terminal } from "~/components/terminal";
import { fact, system } from "~/data/compare";
import Build from "~/generated/start/build.md";
import { organization, pageMeta, repo, site } from "~/seo";
import { Way } from "~/components/way";
import File from "~/snippets/front/file.md";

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

const LargePrint = ({ children }: { children?: ReactNode }) => <Printed large>{children}</Printed>;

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
      <main id="main">
        <div className="wrap grid items-center gap-x-12 gap-y-11 pt-[clamp(56px,7.4vw,108px)] lg:grid-cols-2">
          <div className="*:entering:animate-rise">
            <PageTitle>A web server for Laravel apps</PageTitle>
            <Lede className="mt-6.5 max-w-[31em] [--wait:60ms]">
              HTTPS for every site, PHP through PHP-FPM, and one file to set it up. Open source, written in
              Rust.
            </Lede>
            <Actions className="mt-6.5 [--wait:120ms]">
              <Button primary to="/docs/getting-started">
                Get started
              </Button>
              <Button to={repo}>
                <Github /> View on GitHub
              </Button>
            </Actions>
            <p className="mt-4 text-[15px] leading-[1.6] text-pretty text-fg-subtle [--wait:180ms]">
              Pitu is in early development. Do not use it in production yet.
            </p>
          </div>
          <Panes stacked className="[--wait:160ms] entering:animate-rise">
            <Pane name="pitu.toml">
              <File components={{ pre: LargePrint }} />
            </Pane>
            <Pane name="Terminal" className="[--wait:420ms] entering:animate-appear">
              <Terminal large runs={answer} />
            </Pane>
          </Panes>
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
              HTTP/2 to a small test application, not PHP. {fact("Processors")} processors, {fact("Memory")}{" "}
              of memory, {system()}.{" "}
              <Link className={inText} to="/benchmarks">
                All results
              </Link>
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
              There is no release yet, so you build it from its source.{" "}
              <Link className={inText} to="/docs/configuration">
                All settings
              </Link>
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
              <Link className={inText} to="/builder">
                Build your pitu.toml
              </Link>
            </>
          }
        >
          <Panes>
            <Pane name="What a reload would change">
              <Terminal runs={plan} />
            </Pane>
            <Pane name="A mistake, with its line and column">
              <Terminal runs={mistake} />
            </Pane>
          </Panes>
        </Part>

        <Part id="roadmap" title="Roadmap">
          <Roadmap />
        </Part>

        <Part
          id="try"
          className="pb-[clamp(80px,10vw,148px)]"
          title="Try it on your machine"
          text={
            <>
              Rust 1.85 or newer, on Linux or macOS.{" "}
              <Link className={inText} to="/docs/getting-started">
                The guide
              </Link>{" "}
              has every step.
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
