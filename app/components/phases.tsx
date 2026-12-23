import { Link } from "react-router";
import project from "~/generated/project.json";
import { Icon } from "./icons";
import "./phases.css";

/** Five phases on one line. The length of the filled part of each is the share of its work that is done. */
export function Phases() {
  return (
    <ol className="phases">
      {project.phases.map((phase) => {
        const done = phase.items.filter(Boolean).length;
        const all = phase.items.length;
        const state = done === all ? "done" : phase.state === "In progress" ? "now" : "later";
        return (
          <li key={phase.number} className={`phase ${state} arrive`}>
            <Link to={"/docs/roadmap" + phase.hash}>
              <span className="phase-line" aria-hidden="true">
                <i style={{ width: `${((done / all) * 100).toFixed(1)}%` }} />
                <b>{state === "done" ? <Icon name="check" size={14} /> : phase.number}</b>
              </span>
              <span className="phase-title">
                <strong>{phase.title}</strong>
                {state === "now" && <span className="phase-now">Now</span>}
              </span>
              <span className="phase-goal">{phase.goal}</span>
              <span className="phase-count">
                {state === "later" && <span>{phase.state}, </span>}
                {done} of {all} done
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
