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

const markStyle = `[&>.mark]:size-4.5 [&_circle]:fill-none [&_circle]:stroke-fg-subtle [&_circle]:stroke-[1.75]
  [&_.sign]:fill-none [&_.sign]:stroke-fg-subtle [&_.sign]:stroke-[1.75]
  [&>.planned>:is(circle,.sign)]:stroke-accent [&>.partly>circle]:stroke-accent
  [&>.yes>circle]:fill-action [&>.yes>circle]:stroke-none [&>.mark>.half]:fill-action [&>.mark>.half]:stroke-none
  [&>.yes>.sign]:stroke-on-action [&>:is(.planned,.next)>circle]:[stroke-dasharray:3.2_2.6]`;
const kindNote = "ml-1 text-[14px] font-normal whitespace-nowrap text-fg-subtle";

/** What a document describes: what works, what is planned, what was found out or what was decided. */
export function Kind({
  page,
  compact = false,
}: {
  compact?: boolean;
  page: Pick<Page, "kind" | "state" | "progress" | "plan">;
}) {
  if (!page.kind) return null;
  const { kind, state, progress, plan } = page;
  const [mark, name] = kinds[kind as Kind];
  // A draft or a proposal is not decided yet.
  const open = state && !state.startsWith("Accepted");
  return (
    <span
      className={
        compact
          ? "block text-[13px]/normal font-medium text-fg-subtle max-md:line-clamp-2 [&>small]:hidden [&>svg]:hidden"
          : `mr-auto inline-flex min-h-8.5 flex-wrap items-center gap-2 text-[14.5px] font-[560] text-fg max-md:min-h-10 max-[30.0625rem]:basis-full ${markStyle}`
      }
    >
      <Mark state={open ? "planned" : mark} />
      {state ? `${name}: ${state.toLowerCase()}` : name}
      {/* The index can call an accepted decision a plan: it is decided, and not built yet. */}
      {plan && kind === "decision" && <small className={kindNote}>Plan</small>}
      {progress && (
        <small className={kindNote}>
          {progress.done} of {progress.all} {progress.of} done
        </small>
      )}
    </span>
  );
}

export function Progress({ done, all }: { done: string; all: string }) {
  return (
    <p className="mt-2.5 mb-3.5 flex items-center gap-3.5 text-[14px] text-fg-subtle">
      <span className="h-1 flex-1 bg-line-strong" aria-hidden="true">
        <span
          className="block h-full bg-brand"
          style={{ width: `${((Number(done) / Number(all)) * 100).toFixed(1)}%` }}
        />
      </span>
      {done} of {all} done
    </p>
  );
}

/* Drawings in the head. The build works out what they show from the document (markdown/document.ts). */
type Art =
  { sites: { host: string; port: string }[] } | { counts: Record<string, number> } | { percent: number[][] };

/** One file, and the sites that it describes. */
function Sites({ sites }: { sites: { host: string; port: string }[] }) {
  return (
    <div
      className="grid h-33 grid-cols-[84px_24px_minmax(0,1fr)] items-stretch text-[13px] [&_b]:normal-nums [&_b]:font-mono [&_b]:text-xs/[1.4] [&_b]:font-semibold [&_b]:text-fg"
      aria-hidden="true"
    >
      <div className="rounded-lg bg-brand/9 p-2.5 inset-ring inset-ring-brand/34">
        <b>pitu.toml</b>
        {sites.map((site) => (
          <p key={site.host} className="mt-2.75 grid gap-1.25 *:h-1 *:rounded-xs">
            <i className="w-[34%] bg-accent" />
            <i className="w-[62%] bg-fg-subtle/45" />
            <i className="w-[46%] bg-fg-subtle/45" />
          </p>
        ))}
      </div>
      <svg className="size-full" viewBox="0 0 40 120" preserveAspectRatio="none">
        <path
          className="fill-none stroke-accent stroke-[1.5] [vector-effect:non-scaling-stroke]"
          d="M0 48H40M0 94H40"
        />
      </svg>
      <ul className="grid grid-rows-[1fr_1fr] gap-2.5">
        {sites.map((site) => (
          <li
            key={site.host}
            className="grid content-center rounded-[11px] bg-raised px-2.75 text-fg-subtle inset-ring inset-ring-line"
          >
            <b>{site.host}</b>
            <span>127.0.0.1:{site.port}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const priorities = ["Must", "Should", "Could"] as const;
const priorityColor = {
  Must: "[--swatch:var(--brand)]",
  Should: "[--swatch:color-mix(in_srgb,var(--brand)_55%,var(--bg))]",
  Could: "[--swatch:color-mix(in_srgb,var(--quiet)_55%,var(--bg))]",
};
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
    <figure
      className="[&_text]:text-[13px] [&_text]:[text-anchor:middle]"
      aria-label="Features in each phase"
    >
      <svg
        viewBox="0 0 250 104"
        role="img"
        aria-label={phases.map((p) => `Phase ${p}: ${sum(counts, undefined, p)}`).join(", ")}
      >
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
                    className={`fill-(--swatch) ${priorityColor[priority]}`}
                    x={i * 51}
                    y={y.toFixed(1)}
                    width="40"
                    height={Math.max(height - 1.5, 1.5).toFixed(1)}
                    rx="2.5"
                  />
                );
              })}
              <text className="fill-fg font-semibold" x={i * 51 + 20} y={y - 5}>
                {sum(counts, undefined, phase)}
              </text>
              <text className="fill-fg-subtle font-normal" x={i * 51 + 20} y="100">
                {phase}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-fg-subtle">
        {priorities.map((priority) => (
          <span
            key={priority}
            className={`before:mr-1.5 before:inline-block before:size-2.25 before:rounded-xs before:bg-(--swatch) ${priorityColor[priority]}`}
          >
            {priority}
          </span>
        ))}
        <span>by phase</span>
      </figcaption>
    </figure>
  );
}

/** The measured speed against nginx: up where Pitu answers more requests, down where it answers fewer. A colour only where every round agrees. */
function Percent({ percent }: { percent: number[][] }) {
  return (
    <Link
      to="/benchmarks"
      className="grid gap-3 text-[14px] text-fg-muted no-underline [&_path]:stroke-fg-subtle"
    >
      <svg viewBox="0 0 250 84" aria-hidden="true">
        {percent.map(([p, low, high], i) => {
          const height = Math.abs(p - 100) * 1.3;
          return (
            <rect
              key={i}
              className={low > 100 ? "fill-brand" : high < 100 ? "fill-[#9887ef]" : "fill-fg-subtle"}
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
      <span className="[&>svg]:ml-1.5 [&>svg]:inline [&>svg]:align-[-3px]">
        <strong className="block text-[15px] font-[610] text-fg">First results against nginx</strong>
        Pitu answered more in every round of {percent.filter(([, low]) => low > 100).length} of{" "}
        {percent.length} tests
        <Icon name="arrow" size={16} />
      </span>
    </Link>
  );
}

function Drawing({ art }: { art: Art }) {
  if ("sites" in art) return <Sites {...art} />;
  if ("counts" in art) return <Columns {...art} />;
  return <Percent {...art} />;
}

/** The pictures of the guides, by the name of the document. */
const pictures = import.meta.glob<string>("~/docs/art/*.svg", {
  eager: true,
  query: "?raw",
  import: "default",
});
const picture = (page?: Page) => {
  const name = page?.file.match(/^docs\/guides\/([\w-]+)\.md$/)?.[1];
  return name && Object.entries(pictures).find(([file]) => file.endsWith(`/${name}.svg`))?.[1];
};

export const lede = "mt-3 max-w-[62ch] text-lg/[1.55] text-pretty text-fg-muted";
const pageAction =
  "inline-flex min-h-8.5 items-center gap-2 text-[14px] font-medium text-fg-muted pointer-fine:hover:text-fg max-md:min-h-11";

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
        new ClipboardItem({
          "text/plain": text.then((markdown) => new Blob([markdown], { type: "text/plain" })),
        }),
      ]);
      setState("done");
    } catch {
      setState("failed");
    }
  }
  return (
    <button type="button" className={pageAction} onClick={copy}>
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
    <header className="mb-7.5">
      <div
        className={
          drawing || drawn
            ? `grid items-start gap-x-8 gap-y-5 max-md:grid-cols-1 ${drawing ? "grid-cols-[minmax(0,1fr)_292px]" : "grid-cols-[minmax(0,1fr)_250px]"}`
            : undefined
        }
      >
        <div>
          {group && (
            <p className="mb-3.5 flex items-center gap-1.5 text-[14px] text-fg-subtle max-docs:hidden">
              <Link to="/docs">Docs</Link>
              <Icon name="chevron" size={14} />
              <Link to={"/docs#" + group.id}>{group.title}</Link>
            </p>
          )}
          {children}
          {described && <p className={lede}>{page.description}.</p>}
        </div>
        {drawing && (
          <div className="rounded-[10px] border border-line bg-panel p-4.5 max-sm:px-4 max-sm:py-3.5">
            <Drawing art={drawing} />
          </div>
        )}
        {drawn && (
          <div
            className="rounded-[10px] border border-line bg-panel px-2.5 py-1.5 max-md:hidden [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: drawn }}
          />
        )}
      </div>
      {page?.path && (
        <div className="mt-6 flex flex-wrap items-center gap-x-5.5 gap-y-2 border-b border-line pb-5 max-md:mt-4">
          {/* What works needs no mark. The rest says what it is. */}
          {page.kind !== "today" && <Kind page={page} />}
          <CopyMarkdown key={page.path} path={page.path} />
          <a className={pageAction} href={page.path + ".md"}>
            <Icon name="file" size={16} />
            View as Markdown
          </a>
        </div>
      )}
    </header>
  );
}

const narrow = "(max-width: 900px)";
/** Runs at the start of a document: on a phone each section closes as it arrives, so nothing moves under a reader. */
const closeParts = `if(matchMedia("${narrow}").matches)(function(body){
var parts=body.getElementsByClassName("part"),n=0;
function close(){for(;n<parts.length;n++)if(n)parts[n].open=false}
var watch=new MutationObserver(close);
watch.observe(body,{childList:true,subtree:true});
body.dataset.folded="";
addEventListener("DOMContentLoaded",function(){
close();watch.disconnect();
var target=document.getElementById(decodeURIComponent(location.hash.slice(1)));
if(!target)return;
for(var at=target;at;at=at.parentElement)if(at.tagName=="DETAILS")at.open=true;
target.scrollIntoView()})
})(document.currentScript.parentNode)`;

/** `folds` says that the document has sections that close on a phone. */
export function DocBody({ children, folds }: { children?: ReactNode; folds?: string }) {
  const text = useRef<HTMLDivElement>(null);
  // The script below ran for the first page only. This is for a page that was opened with a link.
  useEffect(() => {
    if (!folds || "folded" in text.current!.dataset || !matchMedia(narrow).matches) return;
    const hash = decodeURIComponent(location.hash.slice(1));
    const target = hash ? document.getElementById(hash) : null;
    text.current!.querySelectorAll<HTMLDetailsElement>(".part").forEach((part, i) => {
      part.open = i === 0 || part.contains(target);
    });
    if (target) target.scrollIntoView();
  }, [folds]);
  return (
    <div
      className={`group/document min-w-0 text-[16.5px]/[1.7] wrap-anywhere max-sm:text-base/[1.65]`}
      ref={text}
    >
      {folds && (
        <>
          <button
            type="button"
            className="mb-4 hidden min-h-11 items-center rounded-[9px] px-3.5 text-[14.5px] font-[540] text-fg-muted
              inset-ring inset-ring-line max-docs:inline-flex"
            onClick={() =>
              text
                .current!.querySelectorAll<HTMLDetailsElement>(".part")
                .forEach((part) => (part.open = true))
            }
          >
            Open all sections
          </button>
          <script dangerouslySetInnerHTML={{ __html: closeParts }} suppressHydrationWarning />
        </>
      )}
      {children}
    </div>
  );
}

/** Plain radio buttons and the selectors on the feature list so the filter works without JavaScript. */
export function FeatureFilter({ counts: source, done, all }: { counts: string; done: string; all: string }) {
  const counts = JSON.parse(source) as Record<string, number>;
  const choices = [
    {
      name: "phase",
      legend: "Phase",
      options: phases.map((p) => [p, p, sum(counts, undefined, p)] as const),
    },
    { name: "priority", legend: "Priority", options: priorities.map((p) => [p, p, sum(counts, p)] as const) },
  ];
  return (
    <div className="mt-7 mb-4.5 flex flex-wrap items-end gap-x-7 gap-y-3.5 rounded-[10px] border border-line bg-panel px-5 py-4.5 max-sm:p-3.75">
      <p className="w-full text-prose">
        <strong className="font-[610] text-fg">{all} features</strong>, {done} of them done
      </p>
      {choices.map(({ name, legend, options }) => (
        <fieldset key={name} className="max-sm:w-full">
          <legend className="mb-1 text-[13.5px] text-fg-subtle">{legend}</legend>
          <div
            className={`flex flex-wrap gap-1.5 max-sm:grid ${name === "phase" ? "max-sm:grid-cols-3" : "max-sm:grid-cols-2"}`}
          >
            {[["all", "All", undefined] as const, ...options].map(([value, label, n]) => (
              <label key={value} className="relative cursor-pointer">
                <input
                  className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0"
                  type="radio"
                  name={name}
                  value={value}
                  defaultChecked={value === "all"}
                  onChange={() =>
                    document
                      .querySelectorAll<HTMLDetailsElement>("article .part")
                      .forEach((p) => (p.open = true))
                  }
                />
                <span
                  className="flex min-h-10 items-center gap-1.75 rounded-[10px] border border-line-strong px-3.25 text-[15px] text-fg-muted
                  transition-[color,background-color] duration-(--quick) ease-[ease] peer-checked:border-accent peer-checked:bg-brand/17 peer-checked:text-fg
                  peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent max-sm:min-h-11 max-sm:justify-center"
                >
                  {label}
                  {n !== undefined && <small className="text-[13px] text-fg-subtle">{n}</small>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
