import { Link } from "react-router";
import project from "~/generated/project.json";

/** Five phases on one line. The length of the filled part of each is the share of its work that is done. */
export function Phases() {
  return (
    <ol className="mt-7 mb-9 grid gap-5.5 max-md:gap-0 max-md:border-b max-md:border-line md:grid-cols-5">
      {project.phases.map((phase) => {
        const done = phase.items.filter(Boolean).length;
        const all = phase.items.length;
        const state = done === all ? "done" : phase.state === "In progress" ? "now" : "later";
        return (
          <li key={phase.number}>
            <Link
              to={"/docs/roadmap" + phase.hash}
              className="group block h-full text-[14px]/[1.45] max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-4
                max-md:gap-y-0.5 max-md:border-t max-md:border-line max-md:py-3.5"
            >
              <span className="block h-1 bg-line-strong max-md:hidden" aria-hidden="true">
                <i
                  className="block h-full bg-brand"
                  style={{ width: `${((done / all) * 100).toFixed(1)}%` }}
                />
              </span>
              <span className="block md:mt-3.5">
                <strong className="text-base/[1.45] font-semibold tracking-[-0.015em] text-fg decoration-1 underline-offset-4 pointer-fine:group-hover:underline">
                  {phase.title}
                </strong>
                {state === "now" && <span className="ml-2 text-accent">Now</span>}
              </span>
              <span className="block text-balance text-fg-muted max-md:col-span-full md:mt-1">
                {phase.goal}
              </span>
              <span className="block text-fg-subtle max-md:[grid-area:1/2] max-md:leading-5.75 md:mt-2">
                {state === "later" && <span className="max-md:hidden">{phase.state}, </span>}
                {done} of {all} done
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
