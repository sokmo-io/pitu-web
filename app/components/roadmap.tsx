import { Link } from "react-router";
import project from "~/generated/project.json";
import { Icon } from "./icons";

export function Roadmap() {
  return (
    <ol className="roadmap">
      {project.phases.map(({ number, title, goal, hash, items }) => (
        <li key={number}>
          <Link to={"/docs/roadmap" + hash}>
            <strong>{title}</strong>
            <span className="roadmap-goal">{goal}</span>
            <span className="roadmap-steps" aria-hidden="true">
              {[...items].sort((a, b) => Number(b) - Number(a)).map((done, i) => (
                <i key={i} className={done ? "done" : undefined} />
              ))}
            </span>
            <span className="roadmap-done">
              {items.filter(Boolean).length} of {items.length} done
            </span>
            <Icon name="chevron" size={17} />
          </Link>
        </li>
      ))}
    </ol>
  );
}
