import { createContext, use, type ComponentProps, type CSSProperties } from "react";
import { Link } from "react-router";
import { Code } from "~/components/code";
import { DocBody, DocHead, FeatureFilter, Progress, lede } from "~/components/document";
import { Icon } from "~/components/icons";
import { Phases } from "~/components/phases";
import { diagram, diagramSpans, drawings, hiddenSteps, sequenceSteps } from "./diagram";

export const mainText = "min-w-0 max-md:text-base/[1.68]";
export const pageTitle = "text-[clamp(34px,3.9vw,54px)]/[1.05] font-[660] tracking-[-0.045em] text-balance";
const heading = "leading-tight font-[620] tracking-[-0.03em] text-balance";
export const sectionTitle = `${heading} mt-[1.9em] mb-[0.6em] text-[clamp(23px,2.1vw,28px)]`;
const articleLink = "text-fg underline decoration-fg-subtle underline-offset-4";

function Anchor({ href = "", children, ...props }: ComponentProps<"a">) {
  return href.startsWith("/") ? (
    <Link to={href} className={articleLink} {...props}>
      {children}
    </Link>
  ) : (
    <a href={href} className={articleLink} {...props}>
      {children}
    </a>
  );
}

// Shiki also emits a code element inside each pre. Only inline code gets a background.
const InBlock = createContext(false);

function CodeBlock(props: ComponentProps<typeof Code>) {
  return (
    <InBlock value={true}>
      <Code {...props} className="my-[1em]" />
    </InBlock>
  );
}

function InlineCode(props: ComponentProps<"code">) {
  const style = use(InBlock)
    ? undefined
    : "box-decoration-clone rounded-md bg-raised px-[0.36em] py-[0.12em] text-[length:max(12px,0.86em)] text-fg inset-ring inset-ring-line";
  return <code {...props} className={style} />;
}

// Wide tables scroll. On phones the build marks tables with sentences for display as labelled rows.
const Rows = createContext(false);
const cell = "min-w-[11ch] border-b border-line px-4 py-2.75 align-top wrap-break-word";
const rows = `max-sm:block max-sm:[&>tbody]:block
  max-sm:[&_thead]:absolute max-sm:[&_thead]:size-px max-sm:[&_thead]:overflow-hidden max-sm:[&_thead]:[clip-path:inset(50%)]
  max-sm:[&_tr]:block max-sm:[&_tr]:px-3.5 max-sm:[&_tr]:py-3
  max-sm:[&_tr:not(:last-child)]:border-b max-sm:[&_tr]:border-line`;
// The title stays flush even when six or more columns set padding on every cell.
const rowCell = `max-sm:flow-root max-sm:min-h-7 max-sm:min-w-0 max-sm:border-0 max-sm:p-0
  max-sm:first:px-0! max-sm:first:pb-1 max-sm:first:font-semibold max-sm:empty:hidden`;
const label = `max-sm:py-0.5 max-sm:pl-24.5 max-sm:before:float-left max-sm:before:-ml-24.5
  max-sm:before:w-21.5 max-sm:before:text-[13.5px]/[1.65] max-sm:before:text-fg-subtle max-sm:before:content-[attr(data-label)]`;

/** Markdown asks for a column of figures on the right with a style, which the page does not allow. */
const side = (style: CSSProperties | undefined) =>
  style?.textAlign === "right" ? "sm:text-right sm:tabular-nums" : "";

function Cell({ style, ...props }: ComponentProps<"td"> & { "data-label"?: string }) {
  const mobile = use(Rows) ? rowCell : "";
  const labelled = props["data-label"] !== undefined ? label : "";
  return (
    <td
      {...props}
      className={`${cell} first:text-fg [tr:last-child>&]:border-b-0 ${side(style)} ${mobile} ${labelled}`}
    />
  );
}

/** The build names each table after its heading. */
function Table({ "aria-label": name, ...props }: ComponentProps<"table"> & { "data-rows"?: string }) {
  const asRows = props["data-rows"] !== undefined;
  const columns = "has-[th:nth-child(4)]:min-w-165 has-[th:nth-child(6)]:[&_:is(th,td)]:px-3";
  return (
    <section
      className="my-[1.2em] overflow-x-auto overscroll-x-contain rounded-[10px] border border-line bg-panel text-[15px]/normal [&_code]:wrap-break-word"
      aria-label={name}
      tabIndex={0}
    >
      <Rows value={asRows}>
        <table {...props} className={`w-full text-left ${columns} ${asRows ? rows : ""}`} />
      </Rows>
    </section>
  );
}

/** Task lists in the roadmap. */
function Task({ checked }: ComponentProps<"input">) {
  return (
    <span
      className={`mr-2 -ml-7.5 inline-grid size-4.5 place-items-center rounded-full border-[1.5px] align-[-3px]
      ${checked ? "border-transparent bg-brand/20 text-accent" : "border-fg-subtle"}`}
    >
      {checked && <Icon name="check" size={13} />}
      <span className="sr-only">{checked ? "Done: " : "Open: "}</span>
    </span>
  );
}

const phase = `mt-10 border-t border-line pt-8 [&>h2]:m-0 [&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0
  [&_li]:m-0 [&_li]:py-1.75 [&_li]:pl-7.5 [&_li]:leading-normal
  [&_li:not(.done)]:text-[16px] [&_.done]:text-[15px] [&_.done]:text-fg-subtle [&_.done_a]:text-inherit
  [&_.next]:text-fg [&_.next]:after:ml-2 [&_.next]:after:text-[14px] [&_.next]:after:font-semibold
  [&_.next]:after:text-accent [&_.next]:after:content-['Next']`;

const sections: Record<string, string> = {
  "phase-part": phase,
  step: "step mt-10 border-t border-line pt-10 max-sm:mt-7.5 max-sm:pt-7.5 [&>h2]:mt-0 [&>h2]:flex [&>h2]:gap-[0.55em]",
  "after-steps": "[.step+&]:mt-10 max-sm:[.step+&]:mt-7.5",
};

function Section({ className = "", ...props }: ComponentProps<"section">) {
  const [kind] = className.split(" ");
  return <section {...props} className={sections[kind]} />;
}

const slices = `my-[1em] border-b border-line
  [&>li]:m-0 [&>li]:grid [&>li]:grid-cols-[34px_minmax(0,1fr)_auto] [&>li]:gap-x-3.5 [&>li]:gap-y-1.5
  [&>li]:border-t [&>li]:border-line [&>li]:py-4.5 [&>li]:text-[15px] max-sm:[&>li]:grid-cols-[34px_minmax(0,1fr)]
  [&_dl]:col-[2/-1] [&_dl]:grid [&_dl]:gap-1 [&_dl]:text-fg-muted max-sm:[&_dl]:col-span-full
  [&_dl>div]:grid [&_dl>div]:grid-cols-[144px_minmax(0,1fr)] [&_dl>div]:gap-2.5 [&_dl>div]:leading-normal
  max-sm:[&_dl>div]:grid-cols-[92px_minmax(0,1fr)] [&_dt]:text-[13.5px]/5.5 [&_dt]:text-fg-subtle`;

const settingIndex = `font-medium text-fg-muted mt-5.5 mb-7 grid items-start gap-3.5 rounded-[10px] border border-line bg-panel px-5 py-4.5
  [&>div]:grid [&>div]:grid-cols-[158px_minmax(0,1fr)] [&>div]:gap-x-3.5 [&>div]:gap-y-1 max-lg:[&>div]:grid-cols-1
  [&_p]:m-0 [&_p]:text-sm/8 [&_p]:font-[560] [&_p]:text-fg max-lg:[&_p]:leading-normal
  [&_ul]:m-0 [&_ul]:flex [&_ul]:list-none [&_ul]:flex-wrap [&_ul]:gap-1.5 [&_ul]:p-0 max-lg:[&_ul]:gap-y-0
  [&_li]:m-0 [&_li]:p-0 [&_a]:inline-flex [&_a]:min-h-8 [&_a]:items-center [&_a]:no-underline max-lg:[&_a]:min-h-11
  [&_code]:rounded-lg [&_code]:px-2.5 [&_code]:py-1.25 [&_code]:text-[13px] [&_code]:font-normal`;

const setting = `grid scroll-mt-(--anchor-offset) grid-cols-2 gap-x-6.5 gap-y-1.5 rounded-[10px] border border-line
  bg-panel px-4.5 py-4 text-[15px]/[1.55] text-prose target:border-accent max-md:grid-cols-1 max-md:gap-1.75 max-md:p-3.5
  [&_dl]:grid [&_dl]:content-start [&_dl]:gap-1 md:[&_dl]:[grid-area:1/2/3/3]
  [&_dl>div]:grid [&_dl>div]:grid-cols-[92px_minmax(0,1fr)] [&_dl>div]:gap-2.5
  [&_dt]:text-[13.5px]/5.75 [&_dt]:text-fg-subtle [&_dd]:text-fg [&_.reached_dd]:text-fg-muted`;

// The radio buttons and the lists are in different sections. :has works even without JavaScript.
const features = `my-[0.6em]
  group-has-[[value='0']:checked]/document:[&>li:not([data-phase='0'])]:hidden
  group-has-[[value='1']:checked]/document:[&>li:not([data-phase='1'])]:hidden
  group-has-[[value='2']:checked]/document:[&>li:not([data-phase='2'])]:hidden
  group-has-[[value='3']:checked]/document:[&>li:not([data-phase='3'])]:hidden
  group-has-[[value='4']:checked]/document:[&>li:not([data-phase='4'])]:hidden
  group-has-[[value=Must]:checked]/document:[&>li:not([data-priority=Must])]:hidden
  group-has-[[value=Should]:checked]/document:[&>li:not([data-priority=Should])]:hidden
  group-has-[[value=Could]:checked]/document:[&>li:not([data-priority=Could])]:hidden`;

const bullets = "my-[1em] list-disc pl-[1.35em]";
const numbers = "my-[1em] list-decimal pl-[1.35em]";
const lists: Record<string, string> = {
  features,
  settings: "my-[1em] grid gap-2.5",
  "steps-list": `${bullets} ${hiddenSteps}`,
};

function Bullets({ className = "", ...props }: ComponentProps<"ul">) {
  return <ul {...props} className={lists[className] ?? bullets} />;
}

function Steps({ className, ...props }: ComponentProps<"ol">) {
  if (className === "slices") return <ol {...props} className={slices} />;
  return <ol {...props} className={className === "steps-list" ? `${numbers} ${sequenceSteps}` : numbers} />;
}

function ListItem({ className = "", ...props }: ComponentProps<"li">) {
  if (className === "setting") return <li {...props} className={setting} />;
  if (className.startsWith("feature"))
    return (
      <li
        {...props}
        className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-t border-line py-3.75 text-[15px]/[1.55] text-prose first:border-t-0 max-sm:grid-cols-1"
      />
    );
  return (
    <li
      {...props}
      className={`my-[0.5em] pl-1 text-prose marker:text-fg-subtle ${className === "task-list-item" ? "list-none" : className}`}
    />
  );
}

const paragraphs: Record<string, string> = {
  lede,
  "doc-state": "mt-3.5 max-w-[72ch] text-[15px]/[1.7] text-fg-subtle",
  note: "my-[1em] rounded-[10px] bg-warn/9 px-4.5 py-3.5 text-prose inset-ring inset-ring-warn/26",
  "slice-name": "text-prose",
  "slice-state": "text-prose max-sm:col-2",
  "setting-name": `flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-prose
    [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[15px] [&_code]:font-semibold [&_code]:text-accent [&_code]:inset-ring-0`,
  "setting-text": "col-1 text-prose",
  "feature-name": "text-[16px] font-semibold text-fg",
  "feature-plan": "flex gap-1.25 text-prose",
  "feature-text": "col-span-full text-prose",
  "feature-others": "col-span-full text-[14px] text-fg-subtle",
};

function Span({ className = "", ...props }: ComponentProps<"span">) {
  if (className.startsWith("chip")) {
    const color =
      className === "chip is-done"
        ? "bg-action text-on-action"
        : className === "chip must"
          ? "bg-fg-subtle/15 text-fg"
          : "bg-fg-subtle/15 text-fg-muted";
    return (
      <span
        {...props}
        className={`inline-block rounded-[7px] px-2.25 py-0.5 text-[13px]/normal font-[560] tracking-normal normal-nums whitespace-nowrap ${color}`}
      />
    );
  }
  if (className === "step-number" || className === "slice-number")
    return <span {...props} className="flex-none font-medium text-fg-subtle" />;
  return <span {...props} className={diagramSpans[className] ?? (className || undefined)} />;
}

function Part({ className, ...props }: ComponentProps<"details">) {
  const inner = className === "part inner";
  return (
    <details
      {...props}
      className={`part border-t border-line
    ${inner ? "[&>summary]:min-h-14 [&>div]:pb-5" : "[&>summary]:min-h-17 max-sm:[&>summary]:min-h-15 [&>div]:pb-8"}`}
    />
  );
}

const summary = `flex list-none items-center gap-3.5 py-3 focus-visible:-outline-offset-3 [&::-webkit-details-marker]:hidden
  [&>h2]:flex-1 [&>h2]:m-0 [&>h2]:text-[clamp(19px,1.8vw,24px)] [&>h3]:flex-1 [&>h3]:m-0 [&>h3]:text-[17px]`;

const partSign = `flex-none fill-none stroke-fg-subtle stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]
  transition-[transform] duration-(--move) ease-(--ease) [details[open]>summary>&]:transform-[rotate(90deg)]`;

function Drawing({ className = "", ...props }: ComponentProps<"svg">) {
  return <svg {...props} className={className === "part-sign" ? partSign : drawings[className]} />;
}

/** Markdown elements and the structures added by markdown/document.ts. */
export const components = {
  ...diagram,
  svg: Drawing,
  DocHead,
  DocBody,
  FeatureFilter,
  Phases,
  Progress,
  h1: (props: ComponentProps<"h1">) => <h1 {...props} className={pageTitle} />,
  h2: (props: ComponentProps<"h2">) => <h2 {...props} className={sectionTitle} />,
  h3: (props: ComponentProps<"h3">) => (
    <h3
      {...props}
      className="mt-[1.8em] mb-[0.5em] text-[19px]/tight font-[620] tracking-[-0.02em] text-balance"
    />
  ),
  h4: (props: ComponentProps<"h4">) => <h4 {...props} className={heading} />,
  section: Section,
  details: Part,
  summary: (props: ComponentProps<"summary">) => <summary {...props} className={summary} />,
  div: (props: ComponentProps<"div">) => (
    <div
      {...props}
      className={
        props.className === "part-body" ? "[&>:first-child]:mt-0 [&>:last-child]:mb-0" : props.className
      }
    />
  ),
  p: (props: ComponentProps<"p">) => (
    <p {...props} className={paragraphs[props.className ?? ""] ?? "my-[1em] text-prose"} />
  ),
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      {...props}
      className="rounded-[10px] bg-fg-subtle/9 px-4.5 py-3.5 inset-ring inset-ring-line"
    />
  ),
  a: Anchor,
  strong: (props: ComponentProps<"strong">) => <strong {...props} className="font-[610] text-fg" />,
  span: Span,
  pre: CodeBlock,
  code: InlineCode,
  kbd: (props: ComponentProps<"kbd">) => (
    <kbd
      {...props}
      className="rounded-md border border-b-2 border-line-strong px-[0.45em] py-[0.1em] font-mono normal-nums text-[0.85em] leading-[normal] text-fg"
    />
  ),
  nav: (props: ComponentProps<"nav">) => <nav {...props} className={settingIndex} />,
  ul: Bullets,
  ol: Steps,
  li: ListItem,
  input: Task,
  table: Table,
  th: ({ style, ...props }: ComponentProps<"th">) => (
    <th
      {...props}
      className={`${cell} text-[13.5px] font-[560] whitespace-nowrap text-fg-subtle ${side(style)}`}
    />
  ),
  td: Cell,
};
