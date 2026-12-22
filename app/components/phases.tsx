import { useRef, type CSSProperties } from "react";
import { Link } from "react-router";
import project from "~/generated/project.json";
import { usePlayOnce } from "./seen";

/** A door seen from the front, with its hinge on the left: closed, ajar or open. */
function PhaseDoor({ state, index }: { state: "closed" | "ajar" | "open"; index: number }) {
  const [edge, drop] = { closed: [70, 0], ajar: [46, 7], open: [23, 12] }[state];
  const style = { "--from": 60 / (edge - 10), "--at": 0.1 + index * 0.08 + "s" } as CSSProperties;
  return (
    <svg className={"phase-door " + state} viewBox="0 0 80 124" width="80" height="124" aria-hidden="true">
      {state !== "closed" && (
        <g className="light" style={style}>
          <path d="M10 12H70V104H10Z" />
          <path d={`M${edge} 104H70L82 124H${edge + 2}Z`} />
        </g>
      )}
      <path className="frame" d="M6 104V8H74V104" />
      <g className="phase-leaf" style={style}>
        <path className="panel" d={`M10 12L${edge} ${12 + drop}V${104 + drop}L10 104Z`} />
        <path className="handle" d={`M${edge - (state === "open" ? 4 : 8)} ${56 + drop}v9`} />
      </g>
    </svg>
  );
}

export function Phases() {
  const list = useRef<HTMLOListElement>(null);
  usePlayOnce(list, 0.3);
  return (
    <ol className="phases" ref={list}>
      {project.phases.map((phase, i) => {
        const done = phase.items.filter(Boolean).length;
        const all = phase.items.length;
        return (
          <li key={phase.number}>
            <Link to={"/docs/roadmap" + phase.hash}>
              <PhaseDoor index={i} state={done === 0 ? "closed" : done === all ? "open" : "ajar"} />
              <span className="phase-text">
                <strong>
                  <span className="mono">{phase.number}</span> {phase.title}
                </strong>
                <span className="phase-goal">{phase.goal}</span>
                <span className="phase-state">{phase.state}</span>
                <span className="ticks" aria-hidden="true">
                  {phase.items.map((ready, item) => (
                    <i key={item} className={ready ? "done" : undefined} />
                  ))}
                </span>
                <span className="phase-count">
                  {done} of {all} done
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
