import type { ComponentProps } from "react";

// On phones the sequence is read as a list. Flowcharts have a second, taller drawing.
export const hiddenSteps = "absolute size-px overflow-hidden [clip-path:inset(50%)]";
export const sequenceSteps = "md:absolute md:size-px md:overflow-hidden md:[clip-path:inset(50%)]";
const sequence = `max-md:[&_ol]:m-0 max-md:[&_ol]:list-none max-md:[&_ol]:p-0
  max-md:[&_li]:m-0 max-md:[&_li]:py-2.25 max-md:[&_li]:pl-0 max-md:[&_li]:text-[15px]/[1.45]
  max-md:[&_li+li]:border-t max-md:[&_li+li]:border-line
  max-md:[&_.branch>ol]:mt-1.5 max-md:[&_.branch>ol]:rounded-[11px] max-md:[&_.branch>ol]:bg-fg-subtle/8
  max-md:[&_.branch>ol]:px-3 max-md:[&_.branch>ol]:py-0.5`;

const arrow = `max-md:inline-block max-md:h-2.5 max-md:w-6 max-md:overflow-hidden max-md:indent-7.5
  max-md:align-baseline max-md:whitespace-nowrap max-md:[background:linear-gradient(var(--accent),var(--accent))_center/12px_1.5px_no-repeat]`;

function Diagram({ className, ...props }: ComponentProps<"figure">) {
  return (
    <figure
      {...props}
      className={`my-[1.4em] rounded-[10px] border border-line bg-panel p-[clamp(14px,2vw,24px)]
    [&>svg]:h-auto [&>svg]:w-full ${className === "diagram sequence" ? sequence : ""}`}
    />
  );
}

const shapes: Record<string, string> = {
  card: `fill-raised stroke-line-strong [:is(.ours,.core-node)>&]:fill-[color-mix(in_srgb,var(--brand)_12%,var(--bg))]
    [:is(.ours,.core-node)>&]:stroke-brand/62`,
  core: "fill-brand/9 stroke-brand/40",
  "branch-frame": "fill-fg-subtle/5 stroke-line-strong",
  chip: "fill-[color-mix(in_srgb,var(--brand)_22%,var(--bg))]",
  "chip else": "fill-[color-mix(in_srgb,var(--warn)_20%,var(--bg))]",
};

const line = "fill-none stroke-fg-subtle stroke-[1.5]";
const dashed = "[stroke-dasharray:5_4]";
const paths: Record<string, string> = {
  line,
  "line planned": `${line} ${dashed}`,
  "line reply": `${line} ${dashed}`,
  tip: "fill-fg-subtle",
  life: "stroke-line-strong [stroke-dasharray:2_4]",
  divide: `stroke-line-strong ${dashed}`,
};

const labels: Record<string, string> = {
  title: "fill-fg text-[13.5px] font-semibold",
  detail: "fill-fg-subtle text-[12.5px]",
  name: "fill-accent text-[13px] font-semibold",
  label: "fill-fg-muted text-[13px]",
  "label on-line": "fill-fg-muted stroke-panel stroke-[8] text-[13px] [paint-order:stroke]",
  "chip-text": "fill-fg text-[13px] font-semibold",
  "chip-text else": "fill-fg text-[13px] font-semibold",
};

export const drawings: Record<string, string> = {
  wide: "block max-md:hidden",
  tall: "mx-auto max-w-85 md:hidden",
};

export const diagram = {
  figure: Diagram,
  rect: (props: ComponentProps<"rect">) => <rect {...props} className={shapes[props.className ?? ""]} />,
  text: (props: ComponentProps<"text">) => <text {...props} className={labels[props.className ?? ""]} />,
  path: (props: ComponentProps<"path">) => <path {...props} className={paths[props.className ?? ""]} />,
};

export const diagramSpans: Record<string, string> = {
  who: "max-md:block max-md:text-[13.5px] max-md:text-fg-muted",
  what: "max-md:block",
  to: arrow,
};
