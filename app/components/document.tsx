import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router";
import { groups, type Page } from "~/docs/library";
import { repo } from "~/seo";
import { Icon } from "./icons";
import { Mark } from "./marks";

export interface Heading {
  id: string;
  label: string;
  level: string;
}
/** The document that the parts below belong to. The list of documents has no page. */
export const Shown = createContext<{ page?: Page; group?: string; headings: Heading[] }>({ headings: [] });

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

export function DocHead({ art, children }: { art?: string; children?: ReactNode }) {
  const { page, group } = useContext(Shown);
  const drawing = art && (JSON.parse(art) as Art);
  const described = page && (page.kind === "decision" || page.file === "docs/features.md");
  return (
    <header className={drawing ? "doc-head drawn" : "doc-head"}>
      <div>
        {page && (
          <p className="doc-place">
            <Link to="/docs">Docs</Link>
            <Icon name="chevron" size={14} />
            <span>{group}</span>
          </p>
        )}
        {children}
        {described && <p className="lede">{page.description}.</p>}
        {page && (
          <p className="doc-kind">
            <Kind page={page} />
          </p>
        )}
      </div>
      {drawing && (
        <div className="doc-art">
          <Drawing art={drawing} />
        </div>
      )}
    </header>
  );
}

const narrow = "(max-width: 900px)";
/** Runs while the page is read, before it is shown: long documents start as a list of their sections on a phone. */
const closeParts = `matchMedia("${narrow}").matches&&document.querySelectorAll("article .part").forEach(function(p,i){var h=location.hash.slice(1);if(i&&!(h&&p.querySelector('[id="'+h+'"]')))p.open=false})`;

function Contents({ id, label }: { id?: string; label: string }) {
  const { headings } = useContext(Shown);
  return (
    <nav className="toc" id={id} aria-label={label}>
      {headings.map((h) => (
        <a key={h.id} className={h.level} href={"#" + h.id}>
          {h.label}
        </a>
      ))}
    </nav>
  );
}

/** Marks the section that is being read. */
function useReading(text: React.RefObject<HTMLElement | null>, headings: Heading[]) {
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const all = headings.flatMap((h) => document.getElementById(h.id) ?? []);
    const root = text.current!.closest(".doc-body")!;
    let current = "";
    const update = () => {
      const at = all.filter((h) => h.offsetParent && h.getBoundingClientRect().top < 160).at(-1)?.id ?? "";
      if (at === current) return;
      current = at;
      for (const link of root.querySelectorAll<HTMLAnchorElement>(".toc a"))
        if (link.hash === "#" + at) {
          link.setAttribute("aria-current", "location");
          // A list that is longer than the window follows the reader.
          const side = link.closest<HTMLElement>(".doc-side");
          if (side && side.scrollHeight > side.clientHeight)
            side.scrollTop += link.getBoundingClientRect().top - side.getBoundingClientRect().top - side.clientHeight / 2;
        } else link.removeAttribute("aria-current");
    };
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
    };
  }, [text, headings]);
}

export function DocBody({ children }: { children?: ReactNode }) {
  const { headings, page } = useContext(Shown);
  const text = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  useReading(text, headings);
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
  const setAll = (open: boolean) => {
    text.current!.querySelectorAll<HTMLDetailsElement>(".part").forEach((part) => (part.open = open));
    sheet.current!.hidePopover();
  };
  const links = headings.length > 2 && page;
  return (
    <div className="doc-body">
      <div className="doc-text" ref={text}>
        {children}
        <script dangerouslySetInnerHTML={{ __html: closeParts }} suppressHydrationWarning />
      </div>
      {links && (
        <>
          <div className="doc-side">
            <p>On this page</p>
            <Contents label="On this page" />
          </div>
          <button type="button" className="toc-button" popoverTarget="on-this-page">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M4 6h16M4 12h11M4 18h7" />
            </svg>
            On this page
          </button>
          <div
            id="on-this-page"
            className="toc-sheet"
            popover="auto"
            ref={sheet}
            onClick={(event) => {
              if ((event.target as Element).closest("a")) event.currentTarget.hidePopover();
            }}
          >
            <div className="toc-sheet-head">
              <p>On this page</p>
              <button type="button" className="toc-close" popoverTarget="on-this-page" popoverTargetAction="hide" aria-label="Close">
                <Icon name="cross" size={18} />
              </button>
            </div>
            <Contents label="On this page, in a sheet" />
            <div className="toc-all">
              <button type="button" onClick={() => setAll(true)}>
                Open all sections
              </button>
              <button type="button" onClick={() => setAll(false)}>
                Close all
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const signs: Record<string, string> = {
  "docs/getting-started.md": "M5 7l5 5-5 5M13 17h6",
  "docs/status.md": "M4 6l2 2 3-3M4 16l2 2 3-3M13 7h7M13 17h7",
  "docs/configuration.md": "M6 3h8l4 4v14H6zM9 12h6M9 16h4",
  "docs/roadmap.md": "M3 12h4m4 0h2m4 0h4M9 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM15 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  "docs/plans/phase-1.md": "M4 5h16v4H4zM4 11h11v4H4zM4 17h7v3H4z",
  "docs/features.md": "M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z",
  "docs/benchmarks.md": "M5 20v-7M12 20V5M19 20v-10",
  "docs/architecture.md": "M3 9h5v6H3zM16 4h5v5h-5zM16 15h5v5h-5zM8 12h4M12 6.5h4M12 17.5h4M12 6.5v11",
  "CHANGELOG.md": "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
};
const byKind: Record<string, string> = {
  decision: "M6 3h12v18l-6-4-6 4zM9 9l2 2 4-4",
  research: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20",
};

/** The documents of one group. The number of them decides the columns, so no card stands alone in the last row. */
export function DocCards({ group: title }: { group: string }) {
  const group = groups.find((g) => g.title === title);
  if (!group) throw new Error(`No documents for ${title}`);
  return (
    <ul className={`doc-cards rest-${group.pages.length % 3}`}>
      {group.pages.map((page) => {
        const start = page.file === "docs/getting-started.md";
        const sign = signs[page.file] ?? byKind[page.kind ?? ""];
        if (!sign) throw new Error(`No sign for ${page.file}`);
        const content = (
          <>
            <svg className="doc-sign" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d={sign} />
            </svg>
            <span className="doc-card-text">
              <strong>
                {page.title}
                {start && <span className="chip is-done">Start here</span>}
              </strong>
              <span>{page.description}</span>
            </span>
            {page.kind ? (
              <Kind page={page} />
            ) : (
              <span className="kind">
                <Icon name="external" size={15} /> On GitHub
              </span>
            )}
          </>
        );
        return (
          <li key={page.file} className={start ? "first" : undefined}>
            {page.path ? (
              <Link to={page.path}>{content}</Link>
            ) : (
              <a href={`${repo}/blob/main/${page.file}`}>{content}</a>
            )}
          </li>
        );
      })}
    </ul>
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
