import { Link } from "react-router";
import project from "~/generated/project.json";
import { Icon } from "./icons";

export function Roadmap() {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {project.phases.map(({ number, title, goal, hash, items }) => (
        <li key={number}>
          <Link
            to={"/docs/roadmap" + hash}
            className="group relative grid items-center gap-x-12 gap-y-1 py-5 text-fg-muted max-lg:pr-16
              lg:grid-cols-[170px_minmax(0,1fr)_minmax(0,1.2fr)_100px_17px]"
          >
            <strong className="text-[18px] font-semibold tracking-[-0.02em] text-fg decoration-1 underline-offset-4 group-hover:underline">
              {title}
            </strong>
            <span>{goal}</span>
            <span className="flex gap-0.75" aria-hidden="true">
              {[...items]
                .sort((a, b) => Number(b) - Number(a))
                .map((done, i) => (
                  <i key={i} className={`h-3 flex-1 rounded-xs ${done ? "bg-brand" : "bg-line-strong"}`} />
                ))}
            </span>
            <span className="text-[15px] text-fg-subtle">
              {items.filter(Boolean).length} of {items.length} done
            </span>
            <Icon
              name="chevron"
              size={17}
              className="text-fg-subtle max-lg:absolute max-lg:top-1/2 max-lg:right-0 max-lg:-translate-y-1/2"
            />
          </Link>
        </li>
      ))}
    </ol>
  );
}
