import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import type { Group, Page } from "~/docs/library";
import { Icon } from "./icons";
import { Mark } from "./marks";

/** The document that the parts below belong to. */
export const Shown = createContext<{ page?: Page; group?: Group }>({});

const kinds = {
  today: ["yes", "Works today"],
  partly: ["partly", "Works in part"],
  plan: ["planned", "Plan"],
  research: ["next", "Research"],
  decision: ["yes", "Decision"],
} as const;
export type Kind = keyof typeof kinds;

/** What a document describes: what works, what is planned, what was found out or what was decided. */
export function Kind({ page }: { page: Pick<Page, "kind" | "state" | "progress" | "plan"> }) {
  if (!page.kind) return null;
  const { kind, state, progress, plan } = page;
  const [mark, name] = kinds[kind as Kind];
  // A draft or a proposal is not decided yet.
  const open = state && !state.startsWith("Accepted");
  return (
    <span className="kind">
      <Mark state={open ? "planned" : mark} />
      {state ? `${name}: ${state.toLowerCase()}` : name}
      {/* The index can call an accepted decision a plan: it is decided, and not built yet. */}
      {plan && kind === "decision" && <small>Plan</small>}
      {progress && (
        <small>
          {progress.done} of {progress.all} {progress.of} done
        </small>
      )}
    </span>
  );
}

export function Progress({ done, all }: { done: string; all: string }) {
  return (
    <p className="progress">
      <span className="progress-line" aria-hidden="true">
        <span style={{ width: `${((Number(done) / Number(all)) * 100).toFixed(1)}%` }} />
      </span>
      {done} of {all} done
    </p>
  );
}

/* Drawings in the head. The build works out what they show from the document (markdown/document.ts). */
type Art =
  | { steps: { id: string; title: string }[] }
  | { sites: { host: string; port: string }[] }
  | { counts: Record<string, number> }
  | { percent: number[] };

function Steps({ steps }: { steps: { id: string; title: string }[] }) {
  return (
    <ol className="art-steps">
      {steps.map(({ id, title }) => (
        <li key={id}>
          <a href={"#" + id}>{title}</a>
        </li>
      ))}
    </ol>
  );
}

/** One file, and the sites that it describes. */
function Sites({ sites }: { sites: { host: string; port: string }[] }) {
  return (
    <div className="art-sites" aria-hidden="true">
      <div className="art-file">
        <b>pitu.toml</b>
        {sites.map((site) => (
          <p key={site.host}>
            <i />
            <i />
            <i />
          </p>
        ))}
      </div>
      <svg viewBox="0 0 40 120" preserveAspectRatio="none">
        <path d="M0 48H40M0 94H40" />
      </svg>
      <ul>
        {sites.map((site) => (
          <li key={site.host}>
            <b>{site.host}</b>
            <span>127.0.0.1:{site.port}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const priorities = ["Must", "Should", "Could"] as const;
const phases = ["0", "1", "2", "3", "4"];
const sum = (counts: Record<string, number>, priority?: string, phase?: string) =>
  Object.entries(counts).reduce((all, [key, n]) => {
    const [p, f] = key.split("-");
    return (priority && p !== priority) || (phase && f !== phase) ? all : all + n;
  }, 0);

/** One column for each phase, with one part for each priority. */
function Columns({ counts }: { counts: Record<string, number> }) {
  const top = Math.max(...phases.map((phase) => sum(counts, undefined, phase)));
  return (
    <figure className="art-columns" aria-label="Features in each phase">
      <svg viewBox="0 0 250 104" role="img" aria-label={phases.map((p) => `Phase ${p}: ${sum(counts, undefined, p)}`).join(", ")}>
        {phases.map((phase, i) => {
          let y = 84;
          return (
            <g key={phase}>
              {priorities.map((priority) => {
                const height = (sum(counts, priority, phase) / top) * 66;
                if (!height) return null;
                y -= height;
                return (
                  <rect
                    key={priority}
                    className={priority.toLowerCase()}
                    x={i * 51}
                    y={y.toFixed(1)}
                    width="40"
                    height={Math.max(height - 1.5, 1.5).toFixed(1)}
                    rx="2.5"
                  />
                );
              })}
              <text x={i * 51 + 20} y={y - 5}>
                {sum(counts, undefined, phase)}
              </text>
              <text className="phase-of" x={i * 51 + 20} y="100">
                {phase}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        {priorities.map((priority) => (
          <span key={priority} className={priority.toLowerCase()}>
            {priority}
          </span>
        ))}
        <span>by phase</span>
      </figcaption>
    </figure>
  );
}

/** The measured speed against nginx: up where Pitu answers more requests, down where it answers fewer. */
function Percent({ percent }: { percent: number[] }) {
  return (
    <Link to="/benchmarks" className="art-link">
      <svg viewBox="0 0 250 84" aria-hidden="true">
        {percent.map((p, i) => {
          const height = Math.abs(p - 100) * 1.3;
          return (
            <rect
              key={i}
              className={Math.abs(p - 100) < 10 ? "level" : p > 100 ? "ahead" : "nginx-ahead"}
              x={i * 31.6}
              y={(p > 100 ? 61 - height : 63).toFixed(1)}
              width="24"
              height={height.toFixed(1)}
              rx="2.5"
            />
          );
        })}
        <path d="M0 62H250" />
      </svg>
      <span>
        <strong>First results against nginx</strong>
        Pitu is ahead in {percent.filter((p) => p >= 110).length} of {percent.length} tests of speed
        <Icon name="arrow" size={16} />
      </span>
    </Link>
  );
}

function Drawing({ art }: { art: Art }) {
  if ("steps" in art) return <Steps {...art} />;
  if ("sites" in art) return <Sites {...art} />;
  if ("counts" in art) return <Columns {...art} />;
  return <Percent {...art} />;
}

/** The pictures of the guides, by the name of the document. */
const pictures = import.meta.glob<string>("~/docs/art/*.svg", { eager: true, query: "?raw", import: "default" });
const picture = (page?: Page) => {
  const name = page?.file.match(/^docs\/guides\/([\w-]+)\.md$/)?.[1];
  return name && Object.entries(pictures).find(([file]) => file.endsWith(`/${name}.svg`))?.[1];
};

function CopyMarkdown({ path }: { path: string }) {
  const [state, setState] = useState<"" | "done" | "failed">("");
  useEffect(() => {
    if (!state) return;
    const timeout = window.setTimeout(() => setState(""), 2200);
    return () => clearTimeout(timeout);
  }, [state]);
  async function copy() {
    const text = fetch(path + ".md").then((response) => {
      if (!response.ok) throw new Error();
      return response.text();
    });
    try {
      // Safari copies only when the text is promised during the click.
      await navigator.clipboard.write([
        new ClipboardItem({ "text/plain": text.then((markdown) => new Blob([markdown], { type: "text/plain" })) }),
      ]);
      setState("done");
    } catch {
      setState("failed");
    }
  }
  return (
    <button type="button" onClick={copy}>
      <Icon name={state === "done" ? "check" : "copy"} size={16} />
      <span role="status">{state === "done" ? "Copied" : state ? "Copy failed" : "Copy page"}</span>
    </button>
  );
}

export function DocHead({ art, children }: { art?: string; children?: ReactNode }) {
  const { page, group } = useContext(Shown);
  const drawing = art && (JSON.parse(art) as Art);
  const drawn = picture(page);
  const described = page && (page.kind === "decision" || page.file === "docs/features.md");
  return (
    <header className="doc-head">
      <div className={drawing || drawn ? "drawn" : undefined}>
        <div>
          {group && (
            <p className="crumbs">
              <Link to="/docs">Docs</Link>
              <Icon name="chevron" size={14} />
              <Link to={"/docs#" + group.id}>{group.title}</Link>
            </p>
          )}
          {children}
          {described && <p className="lede">{page.description}.</p>}
        </div>
        {drawing && (
          <div className="doc-art">
            <Drawing art={drawing} />
          </div>
        )}
        {drawn && <div className="doc-picture" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawn }} />}
      </div>
      {page?.path && (
        <div className="page-actions">
          <Kind page={page} />
          <CopyMarkdown key={page.path} path={page.path} />
          <a href={page.path + ".md"}>
            <Icon name="file" size={16} />
            View as Markdown
          </a>
        </div>
      )}
    </header>
  );
}

const narrow = "(max-width: 900px)";
/** Runs while the page is read, before it is shown: long documents start as a list of their sections on a phone. */
const closeParts = `matchMedia("${narrow}").matches&&document.querySelectorAll("article .part").forEach(function(p,i){var h=location.hash.slice(1);if(i&&!(h&&p.querySelector('[id="'+h+'"]')))p.open=false})`;

export function DocBody({ children }: { children?: ReactNode }) {
  const text = useRef<HTMLDivElement>(null);
  // The script below ran for the first page only. This is for a page that was opened with a link.
  useEffect(() => {
    if (!matchMedia(narrow).matches) return;
    const hash = decodeURIComponent(location.hash.slice(1));
    const target = hash ? document.getElementById(hash) : null;
    text.current!.querySelectorAll<HTMLDetailsElement>(".part").forEach((part, i) => {
      part.open = i === 0 || part.contains(target);
    });
    if (target) target.scrollIntoView();
  }, []);
  return (
    <div className="doc-text" ref={text}>
      <button
        type="button"
        className="open-all"
        onClick={() => text.current!.querySelectorAll<HTMLDetailsElement>(".part").forEach((part) => (part.open = true))}
      >
        Open all sections
      </button>
      {children}
      <script dangerouslySetInnerHTML={{ __html: closeParts }} suppressHydrationWarning />
    </div>
  );
}

/** Plain radio buttons, and rules in docs.css, so the filter works without JavaScript. */
export function FeatureFilter({ counts: source, done, all }: { counts: string; done: string; all: string }) {
  const counts = JSON.parse(source) as Record<string, number>;
  const choices = [
    { name: "phase", legend: "Phase", options: phases.map((p) => [p, p, sum(counts, undefined, p)] as const) },
    { name: "priority", legend: "Priority", options: priorities.map((p) => [p, p, sum(counts, p)] as const) },
  ];
  return (
    <div className="feature-filter">
      <p>
        <strong>{all} features</strong>, {done} of them done
      </p>
      {choices.map(({ name, legend, options }) => (
        <fieldset key={name}>
          <legend>{legend}</legend>
          <div>
            {[["all", "All", undefined] as const, ...options].map(([value, label, n]) => (
              <label key={value}>
                <input
                  type="radio"
                  name={name}
                  value={value}
                  defaultChecked={value === "all"}
                  onChange={() => document.querySelectorAll<HTMLDetailsElement>("article .part").forEach((p) => (p.open = true))}
                />
                <span>
                  {label}
                  {n !== undefined && <small>{n}</small>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
